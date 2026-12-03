import { useEffect, useState } from 'react';
import { Depth, Icon, Meter } from '../components/Icon';
import { CONCEPT_BY_ID } from '../curriculum/concepts';
import type { Save } from '../engine/types';
import { ArtDefs, MachineArt } from '../machine/art';
import { bandOf } from '../machine/depts';
import { GAMES, GAME_BY_ID, type Game } from '../machine/games';
import { Bubble, Mote } from '../machine/Pieces';
import '../machine/pit-art';
import { allOnline, deptComplete, deptDone, deptUnlocked, introSeen, lockReason, marksOf, nextPart, partsOnline, rustyConcept, totalParts, zoneOf } from '../machine/progress';

interface Props { save: Save; game: string | null; dept: string | null; onIntro: (game: string) => void; onService: (concept: string) => void }

/** The Machine tab. One layer up is the game picker (each episode is its own game); inside an episode you get the map, its departments and their parts.
 *  Every episode renders through the same two views, so a new episode is data and art, never new screens. */
export function MachineScreen({ save, game, dept, onIntro, onService }: Props) {
  const g = game ? GAME_BY_ID[game] : null;
  const i = g && dept ? g.depts.findIndex((d) => d.id === dept) : -1;
  useEffect(() => { window.scrollTo(0, 0); }, [game, dept]);
  return (
    <div className="machine">
      <ArtDefs />
      {!g ? <Hub save={save} /> : i >= 0 ? <DeptView save={save} game={g} i={i} onService={onService} /> : <Overview save={save} game={g} onIntro={() => onIntro(g.id)} onService={onService} />}
    </div>
  );
}

/* ───────── the game picker ───────── */

function Hub({ save }: { save: Save }) {
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">Machine</div>
        <h1>Choose a game</h1>
        <p>Each episode is its own game with its own story. They all train the same Python and share your depth, XP and streak.</p>
      </div>
      <div className="stack mc-eps">
        {GAMES.map((g) => {
          const on = partsOnline(save, g.depts), total = totalParts(g.depts), nxt = nextPart(save, g.depts), awake = allOnline(save, g.depts);
          const shown = nxt?.dept ?? 0;
          return (
            <a key={g.id} className={`card mc-ep${awake ? ' awake' : ''}`} href={`/machine/${g.slug}`} aria-label={`Episode ${g.episode}, ${g.name}, ${on} of ${total} parts ${g.unit.online}`}>
              <span className="mc-ep-art" aria-hidden="true">
                <MachineArt id={g.depts[shown].id} marks={marksOf(save, shown, g.depts)} small />
              </span>
              <span className="mc-ep-body">
                <span className="eyebrow">Episode {g.episode}</span>
                <b>{g.name}</b>
                <small>{g.tag}</small>
                <Meter frac={on / total} />
                <span className="mc-ep-foot">{awake ? 'Complete' : on === 0 ? 'Not started' : `${on} of ${total} parts ${g.unit.online}`}<Icon name="chevron" size={16} /></span>
              </span>
            </a>
          );
        })}
      </div>
      <p className="mc-more">More episodes will appear here as they are built.</p>
    </>
  );
}

/* ───────── one episode ───────── */

const CELL = { w: 108, h: 104, gx: 12, gy: 26, pad: 6 };
const cellPos = (n: number) => {
  const row = Math.floor(n / 3), c = n % 3, col = row % 2 === 0 ? c : 2 - c;
  return { x: CELL.pad + col * (CELL.w + CELL.gx), y: CELL.pad + row * (CELL.h + CELL.gy), col, row };
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Overview({ save, game, onIntro, onService }: { save: Save; game: Game; onIntro: () => void; onService: (c: string) => void }) {
  const ds = game.depts, total = totalParts(ds);
  const on = partsOnline(save, ds), next = nextPart(save, ds), awake = allOnline(save, ds);
  const rows = Math.ceil(ds.length / 3);
  const W = CELL.pad * 2 + CELL.w * 3 + CELL.gx * 2, H = CELL.pad * 2 + CELL.h * rows + CELL.gy * (rows - 1);
  const rusty = ds.map((d) => rustyConcept(save, d, ds));
  return (
    <>
      <div className="mc-crumb"><a className="back" href="/machine"><Icon name="back" size={18} /> ALL GAMES</a><span>EPISODE {game.episode} OF {GAMES.length}</span></div>
      <div className="page-title" style={{ paddingTop: 4 }}>
        <div className="eyebrow">Episode {game.episode}</div>
        <h1>{game.name}</h1>
        <p>{game.lead}</p>
      </div>

      {!introSeen(save, game.id) && (
        <div className="card mc-intro">
          <div className="mc-intro-top"><Mote size={34} /><span className="eyebrow">{game.intro.eyebrow}</span></div>
          {game.intro.lines.map((l, k) => <p key={k}>{l}</p>)}
          <button className="btn primary small" onClick={onIntro}>{game.intro.cta} <Icon name="arrow" size={15} /></button>
        </div>
      )}

      <div className="card mc-progress">
        <div className="mc-progress-row"><span><b>{on}</b> of {total} parts {game.unit.online}</span><span>{Math.round((on / total) * 100)}%</span></div>
        <Meter frac={on / total} thick />
        {next
          ? <a className="btn primary mc-go" href={`${game.base}/${ds[next.dept].id}/${next.part + 1}`}><span><small>{on === 0 ? 'Start here' : 'Continue'}</small>{ds[next.dept].name}, part {next.part + 1}: {ds[next.dept].levels[next.part].title}</span><Icon name="arrow" size={18} /></a>
          : <p className="mc-awake"><Icon name="sparkle" size={15} /> {game.awake}</p>}
      </div>

      <section className="section" aria-label={game.mapLabel}>
        <div className="eyebrow"><span>{game.mapLabel}</span><span>{awake ? 'DONE' : `Tap a ${game.unit.one}`}</span></div>
        <div className={`card mc-works${awake ? ' awake' : ''}`}>
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Map of the ${ds.length} ${game.unit.many}`}>
            {ds.slice(0, -1).map((_, n) => {
              const a = cellPos(n), b = cellPos(n + 1), flow = deptComplete(save, ds[n]);
              const d = a.row === b.row
                ? `M${a.x + (b.col > a.col ? CELL.w : 0)} ${a.y + 38}H${b.x + (b.col > a.col ? 0 : CELL.w)}`
                : `M${a.x + CELL.w / 2} ${a.y + CELL.h}V${b.y}`;
              return <path key={n} className={`pipe${flow ? ' flow' : ''}`} d={d} />;
            })}
            {ds.map((d, n) => {
              const { x, y } = cellPos(n), open = deptUnlocked(save, n, ds), done = deptDone(save, d), full = deptComplete(save, d);
              const here = next?.dept === n;
              return (
                <a key={d.id} href={`${game.base}/${d.id}`} className={`cell${open ? '' : ' shut'}${full ? ' full' : ''}${here ? ' here' : ''}${rusty[n] ? ' rusty' : ''}`} aria-label={`${d.name}, ${done} of ${d.levels.length} parts ${game.unit.online}${open ? '' : ', locked'}${rusty[n] ? ', needs service' : ''}`}>
                  <rect className="cell-bg" x={x} y={y} width={CELL.w} height={CELL.h} rx={12} />
                  <svg x={x + 4} y={y + 4} width={CELL.w - 8} height={(CELL.w - 8) * 0.625} viewBox="0 0 320 200">
                    <MachineArt id={d.id} marks={marksOf(save, n, ds)} small rust={!!rusty[n]} />
                  </svg>
                  <text className="cell-name" x={x + 8} y={y + CELL.h - 24}>{d.name.toUpperCase()}</text>
                  {d.levels.map((_, k) => <rect key={k} className={`pip${k < done ? ' on' : ''}`} x={x + 8 + k * 11} y={y + CELL.h - 15} width={8} height={3} rx={1.5} />)}
                  {!open && <path className="lock" transform={`translate(${x + CELL.w - 22} ${y + CELL.h - 24}) scale(.7)`} d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z" />}
                  {rusty[n] && <path className="svc" transform={`translate(${x + CELL.w - 22} ${y + CELL.h - 24}) scale(.7)`} d="M15 5a4 4 0 0 0 4.5 5.3L10 20a2.1 2.1 0 0 1-3-3l9.5-9.5A4 4 0 0 0 15 5z" />}
                  {here && <g className="mote-pin" transform={`translate(${x + CELL.w - 26} ${y - 8})`}><Mote size={28} /></g>}
                </a>
              );
            })}
          </svg>
        </div>
      </section>

      <section className="section" aria-label={cap(game.unit.many)}>
        <div className="eyebrow"><span>{cap(game.unit.many)}</span><span>{ds.filter((d) => deptComplete(save, d)).length} of {ds.length} {game.unit.online === 'online' ? 'awake' : 'done'}</span></div>
        <div className="stack">
          {ds.map((d, n) => {
            const open = deptUnlocked(save, n, ds), done = deptDone(save, d), rc = rusty[n];
            return (
              <a key={d.id} className={`card mc-dept${open ? '' : ' shut'}`} href={`${game.base}/${d.id}`}>
                <span className="mc-dept-n">{n + 1}</span>
                <span className="mc-dept-body">
                  <b>{d.name}</b>
                  <small>{open ? d.job : lockReason(n, ds, game.unit.online)}</small>
                  <span className="mc-dots" aria-hidden="true">{d.levels.map((_, k) => <i key={k} className={k < done ? 'on' : ''} />)}</span>
                </span>
                {rc ? <button className="mc-svc" onClick={(e) => { e.preventDefault(); onService(rc); }} aria-label={`Service ${d.name} with a review`}><Icon name="wrench" size={15} /> Service</button> : <Icon name={open ? 'chevron' : 'lock'} size={18} />}
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}

/* ───────── one department (chapter) ───────── */

function DeptView({ save, game, i, onService }: { save: Save; game: Game; i: number; onService: (c: string) => void }) {
  const ds = game.depts, d = ds[i], marks = marksOf(save, i, ds), open = deptUnlocked(save, i, ds);
  const firstNow = marks.indexOf('now');
  const [sel, setSel] = useState(firstNow >= 0 ? firstNow : d.levels.length - 1);
  useEffect(() => { const f = marksOf(save, i, ds).indexOf('now'); setSel(f >= 0 ? f : d.levels.length - 1); }, [i, game.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lv = d.levels[sel] ?? d.levels[0], mk = marks[sel];
  const [lo, hi] = bandOf(d), rc = rustyConcept(save, d, ds), full = deptComplete(save, d);
  const concepts = [...new Set(d.levels.map((l) => CONCEPT_BY_ID[l.concept].name))];
  return (
    <>
      <div className="mc-crumb"><a className="back" href={`/machine/${game.slug}`}><Icon name="back" size={18} /> {game.mapLabel.toUpperCase()}</a><span>{i + 1} OF {ds.length}</span></div>
      <div className="page-title" style={{ paddingTop: 4 }}>
        <div className="eyebrow">{zoneOf(d)} · depth {lo} to {hi}</div>
        <h1>{d.name}</h1>
        <p>{d.job}</p>
      </div>

      <div className={`card mc-stage${full ? ' awake' : ''}`}>
        <MachineArt id={d.id} marks={marks} selected={sel} onPart={setSel} rust={!!rc} names={d.levels.map((l) => l.title)} />
        <div className="mc-stage-foot"><span>{deptDone(save, d)} OF {d.levels.length} PARTS {game.unit.online.toUpperCase()}</span><span>{full ? (game.unit.online === 'online' ? 'RUNNING' : 'DONE') : open ? 'TAP A PART' : 'LOCKED'}</span></div>
      </div>

      {full && <div className="note"><b>{game.unit.online === 'online' ? 'Awake' : 'Done'}</b>{d.awake}</div>}
      {rc && <div className="note warn mc-rust"><b>Rusting</b>Your review of {CONCEPT_BY_ID[rc].name} is due, so this {game.unit.one} is slowing. A short descent on it brings it back.<button className="btn ghost small" onClick={() => onService(rc)}><Icon name="wrench" size={15} /> Service it</button></div>}
      {!open && <div className="note"><b>Locked</b>{lockReason(i, ds, game.unit.online)}</div>}

      <section className="section">
        <Bubble icon={lv.bubble.icon} text={lv.bubble.text} />
        <div className="mc-part-head">
          <div><div className="eyebrow">Part {sel + 1} of {d.levels.length}</div><h2>{lv.title}</h2></div>
          <span className="mc-depth"><Depth d={lv.d} /> {lv.d}</span>
        </div>
        <p className="mc-teaser">{lv.task.split('\n')[0]}</p>
        {mk === 'locked'
          ? <button className="btn ghost mc-open" disabled><Icon name="lock" size={16} /> {open ? `Finish part ${sel} first` : `${cap(game.unit.one)} locked`}</button>
          : <a className="btn primary mc-open" href={`${game.base}/${d.id}/${sel + 1}`}>{mk === 'done' ? 'Open again' : 'Open the panel'} <Icon name="arrow" size={17} /></a>}
      </section>

      <section className="section">
        <div className="eyebrow"><span>Parts</span><span>{concepts.join(' · ')}</span></div>
        <div className="card">
          {d.levels.map((l, k) => (
            <button key={l.id} className={`mc-part-row${k === sel ? ' sel' : ''}`} onClick={() => setSel(k)} aria-pressed={k === sel}>
              <span className={`mc-state ${marks[k]}`}>{marks[k] === 'done' ? <Icon name="check" size={13} stroke={2.4} /> : marks[k] === 'locked' ? <Icon name="lock" size={12} /> : <i />}</span>
              <span className="mc-part-name"><b>{l.title}</b><small>{CONCEPT_BY_ID[l.concept].name}</small></span>
              <Depth d={l.d} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
