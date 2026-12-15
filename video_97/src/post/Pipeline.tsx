// POST-PROCESSING — owned by the "post" agent.
// Takes over rendering (useFrame priority 1). Per frame:
//   for each visible shot (1, or 2 during a transition):
//     scene colour+depth -> normals(+character mask) -> outline + depth haze -> DOF  => shot buffer
//   transition mix -> bloom -> grade (roll-off, exposure, gamma, contrast, lift, saturation, vignette, grain) -> FXAA -> screen
import * as THREE from "three";
import { getInputProps } from "remotion";
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import { FPS, SHOTS, Shot, clamp, smooth } from "../shared/timeline";
import { todAt } from "../shared/tod";
import { billboards, setGroups, setOrigin } from "../shared/registry";
import { applyCam, cameraAt } from "../camera/rig";
import { LOOK } from "./look";
import { SET_FOG, SET_HAZE } from "../world/Sets";

const quadGeo = new THREE.PlaneGeometry(2, 2);
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function fsPass(frag: string, uniforms: Record<string, THREE.IUniform>) {
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: frag, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(quadGeo, mat); const scene = new THREE.Scene(); scene.add(mesh);
  return { mat, run(gl: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) { gl.setRenderTarget(target); gl.render(scene, orthoCam); } };
}

// Outline + haze. Normal pass: rgb = view normal, a = 1 for character cut-outs, 0 for environment.
// Output alpha = linear depth (consumed by the DOF pass).
const OUTLINE_FRAG = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tNormal;
uniform vec2 res; uniform float near; uniform float far;
uniform float charR; uniform float charStr; uniform float charDepthK;
uniform float envR; uniform float envStr; uniform float envDepthK; uniform float envNormalK; uniform float farFade;
uniform vec3 ink; uniform vec3 hazeCol; uniform float hazeAmt; uniform float hazeStart; uniform float hazeDen;
varying vec2 vUv;
float lin(float d){ float z=d*2.-1.; return (2.*near*far)/(far+near-z*(far-near)); }
void main(){
  vec4 col = texture2D(tColor, vUv);
  float d0 = lin(texture2D(tDepth, vUv).x);
  vec4 nm0 = texture2D(tNormal, vUv);
  vec3 n0 = nm0.xyz*2.-1.; float m0 = step(.5, nm0.a);
  // character contour: mask change or depth jump touching a character, two rings (no gaps)
  float ec = 0.;
  for(int r=0;r<2;r++){
    float rad = r==0 ? charR : charR*0.5;
    for(int i=0;i<12;i++){
      float a = float(i)*0.523599 + float(r)*0.2618;
      vec2 o = vec2(cos(a), sin(a))*rad/res;
      float d1 = lin(texture2D(tDepth, vUv+o).x);
      float m1 = step(.5, texture2D(tNormal, vUv+o).a);
      float de = abs(d1-d0)/min(d0,d1);
      float e = abs(m1-m0);
      e = max(e, max(m0,m1)*smoothstep(charDepthK, charDepthK*2., de));
      ec = max(ec, e);
    }
  }
  // environment: thin faint line, faded with distance
  float ee = 0.;
  for(int i=0;i<8;i++){
    float a = float(i)*0.785398;
    vec2 o = vec2(cos(a), sin(a))*envR/res;
    float d1 = lin(texture2D(tDepth, vUv+o).x);
    vec4 nm1 = texture2D(tNormal, vUv+o);
    vec3 n1 = nm1.xyz*2.-1.;
    float de = abs(d1-d0)/min(d0,d1);
    float ne = 1.-clamp(dot(n0,n1),0.,1.);
    ee = max(ee, max(smoothstep(envDepthK, envDepthK*2.5, de), smoothstep(envNormalK, envNormalK*2., ne)));
  }
  ee *= 1. - smoothstep(farFade*0.3, farFade, d0);
  float haze = hazeAmt*(1.-exp(-max(d0-hazeStart,0.)*hazeDen));
  vec3 c = mix(col.rgb, hazeCol, haze);
  c = mix(c, ink, clamp(ee*envStr*(1.-haze), 0., 1.));
  c = mix(c, ink, ec*charStr);
  gl_FragColor = vec4(c, d0);
}`;

// Depth of field: gather from a half-res copy along a golden-angle spiral; in-focus samples are
// excluded from background blur so characters do not bleed halos.
const DOF_FRAG = /* glsl */ `
uniform sampler2D tSharp; uniform sampler2D tHalf; uniform vec2 res; uniform float focus; uniform float maxPx; uniform float range; uniform float fgK;
varying vec2 vUv;
float coc(float d){ float x=(d-focus)/max(d,1e-3); return x>0. ? clamp(x*range,0.,1.) : clamp(-x*fgK,0.,1.); }
void main(){
  vec4 s = texture2D(tSharp, vUv); float c0 = coc(s.a);
  if(c0 < 0.02){ gl_FragColor = s; return; }
  vec3 acc = vec3(0.); float ws = 0.;
  for(int i=0;i<20;i++){
    float fi = float(i);
    float r = sqrt((fi+.5)/20.)*c0*maxPx; float a = fi*2.39996;
    vec4 t = texture2D(tHalf, vUv + vec2(cos(a), sin(a))*r/res);
    float w = smoothstep(0.0, 0.15, coc(t.a)) + 0.002;
    acc += t.rgb*w; ws += w;
  }
  vec3 b = acc/ws;
  gl_FragColor = vec4(mix(s.rgb, b, smoothstep(0., .35, c0)), s.a);
}`;
const COPY_FRAG = "uniform sampler2D tIn; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tIn, vUv); }";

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
uniform sampler2D tIn; uniform float exposure; uniform float gamma; uniform float contrast; uniform float saturation; uniform float vignette; uniform float grain; uniform float frame;
uniform vec3 lift; uniform vec3 gain; uniform float ca; uniform float knee; uniform float white; uniform float inkProtect; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-0.055, step(0.0031308,c)); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d = (vUv-.5)*ca;
  vec3 c = vec3(texture2D(tIn, vUv+d).r, texture2D(tIn, vUv).g, texture2D(tIn, vUv-d).b);
  c = max(c, 0.);
  float m = max(c.r, max(c.g, c.b));
  if(m > knee){ float x = m-knee; float mm = knee + x/(1.+x/(white-knee)); c *= mm/m; } // hue-preserving roll-off
  c = aces(c*exposure);
  c = toSRGB(c);
  c = c*gain;
  c = pow(max(c,0.), vec3(1./gamma));
  c = (c-.5)*contrast+.5;
  // lift the blacks (navy), but keep dark NEUTRAL pixels (the comic ink) pure black
  vec3 cc = clamp(c,0.,1.); float mx = max(cc.r,max(cc.g,cc.b)); float mn = min(cc.r,min(cc.g,cc.b));
  float relC = mx > 1e-3 ? (mx-mn)/mx : 0.;
  float isInk = (1.-smoothstep(0.15, 0.4, relC)) * (1.-smoothstep(0.08, 0.25, dot(cc, vec3(.2126,.7152,.0722))));
  c = c + lift*(1.-cc)*(1.-isInk*inkProtect);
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
// cut-out environment pieces (signs, boards, leaves with alpha): flat normal, alpha 0, respect the cut-out.
// They are flagged transparent for their alpha edges but are OPAQUE occluders: if the normal pass skipped them, the
// outline shader would draw edges of whatever is behind them across their surface (PLAYBOOK §21A).
const cutoutEnvNormalMat = (map: THREE.Texture | null, cut: number) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, cut: { value: cut }, useMap: { value: map ? 1 : 0 } }, side: THREE.DoubleSide,
  vertexShader: "#include <common>\nvarying vec2 vUv; varying vec3 vN; void main(){ vUv=uv;\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\nvN=normalize(transformedNormal);\n#include <begin_vertex>\n#include <project_vertex>\n}",
  fragmentShader: "uniform sampler2D map; uniform float cut; uniform float useMap; varying vec2 vUv; varying vec3 vN; void main(){ if(useMap>0.5 && texture2D(map,vUv).a<cut) discard; vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*0.5+0.5,0.); }",
});
// environment: view-space normal, alpha 0 (= "not a character"); supports instancing via three chunks
const envNormalMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: `#include <common>
varying vec3 vN;
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
vN = normalize(transformedNormal);
#include <begin_vertex>
#include <project_vertex>
}`,
  fragmentShader: "varying vec3 vN; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*0.5+0.5, 0.); }",
});

const _wp = new THREE.Vector3(), _fw = new THREE.Vector3(), _ndc = new THREE.Vector3();
const _hazeC = new THREE.Color();
/** true when the object and all its ancestors are visible */
function shown(o: THREE.Object3D) { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; }
/** view depth of the nearest visible character (billboard root) inside the frame */
function nearestCharDepth(cam: THREE.PerspectiveCamera): number | null {
  cam.getWorldDirection(_fw); let best: number | null = null;
  for (const b of billboards) {
    if (!b.parent || !shown(b)) continue;
    b.getWorldPosition(_wp); _wp.y += 1.0 * b.scale.y;
    const d = _wp.clone().sub(cam.position).dot(_fw);
    if (d < cam.near * 2) continue;
    _ndc.copy(_wp).project(cam);
    if (Math.abs(_ndc.x) > 1.05 || Math.abs(_ndc.y) > 1.1) continue;
    if (best === null || d < best) best = d;
  }
  return best;
}

export const Pipeline: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const frameRef = useRef(frame); frameRef.current = frame; const fpsRef = useRef(fps); fpsRef.current = fps;
  const { gl, scene, camera, size } = useThree();
  const W = size.width, H = size.height;
  const P = useMemo(() => {
    const mk = (type: THREE.TextureDataType, depth = false, w = W, h = H) => { const rt = new THREE.WebGLRenderTarget(w, h, { type, colorSpace: THREE.LinearSRGBColorSpace }); if (depth) { rt.depthTexture = new THREE.DepthTexture(w, h); rt.depthTexture.type = THREE.UnsignedIntType; } return rt; };
    const rtScene = mk(THREE.HalfFloatType, true), rtNormal = mk(THREE.UnsignedByteType), rtA = mk(THREE.HalfFloatType), rtB = mk(THREE.HalfFloatType), rtMix = mk(THREE.HalfFloatType), rtLDR = mk(THREE.UnsignedByteType);
    const rtOut = mk(THREE.HalfFloatType), rtHalf = mk(THREE.HalfFloatType, false, Math.ceil(W / 2), Math.ceil(H / 2));
    rtNormal.depthBuffer = true;
    const outline = fsPass(OUTLINE_FRAG, { tColor: { value: rtScene.texture }, tDepth: { value: rtScene.depthTexture }, tNormal: { value: rtNormal.texture }, res: { value: new THREE.Vector2(W, H) }, near: { value: 0.1 }, far: { value: 300 },
      charR: { value: 2 }, charStr: { value: 1 }, charDepthK: { value: 0.02 }, envR: { value: 1 }, envStr: { value: 0.4 }, envDepthK: { value: 0.05 }, envNormalK: { value: 0.35 }, farFade: { value: 30 },
      ink: { value: new THREE.Color("#0b0b0d") }, hazeCol: { value: new THREE.Color() }, hazeAmt: { value: 0 }, hazeStart: { value: 6 }, hazeDen: { value: 0.03 } });
    const copy = fsPass(COPY_FRAG, { tIn: { value: rtOut.texture } });
    const dof = fsPass(DOF_FRAG, { tSharp: { value: rtOut.texture }, tHalf: { value: rtHalf.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 10 }, maxPx: { value: 8 }, range: { value: 1 }, fgK: { value: 0.5 } });
    const mix = fsPass(MIX_FRAG, { tA: { value: rtA.texture }, tB: { value: rtB.texture }, mixv: { value: 0 }, mode: { value: 0 }, res: { value: new THREE.Vector2(W, H) } });
    const grade = fsPass(GRADE_FRAG, { tIn: { value: rtMix.texture }, exposure: { value: 1 }, gamma: { value: 1 }, contrast: { value: 1 }, saturation: { value: 1 }, vignette: { value: 0.2 }, grain: { value: 0.02 }, frame: { value: 0 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) }, ca: { value: 0.002 }, inkProtect: { value: 1 }, knee: { value: 1 }, white: { value: 4 } });
    const fxaa = fsPass(FXAAShader.fragmentShader, THREE.UniformsUtils.clone(FXAAShader.uniforms));
    (fxaa.mat as THREE.ShaderMaterial).vertexShader = FXAAShader.vertexShader;
    fxaa.mat.uniforms.tDiffuse.value = rtLDR.texture; fxaa.mat.uniforms.resolution.value.set(1 / W, 1 / H);
    const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.6, 0.5, 0.85);
    const normalMat = envNormalMat();
    const charNormals = new Map<THREE.Texture, THREE.ShaderMaterial>();
    return { rtScene, rtNormal, rtA, rtB, rtMix, rtLDR, rtOut, rtHalf, outline, copy, dof, mix, grade, fxaa, bloom, normalMat, charNormals, cutoutNormals: new Map<any, THREE.ShaderMaterial>() };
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
    const fog = SET_FOG[shot.set] ?? null;
    scene.fog = fog;
    scene.updateMatrixWorld(true);
    // 1. colour + depth
    gl.setRenderTarget(P.rtScene); gl.setClearColor(LOOK.clear, 1); gl.clear(); gl.render(scene, cam);
    // 2. normals (cut-outs get a flat normal, alpha=1 marks "character"; environment alpha=0)
    const swapped: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    const selfNormal: THREE.ShaderMaterial[] = [];
    scene.traverseVisible((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      // custom-shader cut-outs (instanced crowds etc.) draw themselves as occluders in the normal pass (PLAYBOOK §21A)
      if ((mat as any).userData?.normalPass === "self" && (mat as any).uniforms?.uNormalPass) { (mat as any).uniforms.uNormalPass.value = 1; (mat as any).userData._blend = (mat as any).blending; (mat as any).blending = THREE.NoBlending; selfNormal.push(mat as any); return; }
      const occluder = (mat as any).transparent && (mat as any).blending !== THREE.AdditiveBlending && (mat as any).depthWrite !== false
        && ((mat as any).alphaTest > 0 || ((mat as any).opacity ?? 1) >= 0.95) && !m.userData.cutout && !(mat as any).isShaderMaterial;
      if (occluder) {
        swapped.push([m, m.material]);
        const key = (mat as any).map ?? mat;
        if (!P.cutoutNormals.has(key)) P.cutoutNormals.set(key, cutoutEnvNormalMat((mat as any).map ?? null, Math.max(0.5, (mat as any).alphaTest || 0)));
        m.material = P.cutoutNormals.get(key)!; return;
      }
      if ((mat as any).blending === THREE.AdditiveBlending || (mat as any).transparent) { swapped.push([m, m.material]); m.visible = false; return; }
      swapped.push([m, m.material]);
      if (m.userData.cutout && mat.map) {
        if (!P.charNormals.has(mat.map)) P.charNormals.set(mat.map, charNormalMat(mat.map));
        const nm = P.charNormals.get(mat.map)!; nm.uniforms.map.value = mat.map; m.material = nm;
      } else m.material = P.normalMat;
    });
    const bg = scene.background; scene.background = null; scene.fog = null;
    gl.setRenderTarget(P.rtNormal); gl.setClearColor(new THREE.Color(0.5, 0.5, 1), 0); gl.clear(); gl.render(scene, cam);
    scene.background = bg; scene.fog = fog;
    for (const [m, mat] of swapped) { m.material = mat; m.visible = true; }
    for (const mat of selfNormal) { mat.uniforms.uNormalPass.value = 0; mat.blending = mat.userData._blend; }
    // 3. outline + haze composite (alpha = linear depth)
    const ART = (getInputProps() as any).art; // "art" look (user refs 1+4): ink outline on the whole world + strong background blur
    const O = ART ? { ...LOOK.outline, charPx: 5.0, envPx: 4.6, envStrength: 1.0, envDepthK: 0.03, envNormalK: 0.22, farFade: 70 } : LOOK.outline, k = Math.min(W, H) / 1080;
    const u = P.outline.mat.uniforms; u.near.value = cam.near; u.far.value = cam.far;
    u.charR.value = Math.max(1, O.charPx * k / 2); u.charStr.value = O.charStrength; u.charDepthK.value = O.charDepthK;
    u.envR.value = Math.max(0.75, O.envPx * k); u.envStr.value = O.envStrength; u.envDepthK.value = O.envDepthK; u.envNormalK.value = O.envNormalK; u.farFade.value = O.farFade;
    u.ink.value.set(O.ink);
    const Hz = LOOK.haze;
    _hazeC.set(Hz.color); if (fog) _hazeC.lerp((fog as THREE.Fog).color, 0.5);
    u.hazeCol.value.copy(_hazeC); u.hazeAmt.value = Hz.amount * (SET_HAZE[shot.set] ?? 1); u.hazeStart.value = Hz.start; u.hazeDen.value = Hz.density;
    P.outline.run(gl, P.rtOut);
    // 4. depth of field (focus = nearest visible character)
    const D = (getInputProps() as any).art ? { ...LOOK.dof, maxPx: 26, range: 0.7 } : LOOK.dof;
    P.copy.run(gl, P.rtHalf);
    const du = P.dof.mat.uniforms;
    du.focus.value = nearestCharDepth(cam) ?? D.fallbackFocus; du.maxPx.value = D.maxPx * k; du.range.value = D.range; du.fgK.value = D.fgK;
    P.dof.run(gl, target);
  };

  useFrame(() => {
    const f = frameRef.current; const t = f / fpsRef.current;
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
    // bloom (adds onto rtMix in place, half res)
    const NB = (getInputProps() as any).night; P.bloom.strength = NB ? 0.45 : LOOK.bloom.strength; P.bloom.radius = NB ? 0.35 : LOOK.bloom.radius; P.bloom.threshold = NB ? 0.9 : LOOK.bloom.threshold;
    P.bloom.render(gl, null as any, P.rtMix, 0, false);
    const g = P.grade.mat.uniforms;
    // 1997 long: DAY = the user's reference frame (warm, ~20 % less saturated than the ART short, firmer S-curve, brown shadows);
    // towards the light evening (tod phase → 1) the contrast softens and the gain warms up (user: "не так приторно", not dark).
    const ph = todAt(t), ev = clamp((ph - 0.5) / 0.5), G0 = LOOK.grade;
    const L = { ...G0, saturation: G0.saturation * (1.08 + 0.06 * ev), contrast: G0.contrast * (1.12 - 0.1 * ev), gamma: G0.gamma * (1 + 0.04 * ev),
      lift: [0.04 + 0.01 * ev, 0.034 + 0.008 * ev, 0.03 + 0.03 * ev] as [number, number, number],
      gain: [1.03 + 0.02 * ev, 0.995 - 0.01 * ev, 0.93 - 0.02 * ev] as [number, number, number] };
    g.exposure.value = L.exposure; g.gamma.value = L.gamma; g.contrast.value = L.contrast; g.saturation.value = L.saturation; g.vignette.value = L.vignette; g.grain.value = L.grain; g.frame.value = f % 97; g.lift.value.set(...L.lift); g.gain.value.set(...L.gain); g.ca.value = L.ca;
    g.inkProtect.value = L.inkProtect; g.knee.value = L.rolloff.knee; g.white.value = L.rolloff.white;
    P.grade.run(gl, P.rtLDR);
    P.fxaa.run(gl, null);
  }, 1);
  return null;
};
