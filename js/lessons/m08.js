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
    { tag: 'THEORY', n: 'Why B-trees', h: 'Theory: why databases use B-trees, not binary trees',
      p: ['A sorted array allows binary search in log₂ n steps but is expensive to insert into. A binary search tree allows cheap inserts, but each node holds one key, so a million keys need a tree about 20 levels deep, and on disk every level can mean a separate read. Disks and SSDs read in **pages** (InnoDB: 16 KB), so the right question is not “how many comparisons?” but “how many pages?”.',
        'Rudolf Bayer and Edward McCreight’s **B-tree** (1970) puts hundreds of keys in each node, sized to one page. The tree’s **fan-out** (children per node) is therefore in the hundreds, and its height grows with log base fan-out of n. With a fan-out of 500, three levels index 500³ = 125 million keys; four levels index 62 billion. The top levels are small and stay cached in memory, so a lookup typically costs one or two real page reads.',
        'InnoDB uses the **B+tree** variant: inner nodes hold only keys and child pointers (maximising fan-out), all rows or row references sit in the **leaf** level, and leaves are linked to their neighbours. The linked leaves make **range scans** and ordered reads cheap: find the first key with a descent, then walk sideways. That is why one index structure serves =, <, BETWEEN, ORDER BY and prefix LIKE.'],
      c: ['key', 'B+tree: hundreds of keys per page → 3–4 levels for millions of rows; linked leaves make ranges cheap.'],
      table: [['Rows', 'Binary tree depth', 'B+tree depth (fan-out 500)'], ['1 thousand', '10', '2'], ['1 million', '20', '3'], ['1 billion', '30', '4']],
      o: { note: { t: 'height ≈ log_fanout(rows): 500 keys per 16 KB page → 125 million rows in 3 levels' } } },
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
    { tag: 'THEORY', n: 'Selectivity', h: 'Theory: selectivity and cardinality decide index use',
      p: ['An index helps when it lets the database touch a **small fraction** of the table. **Selectivity** of a predicate is the fraction of rows it keeps; **cardinality** of a column is the number of distinct values. An index on `email` (cardinality = row count) is perfect for `WHERE email = ?`: one row. An index on `is_active` (cardinality 2) is nearly useless for `WHERE is_active = 1` when 95% of rows are active.',
        'The reason is cost. Using a secondary index means: walk the index, then for every matching entry look up the full row in the clustered index (a random read). Scanning the table reads pages sequentially, which is much cheaper per row. Above some fraction of the table (often quoted around 20–30%, but it depends on caching and row size), a full scan wins, and MySQL’s cost-based optimizer chooses it even when an index exists.',
        'MySQL keeps statistics per index (`SHOW INDEX FROM orders` shows Cardinality) and samples pages to estimate how many rows a range contains (“index dives”). If estimates are wrong, plans are wrong: run `ANALYZE TABLE` after large data changes, and use histograms for skewed non-indexed columns. Low-cardinality columns can still be useful as the **second** column of a composite index, which is the next lesson.'],
      c: ['key', 'Indexes pay off for selective predicates. For predicates matching a large share of rows, a scan is cheaper.'],
      o: { note: { t: 'email = ? → 1 row (index) · is_active = 1 → 95% of rows (full scan is cheaper)' } } },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Trade-off: indexes are not free',
      p: ['Every index must be updated on every INSERT, on UPDATEs of its columns, and on DELETE. Ten indexes on an orders table can make writes several times slower, use more buffer pool memory, and enlarge backups. Indexes with low **selectivity** (a `status` column with 4 values over millions of rows) rarely help on their own; the optimizer may ignore them.', 'Index for your actual queries: frequent filters, joins (foreign keys) and sorts. Drop unused indexes (`sys.schema_unused_indexes` lists them).'],
      c: ['tip', 'sys.schema_unused_indexes and sys.schema_redundant_indexes find indexes to remove.'],
      o: { note: { t: 'each extra index: + write cost, + memory · low-selectivity indexes rarely chosen' } }, m: ['1', '6', '0.3 ms', '+per index'] },
    { tag: 'CONCEPT', n: 'Other index types', h: 'Other index types: hash, full-text, spatial, invisible',
      p: ['InnoDB’s indexes are B+trees, but other structures exist for other questions. **Hash indexes** answer only equality and cannot do ranges or ordering; MySQL’s MEMORY engine supports them, and InnoDB builds an internal **adaptive hash index** automatically on hot B-tree pages. **Full-text indexes** (`FULLTEXT(title, body)` with `MATCH … AGAINST`) index words for natural-language search, something `LIKE ‘%word%’` can never do efficiently. **Spatial (R-tree) indexes** index geometry for “points within this area” queries.',
        'MySQL 8 adds useful index features. **Functional indexes** index an expression: `CREATE INDEX ix ON customers ((LOWER(email)))`. **Descending indexes** store keys in descending order, which helps mixed-direction sorts such as `ORDER BY ordered_at DESC, id ASC`. **Invisible indexes** (`ALTER TABLE orders ALTER INDEX ix_old INVISIBLE`) are maintained but ignored by the optimizer, so you can test the effect of dropping an index safely and make it visible again instantly if queries slow down.',
        'Prefix indexes (`INDEX (description(20))`) index only the first characters of long strings: smaller, but they cannot cover a query or enforce uniqueness of the full value. Choose the structure by the question: equality and ranges → B+tree; words in text → full-text; geometry → spatial.'],
      c: ['tip', 'Before dropping an index, make it INVISIBLE for a while: if nothing slows down, drop it.'],
      table: [['Index', 'Answers', 'In MySQL'], ['B+tree', '=, ranges, ORDER BY, prefix LIKE', 'InnoDB default'], ['Hash', '= only', 'MEMORY engine, adaptive hash'], ['Full-text', 'words in text', 'FULLTEXT + MATCH … AGAINST'], ['Spatial', 'geometry, areas', 'SPATIAL (R-tree)']],
      o: { note: { t: 'LIKE ‘%word%’ → full scan · FULLTEXT(body) + MATCH(body) AGAINST (‘word’) → indexed search' } } },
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
    { tag: 'THEORY', n: 'Sort order', h: 'Theory: a composite index is sorted like a phone book',
      p: ['A composite index on (last_name, first_name) is sorted by last_name, and **within** each last name by first_name, exactly like a phone book. That ordering explains every rule about composite indexes. Finding “Smith” is easy (one contiguous block). Finding “Smith, John” is easy (a smaller block inside it). Finding everyone called John is hard: Johns are scattered through every last name’s block.',
        'Formally, the index orders entries lexicographically by the tuple of its columns, plus the primary key appended as a final tie-breaker in InnoDB. A condition can use the index for a **seek** only if it pins down a prefix of that tuple: equality on the first column, then equality or a range on the next, and so on. As soon as a column is used with a **range**, the order of the following columns is no longer contiguous across the whole range, so later columns cannot narrow the seek (they can still be checked inside the index, see index condition pushdown).',
        'The same ordering serves sorting: `WHERE customer_id = 1 ORDER BY ordered_at` reads index (customer_id, ordered_at) in order and needs no filesort, because within customer 1 the entries are already sorted by date.'],
      c: ['key', 'A composite index is sorted by column 1, then column 2 within it: seek on a left prefix, sort along the next column.'],
      o: { note: { t: 'INDEX (customer_id, ordered_at): (1, 06-01) (1, 06-20) (1, 08-03) (2, 06-21) … like a phone book' } } },
    { tag: 'CONCEPT', n: 'Leftmost prefix', h: 'The leftmost-prefix rule',
      p: ['An index on `(a, b, c)` can be used for conditions on `a`, on `a and b`, or on `a, b and c`: a **leftmost prefix**. It cannot efficiently find rows by `b` alone or `c` alone, just as a phone book sorted by last name cannot find everyone named “Ada”. (MySQL 8 has a “skip scan” for some cases with few distinct leading values, but do not design for it.)', 'So `(customer_id, ordered_at)` serves “orders of customer 42” and “orders of 42 in June”, but not “all orders in June”; that needs an index starting with ordered_at.'],
      c: ['key', 'INDEX (a, b, c) helps WHERE a…, a & b…, a & b & c…, not b or c alone.'],
      o: { note: { t: '(customer_id, ordered_at): ✓ customer_id=? · ✓ customer_id=? AND ordered_at>? · ✗ ordered_at>? alone' } } },
    { tag: 'SOLUTION', n: 'Column order', h: 'Equality, then range, then sort',
      p: ['Order composite index columns by how the query uses them: **equality** columns first (`customer_id = ?`, `status = ?`), then the **range or sort** column (`ordered_at`). A range on an earlier column stops later columns from being used for seeking: for `WHERE ordered_at > ? AND customer_id = ?`, the index `(customer_id, ordered_at)` is right, `(ordered_at, customer_id)` is much weaker.', 'For `WHERE customer_id = ? AND status = ‘paid’ ORDER BY ordered_at DESC`, use `(customer_id, status, ordered_at)`.'],
      c: ['tip', 'Rule of thumb: equality columns → range/sort column → (optionally) selected columns.'],
      o: { idx: { l: 'INDEX (customer_id, status, ordered_at)' }, note: { t: 'WHERE customer_id = ? AND status = ? ORDER BY ordered_at DESC → (customer_id, status, ordered_at)' } } },
    { tag: 'CONCEPT', n: 'ICP & skip scan', h: 'Index condition pushdown and skip scan',
      p: ['When a composite index cannot narrow the seek with a column, it may still **filter** with it. With INDEX (customer_id, status) and `WHERE customer_id BETWEEN 1 AND 100 AND status = ‘paid’`, the range on customer_id stops status from narrowing the seek, but MySQL can check `status = ‘paid’` on each index entry before fetching the row. This is **Index Condition Pushdown** (EXPLAIN Extra: “Using index condition”), and it saves the expensive row lookups for entries that would be rejected anyway.',
        'MySQL 8.0.13 added **skip scan**: if the first index column has few distinct values and the query filters only on the second, MySQL can jump through each distinct first value and seek within it. INDEX (is_active, created_at) can then serve `WHERE created_at > ‘2025-06-01’` by doing two seeks (is_active = 0 and = 1). EXPLAIN shows “Using index for skip scan”. It is a fallback, not a design goal; an index that starts with the filtered column is still better.',
        'Both features mean EXPLAIN sometimes uses an index in ways the strict leftmost-prefix rule seems to forbid. The rule still predicts what can be **seeked**; ICP and skip scan reduce the damage when it cannot.'],
      c: ['tip', 'EXPLAIN “Using index condition” = filtering inside the index before fetching rows (ICP).'],
      o: { note: { t: 'INDEX (customer_id, status): seek on customer_id range, check status in the index (ICP)' } } },
    { tag: 'SOLUTION', n: 'Covering', h: 'Covering indexes: skip the row lookup',
      p: ['If an index contains **every column the query needs**, MySQL reads only the index and never visits the clustered index: a **covering index** (EXPLAIN shows “Using index”). Our query selects `id, ordered_at, status`; with `INDEX (customer_id, ordered_at, status)`, `id` is included automatically (the PK is in every secondary index). Result: 20 index entries, zero PK lookups.', 'Covering indexes are the biggest single win for hot read queries, at the cost of a wider index.'],
      c: ['key', 'Index contains all needed columns → “Using index” → no PK lookups.'],
      o: { idx: { hl: [0, 1, 2] }, pk: { s: 'dim', sub: 'not touched' }, note: { t: 'Extra: Using index · rows: 20 · 0.1 ms' } }, f: [['q', 'idx', 'good', '20 entries']], d: ['+ No filesort', '+ No PK lookups', '+ 20 entries read'], m: ['20', '+0', 'no', '1'] },
    { tag: 'TRADE-OFF', n: 'Redundancy', h: 'Redundant and overlapping indexes',
      p: ['With `(customer_id, ordered_at, status)`, a separate index on `(customer_id)` is **redundant**: the composite one serves those lookups (leftmost prefix). Keep it only if it backs a foreign key that InnoDB requires (the composite works for that too). Too many similar indexes slow writes and confuse the optimizer.', 'Design indexes from your **query workload**, not table by table: list the frequent queries, then find a small set of indexes that serve them.'],
      c: ['tip', 'A prefix of an existing composite index is usually redundant.'],
      o: { note: { t: 'drop ix_customer (customer_id): covered by (customer_id, ordered_at, status)' } }, m: ['20', '0', 'no', '+1 fewer'] },
    { tag: 'SOLUTION', n: 'Design method', h: 'A method for designing indexes from queries',
      p: ['Design indexes from your **queries**, not your tables. List the important queries (from the slow query log or performance_schema), and for each one write down: the equality filters, the range filter (at most one is useful for seeking), the ORDER BY / GROUP BY columns, and the selected columns.',
        'Then build the index in this order: **equality columns first** (most selective first when it does not matter otherwise), **then the range or sort column**, **then any extra columns needed to cover** the query if it is hot enough to justify a wider index. Example: `WHERE customer_id = ? AND status = ? AND ordered_at >= ? ORDER BY ordered_at` → INDEX (customer_id, status, ordered_at). Check it with EXPLAIN: type ref or range, no filesort, ideally “Using index”.',
        'Finally, consolidate. One index (customer_id, status, ordered_at) also serves queries on (customer_id) and (customer_id, status) through the leftmost prefix, so you do not need separate indexes for those. Remove redundant ones (sys.schema_redundant_indexes lists them) and unused ones (sys.schema_unused_indexes, after a representative period). Aim for a handful of well-chosen indexes per table, not one per query.'],
      c: ['key', 'Index recipe: equality columns → one range or sort column → covering columns if the query is hot.'],
      o: { note: { t: 'WHERE customer_id = ? AND status = ? AND ordered_at >= ? ORDER BY ordered_at → INDEX (customer_id, status, ordered_at)' } } },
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
    { tag: 'THEORY', n: 'The optimizer', h: 'Theory: how a cost-based optimizer chooses a plan',
      p: ['For every query, MySQL’s optimizer considers alternative **plans**: which index (or none) to use for each table, in which order to join tables, which join algorithm, whether to sort or read in index order. It estimates the **cost** of each candidate from statistics (rows per table, index cardinality, estimated rows per range from index dives or histograms) and cost constants (how expensive a disk page read, a memory read or a row comparison is, stored in mysql.server_cost and mysql.engine_cost). It picks the cheapest estimate.',
        'The search space grows fast: n tables can be joined in n! orders (10 tables: 3.6 million). MySQL uses a greedy search with pruning (`optimizer_search_depth`) rather than trying them all. That is why a query with many joins can occasionally pick a poor order, and why EXPLAIN’s **rows** and **filtered** columns, which are estimates, are the first things to compare with reality.',
        'Most bad plans come from **bad estimates**, not from a bad algorithm: stale statistics after a bulk load, skewed data that averages hide, correlated columns treated as independent, or functions on columns that hide the data distribution. EXPLAIN ANALYZE shows estimated and actual rows side by side; a large gap between them points you directly at the misestimate.'],
      c: ['key', 'The optimizer picks the plan with the lowest estimated cost. Bad plans usually mean bad estimates.'],
      o: { note: { t: 'candidate plans → cost(statistics, cost constants) → cheapest estimate wins · compare estimate vs actual' } } },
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
    { tag: 'SOLUTION', n: 'Hints', h: 'Optimizer hints: the last resort',
      p: ['When you are sure the optimizer is wrong and fixing statistics or the query did not help, MySQL lets you steer it. **Index hints**: `FROM orders USE INDEX (ix_orders_customer)`, `FORCE INDEX (…)` (treat a table scan as very expensive), `IGNORE INDEX (…)`. **Optimizer hints** in a comment after SELECT: `SELECT /*+ JOIN_ORDER(c, o) NO_HASH_JOIN(o) */ …`, `/*+ INDEX(o ix_orders_customer) */`, `/*+ MAX_EXECUTION_TIME(1000) */` to cap a query at one second.',
        'Hints freeze a decision that the optimizer would otherwise revisit as data changes. A FORCE INDEX that helps today can be disastrous next year when the data distribution shifts, and nobody remembers why it is there. Hints also break silently when the index is renamed (index hints then raise an error, optimizer hints are ignored with a warning).',
        'So use them as a last resort, document them with a comment explaining the measured problem, and revisit them. Before hinting, try in this order: ANALYZE TABLE, a histogram, rewriting a non-sargable predicate, a better composite index. `MAX_EXECUTION_TIME` is the one hint that is a good default for user-facing read queries: it protects the server from an occasional runaway report.'],
      c: ['warn', 'Hints freeze today’s decision. Fix statistics, predicates and indexes first; document any hint you keep.'],
      o: { note: { t: 'SELECT /*+ INDEX(o ix_orders_customer) MAX_EXECUTION_TIME(1000) */ … FROM orders o …' } } },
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
    { tag: 'THEORY', n: 'Where time goes', h: 'Theory: where a query’s time actually goes',
      p: ['A query’s response time is the sum of several parts: **network** round trips between application and server, **parsing and optimisation**, **waiting** (for locks held by other transactions, for a free connection, for I/O), **execution** (reading pages from memory or disk, comparing, sorting, joining) and **sending** the result back. Tuning the wrong part wastes effort: an index will not help a query that spends 90% of its time waiting for a row lock.',
        'Execution cost is dominated by **rows examined**, not rows returned. A query returning 10 rows that examines 2 million is the classic target, and the slow query log reports both (Rows_examined vs Rows_sent). The ratio is a quick health check: close to 1 is ideal, thousands to one means a missing or unused index or a non-sargable predicate.',
        'Memory matters as much as plans. If the working set (the pages hot queries touch) fits in the InnoDB **buffer pool**, reads are memory reads measured in microseconds; if not, they are disk reads, a hundred to a thousand times slower. That is why the same query can be fast on a small staging database and slow in production, and why `innodb_buffer_pool_size` (often 50–75% of RAM on a dedicated server) is the first server setting to check.'],
      c: ['key', 'Compare rows examined with rows returned. A large ratio is the first sign of a missing or unusable index.'],
      table: [['Part', 'Typical fix'], ['Network round trips', 'batching, fewer queries (N+1)'], ['Lock waits', 'shorter transactions, better indexes for UPDATE'], ['Rows examined', 'indexes, sargable predicates'], ['Disk reads', 'buffer pool size, covering indexes'], ['Sorting / temp tables', 'index order, smaller result sets']],
      o: { note: { t: 'slow log: Rows_examined 2,000,000 vs Rows_sent 10 → missing index · Lock_time high → contention' } } },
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
    { tag: 'CONCEPT', n: 'Workflow', h: 'A repeatable tuning workflow',
      p: ['Good tuning is a loop, not a bag of tricks. **1. Measure**: find the queries that cost the most in total (frequency × duration), with the slow query log, `performance_schema.events_statements_summary_by_digest` or `sys.statement_analysis`. A 50 ms query run 10,000 times a minute matters more than a 5 s report run daily. **2. Explain**: run EXPLAIN ANALYZE on a realistic parameter set and find the expensive step and any misestimate.',
        '**3. Hypothesise one change**: a sargable rewrite, an index, keyset pagination, removing an N+1 loop, a covering index. **4. Test on production-like data**: same row counts and distribution (a staging table with 1,000 rows tells you nothing), compare the plan and the timing. **5. Deploy and verify** with the same measurement as step 1, and watch for regressions in write performance and in other queries that might now choose the new index.',
        'Keep a short record per change (query digest, before/after timing, the index or rewrite). Over time it becomes the performance history of your application, and it stops the same problem from being “fixed” three different ways by three different people.'],
      c: ['tip', 'Measure total cost (frequency × time), change one thing, test on realistic data, verify in production.'],
      o: { note: { t: 'measure (sys.statement_analysis) → EXPLAIN ANALYZE → one change → realistic test → verify' } } },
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
