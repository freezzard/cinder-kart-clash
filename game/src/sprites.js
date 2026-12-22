// Vector kart and roadside art, drawn fresh every frame: chunky karts with
// spoilers, helmets and exhaust flames, plus cacti, lamps, signs and palms.
export function drawKartSprite(ctx, x, y, w, livery, opts) {
  const o = opts || {};
  const h = w * 0.62;
  ctx.save();
  ctx.translate(x, y);
  if (o.lean) ctx.rotate(o.lean);
  ctx.fillStyle = 'rgba(20,8,30,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, h * 0.06, w * 0.52, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  if (o.boost) {
    const flame = w * (0.34 + 0.1 * Math.sin(o.time * 40));
    [-0.18, 0.18].forEach((fx) => {
      const grad = ctx.createLinearGradient(0, -h * 0.2, 0, flame);
      grad.addColorStop(0, '#fff7cc');
      grad.addColorStop(0.45, '#ffb020');
      grad.addColorStop(1, 'rgba(255,70,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * fx - w * 0.07, -h * 0.18);
      ctx.lineTo(w * fx + w * 0.07, -h * 0.18);
      ctx.lineTo(w * fx, flame);
      ctx.closePath();
      ctx.fill();
    });
  }
  const wheel = (wx, wy, ww, wh) => {
    ctx.fillStyle = '#14101f';
    ctx.beginPath();
    ctx.roundRect(wx - ww / 2, wy - wh / 2, ww, wh, ww * 0.32);
    ctx.fill();
    ctx.fillStyle = '#e8e4f5';
    ctx.beginPath();
    ctx.ellipse(wx, wy, ww * 0.26, wh * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  wheel(-w * 0.44, -h * 0.2, w * 0.2, h * 0.46);
  wheel(w * 0.44, -h * 0.2, w * 0.2, h * 0.46);
  wheel(-w * 0.36, -h * 0.52, w * 0.15, h * 0.34);
  wheel(w * 0.36, -h * 0.52, w * 0.15, h * 0.34);
  ctx.fillStyle = livery.trim;
  ctx.beginPath();
  ctx.roundRect(-w * 0.4, -h * 1.0, w * 0.8, h * 0.14, h * 0.06);
  ctx.fill();
  ctx.fillRect(-w * 0.3, -h * 0.88, w * 0.09, h * 0.24);
  ctx.fillRect(w * 0.21, -h * 0.88, w * 0.09, h * 0.24);
  const bodyGrad = ctx.createLinearGradient(0, -h, 0, 0);
  bodyGrad.addColorStop(0, livery.body);
  bodyGrad.addColorStop(1, livery.trim);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.12);
  ctx.quadraticCurveTo(-w * 0.46, -h * 0.62, -w * 0.24, -h * 0.7);
  ctx.lineTo(w * 0.24, -h * 0.7);
  ctx.quadraticCurveTo(w * 0.46, -h * 0.62, w * 0.42, -h * 0.12);
  ctx.quadraticCurveTo(0, h * 0.04, -w * 0.42, -h * 0.12);
  ctx.fill();
  ctx.lineWidth = Math.max(2, w * 0.018);
  ctx.strokeStyle = 'rgba(16,8,28,0.85)';
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.34, w * 0.17, h * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18102b';
  ctx.font = `900 ${Math.round(h * 0.34)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(livery.number, 0, -h * 0.33);
  ctx.fillStyle = livery.trim;
  ctx.beginPath();
  ctx.roundRect(-w * 0.2, -h * 0.82, w * 0.4, h * 0.3, h * 0.12);
  ctx.fill();
  ctx.fillStyle = livery.helmet;
  ctx.beginPath();
  ctx.arc(0, -h * 0.86, w * 0.17, Math.PI, 0);
  ctx.quadraticCurveTo(w * 0.17, -h * 0.68, 0, -h * 0.68);
  ctx.quadraticCurveTo(-w * 0.17, -h * 0.68, -w * 0.17, -h * 0.86);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,8,28,0.8)';
  ctx.stroke();
  ctx.fillStyle = livery.trim;
  ctx.fillRect(-w * 0.045, -h * 1.04, w * 0.09, h * 0.2);
  ctx.fillStyle = '#101828';
  ctx.beginPath();
  ctx.roundRect(-w * 0.12, -h * 0.88, w * 0.24, h * 0.07, h * 0.035);
  ctx.fill();
  ctx.restore();
}

export function drawRoadside(ctx, kind, x, y, scale) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,8,30,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 46 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'cactus') {
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.roundRect(-13 * s, -150 * s, 26 * s, 150 * s, 13 * s); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-52 * s, -105 * s, 20 * s, 58 * s, 10 * s); ctx.fill();
    ctx.beginPath(); ctx.roundRect(32 * s, -125 * s, 20 * s, 66 * s, 10 * s); ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath(); ctx.arc(0, -156 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
  }
  if (kind === 'lamp') {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-5 * s, -190 * s, 10 * s, 190 * s);
    ctx.fillRect(-5 * s, -196 * s, 62 * s, 10 * s);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(62 * s, -184 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(253,230,138,0.5)';
    ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.arc(62 * s, -184 * s, 27 * s, 0, Math.PI * 2); ctx.stroke();
  }
  if (kind === 'rock') {
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.moveTo(-70 * s, 0); ctx.lineTo(-38 * s, -86 * s); ctx.lineTo(16 * s, -118 * s);
    ctx.lineTo(66 * s, -52 * s); ctx.lineTo(78 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(-38 * s, -86 * s); ctx.lineTo(16 * s, -118 * s); ctx.lineTo(30 * s, 0);
    ctx.lineTo(-18 * s, 0); ctx.closePath(); ctx.fill();
  }
  if (kind === 'sign') {
    ctx.fillStyle = '#374151';
    ctx.fillRect(-6 * s, -120 * s, 12 * s, 120 * s);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.roundRect(-58 * s, -196 * s, 116 * s, 76 * s, 12 * s); ctx.fill();
    ctx.lineWidth = 6 * s;
    ctx.strokeStyle = '#451a03';
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.font = `900 ${Math.round(44 * s)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KART', 0, -157 * s);
  }
  if (kind === 'palm') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 15 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(16 * s, -95 * s, 44 * s, -168 * s);
    ctx.stroke();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 11 * s;
    [-1, -0.55, 0, 0.55, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(44 * s, -168 * s);
      ctx.quadraticCurveTo((44 + dir * 72) * s, -212 * s, (44 + dir * 118) * s, -158 * s);
      ctx.stroke();
    });
  }
  if (kind === 'arch') {
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(-16 * s, -210 * s, 32 * s, 210 * s);
    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.roundRect(-46 * s, -238 * s, 92 * s, 40 * s, 12 * s); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.font = `900 ${Math.round(30 * s)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO', 0, -217 * s);
  }
  ctx.restore();
}

export function drawItemBox(ctx, x, y, size, time) {
  const bob = Math.sin(time * 5 + x * 0.01) * size * 0.08;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 3) * 0.14);
  const grad = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#67e8f9');
  grad.addColorStop(0.5, '#e879f9');
  grad.addColorStop(1, '#facc15');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.18);
  ctx.fill();
  ctx.lineWidth = Math.max(2, size * 0.07);
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(size * 0.72)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, size * 0.04);
  ctx.restore();
}

export function drawBanana(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = size * 0.34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -size * 0.2, size * 0.62, Math.PI * 0.15, Math.PI * 0.95);
  ctx.stroke();
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = size * 0.12;
  ctx.beginPath();
  ctx.arc(0, -size * 0.2, size * 0.62, Math.PI * 0.3, Math.PI * 0.8);
  ctx.stroke();
  ctx.restore();
}
