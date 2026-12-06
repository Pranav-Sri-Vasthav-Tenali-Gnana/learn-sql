import { MODULES, LESSONS, byId, files } from './course.js';
import { Scene } from './scene.js';
import { renderPlayground } from './playground.js';
import { renderLab } from './lab.js';
import { renderTest } from './test.js';
import { renderProjects, leaveProjects } from './projects.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), side = $('#side');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Code spans are protected first so `*` inside them (cron, globs) is not read as italics.
export const md = s => { const cs = []; return esc(s).replace(/`(.+?)`/g, (_, c) => `\u0000${cs.push(c) - 1}\u0000`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${cs[i]}</code>`); };
const plain = s => String(s ?? '').replace(/\*\*|`|\*/g, '');

/* ---------- progress ---------- */
const KEY = 'joinery:v1';
const store = JSON.parse(localStorage.getItem(KEY) || '{"done":{}}');
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
const isDone = id => !!store.done[id];

/* ---------- content loading ---------- */
const cache = {};
async function loadFile(f) {
  if (!(f in cache)) {
    try { cache[f] = (await import(`./lessons/${f}.js`)).default; } catch (e) { console.warn('content missing', f); cache[f] = {}; }
  }
  return cache[f];
}
async function loadModule(m) {
  const parts = await Promise.all(files(m).map(loadFile));
  return Object.assign({}, ...parts);
}
async function loadLesson(id) {
  const meta = byId[id]; if (!meta) return null;
  const mod = await loadModule(meta.m);
  return mod[id] ? { ...meta, ...mod[id] } : { ...meta, stub: true };
}

/* ---------- theme ---------- */
const theme = localStorage.getItem('joinery:theme') || 'dark';
document.documentElement.dataset.theme = theme;
$('#themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; localStorage.setItem('joinery:theme', t);
};
$('#menuBtn').onclick = () => side.classList.toggle('open');

/* ---------- sidebar ---------- */
let openMods = new Set(JSON.parse(localStorage.getItem('joinery:open') || '["m01"]'));
function renderSide(curId) {
  const cur = byId[curId];
  if (cur) openMods.add(cur.m.id);
  const total = LESSONS.length, done = LESSONS.filter(l => isDone(l.id)).length;
  side.innerHTML = `<div class="side-head">Course <small>${total} lessons</small></div>` +
    MODULES.map((m, i) => {
      const d = m.ls.filter(([id]) => isDone(id)).length;
      const head = m.g !== MODULES[i - 1]?.g ? `<div class="grp">${esc(m.g)}</div>` : '';
      return head + `<div class="mod ${openMods.has(m.id) ? 'open' : ''}" data-m="${m.id}">
        <button class="mod-btn"><span class="car">›</span><span class="dot" style="background:${m.c}"></span>${String(i + 1).padStart(2, '0')}. ${esc(m.t)}<span class="cnt">${d}/${m.ls.length}</span></button>
        <ul>${m.ls.map(([id, t]) => `<li><a href="#/${id}/1" class="${id === curId ? 'on' : ''}"><span class="ck ${isDone(id) ? 'done' : ''}"></span>${esc(t)}</a></li>`).join('')}</ul></div>`;
    }).join('') +
    `<div class="progress-card"><div class="row"><span>PROGRESS</span><span>${done} / ${total}</span></div><div class="bar"><i style="width:${done / total * 100}%"></i></div></div>`;
  side.querySelectorAll('.mod-btn').forEach(b => b.onclick = () => {
    const m = b.parentElement; m.classList.toggle('open');
    m.classList.contains('open') ? openMods.add(m.dataset.m) : openMods.delete(m.dataset.m);
    localStorage.setItem('joinery:open', JSON.stringify([...openMods]));
  });
  side.querySelectorAll('a').forEach(a => a.addEventListener('click', () => side.classList.remove('open')));
}

/* ---------- step state (inherits from previous steps) ---------- */
function stateAt(L, idx) {
  let st = { show: Object.keys(L.nodes || {}), n: {}, f: [], m: [] };
  for (let i = 0; i <= idx; i++) {
    const s = L.steps[i];
    if (s.show) st.show = s.show;
    if (s.add) st.show = [...new Set([...st.show, ...s.add])];
    if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    if (s.o) { st.n = { ...st.n }; for (const k in s.o) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] }; }
    if (s.f) st.f = s.f;
    if (s.m) st.m = s.m;
  }
  return st;
}

/* ---------- lesson view ---------- */
let scene = null, curL = null, curIdx = 0, paused = false;

function lessonShell(L) {
  const crumb = `${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1} of ${L.m.ls.length}`;
  return `<div class="lesson">
    <div class="lesson-main">
      <div class="lhead"><div><div class="crumb">${crumb}</div><h1>${esc(L.t)}</h1><p>${esc(L.sub)}</p></div>
        <div class="badges"><span class="badge">⏱ ${L.min || 10} min</span><span class="badge lv">${esc(L.lv || L.m.lv)}</span><span class="badge st">${L.steps.length} steps</span></div></div>
      <div class="card stage" id="stage">
        <div class="stage-top"><div class="metrics" id="metrics"></div>
          <div class="stage-ctl">${L.code ? '<button class="btn" id="codeBtn">&lt;/&gt; Build it</button>' : ''}<button class="btn" id="replayBtn">↻ Replay</button><button class="btn" id="pauseBtn">❚❚ Pause</button></div></div>
        <div class="svgwrap"><svg id="svg"></svg></div>
        <div class="legend"><span><i style="background:var(--acc)"></i>data flow</span><span><i style="background:var(--warn)"></i>busy</span><span><i style="background:var(--bad)"></i>failure</span><span><i style="background:var(--acc2)"></i>request</span></div>
        ${L.code ? `<div class="codeview"><h4>BUILD IT · ${esc(L.code.title || 'PYTHON')}<button class="btn vizbtn" id="vizBtn" hidden title="Step through this SQL in the Visualizer">👁 Visualize</button></h4><pre>${hl(L.code.src, L.code.title)}</pre></div>` : ''}
      </div>
      <div class="card timeline"><div class="tl-head"><span>IN THIS LESSON</span><span id="tlCount"></span></div><div class="tl" id="tl">
        ${L.steps.map((s, i) => `<button data-i="${i}"><span class="n">${i + 1}</span><span class="t">${esc(s.n)}</span></button>`).join('')}</div></div>
    </div>
    <div class="rcol">
      <div class="card step" id="stepPanel"></div>
      <div class="card learn"><h3>YOU'LL LEARN</h3><ul id="learnList">${(L.learn || []).map(x => `<li><i>✓</i><span>${md(x)}</span></li>`).join('')}</ul></div>
      ${L.quiz?.length ? `<div class="card quiz" id="quiz"><h3>CHECK YOURSELF</h3>${L.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p>${md(q[0])}</p>${q[1].map((o, oi) => `<button data-o="${oi}">${md(o)}</button>`).join('')}<div class="why" hidden>${md(q[3] || '')}</div></div>`).join('')}</div>` : ''}
    </div></div>`;
}

export function hl(src, title = '') {
  const T = String(title).toUpperCase();
  const py = T.includes('PYTHON'), sql = T.includes('SQL'), java = /JAVA|XML|YAML/.test(T);
  const PY = /\b(from|import|def|return|class|async|await|for|in|if|else|with|as|lambda|None|True|False|while|yield|try|except|finally|raise)\b/g;
  const SQLK = /\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|USING|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|VIEW|PRIMARY|KEY|FOREIGN|REFERENCES|NOT|NULL|UNIQUE|CHECK|DEFAULT|AND|OR|IN|IS|AS|DISTINCT|UNION|ALL|INTERSECT|EXCEPT|WITH|RECURSIVE|CASE|WHEN|THEN|ELSE|END|EXISTS|BETWEEN|LIKE|OVER|PARTITION|ROWS|RANGE|BEGIN|COMMIT|ROLLBACK|ALTER|DROP|ADD|CONSTRAINT|EXPLAIN|ANALYZE|ASC|DESC|TRIGGER|PROCEDURE|FUNCTION|RETURNS|RETURN|FOR|EACH|ROW|START|TRANSACTION|ENGINE|AUTO_INCREMENT|GRANT|REVOKE)\b/g;
  const JV = /\b(public|private|protected|class|interface|extends|implements|return|new|import|package|static|final|void|if|else|for|while|try|catch|finally|throws|throw|var|null|true|false|this)\b/g;
  const kw = sql && !py ? SQLK : java ? JV : PY;
  return esc(src).split('\n').map(line => {
    const t = line.trim();
    let ci;
    if (java) ci = t.startsWith('#') || t.startsWith('&lt;!--') ? line.length - line.trimStart().length : line.indexOf('//');
    else if (sql && !py) ci = line.indexOf('--');
    else ci = line.indexOf('#');
    const code = ci >= 0 ? line.slice(0, ci) : line, cm = ci >= 0 ? line.slice(ci) : '';
    const out = code.split(/(&quot;.*?&quot;|'.*?')/).map((pt, i) => i % 2 ? `<span class="str">${pt}</span>` : pt.replace(kw, '<span class="kw">$1</span>')).join('');
    return out + (cm ? `<span class="cm">${cm}</span>` : '');
  }).join('\n');
}

function renderStep(instantPrev = false) {
  const L = curL, i = curIdx, s = L.steps[i];
  const st = stateAt(L, i);
  if (instantPrev && i > 0) scene.render(L.nodes, stateAt(L, i - 1), true);
  requestAnimationFrame(() => scene.render(L.nodes, st));
  // metrics
  const mEl = $('#metrics'), old = mEl.dataset.vals ? JSON.parse(mEl.dataset.vals) : [];
  mEl.innerHTML = (L.met || []).map((lab, k) => {
    let v = st.m[k] ?? '–', cls = '';
    if (String(v)[0] === '!') { cls = 'bad'; v = v.slice(1); } else if (String(v)[0] === '+') { cls = 'good'; v = v.slice(1); }
    const fl = old.length && old[k] !== st.m[k] ? ' flash' : '';
    return `<div class="metric ${cls}${fl}"><small>${esc(lab)}</small><b>${esc(v)}</b></div>`;
  }).join('');
  mEl.dataset.vals = JSON.stringify(st.m);
  // timeline
  $('#tl').querySelectorAll('button').forEach((b, k) => b.className = k < i ? 'past' : k === i ? 'cur' : '');
  $('#tlCount').textContent = `Step ${i + 1} of ${L.steps.length}`;
  // learn checklist
  const items = $('#learnList').children, n = items.length;
  [...items].forEach((li, k) => li.classList.toggle('ok', i >= Math.ceil((k + 1) * (L.steps.length - 1) / n)));
  // panel
  const next = L.steps[i + 1], nextLesson = LESSONS[LESSONS.findIndex(x => x.id === L.id) + 1];
  const callIco = { key: '✦', warn: '!', tip: '✓' }, callName = { key: 'KEY IDEA', warn: 'WATCH OUT', tip: 'GOOD TO KNOW' };
  const ch = (s.d || []).map(x => { const t = x[0], cls = t === '+' ? 'p' : t === '-' ? 'm' : 'c'; return `<li class="${cls}"><i>${t === '-' ? '−' : t}</i><span>${md(x.slice(1).trim())}</span></li>`; }).join('');
  $('#stepPanel').innerHTML = `
    <div class="step-top"><span>STEP ${i + 1} / ${L.steps.length}</span><span class="tag ${s.tag}">${s.tag}</span></div>
    <h2>${md(s.h)}</h2>
    ${(s.p || []).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('')}
    ${s.table ? `<table class="rtable"><tr>${s.table[0].map(h => `<th>${md(h)}</th>`).join('')}</tr>${s.table.slice(1).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}
    ${s.notes ? `<div class="foot">${s.notes.map(md).join('<br>')}</div>` : ''}
    ${s.c ? `<div class="callout ${s.c[0]}"><span class="ci">${callIco[s.c[0]]}</span><div><small>${callName[s.c[0]]}</small>${md(s.c[1])}</div></div>` : ''}
    ${ch ? `<div class="changed"><small>WHAT CHANGED</small><ul>${ch}</ul></div>` : ''}
    <div class="step-nav"><button class="btn" id="backBtn" ${i === 0 ? 'disabled' : ''}>← Back</button>
      <button class="btn primary" id="nextBtn">${next ? `Next: ${esc(next.n)}` : nextLesson ? `Next lesson: ${esc(nextLesson.t)}` : 'Finish course'} <span>→</span></button></div>
    <div class="hint">← → step · R replay · Space pause</div>`;
  $('#backBtn').onclick = () => go(i - 1);
  $('#nextBtn').onclick = () => next ? go(i + 1) : (location.hash = nextLesson ? `#/${nextLesson.id}/1` : '#/');
  if (i === L.steps.length - 1 && !isDone(L.id)) { store.done[L.id] = Date.now(); save(); renderSide(L.id); }
}

function go(i) {
  if (!curL || i < 0 || i >= curL.steps.length) return;
  history.replaceState(null, '', `#/${curL.id}/${i + 1}`);
  curIdx = i; renderStep();
}

function renderStub(L) {
  view.innerHTML = `<div class="page"><div class="crumb">${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1}</div>
    <h1 style="font-size:30px;margin:6px 0">${esc(L.t)}</h1><p class="note">${esc(L.sub)}</p>
    <div class="card" style="padding:18px;margin-top:16px"><b>This lesson's interactive walkthrough is being written.</b><p class="note">Every lesson in the course gets the same step-by-step treatment. Meanwhile, continue with the other lessons in this module.</p>
    <p>${L.m.ls.map(([id, t]) => `<a class="btn" style="margin:3px" href="#/${id}/1">${esc(t)}</a>`).join('')}</p></div></div>`;
}

async function showLesson(id, step) {
  const L = await loadLesson(id);
  if (!L) return showHome();
  renderSide(id);
  if (L.stub || !L.steps) return renderStub(L);
  curL = L; curIdx = Math.min(Math.max(0, step - 1), L.steps.length - 1); paused = false;
  view.innerHTML = lessonShell(L);
  view.scrollTop = 0;
  scene = new Scene($('#svg'));
  scene.render(L.nodes, stateAt(L, Math.max(0, curIdx - 1)), true);
  renderStep();
  $('#tl').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  $('#replayBtn').onclick = replay;
  $('#pauseBtn').onclick = togglePause;
  const cb = $('#codeBtn'); if (cb) cb.onclick = () => { $('#stage').classList.toggle('code'); cb.classList.toggle('on'); };
  const vb = $('#vizBtn');
  if (vb && /SQL/i.test(L.code.title || '') && !/PYTHON|JAVA/i.test(L.code.title || '') && !L.code.noviz) import('./viz.js').then(V => V.canViz(L.code.src).then(ok => { vb.hidden = !ok; vb.onclick = () => V.openInViz(L.code.src); }));
  const quiz = $('#quiz');
  if (quiz) quiz.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const q = b.closest('.q'), ans = L.quiz[+q.dataset.q][2];
    q.querySelectorAll('button').forEach((x, k) => { x.classList.remove('right', 'wrong'); if (k === ans) x.classList.add('right'); });
    if (+b.dataset.o !== ans) b.classList.add('wrong');
    q.querySelector('.why').hidden = false;
  };
}
function replay() { if (curL) renderStep(true); }
function togglePause() {
  if (!scene) return; paused = !paused;
  paused ? scene.svg.pauseAnimations() : scene.svg.unpauseAnimations();
  $('#pauseBtn').innerHTML = paused ? '▶ Play' : '❚❚ Pause';
}

/* ---------- home ---------- */
function showHome() {
  curL = null; renderSide(null);
  const done = LESSONS.filter(l => isDone(l.id)).length;
  const nextL = LESSONS.find(l => !isDone(l.id)) || LESSONS[0];
  view.innerHTML = `<div class="page">
    <div class="hero"><div><div class="crumb">INTERACTIVE COURSE · ${MODULES.length} MODULES · ${LESSONS.length} LESSONS</div>
      <h1>Learn SQL<br><em>one row at a time.</em></h1>
      <p>Every concept, from SELECT and joins to normalization, indexes, transactions and SQL from Python and Java, is a short animated story: a setup, a problem, a fix, the trade-off, and a recap. Watch the rows move, then run the query yourself.</p>
      <div class="cta"><a class="btn primary" href="#/${nextL.id}/1">${done ? 'Continue' : 'Start learning'}: ${esc(nextL.t)} →</a><a class="btn" href="#/viz">Visualizer</a><a class="btn" href="#/projects">Guided projects</a><a class="btn" href="#/test">Test yourself</a><a class="btn" href="#/cheatsheets">Cheatsheets</a></div></div>
      <div class="stats"><div><b>${LESSONS.length}</b><small>lessons</small></div><div><b>${done}</b><small>completed</small></div><div><b>${MODULES.length}</b><small>modules</small></div></div></div>
    ${[...new Set(MODULES.map(m => m.g))].map(g => `<div class="section-title">${esc(g.toUpperCase())}</div>
    <div class="grid">${MODULES.map((m, i) => m.g !== g ? '' : `<div class="card mcard"><div class="hd"><span class="num">MODULE ${String(i + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div>
      <h3>${esc(m.t)}</h3><p>${esc(m.d)}</p><ol>${m.ls.map(([id, t]) => `<li class="${isDone(id) ? 'done' : ''}"><a href="#/${id}/1">${esc(t)}</a></li>`).join('')}</ol></div>`).join('')}</div>`).join('')}</div>`;
}

/* ---------- cheatsheets (built from lesson content) ---------- */
const GUIDES = {
  'guide-playground': ['How to use the Playground', `
    <p>The Playground has two tools: a <b>SQL editor</b> with a real database in your browser, and a <b>Join visualizer</b> that animates joins row by row. Nothing you do there can break anything: it all lives in this tab.</p>
    <h3>SQL editor: the three columns</h3>
    <ol><li><b>Left: examples and schema.</b> Click an example button to load and run a ready-made query. Under SCHEMA you see every table, its row count and columns (PK marks the primary key). Click a table name to run <code>SELECT * FROM table LIMIT 20</code>.</li>
      <li><b>Middle: the editor.</b> Type SQL, then press <b>Run</b> or <code>Ctrl/⌘ + Enter</code>. Several statements separated by <code>;</code> run in order and every result set is shown. The status line shows result sets, time, and rows changed by INSERT/UPDATE/DELETE.</li>
      <li><b>Right: Practice.</b> Twenty guided tasks from basics to window functions. Each has a goal, a numbered <b>Try this</b> list (change this, remove that, watch what happens), and buttons to load, check and reveal.</li></ol>
    <h3>Working through a practice task</h3>
    <ol><li>Read the goal. Predict what the answer should look like (how many rows? which columns?).</li>
      <li>Press <b>Load starter</b>. The starter is deliberately incomplete or wrong in an instructive way.</li>
      <li>Follow the <b>Try this</b> steps one at a time, running after each change. The point is to see cause and effect: “I changed INNER to LEFT and Margaret appeared”.</li>
      <li>Press <b>Check my answer</b>. Your query runs on a fresh copy of the sample data and is compared with the expected result: same number of columns and the same rows (order only matters when the task asks for sorting). Column names do not matter.</li>
      <li>Stuck? <b>Show solution</b>, read it, hide it, and type it yourself.</li>
      <li>Tasks with <b>Mark as explored</b> (constraints, transactions, indexes) have no single answer: follow the steps and watch what happens.</li></ol>
    <h3>MySQL vs the engine you are using</h3>
    <p>Lessons are written in MySQL 8. The Playground runs SQLite (compiled to WebAssembly). Common MySQL syntax is translated automatically, and a line under the editor tells you what changed: <code>AUTO_INCREMENT</code>, <code>ENGINE=InnoDB</code>, <code>UNSIGNED</code>, <code>START TRANSACTION</code>, <code>SHOW TABLES</code>, <code>DESCRIBE t</code>, <code>EXPLAIN</code>, backtick identifiers, and the functions <code>NOW()</code>, <code>CURDATE()</code>, <code>DATE_FORMAT</code>, <code>DATEDIFF</code>, <code>YEAR/MONTH/DAY</code>, <code>GREATEST/LEAST</code>, <code>CONCAT_WS</code>. Not translated: <code>IF()</code> (use <code>CASE WHEN</code>), <code>LEFT()/RIGHT()</code> (use <code>SUBSTR</code>), stored procedures, users and privileges.</p>
    <h3>Transactions and resetting</h3>
    <ul><li><code>START TRANSACTION;</code> … <code>ROLLBACK;</code> undoes your changes; <code>COMMIT;</code> keeps them.</li>
      <li>If you see “cannot start a transaction within a transaction”, one is still open: run <code>ROLLBACK;</code> first.</li>
      <li><b>Reset database</b> throws everything away and reloads the sample data. Your query text is kept.</li></ul>
    <h3>Join visualizer</h3>
    <ol><li>Pick a join type. The Venn diagram shows which rows survive; the MySQL box shows the query.</li>
      <li>Type a guess in <b>Predict the row count</b> and press Check before playing. Predicting first is what makes it stick.</li>
      <li>Press <b>Play</b> (or <b>Step</b> for one comparison at a time). Green = the ON condition is true, red = false, purple = a row kept with NULL padding.</li>
      <li><b>Change the data</b>: delete rows with ✕, add a customer or an order (even one pointing at a customer that does not exist), then replay. Work through the Experiments list on the right.</li></ol>
    <h3>Suggested routine</h3>
    <p>After each lesson, open the Playground, do the practice task linked to that lesson, then change the query in one more way of your own and predict the result before you run it.</p>`],
  'guide-lab': ['How to use the Normalization Lab', `
    <p>The Lab starts from one wide “order spreadsheet”: one row per order line, with order, customer, city, product and tag facts all repeated in it. You decide how to split it and the Lab shows the consequences immediately.</p>
    <h3>The screen</h3>
    <ol><li><b>Left: decisions.</b> Six dropdowns, one per design decision (1NF tags, 2NF order header, products, customers, city → country, price at time of order). Under them are the <b>functional dependencies</b> in the data: <code>A → B</code> means “knowing A tells you B”. Every split should follow one of these arrows.</li>
      <li><b>Middle: the result.</b> Score tiles (normal form reached, number of tables, cells stored, rows you must touch to change Ada’s email or rename the desk), the list of remaining anomalies with the lesson that explains each, the actual tables with 🔑 key columns, the MySQL <code>CREATE TABLE</code> statements, and the join query that rebuilds the original spreadsheet.</li>
      <li><b>Right: Missions.</b> Goals that tick themselves when your current design meets them.</li></ol>
    <h3>A good first session</h3>
    <ol><li>Press <b>Start from the spreadsheet</b>. Note the red findings and that changing Ada’s email touches 3 rows.</li>
      <li>Split tags into one row per tag (1NF). Read how the finding list changes.</li>
      <li>Move the order header out (2NF): order_date and customer_id depend only on order_id, which is just part of the key.</li>
      <li>Move products, then customers, then cities out (3NF/BCNF). Watch “rows to update” fall to 1 and the cells stored fall.</li>
      <li>Try dropping paid_price and read why that is a mistake, then keep it.</li>
      <li>Read the rebuild query: joining the tables gives back the original rows. That is what a <b>lossless decomposition</b> means.</li></ol>
    <h3>How to read the tiles</h3>
    <ul><li><b>Normal form</b>: the highest form every table satisfies. One bad table caps the whole design.</li>
      <li><b>Cells stored</b>: a rough measure of redundancy. Lower is better until you start losing facts.</li>
      <li><b>Rows to update</b>: more than 1 means an <b>update anomaly</b> is possible: change one copy, forget another, and the database now contradicts itself.</li></ul>
    <p>Then compare with the lessons on 1NF, 2NF, 3NF, BCNF and denormalization in module 07. <b>Show a normalized design</b> jumps straight to the answer if you want to compare.</p>`],
};

async function showCheats(mid) {
  curL = null; renderSide(null);
  const g = GUIDES[mid];
  const m = g ? null : MODULES.find(x => x.id === mid) || MODULES[0];
  const content = g ? {} : await loadModule(m);
  const chips = `<div class="chips">${MODULES.map(x => `<a href="#/cheatsheets/${x.id}" class="${m && x.id === m.id ? 'on' : ''}">${esc(x.t)}</a>`).join('')}<span class="sep"></span>${Object.entries(GUIDES).map(([k, [t]]) => `<a href="#/cheatsheets/${k}" class="guide ${k === mid ? 'on' : ''}">${esc(t)}</a>`).join('')}</div>`;
  if (g) {
    view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, plus how-to guides for the interactive tools.</p>${chips}
      <div class="card cheat guide-card"><h2>${esc(g[0])}</h2>${g[1]}</div></div>`;
    return;
  }
  view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, built from the key ideas in each lesson, plus how-to guides for the Playground and the Normalization Lab. Use your browser's print option to save as PDF.</p>
    ${chips}
    <div class="card cheat"><h2>${esc(m.t)}</h2><div class="sub">${esc(m.d)}</div><div class="cheat-grid">
    ${m.ls.map(([id, t, sub]) => {
      const L = content[id];
      const pts = L ? (L.cheat || L.steps.filter(s => s.c).map(s => s.c[1])) : [];
      return `<div class="cheat-item"><h4><a href="#/${id}/1">${esc(t)}</a></h4><p>${esc(sub)}</p><ul>${pts.map(p => `<li>${md(p)}</li>`).join('')}</ul></div>`;
    }).join('')}</div></div></div>`;
}

/* ---------- search ---------- */
const pop = $('#searchPop'), input = $('#searchInput'), results = $('#searchResults');
let sel = 0;
function openSearch() { pop.hidden = false; input.value = ''; doSearch(); input.focus(); }
function closeSearch() { pop.hidden = true; }
function doSearch() {
  const q = input.value.trim().toLowerCase();
  const hits = LESSONS.filter(l => !q || (l.t + ' ' + l.sub + ' ' + l.m.t).toLowerCase().includes(q)).slice(0, 30);
  sel = 0;
  results.innerHTML = hits.map((l, i) => `<a href="#/${l.id}/1" class="${i ? '' : 'sel'}">${esc(l.t)}<small>${esc(l.m.t)} · ${esc(l.sub)}</small></a>`).join('') || '<div style="padding:14px" class="note">No matches</div>';
}
$('#searchBtn').onclick = openSearch;
pop.onclick = e => { if (e.target === pop || e.target.closest('a')) closeSearch(); };
input.oninput = doSearch;
input.onkeydown = e => {
  const as = results.querySelectorAll('a');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('sel', i === sel)); as[sel]?.scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && as[sel]) { location.hash = as[sel].getAttribute('href'); closeSearch(); }
  if (e.key === 'Escape') closeSearch();
};

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (!pop.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (!curL) return;
  if (e.key === 'ArrowRight') go(curIdx + 1);
  else if (e.key === 'ArrowLeft') go(curIdx - 1);
  else if (e.key.toLowerCase() === 'r') replay();
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
});

/* ---------- router ---------- */
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const tab = ['playground', 'viz', 'lab', 'cheatsheets', 'projects', 'test'].includes(parts[0]) ? parts[0] : 'learn';
  if (tab !== 'projects') leaveProjects();
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  side.classList.remove('open');
  if (parts[0] === 'playground') { curL = null; renderSide(null); renderPlayground(view, parts[1]); }
  else if (parts[0] === 'lab') { curL = null; renderSide(null); renderLab(view); }
  else if (parts[0] === 'cheatsheets') showCheats(parts[1]);
  else if (parts[0] === 'projects') { curL = null; renderProjects(view, parts, { md, hl }); }
  else if (parts[0] === 'viz') { curL = null; renderSide(null); import('./viz.js').then(m => m.renderViz(view, { hl })); }
  else if (parts[0] === 'test') { curL = null; renderTest(view, parts[1], { md, renderSide, hl }).then(() => { view.scrollTop = 0; }); }
  else if (parts[0] && byId[parts[0]]) {
    if (curL && curL.id === parts[0]) { const i = (+parts[1] || 1) - 1; if (i !== curIdx) { curIdx = Math.min(i, curL.steps.length - 1); renderStep(); } }
    else showLesson(parts[0], +parts[1] || 1);
  } else showHome();
}
window.addEventListener('hashchange', route);
route();
