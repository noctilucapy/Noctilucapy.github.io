import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { useMedia } from '../hooks';

/** A pixel fighter: a head, a body, two arms and two legs. Only the hands and the feet move, as the brief says. Colour is one of the app's own tints. */
export interface Look { name: string; max: number; arms: number; legs: number; tint: 'bone' | 'ok' | 'warn' | 'bad' | 'fog' }
export interface BoutEvent { who: 0 | 1; move: string; dmg: number; heal: number; hp: [number, number] }
export interface Bout { f: [Look, Look]; ev: BoutEvent[]; win: number }
export type Pose = 'idle' | 'punch' | 'kick' | 'guard' | 'cast' | 'rage' | 'hurt' | 'heal' | 'ko' | 'win';

/** Names in the learner's code decide the animation. A move called "sweep" kicks, "guard" blocks, "fireball" casts. Anything else is a punch. */
export function poseOf(move: string, dmg: number, heal: number): Pose {
  const m = move.toLowerCase();
  if (/rage|roar|fury|berserk/.test(m)) return 'rage';
  if (/kick|stomp|sweep|low|knee/.test(m)) return 'kick';
  if (/guard|block|brace|shield|parry/.test(m)) return 'guard';
  if (/heal|mend|rest|drink|patch/.test(m) || (heal > 0 && dmg === 0)) return 'heal';
  if (/spell|bolt|fire|ice|wave|blast|orb|zap|storm|beam|cast/.test(m)) return 'cast';
  return 'punch';
}

const o = (x: number, y: number) => ({ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' as const });

/** 48 by 68 drawing. `arms` and `legs` (1 to 3) set the length of each limb. Faces right; the foe is mirrored by the stage. */
export function PixelFighter({ look, pose, x = 0 }: { look: Look; pose: Pose; x?: number }) {
  const armH = 6 + look.arms * 6, legH = 8 + look.legs * 6;
  return (
    <svg className={`pf t-${look.tint} ${pose}`} viewBox="0 0 48 68" width={x || 72} height={(x || 72) * 68 / 48} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <g className="pf-body">
        <g className="pf-limb back leg-b" style={o(18, 36)}><rect x={14} y={36} width={6} height={legH} /></g>
        <g className="pf-limb back arm-b" style={o(14, 20)}><rect x={11} y={20} width={6} height={armH} /></g>
        <rect x={16} y={18} width={16} height={18} />
        <rect x={16} y={2} width={16} height={14} /><rect className="eye" x={26} y={7} width={4} height={4} />
        <g className="pf-limb leg-f" style={o(27, 36)}><rect x={24} y={36} width={6} height={legH} /></g>
        <g className="pf-limb arm-f" style={o(34, 21)}><rect x={31} y={20} width={6} height={armH} /><rect className="fist" x={30} y={20 + armH - 2} width={8} height={6} /></g>
      </g>
    </svg>
  );
}

const poseLine = (e: BoutEvent, who: string) => `${who} ${e.move}${e.dmg ? ` -${e.dmg}` : ''}${e.heal ? ` +${e.heal}` : ''}`;

/** Plays a bout: one event at a time, with hit points, damage numbers and a short log. Reduced motion plays the same bout, only faster and still. */
export function BoutStage({ bout }: { bout: Bout }) {
  const [step, setStep] = useState(0);            // events shown so far
  const [poses, setPoses] = useState<[Pose, Pose]>(['idle', 'idle']);
  const [pop, setPop] = useState<{ n: number; who: 0 | 1; k: number } | null>(null);
  const [run, setRun] = useState(0);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const timers = useRef<number[]>([]);
  const hp = step === 0 ? [bout.f[0].max, bout.f[1].max] : bout.ev[step - 1].hp;
  const done = step >= bout.ev.length;

  useEffect(() => {
    timers.current.forEach(window.clearTimeout); timers.current = [];
    setStep(0); setPoses(['idle', 'idle']); setPop(null);
    const gap = reduced ? 220 : 820, at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    bout.ev.forEach((e, i) => {
      const t0 = 500 + i * gap, p = poseOf(e.move, e.dmg, e.heal);
      at(t0, () => {
        setStep(i + 1);
        const next: [Pose, Pose] = ['idle', 'idle'];
        next[e.who] = p;
        if (e.dmg > 0) { next[1 - e.who] = 'hurt'; setPop({ n: -e.dmg, who: (1 - e.who) as 0 | 1, k: i }); }
        else if (e.heal > 0) setPop({ n: e.heal, who: e.who, k: i });
        setPoses(next);
      });
      at(t0 + gap * 0.62, () => setPoses(['idle', 'idle']));
    });
    at(500 + bout.ev.length * gap, () => setPoses(bout.win < 0 ? ['idle', 'idle'] : bout.win === 0 ? ['win', 'ko'] : ['ko', 'win']));
    return () => { timers.current.forEach(window.clearTimeout); timers.current = []; };
  }, [bout, run, reduced]);

  const last = bout.ev.slice(Math.max(0, step - 4), step);
  const verdict = bout.win < 0 ? 'No one fell. The bout timed out.' : `${bout.f[bout.win].name} wins in ${bout.ev.length} ${bout.ev.length === 1 ? 'turn' : 'turns'}.`;
  return (
    <div className="pit-stage" role="group" aria-label="The bout">
      <div className="pit-hud">
        {([0, 1] as const).map((i) => (
          <div key={i} className={`pit-hp t-${bout.f[i].tint}`}>
            <span><b>{bout.f[i].name}</b><i>{Math.max(0, Math.round(hp[i]))}/{bout.f[i].max}</i></span>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={bout.f[i].max} aria-valuenow={Math.max(0, Math.round(hp[i]))}><i style={{ width: `${Math.max(0, Math.min(1, hp[i] / bout.f[i].max)) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="pit-ring">
        <div className="pit-fighter left"><PixelFighter look={bout.f[0]} pose={poses[0]} />{pop?.who === 0 && <em key={pop.k} className={`pop ${pop.n > 0 ? 'up' : ''}`}>{pop.n > 0 ? `+${pop.n}` : pop.n}</em>}</div>
        <div className="pit-fighter right"><PixelFighter look={bout.f[1]} pose={poses[1]} />{pop?.who === 1 && <em key={pop.k} className={`pop ${pop.n > 0 ? 'up' : ''}`}>{pop.n > 0 ? `+${pop.n}` : pop.n}</em>}</div>
        <div className="pit-floor" />
      </div>
      <ol className="pit-log" aria-live="polite">
        {last.map((e, i) => <li key={step - last.length + i} className={e.who === 0 ? 'me' : 'foe'}>{poseLine(e, bout.f[e.who].name)}</li>)}
        {done && <li className="end">{verdict}</li>}
      </ol>
      <button className="pit-replay" onClick={() => setRun((n) => n + 1)}><Icon name="reset" size={14} /> Replay</button>
    </div>
  );
}
