// "Test yourself": per-lesson question banks (js/tests/mXX.js) with four kinds of questions.
//   ['m', question, options, answerIndex, explanation]                         multiple choice
//   ['o', sql, options, answerIndex, explanation]                              predict the result (runs on the sample shop DB;
//                                                                              options use the flat format: values ", ", rows " | ")
//   ['t', question, modelAnswer]                                               theory: reveal + self-grade
//   ['c', title, goal, starterSql, setupSql, solutionSql, ordered]             write a query, graded against the solution's result
// Every 'o' answer and every 'c' solution is verified on the real engine by tools/checktests.mjs.
import { MODULES, byId, files } from './course.js';
import { SEED, loadSqlJs, runFresh, sameResult } from './sqlcore.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'joinery:test';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ } };
const KIND = { m: 'Multiple choice', o: 'Predict the result', t: 'Theory', c: 'Write the query' };
const cache = {};

async function bank(m) {
  const all = {};
  for (const f of files(m)) {
    if (!(f in cache)) { try { cache[f] = (await import(`./tests/${f}.js`)).default; } catch { cache[f] = {}; } }
    Object.assign(all, cache[f]);
  }
  return all;
}

function scoreOf(id, qs, st = load()) {
  const s = st[id] || {}, answered = Object.keys(s).length, right = Object.values(s).filter(v => v === 1).length;
  return { total: qs.length, answered, right };
}

const table = r => !r ? '<p class="note" style="margin:6px 0">(no rows)</p>'
  : `<div class="tq-res"><table class="rtable"><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.values.map(row => `<tr>${row.map(v => `<td>${v === null ? '<i style="opacity:.55">NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;

// Schema reference for the sample database, built from the seed so it never drifts.
const schemaHtml = () => [...SEED.matchAll(/CREATE TABLE (\w+)\s*\(([\s\S]*?)\);/g)].map(([, t, body]) => {
  const cols = body.split(/,(?![^()]*\))/).map(s => s.trim()).filter(s => !/^PRIMARY KEY/i.test(s)).map(s => s.split(/\s+/)[0]);
  return `<div><b>${t}</b> <span class="note">(${cols.join(', ')})</span></div>`;
}).join('');

// Stable per-question shuffle of options (banks list the answer in varying positions; this removes any positional pattern).
function order(n, seedText) {
  let h = 2166136261; for (const ch of seedText) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const idx = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}

let SQL = null;
const engine = () => SQL ? Promise.resolve(SQL) : loadSqlJs().then(S => (SQL = S));

export async function renderTest(view, id, { md, renderSide, hl }) {
  renderSide(null);
  if (!id || !byId[id]) return overview(view);
  const L = byId[id], qs = (await bank(L.m))[id] || [];
  const st = load(); st[id] ||= {};
  let filter = sessionStorage.getItem('joinery:tfilter') || 'all';
  const counts = { m: 0, o: 0, t: 0, c: 0 }; qs.forEach(q => counts[q[0]]++);
  const idx = L.m.ls.findIndex(([x]) => x === id), prev = L.m.ls[idx - 1], next = L.m.ls[idx + 1];
  const sqlhl = s => hl(s, 'SQL');

  const card = (q, i) => {
    const k = q[0], done = st[id][i], badge = `<span class="tq-kind k-${k}">${KIND[k]}</span>`;
    const state = done === 1 ? 'ok' : done === 0 ? 'miss' : '';
    if (k === 'm' || k === 'o') {
      const body = k === 'm' ? `<p class="tq-q">${md(q[1])}</p>`
        : `<p class="tq-q">What does this return on the sample database? <span class="note">(values separated by commas, rows by <code>|</code>)</span></p><pre class="tq-code">${sqlhl(q[1])}</pre>`;
      return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div>${body}
        <div class="tq-opts">${order(q[2].length, id + ':' + i).map(j => { const o = q[2][j]; return `<button data-o="${j}" class="${done !== undefined && j === q[3] ? 'right' : ''}">${k === 'o' ? `<code>${esc(o)}</code>` : md(o)}</button>`; }).join('')}</div>
        <div class="tq-why" ${done === undefined ? 'hidden' : ''}>${md(q[4] || '')}${k === 'o' ? ' <button class="btn tq-mini" data-act="show">Run it and show the table</button><div class="tq-run"></div>' : ''}</div></div>`;
    }
    if (k === 't') return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div><p class="tq-q">${md(q[1])}</p>
        <button class="btn" data-act="reveal">${done === undefined ? 'Think it through, then show the model answer' : 'Model answer'}</button>
        <div class="tq-ans" ${done === undefined ? 'hidden' : ''}>${q[2].split('\n').map(p => `<p>${md(p)}</p>`).join('')}
          <div class="tq-self">How did you do? <button class="btn" data-g="1">✓ I had it</button><button class="btn" data-g="0">✗ Missed parts</button></div></div></div>`;
    return `<div class="card tq tq-c ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}<span class="tq-title">${esc(q[1])}</span></div><p class="tq-q">${md(q[2])}</p>
        ${q[4] ? `<details class="tq-setup"><summary>Extra tables for this task (created for you before your query runs)</summary><pre class="tq-code">${sqlhl(q[4])}</pre></details>` : ''}
        <textarea class="tq-ed" spellcheck="false">${esc(q[3])}</textarea>
        <div class="tq-acts"><button class="btn primary" data-act="run">▶ Run and check</button><button class="btn" data-act="reset">Reset query</button><button class="btn" data-act="sol">Show solution</button><span class="note tq-stat"></span></div>
        <div class="tq-out" hidden></div><pre class="tq-code tq-sol" hidden>${sqlhl(q[5])}</pre></div>`;
  };

  const draw = () => {
    const sc = scoreOf(id, qs, st);
    view.innerHTML = `<div class="page wide test-page">
      <div class="crumb"><a href="#/test">Test yourself</a> / ${esc(L.m.t)}</div>
      <div class="tq-head"><div><h1 style="font-size:28px;margin:4px 0">${esc(L.t)}</h1><p class="note">${qs.length} questions: ${counts.m} multiple choice, ${counts.o} predict-the-result, ${counts.t} theory, ${counts.c} write-the-query. <a href="#/${id}/1" style="color:var(--acc)">Open the lesson</a></p></div>
        <div class="tq-score"><b>${sc.right}</b><small>correct of ${sc.answered} answered · ${qs.length} total</small><div class="bar"><i style="width:${qs.length ? sc.answered / qs.length * 100 : 0}%"></i></div></div></div>
      <details class="card tq-schema"><summary>Sample database used by the queries (MySQL syntax; runs on SQLite in your browser)</summary>${schemaHtml()}<p class="note" style="margin:8px 0 0">Explore the data in the <a href="#/playground" style="color:var(--acc)">Playground</a>. Numbers are shown without trailing zeros (479.00 is shown as 479).</p></details>
      <div class="chips tq-filter">${[['all', 'All'], ['m', 'Multiple choice'], ['o', 'Predict the result'], ['t', 'Theory'], ['c', 'Write the query'], ['miss', 'To review']].map(([f, t]) => `<a data-f="${f}" class="${f === filter ? 'on' : ''}">${t}</a>`).join('')}<span class="sep"></span><a data-f="reset">Reset answers</a></div>
      <div class="tq-list">${qs.map((q, i) => (filter === 'all' || q[0] === filter || (filter === 'miss' && st[id][i] === 0)) ? card(q, i) : '').join('') || '<p class="note">Nothing here yet.</p>'}</div>
      <div class="step-nav" style="margin-top:18px">${prev ? `<a class="btn" href="#/test/${prev[0]}">← ${esc(prev[1])}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/test/${next[0]}">${esc(next[1])} →</a>` : `<a class="btn" href="#/test">All topics</a>`}</div></div>`;
  };
  const mark = (i, v) => { st[id][i] = v; save(st); };

  view.onclick = async e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      if (f.dataset.f === 'reset') { if (confirm('Clear your answers for this lesson?')) { st[id] = {}; save(st); draw(); } return; }
      filter = f.dataset.f; sessionStorage.setItem('joinery:tfilter', filter); draw(); return;
    }
    const c = e.target.closest('.tq'); if (!c) return;
    const i = +c.dataset.i, q = qs[i];
    const opt = e.target.closest('[data-o]');
    if (opt && (q[0] === 'm' || q[0] === 'o')) {
      const j = +opt.dataset.o, ok = j === q[3];
      if (st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.querySelectorAll('[data-o]').forEach(b => { const k = +b.dataset.o; b.classList.toggle('right', k === q[3]); b.classList.toggle('wrong', k === j && !ok); });
      c.querySelector('.tq-why').hidden = false;
      c.classList.toggle('ok', st[id][i] === 1); c.classList.toggle('miss', st[id][i] === 0);
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act, g = e.target.closest('[data-g]');
    if (act === 'reveal') { c.querySelector('.tq-ans').hidden = false; return; }
    if (g) { mark(i, +g.dataset.g); c.classList.toggle('ok', +g.dataset.g === 1); c.classList.toggle('miss', +g.dataset.g === 0); return; }
    if (act === 'sol') { const s = c.querySelector('.tq-sol'); s.hidden = !s.hidden; return; }
    if (act === 'reset') { c.querySelector('.tq-ed').value = q[3]; return; }
    if (act === 'show') {
      const box = c.querySelector('.tq-run'); box.innerHTML = '<p class="note">Loading the SQL engine…</p>';
      try { const S = await engine(); box.innerHTML = table(runFresh(S, q[1])); }
      catch (err) { box.innerHTML = `<p class="note" style="color:var(--bad)">${esc(err.message)}</p>`; }
      return;
    }
    if (act === 'run') {
      const out = c.querySelector('.tq-out'), stat = c.querySelector('.tq-stat');
      stat.textContent = 'Running…'; out.hidden = false; out.innerHTML = '';
      let ok = false;
      try {
        const S = await engine();
        const mine = runFresh(S, c.querySelector('.tq-ed').value, q[4]), want = runFresh(S, q[5], q[4]);
        const [good, msg] = sameResult(mine, want, !!q[6]);
        ok = good;
        out.innerHTML = `<p class="${good ? 'tq-pass' : 'tq-fail'}">${good ? '✓ ' : '✗ '}${esc(msg)}</p>${table(mine)}`;
      } catch (err) { out.innerHTML = `<p class="tq-fail">✗ ${esc(err.message)}</p>`; }
      stat.textContent = ok ? 'passed' : 'not yet';
      if (ok || st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.classList.toggle('ok', ok); c.classList.toggle('miss', !ok);
    }
  };
  engine().catch(() => {});
  draw();
}

async function overview(view) {
  const st = load();
  const banks = await Promise.all(MODULES.map(bank));
  let total = 0, answered = 0, right = 0;
  const rows = MODULES.map((m, mi) => {
    const lis = m.ls.map(([id, t]) => {
      const qs = banks[mi][id] || [], sc = scoreOf(id, qs, st);
      total += sc.total; answered += sc.answered; right += sc.right;
      const pct = sc.answered ? Math.round(sc.right / sc.answered * 100) : null;
      return `<a class="tq-row" href="#/test/${id}"><span>${esc(t)}</span><small>${sc.total} questions</small><small>${sc.answered ? `${sc.answered} done · ${pct}%` : 'not started'}</small><span class="bar"><i style="width:${sc.total ? sc.answered / sc.total * 100 : 0}%"></i></span></a>`;
    }).join('');
    return `<div class="card tq-mod"><div class="hd"><span class="num">MODULE ${String(mi + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div><h3>${esc(m.t)}</h3>${lis}</div>`;
  }).join('');
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Test yourself</h1>
    <p class="note">${total} questions across every lesson: multiple choice, predict-the-result (every query is real and its answer was checked on the SQL engine), open theory questions with model answers, and write-the-query tasks graded against the expected result right here in the browser. Your answers are saved on this device.</p>
    <div class="tq-sum"><div><b>${total}</b><small>questions</small></div><div><b>${answered}</b><small>answered</small></div><div><b>${answered ? Math.round(right / answered * 100) : 0}%</b><small>accuracy</small></div></div>
    <div class="tq-grid">${rows}</div></div>`;
}
