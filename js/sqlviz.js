// SQL step engine for the Visualizer. It splits a statement into its logical clauses and runs each stage as a
// real derived query on sql.js (FROM/JOIN row ids, WHERE verdicts, GROUP BY keys, window partitions, the
// projection, ORDER BY), so every frame shows what the database actually computes. The last frame is checked
// against the plain statement's real result (sameResult); any mismatch or unsupported shape throws NotViz.
// Writes (INSERT/UPDATE/DELETE/DDL/transactions) run for real and are shown as a diff of every table before and
// after (so FK cascades and triggers appear on their own), with uncommitted rows marked until COMMIT.
import { translate, sameResult, norm } from './sqlcore.js';

export const MAXF = 400;
export class NotViz extends Error {}
const no = msg => { throw new NotViz(msg); };

/* ---------- tokens ---------- */
export function tokens(sql) {
  const out = []; let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '-' && sql[i + 1] === '-') { while (i < sql.length && sql[i] !== '\n') i++; continue; }
    if (c === '#') { while (i < sql.length && sql[i] !== '\n') i++; continue; }
    if (c === '/' && sql[i + 1] === '*') { const j = sql.indexOf('*/', i + 2); i = j < 0 ? sql.length : j + 2; continue; }
    const s = i;
    if (c === "'") { i++; while (i < sql.length) { if (sql[i] === "'") { if (sql[i + 1] === "'") { i += 2; continue; } i++; break; } i++; } out.push({ t: 'str', s, e: i }); continue; }
    if (c === '"' || c === '`') { i++; while (i < sql.length && sql[i] !== c) i++; i++; out.push({ t: 'id', s, e: i, v: sql.slice(s + 1, i - 1), u: '' }); continue; }
    if (/[A-Za-z_]/.test(c)) { while (i < sql.length && /[\w$]/.test(sql[i])) i++; const v = sql.slice(s, i); out.push({ t: 'w', s, e: i, v, u: v.toUpperCase() }); continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1]))) { while (i < sql.length && /[\w.]/.test(sql[i])) i++; out.push({ t: 'num', s, e: i, v: sql.slice(s, i) }); continue; }
    const two = sql.slice(i, i + 2);
    if (['<=', '>=', '<>', '!=', '||', '=='].includes(two)) { i += 2; out.push({ t: 'op', s, e: i, v: two }); continue; }
    i++; out.push({ t: 'p', s, e: i, v: c });
  }
  let d = 0; for (const k of out) { if (k.v === '(') k.d = d++; else if (k.v === ')') k.d = --d; else k.d = d; }
  return out;
}

/* Split a script into statements (CREATE TRIGGER … BEGIN … END kept whole). Returns [{ src, start }]. */
export function splitStatements(script) {
  const T = tokens(script), out = []; let from = 0, trig = false, depthBE = 0;
  T.forEach((k, j) => {
    if (k.u === 'TRIGGER' && T.slice(Math.max(0, j - 4), j).some(x => x.u === 'CREATE')) trig = true;
    if (trig && k.u === 'BEGIN') depthBE++;
    if (trig && k.u === 'END' && depthBE) { depthBE--; if (!depthBE) trig = 'end'; }
    if (k.v === ';' && k.d === 0 && trig !== true) {
      const src = script.slice(from, k.s).trim(); if (src) out.push({ src, start: from + script.slice(from).search(/\S/) });
      from = k.e; trig = false;
    }
  });
  const rest = script.slice(from).trim(); if (rest && tokens(rest).length) out.push({ src: rest, start: from + script.slice(from).search(/\S/) });
  return out;
}

/* ---------- SELECT parsing (works on the translated, SQLite-dialect text) ---------- */
const JOINW = new Set(['JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS', 'NATURAL', 'OUTER']);
const CLAUSE = ['FROM', 'WHERE', 'GROUP', 'HAVING', 'WINDOW', 'ORDER', 'LIMIT', 'OFFSET'];
const matchParen = (T, j) => { const d = T[j].d; for (let k = j + 1; k < T.length; k++) if (T[k].v === ')' && T[k].d === d) return k; return -1; };
const splitTop = (sql, sep = ',') => { const T = tokens(sql), parts = []; let from = 0; for (const k of T) if (k.v === sep && k.d === 0) { parts.push(sql.slice(from, k.s).trim()); from = k.e; } parts.push(sql.slice(from).trim()); return parts.filter(Boolean); };

export function parseSelect(sql) {
  const T = tokens(sql); let j = 0; const q = { ctes: [], recursive: false, cores: [], ops: [], order: '', limit: null, offset: 0, sql };
  if (T[0]?.u === 'WITH') {
    j = 1; if (T[j]?.u === 'RECURSIVE') { q.recursive = true; j++; }
    for (;;) {
      const name = T[j]?.v; if (!name) no('Could not read the WITH clause.'); j++;
      let cols = null;
      if (T[j]?.v === '(') { const e = matchParen(T, j); cols = sql.slice(T[j].e, T[e].s); j = e + 1; }
      if (T[j]?.u !== 'AS') no('Could not read the WITH clause.'); j++;
      if (T[j]?.u === 'MATERIALIZED' || T[j]?.u === 'NOT') no('MATERIALIZED hints are not visualized.');
      const e = matchParen(T, j); if (e < 0) no('Unbalanced parentheses.');
      q.ctes.push({ name, cols, sql: sql.slice(T[j].e, T[e].s).trim() }); j = e + 1;
      if (T[j]?.v === ',') { j++; continue; } break;
    }
  }
  if (T[j]?.u !== 'SELECT') no('Only SELECT queries (optionally with WITH) are visualized clause by clause.');
  // split the body into cores at top-level set operators; ORDER BY / LIMIT after the last core apply to the whole query
  const body = T.slice(j); let start = body[0].s; const cores = [];
  body.forEach((k, n) => {
    if (k.d !== 0 || !['UNION', 'INTERSECT', 'EXCEPT'].includes(k.u)) return;
    cores.push(sql.slice(start, k.s)); const all = body[n + 1]?.u === 'ALL';
    q.ops.push(k.u + (all ? ' ALL' : '')); start = all ? body[n + 1].e : k.e;
  });
  let last = sql.slice(start);
  // pull ORDER BY / LIMIT / OFFSET off the last core
  const LT = tokens(last); let cut = last.length;
  const ob = LT.findIndex((k, n) => k.d === 0 && k.u === 'ORDER' && LT[n + 1]?.u === 'BY');
  const lm = LT.findIndex(k => k.d === 0 && k.u === 'LIMIT');
  if (ob >= 0) { cut = LT[ob].s; q.order = last.slice(LT[ob + 1].e, lm >= 0 ? LT[lm].s : undefined).trim(); }
  if (lm >= 0) {
    cut = Math.min(cut, LT[lm].s);
    const rest = last.slice(LT[lm].e).trim(), m = rest.match(/^(\d+)\s*(?:,\s*(\d+)|\s+OFFSET\s+(\d+))?\s*$/i);
    if (!m) no('LIMIT must use plain numbers to be visualized.');
    if (m[2] !== undefined) { q.offset = +m[1]; q.limit = +m[2]; } else { q.limit = +m[1]; q.offset = +(m[3] || 0); }
  }
  cores.push(last.slice(0, cut));
  q.cores = cores.map(parseCore);
  if (q.cores.length > 1 && q.cores.some(c => c.order)) no('ORDER BY inside a set operation is not visualized.');
  return q;
}

function parseCore(sql) {
  sql = sql.trim(); const T = tokens(sql);
  if (T[0]?.u !== 'SELECT') no('Expected SELECT.');
  const c = { sql, distinct: false, list: '', from: '', where: '', group: '', having: '' };
  let j = 1; if (T[1]?.u === 'DISTINCT') { c.distinct = true; j = 2; } else if (T[1]?.u === 'ALL') j = 2;
  const pos = {};
  T.forEach((k, n) => { if (k.d === 0 && n >= j && CLAUSE.includes(k.u) && !(k.u in pos)) { if ((k.u === 'GROUP' || k.u === 'ORDER') && T[n + 1]?.u !== 'BY') return; pos[k.u] = n; } });
  if ('WINDOW' in pos) no('Named WINDOW clauses are not visualized.');
  if ('ORDER' in pos || 'LIMIT' in pos) no('ORDER BY / LIMIT inside a subquery part is not visualized.');
  const order = ['FROM', 'WHERE', 'GROUP', 'HAVING'].filter(k => k in pos).sort((a, b) => pos[a] - pos[b]);
  const endOf = k => { const nx = order[order.indexOf(k) + 1]; return nx ? T[pos[nx]].s : sql.length; };
  c.list = sql.slice(T[j].s, order.length ? T[pos[order[0]]].s : sql.length).trim();
  for (const k of order) {
    const st = k === 'GROUP' ? T[pos[k] + 1].e : T[pos[k]].e;
    c[{ FROM: 'from', WHERE: 'where', GROUP: 'group', HAVING: 'having' }[k]] = sql.slice(st, endOf(k)).trim();
  }
  c.items = splitTop(c.list).map(e => ({ e: stripAlias(e), full: e, win: /\bOVER\s*\(/i.test(e) && hasTopOver(e) }));
  c.agg = /\b(COUNT|SUM|AVG|MIN|MAX|GROUP_CONCAT|group_concat|json_group_array|json_group_object|TOTAL)\s*\(/i.test(c.items.filter(x => !x.win).map(x => x.e).join(' ') + ' ' + c.having);
  return c;
}
const hasTopOver = e => tokens(e).some(k => k.u === 'OVER');
/* "expr AS name" / "expr) name" → expr */
function stripAlias(e) {
  const T = tokens(e), n = T.length;
  if (n >= 3 && T[n - 2].u === 'AS' && T[n - 2].d === 0) return e.slice(0, T[n - 2].s).trim();
  if (n >= 2 && (T[n - 1].t === 'w' || T[n - 1].t === 'id') && T[n - 1].d === 0 && (T[n - 2].v === ')' || T[n - 2].t === 'w' || T[n - 2].t === 'str' || T[n - 2].t === 'num') && !['END', 'NULL', 'TRUE', 'FALSE'].includes(T[n - 1].u) && !(T[n - 2].v === '.' )) {
    if (T[n - 2].t === 'w' && ['SELECT', 'DISTINCT', 'AND', 'OR', 'NOT', 'IS', 'LIKE', 'IN', 'ELSE', 'THEN', 'WHEN', 'CASE'].includes(T[n - 2].u)) return e;
    if (n === 2 && T[0].t === 'w' && T[1].t === 'w') return e.slice(0, T[1].s).trim();
    return e.slice(0, T[n - 1].s).trim();
  }
  return e;
}

/* FROM clause → [{ kind:'table'|'sub', name, alias, sql }] and joins between them. */
function parseFrom(from) {
  const T = tokens(from), items = [], joins = []; let j = 0;
  const readItem = () => {
    let it;
    if (T[j]?.v === '(') {
      const e = matchParen(T, j), inner = from.slice(T[j].e, T[e].s).trim();
      if (!/^(SELECT|WITH)\b/i.test(inner)) no('Parenthesised joins are not visualized.');
      it = { kind: 'sub', sql: inner }; j = e + 1;
    } else if (T[j] && (T[j].t === 'w' || T[j].t === 'id')) {
      let name = T[j].v; j++;
      if (T[j]?.v === '.' && T[j + 1]) { name = name + '.' + T[j + 1].v; j += 2; }
      if (T[j]?.v === '(') no('Table-valued functions are not visualized.');
      it = { kind: 'table', name };
    } else no('Could not read the FROM clause.');
    if (T[j]?.u === 'AS') j++;
    if (T[j] && (T[j].t === 'w' || T[j].t === 'id') && !JOINW.has(T[j].u) && !['ON', 'USING'].includes(T[j].u)) { it.alias = T[j].v; j++; }
    it.alias = it.alias || it.name?.split('.').pop() || 'd' + items.length;
    items.push(it);
  };
  readItem();
  while (j < T.length) {
    let type;
    if (T[j].v === ',') { type = 'CROSS'; j++; }
    else {
      const w = []; while (T[j] && JOINW.has(T[j].u)) w.push(T[j++].u);
      if (!w.includes('JOIN')) no('Could not read the join.');
      if (w.includes('NATURAL')) no('NATURAL JOIN is not visualized (name the ON columns).');
      type = w.includes('LEFT') ? 'LEFT' : w.includes('RIGHT') ? 'RIGHT' : w.includes('FULL') ? 'FULL' : w.includes('CROSS') ? 'CROSS' : 'INNER';
    }
    readItem();
    let on = '', using = '';
    if (T[j]?.u === 'ON') {
      const st = T[j].e; j++;
      while (j < T.length && !(T[j].d === 0 && (JOINW.has(T[j].u) || T[j].v === ','))) j++;
      on = from.slice(st, j < T.length ? T[j].s : from.length).trim();
    } else if (T[j]?.u === 'USING') { const e = matchParen(T, j + 1); using = from.slice(T[j + 1].e, T[e].s).trim(); j = e + 1; }
    joins.push({ type, on, using });
  }
  return { items, joins };
}

/* Window spec of one select item: { fn, part, ord, frame } (top-level OVER only). */
function parseOver(e) {
  const T = tokens(e), k = T.findIndex(x => x.u === 'OVER'), open = k + 1;
  if (T[open]?.v !== '(') no('Named windows are not visualized.');
  const close = matchParen(T, open), inner = e.slice(T[open].e, T[close].s), IT = tokens(inner);
  const at = w => IT.findIndex((x, n) => x.d === 0 && x.u === w && IT[n + 1]?.u === 'BY');
  const fr = IT.findIndex(x => x.d === 0 && (x.u === 'ROWS' || x.u === 'RANGE' || x.u === 'GROUPS'));
  const p = at('PARTITION'), o = at('ORDER');
  const slice = (a, b) => a < 0 ? '' : inner.slice(IT[a + 1].e, b >= 0 ? IT[b].s : inner.length).trim();
  return { fn: e.slice(0, T[k].s).trim(), fname: (T[0]?.u || ''), part: slice(p, o >= 0 ? o : fr), ord: slice(o, fr), frame: fr >= 0 ? inner.slice(IT[fr].s).trim() : '' };
}

/* ---------- helpers on the database ---------- */
const q1 = (db, sql) => { const r = db.exec(sql); return r[r.length - 1] || { columns: [], values: [] }; };
const qi = s => '"' + String(s).replace(/"/g, '""') + '"';
function tableInfo(db, name) {
  const [schema, tbl] = name.includes('.') ? name.split('.') : [null, name];
  const pre = schema ? qi(schema) + '.' : '';
  const cols = q1(db, `PRAGMA ${pre}table_info(${qi(tbl)})`).values.map(r => ({ n: r[1], pk: r[5] > 0 }));
  if (!cols.length) return null;
  const fks = q1(db, `PRAGMA ${pre}foreign_key_list(${qi(tbl)})`).values;
  for (const f of fks) { const c = cols.find(x => x.n === f[3]); if (c) c.fk = f[2] + '.' + f[4]; }
  const sch = schema || (q1(db, `SELECT 1 FROM temp.sqlite_master WHERE name = '${tbl.replace(/'/g, "''")}'`).values.length ? 'temp' : 'main');
  return { cols, fks: fks.map(f => ({ col: f[3], ref: f[2], del: f[6] })), schema: sch };
}
function tableRows(db, name, limit = 60) {
  const r = q1(db, `SELECT rowid AS __rid, * FROM ${name.split('.').map(qi).join('.')} ORDER BY rowid LIMIT ${limit + 1}`);
  return { rows: r.values.slice(0, limit).map(v => ({ rid: v[0], v: v.slice(1) })), more: r.values.length > limit };
}
const keyOf = vals => vals.map(v => v === null ? '∅' : norm(v)).join('|');

/* ---------- SELECT → frames ---------- */
export function vizSelect(db, sql, original = sql, opts = {}) {
  const q = parseSelect(sql), F = [], push = f => { if (F.length >= MAXF) no(`More than ${MAXF} steps: try a smaller table or add a WHERE.`); F.push(f); };
  const real = q1(db, sql), hasOrder = !!q.order;
  const temps = []; let tn = 0;
  const mat = (name, body) => { db.run(`CREATE TEMP TABLE ${qi(name)} AS ${body}`); temps.push(name); };
  const sp = 'viz' + Math.random().toString(36).slice(2, 7);
  db.run(`SAVEPOINT ${sp}`);
  try {
    /* WITH: each CTE becomes a named temporary table; recursive ones grow iteration by iteration */
    for (const c of q.ctes) {
      const named = c.cols ? splitTop(c.cols) : null;
      const selfRef = new RegExp(`\\b${c.name}\\b`, 'i');
      if (q.recursive && selfRef.test(c.sql)) {
        const parts = []; const CT = tokens(c.sql); let st = 0, op = null;
        CT.forEach((k, n) => { if (k.d === 0 && k.u === 'UNION' && !op) { parts.push(c.sql.slice(st, k.s)); op = CT[n + 1]?.u === 'ALL' ? 'UNION ALL' : 'UNION'; st = op === 'UNION ALL' ? CT[n + 1].e : k.e; } });
        parts.push(c.sql.slice(st));
        if (parts.length !== 2) no('A recursive CTE needs exactly one UNION between its anchor and recursive part.');
        const [anchor, rec] = parts.map(s => s.trim());
        const work = '__w' + (tn++), all = c.name;
        const asCols = r => named ? `SELECT ${r.columns.map((x, i) => `${qi(x)} AS ${qi(named[i])}`).join(', ')} FROM` : null;
        db.run(`CREATE TEMP TABLE ${qi(all)} AS SELECT * FROM (${anchor}) LIMIT 0`); temps.push(all);
        if (named) { db.run(`DROP TABLE ${qi(all)}`); db.run(`CREATE TEMP TABLE ${qi(all)} (${named.map(qi).join(', ')})`); }
        db.run(`CREATE TEMP TABLE ${qi(work)} AS SELECT * FROM ${qi(all)} LIMIT 0`); temps.push(work);
        db.run(`INSERT INTO ${qi(work)} ${anchor}`); db.run(`INSERT INTO ${qi(all)} SELECT * FROM ${qi(work)}`);
        let it = 0, total = q1(db, `SELECT COUNT(*) FROM ${qi(all)}`).values[0][0];
        push({ kind: 'sel', clause: 'WITH', title: `WITH RECURSIVE ${c.name}: anchor`, expl: `The anchor part runs once: ${total} row${total === 1 ? '' : 's'} start the temporary table ${c.name}.`, tables: [cardFor(db, all, { tag: 'CTE · iteration 0', mark: 'new' })] });
        const recSql = rec.replace(new RegExp(`\\b${c.name}\\b`, 'gi'), qi(work));
        while (it < 60) {
          it++;
          const nw = '__n' + (tn++);
          db.run(`CREATE TEMP TABLE ${qi(nw)} AS SELECT * FROM ${qi(work)} LIMIT 0`); temps.push(nw);
          db.run(`INSERT INTO ${qi(nw)} ${recSql}`);
          if (op === 'UNION') db.run(`DELETE FROM ${qi(nw)} WHERE rowid NOT IN (SELECT MIN(rowid) FROM ${qi(nw)} GROUP BY ${q1(db, `SELECT * FROM ${qi(nw)} LIMIT 0`).columns.map(qi).join(', ')}) OR EXISTS (SELECT 1 FROM ${qi(all)} a WHERE ${q1(db, `SELECT * FROM ${qi(nw)} LIMIT 0`).columns.map(x => `a.${qi(x)} IS ${qi(nw)}.${qi(x)}`).join(' AND ')})`);
          const n = q1(db, `SELECT COUNT(*) FROM ${qi(nw)}`).values[0][0];
          const before = new Set(q1(db, `SELECT rowid FROM ${qi(all)}`).values.map(r => r[0]));
          db.run(`DELETE FROM ${qi(work)}`); db.run(`INSERT INTO ${qi(work)} SELECT * FROM ${qi(nw)}`);
          db.run(`INSERT INTO ${qi(all)} SELECT * FROM ${qi(nw)}`);
          total += n;
          const card = cardFor(db, all, { tag: `CTE · iteration ${it}` });
          card.rows.forEach(r => { if (!before.has(r.rid)) r.st = 'new'; });
          push({ kind: 'sel', clause: 'WITH', title: `WITH RECURSIVE ${c.name}: iteration ${it}`, expl: n ? `The recursive part runs on the ${n === 1 ? 'row' : 'rows'} added last time and adds ${n} new row${n === 1 ? '' : 's'} (total ${total}).` : `The recursive part finds no new rows, so the recursion stops with ${total} rows.`, tables: [card] });
          if (!n) break;
          if (total > 2000) no('The recursive CTE grows past 2,000 rows.');
        }
        if (it >= 60) no('The recursive CTE runs more than 60 iterations.');
      } else {
        if (named) mat(c.name, `SELECT ${q1(db, `SELECT * FROM (${c.sql}) LIMIT 0`).columns.map((x, i) => `${qi(x)} AS ${qi(named[i])}`).join(', ')} FROM (${c.sql})`);
        else mat(c.name, c.sql);
        const n = q1(db, `SELECT COUNT(*) FROM ${qi(c.name)}`).values[0][0];
        push({ kind: 'sel', clause: 'WITH', title: `WITH ${c.name} AS (…)`, expl: `The CTE runs and its ${n} row${n === 1 ? '' : 's'} become a named temporary table, ${c.name}, that the rest of the query can read like any table.`, tables: [cardFor(db, c.name, { tag: 'CTE (temporary)', mark: 'new' })] });
      }
    }

    /* each core, then set operations */
    const results = q.cores.map((core, ci) => runCore(db, core, push, { single: q.cores.length === 1, q, ci, mat, tnext: () => '__d' + (tn++) }));
    let final;
    if (q.cores.length === 1) final = results[0];
    else {
      const colsOf = results[0].cols;
      let acc = results[0].rows.map(r => r.v);
      q.ops.forEach((op, k) => {
        const right = results[k + 1].rows.map(r => r.v);
        const L = acc, kL = new Set(L.map(keyOf)), kR = new Set(right.map(keyOf));
        let out, rows;
        if (op === 'UNION ALL') { out = [...L, ...right]; rows = [...L.map(v => ({ v, st: 'keep', side: 'L' })), ...right.map(v => ({ v, st: 'new', side: 'R' }))]; }
        else if (op === 'UNION') { const seen = new Set(); out = []; rows = [...L.map(v => ({ v, side: 'L' })), ...right.map(v => ({ v, side: 'R' }))].map(r => { const k2 = keyOf(r.v); if (seen.has(k2)) return { ...r, st: 'drop', note: 'duplicate' }; seen.add(k2); out.push(r.v); return { ...r, st: r.side === 'L' ? 'keep' : 'new' }; }); }
        else if (op === 'INTERSECT') { const seen = new Set(); out = []; rows = L.map(v => { const k2 = keyOf(v); const ok = kR.has(k2) && !seen.has(k2); if (ok) { seen.add(k2); out.push(v); } return { v, side: 'L', st: ok ? 'keep' : 'drop', note: kR.has(k2) ? (ok ? 'in both' : 'duplicate') : 'only left' }; }); }
        else if (op === 'EXCEPT') { const seen = new Set(); out = []; rows = L.map(v => { const k2 = keyOf(v); const ok = !kR.has(k2) && !seen.has(k2); if (ok) { seen.add(k2); out.push(v); } return { v, side: 'L', st: ok ? 'keep' : 'drop', note: kR.has(k2) ? 'also on the right' : ok ? 'only left' : 'duplicate' }; }); }
        else no('Unsupported set operation ' + op);
        push({ kind: 'sel', clause: op.split(' ')[0], title: op, expl: { 'UNION ALL': `UNION ALL stacks both results: ${L.length} + ${right.length} = ${out.length} rows, duplicates kept.`, UNION: `UNION stacks both results and removes duplicates: ${L.length} + ${right.length} rows → ${out.length}.`, INTERSECT: `INTERSECT keeps the distinct rows that appear on both sides: ${out.length}.`, EXCEPT: `EXCEPT keeps the distinct left rows that do not appear on the right: ${out.length}.` }[op], res: { title: op, cols: colsOf, rows: rows.map((r, n) => ({ k: 'S' + k + ':' + n, v: r.v, st: r.st, note: r.note, side: r.side })) }, sets: [results[k].cols ? { title: k ? 'Left (so far)' : 'Left SELECT', cols: colsOf, rows: L } : null, { title: 'Right SELECT', cols: results[k + 1].cols, rows: right }] });
        acc = out;
      });
      final = { cols: colsOf, rows: acc.map((v, n) => ({ k: 'U' + n, v })) };
    }
    if (q.cores.length > 1 && (q.order || q.limit !== null)) {
      // order the compound result through a temp table, then limit
      const t = '__u' + (tn++);
      db.run(`CREATE TEMP TABLE ${qi(t)} (${final.cols.map((c, i) => qi(c + '\u0001' + i)).join(', ')})`); temps.push(t);
      const st = db.prepare(`INSERT INTO ${qi(t)} VALUES (${final.cols.map(() => '?').join(', ')})`);
      final.rows.forEach(r => st.run(r.v)); st.free();
      if (q.order) {
        const ord = q.order.replace(/\b(\w+)\b/g, (m, w) => { const i = final.cols.indexOf(w); return i >= 0 ? qi(w + '\u0001' + i) : m; });
        const r = q1(db, `SELECT rowid, * FROM ${qi(t)} ORDER BY ${ord}`);
        final = { cols: final.cols, rows: r.values.map(v => ({ k: 'U' + (v[0] - 1), v: v.slice(1) })) };
        push({ kind: 'sel', clause: 'ORDER', title: 'ORDER BY ' + q.order, expl: `ORDER BY sorts the combined result.`, res: { title: 'Result', cols: final.cols, rows: final.rows.map(r => ({ ...r, st: 'keep' })) } });
      }
    }
    if (q.cores.length > 1 && q.limit !== null) final = applyLimit(final, q, push);
    /* the contract: what the frames end with must be exactly the real result */
    const mine = final.rows.length ? { columns: final.cols, values: final.rows.map(r => r.v) } : null;
    const realR = real.values.length ? real : null;
    const [ok, why] = sameResult(mine, realR, hasOrder);
    if (!ok) no('The step engine and SQLite disagree on the result (' + why + ').');
    const last = F[F.length - 1];
    push({ kind: 'sel', clause: 'END', title: 'Result', expl: `Final result: ${real.values.length} row${real.values.length === 1 ? '' : 's'}${hasOrder ? ', in ORDER BY order' : ' (no ORDER BY, so the order is not guaranteed)'}. Checked against the database’s own answer.`, tables: last?.tables, res: { title: 'Result', cols: real.columns, rows: final.rows.map(r => ({ ...r, st: 'keep' })) }, done: true });
    return F;
  } finally {
    try { db.run(`ROLLBACK TO ${sp}; RELEASE ${sp};`); } catch { /* nothing to undo */ }
  }
}

function applyLimit(final, q, push) {
  const a = q.offset, b = q.limit === null ? Infinity : a + q.limit;
  const rows = final.rows.map((r, n) => ({ ...r, st: n >= a && n < b ? 'keep' : 'drop', note: n < a ? 'skipped by OFFSET' : n >= b ? 'past LIMIT' : '' }));
  push({ kind: 'sel', clause: 'LIMIT', title: `LIMIT ${q.limit}${a ? ' OFFSET ' + a : ''}`, expl: `${a ? `OFFSET skips the first ${a} row${a === 1 ? '' : 's'}, then ` : ''}LIMIT keeps ${Math.min(q.limit, Math.max(0, final.rows.length - a))} of ${final.rows.length}.${a ? ' The skipped rows were still produced and sorted: OFFSET does not save that work.' : ''}`, res: { title: 'Result', cols: final.cols, rows } });
  return { cols: final.cols, rows: final.rows.slice(a, b) };
}

function cardFor(db, name, extra = {}) {
  const info = tableInfo(db, name); if (!info) no('Unknown table ' + name + ' (views are not visualized).');
  const { rows, more } = tableRows(db, name);
  return { id: name, name: name.replace(/^main\./, ''), tag: extra.tag || (info.schema === 'temp' ? 'temporary' : ''), schema: info.schema, cols: info.cols, rows: rows.map(r => ({ k: `T:${name}:${r.rid}`, rid: r.rid, v: r.v, st: extra.mark || '' })), more };
}

/* One SELECT core: FROM/JOIN → WHERE → GROUP BY → HAVING → windows → SELECT → DISTINCT → ORDER BY → LIMIT */
function runCore(db, c, push, ctx) {
  const { single, q } = ctx;
  const label = single ? '' : `SELECT #${ctx.ci + 1}: `;
  if (!c.from) {
    const r = q1(db, c.sql);
    push({ kind: 'sel', clause: 'SELECT', title: label + 'SELECT', expl: 'A SELECT without FROM evaluates its expressions once.', res: { title: 'Result', cols: r.columns, rows: r.values.map((v, n) => ({ k: 'C' + ctx.ci + ':' + n, v, st: 'new' })) } });
    return { cols: r.columns, rows: r.values.map((v, n) => ({ k: 'C' + ctx.ci + ':' + n, v })) };
  }
  const { items, joins } = parseFrom(c.from);
  // derived tables in FROM become temp tables so their rows have ids
  for (const it of items) if (it.kind === 'sub') { const nm = ctx.tnext(); ctx.mat(nm, it.sql); it.name = nm; it.kind = 'table'; it.derived = true; }
  const aliases = items.map(it => it.alias);
  if (new Set(aliases.map(a => a.toLowerCase())).size !== aliases.length) no('Each table in FROM needs its own alias.');
  const cards = items.map((it, n) => { const cd = cardFor(db, it.name, { tag: it.derived ? 'derived table' : '' }); cd.alias = it.alias; cd.id = 'A' + n; cd.rows.forEach(r => { r.k = `T:A${n}:${r.rid}`; }); return cd; });
  if (cards.some(cd => cd.more)) no('A table in FROM has more than 60 rows; the visualizer draws every row. Filter it first in a CTE, or use the Playground.');
  const fromText = n => { let s = `${items[0].name.split('.').map(qi).join('.')} AS ${qi(aliases[0])}`; for (let k = 1; k <= n; k++) { const J = joins[k - 1]; s += ` ${J.type === 'CROSS' ? 'CROSS' : J.type === 'INNER' ? 'INNER' : J.type + ' OUTER'} JOIN ${items[k].name.split('.').map(qi).join('.')} AS ${qi(aliases[k])}${J.on ? ' ON ' + J.on : J.using ? ` USING (${J.using})` : ''}`; } return s; };
  const ridCols = n => aliases.slice(0, n + 1).map((a, k) => `${qi(a)}.rowid AS __k${k}`).join(', ');
  const nT = items.length - 1, FROM = fromText(nT);
  const W = c.where ? ` WHERE ${c.where}` : '';
  const qualCols = aliases.flatMap((a, k) => cards[k].cols.map(col => ({ e: `${qi(a)}.${qi(col.n)}`, n: `${a}.${col.n}` })));
  const ridKey = (v, n) => v.slice(0, n + 1).map(x => x === null ? '∅' : x).join('|');
  const fromRow = (v, n) => v.slice(0, n + 1).map((x, k) => x === null ? null : `T:A${k}:${x}`).filter(Boolean);

  /* FROM / JOIN */
  push({ kind: 'sel', clause: 'FROM', title: label + 'FROM ' + items.map(i => i.name + (i.alias !== i.name ? ' ' + i.alias : '')).join(', '), expl: items.length > 1 ? `The database starts with the first table, ${aliases[0]} (${cards[0].rows.length} rows), and joins the others one at a time.` : `FROM reads every row of ${items[0].name}: ${cards[0].rows.length} rows.`, tables: cards.map((cd, k) => ({ ...cd, rows: cd.rows.map(r => ({ ...r, st: k === 0 ? 'scan' : '' })) })) });
  let cur = q1(db, `SELECT ${ridCols(0)} FROM ${fromText(0)}`).values;
  for (let k = 1; k <= nT; k++) {
    const J = joins[k - 1];
    const res = q1(db, `SELECT ${ridCols(k)} FROM ${fromText(k)}`).values;
    const prevN = cur.length;
    const byLeft = new Map(); res.forEach(v => { const lk = ridKey(v, k - 1); if (!byLeft.has(lk)) byLeft.set(lk, []); byLeft.get(lk).push(v); });
    const leftKeys = [...new Set(cur.map(v => ridKey(v, k - 1)))];
    const verb = { INNER: 'INNER JOIN', LEFT: 'LEFT JOIN', RIGHT: 'RIGHT JOIN', FULL: 'FULL JOIN', CROSS: 'CROSS JOIN' }[J.type];
    const cond = J.on ? ` ON ${J.on}` : J.using ? ` USING (${J.using})` : '';
    // row by row (batched when the left side is long)
    const batch = Math.max(1, Math.ceil(leftKeys.length / 8));
    for (let s = 0; s < leftKeys.length; s += batch) {
      const lks = leftKeys.slice(s, s + batch), links = [], matched = new Set();
      let rowsOut = 0;
      for (const lk of lks) for (const v of byLeft.get(lk) || []) { rowsOut++; if (v[k] !== null) { matched.add(v[k]); links.push([...fromRow(v, k - 1), `T:A${k}:${v[k]}`]); } }
      const lrows = new Set(lks.flatMap(lk => lk.split('|').map((x, n) => x === '∅' ? null : `T:A${n}:${x}`)).filter(Boolean));
      const counts = lks.map(lk => (byLeft.get(lk) || []).filter(v => v[k] !== null).length);
      const one = lks.length === 1;
      push({ kind: 'sel', clause: 'JOIN', title: `${label}${verb} ${aliases[k]}${cond}`, expl: one
        ? (counts[0] ? `Row ${lks[0].split('|').map((x, n) => aliases[n] + '#' + x).join(' + ')} matches ${counts[0]} row${counts[0] === 1 ? '' : 's'} of ${aliases[k]}${counts[0] > 1 ? ': it is repeated once per match (fan-out)' : ''}.` : `Row ${lks[0].split('|').map((x, n) => aliases[n] + '#' + x).join(' + ')} matches nothing in ${aliases[k]}: ${J.type === 'LEFT' || J.type === 'FULL' ? 'LEFT JOIN keeps it, padded with NULLs' : 'INNER JOIN drops it'}.`)
        : `Rows ${s + 1}–${s + lks.length} of the left side: ${counts.filter(Boolean).length} have matches in ${aliases[k]}, producing ${rowsOut} joined row${rowsOut === 1 ? '' : 's'}.`,
        tables: cards.map((cd, n) => ({ ...cd, rows: cd.rows.map(r => ({ ...r, st: n < k ? (lrows.has(r.k) ? 'scan' : '') : n === k ? (matched.has(r.rid) ? 'match' : J.type === 'CROSS' ? '' : 'probe') : '' })) })), links, metric: [`left ${prevN}`, `joined so far ${res.filter(v => lks.includes(ridKey(v, k - 1)) || leftKeys.indexOf(ridKey(v, k - 1)) < s).length}`] });
    }
    // RIGHT / FULL: right rows that matched nothing
    const usedRight = new Set(res.map(v => v[k]).filter(x => x !== null));
    const orphanRight = res.filter(v => v.slice(0, k).every(x => x === null));
    if ((J.type === 'RIGHT' || J.type === 'FULL') && orphanRight.length) push({ kind: 'sel', clause: 'JOIN', title: `${label}${verb}: unmatched right rows`, expl: `${orphanRight.length} row${orphanRight.length === 1 ? '' : 's'} of ${aliases[k]} matched no left row; ${verb} keeps ${orphanRight.length === 1 ? 'it' : 'them'} with NULLs on the left.`, tables: cards.map((cd, n) => ({ ...cd, rows: cd.rows.map(r => ({ ...r, st: n === k && orphanRight.some(v => v[k] === r.rid) ? 'new' : n === k && usedRight.has(r.rid) ? 'match' : '' })) })) });
    const dropped = leftKeys.filter(lk => !byLeft.has(lk)).length;
    const expl = J.type === 'CROSS' ? `${verb}: every left row × every row of ${aliases[k]}: ${prevN} × ${cards[k].rows.length} = ${res.length} rows.`
      : `${verb} done: ${prevN} left row${prevN === 1 ? '' : 's'} → ${res.length} joined row${res.length === 1 ? '' : 's'}.` + (dropped && J.type === 'INNER' ? ` ${dropped} had no match and were dropped.` : '') + (dropped && (J.type === 'LEFT' || J.type === 'FULL') ? ` ${dropped} had no match and were kept with NULLs.` : '') + (res.length > prevN ? ` Fan-out: some rows matched several times, so anything summed per left row will now be counted more than once.` : '');
    const vals = q1(db, `SELECT ${ridCols(k)}, ${qualCols.filter(x => aliases.indexOf(x.n.split('.')[0]) <= k).map(x => x.e).join(', ')} FROM ${fromText(k)}`);
    push({ kind: 'sel', clause: 'JOIN', title: `${label}${verb} ${aliases[k]}: result`, expl, tables: cards, res: { title: `Joined rows (${res.length})`, cols: qualCols.filter(x => aliases.indexOf(x.n.split('.')[0]) <= k).map(x => x.n), rows: vals.values.map(v => ({ k: 'J:' + ridKey(v, k), v: v.slice(k + 1), st: v[k] === null || v.slice(0, k).every(x => x === null) ? 'pad' : 'new', from: fromRow(v, k) })) } });
    cur = res;
  }

  /* the joined rows as a working set */
  const keyCols = aliases.map((a, k) => `${qi(a)}.rowid`).join(', ');
  const base = q1(db, `SELECT ${ridCols(nT)}, ${qualCols.map(x => x.e).join(', ')} FROM ${FROM}`);
  const K = nT + 1, rkey = v => 'J:' + ridKey(v, nT);
  let rows = base.values.map(v => ({ k: rkey(v), v: v.slice(K), from: fromRow(v, nT) }));
  const showCols = qualCols.map(x => x.n);
  if (items.length === 1) { rows.forEach(r => { r.k = 'J:' + r.from[0].split(':').pop(); }); }
  const resOf = (title, st) => ({ title, cols: showCols, rows: rows.map(r => ({ ...r, st: st?.(r) ?? '' })) });
  if (items.length === 1) push({ kind: 'sel', clause: 'FROM', title: label + 'Working rows', expl: `The ${rows.length} rows of ${items[0].name} flow into the query.`, tables: cards, res: resOf(`Rows (${rows.length})`, () => 'new') });

  /* subqueries in WHERE / SELECT that read the outer row: show the per-row loop */
  const corr = findSubqueries(c.where + ' ', aliases).concat(single || true ? findSubqueries(c.items.map(x => x.e).join(' , '), aliases) : []).filter(s => s.correlated);

  /* WHERE */
  if (c.where) {
    const loop = corr.filter(s => c.where.includes(s.text));
    if (loop.length) {
      const sv = q1(db, `SELECT ${ridCols(nT)}, ${loop.map(s => s.text).join(', ')} FROM ${FROM}`).values;
      const vmap = new Map(sv.map(v => [rkey(v), v.slice(K)]));
      const lim = Math.min(rows.length, 12);
      for (let n = 0; n < lim; n++) push({ kind: 'sel', clause: 'WHERE', title: `${label}Correlated subquery · outer row ${n + 1} of ${rows.length}`, expl: `For this outer row the subquery runs again with its values plugged in: ${loop.map((s, i) => `${s.short} → ${fmt(vmap.get(rows[n].k)?.[i])}`).join('; ')}.${n === lim - 1 && rows.length > lim ? ` (…and once more for each of the other ${rows.length - lim} rows.)` : ''}`, tables: cards, res: resOf(`Rows (${rows.length})`, r => r.k === rows[n].k ? 'scan' : ''), loop: n + 1 });
    }
    const wv = q1(db, `SELECT ${ridCols(nT)}, (${c.where}) AS __w FROM ${FROM}`).values;
    const verdict = new Map(wv.map(v => [rkey(v), v[K]]));
    const st = r => { const x = verdict.get(r.k); return x === null ? 'unknown' : x ? 'keep' : 'drop'; };
    const nKeep = rows.filter(r => st(r) === 'keep').length, nUnk = rows.filter(r => st(r) === 'unknown').length;
    push({ kind: 'sel', clause: 'WHERE', title: `${label}WHERE ${c.where}`, expl: `WHERE tests each row: ${nKeep} TRUE${nUnk ? `, ${nUnk} UNKNOWN (a comparison with NULL)` : ''}, ${rows.length - nKeep - nUnk} FALSE. Only TRUE rows survive${nUnk ? ': UNKNOWN is dropped too' : ''}.`, tables: cards, res: { ...resOf(`Rows (${rows.length})`, st), rows: rows.map(r => ({ ...r, st: st(r), note: st(r) === 'unknown' ? 'UNKNOWN' : '' })) } });
    rows = rows.filter(r => st(r) === 'keep');
    push({ kind: 'sel', clause: 'WHERE', title: `${label}After WHERE`, expl: `${rows.length} row${rows.length === 1 ? '' : 's'} left.`, tables: cards, res: resOf(`Rows (${rows.length})`, () => 'keep') });
  }
  const keptKeys = new Set(rows.map(r => r.k));

  /* GROUP BY / aggregates / HAVING */
  let out;   // { cols, rows:[{k, v, from}] } after the SELECT list
  const wins = c.items.filter(x => x.win);
  if (c.group || c.agg) {
    if (wins.length) no('Window functions on top of GROUP BY are not visualized; split it with a CTE.');
    const gExprs = c.group ? splitTop(c.group) : [];
    const gsel = gExprs.length ? gExprs.map((g, i) => `(${g}) AS __g${i}`).join(', ') : `'all rows' AS __g0`;
    const gk = q1(db, `SELECT ${ridCols(nT)}, ${gsel} FROM ${FROM}${W}`).values;
    const bucketOf = new Map(gk.map(v => [rkey(v), keyOf(v.slice(K))]));
    const labels = new Map(gk.map(v => [keyOf(v.slice(K)), v.slice(K).map(fmt).join(', ')]));
    const order = [...new Set(gk.map(v => keyOf(v.slice(K))))];
    const groups = order.map((g, n) => ({ g, label: (gExprs.length ? gExprs.join(', ') + ' = ' : '') + labels.get(g), color: n, rows: rows.filter(r => bucketOf.get(r.k) === g).map(r => r.k) }));
    push({ kind: 'sel', clause: 'GROUP', title: label + (c.group ? `GROUP BY ${c.group}` : 'Aggregate over all rows'), expl: c.group ? `Rows slide into ${groups.length} bucket${groups.length === 1 ? '' : 's'}, one per distinct ${gExprs.length > 1 ? 'combination' : 'value'} of ${c.group}.` : `No GROUP BY: all ${rows.length} rows form one group, so the aggregates return one row.`, tables: cards, res: { title: `Buckets (${groups.length})`, cols: showCols, rows: rows.map(r => ({ ...r, st: 'keep', grp: order.indexOf(bucketOf.get(r.k)) })), groups } });
    const gq = gExprs.length ? ` GROUP BY ${c.group}` : '';
    const agg = q1(db, `SELECT ${c.list}, ${gExprs.length ? gExprs.map((g, i) => `(${g}) AS __g${i}`).join(', ') : `'all rows' AS __g0`} FROM ${FROM}${W}${gq}`);
    const nG = Math.max(1, gExprs.length), aCols = agg.columns.slice(0, -nG);
    let aRows = agg.values.map(v => ({ k: 'G:' + keyOf(v.slice(-nG)), v: v.slice(0, -nG), grp: order.indexOf(keyOf(v.slice(-nG))), from: (groups.find(x => x.g === keyOf(v.slice(-nG)))?.rows || []) }));
    if (!gExprs.length && !aRows.length) aRows = [];
    push({ kind: 'sel', clause: 'SELECT', title: `${label}Aggregates per bucket: SELECT ${c.list}`, expl: `Each bucket collapses into one row; the aggregate functions (${[...new Set((c.list.match(/\b(COUNT|SUM|AVG|MIN|MAX|GROUP_CONCAT)\b/gi) || []).map(x => x.toUpperCase()))].join(', ') || 'none'}) are computed over the rows in that bucket. NULLs are skipped by every aggregate except COUNT(*).`, tables: cards, res: { title: `Groups (${aRows.length})`, cols: aCols, rows: aRows.map(r => ({ ...r, st: 'new' })) } });
    if (c.having) {
      const hv = q1(db, `SELECT ${gExprs.length ? gExprs.map((g, i) => `(${g}) AS __g${i}`).join(', ') : `'all rows' AS __g0`}, (${c.having}) AS __h FROM ${FROM}${W}${gq}`).values;
      const hmap = new Map(hv.map(v => ['G:' + keyOf(v.slice(0, -1)), v[v.length - 1]]));
      const hs = r => { const x = hmap.get(r.k); return x === null ? 'unknown' : x ? 'keep' : 'drop'; };
      push({ kind: 'sel', clause: 'HAVING', title: `${label}HAVING ${c.having}`, expl: `HAVING filters whole groups after aggregation: ${aRows.filter(r => hs(r) === 'keep').length} of ${aRows.length} groups pass.`, tables: cards, res: { title: `Groups (${aRows.length})`, cols: aCols, rows: aRows.map(r => ({ ...r, st: hs(r) })) } });
      aRows = aRows.filter(r => hs(r) === 'keep');
    }
    out = { cols: aCols, rows: aRows, grouped: true, gsel: gExprs.length ? gExprs.map((g, i) => `(${g}) AS __g${i}`).join(', ') : `'all rows' AS __g0`, gq, nG };
  } else {
    /* windows: partitions, frames, LAG/LEAD, ranks */
    for (const w of wins) {
      const o = parseOver(w.e);
      const sel = q1(db, `SELECT ${ridCols(nT)}, (${o.part || "'all'"}) AS __p, ${o.ord ? `(${splitTop(o.ord)[0].replace(/\s+(ASC|DESC)\s*$/i, '')})` : 'NULL'} AS __o, ROW_NUMBER() OVER (${o.part ? 'PARTITION BY ' + o.part : ''} ${o.ord ? 'ORDER BY ' + o.ord : ''}) AS __pos, ${w.e} AS __v FROM ${FROM}${W}`).values;
      const info = new Map(sel.map(v => [rkey(v), { p: keyOf([v[K]]), plabel: fmt(v[K]), o: v[K + 1], pos: v[K + 2], val: v[K + 3] }]));
      const parts = [...new Set(sel.map(v => keyOf([v[K]])))];
      const wr = rows.map(r => ({ ...r, ...info.get(r.k) })).sort((a, b) => parts.indexOf(a.p) - parts.indexOf(b.p) || a.pos - b.pos);
      const disp = (extra = {}) => ({ title: `Window ${o.part ? 'partitions' : 'over all rows'}`, cols: [...showCols, w.e.length > 40 ? 'window value' : w.e], rows: wr.map(r => ({ k: r.k, v: [...r.v, extra.val === false ? '' : r.val], st: extra.st?.(r) ?? 'keep', grp: parts.indexOf(r.p), from: r.from, note: extra.note?.(r) })) });
      push({ kind: 'sel', clause: 'WINDOW', title: `${label}OVER (${[o.part && 'PARTITION BY ' + o.part, o.ord && 'ORDER BY ' + o.ord, o.frame].filter(Boolean).join(' ')})`, expl: `Window functions keep every row. ${o.part ? `PARTITION BY ${o.part} splits the ${rows.length} rows into ${parts.length} coloured partitions` : 'There is no PARTITION BY, so the whole result is one window'}${o.ord ? `, each sorted by ${o.ord}` : ''}.`, tables: cards, res: disp({ val: false }) });
      const F = o.fname;
      if (/^(ROW_NUMBER|RANK|DENSE_RANK|NTILE|PERCENT_RANK|CUME_DIST)$/.test(F)) {
        push({ kind: 'sel', clause: 'WINDOW', title: `${label}${w.e}`, expl: `${F} numbers the rows inside each partition in ORDER BY order. ${F === 'ROW_NUMBER' ? 'Ties still get different numbers (which tied row comes first is arbitrary unless ORDER BY breaks the tie).' : F === 'RANK' ? 'Tied rows share a rank and the next rank skips (1, 1, 3).' : F === 'DENSE_RANK' ? 'Tied rows share a rank and the next rank does not skip (1, 1, 2).' : ''}`, tables: cards, res: disp({ note: r => wr.some(x => x !== r && x.p === r.p && x.o === r.o && r.o !== null) ? 'tie' : '' }) });
      } else if (/^(LAG|LEAD)$/.test(F)) {
        const off = +((w.e.match(/^\w+\s*\(\s*[^,()]+(?:\([^()]*\))?\s*,\s*(\d+)/) || [])[1] || 1);
        const arrows = wr.map(r => { const t = wr.find(x => x.p === r.p && x.pos === r.pos + (F === 'LAG' ? -off : off)); return t ? [t.k, r.k] : null; }).filter(Boolean);
        push({ kind: 'sel', clause: 'WINDOW', title: `${label}${w.e}`, expl: `${F} reads a value from the row ${off} ${F === 'LAG' ? 'before' : 'after'} the current one in the same partition (arrows). The ${F === 'LAG' ? 'first' : 'last'} row${parts.length > 1 ? ' of each partition' : ''} has no such row, so it gets NULL (or the default).`, tables: cards, res: disp(), arrows });
      } else {
        // aggregate window: show the frame sliding over the first partition
        const m = o.frame.match(/ROWS\s+BETWEEN\s+(UNBOUNDED|\d+)\s+PRECEDING\s+AND\s+CURRENT\s+ROW/i) || o.frame.match(/ROWS\s+(UNBOUNDED|\d+)\s+PRECEDING/i);
        const p0 = wr.filter(r => r.p === wr[0]?.p);
        const lim = Math.min(p0.length, 10);
        if (o.ord && (m || !o.frame)) for (let n = 0; n < lim; n++) {
          const r = p0[n];
          const inFrame = x => x.p === r.p && (m ? (x.pos <= r.pos && (m[1].toUpperCase() === 'UNBOUNDED' || x.pos >= r.pos - +m[1])) : (x.pos <= r.pos || (x.o === r.o)));
          push({ kind: 'sel', clause: 'WINDOW', title: `${label}${w.e} · row ${n + 1}`, expl: `For this row the frame is ${m ? `ROWS ${m[1].toUpperCase() === 'UNBOUNDED' ? 'from the start of the partition' : m[1] + ' preceding'} to the current row` : 'the default RANGE frame: every row up to this one, plus any rows with the same ORDER BY value (peers)'}: ${wr.filter(inFrame).length} row${wr.filter(inFrame).length === 1 ? '' : 's'}, so the value is ${fmt(r.val)}.`, tables: cards, res: disp({ st: x => x.k === r.k ? 'scan' : inFrame(x) ? 'frame' : 'keep', val: true }) });
        }
        push({ kind: 'sel', clause: 'WINDOW', title: `${label}${w.e}`, expl: o.ord ? `Every row now has its window value${p0.length > lim ? ` (the frame slides the same way over the remaining rows)` : ''}.` : `Without ORDER BY in OVER, the frame is the whole partition, so every row in a partition gets the same value.`, tables: cards, res: disp() });
      }
    }
    /* SELECT list */
    const pl = q1(db, `SELECT ${c.list}, ${keyCols} FROM ${FROM}${W}`);
    const nk = items.length, pcols = pl.columns.slice(0, -nk);
    const pmap = new Map(pl.values.map(v => [rkey(v.slice(-nk)), v.slice(0, -nk)]));
    out = { cols: pcols, rows: rows.filter(r => pmap.has(r.k)).map(r => ({ k: r.k, v: pmap.get(r.k), from: r.from })) };
    const loop = corr.filter(s => c.list.includes(s.text));
    if (loop.length) {
      const lim = Math.min(out.rows.length, 10);
      for (let n = 0; n < lim; n++) push({ kind: 'sel', clause: 'SELECT', title: `${label}Correlated subquery in SELECT · row ${n + 1} of ${out.rows.length}`, expl: `The subquery ${loop[0].short} runs again for this row, using its values.`, tables: cards, res: { title: 'Result', cols: pcols, rows: out.rows.map((r, i) => ({ ...r, v: i <= n ? r.v : r.v.map(() => ''), st: i === n ? 'scan' : i < n ? 'keep' : '' })) }, loop: n + 1 });
    }
    const caseNote = /\bCASE\b/i.test(c.list) ? ' CASE is evaluated per row: the first WHEN that is TRUE wins, otherwise ELSE (or NULL).' : '';
    push({ kind: 'sel', clause: 'SELECT', title: `${label}SELECT ${c.list}`, expl: `SELECT computes the output columns for each surviving row: ${pcols.length} column${pcols.length === 1 ? '' : 's'}.${caseNote}`, tables: cards, res: { title: `Result (${out.rows.length})`, cols: pcols, rows: out.rows.map(r => ({ ...r, st: 'new' })) } });
  }

  /* DISTINCT */
  if (c.distinct) {
    const seen = new Set(); const marked = out.rows.map(r => { const k2 = keyOf(r.v); const dup = seen.has(k2); seen.add(k2); return { ...r, st: dup ? 'drop' : 'keep', note: dup ? 'duplicate' : '' }; });
    push({ kind: 'sel', clause: 'DISTINCT', title: label + 'DISTINCT', expl: `DISTINCT removes duplicate rows: ${out.rows.length} → ${seen.size}.`, tables: cards, res: { title: 'Result', cols: out.cols, rows: marked } });
    out = { ...out, rows: marked.filter(r => r.st === 'keep').map(({ st, note, ...r }) => r) };
  }

  /* ORDER BY (single-core queries) */
  if (single && q.order) {
    let ordered;
    if (out.grouped) {
      const r = q1(db, `SELECT ${c.list}, ${out.gsel} FROM ${FROM}${W}${out.gq}${c.having ? ' HAVING ' + c.having : ''} ORDER BY ${q.order}`).values;
      ordered = r.map(v => 'G:' + keyOf(v.slice(-out.nG)));
    } else {
      const r = q1(db, `SELECT ${c.list}, ${keyCols} FROM ${FROM}${W} ORDER BY ${q.order}`).values;
      ordered = r.map(v => rkey(v.slice(-items.length)));
    }
    const pos = new Map(ordered.map((k, i) => [k, i]));
    if (ordered.length !== new Set(ordered).size && !c.distinct) no('ORDER BY could not be mapped back to rows.');
    out = { ...out, rows: [...out.rows].sort((a, b) => (pos.get(a.k) ?? 1e9) - (pos.get(b.k) ?? 1e9)) };
    push({ kind: 'sel', clause: 'ORDER', title: `${label}ORDER BY ${q.order}`, expl: `ORDER BY sorts the result (rows move to their new places). Without it, SQL promises no order at all.`, tables: cards, res: { title: 'Result', cols: out.cols, rows: out.rows.map(r => ({ ...r, st: 'keep' })) } });
  }
  if (single && q.limit !== null) out = applyLimit(out, q, push);
  return out;
}

const fmt = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v);

/* Subqueries at any depth: '(SELECT …)', 'EXISTS (…)', 'x IN (SELECT …)'. Correlated = mentions an outer alias. */
function findSubqueries(text, outer) {
  const T = tokens(text), out = [];
  T.forEach((k, j) => {
    if (k.v !== '(' || T[j + 1]?.u !== 'SELECT') return;
    const e = matchParen(T, j); if (e < 0) return;
    let s = k.s; const prev = T[j - 1], pp = T[j - 2];
    if (prev?.u === 'EXISTS') s = (pp?.u === 'NOT' ? pp : prev).s;
    const inner = text.slice(k.e, T[e].s), innerAliases = new Set();
    for (const m of inner.matchAll(/\b(?:FROM|JOIN)\s+([\w.]+)(?:\s+(?:AS\s+)?(\w+))?/gi)) { innerAliases.add((m[2] && !/^(WHERE|JOIN|ON|GROUP|ORDER|LIMIT|INNER|LEFT|RIGHT|CROSS)$/i.test(m[2]) ? m[2] : m[1].split('.').pop()).toLowerCase()); }
    const correlated = outer.some(a => !innerAliases.has(a.toLowerCase()) && new RegExp(`\\b${a}\\.`, 'i').test(inner));
    const t = text.slice(s, T[e].e);
    if (!out.some(x => x.text.includes(t))) out.push({ text: t, short: t.length > 60 ? t.slice(0, 57) + '…)' : t, correlated });
  });
  return out;
}

/* ---------- writes: run for real, diff every table ---------- */
export function snapshot(db) {
  const snap = {};
  const schemas = q1(db, 'PRAGMA database_list').values.map(r => r[1]).filter(s => s !== 'temp');
  for (const s of schemas) for (const [name] of q1(db, `SELECT name FROM ${qi(s)}.sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).values) {
    const id = s === 'main' ? name : s + '.' + name;
    const info = tableInfo(db, id), r = q1(db, `SELECT rowid AS __rid, * FROM ${qi(s)}.${qi(name)} ORDER BY rowid LIMIT 201`);
    snap[id] = { id, name: id, schema: s, cols: info.cols, fks: info.fks, rows: r.values.slice(0, 200).map(v => ({ rid: v[0], v: v.slice(1) })), more: r.values.length > 200, count: q1(db, `SELECT COUNT(*) FROM ${qi(s)}.${qi(name)}`).values[0][0] };
  }
  return snap;
}
export function diff(a, b) {
  const out = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const A = a[id], B = b[id];
    if (!A) { out[id] = { created: true, added: B.rows.map(r => r.rid), removed: [], changed: {} }; continue; }
    if (!B) { out[id] = { dropped: true, added: [], removed: A.rows.map(r => r.rid), changed: {} }; continue; }
    const am = new Map(A.rows.map(r => [r.rid, r.v])), bm = new Map(B.rows.map(r => [r.rid, r.v]));
    const added = [...bm.keys()].filter(k => !am.has(k)), removed = [...am.keys()].filter(k => !bm.has(k)), changed = {};
    for (const [k, v] of bm) if (am.has(k)) { const o = am.get(k), cs = v.map((x, i) => keyOf([x]) !== keyOf([o[i]]) ? i : -1).filter(i => i >= 0); if (cs.length || A.cols.length !== B.cols.length) changed[k] = { cols: cs, old: o }; }
    if (added.length || removed.length || Object.keys(changed).length || A.cols.length !== B.cols.length) out[id] = { added, removed, changed, recols: A.cols.length !== B.cols.length };
  }
  return out;
}

const kindOf = src => { const T = tokens(src), w = T[0]?.u, w2 = T[1]?.u; if (w === 'WITH') { const sel = T.find(k => k.d === 0 && ['SELECT', 'INSERT', 'UPDATE', 'DELETE'].includes(k.u) && k !== T[0]); return sel?.u === 'SELECT' && !T.some(k => k.d === 0 && ['INSERT', 'UPDATE', 'DELETE'].includes(k.u)) ? 'SELECT' : 'WRITE'; } if (w === 'SELECT' || w === 'VALUES') return 'SELECT'; if (['BEGIN', 'START', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE'].includes(w)) return 'TX'; if (w === 'EXPLAIN') return 'EXPLAIN'; return 'WRITE'; };

/* The target table and WHERE of an UPDATE / DELETE (for the "rows matched" frame). */
function writeTarget(src) {
  const T = tokens(src); let m;
  if (T[0]?.u === 'UPDATE') { const t = T[1]; const name = T[2]?.v === '.' ? t.v + '.' + T[3].v : t.v; const w = T.findIndex(k => k.d === 0 && k.u === 'WHERE'); return { op: 'UPDATE', table: name, where: w >= 0 ? src.slice(T[w].e).replace(/\b(ORDER\s+BY|LIMIT)\b[\s\S]*$/i, '').trim() : '' }; }
  if (T[0]?.u === 'DELETE' && T[1]?.u === 'FROM') { const t = T[2]; const name = T[3]?.v === '.' ? t.v + '.' + T[4].v : t.v; const w = T.findIndex(k => k.d === 0 && k.u === 'WHERE'); return { op: 'DELETE', table: name, where: w >= 0 ? src.slice(T[w].e).replace(/\b(ORDER\s+BY|LIMIT)\b[\s\S]*$/i, '').trim() : '' }; }
  if ((m = src.match(/^\s*(?:INSERT|REPLACE)\s+(?:OR\s+\w+\s+)?INTO\s+([\w."]+)/i))) {
    const sel = T.findIndex((k, n) => k.d === 0 && k.u === 'SELECT' && n > 2);
    const withAt = T.findIndex((k, n) => k.d === 0 && k.u === 'WITH' && n > 2);
    return { op: 'INSERT', table: m[1].replace(/"/g, ''), select: sel >= 0 ? src.slice(T[withAt >= 0 && withAt < sel ? withAt : sel].s).replace(/\bON\s+(CONFLICT|DUPLICATE)\b[\s\S]*$/i, '').trim() : '' };
  }
  return null;
}

/* Run one statement and return its frames. state = { db, tx: null | { unc: Set<rowKey> } }. */
export function vizStatement(state, stmt) {
  const { db } = state, [sql] = translate(stmt.src), kind = kindOf(sql), F = [];
  const card = (S, id, marks = {}, extra = {}) => {
    const t = S[id]; if (!t) return null;
    return { id, name: id, schema: t.schema, cols: t.cols, more: t.more, count: t.count, tag: extra.tag || '', rows: t.rows.map(r => { const k = `T:${id}:${r.rid}`, m = marks[r.rid]; return { k, rid: r.rid, v: r.v, st: m?.st || (state.tx?.unc.has(k) ? 'unc' : ''), old: m?.old, cols: m?.cols, from: m?.from, note: m?.note }; }) };
  };
  const all = (S, marksBy = {}, only) => Object.keys(S).filter(id => !only || only.includes(id)).map(id => card(S, id, marksBy[id] || {}));
  if (kind === 'SELECT') {
    try { db.exec(sql); } catch (e) {
      return [{ kind: 'sel', stmt, clause: 'ERROR', title: 'Error: ' + String(e.message || e), expl: 'The database rejects this query before reading any rows' + (/ambiguous/i.test(e.message) ? ': a column name exists in more than one joined table, so it must be qualified (o.id or c.id). MySQL reports ERROR 1052.' : '.'), tables: [], error: String(e.message || e) }];
    }
    const frames = vizSelect(db, sql, stmt.src);
    return frames.map(f => ({ ...f, stmt }));
  }
  if (kind === 'EXPLAIN') {
    const r = q1(db, sql);
    return [{ kind: 'explain', stmt, clause: 'EXPLAIN', title: 'EXPLAIN QUERY PLAN', expl: 'SQLite’s plan for the query (the course engine is SQLite; MySQL’s EXPLAIN shows a table with type, key, rows and Extra instead, but SCAN ≈ type ALL and SEARCH … USING INDEX ≈ type ref/range).', res: { title: 'Plan', cols: r.columns, rows: r.values.map((v, n) => ({ k: 'P' + n, v, st: /SCAN/.test(v.join(' ')) ? 'drop' : 'keep' })) } }];
  }
  const before = snapshot(db), tgt = writeTarget(sql);
  if (kind === 'TX') {
    const w = tokens(sql)[0].u;
    if (w === 'BEGIN' || w === 'START') {
      db.run(sql); state.tx = { unc: new Set() };
      return [{ kind: 'write', stmt, clause: 'TX', title: 'START TRANSACTION', expl: 'A transaction begins: from now on changes are held as uncommitted (hatched) until COMMIT makes them durable, or ROLLBACK undoes them.', tables: all(before, {}, state.focus), tx: 'open' }];
    }
    db.run(sql);
    const after = snapshot(db), d = diff(before, after), unc = state.tx?.unc || new Set(); state.tx = null;
    if (w === 'COMMIT' || w === 'RELEASE') return [{ kind: 'write', stmt, clause: 'TX', title: 'COMMIT', expl: `COMMIT: ${unc.size} uncommitted row change${unc.size === 1 ? '' : 's'} become${unc.size === 1 ? 's' : ''} permanent and visible to every other session.`, tables: all(after, Object.fromEntries(Object.keys(after).map(id => [id, Object.fromEntries(after[id].rows.filter(r => unc.has(`T:${id}:${r.rid}`)).map(r => [r.rid, { st: 'keep' }]))])), state.focus), tx: 'commit' }];
    const marks = {};
    for (const [id, x] of Object.entries(d)) { marks[id] = {}; x.added.forEach(r => marks[id][r] = { st: 'new', note: 'restored' }); Object.entries(x.changed).forEach(([r, c]) => marks[id][r] = { st: 'chg', old: c.old, cols: c.cols, note: 'undone' }); }
    const gone = {}; for (const [id, x] of Object.entries(d)) if (x.removed.length) gone[id] = Object.fromEntries(x.removed.map(r => [r, { st: 'drop', note: 'undone' }]));
    return [
      { kind: 'write', stmt, clause: 'TX', title: 'ROLLBACK', expl: 'ROLLBACK: every change made since START TRANSACTION is undone, using the undo log.', tables: Object.keys({ ...before, ...after }).filter(id => !state.focus || state.focus.includes(id)).map(id => { const c = card(before, id, gone[id] || {}); return c || card(after, id); }).filter(Boolean), tx: 'rollback' },
      { kind: 'write', stmt, clause: 'TX', title: 'After ROLLBACK', expl: 'The tables are exactly as they were before the transaction started.', tables: all(after, marks, state.focus) },
    ];
  }
  // a write: show matched rows first, then run it
  if (tgt && (tgt.op === 'UPDATE' || tgt.op === 'DELETE') && before[tgt.table]) {
    let hit = [];
    try { hit = q1(db, `SELECT rowid FROM ${tgt.table.split('.').map(qi).join('.')}${tgt.where ? ' WHERE ' + tgt.where : ''}`).values.map(r => r[0]); } catch { /* where uses something odd: skip the scan frame */ }
    const unk = [];
    if (tgt.where) try { q1(db, `SELECT rowid, (${tgt.where}) FROM ${tgt.table.split('.').map(qi).join('.')}`).values.forEach(r => { if (r[1] === null) unk.push(r[0]); }); } catch { /* ignore */ }
    F.push({ kind: 'write', stmt, clause: tgt.op, title: `${tgt.op} ${tgt.table}: find the rows`, expl: `${tgt.where ? `WHERE ${tgt.where} matches` : 'No WHERE: every row matches,'} ${hit.length} row${hit.length === 1 ? '' : 's'} of ${tgt.table}.${unk.length ? ` ${unk.length} row${unk.length === 1 ? ' is' : 's are'} UNKNOWN (NULL) and not touched.` : ''}`, tables: all(before, { [tgt.table]: Object.fromEntries([...hit.map(r => [r, { st: 'scan' }]), ...unk.map(r => [r, { st: 'unknown', note: 'UNKNOWN' }])]) }, state.focus) });
  }
  let src = null;
  if (tgt?.op === 'INSERT' && tgt.select) {
    try { src = q1(db, tgt.select); } catch { src = null; }
    if (src) F.push({ kind: 'write', stmt, clause: 'INSERT', title: `INSERT … SELECT: the SELECT runs first`, expl: `The SELECT part produces ${src.values.length} row${src.values.length === 1 ? '' : 's'}; each becomes a new row of ${tgt.table}.`, tables: all(before, {}, state.focus), res: { title: 'SELECT result', cols: src.columns, rows: src.values.map((v, n) => ({ k: 'I' + n, v, st: 'new' })) } });
  }
  try { db.run(sql); }
  catch (e) {
    const msg = String(e.message || e);
    const why = /UNIQUE|PRIMARY/.test(msg) ? 'a duplicate key' : /NOT NULL/.test(msg) ? 'a NULL in a NOT NULL column' : /CHECK/.test(msg) ? 'a CHECK constraint' : /FOREIGN KEY/.test(msg) ? 'a foreign key (the referenced row does not exist, or child rows still point here)' : 'an error';
    F.push({ kind: 'write', stmt, clause: 'ERROR', title: 'Rejected: ' + msg, expl: `The statement hit ${why}. The whole statement is rolled back: no row was changed, even rows that were fine.`, tables: all(before, tgt && before[tgt.table] ? { [tgt.table]: Object.fromEntries(before[tgt.table].rows.map(r => [r.rid, { st: 'err' }])) } : {}, state.focus).map(t => t.id === tgt?.table ? t : t), error: msg });
    return F;
  }
  const after = snapshot(db), d = diff(before, after);
  const main = tgt?.table && d[tgt.table] ? [tgt.table] : Object.keys(d).slice(0, 1);
  const others = Object.keys(d).filter(id => !main.includes(id));
  const marksFor = ids => { const M = {}; for (const id of ids) { const x = d[id]; if (!x) continue; M[id] = {}; x.added.forEach((r, n) => { M[id][r] = { st: 'new', from: src ? ['I' + n] : null }; }); Object.entries(x.changed).forEach(([r, c]) => M[id][r] = { st: 'chg', old: c.old, cols: c.cols }); } return M; };
  const removedCards = ids => Object.keys({ ...before, ...after }).filter(id => !state.focus || state.focus.includes(id) || ids.includes(id)).map(id => {
    const x = d[id];
    if (x?.removed.length && ids.includes(id)) { const c = card(before, id, Object.fromEntries(x.removed.map(r => [r, { st: 'drop' }]))); return c; }
    return card(after, id, marksFor(ids)[id] || {}) || card(before, id);
  }).filter(Boolean);
  if (state.tx) for (const [id, x] of Object.entries(d)) { x.added.forEach(r => state.tx.unc.add(`T:${id}:${r}`)); Object.keys(x.changed).forEach(r => state.tx.unc.add(`T:${id}:${r}`)); }
  const count = id => d[id] ? [d[id].added.length && `${d[id].added.length} added`, d[id].removed.length && `${d[id].removed.length} removed`, Object.keys(d[id].changed).length && `${Object.keys(d[id].changed).length} changed`].filter(Boolean).join(', ') : 'nothing changed';
  const ddl = /^\s*(CREATE|DROP|ALTER)\b/i.test(sql);
  const title = ddl ? stmt.src.split('(')[0].trim().slice(0, 70) : `${tgt?.op || 'Write'} ${tgt?.table || ''}`;
  F.push({ kind: 'write', stmt, clause: tgt?.op || 'DDL', title, expl: ddl ? (Object.keys(d).length ? `Schema changed: ${Object.keys(d).map(id => d[id].created ? `${id} created` : d[id].dropped ? `${id} dropped` : `${id} changed`).join(', ')}.` : 'Done (no table rows changed; indexes, views and triggers are not drawn as tables).') : `${main.map(id => `${id}: ${count(id)}`).join('; ') || 'No rows changed.'}${state.tx ? ' (uncommitted until COMMIT)' : ''}`, tables: removedCards(main), res: F.find(f => f.res)?.res });
  if (others.length) {
    const why = others.map(id => { const fk = after[id]?.fks?.find(f => main.some(m => m.split('.').pop() === f.ref)) || before[id]?.fks?.find(f => main.some(m => m.split('.').pop() === f.ref)); return fk ? `${id} ${d[id].removed.length ? 'loses ' + d[id].removed.length + ' row(s)' : 'changes'} through FOREIGN KEY (${fk.col}) … ON DELETE ${fk.del}` : `${id}: ${count(id)} (written by a trigger)`; });
    F.push({ kind: 'write', stmt, clause: 'RIPPLE', title: 'Side effects', expl: `The change ripples to other tables: ${why.join('; ')}.`, tables: removedCards([...main, ...others]) });
  }
  if (Object.values(d).some(x => x.removed.length)) F.push({ kind: 'write', stmt, clause: tgt?.op || 'DDL', title: 'After ' + (tgt?.op || 'the change'), expl: 'The removed rows are gone.', tables: all(after, marksFor([]), state.focus) });
  return F;
}

/* Visualize a whole script on a database. Returns { frames, stmts } or throws NotViz. */
export function vizScript(db, script, opts = {}) {
  const stmts = splitStatements(script);
  if (!stmts.length) no('Nothing to run.');
  const state = { db, tx: null, focus: opts.focus || null }, frames = [];
  for (const s of stmts) {
    const fs = vizStatement(state, s);
    for (const f of fs) { if (frames.length >= MAXF) no(`More than ${MAXF} steps.`); frames.push(f); }
  }
  return { frames, stmts };
}
