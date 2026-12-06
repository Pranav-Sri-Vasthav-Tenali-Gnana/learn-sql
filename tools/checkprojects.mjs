// Validates guided projects (js/projects/<id>.js). Usage: node tools/checkprojects.mjs [sqljs-folder] [id …]
//   sqljs-folder = a folder containing node_modules/sql.js (this repo has it git-ignored, so pass `.`).
// Joinery port of Grounded's checker. Checks: 46–54 steps, 27–33 tasks, 10–15 sql/schema tasks; every step has
// a phase, name, heading and text; nodes exist, are shown before use and fit the 1000×520 canvas; every task has a
// question, ≥1 valid learning link, a hint and an answer; choice answers in range; estimates computable; order tasks
// ≥ 3 items. With sql.js: the seed runs; every 'sql' solution runs and its starter does NOT already pass; every
// 'schema' solution passes all its checks and its starter does not. Finally: every lesson of m01–m14 must be linked
// by at least one ready project (coverage rule), reported when all ready projects are checked.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { existsSync } from 'node:fs';
const imp = p => import(pathToFileURL(path.resolve(p)).href);
const { PROJECTS } = await imp('js/projects/index.js');
const { byId, LESSONS } = await imp('js/course.js');
const { HUB } = await imp('js/hub.js');
const { projectDb, grade } = await imp('js/projgrade.js');

const args = process.argv.slice(2);
let SQL = null;
if (args[0] && existsSync(path.resolve(args[0], 'node_modules', 'sql.js'))) { const req = createRequire(path.resolve(args.shift(), 'x.js')); SQL = await req('sql.js')(); }
else console.log('(structure only: pass a folder containing node_modules/sql.js first to run the SQL tasks)');
const want = args.length ? args : PROJECTS.filter(p => p.ready).map(p => p.id);

const SIZE = d => d.k === 'text' ? [d.w || 300, 40] : d.k === 'chips' ? [d.w || 300, 50] : [d.w || 150, d.h || 62];   // approximates scene.js size(); the browser walker is the final word

let problems = 0;
const linked = new Set();
const bad = (P, i, msg) => { problems++; console.log(`${P}${i >= 0 ? ' step ' + (i + 1) : ''}: ${msg}`); };
for (const id of want) {
  const meta = PROJECTS.find(p => p.id === id); if (!meta) { bad(id, -1, 'not in catalogue'); continue; }
  let P;
  try { P = (await imp(`js/projects/${id}.js`)).default; } catch (e) { bad(id, -1, 'LOAD ERROR ' + e.message); continue; }
  const n = P.steps.length, tasks = P.steps.filter(s => s.task), nsql = tasks.filter(s => s.task.k === 'sql' || s.task.k === 'schema').length;
  if (n < 46 || n > 54) bad(id, -1, `${n} steps (want 46–54)`);
  if (tasks.length < 27 || tasks.length > 33) bad(id, -1, `${tasks.length} tasks (want 27–33)`);
  if (nsql < 10 || nsql > 15) bad(id, -1, `${nsql} sql/schema tasks (want 10–15)`);
  if (!P.brief || !P.met) bad(id, -1, 'missing brief or met');
  if (!P.seed) bad(id, -1, 'missing seed');
  if (SQL && P.seed) { try { projectDb(SQL, P.seed).close(); } catch (e) { bad(id, -1, 'seed does not run: ' + e.message); } }
  for (const [nid, d] of Object.entries(P.nodes)) {
    if (nid === 'f') bad(id, -1, 'node named f');
    const [w, h] = SIZE(d);
    if (d.x - w / 2 < -2 || d.x + w / 2 > 1002 || d.y - h / 2 < -2 || d.y + h / 2 > 522) bad(id, -1, `node ${nid} outside the canvas (${d.x},${d.y} ${w}×${h})`);
  }
  const st = { show: Object.keys(P.nodes), n: {}, f: [], m: [] };
  const apply = s => {
    if (s.show) st.show = s.show; if (s.add) st.show = [...new Set([...st.show, ...s.add])]; if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    if (s.o) for (const k in s.o) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] };
    if (s.f) st.f = s.f; if (s.fa) st.f = [...st.f, ...s.fa]; if (s.m) st.m = s.m;
  };
  const verify = (s, i, label) => {
    for (const k of [...(s.show || []), ...(s.add || []), ...(s.hide || []), ...Object.keys(s.o || {})]) if (!P.nodes[k]) bad(id, i, `${label}unknown node ${k}`);
    const shown = new Set(st.show);
    for (const [a, b] of [...(s.f || []), ...(s.fa || [])]) { if (!P.nodes[a] || !P.nodes[b]) bad(id, i, `${label}flow uses unknown node ${a}/${b}`); else if (!shown.has(a) || !shown.has(b)) bad(id, i, `${label}flow ${a}→${b} uses a hidden node`); }
    for (const k of Object.keys(s.o || {})) if (!shown.has(k) && P.nodes[k]) bad(id, i, `${label}changes hidden node ${k}`);
  };
  if (P.steps[0] && !P.steps[0].show) bad(id, 0, 'step 1 needs show (otherwise every node starts visible)');
  P.steps.forEach((s, i) => {
    if (!s.ph || !s.n || !s.h) bad(id, i, 'missing ph/n/h');
    if (!(s.p?.length || s.table)) bad(id, i, 'no text');
    for (const x of [s.h, ...(s.p || [])]) if (/\*[^*\s][^*]*$/.test(x || '') && !/\*\*/.test(x)) bad(id, i, 'odd * in text (use ∗ for multiplicities)');
    for (const c of [].concat(s.code || [])) if (!c.src) bad(id, i, 'code without src');
    apply(s); verify(s, i, '');
    const T = s.task;
    if (!T) { if (s.learn) checkLinks(id, i, s.learn); return; }
    if (!T.q || !T.hint || !T.answer) bad(id, i, 'task needs q, hint and answer');
    if (!T.learn?.length) bad(id, i, 'task has no learning links'); else checkLinks(id, i, T.learn);
    if (T.k === 'mcq') { if (!(T.ans >= 0 && T.ans < T.opts.length)) bad(id, i, 'mcq answer out of range'); if (T.why && T.why.length !== T.opts.length) bad(id, i, 'mcq why[] length differs from opts'); }
    else if (T.k === 'multi') { if (!Array.isArray(T.ans) || T.ans.some(a => a < 0 || a >= T.opts.length)) bad(id, i, 'multi answers bad'); }
    else if (T.k === 'num') { let v; try { v = T.calc ? Function(`return (${T.calc})`)() : T.ans; } catch (e) { bad(id, i, 'calc error ' + e.message); } if (!isFinite(v)) bad(id, i, 'estimate not a number'); }
    else if (T.k === 'order') { if (!(T.items?.length >= 3)) bad(id, i, 'order needs ≥3 items'); }
    else if (T.k === 'sql' || T.k === 'schema') checkSql(id, i, P, T);
    else if (T.k !== 'text') bad(id, i, 'unknown task kind ' + T.k);
    if (T.sol) {
      const snap = JSON.stringify(st);
      apply(T.sol); verify(T.sol, i, 'sol: ');
      Object.assign(st, JSON.parse(snap)); apply(T.sol);   // past tasks keep their solution on the diagram
    }
  });
  console.log(`${id}: ${n} steps, ${tasks.length} tasks (${nsql} sql/schema)`);
}
function checkSql(id, i, P, T) {
  const s = T.sql;
  if (!s || typeof s.starter !== 'string' || !s.solution) return bad(id, i, `${T.k} task needs sql.starter and sql.solution`);
  if (T.k === 'schema' && !(s.tests?.length >= 2)) return bad(id, i, 'schema task needs ≥ 2 tests');
  if (T.k === 'schema' && s.tests.some(t => !['ok', 'fail'].includes(t[1]))) bad(id, i, "schema test expectation must be 'ok' or 'fail'");
  if (T.k === 'schema' && !s.tests.some(t => t[1] === 'fail')) bad(id, i, 'schema task needs at least one statement that must be rejected');
  for (const src of [s.starter, s.solution, s.setup || '']) if (/`|\$\{/.test(src)) bad(id, i, 'backtick or ${ in SQL (breaks template strings / MySQL quoting)');
  if (!SQL) return;
  let r;
  try { r = grade(SQL, P.seed, T, s.solution); } catch (e) { return bad(id, i, 'solution crashed: ' + e.message); }
  if (!r.ok) return bad(id, i, `solution does not pass: ${r.msg}${r.results ? ' ' + JSON.stringify(r.results.filter(x => !x.ok)) : ''}`);
  if (T.k === 'sql' && !r.want) bad(id, i, 'solution returns no rows');
  if (T.k === 'sql' && r.want && r.want.values.length > 1 && !s.ordered && /\bLIMIT\b/i.test(s.solution) && !/ORDER\s+BY/i.test(s.solution)) bad(id, i, 'LIMIT without ORDER BY');
  let st;
  try { st = grade(SQL, P.seed, T, s.starter || '-- empty'); } catch { st = { ok: false }; }
  if (st.ok) bad(id, i, 'starter already passes');
}
function checkLinks(id, i, list) {
  for (const l of list) {
    if (l[0] === 'h') { if (!HUB[l[1]]?.ls[l[2]]) bad(id, i, `hub link ${l[1]}/${l[2]} not found`); }
    else if (l[0] === 'f') { if (!byId[l[1]]) bad(id, i, `Joinery lesson ${l[1]} not found`); else linked.add(l[1]); }
    else if (l[0] === 'x') { if (!/^https:\/\//.test(l[2] || '')) bad(id, i, `external link needs https: ${l[2]}`); }
    else bad(id, i, 'unknown link kind ' + l[0]);
  }
}
const ready = PROJECTS.filter(p => p.ready).map(p => p.id);
if (!args.length && ready.length) {
  const miss = LESSONS.filter(l => !linked.has(l.id)).map(l => l.id);
  if (ready.length === PROJECTS.length) { if (miss.length) { problems++; console.log(`coverage: ${miss.length} lessons not linked by any project: ${miss.join(', ')}`); } else console.log(`coverage: all ${LESSONS.length} lessons linked`); }
  else console.log(`coverage so far (${ready.length}/${PROJECTS.length} projects ready): ${LESSONS.length - miss.length}/${LESSONS.length} lessons linked`);
}
console.log(`${want.length} projects, ${problems} problems`);
process.exit(problems ? 1 : 0);
