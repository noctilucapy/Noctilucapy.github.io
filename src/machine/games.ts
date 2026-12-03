import { DEPTS } from './depts';
import { PIT_A } from './levels-pit-a';
import { PIT_B } from './levels-pit-b';
import { PIT_C } from './levels-pit-c';
import type { Dept, Level } from './types';

/** An episode of the Machine tab. Every episode is a separate game with its own departments, art and story, but they all share
 *  the same level shape, the same panel, the same engine (depth, mastery, XP, streak) and the same save.
 *  To add an episode: write its departments, register its art scenes, and add one entry to GAMES. Nothing else changes. */
export interface Game {
  id: string;
  /** Route segment: `/machine/<slug>`. The first episode also keeps its older `/machine/<dept>` links. */
  slug: string;
  episode: number;
  name: string;
  /** One line under the name on the picker. */
  tag: string;
  /** Page title copy once inside the episode. */
  lead: string;
  depts: Dept[];
  /** Words the episode uses for its departments, in the singular and the plural. */
  unit: { one: string; many: string; online: string };
  /** Base address of its departments and parts. */
  base: string;
  intro: { eyebrow: string; lines: string[]; cta: string };
  /** The wide map label and the done line. */
  mapLabel: string;
  awake: string;
  /** Part counts and the thing a learner can do after finishing. */
  outcome: string;
}

export const WORKS: Game = {
  id: 'works', slug: 'works', episode: 1, name: 'The Sunken Works', tag: 'Wake a drowned company of nine machines.',
  lead: 'A drowned company of nine departments. Write Python to wake each machine, one part at a time.',
  depts: DEPTS, unit: { one: 'department', many: 'departments', online: 'online' }, base: '/machine',
  intro: {
    eyebrow: 'You are Mote',
    lines: ['Far below the lights, the Works lies dark. A boiler, a sonar deck, a belt, a store, a forge and more: one company, all asleep. You are a small salvage robot that glows when code touches it.', 'Each part you build gets bold, then comes alive. Wake all nine and the whole Works answers.'],
    cta: 'Begin',
  },
  mapLabel: 'The Works', awake: 'Every machine is running. The Works is awake.', outcome: 'Python from print to game-tree search.',
};

export const PIT_DEPTS: Dept[] = [...PIT_A, ...PIT_B, ...PIT_C];

export const PIT: Game = {
  id: 'pit', slug: 'pit', episode: 2, name: 'The Pit', tag: 'Build a pixel fighter in code, then beat the bosses.',
  lead: 'An old fighting pit at the bottom of the trench. You build the fighters in Python, and your code decides who wins.',
  depts: PIT_DEPTS, unit: { one: 'chapter', many: 'chapters', online: 'ready' }, base: '/machine/pit',
  intro: {
    eyebrow: 'Mote enters the Pit',
    lines: ['The lamps in the Pit still burn. Nobody is here to fight, so the rings sit empty and the rules sit unwritten.', 'You are Mote, and a pixel rig is waiting on the bench. Write its stats, write the rules, write the moves. Learn each basic first. The bosses come later, and the last chapter asks you to build a whole game of your own.'],
    cta: 'Step in',
  },
  mapLabel: 'The Pit', awake: 'Every chapter is ready. You can build a game on your own.', outcome: 'Design, balance and ship a small fighting game in Python.',
};

/** Episode order is display order. */
export const GAMES: Game[] = [WORKS, PIT];
export const GAME_BY_ID: Record<string, Game> = Object.fromEntries(GAMES.map((g) => [g.id, g]));
export const ALL_DEPTS: Dept[] = GAMES.flatMap((g) => g.depts);
export const ALL_LEVELS: Level[] = ALL_DEPTS.flatMap((d) => d.levels);
export const ALL_LEVEL_BY_ID: Record<string, Level> = Object.fromEntries(ALL_LEVELS.map((l) => [l.id, l]));
/** The departments of the episode a level belongs to. */
export const episodeOf = (levelId: string): Dept[] => (GAMES.find((g) => g.depts.some((d) => d.levels.some((l) => l.id === levelId))) ?? WORKS).depts;
