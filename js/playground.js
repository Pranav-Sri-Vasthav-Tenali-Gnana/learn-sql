// Playground: a real SQL engine in the browser (SQLite compiled to WebAssembly via sql.js), preloaded with a
// shop database and a light MySQL-compatibility layer, plus a row-by-row join visualizer.
import { SQL_TASKS, JOIN_TASKS } from './tasks.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/`(.+?)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const TOOLS = [['sql', 'SQL editor'], ['joins', 'Join visualizer']];
const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/';

export function renderPlayground(view, tool = 'sql') {
  if (!TOOLS.some(t => t[0] === tool)) tool = 'sql';
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Playground</h1>
    <p class="note">Write real SQL against a sample shop database that lives in your browser. Break anything; <b>Reset database</b> restores it. Lessons use MySQL syntax; this engine is SQLite, and common MySQL-only syntax is translated for you (the translator tells you what it changed). New here? Read <a href="#/cheatsheets/guide-playground" style="color:var(--acc)">How to use the Playground</a>.</p>
    <div class="ptabs">${TOOLS.map(([id, t]) => `<a class="btn ${id === tool ? 'on' : ''}" href="#/playground/${id}">${t}</a>`).join('')}</div>
    <div id="tool"></div></div>`;
  ({ sql: sqlEditor, joins: joinViz })[tool](view.querySelector('#tool'));
}

/* ---------- sample database ---------- */
const SEED = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE, city TEXT, joined_at TEXT NOT NULL);
CREATE TABLE products  (id INTEGER PRIMARY KEY, sku TEXT UNIQUE NOT NULL, name TEXT NOT NULL, category TEXT NOT NULL, price NUMERIC NOT NULL CHECK (price > 0));
CREATE TABLE orders    (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), ordered_at TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('pending','paid','shipped','cancelled')));
CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL REFERENCES products(id), qty INTEGER NOT NULL CHECK (qty > 0), unit_price NUMERIC NOT NULL, PRIMARY KEY (order_id, product_id));
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept TEXT NOT NULL, salary INTEGER NOT NULL, manager_id INTEGER REFERENCES employees(id), hired_at TEXT NOT NULL);
INSERT INTO customers VALUES
 (1,'Ada Lovelace','ada@example.com','London','2025-01-14'),(2,'Grace Hopper','grace@example.com','New York','2025-02-03'),
 (3,'Alan Turing','alan@example.com','London','2025-02-20'),(4,'Katherine Johnson','kj@example.com','Hampton','2025-03-11'),
 (5,'Linus Torvalds','linus@example.com','Portland','2025-04-02'),(6,'Margaret Hamilton',NULL,'Boston','2025-05-19');
INSERT INTO products VALUES
 (1,'DSK-0001','Standing desk','furniture',499.00),(2,'CHR-0002','Office chair','furniture',249.00),(3,'LMP-0003','Desk lamp','lighting',39.90),
 (4,'MON-0004','27" monitor','electronics',329.00),(5,'KBD-0005','Mechanical keyboard','electronics',119.00),(6,'CBL-0006','USB-C cable','electronics',12.50),
 (7,'PLT-0007','Plant pot','decor',18.00);
INSERT INTO orders VALUES
 (101,1,'2025-06-01 10:15:00','shipped'),(102,1,'2025-06-20 18:40:00','paid'),(103,2,'2025-06-21 09:05:00','shipped'),
 (104,3,'2025-07-02 14:30:00','cancelled'),(105,2,'2025-07-15 11:00:00','pending'),(106,4,'2025-07-16 16:45:00','paid'),
 (107,1,'2025-08-03 08:20:00','shipped'),(108,5,'2025-08-09 21:10:00','paid');
INSERT INTO order_items VALUES
 (101,1,1,479.00),(101,3,2,39.90),(102,5,1,119.00),(102,6,3,12.50),(103,4,2,329.00),(103,6,2,12.50),(104,2,1,249.00),
 (105,7,4,18.00),(106,1,1,499.00),(106,2,1,249.00),(106,3,1,39.90),(107,4,1,315.00),(108,5,2,119.00),(108,6,1,12.50);
INSERT INTO employees VALUES
 (1,'Maya','Exec',250000,NULL,'2019-01-07'),(2,'Omar','Engineering',180000,1,'2019-06-01'),(3,'Lena','Sales',150000,1,'2020-02-17'),
 (4,'Ravi','Engineering',140000,2,'2021-03-08'),(5,'Mei','Engineering',145000,2,'2021-09-13'),(6,'Tom','Engineering',120000,4,'2023-01-09'),
 (7,'Ines','Sales',98000,3,'2023-05-22'),(8,'Kofi','Sales',98000,3,'2024-02-05'),(9,'Sara','Engineering',120000,4,'2024-07-01');
`;

const EXAMPLES = [
  ['Basics', 'SELECT name, city FROM customers\nWHERE city = \'London\'\nORDER BY name;'],
  ['INNER JOIN', 'SELECT o.id AS order_id, c.name, o.status\nFROM orders AS o\nINNER JOIN customers AS c ON c.id = o.customer_id\nORDER BY o.id;'],
  ['LEFT JOIN', '-- every customer, even those with no orders\nSELECT c.name, COUNT(o.id) AS orders\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nGROUP BY c.id, c.name\nORDER BY orders DESC;'],
  ['Anti-join', '-- customers who never ordered\nSELECT c.name\nFROM customers AS c\nWHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id);'],
  ['GROUP BY', 'SELECT p.category,\n       SUM(oi.qty * oi.unit_price) AS revenue,\n       COUNT(DISTINCT oi.order_id) AS orders\nFROM order_items AS oi\nJOIN products AS p ON p.id = oi.product_id\nJOIN orders AS o ON o.id = oi.order_id\nWHERE o.status <> \'cancelled\'\nGROUP BY p.category\nHAVING revenue > 100\nORDER BY revenue DESC;'],
  ['Fan-out bug', '-- WRONG: joining two child tables multiplies rows\nSELECT c.name, COUNT(*) AS rows_after_join\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY c.name;'],
  ['Window rank', 'SELECT name, dept, salary,\n       RANK()       OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS dense\nFROM employees;'],
  ['Running total', 'WITH totals AS (\n  SELECT order_id, SUM(qty * unit_price) AS total\n  FROM order_items GROUP BY order_id\n)\nSELECT o.id, o.ordered_at, t.total,\n       SUM(t.total) OVER (ORDER BY o.ordered_at\n                          ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_revenue\nFROM orders o JOIN totals t ON t.order_id = o.id\nORDER BY o.ordered_at;'],
  ['Recursive CTE', 'WITH RECURSIVE chain AS (\n  SELECT id, name, manager_id, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, c.depth + 1\n  FROM employees e JOIN chain c ON e.manager_id = c.id\n)\nSELECT depth, name FROM chain ORDER BY depth, name;'],
  ['Self join', 'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;'],
  ['MySQL DDL', '-- MySQL syntax: translated automatically for this engine\nCREATE TABLE coupons (\n  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n  code VARCHAR(20) NOT NULL UNIQUE,\n  percent_off TINYINT NOT NULL,\n  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\nINSERT INTO coupons (code, percent_off) VALUES (\'WELCOME10\', 10), (\'VIP20\', 20);\nSELECT * FROM coupons;'],
  ['Index + plan', 'CREATE INDEX ix_orders_customer ON orders(customer_id);\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 1;'],
  ['Transaction', 'START TRANSACTION;\nUPDATE products SET price = ROUND(price * 0.9, 2) WHERE category = \'electronics\';\nSELECT name, price FROM products WHERE category = \'electronics\';\nROLLBACK;\nSELECT name, price FROM products WHERE category = \'electronics\';'],
];

/* MySQL → SQLite translation for common syntax. Returns [sql, notes]. */
function translate(sql) {
  const notes = [];
  const rep = (re, to, note) => { if (re.test(sql)) { sql = sql.replace(re, to); notes.push(note); } };
  rep(/\bINT(?:EGER)?(\s+UNSIGNED)?\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY', 'INT AUTO_INCREMENT PRIMARY KEY → INTEGER PRIMARY KEY (SQLite auto-assigns rowids)');
  rep(/\s+AUTO_INCREMENT\b/gi, '', 'removed AUTO_INCREMENT');
  rep(/\bUNSIGNED\b/gi, '', 'removed UNSIGNED (SQLite has no unsigned types)');
  rep(/\)\s*ENGINE\s*=\s*\w+[^;]*/gi, ')', 'removed ENGINE=… / table options');
  rep(/\bSTART\s+TRANSACTION\b/gi, 'BEGIN', 'START TRANSACTION → BEGIN');
  rep(/^\s*SHOW\s+TABLES\s*;?/gim, "SELECT name AS table_name FROM sqlite_master WHERE type='table' ORDER BY name;", 'SHOW TABLES → sqlite_master query');
  rep(/^\s*(?:DESCRIBE|DESC)\s+(\w+)\s*;?/gim, 'PRAGMA table_info($1);', 'DESCRIBE t → PRAGMA table_info(t)');
  rep(/\bEXPLAIN\s+(?!QUERY\s+PLAN)(?:ANALYZE\s+|FORMAT\s*=\s*\w+\s+)?(SELECT|WITH|UPDATE|DELETE)/gi, 'EXPLAIN QUERY PLAN $1', 'EXPLAIN → EXPLAIN QUERY PLAN (SQLite plan format differs from MySQL)');
  rep(/`([^`]+)`/g, '"$1"', 'backtick identifiers → double quotes');
  return [sql, notes];
}

function addMysqlFunctions(db) {
  const fmt = (d, f) => {
    const dt = new Date(String(d).replace(' ', 'T') + (String(d).length <= 10 ? 'T00:00:00' : ''));
    if (isNaN(dt)) return null;
    const p = n => String(n).padStart(2, '0');
    const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return String(f).replace(/%([YymdHisMbeD%])/g, (_, c) => ({ Y: dt.getFullYear(), y: p(dt.getFullYear() % 100), m: p(dt.getMonth() + 1), d: p(dt.getDate()), e: dt.getDate(), H: p(dt.getHours()), i: p(dt.getMinutes()), s: p(dt.getSeconds()), M: M[dt.getMonth()], b: M[dt.getMonth()].slice(0, 3), D: dt.getDate(), '%': '%' }[c]));
  };
  const day = d => Math.floor(new Date(String(d).slice(0, 10) + 'T00:00:00Z') / 86400000);
  db.create_function('NOW', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
  db.create_function('CURDATE', () => new Date().toISOString().slice(0, 10));
  db.create_function('DATE_FORMAT', fmt);
  db.create_function('DATEDIFF', (a, b) => (a == null || b == null) ? null : day(a) - day(b));
  db.create_function('YEAR', d => d == null ? null : +String(d).slice(0, 4));
  db.create_function('MONTH', d => d == null ? null : +String(d).slice(5, 7));
  db.create_function('DAY', d => d == null ? null : +String(d).slice(8, 10));
  db.create_function('GREATEST', (...a) => a.some(x => x == null) ? null : a.reduce((x, y) => x > y ? x : y));
  db.create_function('LEAST', (...a) => a.some(x => x == null) ? null : a.reduce((x, y) => x < y ? x : y));
  db.create_function('CONCAT_WS', (sep, ...a) => a.filter(x => x != null).join(sep));
}

let SQLPromise = null;
function loadSqlJs() {
  if (!SQLPromise) SQLPromise = new Promise((resolve, reject) => {
    if (window.initSqlJs) return resolve(window.initSqlJs({ locateFile: f => SQLJS + f }));
    const s = document.createElement('script');
    s.src = SQLJS + 'sql-wasm.js';
    s.onload = () => window.initSqlJs({ locateFile: f => SQLJS + f }).then(resolve, reject);
    s.onerror = () => reject(new Error('Could not load the SQL engine (sql.js from cdnjs). Check your connection.'));
    document.head.appendChild(s);
  });
  return SQLPromise;
}

function freshDb(SQL) {
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(SEED);
  addMysqlFunctions(db);
  return db;
}


/* ---------- result comparison for practice tasks ---------- */
const norm = v => v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);
function sameResult(a, b, ordered) {
  if (!a && !b) return [true, 'Correct: both return 0 rows.'];
  if (!a) return [false, `Your query returned 0 rows; the expected result has ${b.values.length}.`];
  if (!b) return [false, `The expected result has 0 rows; yours has ${a.values.length}.`];
  if (a.columns.length !== b.columns.length) return [false, `You returned ${a.columns.length} column(s); the expected result has ${b.columns.length} (${b.columns.join(', ')}).`];
  if (a.values.length !== b.values.length) return [false, `You returned ${a.values.length} row(s); the expected result has ${b.values.length}.`];
  const rows = r => r.values.map(x => x.map(norm).join('\u0001'));
  const ra = rows(a), rb = rows(b);
  if (!ordered) { ra.sort(); rb.sort(); }
  const bad = ra.findIndex((x, i) => x !== rb[i]);
  if (bad >= 0) return [false, ordered && [...ra].sort().join() === [...rb].sort().join() ? 'Right rows, wrong order. Check your ORDER BY.' : 'Same shape, but some values differ. Compare with the solution row by row.'];
  return [true, `Correct: ${a.values.length} row(s), ${a.columns.length} column(s) match.`];
}

const TKEY = 'joinery:tasks';
const solved = () => { try { return JSON.parse(localStorage.getItem(TKEY) || '{}'); } catch { return {}; } };
const markSolved = id => { const s = solved(); s[id] = Date.now(); try { localStorage.setItem(TKEY, JSON.stringify(s)); } catch { /* ignore */ } };

function sqlEditor(el) {
  el.innerHTML = `<div class="tool three"><div class="card ctl">
      <label>EXAMPLES</label><div id="ex" style="display:flex;flex-wrap:wrap;gap:6px">${EXAMPLES.map(([t], i) => `<button class="btn" data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <label>SCHEMA <span style="font-weight:400">click a table</span></label><div id="schema" class="note" style="font:12px/1.6 'IBM Plex Mono'">loading…</div>
      <button class="btn" id="reset" style="margin-top:8px">Reset database</button></div>
    <div class="card out">
      <textarea id="q" spellcheck="false" rows="10" aria-label="SQL query" class="sqlbox"></textarea>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn primary" id="run">Run ▶</button><span class="note">Ctrl/⌘ + Enter</span><span class="note" id="stat" style="margin-left:auto"></span></div>
      <div id="tr" class="note"></div><div id="res"></div></div>
    <div class="card side-panel" id="tasks"></div></div>`;
  const $ = s => el.querySelector(s);
  const q = $('#q');
  q.value = sessionStorage.getItem('joinery:sql') || EXAMPLES[1][1];
  let SQL = null, db = null;
  const schema = () => {
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name")[0]?.values.map(r => r[0]) || [];
    $('#schema').innerHTML = tables.map(t => { const cols = db.exec(`PRAGMA table_info("${t}")`)[0]?.values || []; const n = db.exec(`SELECT COUNT(*) FROM "${t}"`)[0].values[0][0]; return `<a href="javascript:void 0" data-t="${esc(t)}" style="color:var(--acc);font-weight:600">${esc(t)}</a> <span>(${n})</span><br>${cols.map(c => `&nbsp;&nbsp;${esc(c[1])} <span style="opacity:.6">${esc(c[2] || '')}${c[5] ? ' PK' : ''}</span>`).join('<br>')}`; }).join('<br>');
  };
  const table = r => `<div style="overflow:auto;max-height:340px;margin:8px 0"><table class="rtable" style="width:100%"><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.values.map(row => `<tr>${row.map(v => `<td>${v === null ? '<i style="opacity:.55">NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  let last = null;
  const run = () => {
    if (!db) return;
    sessionStorage.setItem('joinery:sql', q.value);
    const [sql, notes] = translate(q.value);
    $('#tr').innerHTML = notes.length ? `MySQL → SQLite: ${notes.map(esc).join(' · ')}` : '';
    const t0 = performance.now();
    try {
      const results = db.exec(sql);
      last = results[results.length - 1] || null;
      const ms = (performance.now() - t0).toFixed(1);
      const changed = /\b(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(sql) ? db.getRowsModified() : 0;
      $('#stat').textContent = `${results.length} result set${results.length === 1 ? '' : 's'} · ${ms} ms${changed ? ` · ${changed} row(s) changed by last statement` : ''}`;
      $('#res').innerHTML = results.length ? results.map(r => `<p class="note" style="margin:10px 0 0">${r.values.length} row${r.values.length === 1 ? '' : 's'}</p>${table(r)}`).join('') : '<p class="note">Statement executed. No rows returned.</p>';
      return true;
    } catch (e) {
      last = null;
      $('#stat').textContent = '';
      $('#res').innerHTML = `<div class="callout warn" style="margin-top:8px"><span class="ci">!</span><div><small>ERROR</small>${esc(e.message)}${/no such function: (IF|LEFT|RIGHT)/i.test(e.message) ? '<br>Tip: SQLite has no IF()/LEFT()/RIGHT() functions; use CASE WHEN … or SUBSTR().' : ''}${/within a transaction/i.test(e.message) ? '<br>Tip: a transaction is already open. Run <code>ROLLBACK;</code> (or <code>COMMIT;</code>) first, or press Reset database.' : ''}</div></div>`;
      return false;
    } finally { try { schema(); } catch { /* schema may be mid-transaction */ } }
  };
  $('#ex').onclick = e => { const b = e.target.closest('button'); if (b) { q.value = EXAMPLES[+b.dataset.i][1]; run(); } };
  $('#schema').onclick = e => { const a = e.target.closest('[data-t]'); if (a) { q.value = `SELECT * FROM ${a.dataset.t} LIMIT 20;`; run(); } };
  $('#run').onclick = run;
  q.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } };
  $('#reset').onclick = () => { if (SQL) { db.close(); db = freshDb(SQL); schema(); $('#res').innerHTML = '<p class="note">Database reset to the sample data.</p>'; } };

  /* practice panel */
  let cur = Math.max(0, SQL_TASKS.findIndex(t => t.id === sessionStorage.getItem('joinery:task')));
  const levels = [...new Set(SQL_TASKS.map(t => t.lv))];
  const drawTasks = (msg = '') => {
    const t = SQL_TASKS[cur], s = solved(), n = SQL_TASKS.filter(x => s[x.id]).length;
    sessionStorage.setItem('joinery:task', t.id);
    $('#tasks').innerHTML = `<div class="tp-head"><h3>PRACTICE</h3><span class="note">${n} / ${SQL_TASKS.length} done</span></div>
      <div class="bar"><i style="width:${n / SQL_TASKS.length * 100}%"></i></div>
      <div class="task">
        <div class="task-top"><span class="lvchip">${esc(t.lv)}</span><span class="note">Task ${cur + 1} of ${SQL_TASKS.length}</span>${s[t.id] ? '<span class="donechip">✓ done</span>' : ''}</div>
        <h4>${esc(t.t)}</h4><p>${md(t.goal)}</p>
        <div class="trylist"><small>TRY THIS, STEP BY STEP</small><ol>${t.tryit.map(x => `<li>${md(x)}</li>`).join('')}</ol></div>
        <div class="task-acts"><button class="btn" id="tLoad">Load starter</button>${t.explore ? '<button class="btn primary" id="tDone">Mark as explored</button>' : '<button class="btn primary" id="tCheck">Check my answer</button><button class="btn" id="tSol">Show solution</button>'}</div>
        <div id="tMsg">${msg}</div>
        <pre class="solution" id="tSolBox" hidden>${esc(t.sol || '')}</pre>
        <p class="note" style="margin:8px 0 0">Lesson: <a href="#/${t.lesson}/1" style="color:var(--acc)">${esc(t.lesson.replace(/-/g, ' '))}</a></p>
        <div class="task-nav"><button class="btn" id="tPrev" ${cur ? '' : 'disabled'}>← Prev</button><button class="btn" id="tNext" ${cur < SQL_TASKS.length - 1 ? '' : 'disabled'}>Next →</button></div>
      </div>
      <div class="tlist">${levels.map(lv => `<small>${esc(lv.toUpperCase())}</small>${SQL_TASKS.map((x, i) => x.lv !== lv ? '' : `<button class="${i === cur ? 'on' : ''} ${s[x.id] ? 'ok' : ''}" data-ti="${i}"><i>${s[x.id] ? '✓' : i + 1}</i>${esc(x.t)}</button>`).join('')}`).join('')}</div>`;
    $('#tLoad').onclick = () => { q.value = t.start; run(); q.focus(); };
    $('#tPrev').onclick = () => { cur--; drawTasks(); };
    $('#tNext').onclick = () => { cur++; drawTasks(); };
    $('#tasks').querySelector('.tlist').onclick = e => { const b = e.target.closest('[data-ti]'); if (b) { cur = +b.dataset.ti; drawTasks(); } };
    if (t.explore) $('#tDone').onclick = () => { markSolved(t.id); drawTasks('<div class="callout tip"><span class="ci">✓</span><div>Marked as explored. Press Reset database if you changed data.</div></div>'); };
    else {
      $('#tSol').onclick = () => { const b = $('#tSolBox'); b.hidden = !b.hidden; $('#tSol').textContent = b.hidden ? 'Show solution' : 'Hide solution'; };
      $('#tCheck').onclick = () => {
        if (!SQL) return;
        if (!run()) return drawTasks('<div class="callout warn"><span class="ci">!</span><div>Your query has an error. Fix it first (see the message under the editor).</div></div>');
        // Grade on fresh copies of the sample data, so earlier experiments (updates, open transactions) do not matter.
        const fresh = sql => { const ref = freshDb(SQL); try { const r = ref.exec(sql); return r[r.length - 1] || null; } finally { ref.close(); } };
        let mine; try { mine = fresh(translate(q.value)[0]); } catch (e) { return drawTasks(`<div class="callout warn"><span class="ci">!</span><div>${esc(e.message)}</div></div>`); }
        const [ok, why] = sameResult(mine, fresh(t.sol), t.order);
        if (ok) markSolved(t.id);
        drawTasks(`<div class="callout ${ok ? 'tip' : 'warn'}"><span class="ci">${ok ? '✓' : '!'}</span><div><small>${ok ? 'NICE' : 'NOT YET'}</small>${esc(why)}${ok ? '' : ' Use the “Try this” steps, or peek at the solution.'}</div></div>`);
      };
    }
  };
  drawTasks();

  $('#res').innerHTML = '<p class="note">Loading the SQL engine (≈1 MB, cached after the first visit)…</p>';
  loadSqlJs().then(S => { SQL = S; db = freshDb(SQL); schema(); run(); })
    .catch(e => { $('#res').innerHTML = `<div class="callout warn"><span class="ci">!</span><div>${esc(e.message)}</div></div>`; });
}

/* ---------- join visualizer ---------- */
const L0 = [[1, 'Ada'], [2, 'Grace'], [3, 'Alan'], [4, 'Katherine']];
const R0 = [[101, 1, 'shipped'], [102, 1, 'paid'], [103, 2, 'shipped'], [104, 9, 'pending']];
let L_ROWS = L0.map(r => [...r]), R_ROWS = R0.map(r => [...r]);
const JOINS = {
  inner: ['INNER JOIN', 'Only pairs where the ON condition is true. Customers without orders and orders without a customer disappear.'],
  left: ['LEFT JOIN', 'Every customer appears. Customers with no matching order get one row padded with NULLs on the right.'],
  right: ['RIGHT JOIN', 'Every order appears. Orders with no matching customer get NULLs on the customer side.'],
  full: ['FULL OUTER JOIN', 'Unmatched rows from both sides are kept. MySQL has no FULL JOIN: write a LEFT JOIN UNION ALL the unmatched part of a RIGHT JOIN.'],
  cross: ['CROSS JOIN', 'Every customer paired with every order, no condition: rows(left) × rows(right).'],
  semi: ['WHERE EXISTS (semi-join)', 'Each customer at most once, if at least one order matches. Extra matches never duplicate the customer.'],
  anti: ['WHERE NOT EXISTS (anti-join)', 'Customers with no matching order at all: “who never ordered?”'],
};
const SQLTEXT = {
  inner: 'SELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c\nINNER JOIN orders o\n  ON o.customer_id = c.id;',
  left: 'SELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id;',
  right: 'SELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c\nRIGHT JOIN orders o\n  ON o.customer_id = c.id;',
  full: '-- MySQL emulation of FULL OUTER JOIN\nSELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nUNION ALL\nSELECT c.id, c.name, o.id, o.status\nFROM customers c\nRIGHT JOIN orders o ON o.customer_id = c.id\nWHERE c.id IS NULL;',
  cross: 'SELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c\nCROSS JOIN orders o;',
  semi: 'SELECT c.id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id);',
  anti: 'SELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id);',
};

function plan(kind) {
  // Returns a list of animation frames: {l, r, match, out?, note}
  const F = [], out = [];
  const matchedR = new Set();
  const emit = row => { out.push(row); return row; };
  if (kind === 'right') {
    for (let ri = 0; ri < R_ROWS.length; ri++) {
      let any = false;
      for (let li = 0; li < L_ROWS.length; li++) {
        const m = L_ROWS[li][0] === R_ROWS[ri][1];
        F.push({ l: li, r: ri, match: m, out: m ? emit([...L_ROWS[li], R_ROWS[ri][0], R_ROWS[ri][2]]) : null, note: `order ${R_ROWS[ri][0]}.customer_id = ${R_ROWS[ri][1]} vs customer ${L_ROWS[li][0]} → ${m ? 'match' : 'no'}` });
        any ||= m;
      }
      if (!any) F.push({ l: -1, r: ri, pad: true, out: emit([null, null, R_ROWS[ri][0], R_ROWS[ri][2]]), note: `order ${R_ROWS[ri][0]} matched nothing → keep it, customer columns NULL` });
    }
    return F;
  }
  for (let li = 0; li < L_ROWS.length; li++) {
    let any = false;
    for (let ri = 0; ri < R_ROWS.length; ri++) {
      const m = kind === 'cross' || L_ROWS[li][0] === R_ROWS[ri][1];
      if (m) matchedR.add(ri);
      let o = null;
      if (m && ['inner', 'left', 'full', 'cross'].includes(kind)) o = emit([...L_ROWS[li], R_ROWS[ri][0], R_ROWS[ri][2]]);
      if (m && kind === 'semi' && !any) o = emit([...L_ROWS[li]]);
      F.push({ l: li, r: ri, match: m, out: o, note: kind === 'cross' ? `pair customer ${L_ROWS[li][0]} with order ${R_ROWS[ri][0]} (no condition)` : `customer ${L_ROWS[li][0]} vs order ${R_ROWS[ri][0]} (customer_id ${R_ROWS[ri][1]}) → ${m ? 'match' : 'no'}${m && kind === 'semi' && any ? ' (already kept: EXISTS needs only one)' : ''}` });
      any ||= m;
      if (m && (kind === 'semi' || kind === 'anti')) break;   // EXISTS stops at the first match
    }
    if (!any && (kind === 'left' || kind === 'full')) F.push({ l: li, r: -1, pad: true, out: emit([...L_ROWS[li], null, null]), note: `${L_ROWS[li][1]} matched nothing → keep, order columns NULL` });
    if (!any && kind === 'anti') F.push({ l: li, r: -1, pad: true, out: emit([...L_ROWS[li]]), note: `${L_ROWS[li][1]} has no order → kept by NOT EXISTS` });
    if (any && kind === 'anti') F.push({ l: li, r: -1, note: `${L_ROWS[li][1]} has an order → dropped` });
  }
  if (kind === 'full') R_ROWS.forEach((r, ri) => { if (!matchedR.has(ri)) F.push({ l: -1, r: ri, pad: true, out: emit([null, null, r[0], r[2]]), note: `order ${r[0]} never matched → keep, customer columns NULL` }); });
  return F;
}

// Venn diagram of which rows a join keeps. A = customers (left), B = orders (right).
function venn(kind) {
  if (kind === 'cross') {
    const cells = Array.from({ length: 12 }, (_, i) => `<rect x="${62 + (i % 4) * 26}" y="${26 + Math.floor(i / 4) * 26}" width="22" height="22" rx="4" fill="var(--acc)" opacity=".55"/>`).join('');
    return `<svg viewBox="0 0 220 120" class="venn" role="img" aria-label="cross join grid">${cells}<text x="110" y="114" text-anchor="middle">every left row × every right row</text></svg>`;
  }
  const on = { inner: [0, 1, 0], left: [1, 1, 0], right: [0, 1, 1], full: [1, 1, 1], semi: [0, 1, 0], anti: [1, 0, 0] }[kind];
  const f = x => x ? 'var(--acc)' : 'transparent';
  return `<svg viewBox="0 0 220 120" class="venn" role="img" aria-label="${kind} join venn diagram">
    <defs><clipPath id="vA"><circle cx="85" cy="55" r="45"/></clipPath>
      <mask id="vnoB"><rect width="220" height="120" fill="white"/><circle cx="135" cy="55" r="45" fill="black"/></mask>
      <mask id="vnoA"><rect width="220" height="120" fill="white"/><circle cx="85" cy="55" r="45" fill="black"/></mask></defs>
    <circle cx="85" cy="55" r="45" fill="${f(on[0])}" opacity=".55" mask="url(#vnoB)"/>
    <circle cx="135" cy="55" r="45" fill="${f(on[2])}" opacity=".55" mask="url(#vnoA)"/>
    <circle cx="135" cy="55" r="45" fill="${f(on[1])}" opacity="${kind === 'semi' ? '.3' : '.8'}" clip-path="url(#vA)"/>
    <circle cx="85" cy="55" r="45" fill="none" stroke="var(--text)" stroke-opacity=".5"/><circle cx="135" cy="55" r="45" fill="none" stroke="var(--text)" stroke-opacity=".5"/>
    <text x="58" y="58" text-anchor="middle">customers</text><text x="162" y="58" text-anchor="middle">orders</text>
    <text x="110" y="114" text-anchor="middle">${{ inner: 'matched pairs only', left: 'all customers + matches', right: 'all orders + matches', full: 'everything, matched or not', semi: 'customers that have a match (left columns, once)', anti: 'customers with no match' }[kind]}</text></svg>`;
}

function joinViz(el) {
  el.innerHTML = `<div class="tool three"><div class="card ctl">
      <label>JOIN TYPE</label><select id="kind">${Object.entries(JOINS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}</select>
      <p class="note" id="explain" style="margin:0"></p>
      <div id="venn"></div>
      <div class="codeview" style="display:block;position:static"><h4>MYSQL</h4><pre id="sqltext" style="font-size:12px;white-space:pre-wrap"></pre></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn primary" id="play">▶ Play</button><button class="btn" id="step">Step</button><button class="btn" id="restart">↺ Restart</button>
        <select id="speed" aria-label="speed" style="width:auto"><option value="900">Slow</option><option value="450" selected>Normal</option><option value="150">Fast</option></select></div></div>
    <div class="card out"><div class="jv-tables">
      <div><h4 class="note">customers (left) · ${'<span id="ln"></span>'}</h4><table class="rtable" id="lt" style="width:100%"></table></div>
      <div><h4 class="note">orders (right) · <span id="rn"></span></h4><table class="rtable" id="rt" style="width:100%"></table></div></div>
      <div class="legend" style="padding:0"><span><i style="background:var(--good)"></i>ON is true (match)</span><span><i style="background:var(--bad)"></i>ON is false</span><span><i style="background:var(--acc2)"></i>kept with NULL padding</span></div>
      <p id="now" style="min-height:22px;font:13px 'IBM Plex Mono';color:var(--acc);margin:0"></p>
      <h4 class="note" style="margin:0">RESULT <span id="cnt"></span></h4><table class="rtable" id="ot" style="width:100%"></table></div>
    <div class="card side-panel">
      <h3>PREDICT THE ROW COUNT</h3>
      <div style="display:flex;gap:6px"><input id="guess" type="number" min="0" placeholder="your guess" class="inp"><button class="btn" id="checkGuess">Check</button></div>
      <div id="guessMsg" class="note"></div>
      <h3 style="margin-top:6px">CHANGE THE DATA</h3>
      <p class="note" style="margin:0">Delete rows with ✕ in the tables, or add rows here, then replay.</p>
      <div class="addrow"><input id="cId" type="number" placeholder="id" class="inp"><input id="cName" placeholder="customer name" class="inp"><button class="btn" id="addC">+ customer</button></div>
      <div class="addrow"><input id="oId" type="number" placeholder="id" class="inp"><input id="oCust" type="number" placeholder="cust_id" class="inp"><select id="oStatus" class="inp"><option>paid</option><option>shipped</option><option>pending</option></select><button class="btn" id="addO">+ order</button></div>
      <div id="dataMsg" class="note"></div>
      <button class="btn" id="resetData">Reset data</button>
      <h3 style="margin-top:6px">EXPERIMENTS</h3>
      <ol class="exps">${JOIN_TASKS.map(([t, d]) => `<li><b>${esc(t)}</b><br><span class="note">${esc(d)}</span></li>`).join('')}</ol>
    </div></div>`;
  const $ = s => el.querySelector(s);
  let frames = [], i = 0, timer = null;
  const isSet = k => k === 'semi' || k === 'anti';
  const tint = c => `background:color-mix(in srgb, var(--${c}) 24%, transparent)`;
  const drawBase = (f = {}) => {
    $('#lt').innerHTML = '<tr><th>id</th><th>name</th><th></th></tr>' + L_ROWS.map((r, k) => `<tr style="${k === f.l ? tint(f.pad && f.r === -1 ? 'acc2' : 'acc') : ''}"><td>${r[0]}</td><td>${esc(r[1])}</td><td><button class="x" data-dl="${k}" title="delete row">✕</button></td></tr>`).join('');
    $('#rt').innerHTML = '<tr><th>id</th><th>customer_id</th><th>status</th><th></th></tr>' + R_ROWS.map((r, k) => `<tr style="${k === f.r ? tint(f.pad ? 'acc2' : f.match ? 'good' : 'bad') : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${esc(r[2])}</td><td><button class="x" data-dr="${k}" title="delete row">✕</button></td></tr>`).join('');
    $('#ln').textContent = `${L_ROWS.length} rows`; $('#rn').textContent = `${R_ROWS.length} rows`;
  };
  const drawOut = () => {
    const kind = $('#kind').value, rows = frames.slice(0, i).filter(f => f.out).map(f => f.out);
    const head = isSet(kind) ? '<tr><th>id</th><th>name</th></tr>' : '<tr><th>c.id</th><th>c.name</th><th>order_id</th><th>status</th></tr>';
    $('#ot').innerHTML = head + rows.map((r, k) => `<tr style="${k === rows.length - 1 && frames[i - 1]?.out === r ? tint('good') : ''}">${r.map(v => `<td>${v === null ? '<i style="opacity:.55">NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('');
    $('#cnt').textContent = `· ${rows.length} row${rows.length === 1 ? '' : 's'}${i >= frames.length ? ' (done)' : ''}`;
  };
  const show = () => { const f = frames[i - 1] || {}; drawBase(f); $('#now').textContent = f.note || 'Press Play or Step. The database compares rows according to the join type.'; drawOut(); };
  const step = () => { if (i < frames.length) { i++; show(); } else stop(); };
  const stop = () => { clearInterval(timer); timer = null; $('#play').textContent = '▶ Play'; };
  const reset = () => {
    stop(); const k = $('#kind').value; frames = plan(k); i = 0;
    $('#explain').textContent = JOINS[k][1]; $('#sqltext').textContent = SQLTEXT[k]; $('#venn').innerHTML = venn(k);
    $('#guessMsg').textContent = ''; show();
  };
  $('#play').onclick = () => { if (timer) return stop(); if (i >= frames.length) reset(); $('#play').textContent = '❚❚ Pause'; timer = setInterval(step, +$('#speed').value); };
  $('#step').onclick = () => { stop(); step(); };
  $('#restart').onclick = reset;
  $('#kind').onchange = reset;
  $('#checkGuess').onclick = () => {
    const g = $('#guess').value, real = frames.filter(f => f.out).length;
    if (g === '') return $('#guessMsg').textContent = 'Type a number first.';
    $('#guessMsg').innerHTML = +g === real ? `<b style="color:var(--good)">Correct: ${real} rows.</b> Press Play to watch why.` : `<b style="color:var(--bad)">Not quite.</b> ${JOINS[$('#kind').value][0]} returns <b>${real}</b> rows here. Press Play and watch which rows are kept.`;
  };
  const dataMsg = t => { $('#dataMsg').textContent = t; };
  el.onclick = e => {
    const dl = e.target.closest('[data-dl]'), dr = e.target.closest('[data-dr]');
    if (dl) { L_ROWS.splice(+dl.dataset.dl, 1); dataMsg('Customer deleted.'); reset(); }
    if (dr) { R_ROWS.splice(+dr.dataset.dr, 1); dataMsg('Order deleted.'); reset(); }
  };
  $('#addC').onclick = () => {
    const id = +$('#cId').value, name = $('#cName').value.trim();
    if (!id || !name) return dataMsg('Give the customer an id and a name.');
    if (L_ROWS.some(r => r[0] === id)) return dataMsg(`Customer id ${id} already exists: a PRIMARY KEY must be unique.`);
    if (L_ROWS.length >= 8) return dataMsg('Keep it small: at most 8 customers.');
    L_ROWS.push([id, name]); $('#cId').value = ''; $('#cName').value = ''; dataMsg(`Added customer ${id}.`); reset();
  };
  $('#addO').onclick = () => {
    const id = +$('#oId').value, cid = +$('#oCust').value;
    if (!id || !cid) return dataMsg('Give the order an id and a customer_id.');
    if (R_ROWS.some(r => r[0] === id)) return dataMsg(`Order id ${id} already exists: a PRIMARY KEY must be unique.`);
    if (R_ROWS.length >= 8) return dataMsg('Keep it small: at most 8 orders.');
    R_ROWS.push([id, cid, $('#oStatus').value]); $('#oId').value = ''; $('#oCust').value = '';
    dataMsg(L_ROWS.some(r => r[0] === cid) ? `Added order ${id} for customer ${cid}.` : `Added order ${id}. Customer ${cid} does not exist: a FOREIGN KEY would refuse this in MySQL, but here you can watch what joins do with an orphan.`); reset();
  };
  $('#resetData').onclick = () => { L_ROWS = L0.map(r => [...r]); R_ROWS = R0.map(r => [...r]); dataMsg('Data reset.'); reset(); };
  reset();
}
