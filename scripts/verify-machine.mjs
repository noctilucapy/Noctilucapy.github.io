// Verifies every Machine (game) level against real Python and bakes the expected outputs.
//   npm run verify:machine
// For each level it checks that the reference solution passes its own hidden checks with no errors,
// that the untouched starter does NOT pass, and that ids, concepts and difficulty are sane.
// Needs python3 on PATH. esbuild comes with Vite.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let esbuild;
try { esbuild = require('esbuild'); } catch { esbuild = require(process.env.ESBUILD_PATH ?? '/opt/npm-tools/node_modules/esbuild'); }

const root = new URL('..', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'noctiluca-machine-'));
const entry = join(dir, 'entry.ts');
writeFileSync(entry, `export * from '${root}src/machine/games';\nexport { testFor } from '${root}src/machine/grading';\nexport { boutProgram } from '${root}src/machine/referee';\nexport { CONCEPT_BY_ID } from '${root}src/curriculum/concepts';\n`);
const out = join(dir, 'machine.mjs');
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', loader: { '.json': 'json' }, external: [] });
const m = await import(pathToFileURL(out).href);

const py = (source, timeout = 15000) => new Promise((resolve) => {
  const p = spawn('python3', ['-I', '-c', source], { stdio: ['ignore', 'pipe', 'pipe'] });
  let o = '', e = '';
  const t = setTimeout(() => { p.kill('SIGKILL'); resolve({ ok: false, out: o, err: 'TIMEOUT' }); }, timeout);
  p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d));
  p.on('close', (c) => { clearTimeout(t); resolve({ ok: c === 0, out: o, err: e.trim().split('\n').slice(-2).join(' | ') }); });
});

const problems = [];
const bad = (id, msg) => problems.push(`${id}: ${msg}`);
const baked = {};
const norm = (l, o) => (l.checks ? o.split('\n').filter((x) => x.startsWith('@@')).join('\n') : o.trimEnd());

const ids = new Set();
let n = 0;
for (const dept of m.ALL_DEPTS) {
  if (dept.levels.length < 4) bad(dept.id, 'a department needs at least 4 parts');
  let last = 0;
  dept.levels.forEach((l, i) => {
    n++;
    if (l.id !== `${dept.id}-${i + 1}`) bad(l.id, `id should be ${dept.id}-${i + 1}`);
    if (ids.has(l.id)) bad(l.id, 'duplicate id'); ids.add(l.id);
    if (!m.CONCEPT_BY_ID[l.concept]) bad(l.id, `unknown concept ${l.concept}`);
    if (l.d <= last) bad(l.id, 'difficulty must rise inside a department'); last = l.d;
    if (l.hints.length !== 3 || l.hints.some((h) => !h.trim())) bad(l.id, 'needs three hints');
    if (!l.task.trim() || !l.tip.trim() || !l.bubble.text.trim()) bad(l.id, 'missing task, tip or bubble');
  });
}

for (const l of m.ALL_LEVELS) {
  const test = m.testFor(l);
  const ref = await py(`${l.solution}\n${test ?? ''}`);
  if (!ref.ok) { bad(l.id, `reference failed: ${ref.err}`); continue; }
  const expected = norm(l, ref.out);
  if (l.checks) {
    const lines = expected.split('\n').filter(Boolean);
    if (lines.length !== l.checks.length) bad(l.id, `expected ${l.checks.length} result lines, got ${lines.length}`);
    lines.forEach((x, i) => { if (x.startsWith('@@!')) bad(l.id, `reference raised in check "${l.checks[i][0]}": ${x}`); });
    if (l.free) { if (lines.some((x) => x !== '@@=True')) bad(l.id, 'a free part must pass every rule with its reference solution'); }
    else if (new Set(lines).size < 2) bad(l.id, 'checks do not tell answers apart (all results identical)');
  } else if (!expected) bad(l.id, 'print level produced no output');
  const starter = await py(`${l.starter}\n${test ?? ''}`);
  const sNorm = starter.ok ? norm(l, starter.out) : null;
  if (sNorm === expected) bad(l.id, 'starter already passes');
  baked[l.id] = expected;
  if (l.bout) {
    const b = await py(m.boutProgram(l.solution, l.bout));
    const line = b.out.split('\n').find((x) => x.startsWith('@@BOUT'));
    if (!b.ok || !line) bad(l.id, `bout failed with the reference solution: ${b.err}`);
    else { const j = JSON.parse(line.slice(6)); if (!j.ev.length) bad(l.id, 'bout has no events'); if (j.win < 0) bad(l.id, 'bout ends without a winner'); }
  }
}

if (problems.length) { console.error(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`); process.exit(1); }
writeFileSync(new URL('../src/machine/baked.json', import.meta.url), JSON.stringify(baked, null, 1) + '\n');
console.log(`machine: ${m.GAMES.length} episodes, ${m.ALL_DEPTS.length} departments, ${n} parts verified, expected outputs baked.`);

