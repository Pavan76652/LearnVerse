import type { CSSProperties } from 'react';
import type { Transition, Variants } from 'framer-motion';

/**
 * Cinematic scene transition presets. Each drives the story stage through
 * `enter` → `center` → `exit` states; directional presets receive the
 * navigation direction (1 = forward, -1 = back) as the `custom` value.
 */
export type SceneTransitionKind = 'fade' | 'slide' | 'zoom' | 'blur' | 'flip' | 'reveal';

export interface SceneTransitionPreset {
  variants: Variants;
  transition: Transition;
  /** Extra style required on the stage wrapper (e.g. perspective for flip). */
  stageStyle?: CSSProperties;
}

const EASE_CINEMATIC = [0.32, 0.72, 0, 1];

export const SCENE_TRANSITIONS: Record<SceneTransitionKind, SceneTransitionPreset> = {
  /** Simple cross-fade — the calmest option. */
  fade: {
    variants: {
      enter: { opacity: 0 },
      center: { opacity: 1 },
      exit: { opacity: 0 },
    },
    transition: { duration: 0.3, ease: 'easeInOut' },
  },

  /** Directional slide (the default): scenes glide in the travel direction. */
  slide: {
    variants: {
      enter: (direction: number) => ({ opacity: 0, x: direction * 48 }),
      center: { opacity: 1, x: 0 },
      exit: (direction: number) => ({ opacity: 0, x: direction * -48 }),
    },
    transition: { duration: 0.35, ease: EASE_CINEMATIC },
  },

  /** Gentle dolly zoom: new scene grows in, old scene drifts past the camera. */
  zoom: {
    variants: {
      enter: { opacity: 0, scale: 0.94 },
      center: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 1.04 },
    },
    transition: { duration: 0.38, ease: EASE_CINEMATIC },
  },

  /** Rack-focus blur: scenes defocus out and sharpen in. */
  blur: {
    variants: {
      enter: { opacity: 0, filter: 'blur(10px)', scale: 0.985 },
      center: { opacity: 1, filter: 'blur(0px)', scale: 1 },
      exit: { opacity: 0, filter: 'blur(10px)', scale: 1.015 },
    },
    transition: { duration: 0.4, ease: 'easeOut' },
  },

  /** Card flip around the vertical axis, following navigation direction. */
  flip: {
    variants: {
      enter: (direction: number) => ({ opacity: 0, rotateY: direction * 60 }),
      center: { opacity: 1, rotateY: 0 },
      exit: (direction: number) => ({ opacity: 0, rotateY: direction * -60 }),
    },
    transition: { duration: 0.45, ease: EASE_CINEMATIC },
    stageStyle: { perspective: 1200 },
  },

  /** Curtain reveal: the scene is wiped in along the travel direction. */
  reveal: {
    variants: {
      enter: (direction: number) => ({
        opacity: 0.4,
        y: 10,
        clipPath: direction >= 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',
      }),
      center: { opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0%)' },
      exit: { opacity: 0, y: -8 },
    },
    transition: { duration: 0.45, ease: EASE_CINEMATIC },
  },
};

export const DEFAULT_SCENE_TRANSITION: SceneTransitionKind = 'slide';
