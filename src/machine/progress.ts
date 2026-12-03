import { CONCEPT_BY_ID } from '../curriculum/concepts';
import { isDue, masteryFrac, freshMastery, updateMastery } from '../engine/mastery';
import { freshSkill, rankOf, updateSkill } from '../engine/rating';
import { clamp, dayKey, dayNumber } from '../engine/rng';
import { scoreOf, type Outcome } from '../engine/store';
import type { Save } from '../engine/types';
import { baseXp, levelOf } from '../engine/xp';
import type { PartMark } from './art';
import { bandOf, DEPTS } from './depts';
import { ALL_DEPTS, episodeOf } from './games';
import type { Dept, Level, MachineSave } from './types';

/* The game is not a side show. Every part belongs to an app concept and a depth, and a solve updates the same
   rating, mastery, XP and streak as a descent. In return the descent's own spaced review feeds back into the machine:
   a department whose concepts are due for review starts to rust. */

const EMPTY: MachineSave = { done: {}, intro: false };
export const machineOf = (s: Save): MachineSave => s.machine ?? EMPTY;
export const isPartDone = (s: Save, id: string): boolean => !!machineOf(s).done[id];
/** Every function here takes the episode's departments as its last argument and defaults to the first episode, the Sunken Works. */
export const partsOnline = (s: Save, ds: Dept[] = DEPTS): number => ds.reduce((n, d) => n + deptDone(s, d), 0);
export const totalParts = (ds: Dept[] = DEPTS): number => ds.reduce((n, d) => n + d.levels.length, 0);
export const deptDone = (s: Save, d: Dept): number => d.levels.filter((l) => isPartDone(s, l.id)).length;
export const deptComplete = (s: Save, d: Dept): boolean => deptDone(s, d) === d.levels.length;
export const allOnline = (s: Save, ds: Dept[] = DEPTS): boolean => partsOnline(s, ds) === totalParts(ds);

/** A department opens once the one before it is fully online, or once the learner's depth shows they are already past its start. */
export function deptUnlocked(s: Save, i: number, ds: Dept[] = DEPTS): boolean {
  if (i === 0) return true;
  return deptComplete(s, ds[i - 1]) || s.g.r >= bandOf(ds[i])[0] + 250;
}
/** Why a department is closed, in words. */
export function lockReason(i: number, ds: Dept[] = DEPTS, verb = 'online'): string {
  return `Bring ${ds[i - 1].name} fully ${verb}, or reach depth ${bandOf(ds[i])[0] + 250}.`;
}

/** Parts are built in order inside a department. */
export function marksOf(s: Save, i: number, ds: Dept[] = DEPTS): PartMark[] {
  const d = ds[i], open = deptUnlocked(s, i, ds);
  let nowGiven = false;
  return d.levels.map((l) => {
    if (isPartDone(s, l.id)) return 'done';
    if (open && !nowGiven) { nowGiven = true; return 'now'; }
    return 'locked';
  });
}

/** The next part to build: the first open department with something left. Null when the whole Works is awake. */
export function nextPart(s: Save, ds: Dept[] = DEPTS): { dept: number; part: number } | null {
  for (let i = 0; i < ds.length; i++) {
    if (!deptUnlocked(s, i, ds)) continue;
    const p = marksOf(s, i, ds).indexOf('now');
    if (p >= 0) return { dept: i, part: p };
  }
  return null;
}

/** Rust: a department that has been used, whose concepts are now due for review in a normal descent. */
export function rustyConcept(s: Save, d: Dept, _ds: Dept[] = DEPTS): string | null {
  if (deptDone(s, d) === 0) return null;
  const today = dayNumber(dayKey());
  return [...new Set(d.levels.filter((l) => isPartDone(s, l.id)).map((l) => l.concept))].find((c) => isDue(s, c, today)) ?? null;
}

export interface PartReport {
  first: boolean; xp: number; score: number; ratingBefore: number; ratingAfter: number; rank: string; rankUp: boolean;
  conceptName: string; conceptBefore: number; conceptAfter: number; levelUp: number | null; deptComplete: boolean; allOnline: boolean;
}

/** A solve feeds the shared engine once. Replays are free to enjoy but change nothing. Game solves count a little less toward depth
 *  than a descent does (weight 0.6), because the story, the picture and the hints make them gentler than a cold challenge. */
export function applyPartResult(save: Save, lv: Level, o: Outcome, now = Date.now()): { save: Save; report: PartReport } {
  const concept = CONCEPT_BY_ID[lv.concept];
  const m = machineOf(save);
  const rank0 = rankOf(save.g.r);
  const base = { first: false, xp: 0, score: 1, ratingBefore: Math.round(save.g.r), ratingAfter: Math.round(save.g.r), rank: rank0.name, rankUp: false, conceptName: concept.name, conceptBefore: masteryFrac(save, concept), conceptAfter: masteryFrac(save, concept), levelUp: null, deptComplete: false, allOnline: false };
  if (!o.solved || m.done[lv.id]) return { save, report: base };

  const today = dayNumber(dayKey(new Date(now))), day = dayKey(new Date(now));
  const score = scoreOf(o), clean = o.wrong === 0 && o.hints === 0;
  const b = baseXp(lv.d);
  const xp = Math.round(b * score) + (clean ? Math.max(1, Math.round(b * 0.15)) : 0);

  let { days, last, shield } = save.streak;
  const gap = last ? today - dayNumber(last) : Infinity;
  if (gap === 1) days += 1; else if (gap === 0) days = Math.max(1, days); else if (gap === 2 && shield > 0) { shield -= 1; days += 1; } else days = 1;
  last = day;

  const g = updateSkill(save.g, lv.d, score, 0.6);
  const skills = { ...save.skills, [lv.concept]: updateSkill(save.skills[lv.concept] ?? freshSkill(save.g.r, 200), lv.d, score, 0.6) };
  const mastery = { ...save.mastery, [lv.concept]: updateMastery(save.mastery[lv.concept] ?? freshMastery(), score, today) };
  const machine: MachineSave = { ...m, done: { ...m.done, [lv.id]: { t: now, score, hints: o.hints, wrong: o.wrong, secs: o.secs } } };
  const next: Save = {
    ...save, xp: save.xp + xp, g, skills, mastery, machine, streak: { days, last, shield },
    stats: { ...save.stats, solved: save.stats.solved + 1, clean: save.stats.clean + (clean ? 1 : 0), hints: save.stats.hints + o.hints, secs: save.stats.secs + o.secs, bestStreak: Math.max(save.stats.bestStreak, days) },
    history: [...save.history, { t: now, d: lv.d, score, concept: lv.concept, xp, secs: o.secs, r: Math.round(g.r) }].slice(-300),
  };
  const dept = ALL_DEPTS.find((d) => d.levels.some((l) => l.id === lv.id))!, eps = episodeOf(lv.id);
  const lvBefore = levelOf(save.xp).level, lvAfter = levelOf(next.xp).level;
  return {
    save: next,
    report: {
      first: true, xp, score, ratingBefore: Math.round(save.g.r), ratingAfter: Math.round(g.r), rank: rankOf(g.r).name, rankUp: rankOf(g.r).index > rank0.index,
      conceptName: concept.name, conceptBefore: base.conceptBefore, conceptAfter: masteryFrac(next, concept), levelUp: lvAfter > lvBefore ? lvAfter : null,
      deptComplete: deptComplete(next, dept), allOnline: allOnline(next, eps),
    },
  };
}

export const markIntroSeen = (s: Save): Save => ({ ...s, machine: { ...machineOf(s), intro: true } });
/** Per-episode intro flag. The first episode keeps its original `intro` field so older saves stay valid. */
export const introSeen = (s: Save, game: string): boolean => (game === 'works' ? !!machineOf(s).intro : !!machineOf(s).seen?.[game]);
export const markSeen = (s: Save, game: string): Save => (game === 'works' ? markIntroSeen(s) : { ...s, machine: { ...machineOf(s), seen: { ...machineOf(s).seen, [game]: true } } });
export const zoneOf = (d: Dept): string => rankOf(clamp((bandOf(d)[0] + bandOf(d)[1]) / 2, 0, 2300)).name;
