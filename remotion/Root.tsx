import { Composition, registerRoot } from "remotion";

import { PRESET_CONTROL_DEFINITIONS } from "@/lib/animation/preset-controls";
import {
  COMPOSITION_HEIGHT,
  COMPOSITION_WIDTH,
  PREVIEW_FPS,
  PREVIEW_TOTAL_FRAMES,
} from "@/lib/animation/timeline";
import { DEFAULT_STUDIO_STATE } from "@/lib/state/studio-state";
import { TextAnimationComposition, type TextAnimationCompositionProps } from "@/remotion/Composition";
import { REMOTION_COMPOSITION_ID } from "@/remotion/constants";

const defaultControls = PRESET_CONTROL_DEFINITIONS[DEFAULT_STUDIO_STATE.presetId];

const defaultProps: TextAnimationCompositionProps = {
  text: DEFAULT_STUDIO_STATE.text,
  presetId: DEFAULT_STUDIO_STATE.presetId,
  bgColor: DEFAULT_STUDIO_STATE.bgColor,
  textColor: DEFAULT_STUDIO_STATE.textColor,
  speed: defaultControls.speed.defaultValue,
  timing: defaultControls.timing.defaultValue,
};

const RemotionRoot = () => {
  return (
    <Composition
      id={REMOTION_COMPOSITION_ID}
      component={TextAnimationComposition}
      defaultProps={defaultProps}
      durationInFrames={PREVIEW_TOTAL_FRAMES}
      fps={PREVIEW_FPS}
      height={COMPOSITION_HEIGHT}
      width={COMPOSITION_WIDTH}
    />
  );
};

registerRoot(RemotionRoot);
