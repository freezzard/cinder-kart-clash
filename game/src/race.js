// Race simulation: player physics, seven rival drivers with rubber-band
// pace, item boxes, turbo pads, bananas, rockets, laps and live position.
import { SEG_LEN, MAX_SPEED, TOTAL_LAPS, CENTRIFUGAL, LIVERIES, PLAYER_Z } from './config.js';
import { clampKart, wrapKart, overlapKart, makeKartRng } from './rng.js';
import { buildCinderTrack, findSegment } from './track.js';

export function makeKartRace(seedValue) {
  const rng = makeKartRng(seedValue * 31 + 7);
  const track = buildCinderTrack(seedValue);
  const rivals = LIVERIES.slice(1).map((livery, i) => ({
    livery,
    offset: [-0.55, 0.55, -0.3, 0.3, -0.62, 0.62, 0][i],
    z: (i + 2) * SEG_LEN * 2.2,
    speed: 0,
    pace: rng.range(0.82, 0.94),
    wobble: rng.range(0, Math.PI * 2),
    spin: 0,
    finishedAt: 0,
    progress: 0,
  }));
  const race = {
    track,
    rivals,
    rng,
    phase: 'title',
    countdown: 3.6,
    time: 0,
    player: {
      x: 0, position: 0, speed: 0, lap: 1, item: 'none',
      boost: 0, spin: 0, driftCharge: 0, finishedAt: 0, progress: 0,
    },
    rockets: [],
    message: '',
    messageTime: 0,
    skyOffset: 0,
    hillOffset: 0,
    shake: 0,
    events: [],
  };
  return race;
}

function rivalProgress(race, rival) {
  return rival.progress;
}

export function raceStandings(race) {
  const rows = race.rivals.map((rival) => ({
    name: rival.livery.name, progress: rivalProgress(race, rival),
    finishedAt: rival.finishedAt, isPlayer: false,
  }));
  rows.push({
    name: 'YOU', progress: race.player.progress,
    finishedAt: race.player.finishedAt, isPlayer: true,
  });
  rows.sort((a, b) => {
    const aDone = a.finishedAt > 0 ? 1 : 0;
    const bDone = b.finishedAt > 0 ? 1 : 0;
    if (aDone !== bDone) return bDone - aDone;
    if (aDone === 1) return a.finishedAt - b.finishedAt;
    return b.progress - a.progress;
  });
  return rows;
}

export function playerPlace(race) {
  const rows = raceStandings(race);
  return rows.findIndex((row) => row.isPlayer) + 1;
}

function sayKart(race, text) {
  race.message = text;
  race.messageTime = 2.2;
}

function useKartItem(race) {
  const player = race.player;
  const item = player.item;
  if (item === 'none' || race.phase !== 'race') return;
  player.item = 'none';
  race.events.push('useItem');
  if (item === 'boost') {
    player.boost = Math.max(player.boost, 2.4);
    sayKart(race, 'TURBO!');
  }
  if (item === 'banana') {
    const seg = findSegment(race.track, player.position - SEG_LEN * 2);
    seg.banana = { offset: player.x };
    sayKart(race, 'BANANA DROPPED');
  }
  if (item === 'rocket') {
    race.rockets.push({
      z: player.position + PLAYER_Z + SEG_LEN * 2,
      offset: player.x, life: 4,
    });
    sayKart(race, 'ROCKET AWAY!');
  }
}

function stepRival(race, rival, dt) {
  const player = race.player;
  const gap = rival.progress - player.progress;
  let target = MAX_SPEED * rival.pace;
  if (gap > SEG_LEN * 140) target *= 0.9;
  if (gap < -SEG_LEN * 140) target *= 1.06;
  if (rival.spin > 0) {
    rival.spin -= dt;
    target = MAX_SPEED * 0.18;
  }
  rival.speed += clampKart(target - rival.speed, -MAX_SPEED * dt, MAX_SPEED * 0.35 * dt);
  rival.z = wrapKart(rival.z + rival.speed * dt, race.track.trackLength);
  rival.progress += rival.speed * dt;
  rival.wobble += dt * 0.7;
  const seg = findSegment(race.track, rival.z);
  const laneGoal = Math.sin(rival.wobble) * 0.45 - seg.curve * 0.06;
  rival.offset += clampKart(laneGoal - rival.offset, -dt * 0.5, dt * 0.5);
  if (seg.banana && overlapKart(rival.offset, 0.55, seg.banana.offset, 0.4, 0.8)) {
    seg.banana = null;
    rival.spin = 1.6;
    race.events.push('spin');
    sayKart(race, `${rival.livery.name} SLIPPED!`);
  }
  const totalNeeded = race.track.trackLength * TOTAL_LAPS;
  if (rival.finishedAt === 0 && rival.progress >= totalNeeded) {
    rival.finishedAt = race.time;
  }
}

export function stepKartRace(race, input, dt) {
  const player = race.player;
  race.events = [];
  if (race.messageTime > 0) race.messageTime -= dt;
  const actions = input.drain();
  actions.forEach((action) => {
    if (action === 'start' && race.phase === 'title') {
      race.phase = 'countdown';
      race.countdown = 3.6;
      race.events.push('unlock');
    }
    if (action === 'item') useKartItem(race);
    if (action === 'restart' && race.phase !== 'title') {
      race.events.push('restart');
    }
    if (action === 'pause' && (race.phase === 'race' || race.phase === 'paused')) {
      race.phase = race.phase === 'race' ? 'paused' : 'race';
    }
    if (action === 'mute') race.events.push('mute');
  });
  if (race.phase === 'title' || race.phase === 'paused') return;
  if (race.phase === 'countdown') {
    const before = Math.ceil(race.countdown);
    race.countdown -= dt;
    const after = Math.ceil(race.countdown);
    if (after !== before && after >= 0) race.events.push(after === 0 ? 'go' : 'count');
    if (race.countdown <= 0) {
      race.phase = 'race';
      sayKart(race, 'GO!');
    }
    return;
  }
  race.time += dt;
  const playerSeg = findSegment(race.track, player.position + PLAYER_Z);
  const speedRatio = player.speed / MAX_SPEED;
  const steer = input.steer();
  const dx = dt * 2.1 * speedRatio;
  player.x += steer * dx;
  player.x -= dx * speedRatio * playerSeg.curve * CENTRIFUGAL;
  const drifting = input.held.drift && Math.abs(steer) > 0 && speedRatio > 0.45;
  if (drifting) {
    player.driftCharge = Math.min(1.6, player.driftCharge + dt);
    player.x += steer * dt * 0.9;
  }
  if (!drifting && player.driftCharge > 0.7) {
    player.boost = Math.max(player.boost, player.driftCharge);
    sayKart(race, 'DRIFT BOOST!');
    race.events.push('useItem');
  }
  if (!drifting) player.driftCharge = 0;
  if (player.boost > 0) player.boost -= dt;
  if (player.spin > 0) player.spin -= dt;
  const topSpeed = MAX_SPEED * (player.boost > 0 ? 1.32 : 1);
  if (input.held.gas && player.spin <= 0) {
    player.speed += MAX_SPEED * 0.42 * dt;
  }
  if (input.held.brake) player.speed -= MAX_SPEED * 0.9 * dt;
  if (!input.held.gas) player.speed -= MAX_SPEED * 0.16 * dt;
  if (Math.abs(player.x) > 1 && speedRatio > 0.25) {
    player.speed -= MAX_SPEED * 0.55 * dt;
    race.shake = Math.max(race.shake, 0.25);
  }
  player.speed = clampKart(player.speed, 0, topSpeed);
  if (player.spin > 0) player.speed = Math.min(player.speed, MAX_SPEED * 0.2);
  player.x = clampKart(player.x, -2.1, 2.1);
  const oldPosition = player.position;
  player.position = wrapKart(player.position + player.speed * dt, race.track.trackLength);
  player.progress += player.speed * dt;
  race.skyOffset = wrapKart(race.skyOffset + playerSeg.curve * speedRatio * dt * 0.6, 1280);
  race.hillOffset = wrapKart(race.hillOffset + playerSeg.curve * speedRatio * dt * 1.4, 1280);
  if (race.shake > 0) race.shake -= dt;

  const here = findSegment(race.track, player.position + PLAYER_Z);
  if (here.itemBox && here.itemBox.taken <= 0
      && overlapKart(player.x, 0.6, here.itemBox.offset, 0.55, 0.9)) {
    here.itemBox.taken = 6;
    const place = playerPlace(race);
    player.item = place >= 5 ? race.rng.pick(['rocket', 'boost', 'rocket'])
      : race.rng.pick(['boost', 'banana', 'rocket']);
    race.events.push('pickup');
    sayKart(race, `GOT ${player.item.toUpperCase()} - SPACE!`);
  }
  if (here.turboPad && overlapKart(player.x, 0.7, 0, 1.1, 0.8)) {
    if (player.boost < 0.7) sayKart(race, 'TURBO PAD!');
    player.boost = Math.max(player.boost, 1.1);
  }
  if (here.banana && overlapKart(player.x, 0.55, here.banana.offset, 0.4, 0.8)) {
    here.banana = null;
    player.spin = 1.4;
    race.events.push('spin');
    sayKart(race, 'BANANA! SPIN OUT');
  }
  race.track.segments.forEach((seg) => {
    if (seg.itemBox && seg.itemBox.taken > 0) seg.itemBox.taken -= dt;
  });

  race.rivals.forEach((rival) => stepRival(race, rival, dt));
  race.rivals.forEach((rival) => {
    const relZ = wrapKart(rival.z - (player.position + PLAYER_Z), race.track.trackLength);
    const nearZ = relZ < SEG_LEN * 1.2 || relZ > race.track.trackLength - SEG_LEN;
    if (nearZ && overlapKart(player.x, 0.62, rival.offset, 0.62, 0.75)
        && player.speed > rival.speed) {
      player.speed = rival.speed * 0.82;
      player.x += player.x < rival.offset ? -0.14 : 0.14;
      race.shake = 0.4;
      race.events.push('bump');
      sayKart(race, `BUMPED ${rival.livery.name}!`);
    }
  });
  race.rockets = race.rockets.filter((rocket) => {
    rocket.life -= dt;
    rocket.z = wrapKart(rocket.z + MAX_SPEED * 1.7 * dt, race.track.trackLength);
    let alive = rocket.life > 0;
    race.rivals.forEach((rival) => {
      const relZ = wrapKart(rival.z - rocket.z, race.track.trackLength);
      if (alive && relZ < SEG_LEN * 1.5 && overlapKart(rocket.offset, 0.5, rival.offset, 0.7, 0.9)) {
        rival.spin = 1.9;
        alive = false;
        race.events.push('spin');
        sayKart(race, `ROCKET HIT ${rival.livery.name}!`);
      }
    });
    return alive;
  });

  if (player.position < oldPosition && player.speed > 0) {
    if (player.lap >= TOTAL_LAPS) {
      if (player.finishedAt === 0) {
        player.finishedAt = race.time;
        race.phase = 'finish';
        race.events.push('fanfare');
      }
    }
    if (player.lap < TOTAL_LAPS) {
      player.lap += 1;
      sayKart(race, player.lap === TOTAL_LAPS ? 'FINAL LAP!' : `LAP ${player.lap}`);
      race.events.push('pickup');
    }
  }
}
