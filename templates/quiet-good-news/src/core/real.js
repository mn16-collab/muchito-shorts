// Realism pass for Stick Story: depth, light, atmosphere and grounded figures.
// Street scenes use city(); every shot gets softShadow() under its people and grade() in main.js.
import { ctx, W, H, clamp, lerp, seg, rnd, rr, circle, ell, line } from './lib.js';
import { P } from './kit.js';

// ── grounded contact shadow ─────────────────────────────────────────────────
export function softShadow(x, y, rx = 120, ry = 26, a = 0.3) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(8,10,16,${a})`);
  g.addColorStop(0.55, `rgba(8,10,16,${a * 0.45})`);
  g.addColorStop(1, 'rgba(8,10,16,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ── sky and weather ─────────────────────────────────────────────────────────
function sky(night, golden) {
  const g = ctx.createLinearGradient(0, -300, 0, 1200);
  if (night) { g.addColorStop(0, '#0B1324'); g.addColorStop(0.6, '#1D2740'); g.addColorStop(1, '#39404F'); }
  else if (golden) { g.addColorStop(0, '#6FA8D6'); g.addColorStop(0.42, '#EFC09A'); g.addColorStop(1, '#F6DDB0'); }
  else { g.addColorStop(0, '#79B8DE'); g.addColorStop(0.55, '#B7DCEC'); g.addColorStop(1, '#E6EDE8'); }
  ctx.fillStyle = g; ctx.fillRect(-500, -400, W + 1000, 1600);
  if (golden) {
    const sg = ctx.createRadialGradient(900, 820, 20, 900, 820, 520);
    sg.addColorStop(0, 'rgba(255,232,170,0.85)'); sg.addColorStop(0.16, 'rgba(255,205,130,0.35)'); sg.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = sg; ctx.fillRect(300, 300, 1200, 1000);
    circle(900, 820, 66, '#FFE6A8');
  }
  if (night) {
    for (let i = 0; i < 60; i++) {
      const x = -300 + rnd(i) * (W + 600), y = rnd(i + 90) * 900, s = rnd(i + 17) * 1.6 + 0.5;
      ctx.fillStyle = `rgba(255,248,220,${0.25 + rnd(i + 33) * 0.55})`;
      circle(x, y, s, ctx.fillStyle);
    }
    const m = ctx.createRadialGradient(840, 250, 10, 840, 250, 160);
    m.addColorStop(0, 'rgba(244,235,200,0.5)'); m.addColorStop(0.18, 'rgba(244,235,200,0.12)'); m.addColorStop(1, 'rgba(244,235,200,0)');
    ctx.fillStyle = m; ctx.fillRect(600, 0, 480, 500);
    circle(840, 250, 46, '#F4EBC8');
  } else {
    for (let i = 0; i < 5; i++) {
      const x = -200 + i * 330 + Math.sin(i * 2.1) * 60, y = 150 + (i % 3) * 120, s = 0.8 + rnd(i) * 0.7;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ell(-60, 10, 90, 26, ctx.fillStyle); ell(10, -8, 110, 36, ctx.fillStyle); ell(90, 14, 80, 24, ctx.fillStyle);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(60,74,90,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const bx = 120 + i * 210 + Math.sin(i * 3) * 40, by = 210 + (i % 2) * 70;
      ctx.beginPath(); ctx.moveTo(bx - 18, by - 6); ctx.quadraticCurveTo(bx - 8, by - 14, bx, by - 4);
      ctx.quadraticCurveTo(bx + 8, by - 14, bx + 18, by - 6); ctx.stroke();
    }
  }
}

// ── parallax building layers ────────────────────────────────────────────────
function buildings(night, t, depth, step, baseH, far, golden) {
  const px = -t * 4.5 * depth;
  for (let i = 0; i < 10; i++) {
    const x = -820 + i * step + px % step, w = step * 0.82, h = baseH + rnd(i + depth * 10) * 220;
    const y = 1150 - h;
    ctx.fillStyle = night
      ? (far ? '#242C42' : '#2B3550')
      : golden ? (far ? '#C6B39C' : '#D6C0A6') : (far ? '#AFC2C9' : '#BFC9C6');
    rr(x, y, w, h, 6); ctx.fill();
    // roof detail
    ctx.fillStyle = night ? (far ? '#1E2538' : '#222B40') : golden ? (far ? '#B49D84' : '#C4A98B') : (far ? '#9DB2BB' : '#AEBAB8');
    ctx.fillRect(x + 10, y - 16, w * 0.42, 16);
    // windows, with a slow shimmer
    const rows = Math.floor((h - 50) / 92), cols = Math.max(2, Math.floor(w / 78));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + 22 + c * 76, wy = y + 26 + r * 92;
      if (wx + 34 > x + w) continue;
      const lit = rnd(i * 31 + r * 7 + c) > (night ? 0.55 : 0.78);
      const flick = lit && night && Math.sin(t * 0.7 + i + r) > 0.93;
      ctx.fillStyle = night
        ? (flick ? 'rgba(255,220,140,0.85)' : lit ? 'rgba(242,178,62,0.55)' : 'rgba(70,84,116,0.45)')
        : golden ? (lit ? 'rgba(255,246,220,0.78)' : 'rgba(150,120,96,0.34)')
        : (lit ? 'rgba(255,255,255,0.62)' : 'rgba(120,146,158,0.34)');
      rr(wx, wy, 34, 52, 3); ctx.fill();
    }
  }
  // atmospheric haze over the far layer
  const hz = ctx.createLinearGradient(0, 600, 0, 1180);
  hz.addColorStop(0, night ? 'rgba(28,36,58,0)' : golden ? 'rgba(246,221,176,0)' : 'rgba(215,232,236,0)');
  hz.addColorStop(1, night ? 'rgba(28,36,58,0.55)' : golden ? 'rgba(246,221,176,0.55)' : 'rgba(215,232,236,0.5)');
  ctx.fillStyle = hz; ctx.fillRect(-400, 600, W + 800, 600);
}

function tree(x, y, night, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = night ? '#3A2E2A' : '#7A5638'; ctx.fillRect(-14, -190, 28, 190);
  const c = night ? '#2C4438' : '#6E9E5B', c2 = night ? '#365243' : '#82B56A';
  ell(-52, -250, 76, 62, c); ell(48, -262, 84, 66, c2); ell(0, -320, 88, 74, c);
  ctx.restore();
}
function lampPost(x, y, night, t) {
  ctx.fillStyle = night ? '#161C29' : '#4A5560';
  ctx.fillRect(x - 8, y - 560, 16, 560);
  ctx.fillRect(x - 8, y - 570, 120, 14);
  circle(x + 104, y - 548, 20, night ? '#FFD98A' : '#E8E3D8');
  if (night) {
    const g = ctx.createRadialGradient(x + 104, y - 520, 10, x + 104, y - 470, 320);
    g.addColorStop(0, 'rgba(255,217,138,0.34)'); g.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 260, y - 820, 740, 820);
  }
}
function sidewalk(night, golden) {
  ctx.fillStyle = night ? '#3B3446' : golden ? '#D8B896' : '#CBB394'; ctx.fillRect(-400, 1150, W + 800, H - 1150 + 400);
  ctx.fillStyle = night ? '#4A4254' : golden ? '#F0D6AE' : '#E4D2B6'; ctx.fillRect(-400, 1150, W + 800, 18);
  ctx.strokeStyle = night ? 'rgba(10,12,20,0.28)' : 'rgba(120,92,64,0.3)'; ctx.lineWidth = 3;
  for (let y = 1225; y < H + 300; y += 118) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
  for (let x = -360; x < W + 400; x += 230) { ctx.beginPath(); ctx.moveTo(x, 1168); ctx.lineTo(x - 40, H + 300); ctx.stroke(); }
  // road strip along the bottom
  ctx.fillStyle = night ? '#252A36' : '#6E7379'; ctx.fillRect(-400, 1835, W + 800, H - 1835 + 300);
  ctx.fillStyle = night ? 'rgba(242,178,62,0.5)' : 'rgba(255,255,255,0.55)';
  for (let x = -360; x < W + 400; x += 260) ctx.fillRect(x, 1888, 130, 9);
}

// the upgraded street used by shots 1, 2, 3, 5, 9
export function city(night, t, golden = false) {
  sky(night, golden);
  buildings(night, t, 0.35, 250, 520, true, golden);
  buildings(night, t, 0.8, 300, 470, false, golden);
  sidewalk(night, golden);
  tree(100, 1380, night, 1.05);
  tree(985, 1390, night, 0.9);
  lampPost(760, 1360, night, t);
}

// ── indoor / neutral background with light falloff ──────────────────────────
export function studio(night) {
  const g = ctx.createLinearGradient(0, -300, 0, H + 300);
  if (night) { g.addColorStop(0, '#353D52'); g.addColorStop(1, '#1B2233'); }
  else { g.addColorStop(0, '#FBF6EA'); g.addColorStop(0.7, '#EFE6D6'); g.addColorStop(1, '#DCCBB2'); }
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  const v = ctx.createRadialGradient(540, 700, 120, 540, 900, 1100);
  v.addColorStop(0, night ? 'rgba(255,214,150,0.10)' : 'rgba(255,255,255,0.5)');
  v.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ── clothing / hair / shoes drawn over K.person (same geometry) ─────────────
export function dressed(x, y, h, o = {}) {
  const dir = o.dir || 1, hipY = y - h * 0.46, shY = y - h * 0.77, r = h * 0.105;
  const hx = x + dir * r * 0.08, hy = shY - r * 1.12;
  const coat = o.coat || '#3F6E8C', pants = o.pants || '#2E3648', hair = o.hair || '#2A211C';
  // hair: a thick arc over the top of the head, with a small fringe
  ctx.beginPath(); ctx.arc(hx, hy - r * 0.1, r * 1.02, Math.PI * 1.03, Math.PI * 1.97);
  ctx.lineWidth = r * 0.4; ctx.lineCap = 'round'; ctx.strokeStyle = hair; ctx.stroke();
  if (o.fringe) { ctx.beginPath(); ctx.moveTo(hx - r * 0.7, hy - r * 0.55); ctx.quadraticCurveTo(hx - r * 0.1, hy - r * 0.95, hx + r * 0.6, hy - r * 0.5); ctx.lineWidth = r * 0.28; ctx.strokeStyle = hair; ctx.stroke(); }
  // jacket over the torso
  rr(x - h * 0.086, shY - h * 0.005, h * 0.172, hipY - shY + h * 0.07, h * 0.035); ctx.fillStyle = coat; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = Math.max(2, h * 0.006); ctx.stroke();
  line([[x, shY + h * 0.06], [x, hipY + h * 0.02]], 'rgba(0,0,0,0.22)', Math.max(2, h * 0.006));
  // trouser thighs
  rr(x - h * 0.076, hipY - h * 0.01, h * 0.062, h * 0.2, h * 0.018); ctx.fillStyle = pants; ctx.fill();
  rr(x + h * 0.014, hipY - h * 0.01, h * 0.062, h * 0.2, h * 0.018); ctx.fillStyle = pants; ctx.fill();
}

// ── screen-space film finish (called after the camera transform) ────────────
export function grade(t, night) {
  // gentle colour grade
  ctx.fillStyle = night ? 'rgba(60,96,160,0.055)' : 'rgba(255,186,120,0.04)';
  ctx.fillRect(0, 0, W, H);
  // vignette
  const v = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.24, W / 2, H * 0.5, H * 0.82);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(0.7, night ? 'rgba(0,0,0,0.12)' : 'rgba(30,18,8,0.07)');
  v.addColorStop(1, night ? 'rgba(0,0,0,0.52)' : 'rgba(30,18,8,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // fine grain, refreshed 12x/s
  const seed = Math.floor(t * 12);
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.018 + rnd(i + seed * 17) * 0.02})`;
    ctx.fillRect(rnd(i * 3 + seed) * W, rnd(i * 5 + seed + 1) * H, 2, 2);
  }
}
