// Shared SQL engine: sql.js (SQLite WASM) + sample shop database + MySQL compatibility layer + result comparison.
// Used by the Playground and the Test Yourself tab.
export const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/';

/* ---------- sample database ---------- */
export const SEED = `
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

/* MySQL → SQLite translation for common syntax. Returns [sql, notes]. */
export function translate(sql) {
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
  rep(/\bDROP\s+INDEX\s+(\w+)\s+ON\s+\w+/gi, 'DROP INDEX $1', 'DROP INDEX ix ON t → DROP INDEX ix');
  rep(/\bANALYZE\s+TABLE\s+/gi, 'ANALYZE ', 'ANALYZE TABLE → ANALYZE');
  rep(/\bCREATE\s+OR\s+REPLACE\s+VIEW\s+(\w+)/gi, 'DROP VIEW IF EXISTS $1; CREATE VIEW $1', 'CREATE OR REPLACE VIEW → DROP VIEW IF EXISTS + CREATE VIEW');
  rep(/\s+WITH\s+(?:CASCADED\s+|LOCAL\s+)?CHECK\s+OPTION/gi, '', 'removed WITH CHECK OPTION (SQLite views are read-only)');
  rep(/\bJSON_ARRAYAGG\s*\(/gi, 'json_group_array(', 'JSON_ARRAYAGG → json_group_array');
  rep(/\bJSON_OBJECTAGG\s*\(/gi, 'json_group_object(', 'JSON_OBJECTAGG → json_group_object');
  rep(/\bJSON_LENGTH\s*\(/gi, 'json_array_length(', 'JSON_LENGTH → json_array_length (arrays)');
  // Locking reads and isolation settings have no effect in a single-session in-browser engine.
  rep(/\s+(?:FOR\s+(?:UPDATE|SHARE)(?:\s+OF\s+\w+)?(?:\s+(?:NOWAIT|SKIP\s+LOCKED))?|LOCK\s+IN\s+SHARE\s+MODE)(?=\s*(?:;|\)|$))/gi, '', 'removed FOR UPDATE / FOR SHARE (single session: no other transactions to lock out)');
  rep(/^\s*SET\s+(?:SESSION\s+|GLOBAL\s+)?TRANSACTION\s+[^;]*;/gim, '', 'removed SET TRANSACTION … (isolation levels need concurrent sessions)');
  // MySQL single-statement trigger body → SQLite needs BEGIN … END around it.
  rep(/(FOR\s+EACH\s+ROW)\s+(?!BEGIN\b)([^;]+);/gi, '$1 BEGIN $2; END;', 'single-statement trigger body wrapped in BEGIN … END');
  rep(/\bLAST_INSERT_ID\s*\(\s*\)/gi, 'last_insert_rowid()', 'LAST_INSERT_ID() → last_insert_rowid()');
  rep(/\bGROUP_CONCAT\(\s*((?:DISTINCT\s+)?[^()]*?)\s+(?:ORDER\s+BY\s+([^()]*?)\s*)?(?:SEPARATOR\s+('[^']*')\s*)?\)/gi,
    // SQLite rejects DISTINCT with a separator argument; ',' is the default in both engines, so it can be dropped.
    (m, e, ord, sep) => { if (/^DISTINCT\s/i.test(e) && sep === "','") sep = ''; return ord || sep ? `group_concat(${e}${sep ? ', ' + sep : ''}${ord ? ' ORDER BY ' + ord : ''})` : m; }, 'GROUP_CONCAT(… ORDER BY … SEPARATOR …) → SQLite group_concat(…, sep ORDER BY …)');
  const UNIT = { SECOND: 'seconds', MINUTE: 'minutes', HOUR: 'hours', DAY: 'days', MONTH: 'months', YEAR: 'years' };
  // The interval amount may be any expression (e.g. ROW_NUMBER() OVER (…)), so it is passed through printf('%+d …').
  rep(/\bDATE_(ADD|SUB)\(\s*([^,()]+(?:\([^()]*\))?)\s*,\s*INTERVAL\s+((?:[^()]|\((?:[^()]|\([^()]*\))*\))+?)\s+(SECOND|MINUTE|HOUR|DAY|MONTH|YEAR)\s*\)/gi,
    (m, op, d, n, u) => `strftime(CASE WHEN length(${d}) > 10 THEN '%Y-%m-%d %H:%M:%S' ELSE '%Y-%m-%d' END, ${d}, printf('%+d ${UNIT[u.toUpperCase()]}', ${op.toUpperCase() === 'SUB' ? '-' : ''}(${n})))`, 'DATE_ADD/DATE_SUB(…, INTERVAL n unit) → strftime(…)');
  rep(/\bTIMESTAMPDIFF\(\s*(SECOND|MINUTE|HOUR|DAY|MONTH|YEAR)\s*,/gi, (m, u) => `TIMESTAMPDIFF('${u.toUpperCase()}',`, 'TIMESTAMPDIFF unit quoted for the emulation');
  rep(/`([^`]+)`/g, '"$1"', 'backtick identifiers → double quotes');
  return [sql, notes];
}

// sql.js registers a JS function with func.length arguments; -1 tells SQLite it accepts any number.
const arity = (f, n) => Object.defineProperty(f, 'length', { value: n });

export function addMysqlFunctions(db) {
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
  db.create_function('GREATEST', arity((...a) => a.some(x => x == null) ? null : a.reduce((x, y) => x > y ? x : y), -1));
  db.create_function('LEAST', arity((...a) => a.some(x => x == null) ? null : a.reduce((x, y) => x < y ? x : y), -1));
  db.create_function('CHAR_LENGTH', s => s == null ? null : [...String(s)].length);
  db.create_function('CONCAT_WS', arity((sep, ...a) => a.filter(x => x != null).join(sep), -1));
  // MySQL semantics: CONCAT returns NULL if any argument is NULL (SQLite's concat() treats NULL as '').
  db.create_function('CONCAT', arity((...a) => a.some(x => x == null) ? null : a.join(''), -1));
  const num = f => arity((...a) => a.some(x => x == null) ? null : f(...a.map(Number)), f.length);
  db.create_function('MOD', num((a, b) => b === 0 ? null : a % b));
  db.create_function('FLOOR', num(Math.floor));
  db.create_function('CEIL', num(Math.ceil));
  db.create_function('CEILING', num(Math.ceil));
  db.create_function('POWER', num(Math.pow));
  db.create_function('POW', num(Math.pow));
  db.create_function('SQRT', num(x => x < 0 ? null : Math.sqrt(x)));
  db.create_function('TRUNCATE', num((x, d) => Math.trunc(x * 10 ** d) / 10 ** d));
  const str = f => arity((s, ...a) => s == null || a.some(x => x == null) ? null : f(String(s), ...a), f.length);
  db.create_function('LEFT', str((s, n) => s.slice(0, Math.max(0, n))));
  db.create_function('RIGHT', str((s, n) => n > 0 ? s.slice(-n) : ''));
  db.create_function('LPAD', str((s, n, p) => s.length >= n ? s.slice(0, n) : (String(p).repeat(n) + s).slice(-n)));
  db.create_function('RPAD', str((s, n, p) => s.length >= n ? s.slice(0, n) : (s + String(p).repeat(n)).slice(0, n)));
  db.create_function('SUBSTRING_INDEX', str((s, d, n) => { const parts = s.split(String(d)); return n >= 0 ? parts.slice(0, n).join(String(d)) : parts.slice(n).join(String(d)); }));
  db.create_function('REVERSE', str(s => [...s].reverse().join('')));
  db.create_function('REPEAT', str((s, n) => s.repeat(Math.max(0, n))));
  db.create_function('LOCATE', arity((sub, s, pos = 1) => sub == null || s == null ? null : String(s).toLowerCase().indexOf(String(sub).toLowerCase(), pos - 1) + 1, -1));
  db.create_function('IF', (c, a, b) => c ? a : b);
  // MySQL semantics: JSON_EXTRACT returns a JSON value (strings keep their quotes); SQLite's json_extract unquotes.
  db.create_function('JSON_EXTRACT', (doc, path) => {
    if (doc == null || path == null) return null;
    let v; try { v = JSON.parse(doc); } catch { return null; }
    for (const [, key, quoted, idx] of String(path).replace(/^\$/, '').matchAll(/\.(?:(\w+)|"([^"]*)")|\[(\d+)\]/g)) {
      if (v == null || typeof v !== 'object') return null;
      v = v[idx !== undefined ? +idx : (key ?? quoted)];
      if (v === undefined) return null;
    }
    return v === null ? 'null' : typeof v === 'number' ? v : JSON.stringify(v);
  });
  // SQLite's json_extract already unquotes strings; strip quotes if a JSON string literal arrives.
  db.create_function('JSON_UNQUOTE', s => { if (s == null) return null; const t = String(s); if (t.length > 1 && t[0] === '"' && t.at(-1) === '"') { try { return JSON.parse(t); } catch { return t; } } return s; });
  const dt = d => d == null ? null : new Date(String(d).replace(' ', 'T') + (String(d).length <= 10 ? 'T00:00:00Z' : 'Z'));
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  db.create_function('DAYNAME', d => d == null ? null : DAYS[dt(d).getUTCDay()]);
  db.create_function('DAYOFWEEK', d => d == null ? null : dt(d).getUTCDay() + 1);
  db.create_function('WEEKDAY', d => d == null ? null : (dt(d).getUTCDay() + 6) % 7);
  db.create_function('HOUR', d => d == null ? null : dt(d).getUTCHours());
  db.create_function('MINUTE', d => d == null ? null : dt(d).getUTCMinutes());
  db.create_function('QUARTER', d => d == null ? null : Math.floor(dt(d).getUTCMonth() / 3) + 1);
  db.create_function('LAST_DAY', d => { if (d == null) return null; const x = dt(d); return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).toISOString().slice(0, 10); });
  db.create_function('TIMESTAMPDIFF', (u, a, b) => {
    if (a == null || b == null) return null;
    const x = dt(a), y = dt(b), ms = y - x;
    const months = () => { let m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth(); const rest = (d) => ((d.getUTCDate() * 24 + d.getUTCHours()) * 60 + d.getUTCMinutes()) * 60 + d.getUTCSeconds(); if (m > 0 && rest(y) < rest(x)) m--; if (m < 0 && rest(y) > rest(x)) m++; return m; };
    return { SECOND: Math.trunc(ms / 1e3), MINUTE: Math.trunc(ms / 6e4), HOUR: Math.trunc(ms / 36e5), DAY: Math.trunc(ms / 864e5), MONTH: months(), YEAR: Math.trunc(months() / 12) }[u];
  });
}

let SQLPromise = null;
export function loadSqlJs() {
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

export function freshDb(SQL) {
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(SEED);
  addMysqlFunctions(db);
  return db;
}


/* ---------- result comparison for practice tasks ---------- */
export const norm = v => v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);
export function sameResult(a, b, ordered) {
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


/* Canonical one-line rendering of a result, used by predict-the-result questions: values joined by ", ", rows by " | ". */
export const flat = r => !r || !r.values.length ? '(no rows)' : r.values.map(row => row.map(norm).join(', ')).join(' | ');

/* Run a script on a fresh sample database (optional setup first); returns the last statement's result or null. */
export function runFresh(SQL, sql, setup = '') {
  const db = freshDb(SQL);
  try {
    if (setup) db.run(translate(setup)[0]);
    const r = db.exec(translate(sql)[0]);
    return r[r.length - 1] || null;
  } finally { db.close(); }
}
