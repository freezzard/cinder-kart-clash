// Cinder Kart Clash boot: wires input, audio, simulation, renderer and HUD
// into one requestAnimationFrame loop, plus the ?shot= capture modes.
import { makeKartRace, stepKartRace } from './race.js';
import { renderKartRace } from './render.js';
import {
  drawKartHud, drawKartTitle, drawKartCountdown, drawKartFinish, drawKartPaused,
} from './hud.js';
import { makeKartInput } from './input.js';
import { makeKartAudio } from './audio.js';
import { stageKartShot } from './shots.js';
import { MAX_SPEED } from './config.js';

const canvasEl = document.getElementById('race');
const ctx = canvasEl.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seedValue = Number(params.get('seed') || 22);
const shotName = params.get('shot') || '';
let race = makeKartRace(seedValue);
const input = makeKartInput(canvasEl);
const audio = makeKartAudio();
const staged = shotName ? stageKartShot(race, shotName) : false;
let lastStamp = performance.now();
let elapsed = 0;

function drawKartFrame() {
  renderKartRace(ctx, race, elapsed);
  drawKartHud(ctx, race);
  if (race.phase === 'title') drawKartTitle(ctx, race, elapsed);
  if (race.phase === 'countdown') drawKartCountdown(ctx, race);
  if (race.phase === 'finish') drawKartFinish(ctx, race);
  if (race.phase === 'paused') drawKartPaused(ctx);
}

function handleKartEvents() {
  race.events.forEach((eventName) => {
    if (eventName === 'unlock') audio.unlock();
    if (eventName === 'count') audio.count(false);
    if (eventName === 'go') audio.count(true);
    if (eventName === 'pickup') audio.pickup();
    if (eventName === 'useItem') audio.useItem();
    if (eventName === 'bump') audio.bump();
    if (eventName === 'spin') audio.spin();
    if (eventName === 'fanfare') audio.fanfare();
    if (eventName === 'mute') audio.toggleMute();
    if (eventName === 'restart') {
      race = makeKartRace(seedValue);
      race.phase = 'countdown';
      race.countdown = 3.6;
    }
  });
}

function kartLoop(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!staged) {
    elapsed += dt;
    stepKartRace(race, input, dt);
    handleKartEvents();
    audio.engine(race.player.speed / MAX_SPEED, race.player.boost > 0);
  }
  drawKartFrame();
  window.requestAnimationFrame(kartLoop);
}

drawKartFrame();
window.requestAnimationFrame(kartLoop);
window.__kartReady = true;
