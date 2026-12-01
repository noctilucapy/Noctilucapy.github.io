import { useEffect, useState } from 'react';
import { Depth, Icon, Meter } from '../components/Icon';
import { CONCEPT_BY_ID } from '../curriculum/concepts';
import type { Save } from '../engine/types';
import { ArtDefs, MachineArt } from '../machine/art';
import { bandOf, DEPTS, TOTAL_PARTS } from '../machine/depts';
import { Bubble, Mote } from '../machine/Pieces';
import { allOnline, deptComplete, deptDone, deptUnlocked, lockReason, marksOf, nextPart, partsOnline, rustyConcept, zoneOf } from '../machine/progress';

interface Props { save: Save; dept: string | null; onIntro: () => void; onService: (concept: string) => void }

/** The Sunken Works. Nine departments of one dead company; each part you code switches on and starts to work. */
export function MachineScreen({ save, dept, onIntro, onService }: Props) {
  const i = dept ? DEPTS.findIndex((d) => d.id === dept) : -1;
  useEffect(() => { window.scrollTo(0, 0); }, [dept]);
  return (
    <div className="machine">
      <ArtDefs />
      {i >= 0 ? <DeptView save={save} i={i} onService={onService} /> : <Overview save={save} onIntro={onIntro} onService={onService} />}
    </div>
  );
}

/* ───────── overview ───────── */

const CELL = { w: 108, h: 104, gx: 12, gy: 26, pad: 6 };
const cellPos = (n: number) => {
  const row = Math.floor(n / 3), c = n % 3, col = row % 2 === 0 ? c : 2 - c;
  return { x: CELL.pad + col * (CELL.w + CELL.gx), y: CELL.pad + row * (CELL.h + CELL.gy), col, row };
};

function Overview({ save, onIntro, onService }: { save: Save; onIntro: () => void; onService: (c: string) => void }) {
  const on = partsOnline(save), next = nextPart(save), awake = allOnline(save);
  const W = CELL.pad * 2 + CELL.w * 3 + CELL.gx * 2, H = CELL.pad * 2 + CELL.h * 3 + CELL.gy * 2;
  const rusty = DEPTS.map((d) => rustyConcept(save, d));
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">Machine</div>
        <h1>The Sunken Works</h1>
        <p>A drowned company of nine departments. Write Python to wake each machine, one part at a time.</p>
      </div>

      {!save.machine?.intro && (
        <div className="card mc-intro">
          <div className="mc-intro-top"><Mote size={34} /><span className="eyebrow">You are Mote</span></div>
          <p>Far below the lights, the Works lies dark. A boiler, a sonar deck, a belt, a store, a forge and more: one company, all asleep. You are a small salvage robot that glows when code touches it.</p>
          <p>Each part you build gets bold, then comes alive. Wake all nine and the whole Works answers.</p>
          <button className="btn primary small" onClick={onIntro}>Begin <Icon name="arrow" size={15} /></button>
        </div>
      )}

      <div className="card mc-progress">
        <div className="mc-progress-row"><span><b>{on}</b> of {TOTAL_PARTS} parts online</span><span>{Math.round((on / TOTAL_PARTS) * 100)}%</span></div>
        <Meter frac={on / TOTAL_PARTS} thick />
        {next
          ? <a className="btn primary mc-go" href={`#/machine/${DEPTS[next.dept].id}/${next.part + 1}`}><span><small>{on === 0 ? 'Start here' : 'Continue'}</small>{DEPTS[next.dept].name}, part {next.part + 1}: {DEPTS[next.dept].levels[next.part].title}</span><Icon name="arrow" size={18} /></a>
          : <p className="mc-awake"><Icon name="sparkle" size={15} /> Every machine is running. The Works is awake.</p>}
      </div>

      <section className="section" aria-label="The Works">
        <div className="eyebrow"><span>The Works</span><span>{awake ? 'AWAKE' : 'Tap a department'}</span></div>
        <div className={`card mc-works${awake ? ' awake' : ''}`}>
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of the nine departments">
            {DEPTS.slice(0, -1).map((_, n) => {
              const a = cellPos(n), b = cellPos(n + 1), flow = deptComplete(save, DEPTS[n]);
              const d = a.row === b.row
                ? `M${a.x + (b.col > a.col ? CELL.w : 0)} ${a.y + 38}H${b.x + (b.col > a.col ? 0 : CELL.w)}`
                : `M${a.x + CELL.w / 2} ${a.y + CELL.h}V${b.y}`;
              return <path key={n} className={`pipe${flow ? ' flow' : ''}`} d={d} />;
            })}
            {DEPTS.map((d, n) => {
              const { x, y } = cellPos(n), open = deptUnlocked(save, n), done = deptDone(save, d), full = deptComplete(save, d);
              const here = next?.dept === n;
              return (
                <a key={d.id} href={`#/machine/${d.id}`} className={`cell${open ? '' : ' shut'}${full ? ' full' : ''}${here ? ' here' : ''}${rusty[n] ? ' rusty' : ''}`} aria-label={`${d.name}, ${done} of ${d.levels.length} parts online${open ? '' : ', locked'}${rusty[n] ? ', needs service' : ''}`}>
                  <rect className="cell-bg" x={x} y={y} width={CELL.w} height={CELL.h} rx={12} />
                  <svg x={x + 4} y={y + 4} width={CELL.w - 8} height={(CELL.w - 8) * 0.625} viewBox="0 0 320 200">
                    <MachineArtInline id={d.id} save={save} n={n} rust={!!rusty[n]} />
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

      <section className="section" aria-label="Departments">
        <div className="eyebrow"><span>Departments</span><span>{DEPTS.filter((d) => deptComplete(save, d)).length} of {DEPTS.length} awake</span></div>
        <div className="stack">
          {DEPTS.map((d, n) => {
            const open = deptUnlocked(save, n), done = deptDone(save, d), rc = rusty[n];
            return (
              <a key={d.id} className={`card mc-dept${open ? '' : ' shut'}`} href={`#/machine/${d.id}`}>
                <span className="mc-dept-n">{n + 1}</span>
                <span className="mc-dept-body">
                  <b>{d.name}</b>
                  <small>{open ? d.job : lockReason(n)}</small>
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

function MachineArtInline({ id, save, n, rust }: { id: string; save: Save; n: number; rust: boolean }) {
  return <MachineArt id={id} marks={marksOf(save, n)} small rust={rust} />;
}

/* ───────── one department ───────── */

function DeptView({ save, i, onService }: { save: Save; i: number; onService: (c: string) => void }) {
  const d = DEPTS[i], marks = marksOf(save, i), open = deptUnlocked(save, i);
  const firstNow = marks.indexOf('now');
  const [sel, setSel] = useState(firstNow >= 0 ? firstNow : d.levels.length - 1);
  useEffect(() => { const f = marksOf(save, i).indexOf('now'); setSel(f >= 0 ? f : d.levels.length - 1); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const lv = d.levels[sel], mk = marks[sel];
  const [lo, hi] = bandOf(d), rc = rustyConcept(save, d), full = deptComplete(save, d);
  const concepts = [...new Set(d.levels.map((l) => CONCEPT_BY_ID[l.concept].name))];
  return (
    <>
      <div className="mc-crumb"><a className="back" href="#/machine"><Icon name="back" size={18} /> THE WORKS</a><span>{i + 1} OF {DEPTS.length}</span></div>
      <div className="page-title" style={{ paddingTop: 4 }}>
        <div className="eyebrow">{zoneOf(d)} · depth {lo} to {hi}</div>
        <h1>{d.name}</h1>
        <p>{d.job}</p>
      </div>

      <div className={`card mc-stage${full ? ' awake' : ''}`}>
        <MachineArt id={d.id} marks={marks} selected={sel} onPart={setSel} rust={!!rc} names={d.levels.map((l) => l.title)} />
        <div className="mc-stage-foot"><span>{deptDone(save, d)} of {d.levels.length} PARTS ONLINE</span><span>{full ? 'RUNNING' : open ? 'TAP A PART' : 'LOCKED'}</span></div>
      </div>

      {full && <div className="note"><b>Awake</b>{d.awake}</div>}
      {rc && <div className="note warn mc-rust"><b>Rusting</b>Your review of {CONCEPT_BY_ID[rc].name} is due, so this machine is slowing. A short descent on it brings it back.<button className="btn ghost small" onClick={() => onService(rc)}><Icon name="wrench" size={15} /> Service it</button></div>}
      {!open && <div className="note"><b>Locked</b>{lockReason(i)}</div>}

      <section className="section">
        <Bubble icon={lv.bubble.icon} text={lv.bubble.text} />
        <div className="mc-part-head">
          <div><div className="eyebrow">Part {sel + 1} of {d.levels.length}</div><h2>{lv.title}</h2></div>
          <span className="mc-depth"><Depth d={lv.d} /> {lv.d}</span>
        </div>
        <p className="mc-teaser">{lv.task.split('\n')[0]}</p>
        {mk === 'locked'
          ? <button className="btn ghost mc-open" disabled><Icon name="lock" size={16} /> {open ? `Finish part ${sel} first` : 'Department locked'}</button>
          : <a className="btn primary mc-open" href={`#/machine/${d.id}/${sel + 1}`}>{mk === 'done' ? 'Open again' : 'Open the panel'} <Icon name="arrow" size={17} /></a>}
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
