// Module 08 · Indexes & Query Performance (detailed, MySQL 8 / InnoDB)
export default {
'btree-indexes': {
  min: 17,
  learn: ['Explain what a full table scan costs', 'Picture a B+tree: root, internal pages, leaves', 'Understand InnoDB’s clustered primary key', 'Understand secondary indexes and the extra lookup to the PK', 'Know which predicates can use an index', 'Know the write and storage cost of indexes'],
  met: ['Rows examined', 'Pages read', 'Query time', 'Write cost'],
  nodes: {
    q: { x: 130, y: 90, l: 'WHERE email = ?', i: 'search', sub: 'customers: 5 M rows', w: 210 },
    root: { x: 520, y: 80, l: 'root page', i: 'layers', sub: 'a… | h… | p…', w: 180 },
    inner: { x: 520, y: 210, l: 'internal page', i: 'layers', sub: 'h… | k… | m…', w: 200 },
    leaf: { x: 520, y: 340, l: 'leaf page', i: 'grid', sub: 'mei@… → PK 81231', w: 220 },
    pk: { k: 'db', x: 860, y: 340, l: 'clustered PK index', i: 'db', sub: 'full row by id', w: 220 },
    scan: { k: 'db', x: 860, y: 120, l: 'full table scan', i: 'db', sub: '5 M rows read', w: 200 },
    note: { k: 'text', x: 200, y: 330, w: 340, l: 'COST', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Full scan', h: 'Finding one customer among five million',
      p: ['Login runs `SELECT * FROM customers WHERE email = ‘mei@example.com’`. Without an index on `email`, InnoDB must read **every row** of the table and compare the email: a **full table scan**. With 5 million rows that is around 1 GB of pages, hundreds of milliseconds even from memory, seconds from disk, for every login.', 'An index is a separate, sorted data structure that lets MySQL jump to matching rows instead of reading all of them.'],
      c: ['key', 'Without a usable index, MySQL reads every row to find the few that match.'],
      show: ['q', 'scan', 'note'], o: { scan: { s: 'bad' }, note: { t: 'type: ALL · rows: 5,000,000 · 850 ms' } }, f: [['q', 'scan', 'bad', 'read all']], m: ['!5 M', '!~65,000', '!850 ms', '0'] },
    { tag: 'CONCEPT', n: 'B+tree', h: 'A B+tree: a sorted, shallow tree of pages',
      p: ['InnoDB indexes are **B+trees** made of 16 KB pages. The **root** page holds separator keys pointing to child pages; **internal** pages narrow the range further; **leaf** pages hold the sorted keys (and are linked to their neighbours for range scans). Because each page holds hundreds of keys, the tree is very shallow: 3 or 4 levels cover hundreds of millions of rows.', 'Finding one email means reading root → internal → leaf: about 3 pages instead of 65,000. Those upper pages are almost always cached in the buffer pool.'],
      c: ['key', 'B+tree lookup cost grows with the tree height (≈3–4), not with the number of rows.'],
      add: ['root', 'inner', 'leaf'], o: { root: { s: 'good' }, inner: { s: 'good' }, leaf: { s: 'good' }, scan: { s: 'dim' }, note: { t: 'root → internal → leaf: 3 page reads' } }, f: [['q', 'root', 'good', 'mei@…'], ['root', 'inner', 'good', 'h…–p…'], ['inner', 'leaf', 'good', 'k…–m…']], m: ['+1', '+3', '+0.2 ms', '0'] },
    { tag: 'CONCEPT', n: 'Clustered PK', h: 'InnoDB: the table is the primary key index',
      p: ['In InnoDB, the **primary key index is the table** (a clustered index): its leaf pages contain the full rows, sorted by PK. Looking up by id walks the PK tree straight to the row. That is why small, increasing PKs matter (module 02): inserts append to the right edge of the tree.', 'If you define no PK, InnoDB uses the first NOT NULL UNIQUE index, or creates a hidden 6-byte row id. Always define one.'],
      c: ['tip', 'Primary key lookups are the cheapest reads in InnoDB: one tree walk to the full row.'],
      add: ['pk'], o: { pk: { s: 'good' }, note: { t: 'WHERE id = 81231 → walk clustered index → full row' } } },
    { tag: 'CONCEPT', n: 'Secondary', h: 'Secondary indexes point to the primary key',
      p: ['`CREATE INDEX ix_customers_email ON customers (email);` builds a secondary B+tree whose leaves store **(email, primary key)**, not row pointers. A lookup by email walks this tree to find PK 81231, then walks the **clustered index** to fetch the row: two tree walks (a “bookmark lookup”).', 'Consequences: every secondary index contains the PK, so a wide PK (like a 36-character UUID string) makes every index bigger; and if the secondary index already contains all the columns a query needs, the second walk can be skipped (covering index, next lesson).'],
      c: ['key', 'Secondary index leaf = (indexed columns, PK). A row lookup = secondary walk + PK walk.'],
      o: { leaf: { sub: 'mei@… → PK 81231' }, note: { t: 'ix_customers_email → PK 81231 → clustered index → row (2 walks, ~6 pages)' } }, f: [['q', 'root', 'good', ''], ['root', 'inner', 'good', ''], ['inner', 'leaf', 'good', ''], ['leaf', 'pk', 'good', 'PK lookup']], m: ['1', '6', '0.3 ms', '0'] },
    { tag: 'SOLUTION', n: 'Usable predicates', h: 'Which conditions can use an index',
      p: ['Because keys are sorted, an index serves **equality** (`email = ?`), **ranges** (`ordered_at >= ? AND ordered_at < ?`, `BETWEEN`), **prefix** patterns (`LIKE ‘mei%’`), `IN (...)` lists, `ORDER BY` on the indexed column (no sort needed), and `MIN`/`MAX`.', 'It cannot help when the column is wrapped in a function (`LOWER(email) = ?`, `DATE(ordered_at) = ?`), with leading wildcards (`LIKE ‘%mei’`), or with implicit type conversions (comparing a VARCHAR column with a number). MySQL 8 supports **functional indexes** for the function case: `CREATE INDEX ix ON customers ((LOWER(email)))`.'],
      c: ['warn', 'A function or implicit cast on the indexed column usually disables the index.'],
      o: { note: { t: '✓ email = ? · ✓ ordered_at range · ✓ LIKE ‘mei%’ · ✗ LOWER(email) = ? · ✗ LIKE ‘%mei’ · ✗ phone = 0711 (VARCHAR vs number)' } } },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Trade-off: indexes are not free',
      p: ['Every index must be updated on every INSERT, on UPDATEs of its columns, and on DELETE. Ten indexes on an orders table can make writes several times slower, use more buffer pool memory, and enlarge backups. Indexes with low **selectivity** (a `status` column with 4 values over millions of rows) rarely help on their own; the optimizer may ignore them.', 'Index for your actual queries: frequent filters, joins (foreign keys) and sorts. Drop unused indexes (`sys.schema_unused_indexes` lists them).'],
      c: ['tip', 'sys.schema_unused_indexes and sys.schema_redundant_indexes find indexes to remove.'],
      o: { note: { t: 'each extra index: + write cost, + memory · low-selectivity indexes rarely chosen' } }, m: ['1', '6', '0.3 ms', '+per index'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: B-tree indexes',
      table: [['Concept', 'Detail'], ['Full scan', 'Reads every row (type: ALL)'], ['B+tree', 'Sorted pages, height ≈ 3–4'], ['Clustered PK', 'InnoDB table stored by PK'], ['Secondary index', 'Leaf = (columns, PK) → PK lookup'], ['Usable for', '=, ranges, prefix LIKE, IN, ORDER BY, MIN/MAX'], ['Not usable', 'Functions on column, leading %, casts'], ['Cost', 'Slower writes, memory, storage']],
      c: ['tip', 'Next: composite and covering indexes.'],
      o: { note: { t: 'Index what you search, join and sort on.' } }, m: ['1', '6', '0.3 ms', 'per index'] },
  ],
  code: { title: 'SQL', src: `-- Before: full scan
EXPLAIN SELECT * FROM customers WHERE email = 'mei@example.com';
-- type: ALL, rows: ~5000000

CREATE INDEX ix_customers_email ON customers (email);
-- (better: UNIQUE, since emails are unique)  ALTER TABLE customers ADD UNIQUE KEY uq_email (email);

EXPLAIN SELECT * FROM customers WHERE email = 'mei@example.com';
-- type: const/ref, key: ix_customers_email, rows: 1

-- Range and prefix use the index
EXPLAIN SELECT id FROM orders WHERE ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01';
EXPLAIN SELECT id FROM customers WHERE email LIKE 'mei%';

-- Function on the column: index unusable…
EXPLAIN SELECT id FROM customers WHERE LOWER(email) = 'mei@example.com';     -- type: ALL
-- …unless you add a functional index (MySQL 8.0.13+)
CREATE INDEX ix_customers_email_lower ON customers ((LOWER(email)));

-- Implicit cast trap: phone is VARCHAR
EXPLAIN SELECT id FROM customers WHERE phone = 7110000;     -- full scan (number vs string)
EXPLAIN SELECT id FROM customers WHERE phone = '7110000';   -- uses the index

-- Index housekeeping
SELECT * FROM sys.schema_unused_indexes WHERE object_schema = 'shop';
SELECT * FROM sys.schema_redundant_indexes WHERE table_schema = 'shop';
SHOW INDEX FROM customers;` },
  quiz: [
    ['What does an InnoDB secondary index leaf store?', ['A disk pointer', 'The indexed columns plus the primary key', 'The whole row'], 1, 'Then a PK lookup fetches the row.'],
    ['Which predicate can use an index on email?', ['LOWER(email) = ?', 'email LIKE ‘mei%’', 'email LIKE ‘%mei’'], 1, 'Prefix patterns keep the sorted order usable.'],
    ['Why is a B+tree lookup cheap even on huge tables?', ['It is in memory', 'Its height stays around 3–4 levels', 'It skips the disk'], 1, 'Each page holds hundreds of keys.'],
  ],
},

'composite-covering': {
  min: 16,
  learn: ['Build multi-column (composite) indexes', 'Apply the leftmost-prefix rule', 'Order columns: equality first, then range, then sort', 'Use covering indexes to avoid PK lookups', 'Let indexes satisfy ORDER BY and avoid filesort', 'Avoid redundant and overlapping indexes'],
  met: ['Rows examined', 'PK lookups', 'Filesort', 'Indexes'],
  nodes: {
    q: { x: 150, y: 100, l: 'customer 42, last 20 orders', i: 'search', sub: 'WHERE + ORDER BY + LIMIT', w: 250 },
    idx: { k: 'chips', x: 520, y: 100, w: 360, l: 'INDEX (customer_id, ordered_at, status)', c: ['42 · 2025-08-03 · shipped', '42 · 2025-06-20 · paid', '42 · 2025-06-01 · shipped', '43 · …'] },
    pk: { k: 'db', x: 880, y: 260, l: 'clustered PK', i: 'db', sub: 'full rows', w: 180 },
    sort: { x: 520, y: 300, l: 'filesort', i: 'layers', sub: 'extra sort step', w: 170 },
    note: { k: 'text', x: 470, y: 440, w: 700, l: 'EXPLAIN', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Typical query', h: 'Filter, sort and limit together',
      p: ['The account page runs `SELECT id, ordered_at, status FROM orders WHERE customer_id = 42 ORDER BY ordered_at DESC LIMIT 20`. With only a single-column index on `customer_id`, MySQL finds customer 42’s 3,000 orders, fetches each row from the clustered index, **sorts** them by date (EXPLAIN shows “Using filesort”), and keeps 20.', 'One well-designed composite index can do all of it: find, order and return the columns, reading only 20 index entries.'],
      c: ['key', 'A composite index can serve the filter, the sort and the selected columns at once.'],
      show: ['q', 'sort', 'pk', 'note'], o: { sort: { s: 'bad' }, pk: { s: 'hot', sub: '3,000 lookups' }, note: { t: 'key: ix_customer · rows: 3000 · Extra: Using filesort' } }, f: [['q', 'pk', 'bad', '3,000 rows'], ['pk', 'sort', 'bad', 'sort']], m: ['!3,000', '!3,000', '!yes', '1'] },
    { tag: 'CONCEPT', n: 'Composite', h: 'A composite index sorts by several columns',
      p: ['`INDEX (customer_id, ordered_at)` sorts entries by customer_id, and within the same customer by ordered_at, like a phone book sorted by last name then first name. All of customer 42’s orders are adjacent and already in date order.', 'MySQL can jump to `customer_id = 42`, read the entries backwards from the newest date, and stop after 20: no sort, 20 entries read.'],
      c: ['tip', 'Think of a composite index as a phone book: sorted by the first column, then the next.'],
      add: ['idx'], o: { idx: { hl: [0, 1, 2], dim: [3] }, sort: { s: 'dim' }, note: { t: 'INDEX (customer_id, ordered_at) → jump to 42, read newest-first, stop at 20' } }, f: [['q', 'idx', 'good', 'seek 42']], m: ['+20', '20', '+no', '1'] },
    { tag: 'CONCEPT', n: 'Leftmost prefix', h: 'The leftmost-prefix rule',
      p: ['An index on `(a, b, c)` can be used for conditions on `a`, on `a and b`, or on `a, b and c`: a **leftmost prefix**. It cannot efficiently find rows by `b` alone or `c` alone, just as a phone book sorted by last name cannot find everyone named “Ada”. (MySQL 8 has a “skip scan” for some cases with few distinct leading values, but do not design for it.)', 'So `(customer_id, ordered_at)` serves “orders of customer 42” and “orders of 42 in June”, but not “all orders in June”; that needs an index starting with ordered_at.'],
      c: ['key', 'INDEX (a, b, c) helps WHERE a…, a & b…, a & b & c…, not b or c alone.'],
      o: { note: { t: '(customer_id, ordered_at): ✓ customer_id=? · ✓ customer_id=? AND ordered_at>? · ✗ ordered_at>? alone' } } },
    { tag: 'SOLUTION', n: 'Column order', h: 'Equality, then range, then sort',
      p: ['Order composite index columns by how the query uses them: **equality** columns first (`customer_id = ?`, `status = ?`), then the **range or sort** column (`ordered_at`). A range on an earlier column stops later columns from being used for seeking: for `WHERE ordered_at > ? AND customer_id = ?`, the index `(customer_id, ordered_at)` is right, `(ordered_at, customer_id)` is much weaker.', 'For `WHERE customer_id = ? AND status = ‘paid’ ORDER BY ordered_at DESC`, use `(customer_id, status, ordered_at)`.'],
      c: ['tip', 'Rule of thumb: equality columns → range/sort column → (optionally) selected columns.'],
      o: { idx: { l: 'INDEX (customer_id, status, ordered_at)' }, note: { t: 'WHERE customer_id = ? AND status = ? ORDER BY ordered_at DESC → (customer_id, status, ordered_at)' } } },
    { tag: 'SOLUTION', n: 'Covering', h: 'Covering indexes: skip the row lookup',
      p: ['If an index contains **every column the query needs**, MySQL reads only the index and never visits the clustered index: a **covering index** (EXPLAIN shows “Using index”). Our query selects `id, ordered_at, status`; with `INDEX (customer_id, ordered_at, status)`, `id` is included automatically (the PK is in every secondary index). Result: 20 index entries, zero PK lookups.', 'Covering indexes are the biggest single win for hot read queries, at the cost of a wider index.'],
      c: ['key', 'Index contains all needed columns → “Using index” → no PK lookups.'],
      o: { idx: { hl: [0, 1, 2] }, pk: { s: 'dim', sub: 'not touched' }, note: { t: 'Extra: Using index · rows: 20 · 0.1 ms' } }, f: [['q', 'idx', 'good', '20 entries']], d: ['+ No filesort', '+ No PK lookups', '+ 20 entries read'], m: ['20', '+0', 'no', '1'] },
    { tag: 'TRADE-OFF', n: 'Redundancy', h: 'Redundant and overlapping indexes',
      p: ['With `(customer_id, ordered_at, status)`, a separate index on `(customer_id)` is **redundant**: the composite one serves those lookups (leftmost prefix). Keep it only if it backs a foreign key that InnoDB requires (the composite works for that too). Too many similar indexes slow writes and confuse the optimizer.', 'Design indexes from your **query workload**, not table by table: list the frequent queries, then find a small set of indexes that serve them.'],
      c: ['tip', 'A prefix of an existing composite index is usually redundant.'],
      o: { note: { t: 'drop ix_customer (customer_id): covered by (customer_id, ordered_at, status)' } }, m: ['20', '0', 'no', '+1 fewer'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: composite and covering indexes',
      table: [['Rule', 'Detail'], ['Composite order', 'Sorted by col1, then col2, …'], ['Leftmost prefix', '(a,b,c) serves a / a,b / a,b,c'], ['Column order', 'Equality → range/sort → extra columns'], ['ORDER BY', 'Index order avoids filesort'], ['Covering', 'All needed columns → Using index'], ['PK included', 'Every secondary index carries the PK'], ['Redundancy', 'Drop prefixes of composites']],
      c: ['tip', 'Next: reading EXPLAIN in detail.'],
      o: { note: { t: 'One index: find, sort, return.' } }, m: ['20', '0', 'no', 'fewer'] },
  ],
  code: { title: 'SQL', src: `-- Before
EXPLAIN SELECT id, ordered_at, status FROM orders
WHERE customer_id = 42 ORDER BY ordered_at DESC LIMIT 20;
-- key: ix_orders_customer, rows: 3000, Extra: Using filesort

-- Composite + covering index
CREATE INDEX ix_orders_cust_date_status ON orders (customer_id, ordered_at, status);

EXPLAIN SELECT id, ordered_at, status FROM orders
WHERE customer_id = 42 ORDER BY ordered_at DESC LIMIT 20;
-- key: ix_orders_cust_date_status, rows: 20, Extra: Backward index scan; Using index

-- Leftmost prefix: this cannot seek with the index above
EXPLAIN SELECT id FROM orders WHERE ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01';
-- needs its own index starting with ordered_at if it is frequent
CREATE INDEX ix_orders_date ON orders (ordered_at);

-- Equality first, then sort column
CREATE INDEX ix_orders_cust_status_date ON orders (customer_id, status, ordered_at);
EXPLAIN SELECT id FROM orders WHERE customer_id = 42 AND status = 'paid' ORDER BY ordered_at DESC;

-- Remove a redundant single-column index (if not needed elsewhere)
ALTER TABLE orders DROP INDEX ix_orders_customer;` },
  quiz: [
    ['Index (customer_id, ordered_at). Which query cannot seek efficiently?', ['WHERE customer_id = 42', 'WHERE customer_id = 42 AND ordered_at > …', 'WHERE ordered_at > … alone'], 2, 'Leftmost-prefix rule.'],
    ['What does “Using index” in EXPLAIN mean?', ['An index was considered', 'The query is answered from the index alone (covering)', 'The index is unused'], 1, 'No clustered-index lookups.'],
    ['Best column order for WHERE a = ? AND b = ? ORDER BY c?', ['(c, a, b)', '(a, b, c)', '(b, c, a)'], 1, 'Equality columns, then the sort column.'],
  ],
},

'explain-plans': {
  min: 16,
  learn: ['Run EXPLAIN and EXPLAIN FORMAT=TREE', 'Read the type column from best (const) to worst (ALL)', 'Read key, rows, filtered and Extra', 'Spot filesort, temporary tables and full scans', 'Measure real execution with EXPLAIN ANALYZE', 'Keep statistics fresh with ANALYZE TABLE'],
  met: ['Plan understood', 'Estimated rows', 'Actual time', 'Problems spotted'],
  nodes: {
    q: { x: 150, y: 100, l: 'Slow report query', i: 'search', sub: '3.2 s', w: 200 },
    ex: { x: 480, y: 100, l: 'EXPLAIN', i: 'eye', sub: 'estimated plan', w: 170 },
    an: { x: 480, y: 260, l: 'EXPLAIN ANALYZE', i: 'clock', sub: 'runs it, real timings', w: 230 },
    cols: { k: 'chips', x: 830, y: 180, w: 300, l: 'READ THESE', c: ['type', 'key', 'rows', 'filtered', 'Extra'] },
    note: { k: 'text', x: 470, y: 430, w: 720, l: 'PLAN', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Slow query', h: 'A report takes 3.2 seconds',
      p: ['A monthly report joining orders, order items and products takes 3.2 seconds. Guessing (“add an index on everything”) wastes time and slows writes. **EXPLAIN** shows the plan the optimizer chose: which tables in which order, which indexes, how many rows it expects to examine, and extra work such as sorting.', 'Reading plans is the core skill of query tuning.'],
      c: ['key', 'Do not guess. EXPLAIN first, then change one thing, then EXPLAIN again.'],
      show: ['q', 'note'], o: { q: { s: 'bad' }, note: { t: 'report query: 3.2 s' } }, m: ['!no', '?', '!3.2 s', '?'] },
    { tag: 'CONCEPT', n: 'Columns', h: 'The EXPLAIN columns that matter',
      p: ['`EXPLAIN SELECT ...` returns one row per table access. **type**: how rows are found. **key**: the index used (NULL = none). **rows**: estimated rows examined. **filtered**: estimated percentage left after the WHERE conditions. **Extra**: additional work: “Using where”, “Using index” (covering), “Using filesort” (extra sort), “Using temporary” (temp table for GROUP BY/DISTINCT), “Using join buffer (hash join)”.', 'Multiply rows down the join order to estimate total work.'],
      c: ['tip', 'Scan type, key, rows and Extra tell 90% of the story.'],
      add: ['ex', 'cols'], o: { ex: { s: 'good' }, note: { t: 'id select_type table type possible_keys key key_len ref rows filtered Extra' } }, f: [['q', 'ex', 'good', 'EXPLAIN']] },
    { tag: 'CONCEPT', n: 'type', h: 'The access type ladder',
      p: ['From best to worst: **const/system** (at most one row via PK/unique: `WHERE id = 5`), **eq_ref** (one row per join row via PK/unique: joining to customers by id), **ref** (several rows via a non-unique index: `customer_id = ?`), **range** (index range: `BETWEEN`, `<`, `IN`), **index** (full scan of an index, better than the table but still everything), **ALL** (full table scan).', '`ALL` on a large table in a frequent query is the first thing to fix; on a 50-row lookup table it is fine.'],
      c: ['key', 'const > eq_ref > ref > range > index > ALL.'],
      o: { cols: { hl: [0] }, note: { t: 'orders: ALL (2M rows) · order_items: ref · products: eq_ref' } } },
    { tag: 'PROBLEM', n: 'Diagnosis', h: 'Reading the slow plan',
      p: ['The plan shows `orders` with **type ALL**, rows ≈ 2,000,000, filtered 3%: MySQL scans all orders and keeps the 3% from June. Extra on the grouping step: **Using temporary; Using filesort**. The WHERE uses `DATE_FORMAT(ordered_at, ‘%Y-%m’) = ‘2025-06’`, which hides the column inside a function, so the `ordered_at` index cannot be used.', 'Diagnosis: a non-sargable predicate forcing a full scan, plus a sort for GROUP BY.'],
      c: ['warn', 'type ALL + low filtered% on a big table = an index (or a sargable rewrite) is missing.'],
      o: { cols: { hl: [0, 2, 3, 4], bad: [0] }, note: { t: 'orders · ALL · key NULL · rows 2,000,000 · filtered 3.0 · Using where; Using temporary; Using filesort' } }, m: ['+yes', '!2M', '3.2 s', '+2'] },
    { tag: 'SOLUTION', n: 'Fix', h: 'Rewrite and re-check',
      p: ['Make the filter sargable: `WHERE ordered_at >= ‘2025-06-01’ AND ordered_at < ‘2025-07-01’`. EXPLAIN now shows **type range** on `ix_orders_date`, rows ≈ 60,000. The query drops to 0.21 s. A composite index `(ordered_at, status)` makes it covering for the filter and trims it further.', 'Always re-run EXPLAIN after a change: sometimes the optimizer still prefers another plan because of statistics or selectivity.'],
      c: ['tip', 'One change, then EXPLAIN again: confirm the plan changed as you intended.'],
      o: { cols: { bad: [], hl: [0, 1] }, q: { s: 'good', sub: '0.21 s' }, note: { t: 'orders · range · key ix_orders_date · rows 60,000 · Using index condition' } }, m: ['yes', '+60k', '+0.21 s', '2'] },
    { tag: 'SOLUTION', n: 'TREE & ANALYZE', h: 'EXPLAIN FORMAT=TREE and EXPLAIN ANALYZE',
      p: ['`EXPLAIN FORMAT=TREE` shows the plan as nested iterators (MySQL 8.0.16+): easier to read for joins, with costs and estimated rows per step. `EXPLAIN ANALYZE` (8.0.18+) **executes** the query and annotates each step with actual time, actual rows and loops: `-> Index range scan on o using ix_orders_date (cost=... rows=60120) (actual time=0.05..41.2 rows=58233 loops=1)`.', 'Big differences between estimated and actual rows point to stale or insufficient statistics. Careful: EXPLAIN ANALYZE really runs the statement, so do not use it on writes in production.'],
      c: ['warn', 'EXPLAIN ANALYZE executes the query. Never run it on an UPDATE/DELETE you do not want applied.'],
      add: ['an'], o: { an: { s: 'good' }, note: { t: '-> Index range scan on o (actual time=0.05..41.2 rows=58233 loops=1)' } }, f: [['q', 'an', 'good', 'execute + time']] },
    { tag: 'SOLUTION', n: 'Statistics', h: 'Statistics and histograms',
      p: ['The optimizer estimates rows from index statistics, which InnoDB samples and refreshes automatically after enough changes. After bulk loads or large deletes, run `ANALYZE TABLE orders;` to refresh them. For skewed columns without indexes (a `status` where 95% are “shipped”), MySQL 8 **histograms** improve estimates: `ANALYZE TABLE orders UPDATE HISTOGRAM ON status WITH 16 BUCKETS;`.', 'Better estimates lead to better join orders and index choices.'],
      c: ['tip', 'Wrong estimates → ANALYZE TABLE; skewed non-indexed columns → histograms.'],
      o: { note: { t: 'ANALYZE TABLE orders; ANALYZE TABLE orders UPDATE HISTOGRAM ON status WITH 16 BUCKETS;' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: EXPLAIN',
      table: [['Tool / column', 'Look for'], ['type', 'ALL on big tables is bad; const/eq_ref/ref/range good'], ['key', 'NULL = no index used'], ['rows × filtered', 'Estimated work'], ['Extra', 'Using filesort / temporary = extra work; Using index = covering'], ['FORMAT=TREE', 'Readable iterator tree'], ['EXPLAIN ANALYZE', 'Actual times (runs the query!)'], ['ANALYZE TABLE', 'Refresh statistics / histograms']],
      c: ['tip', 'Next: tuning patterns that come up again and again.'],
      o: { note: { t: 'Read the plan, fix the biggest cost, read it again.' } }, m: ['yes', '60k', '0.21 s', '2'] },
  ],
  code: { title: 'SQL', src: `-- Classic tabular plan
EXPLAIN
SELECT p.category, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE DATE_FORMAT(o.ordered_at, '%Y-%m') = '2025-06'          -- non-sargable
GROUP BY p.category;

-- Sargable rewrite
EXPLAIN FORMAT=TREE
SELECT p.category, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE o.ordered_at >= '2025-06-01' AND o.ordered_at < '2025-07-01'
GROUP BY p.category;

-- Real timings (executes the SELECT)
EXPLAIN ANALYZE
SELECT COUNT(*) FROM orders WHERE ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01';

-- Refresh statistics and add a histogram for a skewed column
ANALYZE TABLE orders;
ANALYZE TABLE orders UPDATE HISTOGRAM ON status WITH 16 BUCKETS;

-- Which statements cost the most overall (performance_schema / sys)
SELECT query, exec_count, total_latency, rows_examined_avg
FROM sys.statement_analysis
ORDER BY total_latency DESC
LIMIT 10;` },
  quiz: [
    ['Which EXPLAIN type means a full table scan?', ['ref', 'ALL', 'const'], 1, 'Fix it first on large, frequently queried tables.'],
    ['What does “Using filesort” indicate?', ['A file is read', 'An extra sort step not satisfied by an index', 'Covering index'], 1, 'An index matching ORDER BY can remove it.'],
    ['What does EXPLAIN ANALYZE do that EXPLAIN does not?', ['Nothing', 'Executes the query and reports actual times and rows', 'Changes indexes'], 1, 'Do not use it on writes you do not want applied.'],
  ],
},

'query-tuning': {
  min: 16,
  learn: ['Find slow queries with the slow query log and sys schema', 'Apply sargability rewrites', 'Paginate deep result sets with keyset pagination', 'Fix N+1 query patterns from applications', 'Select fewer columns and rows', 'Know when to cache, denormalize or add replicas'],
  met: ['Slow queries / min', 'p95 latency', 'Queries per page', 'Rows examined'],
  nodes: {
    log: { k: 'doc', x: 150, y: 100, l: 'slow query log', i: 'doc', sub: 'long_query_time = 0.2', w: 220 },
    top: { k: 'chips', x: 520, y: 100, w: 380, l: 'TOP OFFENDERS', c: ['OFFSET 200000 paging', 'N+1 product lookups', 'SELECT * reports', 'YEAR(col) = 2025'] },
    fix: { x: 520, y: 290, l: 'Rewrite + index', i: 'gear', sub: 'one at a time', w: 200 },
    db: { k: 'db', x: 880, y: 290, l: 'MySQL', i: 'db', sub: 'CPU 85%', w: 160, v: 85 },
    note: { k: 'text', x: 470, y: 440, w: 720, l: 'TUNING', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Find them', h: 'Find the queries that matter',
      p: ['The database runs at 85% CPU. Rather than tuning random queries, find the ones that cost the most **in total** (frequency × duration). Enable the **slow query log** (`slow_query_log = ON`, `long_query_time = 0.2`, optionally `log_queries_not_using_indexes`) and summarise it with `mysqldumpslow` or `pt-query-digest`. In MySQL 8, `sys.statement_analysis` and `performance_schema.events_statements_summary_by_digest` give the same ranking live.', 'Usually a handful of query shapes account for most of the load.'],
      c: ['key', 'Tune by total cost: a 20 ms query run 10,000 times/min beats a 5 s monthly report.'],
      show: ['log', 'db', 'note'], o: { db: { s: 'bad' }, note: { t: 'pt-query-digest slow.log → top 4 query shapes = 81% of DB time' } }, m: ['!340', '!1.8 s', '?', '!high'] },
    { tag: 'SOLUTION', n: 'Sargable', h: 'Rewrite non-sargable predicates',
      p: ['Typical offenders: `WHERE YEAR(created_at) = 2025` → `created_at >= ‘2025-01-01’ AND created_at < ‘2026-01-01’`; `WHERE LOWER(email) = ?` → store emails lower-cased, or use a case-insensitive collation (the default), or a functional index; `WHERE phone = 07110` on a VARCHAR → compare with a string; `WHERE a = ? OR b = ?` across different columns → `UNION ALL` of two indexed queries (or rely on index_merge).', 'Each rewrite keeps the column bare so a B-tree range can be used.'],
      c: ['tip', 'Move functions and casts from the column to the constant.'],
      add: ['top', 'fix'], o: { top: { hl: [3] }, fix: { s: 'good' }, note: { t: 'YEAR(created_at) = 2025 → created_at >= ‘2025-01-01’ AND created_at < ‘2026-01-01’' } }, f: [['log', 'top', 'good', 'digest'], ['top', 'fix', 'good', 'rewrite']], m: ['300', '1.8 s', '?', 'high'] },
    { tag: 'PROBLEM', n: 'Deep OFFSET', h: 'Deep pagination with OFFSET',
      p: ['An admin list uses `ORDER BY id DESC LIMIT 50 OFFSET 200000`. MySQL must walk and discard 200,000 index entries (and often fetch their rows) to return 50. Page 4,000 takes 1.4 s; crawlers and exports hit those pages constantly.', 'Offsets also shift when rows are inserted, so users see duplicates or miss rows while paging.'],
      c: ['warn', 'OFFSET reads and throws away every skipped row.'],
      o: { top: { hl: [0], bad: [0] }, note: { t: 'LIMIT 50 OFFSET 200000 → rows examined 200,050 · 1.4 s' } }, m: ['300', '!1.4 s', '?', '!200k'] },
    { tag: 'SOLUTION', n: 'Keyset', h: 'Keyset (seek) pagination',
      p: ['Remember the last row of the page and seek past it: `WHERE id < :last_id ORDER BY id DESC LIMIT 50`. With a sort on another column, include a tie-breaker: `WHERE (ordered_at, id) < (:last_at, :last_id) ORDER BY ordered_at DESC, id DESC LIMIT 50` with an index on `(ordered_at, id)`. Every page costs the same, about 50 index entries.', 'APIs return an opaque `next_cursor` instead of page numbers. Keep OFFSET only for small, shallow lists.'],
      c: ['key', 'Keyset pagination: WHERE (sort_key, id) < (last values) ORDER BY … LIMIT n.'],
      o: { top: { hl: [0], bad: [] }, note: { t: 'WHERE (ordered_at, id) < (?, ?) ORDER BY ordered_at DESC, id DESC LIMIT 50 → 50 rows examined' } }, m: ['200', '+0.4 s', '?', '+50'] },
    { tag: 'PROBLEM', n: 'N+1', h: 'The application’s N+1 queries',
      p: ['The digest shows `SELECT * FROM products WHERE id = ?` executed 2.4 million times per hour: the order page loads 50 orders, then each line’s product one by one. Each query is fast (0.2 ms), but the round trips and per-query overhead dominate, and the app server spends its time waiting.', 'This is the ORM N+1 problem from modules 12 and 13, seen from the database side.'],
      c: ['warn', 'Thousands of tiny identical queries per request = N+1. Fix it in the application.'],
      o: { top: { hl: [1], bad: [1] }, note: { t: 'SELECT … FROM products WHERE id = ? · 2.4 M calls/hour · 0.2 ms each' } }, m: ['200', '0.4 s', '!51/page', '50'] },
    { tag: 'SOLUTION', n: 'Batch', h: 'Batch lookups and lean selects',
      p: ['Load related rows in one query: `SELECT ... FROM products WHERE id IN (...50 ids...)`, or a join, or the ORM’s eager loading (selectinload / join fetch). Queries per page drop from 51 to 2.', 'Also select only needed columns (avoid `SELECT *` on wide tables with TEXT/JSON columns), and avoid `ORDER BY RAND()` (sorts the whole table) and `COUNT(*)` on every page view (cache it or show “has more”).'],
      c: ['tip', 'IN (…) batching or joins replace per-row lookups.'],
      o: { top: { hl: [1, 2], bad: [] }, db: { s: 'good', v: 35 }, note: { t: '51 queries → 2 · SELECT id, name, price instead of SELECT *' } }, f: [['fix', 'db', 'good', 'fewer, leaner queries']], m: ['+40', '+120 ms', '+2/page', '50'] },
    { tag: 'TRADE-OFF', n: 'Beyond SQL', h: 'When SQL tuning is not enough',
      p: ['After indexes and rewrites: **cache** results that are read often and change rarely (Redis, with explicit invalidation); route read-heavy traffic to **read replicas** (accepting replication lag); **denormalize** specific hot paths (module 07); archive or partition very old data; and only then scale hardware or shard.', 'Measure after each change; the bottleneck moves.'],
      c: ['key', 'Indexes and rewrites first; cache, replicas, denormalization, then scaling.'],
      o: { note: { t: 'index → rewrite → cache → replicas → denormalize → partition/archive → scale/shard' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: query tuning',
      table: [['Step', 'Tool'], ['Find', 'Slow log, pt-query-digest, sys.statement_analysis'], ['Diagnose', 'EXPLAIN / EXPLAIN ANALYZE'], ['Sargable', 'Bare columns, ranges, no casts'], ['Pagination', 'Keyset instead of deep OFFSET'], ['N+1', 'IN batches, joins, eager loading'], ['Lean', 'Only needed columns; avoid ORDER BY RAND()'], ['Then', 'Cache, replicas, denormalize, partition']],
      c: ['tip', 'Next module: transactions and concurrency.'],
      o: { db: { s: 'good' }, note: { t: 'Find by total cost, fix the shape, verify with EXPLAIN.' } }, m: ['40', '120 ms', '2/page', '50'] },
  ],
  code: { title: 'SQL', src: `-- Turn on the slow query log (or set in my.cnf)
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 0.2;
SET GLOBAL log_queries_not_using_indexes = 'ON';
-- shell: pt-query-digest /var/lib/mysql/host-slow.log | less

-- Live ranking by total latency
SELECT query, exec_count, total_latency, avg_latency, rows_examined_avg
FROM sys.statement_analysis ORDER BY total_latency DESC LIMIT 10;

-- Sargable rewrites
SELECT COUNT(*) FROM orders WHERE YEAR(ordered_at) = 2025;                                   -- ✗
SELECT COUNT(*) FROM orders WHERE ordered_at >= '2025-01-01' AND ordered_at < '2026-01-01';  -- ✓

-- OR across columns → UNION ALL of indexed lookups
SELECT id FROM customers WHERE email = 'a@x.com'
UNION ALL
SELECT id FROM customers WHERE phone = '0711' AND (email IS NULL OR email <> 'a@x.com');

-- Keyset pagination
CREATE INDEX ix_orders_date_id ON orders (ordered_at, id);
SELECT id, ordered_at, status FROM orders
WHERE (ordered_at, id) < ('2025-06-20 18:40:00', 102)      -- last row of the previous page
ORDER BY ordered_at DESC, id DESC
LIMIT 50;

-- N+1 → one batched lookup
SELECT id, name, price FROM products WHERE id IN (1, 3, 5, 6, 7);

-- Random row without sorting the whole table (rough but cheap)
SELECT id, name FROM products WHERE id >= (SELECT FLOOR(RAND() * MAX(id)) FROM products) ORDER BY id LIMIT 1;` },
  quiz: [
    ['Which query should you tune first?', ['The slowest single query', 'The query shape with the highest total time (frequency × duration)', 'The newest query'], 1, 'Total cost matters most.'],
    ['Why is OFFSET 200000 slow?', ['Network', 'MySQL reads and discards 200,000 rows', 'LIMIT is slow'], 1, 'Use keyset pagination.'],
    ['The slow log shows millions of identical `WHERE id = ?` lookups. What is it?', ['A missing index', 'An N+1 pattern in the application', 'Replication'], 1, 'Batch with IN or eager loading.'],
  ],
},
};
