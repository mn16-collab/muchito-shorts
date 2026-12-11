// WHEN SOMEONE GOES QUIET AROUND YOU : 14 cuts, realistic Stick Story pass.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as Real from './core/real.js';
const { P, GROUND } = K;

function blink(t) { return (t % 3.1) < 0.12 ? 1 : 0; }
function cut(i) { return i === 0 ? 0 : L(i) - 0.08; }
function personAt(x, y, h, o = {}, clothes = {}) {
  Real.softShadow(x, y + 4, h * 0.16, h * 0.026, 0.3);
  K.person({ x, y, h, dir: o.dir || 1, mood: o.mood || 'calm', look: o.look || [0, 0], blink: o.blink || 0, arms: o.arms, glow: o.glow });
  Real.dressed(x, y, h, { dir: o.dir || 1, coat: clothes.coat || '#3F6E8C', pants: '#2E3648', hair: clothes.hair || '#2A211C', fringe: true });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  // 1 · if someone goes quiet, don't assume boredom
  { const st = 0;
    add({ id: 'S01', at: st, cam: [540, 920], night: false, note: 'two faces: one talks, one goes quiet', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(310, 940, 300, { mood: 'worried', look: [0.6, 0] });
      K.bigHead(800, 940, 300, { mood: 'calm', look: [0, 0] });
      K.counterPill('TALKING', 310, 460, eob(seg(lt, 0.2, 0.5)));
      K.counterPill('QUIET', 800, 460, eob(seg(lt, 1.0, 1.3)));
    } });
    cue(0.3, 'pop'); cue(st + 1.0, 'pop'); }

  // 2 · what people assume: disinterest, awkward, something wrong
  { const st = cut(1), di = Wd('disinterest', 1) - st, aw = Wd('awkwardness', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 920], night: false, note: 'worried face, three wrong assumptions', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 980, 330, { mood: 'worried', look: [0, 0] });
      K.counterPill('DISINTEREST', 270, 420, lt > di ? eob(seg(lt, di, di + 0.22)) : 0);
      K.counterPill('AWKWARD', 810, 420, lt > aw ? eob(seg(lt, aw, aw + 0.22)) : 0);
      K.counterPill('DID I SAY SOMETHING WRONG?', 540, 300, lt > aw + 0.4 ? eob(seg(lt, aw + 0.4, aw + 0.65)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop'); cue(st + aw, 'pop'); }

  // 3 · watch someone who doesn't feel safe
  { const st = cut(2), sf = Wd('safe', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1050], night: true, note: 'spotlight, unsafe signal one', draw(lt, d, t) {
      Real.studio(true);
      const g = ctx.createRadialGradient(540, 820, 40, 540, 900, 750);
      g.addColorStop(0, 'rgba(255,226,170,0.3)'); g.addColorStop(1, 'rgba(255,226,170,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      personAt(540, GROUND, 840, { mood: 'worried', look: [0.6, -0.2], blink: blink(t) }, { coat: '#8A6F9E' });
      K.stepCard(1, 'UNSAFE', 540, 300, eob(seg(lt, sf - 0.25, sf + 0.05)));
    } });
    cue(st, 'whoosh'); cue(st + sf, 'pop'); }

  // 4 · they laugh too loud, fill every pause, check your face
  { const st = cut(3), ld = Wd('loud', 3) - st, fl = Wd('fill', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1100], night: false, note: 'performing: loud laugh, filled pauses', draw(lt, d, t) {
      Real.studio(false);
      ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700);
      personAt(380, GROUND, 840, { mood: 'happy', look: [0.9, 0], blink: blink(t), arms: { L: [150, 20], R: [150, 20] } }, { coat: '#8A6F9E' });
      personAt(820, GROUND, 840, { mood: 'worried', dir: -1, look: [-1, 0], blink: blink(t) }, { coat: '#3F6E8C' });
      if (lt > ld) {
        for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.8 - i * 0.22; ctx.font = '900 70px Inter'; ctx.fillStyle = P.gold; ctx.fillText('HA!', 180 + i * 70, 760 - i * 90); ctx.restore(); }
      }
      K.counterPill('FILLS EVERY PAUSE', 540, 400, lt > fl ? eob(seg(lt, fl, fl + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ld, 'pop'); cue(st + fl, 'pop'); }

  // 5 · performance, not confidence
  { const st = cut(4), pf = Wd('performance', 4) - st, cf = Wd('confidence', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], night: false, note: 'PERFORMANCE yes, CONFIDENCE crossed out', draw(lt, d, t) {
      Real.studio(false);
      K.counterPill('PERFORMANCE', 350, 760, lt > pf ? eob(seg(lt, pf, pf + 0.28)) * 1.35 : 0);
      K.counterPill('CONFIDENCE', 760, 760, lt > cf ? eob(seg(lt, cf, cf + 0.28)) * 1.2 : 0);
      if (lt > cf + 0.25) K.cross(760, 760, eob(seg(lt, cf + 0.25, cf + 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + pf, 'pop'); cue(st + cf, 'boing', { gain: 0.6 }); }

  // 6 · now watch someone who feels safe
  { const st = cut(5), sf = Wd('safe', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1080], night: false, note: 'safe signal two: relaxed person', draw(lt, d, t) {
      Real.studio(false);
      ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700);
      personAt(540, GROUND, 860, { mood: 'calm', look: [0, 0], blink: blink(t) }, { coat: '#6E8E7A' });
      K.stepCard(2, 'SAFE', 540, 300, eob(seg(lt, sf - 0.2, sf + 0.1)));
    } });
    cue(st, 'whoosh'); cue(st + sf, 'pop'); }

  // 7 · shoulders drop, they stop editing
  { const st = cut(6), sh = Wd('shoulders', 6) - st, ed = Wd('editing', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1100], night: false, note: 'relaxed figure, shoulders and words', draw(lt, d, t) {
      Real.studio(false);
      ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700);
      const ease = eob(seg(lt, sh, sh + 0.5));
      personAt(540, GROUND, 860, { mood: lt > ed ? 'happy' : 'calm', look: [-0.5, 0], blink: blink(t),
        arms: { L: lerp(-30, -8, ease), R: lerp(30, 10, ease) } }, { coat: '#6E8E7A' });
      K.counterPill('SHOULDERS DROP', 330, 520, lt > sh ? eob(seg(lt, sh, sh + 0.25)) : 0);
      K.counterPill('WORDS SLOW', 760, 520, lt > ed ? eob(seg(lt, ed, ed + 0.25)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); cue(st + ed, 'pop'); }

  // 8 · the room gets quiet — not empty, just easy
  { const st = cut(7), qt = Wd('quiet', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1080], night: false, note: 'golden room, two people comfortable in silence', draw(lt, d, t) {
      Real.city(false, t, true);
      const wash = ctx.createRadialGradient(540, 900, 100, 540, 900, 900);
      wash.addColorStop(0, 'rgba(255,230,180,0.3)'); wash.addColorStop(1, 'rgba(255,230,180,0)');
      ctx.fillStyle = wash; ctx.fillRect(0, 0, W, H);
      benchAt(300, 1440); benchAt(780, 1440);
      personAt(300, GROUND, 760, { mood: 'calm', look: [0.4, 0], blink: blink(t) }, { coat: '#6E8E7A' });
      personAt(780, GROUND, 760, { mood: 'calm', dir: -1, look: [-0.4, 0], blink: blink(t) }, { coat: '#3F6E8C' });
      K.counterPill('EASY QUIET', 540, 350, lt > qt ? eob(seg(lt, qt, qt + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + qt, 'sparkle', { dur: 0.8 }); }

  // 9 · that quiet isn't distance
  { const st = cut(8), ds = Wd('distance', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 920], zoom: 0.12, night: false, note: 'close face, NOT DISTANCE', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 940, 350, { mood: 'calm', look: [0, 0] });
      K.counterPill('NOT DISTANCE', 540, 360, lt > ds ? eob(seg(lt, ds, ds + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ds, 'pop'); }

  // 10 · it's trust, no more performing
  { const st = cut(9), tr = Wd('trust', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 920], zoom: 0.12, night: false, note: 'warm close face, TRUST card', draw(lt, d, t) {
      Real.studio(false);
      const g = ctx.createRadialGradient(540, 900, 80, 540, 900, 820);
      g.addColorStop(0, 'rgba(255,224,160,0.5)'); g.addColorStop(1, 'rgba(255,224,160,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      K.bigHead(540, 980, 350, { mood: 'happy', look: [0, 0] });
      K.stepCard(3, 'TRUST', 540, 320, eob(seg(lt, tr - 0.15, tr + 0.15)));
      if (lt > tr + 0.3) K.check(880, 640, eob(seg(lt, tr + 0.3, tr + 0.6)));
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); cue(st + tr + 0.3, 'sparkle', { dur: 0.8 }); }

  // 11 · don't fill the space
  { const st = cut(10), sp = Wd('space', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1100], night: false, note: 'one about to speak, one stays quiet', draw(lt, d, t) {
      Real.studio(false);
      ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700);
      personAt(340, GROUND, 820, { mood: 'worried', look: [0.9, 0], blink: blink(t), arms: { L: [-10, 20], R: [70, 40] } }, { coat: '#8A6F9E' });
      personAt(800, GROUND, 820, { mood: 'calm', dir: -1, look: [-0.3, 0], blink: blink(t) }, { coat: '#6E8E7A' });
      K.counterPill("DON'T FILL IT", 540, 400, lt > sp ? eob(seg(lt, sp, sp + 0.28)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + sp, 'pop'); }

  // 12 · don't take it personally
  { const st = cut(11), ps = Wd('personally', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 920], night: false, note: 'worried face, NOT PERSONAL', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 960, 330, { mood: 'worried', look: [0, 0] });
      K.counterPill('NOT PERSONAL', 540, 400, lt > ps ? eob(seg(lt, ps, ps + 0.28)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ps, 'pop'); }

  // 13 · the safest people say the least
  { const st = cut(12), lt2 = Wd('least', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 1080], night: false, note: 'four people, quietest one highlighted', draw(lt, d, t) {
      Real.studio(false);
      ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700);
      const xs = [160, 380, 700, 920], coats = ['#8A6F9E', '#3F6E8C', '#6E8E7A', '#B07D54'];
      xs.forEach((x, i) => {
        const quiet = i === 2;
        if (quiet && lt > lt2) {
          const g = ctx.createRadialGradient(x, 900, 30, x, 900, 320);
          g.addColorStop(0, 'rgba(242,178,62,0.45)'); g.addColorStop(1, 'rgba(242,178,62,0)');
          ctx.fillStyle = g; ctx.fillRect(x - 330, 560, 660, 900);
        }
        personAt(x, GROUND, quiet ? 860 : 760, { mood: quiet ? 'happy' : 'worried', look: [0, 0], blink: blink(t + i) }, { coat: coats[i] });
      });
      K.counterPill('SAFEST = QUIETEST', 540, 330, lt > lt2 ? eob(seg(lt, lt2, lt2 + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + lt2, 'sparkle', { dur: 0.9 }); }

  // 14 · notice who gets quiet — your real circle
  { const st = cut(13), qt = Wd('quiet', 13) - st, fw = Wd('follow', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 1050], night: false, note: 'the real circle, follow CTA', draw(lt, d, t) {
      Real.city(false, t, true);
      [240, 540, 840].forEach((x, i) => personAt(x, GROUND, 800, { mood: i === 1 ? 'happy' : 'calm', look: [0, 0], blink: blink(t + i), glow: i === 1 }, { coat: ['#8A6F9E', '#3F6E8C', '#6E8E7A'][i] }));
      K.stepCard(4, 'REAL CIRCLE', 540, 320, eob(seg(lt, qt - 0.15, qt + 0.15)));
      K.counterPill('FOLLOW FOR MORE', 540, 600, lt > fw ? eob(seg(lt, fw, fw + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + qt, 'pop'); cue(st + fw, 'sparkle', { dur: 0.9 }); }

  return { shots: S, cues: CUES };
}

function benchAt(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 0.8);
  rr(-190, -125, 380, 30, 10); ctx.fillStyle = P.wood; ctx.fill();
  rr(-190, -205, 380, 74, 12); ctx.fillStyle = '#B07D54'; ctx.fill();
  ctx.fillStyle = P.ink; ctx.fillRect(-150, -95, 18, 130); ctx.fillRect(132, -95, 18, 130);
  ctx.restore();
}
