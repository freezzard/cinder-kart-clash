// Shared tuning for Cinder Kart Clash: canvas, road geometry, race length
// and the eight kart liveries the grid is painted from.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SEG_LEN = 200;
export const RUMBLE = 3;
export const ROAD_W = 2100;
export const LANES = 3;
export const DRAW_SEGMENTS = 90;
export const CAMERA_HEIGHT = 1150;
export const CAMERA_DEPTH = 0.84;
export const PLAYER_Z = CAMERA_HEIGHT * CAMERA_DEPTH;
export const MAX_SPEED = SEG_LEN * 62;
export const TOTAL_LAPS = 3;
export const CENTRIFUGAL = 0.31;

export const LIVERIES = [
  { name: 'YOU', body: '#ffcf3f', trim: '#e63b2e', helmet: '#fff6e0', number: '7' },
  { name: 'VEX', body: '#7c3aed', trim: '#22d3ee', helmet: '#1e1b4b', number: '3' },
  { name: 'MIRA', body: '#06b6d4', trim: '#f0fdfa', helmet: '#164e63', number: '5' },
  { name: 'ORO', body: '#f97316', trim: '#7c2d12', helmet: '#fff7ed', number: '9' },
  { name: 'JUNO', body: '#22c55e', trim: '#14532d', helmet: '#fefce8', number: '2' },
  { name: 'KAI', body: '#3b82f6', trim: '#facc15', helmet: '#eff6ff', number: '8' },
  { name: 'RUBA', body: '#ec4899', trim: '#500724', helmet: '#fdf2f8', number: '4' },
  { name: 'SOL', body: '#f8fafc', trim: '#dc2626', helmet: '#111827', number: '6' },
];

export const ITEM_LABEL = {
  none: 'ITEM ---',
  boost: 'ITEM: TURBO',
  banana: 'ITEM: BANANA',
  rocket: 'ITEM: ROCKET',
};
