// POST-PROCESSING — owned by the "post" agent.
// Takes over rendering (useFrame priority 1). Per frame:
//   for each visible shot (1, or 2 during a transition):
//     scene colour+depth -> normals -> comic outline composite  => shot buffer
//   transition mix -> bloom -> grade (exposure/contrast/saturation/vignette/grain) -> FXAA -> screen
import * as THREE from "three";
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import { FPS, SHOTS, Shot, clamp, smooth } from "../shared/timeline";
import { billboards, setGroups, setOrigin } from "../shared/registry";
import { applyCam, cameraAt } from "../camera/rig";
import { LOOK } from "./look";
import { SET_FOG } from "../world/Sets";

const quadGeo = new THREE.PlaneGeometry(2, 2);
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function fsPass(frag: string, uniforms: Record<string, THREE.IUniform>) {
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: frag, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(quadGeo, mat); const scene = new THREE.Scene(); scene.add(mesh);
  return { mat, run(gl: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) { gl.setRenderTarget(target); gl.render(scene, orthoCam); } };
}

const OUTLINE_FRAG = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tNormal;
uniform vec2 res; uniform float near; uniform float far; uniform float thick; uniform float depthK; uniform float normalK; uniform float strength; uniform vec3 ink; uniform float farFade;
varying vec2 vUv;
float lin(float d){ float z=d*2.-1.; return (2.*near*far)/(far+near-z*(far-near)); }
void main(){
  vec4 col = texture2D(tColor, vUv);
  float d0 = lin(texture2D(tDepth, vUv).x);
  vec3 n0 = texture2D(tNormal, vUv).xyz*2.-1.;
  float e = 0.;
  vec2 px = thick / res;
  for(int i=0;i<8;i++){
    float a = float(i)*0.785398;
    vec2 o = vec2(cos(a), sin(a))*px;
    float d1 = lin(texture2D(tDepth, vUv+o).x);
    vec3 n1 = texture2D(tNormal, vUv+o).xyz*2.-1.;
    float de = abs(d1-d0)/min(d0,d1);
    float ne = 1.-clamp(dot(n0,n1),0.,1.);
    e = max(e, max(smoothstep(depthK, depthK*2.5, de), smoothstep(normalK, normalK*2., ne)));
  }
  e *= 1. - smoothstep(farFade*0.5, farFade, d0) * 0.85; // distant geometry gets lighter lines
  gl_FragColor = vec4(mix(col.rgb, ink, e*strength), 1.);
}`;

const MIX_FRAG = /* glsl */ `
uniform sampler2D tA; uniform sampler2D tB; uniform float mixv; uniform int mode; uniform vec2 res; varying vec2 vUv;
vec3 dirBlur(sampler2D t, vec2 uv, vec2 dir){ vec3 c=vec3(0.); for(int i=0;i<12;i++){ float k=float(i)/11.-.5; c+=texture2D(t, uv+dir*k).rgb; } return c/12.; }
vec3 zoomBlur(sampler2D t, vec2 uv, float s){ vec3 c=vec3(0.); for(int i=0;i<12;i++){ float k=float(i)/11.; c+=texture2D(t, (uv-.5)*(1.-s*k)+.5).rgb; } return c/12.; }
void main(){
  float m = mixv;
  if(mode==1){ // whip pan: both frames slide + strong horizontal motion blur, peak at middle
    float b = sin(m*3.14159)*0.25;
    vec3 a = dirBlur(tA, vUv+vec2(m*0.6,0.), vec2(b,0.));
    vec3 bb = dirBlur(tB, vUv-vec2((1.-m)*0.6,0.), vec2(b,0.));
    gl_FragColor = vec4(mix(a, bb, smoothstep(.35,.65,m)),1.);
  } else if(mode==2){ // fly-through: zoom blur into A, out of B
    float s = sin(m*3.14159)*0.35;
    vec3 a = zoomBlur(tA, (vUv-.5)/(1.+m*0.6)+.5, s);
    vec3 bb = zoomBlur(tB, (vUv-.5)*(1.+(1.-m)*0.3)+.5, s);
    gl_FragColor = vec4(mix(a, bb, smoothstep(.3,.7,m)),1.);
  } else {
    gl_FragColor = vec4(mix(texture2D(tA,vUv).rgb, texture2D(tB,vUv).rgb, m),1.);
  }
}`;

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tIn; uniform float exposure; uniform float contrast; uniform float saturation; uniform float vignette; uniform float grain; uniform float frame;
uniform vec3 lift; uniform vec3 gain; uniform float ca; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-0.055, step(0.0031308,c)); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d = (vUv-.5)*ca;
  vec3 c = vec3(texture2D(tIn, vUv+d).r, texture2D(tIn, vUv).g, texture2D(tIn, vUv-d).b);
  c = aces(c*exposure);
  c = toSRGB(c);
  c = c*gain + lift*(1.-c);
  c = (c-.5)*contrast+.5;
  float l = dot(c, vec3(.2126,.7152,.0722));
  c = mix(vec3(l), c, saturation);
  float v = smoothstep(.95, .25, length((vUv-.5)*vec2(1.,1.25)));
  c *= mix(1.-vignette, 1., v);
  c += (h(vUv*vec2(1080.,1920.)+frame)-.5)*grain;
  gl_FragColor = vec4(clamp(c,0.,1.),1.);
}`;

// character cut-outs write a flat camera-facing normal and respect alpha
const charNormalMat = (map: THREE.Texture) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } }, side: THREE.DoubleSide,
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ if(texture2D(map,vUv).a<0.5) discard; gl_FragColor=vec4(0.5,0.5,1.,1.); }",
});

export const Pipeline: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const frameRef = useRef(frame); frameRef.current = frame; const fpsRef = useRef(fps); fpsRef.current = fps;
  const { gl, scene, camera, size } = useThree();
  const W = size.width, H = size.height;
  const P = useMemo(() => {
    const mk = (type: THREE.TextureDataType, depth = false) => { const rt = new THREE.WebGLRenderTarget(W, H, { type, colorSpace: THREE.LinearSRGBColorSpace }); if (depth) { rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType; } return rt; };
    const rtScene = mk(THREE.HalfFloatType, true), rtNormal = mk(THREE.UnsignedByteType), rtA = mk(THREE.HalfFloatType), rtB = mk(THREE.HalfFloatType), rtMix = mk(THREE.HalfFloatType), rtLDR = mk(THREE.UnsignedByteType);
    rtNormal.depthBuffer = true;
    const outline = fsPass(OUTLINE_FRAG, { tColor: { value: rtScene.texture }, tDepth: { value: rtScene.depthTexture }, tNormal: { value: rtNormal.texture }, res: { value: new THREE.Vector2(W, H) }, near: { value: 0.1 }, far: { value: 300 }, thick: { value: 2 }, depthK: { value: 0.04 }, normalK: { value: 0.25 }, strength: { value: 1 }, ink: { value: new THREE.Color("#141414") }, farFade: { value: 60 } });
    const mix = fsPass(MIX_FRAG, { tA: { value: rtA.texture }, tB: { value: rtB.texture }, mixv: { value: 0 }, mode: { value: 0 }, res: { value: new THREE.Vector2(W, H) } });
    const grade = fsPass(GRADE_FRAG, { tIn: { value: rtMix.texture }, exposure: { value: 1 }, contrast: { value: 1 }, saturation: { value: 1 }, vignette: { value: 0.2 }, grain: { value: 0.02 }, frame: { value: 0 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) }, ca: { value: 0.002 } });
    const fxaa = fsPass(FXAAShader.fragmentShader, THREE.UniformsUtils.clone(FXAAShader.uniforms));
    (fxaa.mat as THREE.ShaderMaterial).vertexShader = FXAAShader.vertexShader;
    fxaa.mat.uniforms.tDiffuse.value = rtLDR.texture; fxaa.mat.uniforms.resolution.value.set(1 / W, 1 / H);
    const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.6, 0.5, 0.85);
    const normalMat = new THREE.MeshNormalMaterial();
    const charNormals = new Map<THREE.Texture, THREE.ShaderMaterial>();
    return { rtScene, rtNormal, rtA, rtB, rtMix, rtLDR, outline, mix, grade, fxaa, bloom, normalMat, charNormals };
  }, [W, H]);

  const renderShot = (shot: Shot, t: number, target: THREE.WebGLRenderTarget) => {
    for (const [id, g] of setGroups) g.visible = id === shot.set;
    const cam = camera as THREE.PerspectiveCamera;
    const c = cameraAt(shot, t); const origin = setOrigin(shot.set);
    applyCam(cam, c, origin);
    for (const b of billboards) { // yaw-only billboard toward the camera
      if (!b.parent) continue;
      const wp = new THREE.Vector3(); b.getWorldPosition(wp);
      const yaw = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z);
      b.rotation.set(0, yaw, 0);
    }
    scene.fog = SET_FOG[shot.set] ?? null;
    scene.updateMatrixWorld(true);
    // 1. colour + depth
    gl.setRenderTarget(P.rtScene); gl.setClearColor(LOOK.clear, 1); gl.clear(); gl.render(scene, cam);
    // 2. normals (cut-outs get a flat normal and keep their alpha)
    const swapped: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    scene.traverseVisible((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      if ((mat as any).blending === THREE.AdditiveBlending || (mat as any).transparent) { swapped.push([m, m.material]); m.visible = false; return; }
      swapped.push([m, m.material]);
      if (m.userData.cutout && mat.map) {
        if (!P.charNormals.has(mat.map)) P.charNormals.set(mat.map, charNormalMat(mat.map));
        const nm = P.charNormals.get(mat.map)!; nm.uniforms.map.value = mat.map; m.material = nm;
      } else m.material = P.normalMat;
    });
    gl.setRenderTarget(P.rtNormal); gl.setClearColor(new THREE.Color(0.5, 0.5, 1), 1); gl.clear(); gl.render(scene, cam);
    for (const [m, mat] of swapped) { m.material = mat; m.visible = true; }
    // 3. outline composite
    const u = P.outline.mat.uniforms; u.near.value = cam.near; u.far.value = cam.far;
    u.thick.value = LOOK.outline.thickPx * (W / 1080); u.depthK.value = LOOK.outline.depthK; u.normalK.value = LOOK.outline.normalK; u.strength.value = LOOK.outline.strength; u.farFade.value = LOOK.outline.farFade;
    P.outline.run(gl, target);
  };

  useFrame(() => {
    const f = frameRef.current; const t = f / fpsRef.current; const pxScale = W / 1080;
    gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const i = Math.max(0, SHOTS.findIndex((s) => t >= s.from && t < s.to));
    const cur = SHOTS[i === -1 ? SHOTS.length - 1 : i];
    const prev = SHOTS[i - 1];
    const dur = LOOK.transitionDur[cur.transition] ?? 0;
    const inT = t - cur.from;
    if (prev && dur > 0 && inT < dur) {
      renderShot(prev, t, P.rtA); renderShot(cur, t, P.rtB);
      P.mix.mat.uniforms.mixv.value = smooth(inT / dur);
      P.mix.mat.uniforms.mode.value = cur.transition === "whip" ? 1 : cur.transition === "flythrough" ? 2 : 0;
    } else {
      renderShot(cur, t, P.rtB); P.mix.mat.uniforms.mixv.value = 1; P.mix.mat.uniforms.mode.value = 0;
    }
    P.mix.run(gl, P.rtMix);
    // bloom (adds onto rtMix in place)
    P.bloom.strength = LOOK.bloom.strength; P.bloom.radius = LOOK.bloom.radius; P.bloom.threshold = LOOK.bloom.threshold;
    P.bloom.render(gl, null as any, P.rtMix, 0, false);
    const g = P.grade.mat.uniforms; const L = LOOK.grade;
    g.exposure.value = L.exposure; g.contrast.value = L.contrast; g.saturation.value = L.saturation; g.vignette.value = L.vignette; g.grain.value = L.grain; g.frame.value = f % 97; g.lift.value.set(...L.lift); g.gain.value.set(...L.gain); g.ca.value = L.ca;
    P.grade.run(gl, P.rtLDR);
    P.fxaa.run(gl, null);
  }, 1);
  return null;
};
