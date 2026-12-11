// WHAT WOULD YOU DO IF YOUR HOUSE CAUGHT FIRE? : the shot list (Stick Story).
// One picture per clause. cut(i) = just before line i; Wd('word', i) = when that word is said.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

// ─── small set pieces for this story ─────────────────────────────────────────
function flame(x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = 1 + Math.sin(t * 13 + x) * 0.1;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-50, -30 * f, -34, -80 * f, -6, -132 * f);
  ctx.bezierCurveTo(-2, -70, 26, -92 * f, 30, -52 * f);
  ctx.bezierCurveTo(42, -16, 20, 4, 0, 0);
  ctx.closePath(); ctx.fillStyle = P.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -4);
  ctx.bezierCurveTo(-20, -34 * f, -8, -66 * f, 4, -92 * f);
  ctx.bezierCurveTo(8, -50, 22, -40, 18, -14);
  ctx.bezierCurveTo(16, -2, 8, 2, 2, -4);
  ctx.closePath(); ctx.fillStyle = P.gold; ctx.fill();
  ctx.restore();
}
function smoke(a, t) {
  a = clamp(a); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * 0.82;
  for (let i = 0; i < 18; i++) {
    const x = ((i * 197 + t * 26) % (W + 440)) - 220;
    const y = 150 + (i % 5) * 150 + Math.sin(t * 1.4 + i * 1.7) * 30;
    ell(x, y, 170, 96, i % 3 === 0 ? '#5E5F70' : '#85869A');
  }
  ctx.restore();
}
function bed(x, y) {
  rr(x - 210, y - 110, 420, 150, 20); ctx.fillStyle = '#E8E3D8'; ctx.fill();
  rr(x - 210, y - 190, 160, 100, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  rr(x - 30, y - 170, 230, 80, 22); ctx.fillStyle = '#6E7FA3'; ctx.fill();
  line([[x - 210, y + 20], [x + 210, y + 20]], P.ink, 6);
}
function alarm(x, y, s = 1, on = true, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 130, '#D9D2C4'); circle(0, 0, 112, '#F7F1E6'); circle(0, 0, 96, '#E2D5BE');
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; rr(Math.cos(a) * 72 - 8, Math.sin(a) * 72 - 8, 16, 16, 5); ctx.fillStyle = '#C9BFA9'; ctx.fill(); }
  circle(0, 0, 38, on && Math.floor(t * 6) % 2 === 0 ? P.red : '#B8A36A');
  if (on) for (let r = 0; r < 3; r++) { const p = (t * 1.6 + r / 3) % 1; ctx.globalAlpha = (1 - p) * 0.55; ctx.strokeStyle = P.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 120 + p * 190, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function house(x, y, s = 1, burning = true, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-250, -420, 500, 420, 8); ctx.fillStyle = '#6E5A52'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-290, -420); ctx.lineTo(0, -650); ctx.lineTo(290, -420); ctx.closePath(); ctx.fillStyle = '#9A5148'; ctx.fill();
  rr(-160, -330, 180, 180, 8); ctx.fillStyle = burning ? '#4A3A34' : '#3B4152'; ctx.fill();
  if (burning) { flame(-70, -190, 1.1, t); flame(10, -230, 0.8, t + 0.4); }
  rr(130, -330, 90, 330, 8); ctx.fillStyle = '#4A3A34'; ctx.fill(); circle(195, -180, 9, P.gold);
  ctx.restore();
}
function crawler(x, y, s = 1, t = 0, mood = 'scared') {
  const w = 26 * s, ph = Math.sin(t * 8);
  line([[x, y - 8 * s], [x - 100 * s, y - 46 * s + ph * 18 * s], [x - 160 * s, y + 16 * s + ph * 10 * s]], P.ink, w);
  line([[x - 10 * s, y - 10 * s], [x + 160 * s, y - 34 * s]], P.ink, w * 1.15);
  line([[x + 30 * s, y - 6 * s], [x + 60 * s + ph * 26 * s, y + 56 * s], [x + 130 * s + ph * 26 * s, y + 66 * s]], P.ink, w);
  line([[x + 130 * s, y - 28 * s], [x + 200 * s - ph * 22 * s, y + 28 * s], [x + 250 * s - ph * 22 * s, y + 38 * s]], P.ink, w * 0.9);
  K.bigHead(x + 186 * s, y - 78 * s, 82 * s, { mood, look: [0.5, -0.3] });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 1 · the hook: eyes snap open, fire in the thought bubble
  add({ id: 'S01', at: 0, cam: [540, 1080], note: 'night room, hero wakes with a fire thought', draw(lt, d, t) {
    K.livingRoom({ night: true, lampOn: false });
    ctx.fillStyle = 'rgba(5,8,18,0.55)'; ctx.fillRect(-300, -300, W + 600, H + 600);
    const up = lt > d * 0.45;
    K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: up ? 'scared' : 'sleepy', look: up ? [0.1, -1] : [0.2, 0.3], blink: up ? 0 : blink(t), arms: up ? { L: [-40, 50], R: [-40, 50] } : undefined });
    if (up) K.thought(820, 520, 0.9 * eob(seg(lt, d * 0.45, d * 0.45 + 0.25)), (x, y) => flame(x, y - 70, 1.1, t), 660, 760);
  } });
  cue(0.2, 'pop', { gain: 0.5 }); cue(0.55, 'whoosh', { gain: 0.4 });

  // 2 · two in the morning, the alarm starts screaming
  { const st = cut(1), sc = Wd('screaming', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.1, note: '2 AM, alarm pulses red, wide eyes', draw(lt, d, t) {
      K.livingRoom({ night: true, lampOn: false }); ctx.fillStyle = 'rgba(5,8,18,0.7)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      alarm(540, 300, 1.25, true, t);
      K.counterPill('2:00 A.M.', 540, 700, eob(seg(lt, 0, 0.3)));
      K.person({ glow: true, x: 540, y: GROUND, h: 760, mood: 'scared', look: [0, -1], blink: 0, arms: { L: [-50, 60], R: [-50, 60] } });
      K.cinemaBars(eo(seg(lt, sc - 0.2, sc + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + sc, 'alarm', { dur: 1.8 }); }

  // 3 · step one: get out, don't hide
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'hallway sprint to the open door, X on hiding', draw(lt, d, t) {
      K.hallway({ night: true, a: 'EXIT', b: '', openA: 1, openB: 0 }); ctx.fillStyle = 'rgba(5,8,18,0.45)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const run = eio(seg(lt, 0.15, 0.95));
      K.person({ glow: true, x: lerp(770, 300, run), y: GROUND, h: 840, dir: -1, walk: t * 9, mood: 'determined', look: [-1, 0], blink: blink(t) });
      if (lt > 0.95) K.cross(810, 980, eob(seg(lt, 0.95, 1.2)) * 0.85);
      K.stepCard(1, 'GET OUT', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 4 · smoke kills, not flames — never hide under a bed
  { const st = cut(3), bedT = Wd('bed', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1050], zoom: 0.08, note: 'kitchen fire, smoke above, X on the bed', draw(lt, d, t) {
      K.kitchen({ night: true }); ctx.fillStyle = 'rgba(5,8,18,0.4)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      flame(640, 1340, 1.6, t); flame(760, 1320, 1.1, t + 0.4);
      smoke(seg(lt, 0.25, 1.6), t);
      K.person({ glow: true, x: 420, y: GROUND, h: 620, mood: 'scared', look: [1, -0.5], blink: 0 });
      bed(880, 1480);
      K.counterPill('SMOKE KILLS', 540, 620, eob(seg(lt, 0.2, 0.5)));
      if (lt > bedT) K.cross(880, 1300, eob(seg(lt, bedT, bedT + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'sizzle', { dur: 1.6 }); cue(st + bedT, 'boing', { gain: 0.5 }); }

  // 5 · step two: stay low and crawl where the air is cleanest
  { const st = cut(4), low = Wd('low', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1100], note: 'smoke up top, crawling hero below', draw(lt, d, t) {
      K.livingRoom({ night: true, lampOn: false }); ctx.fillStyle = 'rgba(5,8,18,0.45)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      smoke(seg(lt, 0, 0.8) * 0.9, t);
      const going = lt > low;
      if (going) crawler(300, 1450, 1.15, t, 'determined');
      else K.person({ glow: true, x: 300, y: GROUND, h: 840, mood: 'scared', look: [1, 0], blink: blink(t) });
      K.stepCard(2, 'STAY LOW', 540, 300, eob(seg(lt, 0.05, 0.3)));
      K.counterPill('CLEAN AIR', 540, 1200, going ? eob(seg(lt, low, low + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 6 · step three: close doors behind you
  { const st = cut(5), close = Wd('close', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1100], note: 'hero pushes the door shut, smoke stays out', draw(lt, d, t) {
      const shut = eio(seg(lt, close, close + 0.5));
      K.hallway({ night: true, a: '4A', b: '4B', openA: 1 - shut, openB: 0 }); ctx.fillStyle = 'rgba(5,8,18,0.4)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      smoke(seg(lt, 0, 0.6) * (1 - shut) * 0.8, t);
      K.person({ glow: true, x: 520, y: GROUND, h: 840, dir: -1, mood: 'determined', look: [-1, 0], lean: 12, arms: { L: [-6, 14], R: [lerp(30, 95, shut), 10] } });
      K.stepCard(3, 'CLOSE DOORS', 540, 300, eob(seg(lt, 0.05, 0.3)));
      if (lt > close + 0.5) K.check(880, 900, eob(seg(lt, close + 0.5, close + 0.75)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + close + 0.5, 'slam', { gain: 0.55 }); cue(st + close + 0.7, 'sparkle', { gain: 0.5 }); }

  // 7 · step four: stop, drop and roll
  { const st = cut(6), stop = Wd('stop', 6) - st, drop = Wd('drop', 6) - st, roll = Wd('roll', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1120], note: 'three poses, flames go out', draw(lt, d, t) {
      K.livingRoom({ night: true, lampOn: false }); ctx.fillStyle = 'rgba(5,8,18,0.5)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.stepCard(4, 'STOP DROP ROLL', 540, 300, eob(seg(lt, 0.05, 0.3)));
      const xs = [260, 540, 820];
      if (lt >= stop - 0.15) { K.person({ glow: true, x: xs[0], y: GROUND, h: 640, mood: 'scared', look: [0, -0.4], blink: 0 }); flame(xs[0] + 50, 1120, 0.9, t); flame(xs[0] - 46, 1150, 0.65, t + 0.4); }
      if (lt >= drop - 0.15) { K.person({ glow: true, x: xs[1], y: GROUND - 60, h: 520, lean: 22, mood: 'determined', look: [0.4, -0.2], blink: 0 }); flame(xs[1] + 40, 1270, 0.55, t); }
      if (lt >= roll - 0.2) { crawler(xs[2] - 160, 1450, 1.0, t, 'determined'); K.check(xs[2] + 60, 900, eob(seg(lt, roll, roll + 0.3))); }
      K.counterPill('STOP', xs[0], 760, lt >= stop - 0.15 ? 1 : 0);
      K.counterPill('DROP', xs[1], 760, lt >= drop - 0.15 ? 1 : 0);
      K.counterPill('ROLL', xs[2], 760, lt >= roll - 0.2 ? 1 : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + stop, 'sizzle', { dur: 0.8 }); cue(st + drop, 'thud', { gain: 0.6 }); cue(st + roll, 'sparkle', { dur: 0.7 }); }

  // 8 · step five: outside, call for help, never go back in
  { const st = cut(7), call = Wd('call', 7) - st, back = Wd('back', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1050], note: 'outside, phone in hand, X on the door', draw(lt, d, t) {
      ctx.fillStyle = P.nSky; ctx.fillRect(-300, -300, W + 600, H + 600);
      for (let i = 0; i < 24; i++) circle(120 + rnd(i) * 840, 120 + rnd(i + 9) * 420, 3, '#F4EBC8');
      ctx.fillStyle = '#3B3446'; ctx.fillRect(-300, 1380, W + 600, 700);
      house(300, 1340, 1.15, true, t);
      K.person({ glow: true, x: 780, y: GROUND, h: 840, mood: 'determined', look: [-1, 0], hold: (x, y) => K.phone(x + 8, y - 36, 0.6, true) });
      K.stepCard(5, 'CALL FOR HELP', 540, 300, eob(seg(lt, 0.05, 0.3)));
      if (lt > call) K.counterPill('CALL 911', 540, 640, eob(seg(lt, call, call + 0.3)));
      if (lt > back) { K.cross(300, 1050, eob(seg(lt, back, back + 0.25)) * 0.9); K.counterPill('STAY OUT', 840, 700, eob(seg(lt, back, back + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + call, 'tock'); cue(st + back, 'boing', { gain: 0.5 }); }

  // 9 · the twist: test the alarm once a month
  { const st = cut(8), trick = Wd('trick', 8) - st, test = Wd('test', 8) - st, month = Wd('month', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 980], zoom: 0.08, note: 'daylight, hero tests the alarm, ONCE A MONTH', draw(lt, d, t) {
      K.livingRoom({});
      alarm(540, 300, 1.1, lt >= test && lt < test + 0.7 && Math.floor(lt * 8) % 2 === 0, t);
      K.person({ x: 540, y: GROUND, h: 780, mood: lt >= month ? 'happy' : 'determined', look: [0, -1], blink: blink(t), arms: { L: [-6, 14], R: [150, 20] } });
      if (lt >= trick) K.counterPill('THE TRICK', 540, 580, eob(seg(lt, trick, trick + 0.3)));
      if (lt >= month) { K.counterPill('ONCE A MONTH', 540, 800, eob(seg(lt, month, month + 0.3))); K.check(880, 1100, eob(seg(lt, month + 0.2, month + 0.5))); }
    } });
    cue(st, 'whoosh'); cue(st + trick, 'pop'); cue(st + test, 'tock'); cue(st + month, 'sparkle', { dur: 1 }); }

  // 10 · payoff: you already know exactly what to do
  { const st = cut(9), know = Wd('know', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1000], zoom: 0.1, note: 'daylight, confident hero, check, follow pill', draw(lt, d, t) {
      K.livingRoom({});
      K.person({ x: 480, y: GROUND, h: 860, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-20, 30], R: [130, 60] } });
      if (lt >= know - 0.3) K.check(840, 780, eob(seg(lt, know - 0.3, know)) * 1.3);
      K.counterPill('FOLLOW FOR MORE', 540, 1180, eob(seg(lt, 0.6, 1.0)) * 1.1);
    } });
    cue(st, 'whoosh'); cue(st + know - 0.3, 'sparkle', { dur: 1.1 }); }

  return { shots: S, cues: CUES };
}
