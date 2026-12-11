// WHAT HAPPENS WHEN YOU STOP OVER-EXPLAINING?: the shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, circle, rr, bigText } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // 1 · HOOK: the quiet one gets the respect
  {
    const st = cut(0), respect = Wd('respect', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'meeting: quiet hero in the middle, others turn to him',
      draw(lt) {
        K.room();
        K.man({ x: 180, y: 1260, s: 1.25, arm: K.ARM.hip, mouth: 'flat', look: 1 });
        K.man({ x: 900, y: 1260, s: 1.25, arm: K.ARM.down, mouth: 'flat', look: -1 });
        K.man({ x: 540, y: 1300, s: 1.6, arm: K.ARM.down, mouth: 'smirk', brow: 0.2 });
        if (lt > respect) {
          K.burst(540, 560, 1.2, clamp((lt - respect) * 4));
          K.tag('RESPECT', 540, 300, 540, 520, 60, eob(seg(lt, respect, respect + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + respect, 'slam', { gain: 0.6 });
  }

  // 2 · the bubbles pile up
  {
    const st = cut(1), stop = Wd('stop', 1) - st, over = Wd('over-explaining', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'hero talks, three excuses stack up, OVER-EXPLAINING label',
      draw(lt) {
        bg();
        K.man({ x: 540, y: 1330, s: 1.8, arm: K.ARM.point, mouth: lt > stop ? 'o' : 'grin', brow: 0.5, finger: Math.sin(lt * 12) * 0.2 });
        K.bubble('BUT...', 250, 560, 0.85, eob(seg(lt, 0.2, 0.5)), 1);
        K.bubble('BECAUSE...', 830, 430, 0.8, eob(seg(lt, 0.9, 1.2)), -1);
        K.bubble('I JUST...', 320, 320, 0.75, eob(seg(lt, 1.7, 2.0)), 1);
        if (lt > over) K.pill('OVER-EXPLAINING', 540, 980, 58, C.ink, C.white, eob(seg(lt, over, over + 0.3)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 3; i++) cue(st + 0.3 + i * 0.7, 'pop', { gain: 0.5 }); cue(st + over, 'thud');
  }

  // 3a · justifying a small choice
  {
    const st = cut(2), justify = Wd('justify', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'x-ray brain, JUSTIFY tag points in',
      draw(lt, d, t) {
        K.xray(t);
        K.headOutline(540, 720, 1.05);
        K.brain(540, 720, 1.18, 1, false);
        K.tag('JUSTIFY', 890, 460, 690, 660, 56, lt > justify ? eob(seg(lt, justify, justify + 0.3)) : 0);
        for (let i = 0; i < 4; i++) {
          const p = seg(lt, justify + 0.2 + i * 0.25, justify + 0.5 + i * 0.25);
          if (p > 0 && p < 1) K.bubble('WHY?', lerp(200, 880, rnd(i)), lerp(1150, 380, eo(p)), 0.45, 1 - p, 0);
        }
      } });
    cue(st, 'whoosh'); cue(st + justify, 'pop');
  }

  // 3b · please don't judge me
  {
    const st = 12.72, judge = Wd('judge', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 740], note: 'the real message appears: PLEASE DON\'T JUDGE ME',
      draw(lt, d, t) {
        K.xray(t);
        K.headOutline(540, 780, 1.05);
        K.brain(540, 780, 1.18, 1, false);
        K.bubble('PLEASE DON\'T JUDGE ME', 540, 400, 0.85, eob(seg(lt, 0.1, 0.45)), -1);
        if (lt > judge) K.redX(540, 400, lerp(1.2, 0.55, eo(seg(lt, judge, judge + 0.25))), clamp((lt - judge) * 4));
      } });
    cue(st, 'whoosh'); cue(st + judge, 'slam');
  }

  // 4 · extra whys drag confidence down
  {
    const st = cut(3), why = Wd('why', 3) - st, sure = Wd('sure', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'WHY bubbles stack, CONFIDENCE meter drops',
      draw(lt) {
        bg();
        K.man({ x: 540, y: 1300, s: 1.7, arm: K.ARM.point, mouth: 'grin', brow: 0.6 });
        for (let i = 0; i < 3; i++) K.bubble('WHY?', 250 + i * 290, 520 - i * 70, 0.55, eob(seg(lt, why - 0.1 + i * 0.2, why + 0.25 + i * 0.2)), i === 1 ? 0 : 1);
        K.meter(540, 1050, 640, 72, lerp(0.88, 0.45, eo(seg(lt, why, sure + 0.2))), 'CONFIDENCE');
      } });
    cue(st, 'whoosh'); cue(st + why, 'boing', { gain: 0.6 }); cue(st + sure, 'tock');
  }

  // 5 · hedges and fillers bounce off, competence drops
  {
    const st = cut(4), hedges = Wd('hedges', 4) - st, fillers = Wd('fillers', 4) - st, competent = Wd('competent', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 740], note: 'x-ray brain, MAYBE / UM pills bounce away, COMPETENCE meter falls',
      draw(lt, d, t) {
        K.xray(t);
        K.headOutline(540, 720, 1.05);
        K.brain(540, 720, 1.18, 1, false);
        const words = [[hedges, 'MAYBE'], [hedges + 0.55, 'JUST'], [fillers, 'UM']];
        for (const [t0, txt] of words) {
          const p = seg(lt, t0, t0 + 0.9);
          if (p > 0 && p < 1) K.pill(txt, lerp(540, 250, eo(p)), lerp(1180, 720, eo(p)), 50, C.ink, C.white, 1 - p * 0.5);
        }
        K.meter(540, 1180, 660, 70, lerp(0.9, 0.4, eo(seg(lt, hedges, competent + 0.3))), 'COMPETENCE');
        if (lt > competent) K.burst(540, 720, 1.0, clamp((lt - competent) * 3));
      } });
    cue(st, 'whoosh'); cue(st + hedges, 'pop'); cue(st + fillers, 'boing', { gain: 0.6 }); cue(st + competent, 'thud');
  }

  // 6 · fewer words, more weight
  {
    const st = cut(5), words = Wd('words', 5) - st, weight = Wd('weight', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a pile of little words collapses into one heavy YES',
      draw(lt) {
        bg();
        for (let i = 0; i < 18; i++) {
          const p = seg(lt, words - 0.1, words + 0.6);
          if (p < 1) { ctx.save(); ctx.globalAlpha = 1 - p; K.pill('word', 120 + rnd(i) * 840, 340 + rnd(i + 20) * 620, 30, C.gumEdge, C.ink, 1); ctx.restore(); }
        }
        const sc = eob(seg(lt, words + 0.1, words + 0.5));
        bigText('YES', 540, 760, 230, C.white, 0, sc);
        if (lt > weight) { K.burst(540, 760, 1.5, clamp((lt - weight) * 3)); for (let i = 0; i < 6; i++) K.speedLines(540 + (rnd(i) - 0.5) * 500, 760 + (rnd(i + 9) - 0.5) * 300, 0.5); }
      } });
    cue(st, 'whoosh'); cue(st + words, 'zip'); cue(st + weight, 'slam');
  }

  // 7 · say it once, let it sit
  {
    const st = cut(6), once = Wd('once', 6) - st, sit = Wd('sit', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 820], note: 'one bubble, hero leans back, the room turns to him',
      draw(lt) {
        bg();
        K.man({ x: 180, y: 1250, s: 1.3, arm: K.ARM.hip, mouth: 'flat', look: 1 });
        K.man({ x: 900, y: 1250, s: 1.3, arm: K.ARM.down, mouth: 'flat', look: -1 });
        K.man({ x: 540, y: 1310, s: 1.75, arm: K.armPose(K.ARM.point, K.ARM.hip, eo(seg(lt, sit, sit + 0.6))), mouth: lt > sit ? 'smirk' : 'grin', brow: 0.3 });
        K.bubble('ONCE', 540, 380, 1.0, eob(seg(lt, once - 0.1, once + 0.25)), -1);
      } });
    cue(st, 'whoosh'); cue(st + once, 'pop'); cue(st + sit, 'tock');
  }

  // 8 · twist: too little reads as cold
  {
    const st = cut(7), cutmuch = Wd('cut', 7) - st, confident = Wd('confident', 7) - st, cold = Wd('cold', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 820], note: 'twist: almost no words, others look away, COLD pill in red',
      draw(lt) {
        bg();
        K.man({ x: 170, y: 1250, s: 1.3, arm: K.ARM.hip, mouth: 'flat', look: 1, frown: 1 });
        K.man({ x: 910, y: 1250, s: 1.3, arm: K.ARM.down, mouth: 'flat', look: -1, frown: 1 });
        K.man({ x: 540, y: 1310, s: 1.75, arm: K.ARM.down, mouth: 'flat', eyes: 'wide', brow: 0.5 });
        if (lt > cutmuch) { for (let i = 0; i < 3; i++) K.bubble('...', 300 + i * 240, 500, 0.6, eob(seg(lt, cutmuch + i * 0.25, cutmuch + 0.3 + i * 0.25)), 0); }
        if (lt > confident) K.pill('CONFIDENT?', 540, 980, 56, C.ink, C.white, eob(seg(lt, confident, confident + 0.25)));
        if (lt > cold) { K.pill('COLD', 540, 340, 92, C.red, C.white, eob(seg(lt, cold, cold + 0.25))); K.warning(850, 560, eob(seg(lt, cold, cold + 0.3)) * 0.8); }
      } });
    cue(st, 'whoosh'); cue(st + confident, 'pop'); cue(st + cold, 'alarm', { dur: Math.max(0.3, cut(8) - st - cold) });
  }

  // 9 · fewer apologies, not fewer words
  {
    const st = cut(8), words = Wd('words', 8) - st, apologies = Wd('apologies', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'red X on FEWER WORDS, yellow FEWER APOLOGIES pops in',
      draw(lt) {
        bg();
        K.pill('FEWER WORDS', 540, 520, 74, C.ink, C.white, 0.9);
        if (lt > words) K.redX(540, 520, lerp(1.4, 0.8, eo(seg(lt, words, words + 0.2))), clamp((lt - words) * 4));
        if (lt > apologies) { K.pill('FEWER APOLOGIES', 540, 900, 74, C.yellow, C.ink, eob(seg(lt, apologies, apologies + 0.25))); K.burst(540, 900, 1.1, clamp((lt - apologies) * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + words, 'slam'); cue(st + apologies, 'pop');
  }

  // 10 · say it once, say it calm, then stop
  {
    const st = cut(9), calm = Wd('calm', 9) - st, stop = Wd('stop', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 840], note: 'hero to camera, one bubble, finger wag, loops the idea',
      draw(lt) {
        K.room();
        const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1330, s: 2.0, arm: K.armPose(K.ARM.down, K.ARM.point, p),
          finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0,
          mouth: lt > stop ? 'grin' : 'smirk', brow: 0.3, smirk: true });
        K.bubble('SAY IT ONCE', 540, 360, 0.9, eob(seg(lt, 0.1, 0.4)), -1);
        if (lt > calm) K.burst(540, 600, 1.0, clamp((lt - calm) * 3));
      } });
    cue(st, 'whoosh'); cue(st + calm, 'pop'); cue(st + stop, 'boing', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
