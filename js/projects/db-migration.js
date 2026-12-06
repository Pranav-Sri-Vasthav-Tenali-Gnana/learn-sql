// Guided project: Database Migration, End to End (Joinery). Spec: BUILD_PLAN.md → "Projects & Visualizer".
// The legacy MySQL 5.7-style database lives in `main`; the new MySQL 8 server is simulated by an attached in-memory database named `target`.
// Legacy rows are generated below (mojibake = UTF-8 bytes that were stored as latin1), so the seed stays short and exact.

const MOJ = { 'é': 'Ã©', 'ü': 'Ã¼', 'ë': 'Ã«' };
const moj = s => s == null ? s : s.replace(/[éüë]/g, c => MOJ[c]);
const sq = v => v == null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const rowsSql = (t, cols, rows) => `INSERT INTO ${t} (${cols}) VALUES\n` + rows.map(r => '(' + r.map(sq).join(',') + ')').join(',\n') + ';\n';

const CUST = [
  [1, 'Ana Rivera', 'ana@acme.test', '555-0101', 'Madrid', '2016-03-14', 'Prefers email', 'A'],
  [2, 'José Ortiz', 'jose@cafe.test', '555-0102', 'Barcelona', '03/22/2016', 'Café owner, wholesale', 'A'],
  [3, 'Müller GmbH', 'info@mueller.test', '555-0103', 'Berlin', '2016-05-02', 'Pays later, invoice by post', 'A'],
  [4, 'Chloé Dubois', 'chloe@dubois.test', '555-0104', 'Lyon', '11.07.2016', 'Facade project, ask for Chloé', 'A'],
  [5, 'Raj Patel', 'Raj.Patel@Mail.test', '555-0105', 'Pune', '2016-08-19', null, 'A'],
  [6, 'Zoë Nilsson', 'zoe@nilsson.test', '555-0106', 'Malmo', '0000-00-00', 'Signup date lost in the 2015 import', 'A'],
  [7, 'Lee Wong', 'lee@wong.test', '555-0107', 'Singapore', '2017-01-09', 'VIP', 'A'],
  [8, 'Nuria Pérez', 'nuria@perez.test', '555-0108', 'Sevilla', '04/02/2017', 'Café chain, 3 sites', 'A'],
  [9, 'Omar Haddad', 'omar@haddad.test', '555-0109', 'Cairo', '23.09.2017', '', 'I'],
  [10, 'Pia Lund', 'not-an-email', '555-0110', 'Oslo', '2017-11-30', 'Typed the email wrong', 'A'],
  [11, 'Quinn Baker', 'bob@', '555-0111', 'Dublin', '12/05/2017', 'Email cut off by a 5.7 form', 'A'],
  [12, 'René Moreau', '', '555-0112', 'Paris', '2018-01-21', 'Phone only', 'A'],
  [13, 'Sam Okoye', null, '555-0113', 'Lagos', '0000-00-00', null, null],
  [14, 'Tove Berg', 'tove@berg.test', '555-0114', 'Bergen', '2018-04-17', 'Pays by invoice', 'A'],
  [15, 'Lee Wong', 'lee@wong.test', '555-0115', 'Singapore', '2018-06-01', 'Duplicate of 7 from a double click', 'A'],
  [16, 'Uma Rao', 'uma@rao.test', '555-0116', 'Mumbai', '08/14/2018', 'Café + bakery', 'A'],
  [17, 'Viktor Zak', 'viktor@zak.test', '555-0117', 'Prague', '2018-10-09', 'Invoice in CZK', 'a'],
  [18, 'Wen Zhao', 'wen@zhao.test', '555-0118', 'Shanghai', '30.12.2018', null, 'I'],
  [19, 'Raj Patel', 'raj.patel@mail.test', '555-0119', 'Pune', '2019-02-02', 'Second account, same person', 'A'],
  [20, 'Yara Haddad', 'yara@haddad.test', '555-0120', 'Beirut', '2019-03-18', 'Prefers phone', 'A'],
];
const PROD = [['P-100', 'Espresso Beans 1kg', 18.5], ['P-101', 'Grinder Pro', 129], ['P-102', 'Filter Papers', 4.2], ['P-103', 'Milk Frother', 39.9], ['P-104', 'Mug Set', 24]];
const OSTAT = ['NEW', 'paid', 'PAID', 'Shipped', 'shipped', 'Cancelled', 'cancelled'];
const fmtDate = (y, m, d, k) => { const p = n => String(n).padStart(2, '0'); return k === 0 ? `${y}-${p(m)}-${p(d)}` : k === 1 ? `${p(m)}/${p(d)}/${y}` : `${p(d)}.${p(m)}.${y}`; };
const CUST_FOR_ORDER = [1, 2, 3, 4, 5, 7, 8, 9, 14, 16, 17, 18, 19, 20, 99, 15, 12, 6, 10, 2, 3, 77, 8, 14, 20, 16, 5, 1, 7, 17];
const ORD = [], LINES = [];
let lid = 1;
for (let i = 0; i < 30; i++) {
  const oid = 1001 + i, cid = CUST_FOR_ORDER[i];
  const c = CUST.find(x => x[0] === cid);
  const name = c ? (i === 6 ? 'Nuria Perez' : c[1]) : (cid === 99 ? 'Unknown Buyer' : 'Old Account');
  const date = i === 11 ? '0000-00-00' : fmtDate(2023 + (i % 3 === 0 ? 1 : 0), 1 + (i * 5) % 12, 1 + (i * 7) % 27, i % 3);
  const nl = 1 + (i % 3);
  let total = 0;
  for (let j = 0; j < nl; j++) {
    const p = PROD[(i + j * 2) % 5];
    const price = p[0] === 'P-100' && i < 8 ? 17.9 : p[2];
    const pname = p[0] === 'P-101' && i % 4 === 1 ? 'Grinder PRO' : p[1];
    const qty = 1 + ((i + j) % 4);
    LINES.push([lid++, oid, p[0], pname, price, qty]);
    total += price * qty;
  }
  ORD.push([oid, cid, name, date, OSTAT[i % 7], Math.round(total * 100) / 100, ['Madrid', 'Malaga', 'Berlin', 'Lyon', 'Pune'][i % 5]]);
}
LINES.push([lid++, 9999, 'P-102', 'Filter Papers', 4.2, 2], [lid++, 9999, 'P-103', 'Milk Frother', 39.9, 1]);

const SEED = `
CREATE TABLE legacy_customers (
  cust_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(100),
  phone VARCHAR(20),
  city VARCHAR(40),
  signup_date VARCHAR(20) NOT NULL,
  notes TEXT,
  status CHAR(1)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
CREATE TABLE legacy_orders (
  order_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  cust_id INT,
  cust_name VARCHAR(80),
  order_date VARCHAR(20) NOT NULL,
  status VARCHAR(12) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  ship_city VARCHAR(40)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
CREATE TABLE legacy_order_lines (
  line_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_code VARCHAR(12) NOT NULL,
  product_name VARCHAR(60) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  qty INT NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
` + rowsSql('legacy_customers', 'cust_id, name, email, phone, city, signup_date, notes, status', CUST.map(r => r.map((v, i) => i === 1 || i === 6 ? moj(v) : v)))
  + rowsSql('legacy_orders', 'order_id, cust_id, cust_name, order_date, status, total, ship_city', ORD.map(r => [r[0], r[1], moj(r[2]), r[3], r[4], r[5], r[6]]))
  + rowsSql('legacy_order_lines', 'line_id, order_id, product_code, product_name, unit_price, qty', LINES) + `
CREATE VIEW v_open_orders AS SELECT order_id, cust_id, order_date, total FROM legacy_orders WHERE status IN ('NEW', 'paid', 'PAID');
ATTACH DATABASE ':memory:' AS target;
`;

// ---- target DDL pieces reused as task setups (MySQL 8; translate() turns them into SQLite) ----
const D_CUST = `CREATE TABLE target.customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE,
  phone VARCHAR(30),
  city VARCHAR(60),
  signup_date DATE,
  notes TEXT,
  is_active TINYINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
const D_ORD = `CREATE TABLE target.orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  ordered_on DATE,
  status VARCHAR(10) NOT NULL CHECK (status IN ('new', 'paid', 'shipped', 'cancelled')),
  total DECIMAL(10,2) NOT NULL CHECK (total >= 0),
  ship_city VARCHAR(60),
  FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
const D_REJ = `CREATE TABLE target.migration_rejects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  source_table VARCHAR(40) NOT NULL,
  source_id INT NOT NULL,
  reason VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
// every surviving customer copied (simple version), used by tasks that start after the customer backfill
const SURVIVORS = `NOT EXISTS (SELECT 1 FROM main.legacy_customers d WHERE LOWER(d.email) = LOWER(c.email) AND d.cust_id < c.cust_id)`;
const LOAD_CUST = `INSERT INTO target.customers (id, full_name, email, city, is_active)
SELECT c.cust_id, c.name, LOWER(c.email), c.city, 1 FROM main.legacy_customers c WHERE ${SURVIVORS} ORDER BY c.cust_id;`;
// the date conversion used by several solutions (ISO, MM/DD/YYYY, DD.MM.YYYY; anything else becomes NULL)
const toIso = col => `CASE WHEN ${col} LIKE '____-__-__' AND ${col} <> '0000-00-00' THEN ${col}
       WHEN ${col} LIKE '__/__/____' THEN CONCAT(SUBSTRING(${col}, 7, 4), '-', SUBSTRING(${col}, 1, 2), '-', SUBSTRING(${col}, 4, 2))
       WHEN ${col} LIKE '__.__.____' THEN CONCAT(SUBSTRING(${col}, 7, 4), '-', SUBSTRING(${col}, 4, 2), '-', SUBSTRING(${col}, 1, 2)) END`;
const BATCH1 = `INSERT INTO target.customers (id, full_name, email, phone, city, signup_date, notes, is_active)
SELECT c.cust_id,
       REPLACE(REPLACE(REPLACE(c.name, 'Ã©', 'é'), 'Ã¼', 'ü'), 'Ã«', 'ë'),
       LOWER(c.email), c.phone, c.city,
       ${toIso('c.signup_date')},
       REPLACE(c.notes, 'Ã©', 'é'),
       CASE WHEN UPPER(c.status) = 'A' THEN 1 ELSE 0 END
FROM main.legacy_customers c
WHERE c.cust_id > (SELECT COALESCE(MAX(id), 0) FROM target.customers)
  AND ${SURVIVORS}
ORDER BY c.cust_id
LIMIT 8;`;

const x = (t, u, s = 'MySQL Reference Manual') => ['x', t, u, s];
const L = {
  inv: [['f', 'create-tables-types'], ['f', 'capstone-mysql-production'], x('MySQL 8.4: The INFORMATION_SCHEMA TABLES table', 'https://dev.mysql.com/doc/refman/8.4/en/information-schema-tables-table.html')],
  eol: [['f', 'capstone-mysql-production'], ['h', 'sys', 'deployments'], x('MySQL 5.7 end-of-life notice', 'https://www.mysql.com/support/eol-notice.html', 'Oracle'), x('MySQL 8.4: Upgrading MySQL', 'https://dev.mysql.com/doc/refman/8.4/en/upgrading.html')],
  size: [['f', 'capstone-mysql-production'], ['h', 'sys', 'napkin-math'], ['f', 'query-tuning']],
  dep: [['f', 'capstone-mysql-production'], ['h', 'sys', 'dataflow-modes'], x('MySQL 8.4: Performance Schema statement summary tables', 'https://dev.mysql.com/doc/refman/8.4/en/performance-schema-statement-summary-tables.html')],
  nulls: [['f', 'null-logic'], ['f', 'aggregate-functions'], ['f', 'case-expressions']],
  orph: [['f', 'outer-joins'], ['f', 'semi-anti-joins'], ['f', 'constraints-keys']],
  dup: [['f', 'group-by-having'], ['f', 'string-date-functions'], ['f', 'constraints-keys']],
  date: [['f', 'string-date-functions'], ['f', 'case-expressions'], x('MySQL 8.4: Server SQL modes', 'https://dev.mysql.com/doc/refman/8.4/en/sql-mode.html')],
  map: [['f', 'third-normal-form'], ['f', 'create-tables-types'], ['h', 'sys', 'schema-evolution']],
  types: [['f', 'create-tables-types'], ['f', 'sql-types-dialects'], x('MySQL 8.4: Data types', 'https://dev.mysql.com/doc/refman/8.4/en/data-types.html')],
  moj: [['f', 'string-date-functions'], ['f', 'create-tables-types'], x('MySQL 8.4: The utf8mb4 character set', 'https://dev.mysql.com/doc/refman/8.4/en/charset-unicode-utf8mb4.html'), x('MySQL 8.4: Cast functions and CONVERT', 'https://dev.mysql.com/doc/refman/8.4/en/cast-functions.html')],
  nf: [['f', 'third-normal-form'], ['f', 'constraints-keys']],
  strat: [['f', 'capstone-mysql-production'], ['h', 'sys', 'deployments'], x('Stripe: Online migrations at scale', 'https://stripe.com/blog/online-migrations', 'Stripe Engineering')],
  ec: [['h', 'sys', 'schema-evolution'], ['f', 'capstone-mysql-production'], x('Martin Fowler: Parallel Change (expand and contract)', 'https://martinfowler.com/bliki/ParallelChange.html', 'martinfowler.com')],
  cdc: [['h', 'kafka', 'debezium-cdc'], ['h', 'kafka', 'connect-architecture'], ['h', 'sys', 'cdc-event-sourcing'], ['f', 'triggers'], x('Debezium: MySQL connector', 'https://debezium.io/documentation/reference/stable/connectors/mysql.html', 'Debezium')],
  osc: [['f', 'capstone-mysql-production'], x('MySQL 8.4: Online DDL operations', 'https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl.html'), x('gh-ost: GitHub’s online schema migration tool', 'https://github.com/github/gh-ost', 'GitHub'), x('Percona Toolkit: pt-online-schema-change', 'https://docs.percona.com/percona-toolkit/pt-online-schema-change.html', 'Percona')],
  tools: [['f', 'alembic-migrations'], ['f', 'liquibase-flyway'], x('Flyway: migrations', 'https://flywaydb.org/documentation/concepts/migrations', 'Redgate Flyway'), x('Alembic tutorial', 'https://alembic.sqlalchemy.org/en/latest/tutorial.html', 'Alembic')],
  hist: [['f', 'liquibase-flyway'], ['f', 'alembic-migrations'], ['f', 'acid']],
  expand: [['f', 'create-tables-types'], ['f', 'constraints-keys'], ['f', 'alembic-migrations'], x('MySQL 8.4: CREATE TABLE statement', 'https://dev.mysql.com/doc/refman/8.4/en/create-table.html')],
  fk: [['f', 'constraints-keys'], ['f', 'create-tables-types'], x('MySQL 8.4: FOREIGN KEY constraints', 'https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html')],
  fill: [['f', 'insert-update-delete'], ['f', 'string-date-functions'], ['f', 'case-expressions'], x('MySQL 8.4: INSERT … SELECT', 'https://dev.mysql.com/doc/refman/8.4/en/insert-select.html')],
  batch: [['f', 'insert-update-delete'], ['f', 'query-tuning'], ['f', 'acid'], ['h', 'sys', 'replication-lag']],
  quar: [['f', 'insert-update-delete'], ['f', 'semi-anti-joins'], ['f', 'set-operations']],
  trg: [['f', 'triggers'], ['h', 'sys', 'cdc-event-sourcing'], x('MySQL 8.4: Triggers', 'https://dev.mysql.com/doc/refman/8.4/en/triggers.html')],
  ver: [['f', 'set-operations'], ['f', 'aggregate-functions'], ['f', 'semi-anti-joins'], x('MySQL 8.4: CHECKSUM TABLE', 'https://dev.mysql.com/doc/refman/8.4/en/checksum-table.html')],
  sw: [['h', 'sys', 'deployments'], ['h', 'sys', 'replication-lag'], ['f', 'capstone-mysql-production'], x('Stripe: Online migrations at scale', 'https://stripe.com/blog/online-migrations', 'Stripe Engineering')],
  run: [['f', 'capstone-mysql-production'], ['f', 'acid'], ['h', 'sys', 'deployments'], x('MySQL 8.4: Replication', 'https://dev.mysql.com/doc/refman/8.4/en/replication.html')],
  post: [['f', 'capstone-mysql-production'], ['f', 'query-tuning'], ['f', 'explain-plans'], ['h', 'sys', 'observability']],
};

const PH = ['1 · Assessment', '2 · Target design', '3 · Strategy', '4 · Versioned migrations', '5 · Expand', '6 · Backfill', '7 · Sync & verify', '8 · Cutover', '9 · Contract & after'];
const [P1, P2, P3, P4, P5, P6, P7, P8, P9] = PH;

export default {
  min: 200,
  ref: 'Joinery m12 Alembic migrations · m13 Liquibase & Flyway · m14 Capstone: MySQL in production · MySQL 8.4 Reference Manual (Upgrading, Character Sets, Online DDL, Replication) · Fowler “Parallel Change” · Stripe “Online migrations at scale”',
  brief: 'Beanline sells coffee equipment from a **MySQL 5.7-style database** that is out of support, **denormalized**, stored in **latin1** with garbled accents, has **no foreign keys**, keeps dates as text in several formats (plus `0000-00-00`), and holds duplicates and orphans. It has to move to a **clean MySQL 8 schema on a new server with no downtime**. You **assess** what is there with profiling SQL, **design and map** the target (3NF, utf8mb4), choose a **strategy** (expand / contract, CDC versus dual-write, gh-ost), keep schema changes in **versioned migrations** (Flyway, Liquibase, Alembic), **expand** the new schema, **backfill** it in idempotent keyset batches while repairing the data, **keep it in sync** and **verify** it from both sides, switch reads and then writes behind a **cutover runbook with a rollback plan for every stage**, **contract** the old tables and write down the lessons.',
  met: ['Rows migrated', 'Rows quarantined', 'Findings', 'Stage'],
  seed: SEED,
  nodes: {
    note: { k: 'text', x: 500, y: 34, w: 900, l: 'NOTE', t: '—' },
    run: { x: 90, y: 120, w: 140, l: 'Cutover runbook', i: 'route', sub: 'freeze · sync · flip' },
    app: { x: 90, y: 260, w: 140, l: 'Beanline apps', i: 'server', sub: 'web · cron · BI' },
    inv: { x: 90, y: 400, w: 140, l: 'Inventory', i: 'search', sub: 'sizes · consumers' },
    lc: { k: 'db', x: 270, y: 110, w: 150, l: 'legacy_customers', sub: 'latin1 · text dates' },
    lo: { k: 'db', x: 270, y: 190, w: 150, l: 'legacy_orders', sub: 'cust_name copied' },
    ll: { k: 'db', x: 270, y: 270, w: 150, l: 'legacy_order_lines', sub: 'product_name copied' },
    mig: { x: 500, y: 90, w: 150, l: 'Flyway migrations', i: 'layers', sub: 'versioned · checksummed' },
    back: { x: 500, y: 190, w: 150, l: 'Backfill job', i: 'gear', sub: 'keyset batches' },
    cdc: { x: 500, y: 290, w: 150, l: 'Change capture', i: 'bolt', sub: 'trigger log · binlog' },
    ver: { x: 500, y: 390, w: 150, l: 'Verify', i: 'check', sub: 'counts · EXCEPT' },
    tc: { k: 'db', x: 730, y: 110, w: 150, l: 'customers', sub: 'utf8mb4 · UNIQUE email' },
    tp: { k: 'db', x: 730, y: 180, w: 150, l: 'products', sub: 'one row per code' },
    to: { k: 'db', x: 730, y: 250, w: 150, l: 'orders', sub: 'FK · DATE · CHECK' },
    tl: { k: 'db', x: 730, y: 320, w: 150, l: 'order_lines', sub: 'FK order + product' },
    rej: { k: 'db', x: 730, y: 390, w: 150, l: 'migration_rejects', sub: 'quarantine' },
    flag: { x: 910, y: 180, w: 130, l: 'Switch flag', i: 'flag', sub: 'old or new' },
    shadow: { x: 910, y: 320, w: 130, l: 'Shadow compare', i: 'eye', sub: 'mismatch rate' },
    mon: { x: 910, y: 440, w: 130, l: 'Monitoring', i: 'chart', sub: 'lag · errors' },
  },
  steps: [
    // ───────────── 1 · Assessment
    { ph: P1, n: 'The brief', tag: 'SETUP', h: 'A database that has outlived its server',
      p: ['**Beanline** sells coffee beans and equipment to cafés. Its whole business sits in one **MySQL 5.7** database that was designed in 2014 and has been patched ever since. MySQL 5.7 reached **end of life in October 2023**: no more security fixes, and the cloud provider is retiring the machine it runs on. The company has bought a new server running **MySQL 8**. The task sounds simple: move the data. It is not, because the shop takes orders around the clock and the old database is full of history nobody cleaned up.', 'Three rules shape everything you will do. **One:** the move must happen with **no real downtime** (the business allows a few minutes at most). **Two:** the old database stays untouched and correct until the very last moment, so you can always go back. **Three:** nothing is trusted until it is **measured**: counts, checksums and comparisons, not “it looked fine”. You need no migration experience; every technique is explained where it is needed.'],
      table: [['Phase', 'Question it answers'], ['Assessment', 'What do we have, how big is it, who uses it, how dirty is the data?'], ['Target design', 'What should it look like on MySQL 8 (types, utf8mb4, 3NF)?'], ['Strategy', 'Big-bang or step by step? How do new writes reach the new server?'], ['Versioned migrations', 'How are schema changes written down, ordered and protected?'], ['Expand → Backfill', 'Build the new tables, then copy and repair the rows in batches'], ['Sync & verify', 'Keep it current while the app runs; prove both sides match'], ['Cutover', 'Switch reads, then writes, with a rollback for every stage'], ['Contract', 'Remove the old world and write down what you learned']],
      c: ['key', 'A good migration is boring on the day: everything risky was done earlier, in small reversible steps, with a measurement after each one.'],
      learn: L.eol,
      show: ['app', 'lc', 'lo', 'll', 'note'],
      f: [['app', 'lo', 'dim', 'reads + writes']],
      o: { note: { t: 'One legacy database, three tables, years of history. No downtime allowed.' }, lc: { s: 'bad' }, lo: { s: 'bad' }, ll: { s: 'bad' } }, m: ['0', '0', '0', 'assess'] },
    { ph: P1, n: 'First move', h: 'Your turn: what do you do first?',
      p: ['Management has approved the project and asks when the new server will be live. A colleague suggests the quickest route: dump the old database and load the dump into MySQL 8 over the weekend.'],
      task: { k: 'mcq', q: 'What is the best first move?',
        opts: ['Inventory and measure the old database first (tables, sizes, who uses it, data quality), and only then choose the target and the method', 'Dump the old database, import it into MySQL 8 on the new server and fix whatever breaks', 'Generate the new schema from the application’s ORM models and start copying rows', 'Upgrade the old server in place with the package manager and hope the data survives'],
        ans: 0, learn: L.eol,
        why: ['', 'A dump/restore needs the database to be frozen for the whole copy (hours), says nothing about the garbled accents, bad dates or orphans, and gives you no way to check the result.', 'The ORM models describe what the application wants, not what the data actually contains. The old rows will violate the new constraints on the first insert.', 'In-place major upgrades (5.7 → 8.0) are possible but leave you with the same bad schema and no rehearsal or rollback if something breaks.'],
        hint: 'Which option gives you facts (sizes, users, bad rows) before you commit to a design or a method?',
        answer: '**Assess first.** Count tables and rows, measure sizes in GB, find every program that reads or writes the database, and profile the data for NULLs, orphans, duplicates and malformed values. Those facts decide the downtime budget, the batch sizes, the constraints you can enforce and the clean-up rules. A dump-and-load plan skips all of that and fails the first time a `0000-00-00` date meets MySQL 8’s strict mode.',
        sol: { o: { note: { t: 'Measure first: sizes, consumers, bad data. Then decide.' } } } } },
    { ph: P1, n: 'The legacy database', tag: 'SETUP', h: 'Three tables, one view, and a lot of history',
      p: ['The legacy database (`main` in your editor) has **`legacy_customers`** (20 sample rows), **`legacy_orders`** (30) and **`legacy_order_lines`** (62), plus the view `v_open_orders`. It was created with `ENGINE=MyISAM DEFAULT CHARSET=latin1`: no transactions, no foreign keys, a single-byte character set. The customer’s name sits **again** in every order (`cust_name`), the product’s name sits again in every order line, dates are `VARCHAR` text in more than one format, and statuses are spelled `NEW`, `paid` and `PAID` as different people typed them.', '**A note on this simulation.** The browser runs **SQLite** behind a MySQL 8 translation layer, so one connection can see two databases: the legacy one as **`main`** and the new server as **`target`** (an attached, initially empty database). In production the two are different MySQL servers, and a job reads from one connection and writes to the other; `main.x` and `target.y` are the simulation’s stand-in for that. There are **no foreign keys across databases**, and every task starts from a fresh copy, so you can experiment freely. Real sizes appear in the estimates: the production database holds about **1.2 M customers, 38 M orders and 120 M order lines (180 GB)**.'],
      table: [['Table', 'Sample rows', 'Production', 'Known problems'], ['legacy_customers', '20', '1.2 M', 'duplicates, bad e-mails, text dates, garbled accents'], ['legacy_orders', '30', '38 M', 'orphans, text dates, mixed-case status, copied customer name'], ['legacy_order_lines', '62', '120 M', 'orphans, copied product name, prices that changed'], ['v_open_orders', 'view', '–', 'a consumer you must not forget']],
      c: ['warn', 'The sample is tiny so you can see every row. The methods are the ones that work on 180 GB: that is why batches, checkpoints and verification matter.'],
      learn: [['f', 'create-tables-types'], ['f', 'sql-types-dialects']],
      add: ['lc'],
      f: [['lc', 'lo', 'dim', 'cust_id (no FK)'], ['lo', 'll', 'dim', 'order_id (no FK)']],
      o: { note: { t: 'Dates are text, accents are garbled, nothing is enforced: no FKs, no CHECKs.' } }, m: ['0', '0', '0', 'assess'] },
    { ph: P1, n: 'Inventory', h: 'Your turn: count what is there',
      p: ['An inventory starts with the simplest question: **how many rows are in each table?** In production you would read `information_schema.tables` (its row counts are estimates); on the sample you can count exactly.'],
      task: { k: 'sql', q: 'Return one row per legacy table with the columns `table_name` and `row_count` (use `COUNT(*)` and `UNION ALL`), ordered by `table_name`. Cover `legacy_customers`, `legacy_orders` and `legacy_order_lines`.',
        learn: L.inv,
        hint: 'SELECT \'legacy_customers\' AS table_name, COUNT(*) AS row_count FROM legacy_customers UNION ALL SELECT \'legacy_orders\', COUNT(*) FROM legacy_orders UNION ALL … then ORDER BY table_name at the very end.',
        answer: 'There are **20 customers, 30 orders and 62 order lines**: a complete picture on the sample and a first line for the migration plan. In production the same idea runs against `information_schema.tables` (`table_rows`, `data_length`, `index_length`); remember its row counts are only **estimates** for InnoDB, so use exact `COUNT(*)` on the sample and on the final verification, never as a casual query on a 120 M-row table at peak.',
        sql: { starter: '-- one row per table: table_name, row_count\nSELECT COUNT(*) FROM legacy_customers;', ordered: true,
          solution: `SELECT 'legacy_customers' AS table_name, COUNT(*) AS row_count FROM legacy_customers
UNION ALL SELECT 'legacy_orders', COUNT(*) FROM legacy_orders
UNION ALL SELECT 'legacy_order_lines', COUNT(*) FROM legacy_order_lines
ORDER BY table_name;` },
        sol: { o: { note: { t: 'Inventory: 20 customers, 30 orders, 62 lines (sample). Production: 1.2 M / 38 M / 120 M.' } }, m: ['0', '0', '0', 'assess'] } } },
    { ph: P1, n: 'Sizes and time', tag: 'CONCEPT', h: 'Row counts are not enough: measure gigabytes',
      p: ['What decides the **method** is the size in bytes, not the row count: a table with 1 M rows of `BLOB`s can be bigger than one with 100 M narrow rows. Read `data_length` (the clustered index, i.e. the rows) and `index_length` (every secondary index) from `information_schema.tables`, and add them up per table and in total. Note the **growth rate** too (rows per day): the copy has to finish while the table keeps growing.', 'Then do **napkin math** (the course on system design calls it that). A physical copy over a gigabit network moves roughly 40–100 MB/s in practice; a logical dump and reload is several times slower because every row is parsed and every index rebuilt. If one copy takes hours, you already know a stop-the-world move would break the downtime budget, and that a **background copy plus catch-up** is the only option. This is the number that turns an opinion into a decision.'],
      code: { title: 'MYSQL 5.7 · SIZES FROM INFORMATION_SCHEMA (RUN ON THE OLD SERVER)', noviz: true, src: `SELECT table_name,
       table_rows,                                             -- an estimate for InnoDB
       ROUND(data_length  / 1024 / 1024 / 1024, 2) AS data_gb,
       ROUND(index_length / 1024 / 1024 / 1024, 2) AS index_gb,
       ROUND((data_length + index_length) / 1024 / 1024 / 1024, 2) AS total_gb
FROM information_schema.tables
WHERE table_schema = 'beanline'
ORDER BY data_length + index_length DESC;

-- legacy_order_lines   119,800,000   96.40   31.20   127.60
-- legacy_orders         38,100,000   31.70   12.10    43.80
-- legacy_customers       1,210,000    6.10    2.30     8.40   (about 180 GB in total)` },
      learn: L.size,
      add: ['inv'],
      f: [['inv', 'lc', 'good'], ['inv', 'lo', 'good'], ['inv', 'll', 'good']],
      o: { note: { t: '180 GB, growing every day: a copy takes hours, so the old database must keep serving meanwhile.' } }, m: ['0', '0', '0', 'assess'] },
    { ph: P1, n: 'Copy time', h: 'Your turn: how long is one plain copy?',
      p: ['The new server and the old one are in the same data centre. Measured throughput for a physical copy between them is about **40 MB/s** (the old server’s disks are slow).'],
      task: { k: 'num', q: 'How many hours does it take just to copy 180 GB at 40 MB/s?', unit: 'hours', calc: '180 * 1024 / 40 / 3600', tol: 0.05, learn: L.size,
        hint: 'Convert GB to MB (× 1,024), divide by MB/s to get seconds, then divide by 3,600.',
        answer: '180 × 1,024 / 40 = 4,608 seconds ≈ **1.3 hours** of pure copying, and a logical dump/restore (which re-parses rows and rebuilds indexes) is typically **3–10× slower**. Meanwhile the shop keeps taking orders, so whatever you copied at minute 1 is already stale at minute 90. Conclusion: the old database must keep serving while a background job copies, and a **change stream** must catch up the difference. That is the shape of every zero-downtime migration.',
        sol: { o: { note: { t: '1.3 h of raw copy, hours more for a real restore: copy in the background, then catch up.' } } } } },
    { ph: P1, n: 'Dependencies', tag: 'CONCEPT', h: 'Everything that touches the database',
      p: ['A database is rarely used only by the application you know. Make a list of **every consumer**: the web app and its ORM, the **cron jobs** and scripts (often with the host name hard-coded), **BI tools** and analysts with read-only accounts, **ETL** feeding a warehouse, partner integrations that connect with a shared account, **backup and monitoring** agents, and objects living **inside** the database: **views, triggers, stored routines and events** (here: `v_open_orders`). Each one must either be moved, rewritten or consciously retired.', 'Find them with evidence, not memory: list **accounts and hosts** that connected (`performance_schema.accounts`, `SHOW PROCESSLIST`), look at the **statement digest** summary for the queries that actually run, grep the code and the crontabs for the host name, and sample the **general log** for a day if you can afford it. Repeat the survey near the end: the consumer nobody remembered is the one that breaks on cutover day.'],
      code: { title: 'MYSQL · WHO USES THE DATABASE?', noviz: true, src: `-- accounts and hosts that connected since the server started
SELECT user, host, current_connections, total_connections
FROM performance_schema.accounts ORDER BY total_connections DESC;

-- the statements that really run (normalised), most expensive first
SELECT digest_text, count_star, ROUND(sum_timer_wait / 1e12, 1) AS total_seconds
FROM performance_schema.events_statements_summary_by_digest
WHERE schema_name = 'beanline' ORDER BY sum_timer_wait DESC LIMIT 20;

-- objects inside the database that reference a table
SELECT table_name AS view_name FROM information_schema.views
WHERE table_schema = 'beanline' AND view_definition LIKE '%legacy_orders%';
SELECT trigger_name, event_object_table FROM information_schema.triggers WHERE trigger_schema = 'beanline';
SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'beanline';` },
      learn: L.dep,
      o: { note: { t: 'Consumers: web app, cron scripts, BI account, partner CSV, the view v_open_orders.' } }, m: ['0', '0', '0', 'assess'] },
    { ph: P1, n: 'Hidden consumers', h: 'Your turn: what must be on the list?',
      p: ['The team lists the obvious: the web app. A quick survey of connections, crontabs and the schema turns up several more things.'],
      task: { k: 'multi', q: 'Which of these are consumers you must track down and migrate or retire? (select all that apply)',
        opts: ['A nightly export script on a cron server, with the database host name hard-coded', 'A BI dashboard using a read-only account that nobody on the team remembers creating', 'The view `v_open_orders`, which selects from `legacy_orders`', 'The size of the MySQL error-log file', 'A partner’s weekly CSV import that logs in with the shared `reports` account', 'The colour theme of the admin dashboard'],
        ans: [0, 1, 2, 4], learn: L.dep,
        hint: 'A consumer reads or writes the data, or is defined on top of it. Which options do that?',
        answer: 'The **cron script**, the **BI account**, the **view** (it must be recreated on the new server, or it breaks with the old table name) and the **partner import** are all real consumers: each would silently fail or read stale data after the cutover. The error-log size and the dashboard colour touch no data. Keep this list as a living document: every item gets an owner, a new connection string, a test, and a date. The surprise on cutover day is the account nobody wrote down.',
        sol: { o: { note: { t: 'Four hidden consumers found: cron script, BI account, view, partner import.' }, inv: { s: 'good' } }, m: ['0', '0', '0', 'assess'] } } },
    { ph: P1, n: 'Profiling', tag: 'CONCEPT', h: 'Profile the data before you design for it',
      p: ['**Data profiling** means asking the data about itself with small, cheap queries, and writing the answers down. You need four kinds. **NULL and blank rate** per column: how many rows are missing a value, and does “missing” appear as `NULL`, as an empty string `\'\'`, or as a magic value? (The two are different: `WHERE email = NULL` is never true, and `\'\'` is a value.) **Orphans**: child rows whose parent does not exist, found with `LEFT JOIN … WHERE parent.id IS NULL` or `NOT EXISTS`. **Duplicates**: rows that are “the same” by a business key, found with `GROUP BY … HAVING COUNT(*) > 1`, usually after normalising case and spaces. **Malformed values**: dates in several formats, invalid e-mails, impossible numbers.', 'Every finding needs a **decision**, because the target will have constraints the source never had: a `UNIQUE` e-mail, a `FOREIGN KEY`, a `DATE` column. For each problem choose one of four fates: **fix it** (normalise the case, repair the accents), **default it** (a missing status becomes inactive), **quarantine it** (copy the row into a rejects table with the reason, so a person can look at it) or **drop it** with a documented reason. The next four tasks measure the problems you will meet; a migration without this list is a guess.'],
      table: [['Check', 'Query shape', 'Likely fate'], ['NULL / blank', 'COUNT, SUM(CASE WHEN … IS NULL)', 'default or quarantine'], ['Orphans', 'LEFT JOIN … IS NULL', 'quarantine'], ['Duplicates', 'GROUP BY … HAVING COUNT(*) > 1', 'merge into one survivor'], ['Bad formats', 'CASE + LIKE', 'convert or NULL']],
      learn: L.nulls,
      o: { note: { t: 'Profile: NULLs and blanks, orphans, duplicates, bad formats. Each finding gets a fate.' } }, m: ['0', '0', '0', 'assess'] },
    { ph: P1, n: 'NULLs and blanks', h: 'Your turn: how many e-mails are missing?',
      p: ['`legacy_customers.email` is nullable and has no check, and an old signup form let users submit an empty field. In the old application, a customer can be reached by e-mail or by phone.'],
      task: { k: 'sql', q: 'In **one row** return `total` (all customers), `nulls` (e-mail is `NULL`) and `empties` (e-mail is the empty string). Use `SUM(CASE WHEN … THEN 1 ELSE 0 END)`.',
        learn: L.nulls,
        hint: 'SELECT COUNT(*) AS total, SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS nulls, SUM(CASE WHEN email = \'\' THEN 1 ELSE 0 END) AS empties FROM legacy_customers; (use IS NULL, not = NULL).',
        answer: 'Of **20 customers, 1 has `NULL` and 1 has an empty string**. The two look the same in a report but behave differently: `email = \'\'` matches the second and never the first; and a `UNIQUE` index allows many `NULL`s but only **one** empty string, so migrating blanks as they are would make the second blank customer fail. **Decision:** store a missing e-mail as `NULL` in the target (`NULLIF(TRIM(email), \'\')`), and keep the customer.',
        sql: { starter: '-- total, nulls, empties in one row\nSELECT COUNT(*) AS total FROM legacy_customers;',
          solution: `SELECT COUNT(*) AS total,
       SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS nulls,
       SUM(CASE WHEN email = '' THEN 1 ELSE 0 END) AS empties
FROM legacy_customers;` },
        sol: { o: { note: { t: 'Finding 1: one NULL and one empty e-mail. Target rule: blank → NULL.' }, lc: { s: 'hot' } }, m: ['0', '0', '1', 'assess'] } } },
    { ph: P1, n: 'Orphan orders', h: 'Your turn: orders without a customer',
      p: ['`legacy_orders.cust_id` was never declared as a foreign key (MyISAM ignores them), and customers were deleted over the years. Any such order will be **rejected** by the target’s foreign key, so you need to know exactly which ones they are.'],
      task: { k: 'sql', q: 'List the orders whose `cust_id` has no row in `legacy_customers`: columns `order_id` and `cust_id`, ordered by `order_id`.',
        learn: L.orph,
        hint: 'FROM legacy_orders o LEFT JOIN legacy_customers c ON c.cust_id = o.cust_id WHERE c.cust_id IS NULL (or use NOT EXISTS).',
        answer: 'Orders **1015 (customer 99)** and **1022 (customer 77)** point at customers that no longer exist. A `LEFT JOIN … WHERE c.cust_id IS NULL` keeps the unmatched rows (an **anti-join**). **Decision:** these two orders go to a **`migration_rejects`** table with the reason “customer not found” instead of being dropped silently or breaking the load. The same pattern finds order lines whose order is missing (lines 61 and 62, order 9999).',
        sql: { starter: '-- orders with no matching customer\nSELECT order_id, cust_id FROM legacy_orders;', ordered: true,
          solution: `SELECT o.order_id, o.cust_id
FROM legacy_orders o
LEFT JOIN legacy_customers c ON c.cust_id = o.cust_id
WHERE c.cust_id IS NULL
ORDER BY o.order_id;` },
        sol: { o: { note: { t: 'Finding 2: orders 1015 and 1022 have no customer. They will be quarantined.' }, lo: { s: 'hot' } }, m: ['0', '0', '2', 'assess'] } } },
    { ph: P1, n: 'Duplicate customers', h: 'Your turn: the same person twice',
      p: ['The target will have a **`UNIQUE` constraint on `email`**. In the old table nobody enforced it, and addresses were typed with different capitalisation (`Raj.Patel@Mail.test` and `raj.patel@mail.test`). Count duplicates the way the new constraint will see them: ignore case, and ignore `NULL` and blank values.'],
      task: { k: 'sql', q: 'Return each e-mail (lower-cased) that appears more than once among non-blank e-mails: columns `email_key` and `n`, ordered by `email_key`.',
        learn: L.dup,
        hint: 'GROUP BY LOWER(email) with HAVING COUNT(*) > 1; filter out NULL and \'\' in WHERE before grouping; the alias for LOWER(email) is email_key.',
        answer: '**`lee@wong.test` (2)** and **`raj.patel@mail.test` (2)**. Customers 7 and 15 are one person (a double click), and 5 and 19 are another (differing case). **Decision:** keep the lowest id as the **survivor**, do not copy the others, and **re-point their orders** to the survivor, otherwise their order history disappears. Always normalise before comparing: grouping on the raw column would have hidden the Raj pair.',
        sql: { starter: '-- duplicate e-mails ignoring case\nSELECT email FROM legacy_customers;', ordered: true,
          solution: `SELECT LOWER(email) AS email_key, COUNT(*) AS n
FROM legacy_customers
WHERE email IS NOT NULL AND email <> ''
GROUP BY LOWER(email)
HAVING COUNT(*) > 1
ORDER BY email_key;` },
        sol: { o: { note: { t: 'Finding 3: two duplicate people (7 = 15, 5 = 19). Lowest id survives; orders are re-pointed.' }, lc: { s: 'hot' } }, m: ['0', '0', '3', 'assess'] } } },
    { ph: P1, n: 'Dates', tag: 'CONCEPT', h: 'Dates stored as text',
      p: ['The legacy date columns are `VARCHAR(20)`, and over ten years they received **three formats**: ISO `2016-03-14`, American `03/22/2016` (month first) and European `11.07.2016` (day first, dots), plus the placeholder **`0000-00-00`** that old MySQL stored for an unknown date. The month-first versus day-first question has no universal answer for a single value (`04/02/2017` is 2 April or 4 February); you decide from the **evidence**: in the slash format a day above 12 appears (`03/22/2016`, `08/14/2018`), so it is month first; the dotted format with a day above 12 (`23.09.2017`) is day first.', 'MySQL 8’s default `sql_mode` includes **`STRICT_TRANS_TABLES`, `NO_ZERO_DATE` and `NO_ZERO_IN_DATE`**: inserting `0000-00-00` into a `DATE` column is an **error**, not a warning. So the zero date must become `NULL` (“unknown”), never the invented `1970-01-01`. In real MySQL you would parse with `STR_TO_DATE(d, \'%m/%d/%Y\')`; the browser engine has no such function, so the tasks use the portable equivalent: classify with `LIKE` patterns (`_` matches one character) and rebuild the ISO text with `SUBSTRING` and `CONCAT`.'],
      code: [{ title: 'SQL · TEXT DATE → ISO DATE (RUNS HERE)', noviz: true, src: `CASE
  WHEN d LIKE '____-__-__' AND d <> '0000-00-00' THEN d                       -- 2016-03-14
  WHEN d LIKE '__/__/____' THEN CONCAT(SUBSTRING(d, 7, 4), '-',               -- 03/22/2016  (MM/DD/YYYY)
                                       SUBSTRING(d, 1, 2), '-', SUBSTRING(d, 4, 2))
  WHEN d LIKE '__.__.____' THEN CONCAT(SUBSTRING(d, 7, 4), '-',               -- 11.07.2016  (DD.MM.YYYY)
                                       SUBSTRING(d, 4, 2), '-', SUBSTRING(d, 1, 2))
  ELSE NULL                                                                   -- 0000-00-00 and anything unknown
END` }, { title: 'MYSQL 8 · WITH STR_TO_DATE', noviz: true, src: `SELECT COALESCE(
         STR_TO_DATE(d, '%Y-%m-%d'),      -- NULL when the pattern does not fit
         STR_TO_DATE(d, '%m/%d/%Y'),
         STR_TO_DATE(d, '%d.%m.%Y')
       ) AS iso_date
FROM legacy_customers;
-- '0000-00-00' fails every pattern (with NO_ZERO_DATE) and comes out as NULL.` }],
      learn: L.date,
      o: { note: { t: 'Three date formats plus 0000-00-00. The zero date becomes NULL, never 1970-01-01.' } }, m: ['0', '0', '3', 'assess'] },
    { ph: P1, n: 'Date formats', h: 'Your turn: classify the signup dates',
      p: ['Before converting, **count each format**. A format with an unexpected count is a signal: a fourth format that nobody noticed would show up as `other`.'],
      task: { k: 'sql', q: 'Count `signup_date` values per format class with the columns `format` and `n`, ordered by `format`. The classes are `zero` (`0000-00-00`), `iso` (`YYYY-MM-DD`), `us` (`MM/DD/YYYY`), `dotted` (`DD.MM.YYYY`) and `other`.',
        learn: L.date,
        hint: 'A CASE expression with LIKE patterns: test zero first, then \'____-__-__\', \'__/__/____\', \'__.__.____\', ELSE \'other\'; GROUP BY the CASE (or GROUP BY 1) and ORDER BY format.',
        answer: '**iso 11, us 4, dotted 3, zero 2**, and **no `other`**, so the three conversion rules cover everything. The order of the `WHEN` branches matters: `0000-00-00` also matches the ISO pattern `____-__-__`, so it must be tested first. **Decision:** convert the three formats, set the two zero dates to `NULL`, and keep a count of nulls as a check in the verification phase. A `LIKE` pattern validates the shape only; in production you would additionally reject impossible dates such as month 13.',
        sql: { starter: '-- one row per format class: format, n\nSELECT signup_date FROM legacy_customers;', ordered: true,
          solution: `SELECT CASE WHEN signup_date = '0000-00-00' THEN 'zero'
            WHEN signup_date LIKE '____-__-__' THEN 'iso'
            WHEN signup_date LIKE '__/__/____' THEN 'us'
            WHEN signup_date LIKE '__.__.____' THEN 'dotted'
            ELSE 'other' END AS format,
       COUNT(*) AS n
FROM legacy_customers
GROUP BY 1
ORDER BY format;` },
        sol: { o: { note: { t: 'Finding 4: iso 11 · us 4 · dotted 3 · zero 2 · other 0.' }, lc: { s: 'hot' } }, m: ['0', '0', '4', 'assess'] } } },
    // ───────────── 2 · Target design
    { ph: P2, n: 'Mapping', tag: 'CONCEPT', h: 'Source to target: a mapping table, not a feeling',
      p: ['A migration needs a **mapping document**: for every source column, where it goes, with what type, and what transformation. Writing it forces the decisions that profiling raised. Three legacy tables become **five** target tables: a `customers` table (deduplicated, e-mail unique and nullable, a real `DATE`, a boolean-like `is_active`), an `orders` table (a real foreign key to customers, a `DATE`, a checked lower-case `status`) and an `order_lines` table, plus a new **`products`** table pulled out of the order lines, and **`migration_rejects`** for rows that cannot move yet.', 'The reason for splitting out `products` is **third normal form**: in `legacy_order_lines` the product’s name depends on `product_code`, not on the line, so it is stored again in every line and drifts (`Grinder Pro` versus `Grinder PRO`). Likewise the customer’s name sits in every order. 3NF puts each fact in exactly one place. Keep one thing deliberately: **`unit_price` stays on the line**, because it is the price **at the time of sale**, not a fact about the product.'],
      table: [['Source', 'Target', 'Transformation'], ['legacy_customers.cust_id', 'customers.id', 'keep ids (children point at them); duplicates merged to the lowest id'], ['name, notes', 'customers.full_name, notes', 'repair garbled accents (utf8mb4)'], ['email', 'customers.email (UNIQUE, NULL)', 'lower-case; blank or invalid → NULL'], ['signup_date (text)', 'customers.signup_date DATE', 'three formats → ISO; 0000-00-00 → NULL'], ['status (A, a, I, NULL)', 'customers.is_active 0/1', 'A/a → 1, otherwise 0'], ['legacy_orders', 'orders', 'status lower-case; date → DATE; cust_name dropped; orphans → rejects'], ['legacy_order_lines', 'order_lines + products', 'product_name moves to products (one row per code)'], ['(new)', 'migration_rejects', 'source_table, source_id, reason']],
      c: ['key', 'Keep the old primary keys. Every child row, bookmark, invoice PDF and external system points at them; renumbering turns a data move into a data rewrite.'],
      learn: L.map,
      add: ['tc', 'tp', 'to', 'tl'],
      f: [['lc', 'tc', 'good'], ['lo', 'to', 'good'], ['ll', 'tl', 'good'], ['ll', 'tp', 'acc2', 'product_name']],
      o: { note: { t: 'Three legacy tables become customers, products, orders and order_lines (+ rejects later).' } }, m: ['0', '0', '4', 'design'] },
    { ph: P2, n: 'Types', h: 'Your turn: choose the target types',
      p: ['The legacy `signup_date` is text, and `total` is already `DECIMAL(10,2)`. The target gets real types so the database can **validate, compare and index** them.'],
      task: { k: 'mcq', q: 'Which pair is the best choice for `orders.ordered_on` and `orders.total` in the new schema?',
        opts: ['`DATE` and `DECIMAL(10,2)`', '`VARCHAR(10)` and `FLOAT`, for flexibility', '`TIMESTAMP` and `DOUBLE`', '`INT` (days since 1970) and `DECIMAL(10,2)`'],
        ans: 0, learn: L.types,
        why: ['', 'Text dates are exactly how the legacy mess started, and `FLOAT` cannot represent 0.1 exactly: money would drift by cents.', '`TIMESTAMP` stops at 2038 and carries a time zone you do not have; `DOUBLE` is binary floating point, wrong for money.', 'An integer day count is compact but unreadable in every query and tool, and it re-creates the “format” problem in a new shape.'],
        hint: 'A date should be a date type (so the database rejects 2023-02-30); money needs exact decimal arithmetic.',
        answer: '**`DATE`** (a calendar day with no time or zone, validated by the engine, comparable and range-indexable) and **`DECIMAL(10,2)`** (exact: 0.1 + 0.2 is 0.3). Binary floating point (`FLOAT`, `DOUBLE`) is for measurements, never for money. Choosing types is where you remove the legacy problems for good: after this, an impossible date can no longer be stored.',
        sol: { o: { note: { t: 'Types: DATE for days, DECIMAL for money, TINYINT for flags, utf8mb4 for text.' } } } } },
    { ph: P2, n: 'utf8mb4 and mojibake', tag: 'CONCEPT', h: 'Why “Café” became “CafÃ©”',
      p: ['Computers store text as bytes. In **UTF-8** the letter `é` is **two bytes**, `C3 A9`. The legacy server, though, declared its connections and columns as **latin1**, a single-byte set where every byte is one character. When the application sent UTF-8 bytes over a latin1 connection, MySQL stored the two bytes untouched, and when anything later **read them as latin1** it showed two characters: byte `C3` is `Ã` and byte `A9` is `©`. So `Café` shows as `CafÃ©`. This garbling is called **mojibake**; the data are not lost, they are **mislabelled**.', 'The new server should use **`utf8mb4`**, which is real UTF-8 (4 bytes per character, so emoji work). Beware that MySQL’s old `utf8` is `utf8mb3`: at most three bytes, **no emoji**. In MySQL 8 the default is `utf8mb4` with the collation `utf8mb4_0900_ai_ci`. The repair has one rule: **convert exactly once**. The classic statement is `CONVERT(CAST(CONVERT(col USING latin1) AS BINARY) USING utf8mb4)`: read the stored characters back as the original bytes, then reinterpret those bytes as UTF-8. Run it twice, or on rows that are already correct, and you make things worse, so guard it and test it on a copy. The browser engine has no `CONVERT … USING`, so the tasks use a `REPLACE` chain for the pairs that occur in the data.'],
      code: [{ title: 'BYTES · WHAT HAPPENED', noviz: true, src: `character  UTF-8 bytes   read as latin1
é          C3 A9         Ã ©     -> "CafÃ©"
ü          C3 BC         Ã ¼     -> "MÃ¼ller"
ë          C3 AB         Ã «     -> "ZoÃ«"` }, { title: 'SQL · REPAIR CHAIN (RUNS HERE)', noviz: true, src: `-- one REPLACE per pair that occurs in the data; guard it so it is applied once
SELECT REPLACE(REPLACE(REPLACE(name, 'Ã©', 'é'), 'Ã¼', 'ü'), 'Ã«', 'ë') AS full_name
FROM legacy_customers
WHERE name LIKE '%Ã%';` }, { title: 'MYSQL 8 · REAL CONVERSION', noviz: true, src: `-- bytes were UTF-8 but labelled latin1: re-read them as UTF-8
UPDATE new_customers
SET full_name = CONVERT(CAST(CONVERT(full_name USING latin1) AS BINARY) USING utf8mb4)
WHERE full_name LIKE '%Ã%';        -- guard: only rows that show the signature

-- or fix it at the source with mysqldump --default-character-set=latin1 and a
-- charset-aware import; never repair twice.` }],
      learn: L.moj,
      o: { note: { t: 'Garbled accents are UTF-8 bytes read as latin1. Repair once, and store as utf8mb4.' }, lc: { s: 'bad' } }, m: ['0', '0', '5', 'design'] },
    { ph: P2, n: 'Reading mojibake', h: 'Your turn: diagnose the garbled text',
      p: ['A customer’s note in the old database reads `CafÃ© owner, wholesale`. A developer suggests that “MySQL 8 breaks accents”.'],
      task: { k: 'mcq', q: 'What is the most accurate explanation of `CafÃ©`?',
        opts: ['The text was UTF-8 bytes (`é` = two bytes) that were stored and read as latin1, so each byte became its own character', 'The column is too short, so MySQL cut the accent off', 'MySQL 8 adds `Ã` in front of every accented letter automatically', 'The note was encrypted and shows the cipher text'],
        ans: 0, learn: L.moj,
        why: ['', 'Truncation removes characters from the end; here every accent was replaced by exactly two other characters, in the middle of the text.', 'The new server has not touched the data yet: the garbling is already in the legacy database.', 'Encryption would produce unreadable bytes, not a regular, reversible pattern.'],
        hint: 'Count the characters: one `é` became two characters. Which encoding uses two bytes for `é`?',
        answer: 'It is **mojibake**: `é` is the two UTF-8 bytes `C3 A9`, which a latin1 reading shows as `Ã` and `©`. The pattern is regular, so it is **reversible**: reinterpret the bytes (`CONVERT … USING`) or, for a handful of known pairs, `REPLACE(text, \'Ã©\', \'é\')`. Repair **during the backfill** (transform while copying) and **only once**, then confirm no `Ã` remains in the target.',
        sol: { o: { note: { t: 'Cause: UTF-8 bytes read as latin1. Fix once, during the copy.' } } } } },
    { ph: P2, n: 'Normalising', h: 'Your turn: which columns must not be copied as they are?',
      p: ['Apply 3NF to the mapping. A column violates it when it depends on **another non-key column** instead of the row’s key. Look at `legacy_orders(order_id, cust_id, cust_name, order_date, status, total, ship_city)` and `legacy_order_lines(line_id, order_id, product_code, product_name, unit_price, qty)`.'],
      task: { k: 'multi', q: 'Which columns should NOT be copied as they are into the new `orders` and `order_lines` tables? (select all that apply)',
        opts: ['`legacy_orders.cust_name`: it depends on `cust_id` (the customer), not on the order', '`legacy_order_lines.product_name`: it depends on `product_code`, not on the line', '`legacy_order_lines.unit_price`: the price charged on that line', '`legacy_orders.ship_city`: where this order was shipped', '`legacy_orders.order_date`: when the order was placed'],
        ans: [0, 1], learn: L.nf,
        hint: 'Ask: does this value describe the order/line, or does it describe the customer/product that the row points at?',
        answer: '`cust_name` describes the **customer** and `product_name` describes the **product**: stored in every order and line they drift (`Nuria Pérez` versus `Nuria Perez`, `Grinder Pro` versus `Grinder PRO`). In the target they live once, in `customers` and `products`, and the child rows hold a foreign key. `unit_price` is **history** (what was charged then; the list price can change), `ship_city` is the address used for that order, and `order_date` belongs to the order, so all three stay. `total` is a stored snapshot you can **verify** against the sum of the lines: a deliberate, documented denormalization.',
        sol: { o: { note: { t: 'cust_name and product_name leave the child tables. unit_price stays: it is history.' }, tp: { s: 'good' } }, m: ['0', '0', '5', 'design'] } } },
    // ───────────── 3 · Strategy
    { ph: P3, n: 'Big-bang or phased', tag: 'CONCEPT', h: 'Three ways to move',
      p: ['**Big-bang**: stop the application, copy everything, point the app at the new database, restart. It is simple and has one great weakness: the downtime equals the copy time, and if something is wrong you find out **after** everyone is waiting. It is right for small databases, for internal tools, and when a maintenance window is acceptable. **Phased** (table by table or feature by feature): move the least risky tables first and let the application read each from wherever it lives. It reduces the blast radius but means two databases for a while, with cross-database queries and consistency problems to design around.', '**Expand / contract with live sync** is the standard answer when downtime is not acceptable: add the new structure beside the old one, **copy in the background**, keep the copy **in sync** with a change stream, **verify**, then switch reads and writes in small, reversible steps, and only then remove the old structure. It costs the most engineering (there are two worlds to maintain), but each step is small, measurable and reversible, and the cutover itself shrinks to minutes.'],
      table: [['Strategy', 'Downtime', 'Risk', 'Rollback', 'Effort'], ['Big-bang dump & load', 'copy time (hours)', 'found out late', 'restore the old DB', 'low'], ['Phased, table by table', 'small per step', 'two live databases', 'per table', 'medium'], ['Expand / contract + live sync', 'minutes', 'low: verified before the flip', 'switch back, reverse sync', 'high']],
      learn: L.strat,
      o: { note: { t: 'Dump & load = hours of downtime. Expand/contract = minutes, at the price of more engineering.' } }, m: ['0', '0', '5', 'strategy'] },
    { ph: P3, n: 'Choose a strategy', h: 'Your turn: pick for Beanline',
      p: ['The numbers so far: **180 GB**, **about 1.3 hours** of raw copying (hours more for a real restore), orders arriving all day, and a business rule of **at most 5 minutes** of downtime, in a night window.'],
      task: { k: 'mcq', q: 'Which strategy fits Beanline?',
        opts: ['Expand/contract: copy in the background, keep it in sync with a change stream, verify, then a short cutover', 'Big-bang: stop the shop at midnight, dump, restore, restart, and hope it fits in 5 minutes', 'Point the application at the new empty database and migrate old rows lazily when someone reads them', 'Tell customers the shop is closed for a weekend and run the dump twice to be safe'],
        ans: 0, learn: L.strat,
        why: ['', 'The raw copy alone is 1.3 hours, many times the 5-minute budget, and a failure leaves you with no time to roll back.', 'Lazy migration leaves two sources of truth for years: reports and joins break, and old rows that nobody reads never move.', 'It ignores the budget and the revenue. “Run it twice” is not a verification method.'],
        hint: 'Which option makes the downtime independent of the amount of data?',
        answer: '**Expand/contract with live sync.** The long copy happens **while the old database keeps serving**; a change stream catches up what changed meanwhile; verification proves both sides match; and the only downtime is the final freeze (drain the stream, flip the switch), measured in minutes. Big-bang would need the whole copy inside the window, and lazy migration never finishes.',
        sol: { o: { note: { t: 'Strategy: expand → backfill → sync → verify → switch reads → switch writes → contract.' } }, m: ['0', '0', '5', 'strategy'] } } },
    { ph: P3, n: 'Expand / contract', tag: 'CONCEPT', h: 'Parallel change: add, move, switch, remove',
      p: ['**Expand / contract** (also called *parallel change*) splits a risky change into steps that are each safe on their own. **Expand**: add the new thing next to the old one and change nothing that exists, so deploying it can break no one. **Migrate**: copy the data and make the application write to both or read through a compatibility layer. **Contract**: when nothing uses the old thing any more, remove it. Between the steps you can stop for days: the system is correct in every intermediate state, and you can go **back one step** instead of restoring from a backup.', 'Stripe describes the same pattern for moving a live payments database as four moves: **dual-write** (new writes go to both), **backfill** the old rows, **switch reads** to the new source, then **switch writes** and finally delete the old path. Every move is behind a **flag** you can flip back, and the old database keeps receiving or can be re-synchronised from the new one until you are confident. The ordering rule is the heart of it: **reads can move before writes**, because a wrong read is harmless and instantly reversible, while a wrong write is data.'],
      learn: L.ec,
      o: { note: { t: 'Every intermediate state is correct, and you can always go back one step.' } }, m: ['0', '0', '5', 'strategy'] },
    { ph: P3, n: 'The order of things', h: 'Your turn: put the migration in order',
      p: ['Assemble the whole plan in the order that keeps the system correct at every moment.'],
      task: { k: 'order', q: 'Put the expand/contract migration in order.',
        items: ['Expand: add the new schema next to the old one (additive changes only)', 'Backfill: copy and repair the old rows in batches', 'Sync: keep the new side current with ongoing writes (dual-write or change capture)', 'Verify: compare counts, checksums and sampled rows, and shadow-read', 'Switch reads, then writes, behind a flag', 'Contract: remove the old tables, the sync and the compatibility code'],
        learn: L.ec,
        hint: 'You cannot copy into tables that do not exist, and you must not remove anything until nothing uses it.',
        answer: '**Expand → backfill → sync → verify → switch (reads, then writes) → contract.** Sync starts **before** the backfill finishes in practice (so nothing is missed in the gap), and verification runs repeatedly, not once. The two golden rules: every step before “switch” is invisible to users, and “contract” happens last, after a soak period, because it is the only irreversible step.',
        sol: { o: { note: { t: 'Order: expand · backfill · sync · verify · switch · contract.' } } } } },
    { ph: P3, n: 'Change capture', tag: 'CONCEPT', h: 'Keeping up: dual-write, triggers, CDC and online-DDL tools',
      p: ['While the backfill runs, orders keep arriving. Four ways to keep the copy current. **Dual-write**: the application writes to both databases. It needs no infrastructure, but two writes are **not atomic**: one can succeed and the other fail, and every writer (including cron scripts you forgot) must be changed. **Triggers** on the old tables write each change into a **change log** that a job applies to the target; this is how `pt-online-schema-change` works. It is simple and exact, and it adds cost to every write on a hot table. **Change data capture (CDC)** reads the database’s **binary log**: **Debezium** runs on Kafka Connect, reads committed changes in order and publishes them, with no change to the application and no extra work inside transactions. **Native replication** (5.7 → 8.0 is a supported upgrade path) copies everything as-is but cannot transform or normalise.', '**gh-ost** and **pt-online-schema-change** solve a related problem: changing the structure of a **huge live table** (adding a column, changing a type). Both build a shadow copy of the table, copy rows in chunks, keep it updated (gh-ost from the binary log, pt-osc with triggers), then swap names atomically. You will meet them in the **expand** and **contract** phases whenever an `ALTER TABLE` would lock a table of 100 M rows. CDC needs `binlog_format = ROW`, `binlog_row_image = FULL`, GTIDs and an account with the replication privileges on the source.'],
      table: [['Method', 'Needs app change', 'Ordering', 'Cost on the source', 'Weakness'], ['Dual-write', 'yes, every writer', 'none guaranteed', 'one extra write', 'not atomic, drift'], ['Triggers + change log', 'no', 'exact (log order)', 'trigger on every write', 'hot-table overhead'], ['CDC (binlog, Debezium)', 'no', 'commit order', 'almost none', 'needs ROW binlog + Kafka'], ['Native replication', 'no', 'exact', 'almost none', 'no transformation']],
      code: [{ title: 'DEBEZIUM · MYSQL CONNECTOR (JSON)', noviz: true, src: `{
  "name": "beanline-legacy",
  "config": {
    "connector.class": "io.debezium.connector.mysql.MySqlConnector",
    "database.hostname": "legacy-db.internal",
    "database.port": "3306",
    "database.user": "cdc_reader",
    "database.password": "(from the secrets store)",
    "database.server.id": "184054",
    "topic.prefix": "beanline",
    "database.include.list": "beanline",
    "table.include.list": "beanline.legacy_customers,beanline.legacy_orders,beanline.legacy_order_lines",
    "snapshot.mode": "initial",
    "schema.history.internal.kafka.bootstrap.servers": "kafka:9092",
    "schema.history.internal.kafka.topic": "schema-history.beanline"
  }
}` }, { title: 'SHELL · gh-ost (ONLINE ALTER ON A BIG TABLE)', noviz: true, src: `gh-ost \\
  --host=legacy-replica.internal --database=beanline --table=legacy_orders \\
  --alter="ADD COLUMN ordered_on DATE NULL" \\
  --chunk-size=1000 --max-lag-millis=1500 \\
  --cut-over=default --execute
# builds _legacy_orders_gho, copies in chunks, tails the binary log from a replica,
# then swaps the tables atomically in the cut-over` }],
      learn: L.cdc,
      o: { note: { t: 'Triggers or binlog CDC keep the copy current; gh-ost and pt-osc change huge tables safely.' } }, m: ['0', '0', '5', 'strategy'] },
    { ph: P3, n: 'Pick the sync', h: 'Your turn: how do new writes reach the new server?',
      p: ['Beanline has **three writers**: the web application, a nightly import script and a partner portal that writes orders through the legacy API. The team can change the web application quickly, but the other two belong to other teams and cannot be changed this quarter. The legacy server already runs with `binlog_format = ROW`.'],
      task: { k: 'mcq', q: 'Which synchronisation method fits best?',
        opts: ['CDC from the binary log (Debezium), because it captures every committed write from every writer without changing them', 'Dual-write in the web application only', 'Ask the other two teams to add dual-write this month', 'Run the backfill again every night and overwrite the target'],
        ans: 0, learn: L.cdc,
        why: ['', 'Writes from the import script and the partner portal would never reach the new database: silent drift.', 'It blocks the project on two other teams’ calendars and still has the non-atomic double write.', 'A nightly overwrite leaves up to 24 hours of lag, destroys any writes already made on the target and gives no exact catch-up.'],
        hint: 'Which method sees every write regardless of which program made it?',
        answer: '**CDC from the binary log.** It sits below all three writers: anything that commits to the legacy database appears in the change stream, in commit order, with no change to any application. (A **trigger-based change log** is the other writer-independent choice, and it is what you will build here, because it runs inside this browser engine; at 38 M orders you would prefer the binlog to avoid slowing writes.) Dual-write only covers the code you changed.',
        sol: { o: { note: { t: 'Sync via the binary log (Debezium): it sees every writer. Triggers are the small-scale version.' } }, m: ['0', '0', '5', 'strategy'] } } },
    // ───────────── 4 · Versioned migrations
    { ph: P4, n: 'Migration tools', tag: 'CONCEPT', h: 'Schema changes as code: Flyway, Liquibase, Alembic',
      p: ['Typing `CREATE TABLE` into a console on the new server is how you end up with a database that nobody can rebuild. A **migration tool** keeps every schema change as a **numbered file in version control**, applies them in order, and records in a **history table** which ones have run. The same files build a developer’s laptop, the test server, staging and production, so the schemas cannot drift apart. **Flyway** (SQL files named `V3__expand_customers.sql`), **Liquibase** (changelogs with `changeSet` entries in XML, YAML, JSON or SQL) and **Alembic** (Python revision scripts with `upgrade()` and `downgrade()`, the tool behind SQLAlchemy) do the same job in the style of their ecosystem.', 'Naming and identity differ. Flyway orders by the **version number** in the file name (`V1`, `V2`, `V2.1`) and treats `R__name.sql` as **repeatable**, re-applied whenever its content changes (good for views and procedures). Liquibase identifies a change by **id + author + file path**. Alembic chains each revision to the previous one through **`down_revision`**, a linked list rather than a number. Whatever the tool, a migration should do **one logical change**, be **small**, and be written so that the application version before and after it both work: that is the expand/contract rule applied to the schema.'],
      code: [{ title: 'FLYWAY · V3__expand_customers.sql', noviz: true, src: `-- db/migration/V3__expand_customers.sql   (applied once, in order, never edited afterwards)
CREATE TABLE customers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE,
  signup_date DATE,
  is_active   TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;` }, { title: 'LIQUIBASE · changelog.yaml', noviz: true, src: `databaseChangeLog:
  - changeSet:
      id: 3-expand-customers
      author: beanline-team
      changes:
        - createTable:
            tableName: customers
            columns:
              - column: { name: id, type: INT, autoIncrement: true, constraints: { primaryKey: true } }
              - column: { name: full_name, type: VARCHAR(100), constraints: { nullable: false } }
              - column: { name: email, type: VARCHAR(120), constraints: { unique: true } }
      rollback:
        - dropTable: { tableName: customers }` }, { title: 'ALEMBIC · versions/3_expand_customers.py', noviz: true, src: `"""expand customers"""
from alembic import op
import sqlalchemy as sa

revision = "0003"
down_revision = "0002"        # the chain: each revision names its parent

def upgrade():
    op.create_table(
        "customers",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("full_name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(120), unique=True),
        mysql_charset="utf8mb4",
    )

def downgrade():
    op.drop_table("customers")` }],
      learn: L.tools,
      add: ['mig'],
      f: [['mig', 'tc', 'good'], ['mig', 'to', 'good']],
      o: { note: { t: 'Every schema change is a file in git: applied once, in order, recorded in a history table.' } }, m: ['0', '0', '5', 'migrations'] },
    { ph: P4, n: 'History and checksums', tag: 'CONCEPT', h: 'The history table, the checksum, and “never edit an applied migration”',
      p: ['Each tool keeps a table in the database it manages: `flyway_schema_history`, `DATABASECHANGELOG` (with `DATABASECHANGELOGLOCK`) and `alembic_version`. A row says **which migration ran, when, by whom and with which checksum**. Flyway and Liquibase compute a **checksum** of each applied file; on the next run they recompute it and **refuse to continue** if the file changed (`validate` fails). That is a feature: it proves that the production schema equals “file 1 + file 2 + … + file N”, with nothing hand-edited in between.', 'From it follows the golden rule: **never edit a migration that has been applied anywhere shared**. A mistake is corrected by a **new** migration (`V4__fix_email_length.sql`) that moves forward from the current state. Other practical rules: MySQL **DDL is not transactional** (each `CREATE`/`ALTER` commits implicitly), so a migration that fails halfway leaves a half-applied change: keep each file to **one logical change**, and prefer idempotent guards where the tool allows them. Use a **separate migrator account** with DDL rights (the application account must not have them), take a backup before production, and adopt an existing database with a **baseline** (`flyway baseline`, `liquibase changelog-sync`, `alembic stamp`) instead of re-running old history. Down-migrations exist (`downgrade()`, `rollback`) but data cannot be un-dropped, so the safe rollback is **forward-only** with expand/contract.'],
      table: [['Tool', 'History table', 'Order comes from', 'Detects an edited file by'], ['Flyway', 'flyway_schema_history', 'version in the file name', 'checksum (validate)'], ['Liquibase', 'DATABASECHANGELOG', 'order in the changelog', 'MD5 checksum per changeSet'], ['Alembic', 'alembic_version', 'down_revision chain', 'nothing: git review only']],
      learn: L.hist,
      o: { note: { t: 'History table + checksums prove prod = the files. Fix mistakes with a new migration.' } }, m: ['0', '0', '5', 'migrations'] },
    { ph: P4, n: 'Edited a live migration', h: 'Your turn: the checksum error',
      p: ['A developer notices a typo in `V3__expand_customers.sql` (the `email` column is `VARCHAR(20)`, far too short). Staging already ran V3. They edit the file in place, and the next `flyway migrate` on staging stops with: “Validate failed: Migration checksum mismatch for migration version 3”.'],
      task: { k: 'mcq', q: 'What is the correct fix?',
        opts: ['Restore V3 exactly as it was applied, and add `V4__widen_email.sql` with the `ALTER TABLE` that fixes the length', 'Run `flyway clean` on staging and production and migrate again', 'Delete the row for V3 from the history table so Flyway forgets it', 'Disable validation (`validateOnMigrate=false`) and carry on'],
        ans: 0, learn: L.hist,
        why: ['', '`clean` drops every object in the schema. On staging it destroys test data; on production it would be a catastrophe, and it is disabled there by default for a reason.', 'Editing the history table hides the mismatch but lets the file and the database disagree: V3 would run again and fail because the table exists.', 'It switches off the very check that protects you; the next real divergence goes unnoticed.'],
        hint: 'Which option keeps the history truthful (V3 as applied) and still gets the column fixed?',
        answer: '**Revert V3 and add V4.** Migrations are an **append-only log**: the checksum is the tool telling you the file no longer describes what was applied. Everyone, including a developer who builds a fresh database from the files, ends up with the same schema (V3 creates the column, V4 widens it). The only legitimate edit of an applied file is `flyway repair` after a fix that does not change its meaning (for example a comment), and that is a conscious, reviewed step.',
        sol: { o: { note: { t: 'Never edit V3: add V4. The log stays append-only.' }, mig: { s: 'good' } } } } },
    { ph: P4, n: 'Versioned or repeatable', h: 'Your turn: which statements are true?',
      p: ['The team will keep tables in versioned migrations and views and stored routines (`v_open_orders` and friends) in **repeatable** ones. Check your understanding of the rules.'],
      task: { k: 'multi', q: 'Which statements are TRUE? (select all that apply)',
        opts: ['A versioned migration runs once, in version order', 'A repeatable migration (`R__name.sql`) runs again whenever its checksum changes, which suits views and procedures', 'After everyone has pulled, it is fine to renumber V3 to V2 to keep the numbers tidy', 'An applied versioned migration is never edited; a new one corrects it', 'MySQL DDL is transactional, so a failed migration always rolls back cleanly', 'The application’s runtime account should run the migrations, with all privileges'],
        ans: [0, 1, 3], learn: L.hist,
        hint: 'Think about what the history table and the checksum are protecting, and what MySQL does with DDL.',
        answer: 'Statements 1, 2 and 4 are true. **Renumbering** breaks the history (the tool sees an applied V3 that no longer exists) and **out-of-order** versions are refused or ignored. MySQL **DDL commits implicitly**, so a failed multi-statement migration can leave a half-applied change: keep files small and single-purpose. And the runtime account should hold **only DML**: a separate **migrator** account with DDL rights is used by the deploy pipeline, so a SQL injection in the app cannot `DROP TABLE`.',
        sol: { o: { note: { t: 'Versioned once, repeatable for views; never renumber; a migrator account runs DDL.' } }, m: ['0', '0', '5', 'migrations'] } } },
    // ───────────── 5 · Expand
    { ph: P5, n: 'Expand', tag: 'CONCEPT', h: 'Build the new schema beside the old one',
      p: ['**Expand** is the first migration that touches the new server, and it is deliberately boring: it only **adds**. It creates the five target tables with their final types, keys and constraints, and **no data**. Because nothing existing changes, deploying it can break nobody, and because the tables are empty, it is instant. Choose the engine and character set explicitly (`ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`): InnoDB gives you transactions and foreign keys, which MyISAM never did.', 'Constraints deserve thought, because they decide what the backfill must repair. **Primary keys** keep the legacy ids. A **`UNIQUE`** e-mail (nullable: many `NULL`s are allowed, only one empty string) makes the duplicates visible as errors instead of silent copies. **Foreign keys** turn orphans into rejected inserts. **`CHECK` constraints** (enforced since MySQL 8.0.16) pin `status` to four lower-case values and `total` to non-negative. A practical bulk-load tip: if the secondary indexes are only for queries, create them **after** the backfill, because maintaining them during a 120 M-row load is the slowest part; create the constraints that protect correctness (PK, UNIQUE, FK) from the start.'],
      code: { title: 'MYSQL 8 · V3__expand_target_schema.sql', noviz: true, src: `CREATE TABLE customers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE,               -- NULL allowed, many NULLs allowed
  phone       VARCHAR(30),
  city        VARCHAR(60),
  signup_date DATE,
  notes       TEXT,
  is_active   TINYINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(12) NOT NULL UNIQUE,
  name        VARCHAR(60) NOT NULL,
  list_price  DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  ordered_on  DATE,
  status      VARCHAR(10) NOT NULL CHECK (status IN ('new', 'paid', 'shipped', 'cancelled')),
  total       DECIMAL(10,2) NOT NULL CHECK (total >= 0),
  ship_city   VARCHAR(60),
  FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_lines (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  order_id    INT NOT NULL,
  product_id  INT NOT NULL,
  unit_price  DECIMAL(10,2) NOT NULL,
  qty         INT NOT NULL CHECK (qty > 0),
  FOREIGN KEY (order_id)   REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE migration_rejects (
  id INT AUTO_INCREMENT PRIMARY KEY, source_table VARCHAR(40) NOT NULL, source_id INT NOT NULL, reason VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;` },
      learn: L.expand,
      add: ['mig'],
      f: [['mig', 'tc', 'good'], ['mig', 'to', 'good']],
      o: { note: { t: 'Expand only adds: new tables, final types and constraints, no data yet.' }, tc: { s: 'good' }, tp: { s: 'good' }, to: { s: 'good' }, tl: { s: 'good' } }, m: ['0', '0', '5', 'expand'] },
    { ph: P5, n: 'The customers table', h: 'Your turn: create target.customers',
      p: ['Write the first expand migration for real. The new server is the attached database `target`, so the table name is **`target.customers`**. The tests below try the inserts the application and the backfill will make, including the ones that **must be rejected**.'],
      task: { k: 'schema', q: 'Create `target.customers` with: `id` (generated primary key), `full_name` (required), `email` (**unique**, optional), `phone`, `city`, `signup_date` (`DATE`), `notes` (`TEXT`) and `is_active` (`TINYINT`, required, default 1, only 0 or 1 allowed).',
        learn: L.expand,
        hint: 'CREATE TABLE target.customers ( id INT AUTO_INCREMENT PRIMARY KEY, full_name VARCHAR(100) NOT NULL, email VARCHAR(120) UNIQUE, …, is_active TINYINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)) ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
        answer: 'The `UNIQUE` on `email` makes the profiling findings **enforceable**: a second `Lee Wong` with the same address is now an error, while any number of rows with `NULL` e-mail are allowed (`NULL` is “unknown”, never equal to another `NULL`). `NOT NULL` on `full_name` and the `CHECK` on `is_active` stop bad rows at the door. In real MySQL the clause `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4` is part of the statement; the browser engine ignores it.',
        sql: { starter: '-- CREATE TABLE target.customers ( ... );',
          solution: D_CUST,
          tests: [
            ["INSERT INTO target.customers (full_name, email, signup_date) VALUES ('Ana Rivera', 'ana@acme.test', '2016-03-14')", 'ok', 'a normal customer is accepted'],
            ["INSERT INTO target.customers (full_name, email) VALUES ('Ana One', NULL), ('Ana Two', NULL)", 'ok', 'two customers without an e-mail are accepted (NULLs are not equal)'],
            ["INSERT INTO target.customers (full_name, email) VALUES ('A', 'dup@x.test'), ('B', 'dup@x.test')", 'fail', 'the same e-mail twice is rejected'],
            ["INSERT INTO target.customers (full_name, email) VALUES (NULL, 'noname@x.test')", 'fail', 'a customer needs a name'],
            ["INSERT INTO target.customers (full_name, is_active) VALUES ('Flag', 2)", 'fail', 'is_active only allows 0 or 1'],
          ] },
        sol: { o: { note: { t: 'target.customers exists: unique nullable e-mail, DATE column, checked flag.' }, tc: { sub: '0 rows · constraints on' } }, m: ['0', '0', '5', 'expand'] } } },
    { ph: P5, n: 'The orders table', h: 'Your turn: orders with a real foreign key',
      p: ['Now the child. `target.customers` already exists (with two customers, ids 1 and 2). The legacy database never enforced the link from an order to its customer; the target must. Remember that `status` becomes **lower-case and restricted**.'],
      task: { k: 'schema', q: 'Create `target.orders` with `id` (generated primary key), `customer_id` (required, **foreign key** to `customers(id)`), `ordered_on` (`DATE`, optional), `status` (required, only `new`, `paid`, `shipped` or `cancelled`), `total` (`DECIMAL(10,2)`, required, never negative) and `ship_city`.',
        learn: L.fk,
        hint: 'FOREIGN KEY (customer_id) REFERENCES customers (id); status VARCHAR(10) NOT NULL CHECK (status IN (…)); total DECIMAL(10,2) NOT NULL CHECK (total >= 0). Inside `target`, reference the parent without the schema name.',
        answer: 'The foreign key turns the legacy orphans (orders 1015 and 1022) into **rejected inserts** instead of silent garbage, and the two `CHECK`s turn mixed-case statuses into a design decision (normalise to lower-case in the backfill). One warning for production: a `CHECK` on a string uses the column’s **collation**. With MySQL’s default case-insensitive collation `\'PAID\'` would also satisfy `IN (\'paid\', …)`, so do not rely on a check to catch capitalisation: normalise the data and test with a value that is clearly outside the set.',
        sql: { setup: D_CUST + "\nINSERT INTO target.customers (id, full_name) VALUES (1, 'Ana Rivera'), (2, 'José Ortiz');",
          starter: '-- CREATE TABLE target.orders ( ... );',
          solution: D_ORD,
          tests: [
            ["INSERT INTO target.orders (customer_id, ordered_on, status, total) VALUES (1, '2023-06-08', 'paid', 99.50)", 'ok', 'an order for an existing customer is accepted'],
            ["INSERT INTO target.orders (customer_id, ordered_on, status, total) VALUES (999, '2023-06-08', 'paid', 10)", 'fail', 'an order for a customer that does not exist is rejected'],
            ["INSERT INTO target.orders (customer_id, status, total) VALUES (1, 'refunded', 10)", 'fail', 'only the four known statuses are allowed'],
            ["INSERT INTO target.orders (customer_id, status, total) VALUES (2, 'new', -5)", 'fail', 'a negative total is rejected'],
            ["INSERT INTO target.orders (customer_id, ordered_on, status, total) VALUES (2, NULL, 'new', 0)", 'ok', 'an unknown date is allowed (NULL)'],
          ] },
        sol: { o: { note: { t: 'target.orders exists with a real foreign key and a status CHECK.' }, to: { sub: '0 rows · FK to customers' } }, fa: [['to', 'tc', 'good', 'FK']], m: ['0', '0', '5', 'expand'] } } },
    // ───────────── 6 · Backfill
    { ph: P6, n: 'Backfill', tag: 'CONCEPT', h: 'Copy and repair, one small batch at a time',
      p: ['The **backfill** copies the existing rows into the new tables and cleans them on the way (**transform while copying**: repair the accents, convert the dates, lower-case the statuses, merge the duplicates). Never do it as one giant statement: a single `INSERT … SELECT` of 120 M rows holds one transaction open for hours, bloats the undo log, floods the replicas’ binary log and, if it fails at 95 %, rolls everything back. Instead copy in **small keyset batches**: `WHERE id > :last_copied ORDER BY id LIMIT :n`. A key seek is fast at any depth; `OFFSET` is not (the database must walk past all skipped rows, so the 10,000th batch is 10,000 times slower than the first).', 'A good backfill has four properties. **Idempotent**: running a batch twice leaves the same result (primary keys reject a second copy; `INSERT IGNORE` or `ON DUPLICATE KEY UPDATE` in MySQL). **Resumable**: the target itself remembers where it stopped, because `SELECT COALESCE(MAX(id), 0) FROM target.t` is the checkpoint, so a crash costs one batch, not the whole run. **Throttled**: sleep between batches and watch replica lag, so the job never hurts live traffic. **Observable**: log rows copied, rows rejected and the last id, so progress is a number and not a hope. Open the **Visualizer** tab (`#/viz`) and run the preset **“Copy to a new database”** to watch exactly this loop, with both row counts and a progress bar.'],
      code: [{ title: 'SQL · ONE BATCH (KEYSET)', noviz: true, src: `INSERT INTO target.customers (id, full_name, email, signup_date, is_active)
SELECT c.cust_id, c.name, LOWER(c.email), NULL, 1
FROM main.legacy_customers c
WHERE c.cust_id > (SELECT COALESCE(MAX(id), 0) FROM target.customers)   -- checkpoint = what is already there
ORDER BY c.cust_id
LIMIT 5000;                                                             -- batch size` }, { title: 'PYTHON · THE LOOP', noviz: true, src: `import time

BATCH = 5000
while True:
    with target.begin() as tx:                      # one short transaction per batch
        copied = tx.execute(INSERT_BATCH, {"n": BATCH}).rowcount
    log.info("copied=%s last_id=%s lag=%ss", copied, last_id(), replica_lag())
    if copied == 0:                                 # nothing newer than the checkpoint
        break
    time.sleep(0.15)                                # throttle: give the server and replicas room` }],
      learn: L.fill,
      add: ['back'],
      f: [['lc', 'back', 'good'], ['lo', 'back', 'good'], ['ll', 'back', 'good'], ['back', 'tc', 'good'], ['back', 'to', 'good'], ['back', 'tl', 'good'], ['back', 'tp', 'acc2']],
      o: { note: { t: 'Keyset batches: id > checkpoint, ORDER BY id, LIMIT n. Repair while copying.' }, back: { s: 'acc2' } }, m: ['0', '0', '5', 'backfill'] },
    { ph: P6, n: 'First batch', h: 'Your turn: copy and repair the first eight customers',
      p: ['`target.customers` is empty. Write the **first batch**: eight survivors in id order (so ids 1 to 8, no duplicates among them), repairing as you copy. Use the rules from your mapping: **repair** the accents in `full_name` (`Ã©` → `é`, `Ã¼` → `ü`, `Ã«` → `ë`) and in `notes` (`Ã©` only), **lower-case** the e-mail, **convert** the date with the CASE you saw (zero date and unknown formats → `NULL`) and set `is_active` to 1 when `status` is `A` or `a` (otherwise 0). Skip a customer that has a **lower id with the same e-mail**, so the duplicate never moves. Finish with a `SELECT` that shows the effect.'],
      task: { k: 'sql', q: 'Copy the first 8 survivors from `main.legacy_customers` into `target.customers` with the repairs above, using the keyset condition `cust_id > (SELECT COALESCE(MAX(id), 0) FROM target.customers)`, `ORDER BY` the id and `LIMIT 8`. Then return `id, full_name, email, signup_date, is_active` from `target.customers` ordered by `id`.',
        learn: L.fill,
        hint: 'INSERT INTO target.customers (id, full_name, email, phone, city, signup_date, notes, is_active) SELECT c.cust_id, REPLACE(REPLACE(REPLACE(c.name, \'Ã©\', \'é\'), \'Ã¼\', \'ü\'), \'Ã«\', \'ë\'), LOWER(c.email), …, CASE WHEN UPPER(c.status) = \'A\' THEN 1 ELSE 0 END FROM main.legacy_customers c WHERE c.cust_id > (…) AND NOT EXISTS (SELECT 1 FROM main.legacy_customers d WHERE LOWER(d.email) = LOWER(c.email) AND d.cust_id < c.cust_id) ORDER BY c.cust_id LIMIT 8; then the SELECT.',
        answer: 'Eight rows arrive: ids 1 to 8 with **`José Ortiz`, `Müller GmbH`, `Chloé Dubois` and `Zoë Nilsson` repaired**, `Raj.Patel@Mail.test` stored as `raj.patel@mail.test`, Zoë’s `0000-00-00` stored as `NULL`, and the American and dotted dates in ISO form. Three habits matter here. The **keyset condition** is the checkpoint, so the statement can be re-run safely. The **`NOT EXISTS`** keeps the later duplicate out. And the repair happens **in the same statement as the copy**: there is never a moment when garbled data exists in the new database.',
        sql: { setup: D_CUST, starter: '-- INSERT … SELECT the first batch, then:\nSELECT id, full_name, email, signup_date, is_active FROM target.customers ORDER BY id;', ordered: true,
          solution: BATCH1 + '\nSELECT id, full_name, email, signup_date, is_active FROM target.customers ORDER BY id;' },
        sol: { o: { note: { t: 'Batch 1: ids 1–8 copied and repaired in one statement.' }, tc: { sub: '8 rows' } }, f: [['back', 'tc', 'good', 'batch 1'], ['lc', 'back', 'good']], m: ['8', '0', '5', 'backfill'] } } },
    { ph: P6, n: 'Resume and validate', h: 'Your turn: the next batch, with e-mail validation',
      p: ['The job was stopped after the first batch (a deploy, a crash, a coffee). The **target is the checkpoint**: `MAX(id)` is 8, so the same statement with the same keyset condition simply carries on from **9**. This is what makes the loop **resumable** and **idempotent in effect**: re-running a finished batch copies nothing, and no state file can get lost.', 'This batch also contains the **invalid e-mails** from profiling: `not-an-email`, `bob@`, the empty string and `NULL`. The target accepts any text in a `VARCHAR`, so **validate in the transform**: keep an e-mail only if it looks like `something@something.something` (`LIKE \'%_@_%._%\'`), lower-cased; otherwise store `NULL`. The customer stays; only the unusable address does not.'],
      task: { k: 'sql', q: 'Run the **next batch** of survivors (the same keyset statement, `LIMIT 8`) with the same repairs as before, but store the e-mail only when it matches `LIKE \'%_@_%._%\'` (lower-cased), and `NULL` otherwise. Then return `id, email` for customers with `id > 8`, ordered by `id`.',
        learn: L.fill,
        hint: 'Same INSERT … SELECT as batch 1 (the keyset WHERE picks up from MAX(id) = 8 automatically), with CASE WHEN c.email LIKE \'%_@_%._%\' THEN LOWER(c.email) END as the e-mail; finish with SELECT id, email FROM target.customers WHERE id > 8 ORDER BY id.',
        answer: 'The batch copies ids **9, 10, 11, 12, 13, 14, 16 and 17** (15 is the duplicate of 7, so the batch of eight skips it). The e-mails of customers **10, 11, 12 and 13 become `NULL`** (`not-an-email`, `bob@`, empty and missing), and the others are lower-cased. Because the checkpoint came from the target, you did not edit a single number to resume. Remember the one line to keep in a runbook: **resume = run the same statement again**. Keep the discarded e-mails somewhere (the rejects table, next tasks) if a person must contact those customers.',
        sql: { setup: D_CUST + '\n' + BATCH1, starter: '-- next batch, then:\nSELECT id, email FROM target.customers WHERE id > 8 ORDER BY id;', ordered: true,
          solution: BATCH1.replace('LOWER(c.email), c.phone', "CASE WHEN c.email LIKE '%_@_%._%' THEN LOWER(c.email) END, c.phone") + '\nSELECT id, email FROM target.customers WHERE id > 8 ORDER BY id;' },
        sol: { o: { note: { t: 'Batch 2 resumed from MAX(id) = 8. Invalid e-mails became NULL.' }, tc: { sub: '16 rows' } }, m: ['16', '0', '5', 'backfill'] } } },
    { ph: P6, n: 'Throttling', tag: 'CONCEPT', h: 'Fast enough to finish, gentle enough not to hurt',
      p: ['Batch size is a trade-off. **Too small** and the job drowns in round trips and commits; **too large** and each transaction holds locks, grows the undo log and creates a burst of binary-log events that makes replicas fall behind. A good starting point is a few thousand rows per batch, then adjust until one batch takes **a few hundred milliseconds**. Between batches **sleep** a fraction of that time, and make the job **back off automatically** when replica lag exceeds a threshold (a few seconds), when `Threads_running` is high, or when the application’s p99 latency rises. The migration must always yield to real users.', 'Every batch is an **ACID transaction**: either all its rows are in the target or none, so a crash between batches cannot leave a half-copied batch. For a **bulk load into a database nobody is using yet**, you can trade safety for speed on that session only: `SET unique_checks = 0; SET foreign_key_checks = 0;` and relaxed flushing, then verify with the checks in the next phase and turn them back on. Never do that on a live database. Finally, estimate the whole run before starting: `batches × (batch time + sleep)` tells you whether it finishes in one night or one week.'],
      table: [['Knob', 'Too low', 'Too high'], ['Batch size', 'round-trip and commit overhead', 'long transactions, replica lag'], ['Sleep between batches', 'steals capacity from users', 'run takes days'], ['Lag threshold', 'job stalls constantly', 'replicas fall behind silently']],
      learn: L.batch,
      o: { note: { t: 'A few thousand rows per batch, sleep between them, back off when replicas lag.' }, back: { sub: 'throttled' } }, m: ['16', '0', '5', 'backfill'] },
    { ph: P6, n: 'How long will it take?', h: 'Your turn: estimate the order backfill',
      p: ['`legacy_orders` has **38,000,000 rows**. In a rehearsal on a copy, one batch of **5,000 rows** takes **0.25 s** to copy and transform, and the job sleeps **0.15 s** between batches. Management wants to know whether it fits into one night.'],
      task: { k: 'num', q: 'How many minutes does the order backfill take (batches × (batch time + sleep))?', unit: 'minutes', calc: '38000000 / 5000 * (0.25 + 0.15) / 60', tol: 0.05, learn: L.batch,
        hint: '38,000,000 / 5,000 = 7,600 batches; each takes 0.25 + 0.15 = 0.4 s; divide the total seconds by 60.',
        answer: '7,600 batches × 0.4 s = 3,040 s ≈ **51 minutes**. It fits comfortably, and because the load is keyset-based and resumable you can stop it at any time. The same arithmetic also tells you the **sleep is a tuning knob**: with 0.5 s of sleep the run would take about 1.6 hours but leave far more room for production traffic. Always rehearse on a copy to get the real batch time; guessing it is how migrations run into Monday morning.',
        sol: { o: { note: { t: '38 M orders: about 51 minutes at 5,000 rows per 0.4 s.' } } } } },
    { ph: P6, n: 'Orders', h: 'Your turn: copy the orders and re-point duplicates',
      p: ['Customers are in (`target.customers` holds all 18 survivors). Now the orders, with the three hard parts of this table: **orphans** are excluded (the foreign key would reject them anyway, so filter them out and quarantine them in the next step), **statuses** are lower-cased, and an order placed by a **merged duplicate** (customer 15 or 19) must point at the **survivor** (7 or 5). Convert `order_date` like `signup_date` (the zero date becomes `NULL`).', 'The survivor of a customer is the lowest `cust_id` with the same case-insensitive e-mail: `COALESCE((SELECT MIN(c2.cust_id) FROM main.legacy_customers c2 WHERE LOWER(c2.email) = LOWER(c.email)), c.cust_id)`. For a customer with a `NULL` e-mail the subquery returns nothing and the `COALESCE` falls back to the customer’s own id.'],
      task: { k: 'sql', q: 'Copy up to 50 orders (keyset on `order_id` > `MAX(id)` of `target.orders`, `ORDER BY order_id`) from `main.legacy_orders` joined to `main.legacy_customers` into `target.orders` (`id, customer_id, ordered_on, status, total, ship_city`): the survivor id as `customer_id`, the converted date, `LOWER(status)`. Then return `status`, `COUNT(*) AS n` and `SUM(total) AS revenue` per status from `target.orders`, ordered by `status`.',
        learn: L.fill,
        hint: 'INSERT INTO target.orders (…) SELECT o.order_id, COALESCE((SELECT MIN(c2.cust_id) …), c.cust_id), <date CASE on o.order_date>, LOWER(o.status), o.total, o.ship_city FROM main.legacy_orders o JOIN main.legacy_customers c ON c.cust_id = o.cust_id WHERE o.order_id > (SELECT COALESCE(MAX(id), 0) FROM target.orders) ORDER BY o.order_id LIMIT 50; then SELECT status, COUNT(*) AS n, SUM(total) AS revenue FROM target.orders GROUP BY status ORDER BY status.',
        answer: '**28 orders** arrive (30 minus the two orphans), with the four canonical statuses, and the inner **JOIN to customers is the orphan filter**. The seven spellings (`NEW`, `paid`, `PAID`, `Shipped`, `shipped`, `Cancelled`, `cancelled`) collapse into four, and the orders of customers 15 and 19 now belong to 7 and 5, so no order history was lost by merging. The revenue per status is a number you will compare against the legacy side in the verification phase: **a migration that cannot show its totals has not been verified**.',
        sql: { setup: D_CUST + '\n' + D_ORD + '\n' + LOAD_CUST, starter: '-- INSERT … SELECT the orders, then:\nSELECT status, COUNT(*) AS n, SUM(total) AS revenue FROM target.orders GROUP BY status ORDER BY status;', ordered: true,
          solution: `INSERT INTO target.orders (id, customer_id, ordered_on, status, total, ship_city)
SELECT o.order_id,
       COALESCE((SELECT MIN(c2.cust_id) FROM main.legacy_customers c2 WHERE LOWER(c2.email) = LOWER(c.email)), c.cust_id),
       ${toIso('o.order_date')},
       LOWER(o.status), o.total, o.ship_city
FROM main.legacy_orders o
JOIN main.legacy_customers c ON c.cust_id = o.cust_id
WHERE o.order_id > (SELECT COALESCE(MAX(id), 0) FROM target.orders)
ORDER BY o.order_id
LIMIT 50;
SELECT status, COUNT(*) AS n, SUM(total) AS revenue FROM target.orders GROUP BY status ORDER BY status;` },
        sol: { o: { note: { t: '28 orders copied: statuses normalised, duplicate customers merged, orphans left out.' }, to: { sub: '28 rows' } }, m: ['44', '0', '5', 'backfill'] } } },
    { ph: P6, n: 'Quarantine', h: 'Your turn: nothing is dropped silently',
      p: ['Orphans were **left out**, which is not the same as **handled**. A migration that quietly loses rows is a data-loss bug with a delay. The team keeps a **`migration_rejects`** table: one row per source row that did not move, with the table, the id and a human-readable reason, so someone can fix the source or decide to discard. It must contain **every** problem found in profiling: the two orphan orders (customer missing) and the two order lines whose order does not exist.'],
      task: { k: 'sql', q: 'Insert into `target.migration_rejects (source_table, source_id, reason)`: every order in `legacy_orders` whose customer does not exist (`source_table` = `legacy_orders`, `source_id` = `order_id`, reason `customer not found`), and every line in `legacy_order_lines` whose order does not exist (`source_table` = `legacy_order_lines`, `source_id` = `line_id`, reason `order not found`). Then return `source_table, source_id, reason` ordered by `source_table, source_id`.',
        learn: L.quar,
        hint: 'Two INSERT … SELECT statements (or one with UNION ALL), each using NOT EXISTS (SELECT 1 FROM main.legacy_customers c WHERE c.cust_id = o.cust_id) / NOT EXISTS (SELECT 1 FROM main.legacy_orders o WHERE o.order_id = l.order_id). End with the ordered SELECT.',
        answer: 'Four rows: **`legacy_order_lines` 61 and 62** (order 9999 does not exist) and **`legacy_orders` 1015 and 1022** (customers 99 and 77 do not exist). Now every source row has a fate: it was migrated, merged into a survivor, or recorded here with a reason. That gives you an **accounting identity** for verification: source rows = migrated + merged + rejected. Note that the lines of the two rejected orders are not in this list yet; they surface in the verification phase, which is exactly why you verify.',
        sql: { setup: D_REJ, starter: '-- INSERT the rejects, then:\nSELECT source_table, source_id, reason FROM target.migration_rejects ORDER BY source_table, source_id;', ordered: true,
          solution: `INSERT INTO target.migration_rejects (source_table, source_id, reason)
SELECT 'legacy_orders', o.order_id, 'customer not found'
FROM main.legacy_orders o
WHERE NOT EXISTS (SELECT 1 FROM main.legacy_customers c WHERE c.cust_id = o.cust_id)
UNION ALL
SELECT 'legacy_order_lines', l.line_id, 'order not found'
FROM main.legacy_order_lines l
WHERE NOT EXISTS (SELECT 1 FROM main.legacy_orders o WHERE o.order_id = l.order_id);
SELECT source_table, source_id, reason FROM target.migration_rejects ORDER BY source_table, source_id;` },
        sol: { add: ['rej'], f: [['back', 'tl', 'good'], ['back', 'rej', 'bad', 'orphans']], o: { note: { t: 'Four rows quarantined with a reason. Products and lines load the same way: 107 rows migrated.' }, rej: { s: 'hot', sub: '4 rows' } }, m: ['107', '4', '5', 'backfill'] } } },
    // ───────────── 7 · Sync & verify
    { ph: P7, n: 'Keeping in sync', tag: 'CONCEPT', h: 'The gap: rows change while you copy',
      p: ['The backfill took an hour; in that hour customers signed up, orders changed status, a row was deleted. Anything that changed **after its batch was copied** is now wrong in the target, and rows created after the **last batch** are missing. A snapshot cannot close that gap, only a **change stream** can: a log of every insert, update and delete since a known starting point, applied to the target **in order** and **idempotently** (applying the same change twice leaves the same row).', 'The cheap, exact, writer-independent version of the stream is a **trigger-based change log**: triggers on each source table write `(table, row id, operation)` into a log table; a job reads the log in sequence order, re-reads the **current** row from the source and upserts or deletes it in the target. (The log stores keys, not values, so a replayed old change cannot overwrite newer data.) At 38 M rows the equivalent without the trigger overhead is **CDC from the binary log**, which Debezium turns into the same ordered stream. **Start the capture before the backfill begins**, so no change can fall between the two.'],
      code: [{ title: 'SQL · TRIGGERS THAT FEED A CHANGE LOG', noviz: true, src: `CREATE TABLE cdc_log (
  seq    INT AUTO_INCREMENT PRIMARY KEY,         -- apply in this order
  tbl    VARCHAR(30) NOT NULL,
  row_id INT NOT NULL,
  op     VARCHAR(10) NOT NULL                    -- insert / update / delete
);

CREATE TRIGGER trg_cust_ins AFTER INSERT ON legacy_customers
FOR EACH ROW INSERT INTO cdc_log (tbl, row_id, op) VALUES ('legacy_customers', NEW.cust_id, 'insert');

CREATE TRIGGER trg_cust_upd AFTER UPDATE ON legacy_customers
FOR EACH ROW INSERT INTO cdc_log (tbl, row_id, op) VALUES ('legacy_customers', NEW.cust_id, 'update');

CREATE TRIGGER trg_cust_del AFTER DELETE ON legacy_customers
FOR EACH ROW INSERT INTO cdc_log (tbl, row_id, op) VALUES ('legacy_customers', OLD.cust_id, 'delete');` }, { title: 'SQL · APPLYING A CHANGE (IDEMPOTENT)', noviz: true, src: `-- for each log row in seq order (by id, because the log keeps keys, not values):
--   update/insert: re-read the CURRENT source row and upsert it
INSERT INTO target.customers (id, full_name, city)
SELECT cust_id, name, city FROM main.legacy_customers WHERE cust_id = :row_id
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), city = VALUES(city);
--   delete (or the row no longer exists): remove it
DELETE FROM target.customers WHERE id = :row_id
  AND NOT EXISTS (SELECT 1 FROM main.legacy_customers WHERE cust_id = :row_id);` }],
      learn: L.trg,
      add: ['cdc'],
      f: [['lc', 'cdc', 'acc2'], ['cdc', 'tc', 'acc2', 'ordered, idempotent']],
      o: { note: { t: 'A change stream (trigger log or binlog CDC) closes the gap. Start it before the backfill.' }, cdc: { s: 'acc2' } }, m: ['107', '4', '5', 'sync'] },
    { ph: P7, n: 'A change-log trigger', h: 'Your turn: capture an update',
      p: ['The change log table `cdc_log` already exists in the legacy database (created by the setup). Triggers in MySQL 8 may hold a **single statement** after `FOR EACH ROW`, which is all you need here. Remember `NEW` refers to the row **after** the change and `OLD` to the row before it.'],
      task: { k: 'sql', q: 'Create a trigger `trg_cust_upd` **AFTER UPDATE** on `legacy_customers` that inserts `(\'legacy_customers\', NEW.cust_id, \'update\')` into `cdc_log (tbl, row_id, op)`. Then update customer 3’s `city` to `\'Hamburg\'` and return `tbl, row_id, op` from `cdc_log` ordered by `seq`.',
        learn: L.trg,
        hint: 'CREATE TRIGGER trg_cust_upd AFTER UPDATE ON legacy_customers FOR EACH ROW INSERT INTO cdc_log (tbl, row_id, op) VALUES (\'legacy_customers\', NEW.cust_id, \'update\'); then UPDATE legacy_customers SET city = \'Hamburg\' WHERE cust_id = 3; then SELECT tbl, row_id, op FROM cdc_log ORDER BY seq.',
        answer: 'The log now holds **one row: `legacy_customers`, 3, `update`**. The trigger runs **inside the same transaction as the write**, so the change and its log entry commit (or roll back) together: exactly the guarantee a hand-written dual-write lacks. The price is that every write on a hot table now does two inserts, which is why very large migrations prefer **binlog CDC** (the log already exists and costs nothing extra). Triggers are also what `pt-online-schema-change` uses under the hood.',
        sql: { setup: 'CREATE TABLE cdc_log (seq INT AUTO_INCREMENT PRIMARY KEY, tbl VARCHAR(30) NOT NULL, row_id INT NOT NULL, op VARCHAR(10) NOT NULL);', starter: "-- CREATE TRIGGER …;\nUPDATE legacy_customers SET city = 'Hamburg' WHERE cust_id = 3;\nSELECT tbl, row_id, op FROM cdc_log ORDER BY seq;", ordered: true,
          solution: `CREATE TRIGGER trg_cust_upd AFTER UPDATE ON legacy_customers
FOR EACH ROW INSERT INTO cdc_log (tbl, row_id, op) VALUES ('legacy_customers', NEW.cust_id, 'update');
UPDATE legacy_customers SET city = 'Hamburg' WHERE cust_id = 3;
SELECT tbl, row_id, op FROM cdc_log ORDER BY seq;` },
        sol: { o: { note: { t: 'The trigger logged (legacy_customers, 3, update) in the same transaction as the write.' }, cdc: { sub: '1 change captured' } }, m: ['107', '4', '5', 'sync'] } } },
    { ph: P7, n: 'Verifying', tag: 'CONCEPT', h: 'Trust nothing you have not compared',
      p: ['Verification asks one question at increasing precision: **are the two sides the same?** Start cheap and coarse, then drill down only where it differs. **1. Counts** per table, reconciled with the rejects (`source rows = migrated + merged + rejected`). **2. Aggregates**: `SUM(id)`, `SUM(total)`, `MIN/MAX` of dates, counts per status. **3. Per-batch checksums**: hash each row (`CRC32(CONCAT_WS(\'|\', id, email, …))`), add the hashes up **per id range**, and compare range by range; a mismatch tells you which 1,000 rows to look at. (MySQL’s `CHECKSUM TABLE` differs between versions and for some types, so compute your own.) **4. Row-level diffs** with `EXCEPT` or anti-joins **in both directions**. **5. Business invariants**: the sum of an order’s lines equals its `total`.', 'Two traps. **Equal counts prove little**: one row deleted at the source and one inserted meanwhile leave the counts equal and the data different. And verification must compare **what the migration was supposed to produce** (the survivors, the repaired values), not the raw legacy table. A good habit is a **migration view** on the source that returns exactly the rows that should move, written once and used by the backfill, the sync and every check. Run the checks repeatedly: after the backfill, after catch-up, during shadow reads, and once more in the cutover window.'],
      code: { title: 'MYSQL · A PER-BATCH CHECKSUM', noviz: true, src: `-- source and target each return one row per block of 1,000 ids; diff the two lists
SELECT FLOOR((id - 1) / 1000) AS batch,
       COUNT(*)                                                          AS n,
       SUM(CRC32(CONCAT_WS('|', id, COALESCE(email, ''), city, is_active))) AS checksum
FROM customers
GROUP BY FLOOR((id - 1) / 1000)
ORDER BY batch;` },
      learn: L.ver,
      add: ['ver'],
      f: [['ver', 'lc', 'dim'], ['ver', 'tc', 'dim']],
      o: { note: { t: 'Verify coarse to fine: counts → aggregates → per-batch checksums → EXCEPT both ways.' }, ver: { s: 'acc2' } }, m: ['107', '4', '5', 'verify'] },
    { ph: P7, n: 'Counts and sums', h: 'Your turn: do the sides agree?',
      p: ['The backfill is done and the sync has been running for a few hours. Production has moved meanwhile: one customer was **deleted** at the source (id 9), a new one **signed up** (id 21) and customer 14 **moved city**. The setup has created a view `v_customers_to_migrate` (`cust_id, city`) on the legacy side that lists exactly the customers that should be in the target.'],
      task: { k: 'sql', q: 'Return two rows with the columns `side`, `n` and `id_sum`: one for `source` (`COUNT(*)` and `SUM(cust_id)` of `main.v_customers_to_migrate`) and one for `target` (`COUNT(*)` and `SUM(id)` of `target.customers`), ordered by `side`.',
        learn: L.ver,
        hint: 'SELECT \'source\' AS side, COUNT(*) AS n, SUM(cust_id) AS id_sum FROM main.v_customers_to_migrate UNION ALL SELECT \'target\', COUNT(*), SUM(id) FROM target.customers ORDER BY side.',
        answer: 'Both sides have **18 rows**, but the id sums differ (**`source` 188 versus `target` 176**). The counts agree while the data does not: id 9 is gone at the source but still in the target (deleted row not propagated), and id 21 exists only at the source (new row not yet copied). A bare count check would have **passed**; a cheap aggregate caught it. The next task finds exactly which rows.',
        sql: { setup: D_CUST + '\n' + LOAD_CUST + `
CREATE VIEW main.v_customers_to_migrate AS SELECT c.cust_id, c.city FROM main.legacy_customers c WHERE ${SURVIVORS};
DELETE FROM main.legacy_customers WHERE cust_id = 9;
INSERT INTO main.legacy_customers (cust_id, name, email, phone, city, signup_date, notes, status) VALUES (21, 'Late Signup', 'late@signup.test', '555-0121', 'Oslo', '2026-12-01', 'Signed up during the backfill', 'A');
UPDATE main.legacy_customers SET city = 'Lyon' WHERE cust_id = 14;`,
          starter: '-- side, n, id_sum for source and target\nSELECT COUNT(*) AS n FROM target.customers;', ordered: true,
          solution: `SELECT 'source' AS side, COUNT(*) AS n, SUM(cust_id) AS id_sum FROM main.v_customers_to_migrate
UNION ALL
SELECT 'target', COUNT(*), SUM(id) FROM target.customers
ORDER BY side;` },
        sol: { o: { note: { t: 'Counts are equal (18 = 18) but the id sums differ: the data drifted.' }, ver: { s: 'hot' } }, m: ['107', '4', '5', 'verify'] } } },
    { ph: P7, n: 'EXCEPT both ways', h: 'Your turn: find the differing rows',
      p: ['A mismatch tells you the sides differ, not where. The tool for “which rows?” is **`EXCEPT`** (MySQL 8.0.31+): the rows of the first query that are not in the second. Always run it **both ways**: rows missing from the target and rows that should not be there. Comparing **tuples** (`id, city`) instead of just ids also exposes rows whose **content** changed.'],
      task: { k: 'sql', q: 'Using `EXCEPT` on the tuples `(id, city)`, return the columns `problem`, `id` and `city`: rows of `main.v_customers_to_migrate` missing from `target.customers` as `only_in_source`, and rows of `target.customers` missing from the view as `only_in_target`; ordered by `problem`, `id`.',
        learn: L.ver,
        hint: 'SELECT \'only_in_source\' AS problem, cust_id AS id, city FROM (SELECT cust_id, city FROM main.v_customers_to_migrate EXCEPT SELECT id, city FROM target.customers) AS a UNION ALL SELECT \'only_in_target\', id, city FROM (SELECT id, city FROM target.customers EXCEPT SELECT cust_id, city FROM main.v_customers_to_migrate) AS b ORDER BY problem, id.',
        answer: 'Four rows: **only_in_source: 14 `Lyon` and 21 `Oslo`; only_in_target: 9 `Cairo` and 14 `Bergen`**. Customer 14 appears on both sides with different cities: a **changed** row, invisible to an id-only comparison. Row 9 is a missed **delete** and row 21 a missed **insert**. These are exactly the three kinds of change (insert, update, delete) the change stream must apply; once it has caught up, this query must return **zero rows**, and that empty result is your go/no-go signal.',
        sql: { setup: D_CUST + '\n' + LOAD_CUST + `
CREATE VIEW main.v_customers_to_migrate AS SELECT c.cust_id, c.city FROM main.legacy_customers c WHERE ${SURVIVORS};
DELETE FROM main.legacy_customers WHERE cust_id = 9;
INSERT INTO main.legacy_customers (cust_id, name, email, phone, city, signup_date, notes, status) VALUES (21, 'Late Signup', 'late@signup.test', '555-0121', 'Oslo', '2026-12-01', 'Signed up during the backfill', 'A');
UPDATE main.legacy_customers SET city = 'Lyon' WHERE cust_id = 14;`,
          starter: '-- only_in_source / only_in_target\nSELECT cust_id AS id FROM main.v_customers_to_migrate;', ordered: true,
          solution: `SELECT 'only_in_source' AS problem, cust_id AS id, city
FROM (SELECT cust_id, city FROM main.v_customers_to_migrate EXCEPT SELECT id, city FROM target.customers) AS a
UNION ALL
SELECT 'only_in_target', id, city
FROM (SELECT id, city FROM target.customers EXCEPT SELECT cust_id, city FROM main.v_customers_to_migrate) AS b
ORDER BY problem, id;` },
        sol: { o: { note: { t: 'EXCEPT both ways: a missed delete (9), a missed insert (21), a changed row (14).' }, ver: { s: 'good' } }, m: ['107', '4', '6', 'verify'] } } },
    // ───────────── 8 · Cutover
    { ph: P8, n: 'Shadow reads and switching', tag: 'CONCEPT', h: 'Move the reads first, and watch the mismatch rate',
      p: ['Even a verified copy can hide a bug in the **application** that will read it: a query written for 5.7 that returns rows in a different order on 8.0, a `GROUP BY` that now needs `ONLY_FULL_GROUP_BY`, an accent that still prints wrong. **Shadow reading** (a **dual-read** or comparison mode) finds these without any user noticing: the application reads from the **old** database and answers the user from it, and in the background reads the same thing from the **new** database, compares the two answers and **logs differences** (with the query, the key and both values). A mismatch rate of exactly zero (after you explain the intended differences, like the repaired accents) is the exit criterion.', 'Then switch in steps, **reads before writes**. Send **1 %** of read traffic to the new database and watch errors and latency, then 10 %, 50 %, 100 %, each behind a **feature flag** that rolls back in seconds. While reads move, writes still go to the old database and the sync keeps the new one current. Only when reads have been stable for days do you **switch writes**, with a brief freeze to drain the sync, and start a **reverse sync** (new → old) so that the old database stays a faithful fallback. Reads can be undone by a flag; a wrong write is data, which is why it moves last.'],
      code: { title: 'PYTHON · SHADOW READ', noviz: true, src: `def get_order(order_id):
    old = legacy_db.fetch_order(order_id)             # this is what the user gets
    if flags.enabled("shadow_reads") and random.random() < SAMPLE_RATE:
        executor.submit(compare_with_new, order_id, old)   # never on the request path
    return old

def compare_with_new(order_id, old):
    new = target_db.fetch_order(order_id)
    diff = normalise(old) != normalise(new)           # lower-case status, ISO date, repaired text
    metrics.incr("shadow.mismatch" if diff else "shadow.match")
    if diff:
        log.warning("order %s differs: old=%r new=%r", order_id, old, new)` },
      learn: L.sw,
      add: ['flag', 'shadow'],
      f: [['app', 'flag', 'good'], ['flag', 'lo', 'good', 'serves users'], ['flag', 'to', 'acc2', 'shadow'], ['shadow', 'to', 'dim']],
      o: { note: { t: 'Shadow-read, compare, then move 1 % → 100 % of reads behind a flag. Writes move last.' }, flag: { s: 'acc2' } }, m: ['107', '4', '6', 'switch'] },
    { ph: P8, n: 'Switching in order', h: 'Your turn: order the switch',
      p: ['Put the switch from “both databases in sync” to “new database is the source of truth” in the order that always has a way back.'],
      task: { k: 'order', q: 'Put the switch in order.',
        items: ['Shadow reads: serve from the old database, compare with the new one, log mismatches', 'Send a small share of reads to the new database and watch errors and latency', 'Move all reads to the new database (writes still go to the old one, synced forward)', 'Freeze writes briefly, drain the sync to zero lag, then switch writes to the new database', 'Start the reverse sync (new → old) so the old database stays a valid fallback', 'After a stable soak period, stop the reverse sync and retire the old write path'],
        learn: L.sw,
        hint: 'Reads are reversible by a flag; writes create data. Every step must keep a way back.',
        answer: '**Shadow → partial reads → all reads → freeze, drain, switch writes → reverse sync → retire.** The rollback story for each stage: while only reads moved, set the flag back (seconds, no data to repair); after the write switch, the **reverse sync** means the old database has every new write, so you can flip back without losing anything. Without the reverse sync, a rollback after the write switch means **losing or replaying** the writes made since the flip, which is the most common way “we can always roll back” turns out to be false.',
        sol: { o: { note: { t: 'Shadow → some reads → all reads → freeze & switch writes → reverse sync → retire.' } }, m: ['107', '4', '6', 'switch'] } } },
    { ph: P8, n: 'The cutover runbook', tag: 'CONCEPT', h: 'A checklist with a rollback for every stage',
      p: ['The cutover window is short, and short is not the same as easy: people are nervous and the clock is running. So **nothing is decided that night**. A **runbook** is a numbered checklist, rehearsed on a copy of production, where every step has an **owner**, a **command**, a **check** that proves it worked and a **rollback**. The cutover itself has five moves: **freeze** writes (read-only mode or a maintenance flag, `SET GLOBAL super_read_only = ON` on the old server), **final sync** (wait for the change stream to reach zero lag, then rerun the counts, aggregates and `EXCEPT` checks), **flip** (point the write path at the new database through the flag, the connection string or DNS with a **lowered TTL** and drained connection pools), **smoke tests** (sign in, place an order, run a report, check the BI account and the cron script) and **unfreeze** with the reverse sync running.', 'Decide the **abort rule in advance**: “if the final checks are not green at T+10 minutes we roll back, no discussion”. Name the **rollback owner** and the go/no-go call. And remember the freeze is the only user-visible downtime: it lasts as long as the drain plus the checks, which is why you spent the project making the drain small.'],
      table: [['Stage', 'Check that it worked', 'Rollback'], ['0 · Preparation (T-7 days)', 'rehearsal passed, DNS TTL lowered, owners named', 'cancel the window'], ['1 · Freeze writes', 'old database is read-only, no new commits', 'remove the freeze (seconds)'], ['2 · Final sync', 'lag 0, EXCEPT returns no rows, counts equal', 'unfreeze, keep old as primary'], ['3 · Flip writes', 'flag points at the new database', 'flip the flag back; reverse sync has all writes'], ['4 · Smoke tests', 'sign in, order, report, cron, BI all pass', 'flip back at once'], ['5 · Unfreeze + monitor', 'error rate and latency normal', 'flip back while reverse sync is on']],
      code: { title: 'MYSQL · FREEZE AND CHECK THE DRAIN', noviz: true, src: `-- old server: refuse writes (from 5.7.8 on)
SET GLOBAL super_read_only = ON;       -- also blocks accounts with SUPER
SET GLOBAL read_only = ON;

-- change stream: wait for lag to reach zero (consumer lag on the Kafka topic, or:)
SELECT MAX(seq) AS last_logged FROM cdc_log;      -- compare with the last seq applied

-- new server (8.0.22+ naming; 5.7 and older use SHOW SLAVE STATUS)
SHOW REPLICA STATUS\\G                    -- Seconds_Behind_Source: 0` },
      learn: L.run,
      add: ['run'],
      f: [['run', 'flag', 'good'], ['run', 'ver', 'dim']],
      o: { note: { t: 'Runbook: freeze → final sync → flip → smoke tests → unfreeze, each with a check and a rollback.' }, run: { s: 'acc2' } }, m: ['107', '4', '6', 'cutover'] },
    { ph: P8, n: 'Runbook order', h: 'Your turn: order the cutover window',
      p: ['It is 02:00 on a Sunday. Everything is rehearsed. Put the steps of the **window itself** in the order you will run them.'],
      task: { k: 'order', q: 'Put the cutover window in order.',
        items: ['Confirm lag is near zero, verification is green and the rollback owner is on the call', 'Freeze writes on the old database (read-only mode)', 'Final sync: drain the change stream and rerun counts and the EXCEPT checks', 'Flip the write path to the new database and start the reverse sync', 'Run the smoke tests (sign in, place an order, report, cron job, BI account)', 'Unfreeze, announce, and watch errors and latency for the next hour'],
        learn: L.run,
        hint: 'You cannot drain the stream while writes continue, and you must not flip before the final check passes.',
        answer: '**Go/no-go → freeze → final sync and checks → flip (reverse sync on) → smoke tests → unfreeze and watch.** The rollback plan changes per stage: before the flip you simply **unfreeze** (nothing has moved); after the flip, **flip back** (the reverse sync kept the old database current); after unfreeze, flip back and replay nothing. Because the freeze came **before** the final sync, the numbers you compare are final and cannot change under you.',
        sol: { o: { note: { t: 'Go/no-go · freeze · final sync · flip · smoke tests · unfreeze.' }, flag: { s: 'good' }, ver: { s: 'good' } }, m: ['107', '4', '6', 'cutover'] } } },
    // ───────────── 9 · Contract & after
    { ph: P9, n: 'Contract', tag: 'CONCEPT', h: 'Remove the old world, carefully and last',
      p: ['**Contract** is the only irreversible phase, so it is done last and slowly. After the write switch, keep the old database **read-only** for a **soak period** (two to four weeks for a business with monthly reporting, because a month-end job might be the one consumer you forgot). During the soak, check every few days that nothing connects to it: the connection list and the digest summary must show **no traffic**. Then retire in stages: stop the reverse sync, turn off the flags and the dual-write and shadow-read **code** (dead code is a bug waiting to happen), revoke the legacy accounts, and rename the old tables so that any missed consumer fails loudly instead of silently.', 'A common trick is the **scream test**: `RENAME TABLE legacy_orders TO zz_legacy_orders_drop_2027_02`. If someone shouts, rename it back (instant); if nobody does after another month, take a **final logical backup**, store it according to your retention policy (it may contain personal data, so also according to privacy rules), and only then `DROP`. On the *new* database, contract also means removing temporary helpers: change-log tables, the rejects table once empty, and any compatibility columns. Dropping a column on a huge table uses `gh-ost` or `pt-online-schema-change`, never a plain `ALTER` at peak.'],
      learn: L.ec,
      o: { note: { t: 'Soak read-only, prove no traffic, rename (scream test), back up, then drop.' }, lc: { s: 'dim' }, lo: { s: 'dim' }, ll: { s: 'dim' } }, m: ['107', '4', '6', 'contract'] },
    { ph: P9, n: 'When to drop', h: 'Your turn: when is it safe to drop the old tables?',
      p: ['Two weeks after the write switch everything is calm: no alerts, shadow mismatch at zero, the reverse sync idle. A teammate says “let’s drop the old tables today, they are only costing money”.'],
      task: { k: 'mcq', q: 'What is the best next step?',
        opts: ['Confirm there is no traffic to the old tables, rename them as a scream test, keep a final backup, and drop them only after a further quiet period', 'Drop them now: the migration is verified and the new database is the source of truth', 'Keep them forever, because storage is cheap and nobody can be blamed for data that still exists', 'Drop the tables but keep the old server running in case someone asks'],
        ans: 0, learn: L.ec,
        why: ['', 'A rare consumer (a quarterly report, a finance export) may not have run yet. A drop cannot be undone, and a restore from backup takes hours.', 'Forever is its own risk: extra personal data you must protect, secure and answer deletion requests about, and a standing temptation to read stale data.', 'An idling server that nobody monitors becomes an unpatched, forgotten security hole, and the real consumer is still broken.'],
        hint: 'Which option is reversible until the very last moment?',
        answer: '**Prove it is unused, rename, back up, wait, then drop.** Contract is the one step you cannot roll back, so you buy certainty with time and with a cheap reversible step in front of it (the rename). The final backup, kept for the retention period, makes “drop” safe enough, and the record of what was dropped and when goes into the migration log.',
        sol: { o: { note: { t: 'Contract only after a quiet soak: rename → back up → drop.' } } } } },
    { ph: P9, n: 'After the migration', tag: 'CONCEPT', h: 'Baseline, monitoring and lessons learned',
      p: ['The migration is not done when the flag flips; it is done when the new system is **understood**. Capture a **performance baseline** while it is healthy: the slowest queries (`performance_schema` digest, the slow log), their `EXPLAIN` plans, buffer-pool hit rate, replication lag, disk growth per day. MySQL 8 behaves differently from 5.7 in ways that matter: the optimizer and its plans changed, the default collation `utf8mb4_0900_ai_ci` changes comparisons and sorting, `ONLY_FULL_GROUP_BY` rejects loose `GROUP BY`s, new reserved words (`RANK`, `GROUPS`, `ROWS`) need quoting, the default authentication plugin is `caching_sha2_password` (old clients fail to connect), and the query cache is gone. Run `ANALYZE TABLE` after the load so statistics are fresh, and compare plans for your top 20 queries with the old ones.', 'Then **monitor** the things that now matter: error rate and p99 latency per endpoint, slow-query count, connection saturation, disk and binlog growth, backup success **and a test restore**. Finally write the **lessons-learned** document while the memory is fresh and nobody is blaming anybody: what the estimate got wrong (for example the 1.3 hours of copying), which finding surprised you (the partner’s CSV import), what you would automate next time, and the runbook as it was **really** executed. The next migration, and the next engineer, start from that document.'],
      learn: L.post,
      add: ['mon'],
      f: [['mon', 'tc', 'dim'], ['mon', 'to', 'dim']],
      o: { note: { t: 'Baseline plans and latency, monitor lag and errors, write the lessons down.' }, mon: { s: 'good' } }, m: ['107', '4', '6', 'after'] },
    { ph: P9, n: 'Recap', tag: 'CONCEPT', h: 'The whole migration in one table',
      p: ['You moved a legacy MySQL 5.7-style database to a clean MySQL 8 schema with no real downtime, and every step was small, measured and reversible. The table lists what each phase produced; the same artifacts exist in any serious migration, whatever the size of the database.'],
      table: [['Phase', 'What you did', 'Artifact'], ['Assessment', 'inventory, sizes, consumers, profiling (NULLs, orphans, duplicates, dates)', 'findings list with a fate per problem'], ['Target design', 'mapping, 3NF, types, utf8mb4 and mojibake repair', 'mapping document'], ['Strategy', 'expand / contract, CDC versus dual-write, gh-ost', 'migration plan and downtime budget'], ['Versioned migrations', 'Flyway / Liquibase / Alembic, checksums, never edit an applied one', 'migration files in git'], ['Expand', 'target tables with keys, UNIQUE, CHECK and FK', 'V3 expand migration'], ['Backfill', 'idempotent keyset batches, transform while copying, quarantine', 'backfill job and rejects table'], ['Sync & verify', 'change log, counts, aggregates, checksums, EXCEPT both ways', 'verification queries (must return zero)'], ['Cutover', 'shadow reads, reads then writes, runbook with rollback per stage', 'rehearsed runbook'], ['Contract & after', 'soak, scream test, backup, drop; baseline and lessons learned', 'baseline and post-mortem']],
      learn: L.run,
      o: { note: { t: 'Assess, design, expand, backfill, sync, verify, switch, contract: each step small and reversible.' }, ver: { s: 'good' }, tc: { s: 'good' }, to: { s: 'good' } }, m: ['107', '4', '6', 'done'] },
    { ph: P9, n: 'What interviewers ask', tag: 'CONCEPT', h: 'The questions behind this project',
      p: ['**“Walk me through a zero-downtime database migration.”** Assess, design the target, expand (additive only), backfill in idempotent keyset batches, keep it in sync with CDC or a change log, verify with counts, checksums and `EXCEPT`, shadow-read, switch reads then writes behind a flag, keep a reverse sync for rollback, contract after a soak. **“Why keyset batches and not `LIMIT … OFFSET`?”** An offset must skip all earlier rows, so cost grows with depth; a key seek is constant, and the checkpoint is simply `MAX(id)` in the target. **“How do you make the backfill safe to re-run?”** Primary keys reject duplicates, the keyset condition skips what exists, and each batch is a short transaction.', '**“CDC or dual-write?”** CDC from the binary log (Debezium) sees every writer in commit order with no application change; dual-write is not atomic and misses any writer you forgot. **“What do you do with bad rows?”** Quarantine them with a reason in a rejects table and reconcile: source rows = migrated + merged + rejected. **“What is mojibake and how do you fix it?”** UTF-8 bytes read as latin1; reinterpret the bytes once (`CONVERT(CAST(CONVERT(c USING latin1) AS BINARY) USING utf8mb4)`), guard against double conversion. **“Can you edit a Flyway migration?”** No: the checksum protects history; add a new version. **“How do you roll back after the flip?”** A reverse sync keeps the old database current, so flipping the flag back loses nothing; without it you do not really have a rollback. **“How do you know it is correct?”** You measured: equal counts and sums, per-range checksums, empty `EXCEPT` in both directions, a zero shadow mismatch rate.'],
      learn: [['f', 'capstone-mysql-production'], ['f', 'alembic-migrations'], ['f', 'liquibase-flyway'], ['h', 'sys', 'deployments']],
      o: { note: { t: 'Keyset, idempotent, CDC, reconcile, never edit applied, reverse sync, measure.' } }, m: ['107', '4', '6', 'done'] },
    { ph: P9, n: 'Your pitch', h: 'Your turn: explain the migration',
      p: ['Imagine the engineering manager asks: “We are on MySQL 5.7, it is end of life, and we cannot stop the shop. What is your plan, and how will we know it worked?” Answer as you would in a design review or an interview, in a few minutes.'],
      task: { k: 'text', q: 'Explain your plan for moving the legacy database to MySQL 8 with no downtime: the assessment and what it found, the target design, the strategy and the sync method, how the schema changes are versioned, how the backfill works, how you verify, and the cutover with its rollback.',
        learn: [['f', 'capstone-mysql-production'], ['f', 'third-normal-form'], ['f', 'alembic-migrations'], ['f', 'liquibase-flyway'], ['f', 'triggers'], ['h', 'kafka', 'debezium-cdc']],
        hint: 'Use the order: findings and numbers, target design, strategy and sync, versioned migrations, backfill, verification, cutover and rollback, contract and lessons.',
        answer: 'I would start with an **assessment**: 180 GB, a raw copy of 1.3 hours, so dump-and-load is out; hidden consumers (a cron script, a BI account, a partner import, a view); and profiling that found a blank and a missing e-mail, two orphan orders, two duplicate people, three date formats plus `0000-00-00`, and `CafÃ©`-style mojibake. Each finding gets a fate: fix, default, quarantine or merge. The **target** is a 3NF utf8mb4 schema (customers, products, orders, order_lines) with real types, a nullable unique e-mail, foreign keys and CHECKs, keeping the old ids. The **strategy** is expand/contract: schema changes live in **versioned migrations** (Flyway or Liquibase, never edited after they are applied, run by a separate migrator account). I add the new tables, start **change capture** first (Debezium on the binary log, or a trigger-based log at small scale), then **backfill in idempotent keyset batches** (`id > MAX(id)` in the target), transforming while copying and throttling on replica lag; rejects go to a `migration_rejects` table with a reason. I **verify** repeatedly: counts reconciled with the rejects, aggregates, per-range checksums and `EXCEPT` in both directions, which must return no rows, then **shadow reads** until the mismatch rate is zero. I move reads in steps behind a flag, then do a rehearsed **cutover runbook** (go/no-go, freeze, final sync, flip, smoke tests, unfreeze) with a rollback for each stage and a **reverse sync** so flipping back loses nothing. After a soak I rename (scream test), back up and drop the old tables, record the performance baseline, and write down the lessons.' } },
  ],
};
