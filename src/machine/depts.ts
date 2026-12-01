import { DEPTS_A } from './levels-a';
import { DEPTS_B } from './levels-b';
import type { Dept, Level } from './types';

/** The nine departments of the Sunken Works, in the order the company was built and the order you wake it. */
export const DEPTS: Dept[] = [...DEPTS_A, ...DEPTS_B];
export const LEVELS: Level[] = DEPTS.flatMap((d) => d.levels);
export const TOTAL_PARTS = LEVELS.length;
export const DEPT_BY_ID: Record<string, Dept> = Object.fromEntries(DEPTS.map((d) => [d.id, d]));
export const LEVEL_BY_ID: Record<string, Level> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
export const deptOf = (levelId: string): Dept => DEPT_BY_ID[levelId.slice(0, levelId.lastIndexOf('-'))];
/** Lowest and highest difficulty in a department, for unlock rules and the zone label. */
export const bandOf = (d: Dept): [number, number] => [d.levels[0].d, d.levels[d.levels.length - 1].d];
