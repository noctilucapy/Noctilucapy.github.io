import type { IconName } from '../components/Icon';
import type { ConceptId } from '../engine/types';

/** One playable part of a machine. A level is a small Python job: write code, hidden checks decide if the part switches on. */
export interface Level {
  /** `<dept>-<n>`, stable forever: progress is stored under this id. */
  id: string;
  title: string;
  /** Machinarium told its story with thought bubbles instead of text. Each part keeps one: a pictogram and a very short caption. */
  bubble: { icon: IconName; text: string };
  /** What to build. Teaches the idea in two or three plain sentences, then states the job. */
  task: string;
  starter: string;
  /** Reference solution. Shown after the part is online. */
  solution: string;
  /** Hidden checks as [label, python expression]. Without checks the level compares the whole printed output. */
  checks?: Array<[string, string]>;
  /** Python placed before the checks (helpers, decorated functions). Not shown to the learner. */
  setup?: string;
  hints: [string, string, string];
  tip: string;
  /** The app concept this part trains. Results feed the same depth, mastery and XP engine as a descent. */
  concept: ConceptId;
  /** Difficulty on the app's depth scale. */
  d: number;
}

export interface Dept {
  id: string;
  name: string;
  /** What the department did for the company. One line. */
  job: string;
  /** Shown when the department first lights up. */
  awake: string;
  levels: Level[];
}

/** Stored inside the main save, so backup, restore and reset cover the game with no extra code. */
export interface PartRecord { t: number; score: number; hints: number; wrong: number; secs: number }
export interface MachineSave { done: Record<string, PartRecord>; intro: boolean }
