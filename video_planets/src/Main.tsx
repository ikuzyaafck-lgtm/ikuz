// Lead-owned composition root: 3D canvas + subtitles + audio.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile, getStaticFiles, delayRender, continueRender, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { World } from "./world/Sets";
import { Pipeline } from "./post/Pipeline";
import { Subtitles } from "./post/Subtitles";
import { FPS, DURATION } from "./shared/timeline";

const has = (n: string) => getStaticFiles().some((f) => f.name === n);

// subtitle font (Montserrat, OFL) — block rendering until loaded so every frame is identical
const fontHandle = delayRender("subtitle font");
new FontFace("SubFont", `url(${staticFile("Montserrat.ttf")})`, { weight: "100 900" }).load()
  .then((f) => { (document.fonts as any).add(f); continueRender(fontHandle); })
  .catch(() => continueRender(fontHandle));

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas width={width} height={height} dpr={1}
        gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        camera={{ fov: 36, near: 0.1, far: 300, position: [0, 1.6, 4] }}
        onCreated={({ gl }) => { gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; }}>
        <World t={t} />
        <Pipeline />
      </ThreeCanvas>
      {!(getInputProps() as any).noSubs && <Subtitles />}
      {/* soft ending: fade to black over the last 0.7 s (the music fades with it) */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(0, Math.min(1, (frame - (DURATION - 0.7 * fps)) / (0.7 * fps))) }} />
      {has("vo.wav") && <Audio src={staticFile("vo.wav")} />}
      {has("music.wav") && <Audio src={staticFile("music.wav")} volume={0.32} />}
      {has("sfx.wav") && <Audio src={staticFile("sfx.wav")} volume={0.8} />}
    </AbsoluteFill>
  );
};
