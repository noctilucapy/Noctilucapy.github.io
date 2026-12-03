import { useEffect, useMemo, useRef, useState } from 'react';
import { Accessory, keepFocus } from '../components/Accessory';
import { CodeEditor, type EditorHandle } from '../components/CodeEditor';
import { Depth, Icon, Meter } from '../components/Icon';
import { CONCEPT_BY_ID } from '../curriculum/concepts';
import type { Grade } from '../curriculum/grade';
import type { Outcome } from '../engine/store';
import type { Save } from '../engine/types';
import { tap } from '../haptics';
import { useMedia } from '../hooks';
import { cancelRun, execPython, runPython, runtimeState, subscribeRuntime, warmUp, type RuntimeState } from '../python';
import { ArtDefs, MachineArt } from '../machine/art';
import { GAMES } from '../machine/games';
import '../machine/pit-art';
import { boutProgram } from '../machine/referee';
import { BoutStage, type Bout } from '../machine/Fighter';
import { clearDraft, loadDraft, saveDraft } from '../machine/drafts';
import { expectedFor, gradeLevel, testFor } from '../machine/grading';
import { Bubble } from '../machine/Pieces';
import { isPartDone, marksOf, type PartReport } from '../machine/progress';

type RunState = { kind: 'idle' } | { kind: 'busy'; text: string } | { kind: 'error'; text: string };
interface Props { save: Save; game: string; dept: number; part: number; onSolve: (outcome: Outcome) => PartReport; onBack: () => void }

/** One part of one machine: the machine on top, the job and the editor below. Solve it and the part above starts to work. */
export function LevelScreen({ save, game, dept, part, onSolve, onBack }: Props) {
  const g = GAMES.find((x) => x.id === game) ?? GAMES[0], d = g.depts[dept], lv = d?.levels[part];
  if (!d || !lv) return <p className="muted" style={{ padding: 40 }}>That part does not exist. <a href={`/machine/${g.slug}`}>Back to {g.mapLabel}</a></p>;
  const marks = marksOf(save, dept, g.depts);
  if (marks[part] === 'locked') {
    return (
      <div className="workspace play level"><div className="play-bar"><button className="back" onClick={onBack}><Icon name="back" size={18} /> {d.name.toUpperCase()}</button></div>
        <div className="head"><div className="eyebrow">Locked</div><h1>{lv.title}</h1><p className="prompt">Build the earlier parts first. Machines wake in order.</p></div></div>
    );
  }
  return <Panel key={lv.id} save={save} game={game} dept={dept} part={part} onSolve={onSolve} onBack={onBack} />;
}

function Panel({ save, game, dept, part, onSolve, onBack }: Props) {
  const g = GAMES.find((x) => x.id === game) ?? GAMES[0], d = g.depts[dept], lv = d.levels[part], concept = CONCEPT_BY_ID[lv.concept];
  const already = isPartDone(save, lv.id);
  const [code, setCode] = useState(() => loadDraft(lv.id) ?? lv.starter);
  const [hints, setHints] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [state, setState] = useState<RunState>({ kind: 'idle' });
  const [gr, setGr] = useState<Grade | null>(null);
  const [report, setReport] = useState<PartReport | null>(null);
  const [bout, setBout] = useState<Bout | null>(null);   // the fight your code produced, played on the stage
  const [rt, setRt] = useState<RuntimeState>(runtimeState());
  const editor = useRef<EditorHandle>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const started = useRef(Date.now());
  const token = useRef(0);
  const [coding, setCoding] = useState(false);     // explicit full-screen editor (phones), same as the challenge screens
  const [taskOpen, setTaskOpen] = useState(false);   // task + hints panel, floats over the editor
  const [outOpen, setOutOpen] = useState(false);     // full results panel, floats over the editor
  const slot = useRef<HTMLDivElement>(null);
  const savedY = useRef(0);
  const [slotH, setSlotH] = useState(0);
  const phone = useMedia('(pointer: coarse) and (max-width: 820px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const busy = state.kind === 'busy';
  const test = useMemo(() => testFor(lv), [lv]);
  const marks = marksOf(save, dept, g.depts);
  const full = coding && phone;
  const lines = code.trim() ? code.replace(/\s+$/, '').split('\n').length : 0;
  const next = part + 1 < d.levels.length ? part + 1 : null;

  useEffect(() => subscribeRuntime(setRt), []);
  useEffect(() => { warmUp(); window.scrollTo(0, 0); }, []);
  useEffect(() => { const t = window.setTimeout(() => saveDraft(lv.id, code), 400); return () => window.clearTimeout(t); }, [code, lv.id]);
  useEffect(() => () => { token.current++; cancelRun(); }, []);
  // Lock the page behind the full-screen editor so the code gets the whole screen and nothing reflows while typing.
  useEffect(() => {
    document.documentElement.classList.toggle('code-lock', full);
    return () => document.documentElement.classList.remove('code-lock');
  }, [full]);
  useEffect(() => { if (report) closeEditor(); }, [report]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Called straight from a tap: focusing inside the gesture is what makes iOS raise the keyboard. */
  function openEditor() {
    if (report || !phone) return;
    savedY.current = window.scrollY;
    setSlotH(Math.round(slot.current?.getBoundingClientRect().height ?? 0));
    editor.current?.focus();
    setTaskOpen(false); setOutOpen(false); setCoding(true);
  }
  function closeEditor() {
    if (!coding) return;
    editor.current?.blur();
    setCoding(false); setTaskOpen(false); setOutOpen(false);
    requestAnimationFrame(() => window.scrollTo(0, savedY.current));
  }

  async function run() {
    if (busy || report) return;
    if (full) setTaskOpen(false); // stay in the editor: the result shows in the strip under the code
    else { editor.current?.blur(); requestAnimationFrame(() => outRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })); }
    const mine = ++token.current;
    setState({ kind: 'busy', text: rt === 'ready' ? 'Running your code' : 'Waking Python. The first launch downloads the runtime' });
    try {
      const r = await runPython({ code, target: lv.solution, test, expected: expectedFor(lv) });
      if (mine !== token.current) return;
      const g = gradeLevel(lv, r.actual, expectedFor(lv) ?? r.expected);
      setGr(g); setState({ kind: 'idle' });
      if (lv.bout) void watch(mine);
      if (g.solved) {
        tap(18);
        const rep = onSolve({ solved: true, gaveUp: false, wrong, hints, secs: Math.min(3600, Math.round((Date.now() - started.current) / 1000)), code });
        clearDraft(lv.id);
        setReport(rep);
        window.setTimeout(() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }), 120);
      } else setWrong((w) => w + 1);
    } catch (e) {
      if (mine !== token.current) return;
      const m = (e as Error).message;
      setGr(null);
      setState({ kind: 'error', text: m === 'TIMEOUT_RUN' ? 'That ran for too long. Check for a loop that never ends, or a search that walks every item.' : m === 'TIMEOUT_LOAD' || m === 'START_FAILED' ? 'Python could not load. Check your connection and tap Run again.' : m });
    }
  }
  /** Plays the learner's own fighters. Runs the same code again with the referee appended, so no part of the game is faked. */
  async function watch(mine: number) {
    try {
      const r = await execPython(boutProgram(code, lv.bout!), '');
      if (mine !== token.current) return;
      const line = r.output.split('\n').find((x) => x.startsWith('@@BOUT'));
      if (line && !r.error) { setBout(JSON.parse(line.slice(6)) as Bout); if (phone) setOutOpen(true); } else setBout(null);
    } catch { /* cancelled or failed: the checks above already told the story */ }
  }
  const nextHint = () => { if (hints < lv.hints.length) { tap(); setHints((h) => h + 1); } };
  const firstBad = gr?.cases.findIndex((c) => !c.ok) ?? -1;
  const lastLine = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? t;
  const status = busy ? 'RUNNING' : state.kind === 'error' ? 'ERROR' : report ? 'ALL PASS' : gr ? (lv.checks ? `${gr.passed} OF ${gr.total}` : 'NOT YET') : 'READY';
  const statusCls = busy ? 's-busy' : state.kind === 'error' || (gr && !gr.solved) ? 's-bad' : report ? 's-ok' : '';
  const summary = state.kind === 'error' ? lastLine(state.text) : gr ? (lv.checks ? (gr.solved ? 'All checks pass' : firstBad >= 0 ? `${gr.cases[firstBad].call} gave ${gr.cases[firstBad].got}` : `${gr.passed} of ${gr.total} pass`) : lastLine(gr.prints || 'No output yet.')) : 'Run to check';
  const runKey = <button className="run-mini" onPointerDown={keepFocus} onClick={run} disabled={busy || !!report}><Icon name="play" size={15} solid /> {busy ? 'Running' : 'Run'}</button>;
  const marksNow = report ? marks : marks;

  const outputBody = (
    <>
    {bout && <BoutStage bout={bout} />}
    {state.kind === 'busy' && <pre className="out" aria-live="polite">{state.text}</pre>}
    {state.kind === 'error' && <pre className="out error" aria-live="polite">{state.text}</pre>}
    {state.kind === 'idle' && !gr && <pre className="out muted">{lv.checks ? 'Run to test your code against hidden checks.' : 'Run to see what your code prints.'}</pre>}
    {state.kind === 'idle' && gr && (
      <>
        {lv.checks ? (
          <>
            <div className="score"><span>{gr.passed} of {gr.total} pass</span><div className="bars">{gr.cases.map((c, i) => <i key={i} className={c.ok ? 'ok' : 'no'} />)}</div></div>
            {!gr.solved && firstBad >= 0 && (
              <div className="cases">
                <div className="case no"><b><Icon name="x" size={13} stroke={2} /></b><code>{gr.cases[firstBad].call}</code></div>
                <div className="case-detail">expected <i>{gr.cases[firstBad].want}</i><br />got <i>{gr.cases[firstBad].got}</i></div>
              </div>
            )}
            {gr.prints && <pre className="out muted">{gr.prints}</pre>}
          </>
        ) : (
          <>
            <pre className={`out${gr.solved ? '' : ' muted'}`}>{gr.prints || 'Program finished with no output.'}</pre>
            {!gr.solved && wrong >= 2 && <pre className="out">{`Expected\n${expectedFor(lv) ?? ''}`}</pre>}
          </>
        )}
      </>
    )}
    {!report && wrong >= 3 && <details className="ref"><summary>Stuck? Peek at a solution</summary><pre>{lv.solution}</pre></details>}
    </>
  );

  return (
    <div className="workspace play challenge level">
      <ArtDefs />

      <div className="play-bar">
        <button className="back" onClick={onBack}><Icon name="back" size={18} /> {d.name.toUpperCase()}</button>
        <div className="mc-pips" role="list" aria-label="Parts in this department">
          {d.levels.map((l, k) => <i key={l.id} role="listitem" className={`${marksNow[k]}${k === part ? ' cur' : ''}`} aria-label={`Part ${k + 1}, ${marksNow[k]}`} />)}
        </div>
        <span className="mc-bar-n">{part + 1}/{d.levels.length}</span>
      </div>

      <div className={`card mc-stage level${report ? ' boot' : ''}`}>
        <MachineArt id={d.id} marks={marksNow} selected={part} label={`${d.name}. Part ${part + 1}, ${lv.title}, ${marksNow[part] === 'done' ? 'online' : 'being built'}`} />
      </div>

      {report && (
        <div className="card mc-result" role="status" aria-live="polite">
          <div className="eyebrow">{report.allOnline ? 'The Works is awake' : report.deptComplete ? `${d.name} awake` : report.first ? 'Part online' : 'Replay'}</div>
          <h3>{report.allOnline ? 'Everything runs.' : report.deptComplete ? 'The whole machine runs.' : report.first ? `${lv.title} is running.` : 'Still running.'}</h3>
          {report.deptComplete && report.first && <p className="lead">{d.awake}</p>}
          {report.first ? (
            <>
              <div className="xp-big"><b>+{report.xp}</b>XP</div>
              <div className="deltas">
                <div className="delta"><small>Depth</small><b className={report.ratingAfter > report.ratingBefore ? 'up' : report.ratingAfter < report.ratingBefore ? 'down' : ''}>{report.ratingAfter} <span style={{ fontSize: 12 }}>{report.ratingAfter - report.ratingBefore > 0 ? `+${report.ratingAfter - report.ratingBefore}` : report.ratingAfter - report.ratingBefore}</span></b></div>
                <div className="delta"><small>{report.conceptName}</small><b>{Math.round(report.conceptAfter * 100)}%</b><Meter frac={report.conceptAfter} /></div>
              </div>
              {report.rankUp && <div className="note"><b>Rank up</b>You reached {report.rank}.</div>}
              {report.levelUp && <div className="note"><b>Level up</b>Level {report.levelUp}.</div>}
            </>
          ) : <p className="lead">This part was already online, so a replay changes nothing.</p>}
          <div className="note"><b>Worth remembering</b>{lv.tip}</div>
          <details className="ref"><summary>Reference solution</summary><pre>{lv.solution}</pre></details>
          {next !== null
            ? <a className="btn primary mc-next" href={`${g.base}/${d.id}/${next + 1}`}>Next: {d.levels[next].title} <Icon name="arrow" size={17} /></a>
            : <a className="btn primary mc-next" href={`/machine/${g.slug}`}>{report.allOnline ? `See all of ${g.mapLabel}` : `Back to ${g.mapLabel}`} <Icon name="arrow" size={17} /></a>}
        </div>
      )}

      <div className="head">
        <div className="eyebrow">{d.name} · Part {part + 1} · {concept.name}</div>
        <h1>{lv.title}</h1>
        <div className="meta">
          <span><Depth d={lv.d} /> DEPTH {lv.d}</span>
          {already && !report && <span><Icon name="check" size={13} /> ONLINE · REPLAY</span>}
        </div>
        <Bubble icon={lv.bubble.icon} text={lv.bubble.text} />
        <p className="prompt">{lv.task}</p>
        {hints > 0 && <div className="hints" role="note">{lv.hints.slice(0, hints).map((h, i) => <div className="hint" key={i}><b>{i + 1}/{lv.hints.length}</b><span>{h}</span></div>)}</div>}
      </div>

      <div className="editor-slot" ref={slot} style={full && slotH ? { height: slotH } : undefined}>
        <div className={`code-shell${full ? ' full' : ''}`} {...(full ? { role: 'dialog', 'aria-label': 'Code editor' } : {})}>
          {full && (
            <div className="code-top">
              <div className="code-bar">
                <button className="done" onClick={closeEditor}><Icon name="chevron-down" size={18} /> Done</button>
                <span className="code-title"><b>{lv.title}</b></span>
                <button className={`code-chip${taskOpen ? ' on' : ''}`} onPointerDown={keepFocus} onClick={() => { setTaskOpen((o) => !o); setOutOpen(false); }} aria-expanded={taskOpen}><Icon name="book" size={16} /> Task</button>
                <button className={`code-chip${hints ? ' on' : ''}`} onPointerDown={keepFocus} onClick={() => { setTaskOpen((o) => !o); setOutOpen(false); }} aria-label={`Hints, ${hints} of ${lv.hints.length} used`}><Icon name="hint" size={16} /> {hints}/{lv.hints.length}</button>
              </div>
              {taskOpen && (
                <>
                  <div className="scrim" onPointerDown={keepFocus} onClick={() => setTaskOpen(false)} />
                  <div className="panel task-panel" role="region" aria-label="Task and hints">
                    <div className="panel-head"><span className="eyebrow">Task</span><button className="icon-btn" onPointerDown={keepFocus} onClick={() => setTaskOpen(false)} aria-label="Close task"><Icon name="x" size={18} /></button></div>
                    <Bubble icon={lv.bubble.icon} text={lv.bubble.text} />
                    <p className="prompt">{lv.task}</p>
                    {hints > 0 && <div className="hints" role="note">{lv.hints.slice(0, hints).map((h, i) => <div className="hint" key={i}><b>{i + 1}/{lv.hints.length}</b><span>{h}</span></div>)}</div>}
                    <button className="btn ghost reveal" onPointerDown={keepFocus} onClick={nextHint} disabled={hints >= lv.hints.length}><Icon name="hint" size={17} /> {hints < lv.hints.length ? `Reveal hint ${hints + 1} of ${lv.hints.length}` : 'No more hints'}</button>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="card editor-card">
            <div className="card-top">
              <span><Icon name="code" size={14} /> main.py</span>
              <span className={`rt rt-${rt}`}>{rt === 'ready' ? 'PYTHON READY' : rt === 'loading' ? 'PYTHON WAKING' : 'PYTHON ASLEEP'}</span>
              <span className="lines">{lines} {lines === 1 ? 'line' : 'lines'}</span>
              {phone && !report && <button className="expand" onClick={openEditor} aria-label="Open full-screen editor"><Icon name="expand" size={14} /> Edit</button>}
              <button className="icon-btn" onClick={() => setCode(lv.starter)} aria-label="Reset code to the starter" disabled={!!report || code === lv.starter}><Icon name="reset" size={16} /></button>
            </div>
            <div className="editor">
              <CodeEditor ref={editor} value={code} onChange={setCode} onRun={run} readOnly={!!report} fontSize={save.settings.fontSize} />
              {phone && !full && !report && <button className="editor-open" onClick={openEditor} aria-label="Open full-screen code editor"><span><Icon name="expand" size={14} /> Tap to write code</span></button>}
            </div>
          </div>

          {full && (
            <div className="code-bottom">
              {outOpen && (
                <>
                  <div className="scrim" onPointerDown={keepFocus} onClick={() => setOutOpen(false)} />
                  <div className="panel out-panel" role="region" aria-label="Results">{outputBody}</div>
                </>
              )}
              <button className="strip" onPointerDown={keepFocus} onClick={() => { setOutOpen((o) => !o); setTaskOpen(false); }} aria-expanded={outOpen}>
                <span className={`status ${statusCls}`}>{status}</span>
                <span className="strip-text">{summary}</span>
                <Icon name={outOpen ? 'chevron-down' : 'chevron-up'} size={16} />
              </button>
              <Accessory editor={editor} action={runKey} />
            </div>
          )}
        </div>
      </div>

      <div className="card output" ref={outRef}>
        <div className="card-top"><span><Icon name="check" size={14} /> {lv.checks ? 'Hidden checks' : 'Output'}</span><span className={`status ${statusCls}`}>{status}</span></div>
        {outputBody}
      </div>

      <div className="dock">
        <div className="actions">
          {report
            ? <a className="btn primary run" href={next !== null ? `${g.base}/${d.id}/${next + 1}` : `/machine/${g.slug}`}>{next !== null ? 'Next part' : `Back to ${g.mapLabel}`} <Icon name="arrow" size={17} /></a>
            : (
              <>
                <button className="btn ghost" onClick={nextHint} disabled={hints >= lv.hints.length} aria-label="Reveal the next hint"><Icon name="hint" size={17} /> {hints}/{lv.hints.length}</button>
                <button className="btn primary run" onClick={run} disabled={busy}><Icon name="play" size={15} solid /> {busy ? 'Running' : 'Run'}</button>
              </>
            )}
        </div>
      </div>

    </div>
  );
}
