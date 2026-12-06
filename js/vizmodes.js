// Scripted Visualizer modes. They are not parsed from your SQL: each scenario is a list of steps.
//  • sessions: two sessions (A and B) on one accounts table, run through a small InnoDB-style simulator
//    (row versions with commit order, read views per isolation level, S/X row locks, a range lock for
//    SERIALIZABLE, lock waits and deadlock detection). After the run, the committed transactions are replayed
//    in commit order on sql.js and the final table must match the simulator’s committed state.
//  • index: a B-tree drawn for users(age): full scan vs index seek vs covering index, next to SQLite’s real
//    EXPLAIN QUERY PLAN; the rows the tree walk finds must equal the query’s real result.
import { freshDb, translate } from './sqlcore.js';
import { NotViz } from './sqlviz.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- two sessions ---------------- */
const ACCOUNTS = `CREATE TABLE accounts (id INT PRIMARY KEY, owner VARCHAR(20) NOT NULL, balance INT NOT NULL);
INSERT INTO accounts VALUES (1, 'Ada', 100), (2, 'Grace', 50);`;
const R = (s, sql, op, why) => ({ s, sql, op, why });
const SCEN = {
  dirty: { t: 'Dirty read', steps: [
    R('B', 'START TRANSACTION;', ['begin']),
    R('B', 'UPDATE accounts SET balance = balance - 70 WHERE id = 1;', ['update', 1, b => b - 70], 'B changes Ada’s balance but has not committed: a new, uncommitted row version appears.'),
    R('A', 'START TRANSACTION;', ['begin']),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A reads Ada’s row while B’s change is still uncommitted.'),
    R('B', 'ROLLBACK;', ['rollback'], 'B changes its mind. Its version is thrown away.'),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A reads again.'),
    R('A', 'COMMIT;', ['commit']) ] },
  nonrepeat: { t: 'Non-repeatable read', steps: [
    R('A', 'START TRANSACTION;', ['begin']),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A reads Ada’s balance.'),
    R('B', 'START TRANSACTION;', ['begin']),
    R('B', 'UPDATE accounts SET balance = balance + 50 WHERE id = 1;', ['update', 1, b => b + 50], 'B updates the same row…'),
    R('B', 'COMMIT;', ['commit'], '…and commits.'),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A reads the same row again, inside the same transaction.'),
    R('A', 'COMMIT;', ['commit']) ] },
  phantom: { t: 'Phantom read', steps: [
    R('A', 'START TRANSACTION;', ['begin']),
    R('A', 'SELECT id, balance FROM accounts WHERE balance >= 50;', ['read', { min: 50 }], 'A reads every account with at least 50.'),
    R('B', 'START TRANSACTION;', ['begin']),
    R('B', "INSERT INTO accounts VALUES (3, 'Alan', 80);", ['insert', { id: 3, owner: 'Alan', balance: 80 }], 'B inserts a new row that matches A’s condition…'),
    R('B', 'COMMIT;', ['commit'], '…and commits.'),
    R('A', 'SELECT id, balance FROM accounts WHERE balance >= 50;', ['read', { min: 50 }], 'A runs the same query again.'),
    R('A', 'COMMIT;', ['commit']) ] },
  mvcc: { t: 'MVCC row versions', steps: [
    R('A', 'START TRANSACTION;', ['begin']),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A’s first read creates its read view (snapshot).'),
    R('B', 'UPDATE accounts SET balance = 120 WHERE id = 1;  -- autocommit', ['update', 1, () => 120, true], 'B updates and commits at once (autocommit). The old value moves to the undo log.'),
    R('B', 'UPDATE accounts SET balance = 140 WHERE id = 1;  -- autocommit', ['update', 1, () => 140, true], 'And again: now the row has a chain of three versions.'),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;', ['read', { id: 1 }], 'A reads again, walking back the version chain to what its read view may see.'),
    R('A', 'COMMIT;', ['commit']),
    R('A', 'SELECT balance FROM accounts WHERE id = 1;  -- new transaction', ['read', { id: 1 }, true], 'A new statement after COMMIT gets a new read view.') ] },
  deadlock: { t: 'Lock wait & deadlock', steps: [
    R('A', 'START TRANSACTION;', ['begin']),
    R('B', 'START TRANSACTION;', ['begin']),
    R('A', 'UPDATE accounts SET balance = balance - 10 WHERE id = 1;', ['update', 1, b => b - 10], 'A locks Ada’s row (exclusive lock) to move 10 from Ada to Grace.'),
    R('B', 'UPDATE accounts SET balance = balance - 5 WHERE id = 2;', ['update', 2, b => b - 5], 'At the same moment B locks Grace’s row to move 5 the other way.'),
    R('A', 'UPDATE accounts SET balance = balance + 10 WHERE id = 2;', ['update', 2, b => b + 10], 'A now needs Grace’s row, which B holds.'),
    R('B', 'UPDATE accounts SET balance = balance + 5 WHERE id = 1;', ['update', 1, b => b + 5], 'B now needs Ada’s row, which A holds.'),
    R('A', 'COMMIT;', ['commit']),
    R('B', '-- the application retries B’s whole transaction', ['note'], 'Fix: always lock rows in the same order (e.g. lowest id first), keep transactions short, and retry on error 1213.') ] },
};
export function scriptText(p, o = {}) {
  const S = SCEN[o.anomaly || p.anomaly], lvl = o.level || 'REPEATABLE READ';
  return `-- Scripted two-session scenario: ${S.t}\n-- Isolation level for both sessions: ${lvl}\n-- (choose the scenario and the level above; this text is the script, not editable input)\n\n` +
    S.steps.map(x => `-- ${x.s}: ${x.sql}`).join('\n');
}

function simulate(S, level) {
  const rows = new Map(); let cseq = 1;
  for (const [id, owner, balance] of [[1, 'Ada', 100], [2, 'Grace', 50]]) rows.set(id, [{ vals: { id, owner, balance }, tx: 0, cseq: 0 }]);
  const tx = { A: null, B: null }, locks = new Map(), ranges = [], frames = [], commits = [];
  let nextTx = 10, waits = {}, log = { A: [], B: [] }, sees = { A: null, B: null };
  const lk = id => { if (!locks.has(id)) locks.set(id, { X: null, S: new Set() }); return locks.get(id); };
  const visible = (t, s, v) => v.tx === t?.id || (s === 'READ UNCOMMITTED' ? true : v.cseq !== null && (s === 'READ COMMITTED' || !t || t.snap === null ? true : v.cseq <= t.snap));
  const readRow = (t, s, id) => { const vs = rows.get(id); for (let k = vs.length - 1; k >= 0; k--) if (vs[k].cseq !== null || vs[k].tx === t?.id || s === 'READ UNCOMMITTED') { if (visible(t, s, vs[k])) return { v: vs[k], k }; } return null; };
  const latest = id => rows.get(id).at(-1);
  const begin = n => { tx[n] = { id: nextTx++, snap: null, writes: [], name: n }; };
  const release = n => { for (const L of locks.values()) { if (L.X === n) L.X = null; L.S.delete(n); } for (let k = ranges.length - 1; k >= 0; k--) if (ranges[k].by === n) ranges.splice(k, 1); };
  const other = n => n === 'A' ? 'B' : 'A';
  const blocker = (n, op) => {
    if (op[0] === 'update') { const L = lk(op[1]); if (L.X && L.X !== n) return L.X; const s = [...L.S].find(x => x !== n); if (s) return s; }
    if (op[0] === 'insert') { const r = ranges.find(g => g.by !== n && op[1].balance >= g.min); if (r) return r.by; }
    if (op[0] === 'read' && level === 'SERIALIZABLE' && tx[n]) { const ids = [...rows.keys()].filter(id => op[1].id ? id === op[1].id : true); for (const id of ids) { const L = lk(id); if (L.X && L.X !== n) return L.X; } }
    return null;
  };
  const exec = (n, x) => {
    const op = x.op; let msg = '';
    if (op[0] === 'begin') { begin(n); msg = `${n} starts a transaction (${level}).`; }
    else if (op[0] === 'note') msg = '';
    else if (op[0] === 'read') {
      const auto = !tx[n] || op[2];
      const t = auto ? null : tx[n];
      if (t && t.snap === null && (level === 'REPEATABLE READ' || level === 'SERIALIZABLE')) t.snap = cseq - 1;
      const snapNow = t ? null : cseq - 1;
      const out = [];
      for (const id of [...rows.keys()].sort((a, b) => a - b)) {
        const r = t ? readRow(t, level, id) : (() => { const vs = rows.get(id); for (let k = vs.length - 1; k >= 0; k--) if (vs[k].cseq !== null && vs[k].cseq <= snapNow) return { v: vs[k], k }; return null; })();
        if (!r) continue;
        const v = r.v.vals; if (op[1].id && v.id !== op[1].id) continue; if (op[1].min !== undefined && !(v.balance >= op[1].min)) continue;
        out.push({ ...v, ver: r.k, unc: r.v.cseq === null && r.v.tx !== t?.id });
      }
      if (t && level === 'SERIALIZABLE') { for (const r of out) lk(r.id).S.add(n); if (op[1].min !== undefined) ranges.push({ by: n, min: op[1].min }); }
      sees[n] = out;
      msg = `${n} sees ${out.length ? out.map(r => `#${r.id} = ${r.balance}${r.unc ? ' (uncommitted!)' : ''}`).join(', ') : 'no rows'}.`;
    } else if (op[0] === 'update') {
      const auto = op[3]; if (auto) begin(n);
      const t = tx[n], L = lk(op[1]); L.X = n;
      const cur = latest(op[1]).vals;   // writes always act on the newest version (a locking read)
      rows.get(op[1]).push({ vals: { ...cur, balance: op[2](cur.balance) }, tx: t.id, cseq: null });
      t.writes.push(x.sql.replace(/\s*--.*$/, ''));
      msg = `${n} locks row #${op[1]} (X) and writes a new version: balance ${cur.balance} → ${op[2](cur.balance)}.`;
      if (auto) { commit(n); msg += ' Autocommit: committed at once.'; }
    } else if (op[0] === 'insert') {
      const t = tx[n]; rows.set(op[1].id, [{ vals: op[1], tx: t.id, cseq: null }]); lk(op[1].id).X = n; t.writes.push(x.sql);
      msg = `${n} inserts row #${op[1].id} (uncommitted).`;
    } else if (op[0] === 'commit') { msg = `${n} commits: its versions become visible to new read views and its locks are released.`; commit(n); }
    else if (op[0] === 'rollback') { rollback(n); msg = `${n} rolls back: its versions are removed and its locks released.`; }
    return msg;
  };
  const commit = n => { const t = tx[n]; if (!t) return; for (const vs of rows.values()) for (const v of vs) if (v.tx === t.id && v.cseq === null) v.cseq = cseq; if (t.writes.length) commits.push(t.writes); cseq++; release(n); tx[n] = null; };
  const rollback = n => { const t = tx[n]; if (!t) return; for (const [id, vs] of [...rows]) { const keep = vs.filter(v => !(v.tx === t.id && v.cseq === null)); if (keep.length) rows.set(id, keep); else rows.delete(id); } release(n); tx[n] = null; };
  const frame = (n, x, title, expl, cls = '') => frames.push({ kind: 'sess', clause: n === '-' ? 'END' : 'SESSION ' + n, title, expl, html: draw(n, x, cls), line: x?.line });
  const draw = (n, x, cls) => {
    const panel = s => `<div class="vsess ${waits[s] ? 'waiting' : ''} ${s === n ? 'on' : ''}"><div class="vdb-t">SESSION ${s} ${tx[s] ? `· tx ${tx[s].id} open${tx[s].snap !== null ? ` · read view @${tx[s].snap}` : ''}` : '· no transaction'}${waits[s] ? ' · ⏳ WAITING' : ''}</div>
      <ol>${log[s].map((l, k) => `<li class="${k === log[s].length - 1 && s === n ? 'cur' : ''} ${l.cls || ''}">${esc(l.sql)}</li>`).join('')}</ol>
      ${sees[s] ? `<div class="vsees"><small>LAST READ</small><table><tr><th>id</th><th>balance</th></tr>${sees[s].map(r => `<tr class="${r.unc ? 'st-unc' : ''}"><td>${r.id}</td><td>${r.balance}${r.unc ? ' <small>dirty</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="2">no rows</td></tr>'}</table></div>` : ''}</div>`;
    const tbl = `<div class="vtbl vmvcc"><div class="vt">accounts <small>row versions, newest first · 🔒 = lock</small></div><table><tr><th>id</th><th>owner</th><th>versions (balance · writer · committed@)</th><th>locks</th></tr>${[...rows.keys()].sort((a, b) => a - b).map(id => { const L = lk(id); return `<tr><td>${id}</td><td>${esc(latest(id).vals.owner)}</td><td>${[...rows.get(id)].reverse().map((v, k) => `<span class="vver ${v.cseq === null ? 'unc' : ''} ${k ? 'old' : ''}">${v.vals.balance}<small>${v.tx ? 'tx ' + v.tx : 'seed'}${v.cseq === null ? ' · uncommitted' : ' · @' + v.cseq}</small></span>`).join('')}</td><td>${L.X ? `🔒X ${L.X}` : ''}${[...L.S].map(s => ` 🔒S ${s}`).join('')}${ranges.filter(r => id === [...rows.keys()][0]).length ? '' : ''}</td></tr>`; }).join('')}</table>${ranges.length ? `<div class="vmore">range lock: ${ranges.map(r => `${r.by} holds balance ≥ ${r.min} (next-key)`).join('; ')}</div>` : ''}</div>`;
    return `<div class="vsessions ${cls}">${panel('A')}${tbl}${panel('B')}</div>`;
  };
  frame('-', null, `${S.t} · ${level}`, 'Two sessions share one accounts table. Step through to see what each one reads, which row versions exist, and who holds which lock.');
  const pending = [];
  const tryRun = (n, x) => {
    const b = blocker(n, x.op);
    if (b) {
      waits[n] = b; log[n].push({ sql: x.sql, cls: 'wait' });
      if (waits[b] === n) {   // deadlock: the requester is the victim
        frame(n, x, 'Deadlock detected', `${n} waits for ${b}, and ${b} already waits for ${n}: a cycle. InnoDB picks a victim (here ${n}), rolls it back with error 1213 (ER_LOCK_DEADLOCK), and the other transaction continues.`, 'deadlock');
        rollback(n); delete waits[n]; log[n].push({ sql: 'ERROR 1213: Deadlock found; transaction rolled back', cls: 'err' }); sees[n] = null;
        const p = pending.findIndex(q => q.n === b); if (p >= 0) { const q = pending.splice(p, 1)[0]; delete waits[b]; log[b].at(-1).cls = ''; const m = exec(b, q.x); frame(b, q.x, `${b} gets the lock and continues`, m); }
        return;
      }
      pending.push({ n, x });
      frame(n, x, `${n}: ${x.sql}`, `${x.why ? x.why + ' ' : ''}${n} must wait: ${b} holds a lock it needs (lock wait; after innodb_lock_wait_timeout, 50 s by default, it would fail with error 1205).`);
      return;
    }
    log[n].push({ sql: x.sql }); const m = exec(n, x);
    frame(n, x, `${n}: ${x.sql}`, [x.why, m].filter(Boolean).join(' '));
    if (x.op[0] === 'commit' || x.op[0] === 'rollback') for (let k = 0; k < pending.length; k++) { const q = pending[k]; if (!blocker(q.n, q.x.op)) { pending.splice(k--, 1); delete waits[q.n]; log[q.n].at(-1).cls = ''; const m2 = exec(q.n, q.x); frame(q.n, q.x, `${q.n} gets the lock and continues`, `${q.x.sql} now runs. ${m2}`); } }
  };
  S.steps.forEach((x, k) => {
    x.line = 5 + k;
    if (pending.some(q => q.n === x.s)) { pending.push({ n: x.s, x }); return; }   // a blocked session queues its next statement
    if (!tx[x.s] && x.op[0] !== 'begin' && x.op[0] !== 'note' && !x.op[2] && !x.op[3] && x.op[0] !== 'read') return;   // victim’s later statements are skipped
    tryRun(x.s, x);
  });
  const summary = { dirty: { 'READ UNCOMMITTED': 'A saw 30, a value that was never committed: a dirty read.', other: 'A never saw B’s uncommitted 30: from READ COMMITTED up, uncommitted versions are invisible.' }, nonrepeat: { 'READ UNCOMMITTED': 'A read 100, then 150 in the same transaction: a non-repeatable read.', 'READ COMMITTED': 'A read 100, then 150 in the same transaction: a non-repeatable read (each statement gets a fresh read view).', 'REPEATABLE READ': 'A read 100 both times: its read view was fixed at its first read (InnoDB’s default level).', SERIALIZABLE: 'A’s read took a shared lock, so B had to wait until A committed: no anomaly, less concurrency.' }, phantom: { 'READ UNCOMMITTED': 'A’s second read returned a new row: a phantom.', 'READ COMMITTED': 'A’s second read returned a new row: a phantom.', 'REPEATABLE READ': 'No phantom for A’s plain reads: InnoDB serves them from the snapshot (a locking read, FOR UPDATE, would see the newest rows and take next-key locks).', SERIALIZABLE: 'A’s read locked the range (next-key lock), so B’s INSERT waited until A committed.' }, mvcc: { other: 'Readers never block writers: A kept reading the version its read view allowed, reconstructed from the undo log, while B committed twice.', 'READ UNCOMMITTED': 'At READ UNCOMMITTED there is no read view: A simply reads the newest version.', 'READ COMMITTED': 'At READ COMMITTED each statement gets a fresh read view, so A’s second read already saw 140.' }, deadlock: { other: 'B was the deadlock victim and was rolled back; A finished. Lock rows in one global order to avoid the cycle.' } }[Object.keys(SCEN).find(k => SCEN[k] === S)];
  frame('-', null, 'Summary', summary[level] || summary.other || '');
  return { frames, commits, rows, finalCommitted: () => [...rows.entries()].map(([id, vs]) => { for (let k = vs.length - 1; k >= 0; k--) if (vs[k].cseq !== null) return vs[k].vals; return null; }).filter(Boolean).sort((a, b) => a.id - b.id) };
}

function buildSessions(p, SQL, o) {
  const level = o.level || 'REPEATABLE READ', S = SCEN[o.anomaly || p.anomaly];
  const sim = simulate(S, level);
  // check: replay the committed transactions in commit order on the real engine
  const db = new SQL.Database();
  try {
    db.run(ACCOUNTS);
    for (const w of sim.commits) db.run(w.join('\n'));
    const real = db.exec('SELECT id, owner, balance FROM accounts ORDER BY id')[0].values;
    const mine = sim.finalCommitted().map(r => [r.id, r.owner, r.balance]);
    if (JSON.stringify(real) !== JSON.stringify(mine)) throw new NotViz('The scenario’s committed state does not match the database replay.');
  } finally { db.close(); }
  const fr = sim.frames; fr.note = `Scripted scenario at ${level}; final committed state checked by replaying the committed transactions on SQLite.`;
  return fr;
}

/* ---------------- index mode ---------------- */
const USERS = `CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(20) NOT NULL, age INT NOT NULL, city VARCHAR(20));
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 27)
INSERT INTO users SELECT i, 'user' || i, 20 + (i * 7) % 23, CASE i % 3 WHEN 0 THEN 'Leeds' WHEN 1 THEN 'Paris' ELSE 'Oslo' END FROM n;`;
const IDX_STEPS = [
  ['scan', `SELECT id, name, age FROM users WHERE age = 30;`],
  ['create', `CREATE INDEX ix_users_age ON users (age);`],
  ['seek', `SELECT id, name, age FROM users WHERE age = 30;`],
  ['cover', `SELECT id, age FROM users WHERE age BETWEEN 30 AND 33;`],
];
function buildIndex(p, SQL) {
  const db = freshDb(SQL); db.run(translate(USERS)[0]);
  const F = [];
  try {
    const users = db.exec('SELECT id, name, age, city FROM users ORDER BY id')[0].values;
    const plan = sql => db.exec('EXPLAIN QUERY PLAN ' + sql)[0].values.map(r => r[3]).join(' · ');
    const real = sql => (db.exec(sql)[0]?.values || []).map(r => r.join('|')).sort().join(',');
    // B-tree over (age, id): leaves of 3 entries, internal nodes of up to 3 children
    const entries = users.map(r => ({ age: r[2], id: r[0] })).sort((a, b) => a.age - b.age || a.id - b.id);
    const leaves = []; for (let k = 0; k < entries.length; k += 3) leaves.push(entries.slice(k, k + 3));
    const mids = []; for (let k = 0; k < leaves.length; k += 3) mids.push(leaves.slice(k, k + 3).map((l, j) => ({ leaf: k + j, min: l[0].age })));
    const root = mids.map((m, k) => ({ mid: k, min: m[0].min }));
    const tableHTML = (hit = {}) => `<div class="vtbl"><div class="vt">users <small>clustered by id (the table itself)</small><small class="vcount">${users.length} rows</small></div><table><tr><th>🔑 id</th><th>name</th><th>age</th><th>city</th></tr>${users.map(r => `<tr data-k="U${r[0]}" class="st-${hit[r[0]] || 'none'}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>`;
    const treeHTML = (on = {}) => `<div class="vtree"><div class="vdb-t">INDEX ix_users_age (age) · B+tree · leaves hold (age, id)</div>
      <div class="vlevel">${root.map((r, k) => `<span class="vpage ${on.root ? 'hit' : ''}">${k ? r.min : '−∞'}</span>`).join('')}</div>
      <div class="vlevel">${mids.map((m, k) => `<span class="vpage ${on.mid?.includes(k) ? 'hit' : ''}">${m.map((c, j) => j ? c.min : '·').join(' | ')}</span>`).join('')}</div>
      <div class="vlevel leaves">${leaves.map((l, k) => `<span class="vpage ${on.leaf?.includes(k) ? 'hit' : ''}">${l.map(e => `<b data-k="E${e.id}" class="${on.ent?.includes(e.id) ? 'hit' : ''}">${e.age}<small>·${e.id}</small></b>`).join('')}</span>`).join('<i>→</i>')}</div></div>`;
    const planHTML = sql => `<div class="vtbl vres"><div class="vt">EXPLAIN QUERY PLAN (SQLite, real)</div><div class="vmore" style="color:var(--text)">${esc(plan(sql))}</div><div class="vmore">MySQL’s EXPLAIN shows the same idea as columns: SCAN ≈ type=ALL, SEARCH … USING INDEX ≈ type=ref/range with key=ix_users_age, COVERING INDEX ≈ Extra: Using index.</div></div>`;
    const fr = (n, clause, title, expl, html, links) => F.push({ kind: 'idx', clause, title, expl, html: `<div class="vidx">${html}</div>`, links, line: 5 + n });
    const [, scanSql] = IDX_STEPS[0], want = 30;
    const match = users.filter(r => r[2] === want).map(r => r[0]);
    for (let k = 0; k < users.length; k += 9) {
      const hit = {}; users.forEach((r, j) => { if (j < k + 9) hit[r[0]] = j >= k ? (r[2] === want ? 'match' : 'scan') : (r[2] === want ? 'match' : 'drop'); });
      fr(1, 'SCAN', 'No index: full table scan', `Without an index on age, the database must read every row and test age = 30. Rows ${k + 1}–${Math.min(k + 9, users.length)} of ${users.length}.`, planHTML(scanSql) + tableHTML(hit));
    }
    if (real(scanSql) !== users.filter(r => r[2] === want).map(r => [r[0], r[1], r[2]].join('|')).sort().join(',')) throw new NotViz('scan mismatch');
    fr(1, 'SCAN', `Full scan done: ${users.length} rows read, ${match.length} match`, 'The cost grows with the table: at 10 million rows this is 10 million row reads for a handful of results.', planHTML(scanSql) + tableHTML(Object.fromEntries(users.map(r => [r[0], r[2] === want ? 'keep' : 'drop']))));
    db.run(IDX_STEPS[1][1]);
    fr(2, 'INDEX', 'CREATE INDEX ix_users_age ON users (age)', 'The index is a separate B+tree sorted by age. Each leaf entry stores the age and the primary key (id): in InnoDB a secondary index points to the row through the primary key. Leaves are linked left to right for range scans.', treeHTML() + tableHTML());
    // seek
    const seekSql = IDX_STEPS[2][1];
    const midK = Math.max(0, root.findLastIndex(r => r.min <= want - 0.5) ); const leafHit = leaves.map((l, k) => l.some(e => e.age === want) ? k : -1).filter(k => k >= 0);
    const firstLeaf = leafHit[0] ?? 0, mid = Math.floor(firstLeaf / 3);
    fr(3, 'SEEK', 'Index seek: start at the root', `To find age = 30 the database compares 30 with the root’s separator keys and follows one child pointer.`, planHTML(seekSql) + treeHTML({ root: true }) + tableHTML());
    fr(3, 'SEEK', 'Index seek: one internal node', `It follows the pointer down one level: still only one page per level (a real B+tree is 3–4 levels deep even for millions of rows).`, planHTML(seekSql) + treeHTML({ root: true, mid: [mid] }) + tableHTML());
    const ents = entries.filter(e => e.age === want).map(e => e.id);
    fr(3, 'SEEK', 'Index seek: the leaf entries', `In the leaf it finds every entry with age = 30 (${ents.length}), reading the linked leaves while the key still matches.`, planHTML(seekSql) + treeHTML({ root: true, mid: [mid], leaf: leafHit, ent: ents }) + tableHTML());
    fr(3, 'SEEK', 'Lookup: fetch each row by primary key', `name is not in the index, so for each entry it looks the row up in the table by id (one more B-tree search each). ${ents.length} rows read instead of ${users.length}.`, planHTML(seekSql) + treeHTML({ root: true, mid: [mid], leaf: leafHit, ent: ents }) + tableHTML(Object.fromEntries(ents.map(id => [id, 'match']))), ents.map(id => [`E${id}`, `U${id}`]));
    if (real(seekSql) !== ents.map(id => { const r = users.find(u => u[0] === id); return [r[0], r[1], r[2]].join('|'); }).sort().join(',')) throw new NotViz('seek mismatch');
    // covering range
    const covSql = IDX_STEPS[3][1];
    const rng = entries.filter(e => e.age >= 30 && e.age <= 33), rl = leaves.map((l, k) => l.some(e => e.age >= 30 && e.age <= 33) ? k : -1).filter(k => k >= 0);
    fr(4, 'COVER', 'Covering index: range scan on the leaves', `SELECT id, age needs only columns the index already has (age, and id as the row pointer). The database seeks to 30, walks the linked leaves to 33 (${rng.length} entries) and never touches the table.`, planHTML(covSql) + treeHTML({ root: true, mid: [...new Set(rl.map(k => Math.floor(k / 3)))], leaf: rl, ent: rng.map(e => e.id) }) + tableHTML());
    if (real(covSql) !== rng.map(e => [e.id, e.age].join('|')).sort().join(',')) throw new NotViz('covering mismatch');
    fr(4, 'END', 'Summary', `Scan: ${users.length} row reads. Seek: ${3 + ents.length * 2} page/row reads. Covering: leaf pages only. Indexes cost space and slow every INSERT/UPDATE/DELETE on the indexed columns, so add the ones your queries need. Each result above was checked against the real query.`, planHTML(covSql) + treeHTML() + tableHTML());
  } finally { db.close(); }
  F.note = 'Scripted index walk; every result checked against the real query on SQLite.';
  return F;
}
const INDEX_TEXT = `-- Scripted index scenario on a 27-row users table:\n${USERS}\n\n${IDX_STEPS.map(([, s]) => s).join('\n')}`;

export function build(p, SQL, o = {}) { return p.mode === 'index' ? buildIndex(p, SQL) : buildSessions(p, SQL, o); }
export const scriptTextFor = scriptText;
const _st = scriptText;
export { _st as sessionsText };
export function textFor(p, o) { return p.mode === 'index' ? INDEX_TEXT : scriptText(p, o); }
export const SCENARIOS = Object.keys(SCEN);
