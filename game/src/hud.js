// Heads-up display and screens: position, lap, speed, item slot, minimap,
// title, countdown, pause and the finish standings board.
import { VIEW_W, VIEW_H, TOTAL_LAPS, MAX_SPEED, ITEM_LABEL } from './config.js';
import { playerPlace, raceStandings } from './race.js';

function plateKart(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,8,34,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffd166';
  ctx.stroke();
}

function textKart(ctx, text, x, y, size, color, align) {
  ctx.fillStyle = color || '#ffffff';
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function ordinalKart(n) {
  return ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][n - 1] || `${n}th`;
}

function drawMinimapKart(ctx, race) {
  const cx = 1132;
  const cy = 128;
  const rx = 104;
  const ry = 72;
  plateKart(ctx, cx - rx - 16, cy - ry - 16, rx * 2 + 32, ry * 2 + 44);
  textKart(ctx, 'CINDER CANYON', cx, cy - ry - 2, 16, '#ffd166');
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, rx, ry, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#4b4257';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, rx, ry, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  const dot = (progress, color, radius) => {
    const frac = (progress % race.track.trackLength) / race.track.trackLength;
    const angle = -Math.PI / 2 + frac * Math.PI * 2 - 0.18;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * rx, cy + 12 + Math.sin(angle) * ry, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#14101f';
    ctx.stroke();
  };
  race.rivals.forEach((rival) => dot(rival.progress, rival.livery.body, 7));
  dot(race.player.progress, '#ffcf3f', 10);
}

export function drawKartHud(ctx, race) {
  const player = race.player;
  const place = playerPlace(race);
  plateKart(ctx, 26, 24, 252, 104);
  textKart(ctx, ordinalKart(place), 92, 66, 58, '#ffd166');
  textKart(ctx, 'OF 8 KARTS', 92, 108, 19, '#ffffff');
  textKart(ctx, `LAP ${Math.min(player.lap, TOTAL_LAPS)}/${TOTAL_LAPS}`, 204, 58, 31, '#ffffff');
  const mins = Math.floor(race.time / 60);
  const secs = (race.time % 60).toFixed(1).padStart(4, '0');
  textKart(ctx, `${mins}:${secs}`, 204, 96, 24, '#a5f3fc');
  plateKart(ctx, 26, VIEW_H - 118, 300, 92);
  const itemText = ITEM_LABEL[player.item];
  textKart(ctx, itemText, 176, VIEW_H - 84, 30,
    player.item === 'none' ? '#cbd5e1' : '#7CFC9A');
  textKart(ctx, 'SPACE = USE ITEM', 176, VIEW_H - 48, 18, '#ffffff');
  plateKart(ctx, VIEW_W - 292, VIEW_H - 118, 266, 92);
  const kmh = Math.round((player.speed / MAX_SPEED) * 168);
  textKart(ctx, `${kmh}`, VIEW_W - 196, VIEW_H - 76, 56, '#ffffff');
  textKart(ctx, 'km/h', VIEW_W - 104, VIEW_H - 62, 24, '#ffd166');
  const barW = 226;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(VIEW_W - 272, VIEW_H - 42, barW, 14, 7); ctx.fill();
  ctx.fillStyle = player.boost > 0 ? '#22d3ee' : '#ff8a3d';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 272, VIEW_H - 42,
    barW * Math.min(1, player.speed / (MAX_SPEED * 1.32)), 14, 7);
  ctx.fill();
  if (player.driftCharge > 0.1) {
    plateKart(ctx, VIEW_W / 2 - 150, VIEW_H - 170, 300, 44);
    textKart(ctx, player.driftCharge > 0.7 ? 'DRIFT BOOST READY!' : 'DRIFTING...',
      VIEW_W / 2, VIEW_H - 147, 24, '#7CFC9A');
  }
  drawMinimapKart(ctx, race);
  if (race.messageTime > 0 && race.message) {
    plateKart(ctx, VIEW_W / 2 - 260, 34, 520, 58);
    textKart(ctx, race.message, VIEW_W / 2, 64, 32, '#ffd166');
  }
}

export function drawKartTitle(ctx, race, time) {
  ctx.fillStyle = 'rgba(24,8,40,0.34)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  plateKart(ctx, 190, 58, 900, 196);
  textKart(ctx, 'CINDER KART CLASH', VIEW_W / 2, 128, 76, '#ffd166');
  textKart(ctx, '8 karts - 3 laps - items, drift boosts and one canyon cup',
    VIEW_W / 2, 196, 28, '#ffffff');
  const pulse = 0.72 + 0.28 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  plateKart(ctx, VIEW_W / 2 - 300, 282, 600, 66);
  textKart(ctx, 'PRESS ENTER OR TAP TO RACE', VIEW_W / 2, 316, 34, '#7CFC9A');
  ctx.globalAlpha = 1;
  plateKart(ctx, 290, 536, 700, 128);
  textKart(ctx, 'WASD / ARROWS drive - SHIFT drift - SPACE item', VIEW_W / 2, 574, 27, '#ffffff');
  textKart(ctx, 'Grab ? boxes, hit turbo pads, cross the line first!',
    VIEW_W / 2, 618, 27, '#a5f3fc');
}

export function drawKartCountdown(ctx, race) {
  const value = Math.ceil(race.countdown);
  const label = value <= 0 ? 'GO!' : String(value);
  ctx.fillStyle = 'rgba(18,8,34,0.82)';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 300, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = value <= 0 ? '#7CFC9A' : '#ffd166';
  ctx.stroke();
  textKart(ctx, label, VIEW_W / 2, 304, value <= 0 ? 84 : 118,
    value <= 0 ? '#7CFC9A' : '#ffffff');
  textKart(ctx, 'ON THE GRID - LAP 1 OF 3', VIEW_W / 2, 468, 34, '#ffffff');
}

export function drawKartFinish(ctx, race) {
  ctx.fillStyle = 'rgba(24,8,40,0.26)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 90; i += 1) {
    const colors = ['#ffd166', '#7CFC9A', '#67e8f9', '#f472b6', '#ffffff'];
    ctx.fillStyle = colors[i % colors.length];
    const cx = (i * 149) % VIEW_W;
    const cy = (i * 83) % 430;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i * 0.7);
    ctx.fillRect(-9, -4, 18, 8);
    ctx.restore();
  }
  plateKart(ctx, 340, 72, 600, 470);
  const rows = raceStandings(race);
  const place = playerPlace(race);
  textKart(ctx, place === 1 ? 'YOU WIN THE CUP!' : `FINISHED ${ordinalKart(place)}`,
    VIEW_W / 2, 126, 52, '#ffd166');
  rows.forEach((row, i) => {
    const y = 190 + i * 40;
    if (row.isPlayer) {
      ctx.fillStyle = 'rgba(255,207,63,0.28)';
      ctx.beginPath(); ctx.roundRect(392, y - 18, 496, 36, 10); ctx.fill();
    }
    textKart(ctx, `${i + 1}.`, 448, y, 28, '#ffffff', 'right');
    textKart(ctx, row.name, 486, y, 28, row.isPlayer ? '#ffd166' : '#ffffff', 'left');
    textKart(ctx, row.finishedAt > 0 ? `${row.finishedAt.toFixed(1)}s` : 'racing',
      842, y, 24, '#a5f3fc', 'right');
  });
  textKart(ctx, 'PRESS R TO RACE AGAIN', VIEW_W / 2, 590, 32, '#7CFC9A');
}

export function drawKartPaused(ctx) {
  ctx.fillStyle = 'rgba(18,8,34,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  plateKart(ctx, VIEW_W / 2 - 240, 286, 480, 120);
  textKart(ctx, 'PAUSED', VIEW_W / 2, 330, 56, '#ffd166');
  textKart(ctx, 'P resume - R restart - M mute', VIEW_W / 2, 378, 24, '#ffffff');
}
