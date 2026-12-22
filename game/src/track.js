// The Cinder Canyon circuit: straights, sweepers, an S-bend, a hill crest
// over the start gantry, item boxes, turbo pads and roadside dressing.
import { SEG_LEN, RUMBLE } from './config.js';
import { makeKartRng } from './rng.js';

const ROAD_KIND = {
  straight: { enter: 25, hold: 25, leave: 25, curve: 0, hill: 0 },
  easy: { enter: 30, hold: 30, leave: 30, curve: 2, hill: 12 },
  medium: { enter: 40, hold: 40, leave: 40, curve: 4, hill: 24 },
  hard: { enter: 45, hold: 45, leave: 45, curve: 6, hill: 36 },
};

function easeInKart(a, b, t) { return a + (b - a) * t * t; }
function easeInOutKart(a, b, t) { return a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5); }

export function buildCinderTrack(seedValue) {
  const rng = makeKartRng(seedValue * 7919 + 17);
  const segments = [];
  let lastY = 0;
  const addSegment = (curve, y) => {
    const n = segments.length;
    segments.push({
      index: n,
      curve,
      p1: { world: { x: 0, y: lastY, z: n * SEG_LEN }, camera: {}, screen: {} },
      p2: { world: { x: 0, y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
      sprites: [],
      karts: [],
      itemBox: null,
      turboPad: false,
      banana: null,
      color: Math.floor(n / RUMBLE) % 2,
      fog: 0,
      clip: 0,
      looped: false,
    });
    lastY = y;
  };
  const addRoad = (enter, hold, leave, curve, hill) => {
    const startY = lastY;
    const endY = startY + hill * SEG_LEN;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n += 1) {
      addSegment(easeInKart(0, curve, n / enter),
        easeInOutKart(startY, endY, n / total));
    }
    for (let n = 0; n < hold; n += 1) {
      addSegment(curve, easeInOutKart(startY, endY, (enter + n) / total));
    }
    for (let n = 0; n < leave; n += 1) {
      addSegment(easeInOutKart(curve, 0, n / leave),
        easeInOutKart(startY, endY, (enter + hold + n) / total));
    }
  };
  const addKind = (kind, curveSign, hillSign) => {
    const spec = ROAD_KIND[kind];
    addRoad(spec.enter, spec.hold, spec.leave,
      spec.curve * curveSign, spec.hill * hillSign);
  };

  addKind('straight', 0, 0);
  addKind('easy', 1, 1);
  addKind('medium', -1, -1);
  addKind('straight', 0, 1);
  addKind('hard', 1, 0);
  addKind('easy', -1, -1);
  addKind('medium', 1, 1);
  addKind('straight', 0, -1);
  addKind('hard', -1, 1);
  addKind('easy', 1, -1);
  addKind('medium', -1, 0);
  addKind('straight', 0, 0);
  addRoad(30, 30, 30, 3, -lastY / SEG_LEN);

  const trackLength = segments.length * SEG_LEN;
  const spriteKinds = ['cactus', 'lamp', 'rock', 'sign', 'palm', 'arch'];
  for (let n = 10; n < segments.length; n += rng.int(4, 9)) {
    const side = rng.next() < 0.5 ? -1 : 1;
    segments[n].sprites.push({
      kind: rng.pick(spriteKinds),
      offset: side * rng.range(2.4, 4.6),
      scale: rng.range(0.8, 1.5),
    });
    if (rng.next() < 0.4) {
      segments[n].sprites.push({
        kind: rng.pick(spriteKinds),
        offset: -side * rng.range(2.6, 5.2),
        scale: rng.range(0.7, 1.3),
      });
    }
  }
  for (let n = 60; n < segments.length; n += 95) {
    segments[n].itemBox = { offset: [-0.55, 0, 0.55][rng.int(0, 2)], taken: 0 };
    segments[n + 2].itemBox = { offset: [-0.55, 0, 0.55][rng.int(0, 2)], taken: 0 };
  }
  for (let n = 130; n < segments.length; n += 170) {
    segments[n].turboPad = true;
    segments[n + 1].turboPad = true;
  }
  segments[2].gantry = true;
  return { segments, trackLength };
}

export function findSegment(track, z) {
  const idx = Math.floor(z / SEG_LEN) % track.segments.length;
  return track.segments[(idx + track.segments.length) % track.segments.length];
}
