export const LANE_COUNT = 4;
export const LANE_WIDTH = 3;
export const TRACK_WIDTH = LANE_COUNT * LANE_WIDTH;
export const SEGMENT_LENGTH = 100;
export const SEGMENT_COUNT = 5;
export const GATE_SPACING = 60;
export const GATE_POOL_SIZE = 4;
export const INITIAL_SPEED = 20;
export const MAX_SPEED = 50;
export const SPEED_STREAK_BONUS = 0.5;
export const WRONG_LIMIT = 3;
export const POWERUP_SPAWN_CHANCE = 0.3;
export const DOUBLE_POINTS_QUESTIONS = 5;

export const ZONE_THRESHOLDS = {
  desert: 500,
  snow: 1500,
} as const;

export const ZONE_COLOURS = {
  grass: { ground: "#4a7c3f", sky: "#87ceeb", fog: "#87ceeb" },
  desert: { ground: "#c2a366", sky: "#f4d98c", fog: "#f4d98c" },
  snow: { ground: "#e8e8f0", sky: "#b0c4de", fog: "#b0c4de" },
} as const;

export function laneX(lane: number): number {
  const halfTrack = (LANE_COUNT - 1) * LANE_WIDTH * 0.5;
  return lane * LANE_WIDTH - halfTrack;
}
