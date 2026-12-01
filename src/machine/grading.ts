import { harness } from '../curriculum/dsl';
import { grade, type Grade } from '../curriculum/grade';
import type { Challenge } from '../engine/types';
import baked from './baked.json';
import type { Level } from './types';

const BAKED = baked as Record<string, string>;

/** Python appended to the learner's code: optional helpers, then every hidden check wrapped so one crash cannot hide the rest. */
export const testFor = (l: Level): string | undefined => (l.checks ? `${l.setup ?? ''}${l.setup ? '\n' : ''}${harness(l.checks.map(([, expr]) => expr))}` : l.setup);

/** Expected output of the reference solution, pre-computed by `npm run verify`, so the phone never has to run the answer key. */
export const expectedFor = (l: Level): string | undefined => BAKED[l.id];

/** Reuses the descent grader: it only needs the case labels. */
export const gradeLevel = (l: Level, actual: string, expected: string): Grade =>
  grade({ cases: l.checks?.map(([label]) => label) } as unknown as Challenge, actual, expected);
