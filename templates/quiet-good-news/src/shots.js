// WHEN SOMEONE GOES QUIET AFTER YOUR GOOD NEWS : 14 cuts, realistic Stick Story pass.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as Real from './core/real.js';
const { P, GROUND } = K;

const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);
const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
function personAt(x, y, h, o = {}, clothes = {}) {
  Real.softShadow(x, y + 4, h * 0.16, h * 0.026, 0.3);
  K.person({ x, y, h, dir: o.dir || 1, mood: o.mood || 'calm', look: o.look || [0, 0], blink: o.blink || 0, arms: o.arms, glow: o.glow });
  Real.dressed(x, y, h, { dir: o.dir || 1, coat: clothes.coat || '#3F6E8C', pants: '#2E3648', hair: clothes.hair || '#2A211C', fringe: true });
}
function floorBand() { ctx.fillStyle = P.wallShade; ctx.fillRect(-300, 1320, W + 600, 700); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  // 1 · good news, then quiet
  { const st = 0, qt = Wd('quiet', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 920], night: false, note: 'happy face shares news, other goes quiet', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(310, 950, 300, { mood: 'happy', look: [0.7, 0] });
      K.bigHead(800, 950, 300, { mood: lt > qt ? 'worried' : 'happy', look: [0, 0] });
      K.counterPill('GOOD NEWS', 310, 470, eob(seg(lt, 0.2, 0.5)));
      K.counterPill('THEN QUIET', 800, 470, lt > qt ? eob(seg(lt, qt, qt + 0.3)) : 0);
    } });
    cue(0.3, 'pop'); cue(st + qt, 'tock'); }

  // 2 · assume the worst: jealousy
  { const st = cut(1), jl = Wd('jealous', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 920], night: false, note: 'worried face, ASSUME JEALOUS', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 960, 330, { mood: 'worried', look: [0, 0] });
      K.counterPill('ASSUME JEALOUS', 540, 400, lt > jl ? eob(seg(lt, jl, jl + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + jl, 'pop'); }

  // 3 · sometimes it is
  { const st = cut(2), sm = Wd('sometimes', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 920], night: false, note: 'sometimes true, with a check', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 960, 330, { mood: 'worried', look: [0, 0] });
      K.counterPill('SOMETIMES TRUE', 540, 400, lt > sm ? eob(seg(lt, sm, sm + 0.3)) : 0);
      if (lt > sm + 0.2) K.check(880, 660, eob(seg(lt, sm + 0.2, sm + 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + sm, 'pop'); }

  // 4 · the part nobody talks about
  { const st = cut(3), nb = Wd('nobody', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], night: true, note: 'dramatic beat, cinema bars', draw(lt, d, t) {
      Real.studio(true);
      K.bigHead(540, 960, 300, { mood: 'worried', look: [0, 0] });
      K.cinemaBars(lt > nb ? eob(seg(lt, nb, nb + 0.35)) * 0.8 : 0);
      K.counterPill('THE UNSPOKEN PART', 540, 360, lt > nb ? eob(seg(lt, nb, nb + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + nb, 'alarm', { gain: 0.35, dur: 0.8 }); }

  // 5 · your news reminds them of their own waiting
  { const st = cut(4), wt = Wd('waiting', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1080], night: false, note: 'happy sharer, quiet listener looking away', draw(lt, d, t) {
      Real.city(false, t, true);
      personAt(330, GROUND, 820, { mood: 'happy', look: [0.9, 0], blink: blink(t) }, { coat: '#6E8E7A' });
      personAt(770, GROUND, 820, { mood: 'worried', dir: -1, look: [-0.7, -0.3], blink: blink(t) }, { coat: '#8A6F9E' });
      K.counterPill('THEIR OWN WAITING', 540, 400, lt > wt ? eob(seg(lt, wt, wt + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + wt, 'pop'); }

  // 6 · not your pain, their own
  { const st = cut(5), hp = Wd('hurting', 5) - st, rm = Wd('reminded', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], night: false, note: 'not your pain / their own', draw(lt, d, t) {
      Real.studio(false);
      K.counterPill('YOUR PAIN', 300, 760, lt > hp ? eob(seg(lt, hp, hp + 0.25)) : 0);
      K.counterPill('THEIR OWN', 780, 760, lt > rm ? eob(seg(lt, rm, rm + 0.25)) : 0);
      if (lt > hp + 0.2) K.cross(300, 760, eob(seg(lt, hp + 0.2, hp + 0.45)) * 0.9);
      if (lt > rm + 0.2) K.check(780, 760, eob(seg(lt, rm + 0.2, rm + 0.45)) * 1.1);
    } });
    cue(st, 'whoosh'); cue(st + hp, 'boing', { gain: 0.6 }); cue(st + rm, 'sparkle', { dur: 0.7 }); }

  // 7 · how do you tell the difference?
  { const st = cut(6), df = Wd('difference', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], night: false, note: 'two paths A or B', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 980, 320, { mood: 'worried', look: [0, 0] });
      K.counterPill('A  OR  B?', 540, 360, lt > df ? eob(seg(lt, df, df + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + df, 'pop'); }

  // 8 · watch what they do, not what they say
  { const st = cut(7), dd = Wd('do', 7) - st, sy = Wd('say', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1080], night: false, note: 'watch actions, not words', draw(lt, d, t) {
      Real.studio(false); floorBand();
      personAt(340, GROUND, 820, { mood: 'calm', look: [0.8, 0], blink: blink(t) }, { coat: '#3F6E8C' });
      personAt(780, GROUND, 820, { mood: 'worried', dir: -1, look: [-0.6, 0], blink: blink(t) }, { coat: '#8A6F9E' });
      K.counterPill('WATCH THE DO', 300, 430, lt > dd ? eob(seg(lt, dd, dd + 0.25)) : 0);
      K.counterPill('NOT THE SAY', 800, 430, lt > sy ? eob(seg(lt, sy, sy + 0.25)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + dd, 'pop'); cue(st + sy, 'pop'); }

  // 9 · they ask more questions, lean in
  { const st = cut(8), qs = Wd('questions', 8) - st, wu = Wd('with', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1080], night: false, note: 'curious listener leans in, check', draw(lt, d, t) {
      Real.studio(false); floorBand();
      personAt(330, GROUND, 820, { mood: 'happy', look: [0.9, 0], blink: blink(t), arms: { L: [-10, 20], R: [70, 30] } }, { coat: '#6E8E7A' });
      personAt(780, GROUND, 820, { mood: 'happy', dir: -1, look: [-0.9, 0], blink: blink(t), arms: { L: [-10, 20], R: [70, 30] } }, { coat: '#3F6E8C' });
      K.counterPill('MORE QUESTIONS', 540, 430, lt > qs ? eob(seg(lt, qs, qs + 0.28)) : 0);
      if (lt > wu) K.check(540, 680, eob(seg(lt, wu, wu + 0.3)) * 1.15);
    } });
    cue(st, 'whoosh'); cue(st + qs, 'pop'); cue(st + wu, 'sparkle', { dur: 0.7 }); }

  // 10 · just processing
  { const st = cut(9), pc = Wd('processing', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 920], night: false, note: 'calm face, JUST PROCESSING', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 960, 330, { mood: 'calm', look: [0.4, 0] });
      K.counterPill('JUST PROCESSING', 540, 400, lt > pc ? eob(seg(lt, pc, pc + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + pc, 'pop'); }

  // 11 · changes the subject / joke / cross
  { const st = cut(10), sj = Wd('subject', 10) - st, q2 = Wd('quiet', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1080], night: false, note: 'listener turns away, changes subject', draw(lt, d, t) {
      Real.studio(false); floorBand();
      personAt(330, GROUND, 820, { mood: 'happy', look: [0.9, 0], blink: blink(t) }, { coat: '#6E8E7A' });
      personAt(780, GROUND, 820, { mood: 'worried', dir: -1, look: [-1, 0.4], blink: blink(t), arms: { L: [-40, 20], R: [-40, 20] } }, { coat: '#8A6F9E' });
      K.counterPill('CHANGES SUBJECT', 540, 420, lt > sj ? eob(seg(lt, sj, sj + 0.28)) : 0);
      if (lt > q2) K.cross(540, 680, eob(seg(lt, q2, q2 + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + sj, 'pop'); cue(st + q2, 'boing', { gain: 0.55 }); }

  // 12 · don't call it out, just notice
  { const st = cut(11), nt = Wd('notice', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 920], night: false, note: 'worried face, JUST NOTICE', draw(lt, d, t) {
      Real.studio(false);
      K.bigHead(540, 960, 330, { mood: 'worried', look: [0, 0] });
      K.counterPill("DON'T CALL IT OUT", 540, 420, eob(seg(lt, 0.1, 0.4)));
      K.counterPill('JUST NOTICE', 540, 300, lt > nt ? eob(seg(lt, nt, nt + 0.28)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop'); cue(st + nt, 'pop'); }

  // 13 · loudest isn't rooting
  { const st = cut(12), ld = Wd('loudest', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 1080], night: false, note: 'loud clapping crowd vs one still person', draw(lt, d, t) {
      Real.studio(false); floorBand();
      [160, 360, 720, 920].forEach((x, i) => {
        personAt(x, GROUND, 760, { mood: 'happy', blink: blink(t + i), arms: { L: [150, 10], R: [150, 10] } }, { coat: ['#8A6F9E', '#B07D54', '#9C6B72', '#6E8E7A'][i] });
      });
      personAt(540, GROUND, 860, { mood: 'calm', look: [0, 0], blink: blink(t) }, { coat: '#3F6E8C' });
      K.counterPill('LOUDEST != ROOTING', 540, 360, lt > ld ? eob(seg(lt, ld, ld + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ld, 'pop'); }

  // 14 · quiet isn't against you — real circle
  { const st = cut(13), qt = Wd('quiet', 13) - st, fw = Wd('follow', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 1050], night: false, note: 'quiet person highlighted, follow CTA', draw(lt, d, t) {
      Real.city(false, t, true);
      [240, 540, 840].forEach((x, i) => personAt(x, GROUND, 800, { mood: i === 1 ? 'happy' : 'calm', look: [0, 0], blink: blink(t + i), glow: i === 1 }, { coat: ['#8A6F9E', '#3F6E8C', '#6E8E7A'][i] }));
      K.stepCard(4, "NOT AGAINST YOU", 540, 320, eob(seg(lt, qt - 0.15, qt + 0.15)));
      K.counterPill('FOLLOW FOR MORE', 540, 620, lt > fw ? eob(seg(lt, fw, fw + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + qt, 'pop'); cue(st + fw, 'sparkle', { dur: 0.9 }); }

  return { shots: S, cues: CUES };
}
