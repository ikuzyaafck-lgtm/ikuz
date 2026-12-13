import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { DURATION, FPS, HEIGHT, WIDTH } from "./shared/timeline";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={Main} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* fast preview for iteration: same timeline, half size, 30 fps */}
    <Composition id="Preview" component={Main} durationInFrames={Math.floor(DURATION / 2)} fps={30} width={540} height={960} />
  </>
);
