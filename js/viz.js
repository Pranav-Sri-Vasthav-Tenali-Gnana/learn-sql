// SQL Visualizer: the database’s point of view. Step through a statement clause by clause (or a script statement
// by statement) and watch table rows get scanned, matched, filtered, grouped, ranked, sorted, inserted, changed and
// deleted. Same UX as Dunder’s Python visualizer: presets, an editable code column with the current clause
// highlighted, step controls, ⛶ Maximize (code left, diagram right, draggable divider), Ctrl+Enter, Esc, ← / →.
import { loadSqlJs, freshDb, translate } from './sqlcore.js';
import { vizScript, NotViz } from './sqlviz.js';
import { PRESETS } from './vizpresets.js';
import { vizDb } from './projgrade.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = v => v === null || v === undefined ? '<i class="vnull">NULL</i>' : typeof v === 'number' ? esc(String(Math.round(v * 100) / 100)) : esc(v);
const CLAUSE_RE = { WITH: /\bWITH\b/i, FROM: /\bFROM\b/i, JOIN: /\bJOIN\b/i, WHERE: /\bWHERE\b|\bEXISTS\b/i, GROUP: /\bGROUP\s+BY\b/i, HAVING: /\bHAVING\b/i, WINDOW: /\bOVER\b/i, SELECT: /\bSELECT\b/i, DISTINCT: /\bDISTINCT\b/i, ORDER: /\bORDER\s+BY\b/i, LIMIT: /\bLIMIT\b/i, UNION: /\bUNION\b/i, INTERSECT: /\bINTERSECT\b/i, EXCEPT: /\bEXCEPT\b/i, UPDATE: /\bUPDATE\b|\bSET\b/i, DELETE: /\bDELETE\b/i, INSERT: /\bINSERT\b/i };

/* Is this SQL in the visualizable subset? (used for the 👁 buttons on lessons and the Playground) */
export async function canViz(sql, seed) {
  try { const SQL = await loadSqlJs(); const db = vizDb(SQL, sql, seed, freshDb); try { vizScript(db, sql); return true; } finally { db.close(); } } catch { return false; }
}
export function openInViz(sql, seed = '') { sessionStorage.setItem('joinery:viz', sql); sessionStorage.setItem('joinery:vizseed', seed); location.hash = '#/viz'; }

export function renderViz(view, ctx = {}) {
  const hl = ctx.hl || esc;
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Visualizer</h1>
    <p class="note">Tip: press <b>⛶ Maximize</b> for a full-screen view (editable SQL on the left, the database on the right; drag the divider to resize). <b>Ctrl+Enter</b> re-visualizes, <b>Esc</b> exits, <b>← →</b> step.</p>
    <p class="note">See a statement from the database’s point of view, one logical clause at a time: FROM and each JOIN row by row, WHERE, GROUP BY buckets, HAVING, window frames, SELECT, DISTINCT, ORDER BY, LIMIT; and writes as rows entering, changing and leaving tables. Every step is computed by the real engine (SQLite in your browser, with MySQL syntax translated), and the last step is checked against the query’s actual result. Runs on the sample shop database; up to 400 steps.</p>
    <div class="vz" id="vz"><div class="card ctl">
      <div class="vzbar"><label>SQL</label><button class="btn" id="vmax" title="Full-screen: SQL left, diagram right (Esc to exit)">⛶ Maximize</button></div>
      <div class="vpre"><label>EXAMPLES</label><div id="pre" style="display:flex;flex-wrap:wrap;gap:6px">${PRESETS.map((p, i) => `<button class="btn" data-i="${i}">${esc(p.t)}</button>`).join('')}</div></div>
      <div id="vopts"></div>
      <div class="ved" id="ved"><div class="ved-gut"><div id="vgut"></div></div><div class="ved-main"><div class="ved-hl"><div id="vhl"></div></div><pre class="ved-sx" id="vsx" aria-hidden="true"></pre><textarea id="vcode" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" data-gramm="false" aria-label="SQL to visualize (editable)"></textarea></div></div>
      <button class="btn primary" id="go" title="Ctrl+Enter">👁 Visualize</button>
      <div id="vstatus" class="note"></div>
      <div class="vctl"><button class="btn" id="first">⏮</button><button class="btn" id="prev">← Back</button><input type="range" id="slider" min="0" value="0" aria-label="step"><button class="btn primary" id="next">Next →</button><button class="btn" id="last">⏭</button><button class="btn" id="play" title="Play">▶</button></div>
      <div class="note" id="stepinfo"></div>
      <div class="vlegend"><span class="st-scan">scanned</span><span class="st-match">matched</span><span class="st-keep">kept</span><span class="st-drop">removed</span><span class="st-unknown">UNKNOWN</span><span class="st-new">new</span><span class="st-chg">changed</span><span class="st-unc">uncommitted</span></div>
      </div><div class="vsplit" id="vsplit" title="Drag to resize"></div>
    <div class="card vstage" id="stage"><div id="vhead"></div><div id="vbody"></div><svg id="vlinks"></svg></div></div></div>`;
  const $ = s => view.querySelector(s);
  const code = $('#vcode');
  let preset = null;
  const fromLesson = sessionStorage.getItem('joinery:viz');
  let seed = sessionStorage.getItem('joinery:vizseed') || '';
  const lastIdx = +(sessionStorage.getItem('joinery:vizp') || 0);
  if (fromLesson) { code.value = fromLesson; sessionStorage.removeItem('joinery:viz'); }
  else { preset = PRESETS[lastIdx] || PRESETS[0]; code.value = preset.sql || ''; }
  let FR = [], i = 0, mark = null, timer = null, modeR = null;

  /* editor: transparent textarea over line backgrounds + gutter + highlighted copy */
  const gut = $('#vgut'), hlL = $('#vhl'), sx = $('#vsx');
  const sync = () => { gut.style.transform = hlL.style.transform = `translateY(${-code.scrollTop}px)`; sx.style.transform = `translate(${-code.scrollLeft}px, ${-code.scrollTop}px)`; };
  const paint = () => {
    const n = code.value.split('\n').length; let g = '', h = '';
    for (let k = 1; k <= n; k++) { const c = !mark ? '' : k === mark.cur ? 'cur' : mark.from <= k && k <= mark.to ? 'prev' : ''; g += `<div class="${c}">${k}</div>`; h += `<div class="${c}"></div>`; }
    gut.innerHTML = g; hlL.innerHTML = h; sx.innerHTML = hl(code.value, 'SQL') + '\n'; sync();
  };
  code.addEventListener('scroll', sync);
  code.addEventListener('input', () => { if (mark) { mark = null; $('#vstatus').innerHTML = '<span style="color:var(--warn)">SQL edited. Press 👁 Visualize (Ctrl+Enter) to run it again.</span>'; } paint(); });
  const lineOf = pos => code.value.slice(0, pos).split('\n').length;

  /* ---------- drawing ---------- */
  const rowHTML = (r, ncols) => {
    const cells = (r.v || []).map((v, c) => r.st === 'chg' && r.cols?.includes(c) ? `<td class="vchg"><s>${fmt(r.old?.[c])}</s> → ${fmt(v)}</td>` : `<td>${fmt(v)}</td>`).join('');
    return `<tr data-k="${esc(r.k)}" class="st-${r.st || 'none'}"${r.grp !== undefined && r.grp !== null ? ` style="--g:${r.grp}"` : ''}${r.from ? ` data-from="${esc([].concat(r.from).filter(Boolean)[0] || '')}"` : ''}>${cells}${ncols > (r.v || []).length ? '<td></td>'.repeat(ncols - (r.v || []).length) : ''}${r.note ? `<td class="vnote">${esc(r.note)}</td>` : ''}</tr>`;
  };
  const tableCard = t => `<div class="vtbl ${t.schema === 'temp' ? 'vtemp' : ''}" data-t="${esc(t.id)}"><div class="vt">${esc(t.name)}${t.alias && t.alias !== t.name ? ` <small>AS ${esc(t.alias)}</small>` : ''}${t.tag ? ` <span class="vtag">${esc(t.tag)}</span>` : ''}<small class="vcount">${t.count ?? t.rows.length} rows</small></div>
    <table><tr>${t.cols.map(c => `<th>${c.pk ? '🔑 ' : ''}${esc(c.n)}${c.fk ? ` <small title="references ${esc(c.fk)}">→${esc(c.fk.split('.')[0])}</small>` : ''}</th>`).join('')}</tr>${t.rows.map(r => rowHTML(r, t.cols.length)).join('')}</table>${t.more ? '<div class="vmore">… more rows not drawn</div>' : ''}</div>`;
  const resCard = (r, extraCls = '') => {
    if (!r) return '';
    const head = `<tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>`;
    let body;
    if (r.groups) body = r.groups.map(g => `<tr class="vgrp" style="--g:${g.color}"><td colspan="${r.cols.length}">▸ ${esc(g.label)} · ${g.rows.length} row${g.rows.length === 1 ? '' : 's'}</td></tr>` + r.rows.filter(x => g.rows.includes(x.k)).map(x => rowHTML(x, r.cols.length)).join('')).join('');
    else body = r.rows.map(x => rowHTML(x, r.cols.length)).join('');
    return `<div class="vtbl vres ${extraCls}"><div class="vt">${esc(r.title)}</div><table>${head}${body}</table>${r.rows.length ? '' : '<div class="vmore">(no rows)</div>'}</div>`;
  };
  const progress = f => {
    const p = preset?.progress; if (!p || !f.tables) return '';
    const a = f.tables.find(t => t.id === p[0]), b = f.tables.find(t => t.id === p[1]); if (!a || !b) return '';
    const n = a.count ?? a.rows.length, m = b.count ?? b.rows.length;
    return `<div class="vprog"><span>Copied ${m} / ${n} rows</span><div class="bar"><i style="width:${n ? Math.min(100, m / n * 100) : 0}%"></i></div><small>source ${esc(p[0])}: ${n} · target ${esc(p[1])}: ${m}</small></div>`;
  };
  const body = f => {
    if (f.html) return f.html;   // scripted modes render themselves
    const tabs = f.tables || [];
    const twoDb = tabs.some(t => t.schema && t.schema !== 'main' && t.schema !== 'temp');
    const group = twoDb ? `<div class="vdbs"><div class="vdb"><div class="vdb-t">SOURCE DATABASE (main)</div>${tabs.filter(t => t.schema === 'main' || t.schema === 'temp').map(tableCard).join('')}</div><div class="vdb"><div class="vdb-t">TARGET DATABASE (target)</div>${tabs.filter(t => t.schema !== 'main' && t.schema !== 'temp').map(tableCard).join('')}</div></div>` : `<div class="vtables">${tabs.map(tableCard).join('')}</div>`;
    const sets = f.sets ? `<div class="vtables">${f.sets.filter(Boolean).map(s => resCard({ title: s.title, cols: s.cols, rows: s.rows.map((v, n) => ({ k: s.title + n, v })) }, 'vset')).join('')}</div>` : '';
    return progress(f) + group + sets + (f.res ? `<div class="vresw">${resCard(f.res)}</div>` : '');
  };
  const rects = () => { const m = new Map(); $('#stage').querySelectorAll('[data-k]').forEach(el => m.set(el.dataset.k, el.getBoundingClientRect())); return m; };
  const flip = before => {
    $('#stage').querySelectorAll('[data-k]').forEach(el => {
      const a = before.get(el.dataset.k) || (el.dataset.from && before.get(el.dataset.from)); if (!a) return;
      const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.style.transition = 'none'; el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => { el.style.transition = 'transform .45s ease, background-color .3s, opacity .3s'; el.style.transform = ''; });
    });
  };
  const lines = f => {
    const st = $('#stage'), svg = $('#vlinks'), box = st.getBoundingClientRect();
    svg.setAttribute('width', st.scrollWidth); svg.setAttribute('height', st.scrollHeight);
    let paths = '<defs><marker id="vah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--acc2)"/></marker></defs>';
    const pt = (el, side) => { const r = el.getBoundingClientRect(); return [(side === 'r' ? r.right : r.left) - box.left + st.scrollLeft, r.top + r.height / 2 - box.top + st.scrollTop]; };
    const q = k => st.querySelector(`[data-k="${CSS.escape(k)}"]`);
    for (const L of f.links || []) {
      const to = q(L[L.length - 1]); if (!to) continue;
      for (const k of L.slice(0, -1)) { const fr = q(k); if (!fr) continue; const a = fr.getBoundingClientRect(), b = to.getBoundingClientRect(); const [x1, y1] = pt(fr, a.left < b.left ? 'r' : 'l'), [x2, y2] = pt(to, a.left < b.left ? 'l' : 'r'); const dx = Math.max(30, Math.abs(x2 - x1) / 2) * (x2 >= x1 ? 1 : -1); paths += `<path d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}" class="vlink"/>`; }
    }
    for (const [a, b] of f.arrows || []) { const A = q(a), B = q(b); if (!A || !B) continue; const [x1, y1] = pt(A, 'r'), [x2, y2] = pt(B, 'r'); paths += `<path d="M${x1},${y1} C${x1 + 46},${y1} ${x2 + 46},${y2} ${x2 + 2},${y2}" class="varrow" marker-end="url(#vah)"/>`; }
    svg.innerHTML = paths;
  };
  const draw = (animate = true) => {
    if (!FR.length) return;
    const f = FR[i], before = animate ? rects() : new Map();
    const s = f.stmt;
    if (s) {
      const from = lineOf(s.start), to = lineOf(s.start + s.src.length);
      const re = CLAUSE_RE[(f.clause || '').split(' ')[0]];
      const off = re ? s.src.search(re) : -1;
      mark = { from, to, cur: off >= 0 ? lineOf(s.start + off) : from };
    } else mark = f.line ? { from: f.line, to: f.line, cur: f.line } : null;
    paint();
    if (mark) { const lh = 20, top = (mark.cur - 1) * lh; if (top < code.scrollTop + lh || top > code.scrollTop + code.clientHeight - 2 * lh) code.scrollTop = Math.max(0, top - code.clientHeight / 3); sync(); }
    $('#slider').value = i;
    const stmts = FR.stmtCount;
    $('#stepinfo').innerHTML = `Step ${i + 1} of ${FR.length}${stmts > 1 && s ? ` · statement ${s.n + 1} of ${stmts}` : ''}`;
    $('#vhead').innerHTML = `<div class="vexp ${f.clause === 'ERROR' ? 'bad' : ''}"><span class="vclause">${esc(f.clause === 'END' ? 'RESULT' : f.clause || '')}</span><b>${esc(f.title)}</b><p>${esc(f.expl)}</p>${f.metric ? `<small>${f.metric.map(esc).join(' · ')}</small>` : ''}</div>`;
    $('#vbody').innerHTML = body(f);
    if (animate) flip(before);
    requestAnimationFrame(() => lines(f)); setTimeout(() => lines(f), 480);
    if (f.error) { const t = $('#stage').querySelector('.st-err'); t?.closest('.vtbl')?.classList.add('vshake'); }
  };

  /* ---------- running ---------- */
  const stop = () => { clearInterval(timer); timer = null; $('#play').textContent = '▶'; };
  const go = async () => {
    stop(); mark = null; paint();
    $('#go').disabled = true; $('#vstatus').textContent = 'Loading the SQL engine…';
    let SQL; try { SQL = await loadSqlJs(); } catch (e) { $('#go').disabled = false; $('#vstatus').textContent = e.message; return; }
    $('#go').disabled = false;
    try {
      if (preset?.mode) {
        const M = await import('./vizmodes.js');
        modeR = M; FR = M.build(preset, SQL, { level: $('#vlevel')?.value, anomaly: $('#vanom')?.value || preset.anomaly });
        FR.stmtCount = 0;
        $('#vstatus').innerHTML = `${FR.length} steps · ${esc(FR.note || '')}`;
      } else {
        const db = preset?.setup ? freshDb(SQL) : vizDb(SQL, code.value, seed, freshDb);
        try {
          if (preset?.setup) db.run(translate(preset.setup)[0]);
          const r = vizScript(db, code.value, { focus: preset?.focus });
          r.stmts.forEach((s, n) => s.n = n);
          FR = r.frames; FR.stmtCount = r.stmts.length;
        } finally { db.close(); }
        $('#vstatus').innerHTML = `${FR.length} steps recorded${seed ? ' on the project’s database' : ''}. Every step was computed by the database; the final result matches its real answer.`;
      }
      i = 0; $('#slider').max = Math.max(0, FR.length - 1); draw(false);
    } catch (e) {
      FR = []; $('#vbody').innerHTML = ''; $('#vhead').innerHTML = ''; $('#vlinks').innerHTML = '';
      $('#vstatus').innerHTML = e instanceof NotViz
        ? `<span style="color:var(--warn)"><b>Not visualizable:</b> ${esc(e.message)} Run it in the <a href="#/playground" id="toPg" style="color:var(--acc)">Playground</a> instead.</span>`
        : `<span style="color:var(--bad)">${esc(e.message)}</span> <span class="note">(fix the SQL, or run it in the <a href="#/playground" id="toPg" style="color:var(--acc)">Playground</a> for the full error)</span>`;
      const tp = $('#toPg'); if (tp) tp.onclick = () => sessionStorage.setItem('joinery:sql', code.value);
    }
  };
  const options = () => {
    const o = $('#vopts');
    if (preset?.mode === 'sessions') {
      o.innerHTML = `<div class="vopt"><label>SCENARIO <select id="vanom">${[['dirty', 'Dirty read'], ['nonrepeat', 'Non-repeatable read'], ['phantom', 'Phantom read'], ['mvcc', 'MVCC row versions'], ['deadlock', 'Lock wait & deadlock']].map(([v, t]) => `<option value="${v}" ${v === preset.anomaly ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>ISOLATION <select id="vlevel">${['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'].map(l => `<option ${l === (preset.anomaly === 'dirty' ? 'READ UNCOMMITTED' : preset.anomaly === 'nonrepeat' || preset.anomaly === 'phantom' ? 'READ COMMITTED' : 'REPEATABLE READ') ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
      o.querySelectorAll('select').forEach(s => s.onchange = () => { import('./vizmodes.js').then(M => { code.value = M.textFor(preset, { anomaly: $('#vanom').value, level: $('#vlevel').value }); go(); }); });
    } else o.innerHTML = '';
  };
  const pick = n => {
    preset = PRESETS[n]; seed = ''; sessionStorage.setItem('joinery:vizseed', ''); sessionStorage.setItem('joinery:vizp', n);
    options();
    if (preset.mode) import('./vizmodes.js').then(M => { code.value = M.textFor(preset, { anomaly: $('#vanom')?.value || preset.anomaly, level: $('#vlevel')?.value }); paint(); go(); });
    else { code.value = preset.sql; paint(); go(); }
  };
  $('#go').onclick = () => { if (preset?.mode) { preset = null; options(); } go(); };
  $('#pre').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); };
  code.addEventListener('input', () => { if (preset && !preset.mode && code.value !== preset.sql) preset = { ...preset, t: 'edited', progress: preset.progress }; });
  $('#next').onclick = () => { if (i < FR.length - 1) { i++; draw(); } else stop(); };
  $('#prev').onclick = () => { if (i > 0) { i--; draw(); } };
  $('#first').onclick = () => { if (FR.length) { i = 0; draw(false); } };
  $('#last').onclick = () => { if (FR.length) { i = FR.length - 1; draw(false); } };
  $('#slider').oninput = e => { if (FR.length) { i = +e.target.value; draw(false); } };
  $('#play').onclick = () => { if (timer) return stop(); if (i >= FR.length - 1) i = -1; $('#play').textContent = '❚❚'; timer = setInterval(() => $('#next').click(), 1300); };

  /* full screen + divider + keys (same as Dunder) */
  const vz = $('#vz');
  const setMax = on => { vz.classList.toggle('max', on); document.body.classList.toggle('vz-open', on); $('#vmax').textContent = on ? '✕ Exit full screen' : '⛶ Maximize'; localStorage.setItem('joinery:vizmax', on ? '1' : ''); requestAnimationFrame(() => FR.length && lines(FR[i])); };
  $('#vmax').onclick = () => setMax(!vz.classList.contains('max'));
  const w = +localStorage.getItem('joinery:vizw'); if (w) vz.style.setProperty('--vzl', w + '%');
  $('#vsplit').onpointerdown = e => {
    e.preventDefault(); const sp = e.target; sp.setPointerCapture(e.pointerId);
    sp.onpointermove = ev => { const pct = Math.min(60, Math.max(14, ev.clientX / window.innerWidth * 100)); vz.style.setProperty('--vzl', pct.toFixed(1) + '%'); localStorage.setItem('joinery:vizw', pct.toFixed(1)); FR.length && lines(FR[i]); };
    sp.onpointerup = () => { sp.onpointermove = null; };
  };
  code.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#go').click(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); code.setRangeText('  ', code.selectionStart, code.selectionEnd, 'end'); code.dispatchEvent(new Event('input')); }
  });
  const onKey = e => {
    if (!vz.isConnected) return;
    if (e.key === 'Escape' && vz.classList.contains('max')) { setMax(false); return; }
    if (e.target === code || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#next').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); $('#prev').click(); }
  };
  document.addEventListener('keydown', onKey);
  const onResize = () => FR.length && vz.isConnected && lines(FR[i]);
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', function off() { stop(); document.body.classList.remove('vz-open'); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); window.removeEventListener('hashchange', off); });
  if (localStorage.getItem('joinery:vizmax')) setMax(true);
  options();
  paint();
  if (preset?.mode) pick(PRESETS.indexOf(preset)); else go();
}
