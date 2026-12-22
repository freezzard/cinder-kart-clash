// Pseudo-3D road renderer: sunset sky, canyon silhouettes, projected road
// strips with rumble kerbs, lane paint, turbo pads and the start gantry.
import {
  VIEW_W, VIEW_H, SEG_LEN, ROAD_W, DRAW_SEGMENTS, CAMERA_HEIGHT,
  CAMERA_DEPTH, PLAYER_Z, LIVERIES,
} from './config.js';
import { wrapKart } from './rng.js';
import { findSegment } from './track.js';
import { drawKartSprite, drawRoadside, drawItemBox, drawBanana } from './sprites.js';

function projectKart(p, cameraX, cameraY, cameraZ, width, height) {
  p.camera.x = (p.world.x || 0) - cameraX;
  p.camera.y = (p.world.y || 0) - cameraY;
  p.camera.z = (p.world.z || 0) - cameraZ;
  p.screen.scale = CAMERA_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(width / 2 + (p.screen.scale * p.camera.x * width) / 2);
  p.screen.y = Math.round(height / 2 - (p.screen.scale * p.camera.y * height) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_W * width) / 2);
}

function polygonKart(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function drawSkyKart(ctx, race, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H * 0.62);
  grad.addColorStop(0, '#3b1d6e');
  grad.addColorStop(0.42, '#c2417a');
  grad.addColorStop(0.75, '#ff8a3d');
  grad.addColorStop(1, '#ffd166');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const sunX = VIEW_W * 0.72 - race.skyOffset * 0.12;
  const sunGrad = ctx.createRadialGradient(sunX, 238, 10, sunX, 238, 150);
  sunGrad.addColorStop(0, 'rgba(255,246,200,0.98)');
  sunGrad.addColorStop(0.35, 'rgba(255,190,90,0.9)');
  sunGrad.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath(); ctx.arc(sunX, 238, 150, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, 238, 62, 0, Math.PI * 2); ctx.fill();
  const ridge = (baseY, amp, color, offset, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW_H);
    for (let x = 0; x <= VIEW_W; x += 64) {
      const wave = Math.sin((x + offset) * 0.006 + seed) * amp
        + Math.sin((x + offset) * 0.017 + seed * 2) * amp * 0.4;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.closePath();
    ctx.fill();
  };
  ridge(330, 42, '#6d2a5e', race.skyOffset * 0.4, 1.7);
  ridge(386, 34, '#8a3b4d', race.hillOffset * 0.7, 4.2);
  ctx.fillStyle = 'rgba(255,240,214,0.85)';
  for (let i = 0; i < 26; i += 1) {
    const sx = ((i * 173 + 41) % VIEW_W);
    const sy = 26 + ((i * 67) % 150);
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.fillStyle = 'rgba(255,220,190,0.5)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 331 + time * 9 - race.skyOffset * 0.3) % (VIEW_W + 260)) - 130;
    ctx.beginPath();
    ctx.ellipse(cx, 84 + i * 34, 92, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSegmentKart(ctx, seg, time) {
  const p1 = seg.p1.screen;
  const p2 = seg.p2.screen;
  const alt = seg.color === 0;
  const grass = alt ? '#d47a45' : '#cb6f3e';
  const rumble = alt ? '#f8fafc' : '#dc2626';
  const road = alt ? '#4b4257' : '#443b50';
  const lane = alt ? '#fde68a' : null;
  ctx.fillStyle = grass;
  ctx.fillRect(0, p2.y, VIEW_W, p1.y - p2.y);
  const r1 = p1.w / 7;
  const r2 = p2.w / 7;
  polygonKart(ctx, p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y,
    p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, rumble);
  polygonKart(ctx, p1.x + p1.w + r1, p1.y, p1.x + p1.w, p1.y,
    p2.x + p2.w, p2.y, p2.x + p2.w + r2, p2.y, rumble);
  polygonKart(ctx, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y,
    p2.x + p2.w, p2.y, p2.x - p2.w, p2.y, road);
  if (lane) {
    [-0.36, 0.36].forEach((laneX) => {
      const lw1 = Math.max(2, p1.w * 0.018);
      const lw2 = Math.max(1, p2.w * 0.018);
      polygonKart(ctx, p1.x + p1.w * laneX - lw1, p1.y, p1.x + p1.w * laneX + lw1, p1.y,
        p2.x + p2.w * laneX + lw2, p2.y, p2.x + p2.w * laneX - lw2, p2.y, lane);
    });
  }
  if (seg.turboPad) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 9 + seg.index);
    polygonKart(ctx, p1.x - p1.w * 0.62, p1.y, p1.x + p1.w * 0.62, p1.y,
      p2.x + p2.w * 0.62, p2.y, p2.x - p2.w * 0.62, p2.y,
      `rgba(34,211,238,${pulse.toFixed(2)})`);
    ctx.fillStyle = '#ffffff';
    const chevW = p1.w * 0.2;
    ctx.beginPath();
    ctx.moveTo(p1.x - chevW, p1.y);
    ctx.lineTo(p1.x, p2.y + (p1.y - p2.y) * 0.25);
    ctx.lineTo(p1.x + chevW, p1.y);
    ctx.lineTo(p1.x + chevW * 0.55, p1.y);
    ctx.lineTo(p1.x, p2.y + (p1.y - p2.y) * 0.55);
    ctx.lineTo(p1.x - chevW * 0.55, p1.y);
    ctx.closePath();
    ctx.fill();
  }
  if (seg.fog > 0.02) {
    ctx.fillStyle = `rgba(255,170,110,${(seg.fog * 0.55).toFixed(2)})`;
    ctx.fillRect(0, p2.y, VIEW_W, p1.y - p2.y);
  }
}

function drawGantryKart(ctx, seg) {
  const p = seg.p1.screen;
  const postW = Math.max(6, p.w * 0.05);
  const topY = p.y - p.w * 0.78;
  ctx.fillStyle = '#1f1633';
  ctx.fillRect(p.x - p.w - postW, topY, postW, p.y - topY);
  ctx.fillRect(p.x + p.w, topY, postW, p.y - topY);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(p.x - p.w - postW, topY, p.w * 2 + postW * 2, p.w * 0.22);
  const cell = (p.w * 2) / 12;
  for (let i = 0; i < 12; i += 1) {
    if (i % 2 === 0) {
      ctx.fillStyle = '#14101f';
      ctx.fillRect(p.x - p.w + i * cell, topY, cell, p.w * 0.11);
      ctx.fillRect(p.x - p.w + i * cell + cell / 2, topY + p.w * 0.11, cell, p.w * 0.11);
    }
  }
  ctx.fillStyle = '#e63b2e';
  ctx.font = `900 ${Math.max(14, Math.round(p.w * 0.17))}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CINDER KART CLASH', p.x, topY + p.w * 0.11);
}

export function renderKartRace(ctx, race, time) {
  const player = race.player;
  const baseSeg = findSegment(race.track, player.position);
  const basePercent = (player.position % SEG_LEN) / SEG_LEN;
  const playerSeg = findSegment(race.track, player.position + PLAYER_Z);
  const playerPercent = ((player.position + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = playerSeg.p1.world.y
    + (playerSeg.p2.world.y - playerSeg.p1.world.y) * playerPercent;
  let maxY = VIEW_H;
  let x = 0;
  let dx = -(baseSeg.curve * basePercent);
  ctx.save();
  if (race.shake > 0) {
    ctx.translate(Math.sin(time * 70) * race.shake * 14, Math.cos(time * 63) * race.shake * 9);
  }
  drawSkyKart(ctx, race, time);
  const visible = [];
  for (let n = 0; n < DRAW_SEGMENTS; n += 1) {
    const seg = race.track.segments[(baseSeg.index + n) % race.track.segments.length];
    seg.looped = seg.index < baseSeg.index;
    seg.fog = Math.pow(n / DRAW_SEGMENTS, 2) * 0.85;
    seg.clip = maxY;
    const camZ = player.position - (seg.looped ? race.track.trackLength : 0);
    projectKart(seg.p1, player.x * ROAD_W - x, playerY + CAMERA_HEIGHT, camZ, VIEW_W, VIEW_H);
    projectKart(seg.p2, player.x * ROAD_W - x - dx, playerY + CAMERA_HEIGHT, camZ, VIEW_W, VIEW_H);
    x += dx;
    dx += seg.curve;
    if (seg.p1.camera.z <= CAMERA_DEPTH || seg.p2.screen.y >= seg.p1.screen.y
        || seg.p2.screen.y >= maxY) {
      seg.hidden = true;
    }
    if (!seg.hidden) {
      drawSegmentKart(ctx, seg, time);
      maxY = seg.p1.screen.y;
      visible.push(seg);
    }
    seg.hidden = false;
  }
  for (let n = visible.length - 1; n >= 0; n -= 1) {
    const seg = visible[n];
    const scale = seg.p1.screen.scale;
    const destX = seg.p1.screen.x;
    const destY = seg.p1.screen.y;
    seg.sprites.forEach((sprite) => {
      const spriteX = destX + (scale * sprite.offset * ROAD_W * VIEW_W) / 2;
      const spriteScale = (seg.p1.screen.w / 240) * sprite.scale;
      if (spriteScale > 0.04) drawRoadside(ctx, sprite.kind, spriteX, destY, spriteScale);
    });
    if (seg.gantry) drawGantryKart(ctx, seg);
    if (seg.itemBox && seg.itemBox.taken <= 0) {
      const boxX = destX + (scale * seg.itemBox.offset * ROAD_W * VIEW_W) / 2;
      const boxSize = Math.max(8, seg.p1.screen.w * 0.34);
      drawItemBox(ctx, boxX, destY - boxSize * 0.75, boxSize, time);
    }
    if (seg.banana) {
      const bananaX = destX + (scale * seg.banana.offset * ROAD_W * VIEW_W) / 2;
      drawBanana(ctx, bananaX, destY, Math.max(6, seg.p1.screen.w * 0.16));
    }
    race.rivals.forEach((rival) => {
      const rivalSeg = findSegment(race.track, rival.z);
      if (rivalSeg.index !== seg.index) return;
      const rivalPercent = (rival.z % SEG_LEN) / SEG_LEN;
      const rivalScale = scale;
      const rivalX = destX + (rivalScale * rival.offset * ROAD_W * VIEW_W) / 2;
      const rivalW = Math.max(12, seg.p1.screen.w * 0.58);
      const spinLean = rival.spin > 0 ? Math.sin(time * 18) * 0.5 : -seg.curve * 0.02;
      drawKartSprite(ctx, rivalX, destY - rivalPercent * 2, rivalW, rival.livery, {
        lean: spinLean, time, boost: false,
      });
      if (rivalW > 70) {
        ctx.fillStyle = 'rgba(16,8,28,0.78)';
        const label = rival.livery.name;
        ctx.font = '800 17px "Trebuchet MS", sans-serif';
        const labelW = ctx.measureText(label).width + 18;
        ctx.beginPath();
        ctx.roundRect(rivalX - labelW / 2, destY - rivalW * 0.78 - 26, labelW, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, rivalX, destY - rivalW * 0.78 - 13);
      }
    });
    race.rockets.forEach((rocket) => {
      const rocketSeg = findSegment(race.track, rocket.z);
      if (rocketSeg.index !== seg.index) return;
      const rocketX = destX + (scale * rocket.offset * ROAD_W * VIEW_W) / 2;
      const rocketSize = Math.max(10, seg.p1.screen.w * 0.3);
      ctx.save();
      ctx.translate(rocketX, destY - rocketSize * 0.5);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(0, 0, rocketSize * 0.32, rocketSize * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.moveTo(-rocketSize * 0.32, -rocketSize * 0.2);
      ctx.lineTo(0, -rocketSize * 0.95); ctx.lineTo(rocketSize * 0.32, -rocketSize * 0.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb020';
      ctx.beginPath(); ctx.moveTo(-rocketSize * 0.2, rocketSize * 0.55);
      ctx.lineTo(0, rocketSize * 1.15); ctx.lineTo(rocketSize * 0.2, rocketSize * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  }
  const bounce = Math.abs(Math.sin(time * 22)) * (player.speed / 12000) * 5;
  const playerW = 330;
  const playerScreenX = VIEW_W / 2 - (player.x * 60);
  const lean = player.spin > 0 ? Math.sin(time * 16) * 0.55 : 0;
  drawKartSprite(ctx, playerScreenX, VIEW_H - 26 - bounce, playerW, LIVERIES[0], {
    lean, time, boost: player.boost > 0,
  });
  if (player.boost > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 14; i += 1) {
      const lineX = ((i * 197 + time * 1400) % VIEW_W);
      const lineY = 90 + ((i * 89) % 520);
      ctx.beginPath();
      ctx.moveTo(lineX, lineY);
      ctx.lineTo(lineX, lineY + 54);
      ctx.stroke();
    }
  }
  ctx.restore();
  return { basePercent };
}
