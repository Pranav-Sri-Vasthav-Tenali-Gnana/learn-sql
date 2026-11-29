// Module 04 · Joins, Row by Row (detailed, MySQL 8)
// Shared mini dataset used in every diagram:
//   customers: 1 Ada, 2 Grace, 3 Alan, 4 Katherine
//   orders:    101→1, 102→1, 103→2, 104→9 (customer 9 does not exist)
export default {
'inner-join': {
  min: 17,
  learn: ['Explain why data is split across tables and joined back', 'Picture an INNER JOIN as “every pair of rows where ON is true”', 'Follow the join row by row, including one-to-many matches', 'See which rows disappear in an inner join, and why', 'Write joins with aliases and qualified column names', 'Know how MySQL executes joins (nested loops with indexes, hash join)'],
  met: ['Customers', 'Orders', 'Pairs checked', 'Result rows'],
  nodes: {
    cust: { k: 'chips', x: 190, y: 110, w: 300, l: 'customers (id, name)', c: ['1 Ada', '2 Grace', '3 Alan', '4 Katherine'] },
    ord: { k: 'chips', x: 190, y: 300, w: 300, l: 'orders (id → customer_id)', c: ['101 → 1', '102 → 1', '103 → 2', '104 → 9'] },
    on: { x: 580, y: 200, l: 'ON o.customer_id = c.id', i: 'filter', sub: 'true for this pair?', w: 310 },
    res: { k: 'chips', x: 880, y: 200, w: 230, l: 'RESULT', c: [] },
    note: { k: 'text', x: 530, y: 430, w: 680, l: 'NOW', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Two tables', h: 'The answer lives in two tables',
      p: ['We want a list of orders with the customer’s name. Orders store only `customer_id` (that is good design: the name lives once, in `customers`). To show “order 101 – Ada”, the query must combine each order with the customer row whose `id` equals the order’s `customer_id`. That combining is a **join**.', 'Our tiny dataset: four customers (Ada, Grace, Alan, Katherine) and four orders. Ada has two orders, Grace one, Alan and Katherine none, and order 104 points at customer 9, who does not exist (imagine a bad import with foreign keys off). Watch what each join type does with these edge cases.'],
      c: ['key', 'Normalized tables store facts once; joins put the facts back together at query time.'],
      show: ['cust', 'ord', 'note'], o: { note: { t: 'Goal: order id + customer name. Edge cases: Ada has 2 orders, Alan/Katherine none, order 104 → customer 9 (missing).' } }, m: ['4', '4', '0', '0'] },
    { tag: 'CONCEPT', n: 'Pairs', h: 'A join considers pairs of rows',
      p: ['Conceptually, a join starts from **every possible pair**: each customer with each order, 4 × 4 = 16 pairs (this is the Cartesian product, which a CROSS JOIN returns unfiltered). Then it keeps only the pairs for which the **ON condition is TRUE**. For `ON o.customer_id = c.id`, the pair (Ada, 101) is kept because 1 = 1; the pair (Ada, 103) is dropped because 2 ≠ 1.', 'This mental model, “all pairs, keep the matching ones”, explains every join type and every surprising result. The database does not literally build all 16 pairs; it uses indexes to jump straight to matches, but the result must be the same.'],
      c: ['key', 'INNER JOIN = all pairs (left row, right row) for which ON is TRUE.'],
      add: ['on'], o: { note: { t: '16 candidate pairs → keep where o.customer_id = c.id' } }, m: ['4', '4', '16', '0'] },
    { tag: 'THEORY', n: 'Join = product + filter', h: 'Theory: a join is a filtered Cartesian product',
      p: ['Logically, `customers c JOIN orders o ON o.customer_id = c.id` is defined in two steps. First form the **Cartesian product** customers × orders: every customer paired with every order, 4 × 4 = 16 candidate pairs here. Then apply **selection** with the ON condition and keep only the pairs where it is TRUE. Relational algebra writes this as σ_{o.customer_id = c.id}(customers × orders), or with the join symbol customers ⋈ orders.',
        'This definition tells you what the result *is*, not how it is computed. No real database builds the full product of two large tables; it uses indexes or hash tables to find matching pairs directly (next steps). But the definition is the right mental model for predicting results: a row appears once for **every** pair that satisfies ON. One customer with three matching orders appears three times; a customer with zero matches does not appear at all.',
        'Vocabulary: a join whose condition is equality is an **equi-join** (the most common). A join with any other comparison, such as `ON o.total BETWEEN b.low AND b.high`, is a **theta join** (non-equi join). A **natural join** (`NATURAL JOIN`) automatically equates all columns that share a name; it is fragile because adding a column called `created_at` to both tables silently changes the join, so avoid it. `USING (customer_id)` is an explicit, safe shorthand when both columns have the same name.'],
      c: ['key', 'INNER JOIN = every pair (left row, right row) for which ON is TRUE. Zero pairs, zero rows; three pairs, three rows.'],
      table: [['Kind', 'Condition', 'Example'], ['Equi-join', '=', 'ON o.customer_id = c.id'], ['Theta join', '<, BETWEEN, …', 'ON o.total BETWEEN b.low AND b.high'], ['Natural join', 'all same-named columns', 'avoid'], ['USING', 'listed same-named columns', 'USING (customer_id)']],
      o: { note: { t: 'customers × orders = 16 pairs → keep pairs where o.customer_id = c.id → 3 rows' } } },
    { tag: 'SOLUTION', n: 'Ada', h: 'Row 1: Ada finds two orders',
      p: ['Take the first customer, **Ada (id 1)**. Compare with each order: 101 has customer_id 1 → **match**; 102 has customer_id 1 → **match**; 103 has 2 → no; 104 has 9 → no. Two pairs survive, so Ada appears **twice** in the result, once per order.', 'This is the one-to-many effect: a parent row is repeated once for every matching child row. It is correct here (we asked for one row per order), and it is also the root of the “fan-out” bug in a later lesson.'],
      c: ['tip', 'One customer with N matching orders produces N result rows.'],
      add: ['res'], o: { cust: { hl: [0] }, ord: { hl: [0, 1], bad: [2, 3] }, on: { s: 'good', sub: '1 = 1 ✓ · 1 = 1 ✓ · 1 ≠ 2 · 1 ≠ 9' }, res: { c: ['101 Ada', '102 Ada'], hl: [0, 1] }, note: { t: 'Ada(1): 101 ✓, 102 ✓, 103 ✗, 104 ✗ → 2 rows' } }, f: [['cust', 'on', 'acc2', 'Ada'], ['ord', 'on', 'acc2', '4 orders'], ['on', 'res', 'good', '2 matches']], m: ['4', '4', '4', '+2'] },
    { tag: 'SOLUTION', n: 'Grace', h: 'Row 2: Grace finds one order',
      p: ['Next, **Grace (id 2)**: 101 → 1 ≠ 2, 102 → 1 ≠ 2, **103 → 2 = 2 match**, 104 → 9 ≠ 2. One pair survives: (Grace, 103).', 'Notice the order of the result rows so far (101, 102, 103) is a side effect of how we walked the tables. In SQL, without ORDER BY, the database may return them in any order.'],
      c: ['warn', 'Join results have no guaranteed order. Add ORDER BY if order matters.'],
      o: { cust: { hl: [1] }, ord: { hl: [2], bad: [0, 1, 3] }, on: { sub: '2 = 2 ✓ (order 103)' }, res: { c: ['101 Ada', '102 Ada', '103 Grace'], hl: [2] }, note: { t: 'Grace(2): only 103 ✓ → 1 row' } }, f: [['cust', 'on', 'acc2', 'Grace'], ['ord', 'on', 'acc2', ''], ['on', 'res', 'good', '1 match']], m: ['4', '4', '8', '+3'] },
    { tag: 'PROBLEM', n: 'Alan & Katherine', h: 'Rows 3–4: no partner, no row',
      p: ['**Alan (3)** and **Katherine (4)** are compared with all four orders and match none. In an INNER JOIN, a row without a partner produces **nothing**: Alan and Katherine are simply absent from the result.', 'That is exactly right for “list orders with their customer”, and exactly wrong for “list all customers with their order count”: Alan and Katherine would be missing instead of showing 0. Choosing the join type is choosing what happens to unmatched rows.'],
      c: ['warn', 'INNER JOIN drops rows that have no match. If you need them, you need an outer join.'],
      o: { cust: { hl: [], bad: [2, 3] }, ord: { hl: [], bad: [0, 1, 2, 3] }, on: { s: 'bad', sub: 'no order has customer_id 3 or 4' }, note: { t: 'Alan(3): 0 matches · Katherine(4): 0 matches → not in the result' } }, f: [['cust', 'on', 'bad', 'Alan, Katherine'], ['on', 'res', 'dim', 'nothing']], m: ['4', '4', '16', '3'] },
    { tag: 'PROBLEM', n: 'Order 104', h: 'The orphan order disappears too',
      p: ['Order **104** has `customer_id = 9`. No customer row has id 9, so order 104 never forms a matching pair and is not in the result either. If you were summing revenue with this join, order 104’s money would silently vanish from the report.', 'Inner joins drop unmatched rows on **both** sides. With a foreign key from `orders.customer_id` to `customers.id`, such orphans could not exist in the first place, which is one reason constraints matter.'],
      c: ['tip', 'Unexpectedly small join results? Look for unmatched keys on either side (and missing foreign keys).'],
      o: { ord: { bad: [3], hl: [] }, cust: { bad: [] }, on: { s: 'bad', sub: '9 matches no customer' }, res: { c: ['101 Ada', '102 Ada', '103 Grace'], hl: [] }, note: { t: 'Final INNER JOIN result: 3 rows. Dropped: Alan, Katherine, order 104.' } }, f: [['ord', 'on', 'bad', '104 → 9'], ['on', 'res', 'dim', '']], m: ['4', '4', '16', '3'] },
    { tag: 'SOLUTION', n: 'The SQL', h: 'Writing the join',
      p: ['`SELECT o.id AS order_id, c.name FROM orders AS o INNER JOIN customers AS c ON c.id = o.customer_id ORDER BY o.id;` Short **aliases** (`o`, `c`) keep it readable; **qualify every column** (`c.id`, not `id`) because both tables have an `id`, and MySQL raises “Column ‘id’ in field list is ambiguous”. `JOIN` alone means INNER JOIN.', 'Equivalent forms: `USING (customer_id)` when both columns share a name, or the old comma syntax `FROM orders o, customers c WHERE c.id = o.customer_id`. Prefer explicit `JOIN ... ON`: the join condition sits next to the join, and forgetting it does not silently produce a Cartesian product.'],
      c: ['key', 'Use explicit JOIN … ON with aliases and fully qualified columns.'],
      o: { res: { hl: [0, 1, 2] }, note: { t: 'SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id;' } }, f: [['cust', 'on', 'good', ''], ['ord', 'on', 'good', ''], ['on', 'res', 'good', '3 rows']] },
    { tag: 'CONCEPT', n: 'How MySQL does it', h: 'How MySQL actually executes a join',
      p: ['MySQL’s classic algorithm is the **nested-loop join**: for each row of the outer table, look up matching rows in the inner table. With an index on `orders.customer_id` (a foreign key creates one), each lookup is a quick B-tree search instead of scanning all orders, so the cost is roughly “rows in outer table × one index lookup”. The optimizer picks which table is outer.', 'Since MySQL 8.0.18, joins without a usable index use a **hash join**: build an in-memory hash table on the smaller input, then probe it with the other. `EXPLAIN` shows the choice (module 08). The result is the same; only the speed differs.'],
      c: ['tip', 'Index the join columns (foreign keys). Without them, joins on large tables fall back to scans and hash joins.'],
      o: { on: { s: 'good', sub: 'index lookup on orders.customer_id' }, note: { t: 'for c in customers: lookup ix_orders_customer(c.id) → matches' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: INNER JOIN',
      table: [['Idea', 'Detail'], ['Model', 'All pairs where ON is TRUE'], ['One-to-many', 'Parent repeated per matching child'], ['Unmatched rows', 'Dropped on both sides'], ['Syntax', '`JOIN … ON a.x = b.y` (INNER is default)'], ['Columns', 'Alias tables, qualify every column'], ['USING', 'When join columns share a name'], ['Execution', 'Nested loop + index, or hash join (8.0.18+)']],
      c: ['tip', 'Try it: Playground → Join visualizer → INNER JOIN, then Step through the same 16 comparisons.'],
      o: { note: { t: 'Result: 101 Ada · 102 Ada · 103 Grace' } }, m: ['4', '4', '16', '3'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE customers (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL);
CREATE TABLE orders (id INT PRIMARY KEY, customer_id INT NOT NULL, status VARCHAR(20) NOT NULL,
                     INDEX ix_orders_customer (customer_id));   -- no FK here, to allow the orphan
INSERT INTO customers VALUES (1,'Ada'), (2,'Grace'), (3,'Alan'), (4,'Katherine');
INSERT INTO orders VALUES (101,1,'shipped'), (102,1,'paid'), (103,2,'shipped'), (104,9,'pending');

-- INNER JOIN: only matching pairs
SELECT o.id AS order_id, c.name, o.status
FROM orders AS o
INNER JOIN customers AS c ON c.id = o.customer_id
ORDER BY o.id;
-- 101 Ada shipped | 102 Ada paid | 103 Grace shipped     (Alan, Katherine, order 104 dropped)

-- The 16 candidate pairs the join conceptually starts from
SELECT c.name, o.id, o.customer_id, (o.customer_id = c.id) AS on_is_true
FROM customers c CROSS JOIN orders o
ORDER BY c.id, o.id;

-- Ambiguous column error
SELECT id, name FROM orders o JOIN customers c ON c.id = o.customer_id;
-- ERROR 1052 (23000): Column 'id' in field list is ambiguous

-- How MySQL will run it
EXPLAIN SELECT o.id, c.name FROM customers c JOIN orders o ON o.customer_id = c.id;` },
  quiz: [
    ['Ada has two orders. How many rows does she produce in an INNER JOIN of customers and orders?', ['1', '2', '0'], 1, 'One row per matching pair.'],
    ['Which rows does an INNER JOIN drop?', ['Only unmatched left rows', 'Unmatched rows on both sides', 'None'], 1, 'Alan, Katherine and order 104 all vanish.'],
    ['Why qualify columns as c.id and o.id?', ['Style only', 'Both tables have id; unqualified names are ambiguous and error', 'It is faster'], 1, 'MySQL raises error 1052.'],
  ],
},

'outer-joins': {
  min: 18,
  learn: ['Keep unmatched rows with LEFT JOIN and RIGHT JOIN', 'See how NULLs pad the missing side', 'Avoid the WHERE-turns-LEFT-into-INNER bug (ON vs WHERE)', 'Count children correctly, including zero', 'Emulate FULL OUTER JOIN in MySQL with UNION', 'Find unmatched rows with LEFT JOIN … IS NULL'],
  met: ['Customers kept', 'Orders kept', 'NULL-padded rows', 'Result rows'],
  nodes: {
    cust: { k: 'chips', x: 190, y: 110, w: 300, l: 'customers (left)', c: ['1 Ada', '2 Grace', '3 Alan', '4 Katherine'] },
    ord: { k: 'chips', x: 190, y: 300, w: 300, l: 'orders (right)', c: ['101 → 1', '102 → 1', '103 → 2', '104 → 9'] },
    on: { x: 560, y: 200, l: 'LEFT JOIN … ON', i: 'filter', sub: 'match or pad with NULL', w: 230 },
    res: { k: 'chips', x: 880, y: 200, w: 250, l: 'RESULT', c: [] },
    note: { k: 'text', x: 530, y: 440, w: 700, l: 'NOW', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Every customer and their number of orders”',
      p: ['Marketing wants every customer with their order count, so they can email customers with zero orders. With an INNER JOIN, Alan and Katherine vanish (they have no orders), so the zero-order customers, the very people marketing wants, are missing from the list.', 'We need a join that **keeps** customers even when nothing matches.'],
      c: ['key', 'Outer joins keep unmatched rows from one (or both) sides and fill the other side with NULL.'],
      show: ['cust', 'ord', 'note'], o: { cust: { bad: [2, 3] }, note: { t: 'INNER JOIN result: Ada, Ada, Grace → Alan and Katherine missing' } }, m: ['2 of 4', '3 of 4', '0', '3'] },
    { tag: 'CONCEPT', n: 'LEFT JOIN', h: 'LEFT JOIN: keep every left row',
      p: ['`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id` works like an inner join, plus one rule: **every row of the left table appears at least once**. If a left row has matches, you get one row per match, exactly as before. If it has **no** match, you get one row where all the right table’s columns are **NULL**.', '“Left” simply means the table written before `LEFT JOIN`. Order of tables matters for outer joins, unlike inner joins.'],
      c: ['key', 'LEFT JOIN = INNER JOIN rows + unmatched left rows padded with NULLs.'],
      add: ['on', 'res'], o: { cust: { bad: [] }, note: { t: 'FROM customers c LEFT JOIN orders o ON o.customer_id = c.id' } } },
    { tag: 'SOLUTION', n: 'Matches', h: 'Ada and Grace: same as before',
      p: ['Ada matches orders 101 and 102 → two rows. Grace matches 103 → one row. So far the LEFT JOIN result is identical to the INNER JOIN: (1 Ada, 101), (1 Ada, 102), (2 Grace, 103).', 'Matched rows are never affected by the “left” part; it only changes what happens to rows with no partner.'],
      c: ['tip', 'For rows that match, every join type behaves the same.'],
      o: { cust: { hl: [0, 1] }, ord: { hl: [0, 1, 2] }, on: { s: 'good' }, res: { c: ['Ada · 101', 'Ada · 102', 'Grace · 103'], hl: [0, 1, 2] }, note: { t: 'Ada → 101, 102 · Grace → 103' } }, f: [['cust', 'on', 'acc2', 'Ada, Grace'], ['ord', 'on', 'acc2', ''], ['on', 'res', 'good', '3 matches']], m: ['2', '3', '0', '+3'] },
    { tag: 'SOLUTION', n: 'NULL padding', h: 'Alan and Katherine: kept, padded with NULL',
      p: ['Alan has no matching order. Instead of disappearing, he produces one row: `(3, Alan, NULL, NULL)`: every column from `orders` is NULL. Same for Katherine. Order 104 (customer 9) still does not appear, because it is on the **right** side and has no matching left row; LEFT JOIN only protects left rows.', 'Now the counts: `COUNT(o.id)` counts non-NULL order ids, so Ada 2, Grace 1, Alan 0, Katherine 0. Using `COUNT(*)` would give Alan **1**, because his padded row exists. This is a very common mistake.'],
      c: ['warn', 'With LEFT JOIN, count the right table’s key: COUNT(o.id), not COUNT(*).'],
      o: { cust: { hl: [2, 3] }, ord: { hl: [], bad: [3] }, on: { sub: 'no match → pad NULL' }, res: { c: ['Ada · 101', 'Ada · 102', 'Grace · 103', 'Alan · NULL', 'Katherine · NULL'], hl: [3, 4] }, note: { t: 'Alan → (3, Alan, NULL, NULL) · COUNT(o.id) = 0, COUNT(*) = 1 ✗' } }, f: [['cust', 'on', 'acc2', 'Alan, Katherine'], ['on', 'res', 'good', 'NULL-padded']], d: ['+ Every customer present', '+ Zero counts possible'], m: ['+4', '3', '+2', '+5'] },
    { tag: 'PROBLEM', n: 'WHERE kills it', h: 'The WHERE clause that turns LEFT into INNER',
      p: ['Marketing now wants “every customer with their **shipped** orders”. A natural attempt: `... LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = ‘shipped’`. Alan and Katherine vanish again. Why? The padded rows have `o.status = NULL`, and `NULL = ‘shipped’` is UNKNOWN, so WHERE throws them away. Ada’s paid order 102 also disappears, which is intended.', 'A WHERE condition on the right table of a LEFT JOIN silently converts it into an inner join.'],
      c: ['warn', 'Filtering the outer-joined table in WHERE removes the NULL-padded rows. The LEFT JOIN becomes an INNER JOIN.'],
      o: { res: { c: ['Ada · 101'], hl: [] }, cust: { bad: [2, 3], hl: [] }, note: { t: 'WHERE o.status = ‘shipped’ → NULL = ‘shipped’ → UNKNOWN → Alan, Katherine dropped' } }, m: ['!1', '1', '!0', '!1'] },
    { tag: 'SOLUTION', n: 'ON vs WHERE', h: 'Put right-table filters in ON',
      p: ['Move the condition into the join: `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = ‘shipped’`. Now the condition decides which orders **match**; customers without a shipped order still get a NULL-padded row. Result: Ada · 101, Grace · 103, Alan · NULL, Katherine · NULL.', 'Rule of thumb: conditions about **which rows of the right table qualify** go in ON; conditions about **which final rows you want** go in WHERE. For INNER JOIN both placements give the same result; for outer joins they do not.'],
      c: ['key', 'Outer joins: filter the optional table in ON, filter the preserved table in WHERE.'],
      o: { res: { c: ['Ada · 101', 'Grace · 103', 'Alan · NULL', 'Katherine · NULL'], hl: [0, 1, 2, 3] }, cust: { bad: [], hl: [0, 1, 2, 3] }, ord: { hl: [0, 2], bad: [1, 3] }, note: { t: 'LEFT JOIN orders o ON o.customer_id = c.id AND o.status = ‘shipped’' } }, f: [['cust', 'on', 'acc2', ''], ['ord', 'on', 'acc2', 'shipped only'], ['on', 'res', 'good', '4 rows']], m: ['4', '2', '2', '4'] },
    { tag: 'CONCEPT', n: 'RIGHT JOIN', h: 'RIGHT JOIN is LEFT JOIN mirrored',
      p: ['`FROM customers c RIGHT JOIN orders o ON ...` keeps every **order**: 101, 102, 103 with their customers, and 104 with NULL customer columns. It is exactly `FROM orders o LEFT JOIN customers c ON ...`. Most teams write only LEFT JOINs (put the table you want to keep first), which makes queries easier to read.', 'Order 104 now appears, which is useful for data quality checks: “orders whose customer does not exist”.'],
      c: ['tip', 'Prefer LEFT JOIN with the preserved table first; RIGHT JOIN is the same thing backwards.'],
      o: { ord: { hl: [0, 1, 2, 3], bad: [] }, cust: { hl: [0, 1], bad: [2, 3] }, res: { c: ['101 · Ada', '102 · Ada', '103 · Grace', '104 · NULL'], hl: [3] }, note: { t: 'RIGHT JOIN keeps all orders: 104 → customer NULL (orphan detected)' } }, m: ['2', '+4', '1', '4'] },
    { tag: 'SOLUTION', n: 'FULL in MySQL', h: 'FULL OUTER JOIN, emulated in MySQL',
      p: ['A **FULL OUTER JOIN** keeps unmatched rows from both sides: Ada·101, Ada·102, Grace·103, Alan·NULL, Katherine·NULL, NULL·104. PostgreSQL, SQL Server and Oracle (and SQLite 3.39+) support `FULL JOIN`; **MySQL does not**.', 'Emulate it: the LEFT JOIN (all matches + unmatched customers) `UNION ALL` the RIGHT JOIN rows where the customer is NULL (only the unmatched orders). Using `UNION ALL` plus the `IS NULL` filter avoids duplicating the matched rows and is faster than plain `UNION`.'],
      c: ['warn', 'MySQL has no FULL OUTER JOIN. Use LEFT JOIN UNION ALL (RIGHT JOIN … WHERE left.key IS NULL).'],
      o: { cust: { hl: [0, 1, 2, 3], bad: [] }, ord: { hl: [0, 1, 2, 3], bad: [] }, res: { c: ['Ada · 101', 'Ada · 102', 'Grace · 103', 'Alan · NULL', 'Katherine · NULL', 'NULL · 104'], hl: [3, 4, 5] }, note: { t: 'LEFT JOIN … UNION ALL RIGHT JOIN … WHERE c.id IS NULL → 6 rows' } }, f: [['cust', 'on', 'acc2', 'all'], ['ord', 'on', 'acc2', 'all'], ['on', 'res', 'good', '6 rows']], m: ['4', '4', '3', '6'] },
    { tag: 'PROBLEM', n: 'Join chains', h: 'Chains of joins: one INNER JOIN can undo a LEFT JOIN',
      p: ['Joins are applied left to right, and each one takes the result so far as its left input. Consider `FROM customers c LEFT JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id`. The LEFT JOIN keeps Alan and Katherine with NULL order columns. Then the INNER JOIN needs `oi.order_id = o.id`, and for their padded rows o.id is NULL, so the condition is UNKNOWN and those rows are dropped. The query silently behaves like an inner join again.',
        'Rule of thumb: once a table is on the optional (NULL-padded) side of an outer join, every later join that depends on it must also be a LEFT JOIN: `… LEFT JOIN orders o ON … LEFT JOIN order_items oi ON oi.order_id = o.id`. Alternatively, join the children first and outer-join the combined result: `customers c LEFT JOIN (orders o JOIN order_items oi ON oi.order_id = o.id) ON o.customer_id = c.id`, which says “customers, plus their orders that have lines”.',
        'Outer joins are also **not freely reorderable**. Inner joins are associative and commutative, so the optimizer may join them in any order; with outer joins, changing the order can change the result, so the optimizer is restricted. One more reason to write them deliberately and to read each one as “keep every row of the side I already have”.'],
      c: ['warn', 'After a LEFT JOIN, later joins on the optional table must also be LEFT JOINs, or the NULL rows are dropped.'],
      o: { note: { t: 'customers LEFT JOIN orders JOIN order_items → Alan disappears · use LEFT JOIN order_items' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: outer joins',
      table: [['Join', 'Keeps', 'Our result'], ['INNER', 'Matches only', '3 rows'], ['LEFT', 'All left + matches', '5 rows (Alan, Katherine NULL-padded)'], ['RIGHT', 'All right + matches', '4 rows (104 with NULL customer)'], ['FULL (emulated)', 'Everything', '6 rows'], ['Count children', 'COUNT(right.key), not COUNT(*)', 'Alan → 0'], ['Filter optional side', 'In ON, not WHERE', 'keeps padded rows']],
      c: ['tip', 'Try every join type in Playground → Join visualizer and step through the padding.'],
      o: { note: { t: 'LEFT JOIN = keep the left table no matter what.' } }, m: ['4', '4', '3', '6'] },
  ],
  code: { title: 'SQL', src: `-- Every customer with order count (zero included)
SELECT c.id, c.name, COUNT(o.id) AS orders        -- COUNT(*) would give Alan 1
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
-- 1 Ada 2 | 2 Grace 1 | 3 Alan 0 | 4 Katherine 0

-- Bug: WHERE on the optional table turns LEFT into INNER
SELECT c.name, o.id FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'shipped';                       -- Alan and Katherine vanish

-- Fix: filter the optional table in ON
SELECT c.name, o.id FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'shipped';

-- RIGHT JOIN = LEFT JOIN with tables swapped
SELECT o.id, c.name FROM customers c RIGHT JOIN orders o ON o.customer_id = c.id;
SELECT o.id, c.name FROM orders o LEFT JOIN customers c ON c.id = o.customer_id;

-- FULL OUTER JOIN in MySQL (not supported natively)
SELECT c.id AS customer_id, c.name, o.id AS order_id
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
UNION ALL
SELECT c.id, c.name, o.id
FROM customers c RIGHT JOIN orders o ON o.customer_id = c.id
WHERE c.id IS NULL;

-- Data quality: orders pointing at missing customers
SELECT o.* FROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE c.id IS NULL;` },
  quiz: [
    ['In `customers LEFT JOIN orders`, what does Alan (no orders) produce?', ['Nothing', 'One row with NULLs for the order columns', 'An error'], 1, 'Left rows are always kept.'],
    ['Why does `WHERE o.status = ‘shipped’` after a LEFT JOIN drop customers without orders?', ['MySQL bug', 'Their padded o.status is NULL, the comparison is UNKNOWN, WHERE removes them', 'LEFT JOIN ignores WHERE'], 1, 'Put that condition in ON instead.'],
    ['How do you do a FULL OUTER JOIN in MySQL?', ['FULL JOIN', 'LEFT JOIN UNION ALL RIGHT JOIN … WHERE left key IS NULL', 'It is impossible'], 1, 'MySQL lacks FULL JOIN; emulate it.'],
  ],
},

'self-cross-joins': {
  min: 15,
  learn: ['Join a table to itself with different aliases', 'List employees with their managers (and those without one)', 'Compare rows within the same table', 'Understand CROSS JOIN and Cartesian products', 'Use CROSS JOIN deliberately for combinations and calendars', 'Spot accidental Cartesian products'],
  met: ['Tables involved', 'Result rows', 'Accidental products', 'Hierarchy levels'],
  nodes: {
    emp: { k: 'chips', x: 190, y: 110, w: 330, l: 'employees e (id name → manager_id)', c: ['1 Maya → NULL', '2 Omar → 1', '3 Lena → 1', '4 Ravi → 2', '5 Mei → 2'] },
    mgr: { k: 'chips', x: 190, y: 310, w: 330, l: 'employees m (same table, 2nd alias)', c: ['1 Maya', '2 Omar', '3 Lena', '4 Ravi', '5 Mei'] },
    on: { x: 590, y: 210, l: 'ON m.id = e.manager_id', i: 'filter', sub: 'self join', w: 240 },
    res: { k: 'chips', x: 900, y: 210, w: 220, l: 'RESULT', c: [] },
    note: { k: 'text', x: 540, y: 440, w: 700, l: 'NOW', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'One table', h: 'Employees and managers in one table',
      p: ['The `employees` table stores every person once, with `manager_id` pointing at another row of the **same** table: Maya is the CEO (no manager), Omar and Lena report to Maya, Ravi and Mei report to Omar. HR wants “employee name, manager name”.', 'The manager’s name is in the same table, in a different row. To get it, we join the table to itself.'],
      c: ['key', 'A self join treats one table as two: one alias per role.'],
      show: ['emp', 'note'], o: { note: { t: 'manager_id → employees.id (same table)' } }, m: ['1', '?', '0', '3'] },
    { tag: 'THEORY', n: 'Renaming', h: 'Theory: a self join needs the rename operator',
      p: ['Relational algebra has a **rename** operator ρ that gives a relation a new name. A self join is simply a join of a table with a renamed copy of itself: ρ_e(employees) ⋈_{e.manager_id = m.id} ρ_m(employees). In SQL, table aliases are that rename: `FROM employees e JOIN employees m ON m.id = e.manager_id`. Nothing is copied; the same rows are read twice, under two names playing two roles.',
        'Self joins arise whenever a table contains a relationship to itself: employees and their managers, categories and their parent categories, products and “frequently bought with” products, flights and connecting flights. The foreign key points back into the same table (`manager_id REFERENCES employees(id)`), which is called a **recursive** or **self-referencing** relationship.',
        'Aliases are mandatory here, because without them `employees.name` would be ambiguous. Choose aliases that describe the **role**, not just the table: `e` for employee and `m` for manager, or `child` and `parent`. Reading `m.name AS manager` six months later is much easier than `e2.name`.'],
      c: ['key', 'A self join is a join with a renamed copy: the aliases are the roles (employee, manager).'],
      o: { note: { t: 'ρ_e(employees) ⋈ e.manager_id = m.id ρ_m(employees) → FROM employees e JOIN employees m' } } },
    { tag: 'SOLUTION', n: 'Two aliases', h: 'Two aliases, two roles',
      p: ['`FROM employees AS e JOIN employees AS m ON m.id = e.manager_id`. Think of `e` as the employee copy and `m` as the manager copy. For Omar (manager_id 1), the matching `m` row is id 1, Maya. For Ravi (manager_id 2), it is Omar. The aliases are mandatory: without them, `employees.id` would be ambiguous.', 'Nothing is copied: both aliases read the same rows. The join is ordinary; only the roles are new.'],
      c: ['tip', 'Name aliases after the role (e, m / child, parent), not t1, t2.'],
      add: ['mgr', 'on', 'res'], o: { emp: { hl: [1, 2, 3, 4] }, mgr: { hl: [0, 1] }, on: { s: 'good' }, res: { c: ['Omar → Maya', 'Lena → Maya', 'Ravi → Omar', 'Mei → Omar'], hl: [0, 1, 2, 3] }, note: { t: 'SELECT e.name, m.name AS manager FROM employees e JOIN employees m ON m.id = e.manager_id' } }, f: [['emp', 'on', 'acc2', 'employee'], ['mgr', 'on', 'acc2', 'manager'], ['on', 'res', 'good', '4 rows']], m: ['1 (×2 aliases)', '4', '0', '3'] },
    { tag: 'PROBLEM', n: 'Missing CEO', h: 'Where did Maya go?',
      p: ['The result has 4 rows, but there are 5 employees: Maya is missing. Her `manager_id` is NULL, and `m.id = NULL` is never true, so the inner join drops her, exactly as in the previous lessons.', 'The fix is the same too: a LEFT JOIN from employees to managers keeps every employee, with `manager` NULL for Maya. `COALESCE(m.name, ‘(none)’)` makes it readable.'],
      c: ['key', 'Self joins follow the same inner/outer rules. Top-level rows need a LEFT JOIN.'],
      o: { emp: { hl: [0], bad: [] }, res: { c: ['Maya → (none)', 'Omar → Maya', 'Lena → Maya', 'Ravi → Omar', 'Mei → Omar'], hl: [0] }, note: { t: 'FROM employees e LEFT JOIN employees m ON m.id = e.manager_id → Maya kept' } }, m: ['1 (×2 aliases)', '+5', '0', '3'] },
    { tag: 'CASE', n: 'Comparing rows', h: 'Case: comparing rows of the same table',
      p: ['Self joins also compare rows: “employees who earn more than their manager” is `... JOIN employees m ON m.id = e.manager_id WHERE e.salary > m.salary`. “Pairs of customers in the same city” is `FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id`; the `a.id < b.id` prevents pairing a row with itself and listing each pair twice (Ada–Alan and Alan–Ada).', 'For deeper hierarchies (manager of the manager of …), repeated self joins get unwieldy; recursive CTEs (module 05) handle any depth.'],
      c: ['tip', 'Use a.id < b.id to get each unordered pair once.'],
      o: { note: { t: 'customers a JOIN customers b ON a.city = b.city AND a.id < b.id → (Ada, Alan) once' } } },
    { tag: 'SOLUTION', n: 'Unique pairs', h: 'Finding pairs without duplicates: a.id < b.id',
      p: ['“Which employees in the same department earn the same salary?” A self join on dept and salary finds them, but naively it returns each pair twice (Ines–Kofi and Kofi–Ines) and pairs every employee with themself. The fix is an **ordering condition**: `FROM employees a JOIN employees b ON a.dept = b.dept AND a.salary = b.salary AND a.id < b.id`.',
        '`a.id < b.id` removes the self-pair (an id is never less than itself) and keeps exactly one orientation of each pair. With n matching employees in a group you get n·(n−1)/2 pairs: 2 employees give 1 pair, 3 give 3, 10 give 45. This is a **triangular join**, and it grows quadratically, so keep groups small or filter first.',
        'The same pattern detects **duplicate records** before adding a UNIQUE constraint: `SELECT a.id, b.id, a.email FROM customers a JOIN customers b ON a.email = b.email AND a.id < b.id;` lists every duplicate pair so you can merge them. On our data it returns Ines (7) and Kofi (8) in Sales at 98,000, and Tom (6) and Sara (9) in Engineering at 120,000.'],
      c: ['tip', 'Use a.id < b.id in self joins to drop self-pairs and mirror duplicates.'],
      o: { note: { t: 'ON a.dept = b.dept AND a.salary = b.salary AND a.id < b.id → (Ines, Kofi), (Tom, Sara)' } } },
    { tag: 'CONCEPT', n: 'CROSS JOIN', h: 'CROSS JOIN: every combination',
      p: ['`CROSS JOIN` has no condition: it returns **every pair**, the Cartesian product. 5 employees × 5 employees = 25 rows; 4 customers × 4 orders = 16. It is the “all pairs” step from the join mental model, without the filter.', 'Useful on purpose: all combinations of sizes and colours for a product catalogue (`sizes CROSS JOIN colours`), every store × every day to build a report grid that shows zero-sales days, or pairing each row with a single-row parameter table.'],
      c: ['key', 'CROSS JOIN = all pairs, rows(A) × rows(B). Use it deliberately.'],
      o: { res: { c: ['5 × 5 = 25 pairs'], hl: [0] }, emp: { hl: [0, 1, 2, 3, 4] }, mgr: { hl: [0, 1, 2, 3, 4] }, on: { s: 'hot', l: 'CROSS JOIN (no ON)', sub: 'every pair' }, note: { t: 'SELECT s.size, c.colour FROM sizes s CROSS JOIN colours c  -- 3 × 4 = 12 variants' } }, m: ['2', '25', '0', '3'] },
    { tag: 'PROBLEM', n: 'Accidental product', h: 'The accidental Cartesian product',
      p: ['A report query uses old comma syntax: `FROM orders o, order_items i, products p WHERE i.order_id = o.id`. The condition linking `products` was forgotten. With 1 million order items and 5,000 products, MySQL starts producing 5 **billion** rows; the query runs for an hour, fills the temp disk, and the dashboard times out.', 'Explicit `JOIN ... ON` makes each join’s condition visible where the table is introduced, so a missing one is obvious in review.'],
      c: ['warn', 'Comma joins with a forgotten condition silently become CROSS JOINs. Use explicit JOIN … ON.'],
      o: { on: { s: 'bad', l: 'missing join condition', sub: '1M × 5,000 rows' }, res: { c: ['5,000,000,000 rows'], bad: [0], hl: [] }, note: { t: 'FROM orders o, order_items i, products p WHERE i.order_id = o.id   ← products never joined' } }, m: ['3', '!5 billion', '!1', '3'] },
    { tag: 'SOLUTION', n: 'Useful cross joins', h: 'Deliberate cross joins: filling the gaps in reports',
      p: ['A CROSS JOIN is a bug when you forgot an ON, but a tool when you need **every combination**. Classic case: a monthly sales report per category must show 0 for months with no sales, but GROUP BY only creates rows for combinations that exist in the data. Build the full grid first: `SELECT m.month, c.category FROM months m CROSS JOIN (SELECT DISTINCT category FROM products) c`.',
        'Then LEFT JOIN the actual sales onto the grid and COALESCE the missing totals: `… LEFT JOIN sales s ON s.month = m.month AND s.category = c.category` with `COALESCE(SUM(s.amount), 0)`. Every month × category cell now appears, and charts stop skipping months. The months can come from a calendar table or from a recursive CTE that generates a date series (module 05).',
        'Other legitimate uses: generating test data (10 first names × 10 last names = 100 people), combining every size with every colour for product variants, and attaching a single-row settings table to every row (`CROSS JOIN (SELECT 0.2 AS vat_rate) cfg`). The result size is always rows(A) × rows(B), so check both sides are small before you run it.'],
      c: ['tip', 'Grid = CROSS JOIN of dimensions; then LEFT JOIN facts onto it to get zeros instead of missing rows.'],
      o: { note: { t: 'months CROSS JOIN categories → LEFT JOIN sales → COALESCE(SUM(amount), 0)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: self and cross joins',
      table: [['Pattern', 'SQL'], ['Employee + manager', 'employees e LEFT JOIN employees m ON m.id = e.manager_id'], ['Compare rows', 'Self join + WHERE e.salary > m.salary'], ['Unordered pairs', 'a JOIN b ON … AND a.id < b.id'], ['All combinations', 'CROSS JOIN (rows A × rows B)'], ['Report grids', 'stores CROSS JOIN calendar, then LEFT JOIN facts'], ['Avoid', 'Comma joins with missing conditions']],
      c: ['tip', 'Next: why joins can multiply your totals.'],
      o: { on: { s: 'good', l: 'ON m.id = e.manager_id', sub: 'self join' }, res: { c: ['Maya → (none)', 'Omar → Maya', 'Lena → Maya', 'Ravi → Omar', 'Mei → Omar'], bad: [], hl: [] }, note: { t: 'Same table, two roles.' } }, m: ['1 (×2 aliases)', '5', '0', '3'] },
  ],
  code: { title: 'SQL', src: `-- Employees with managers (CEO kept)
SELECT e.name AS employee, COALESCE(m.name, '(none)') AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.id = e.manager_id
ORDER BY e.id;

-- Employees who earn more than their manager
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;

-- Each pair of customers in the same city, once
SELECT a.name, b.name, a.city
FROM customers a
JOIN customers b ON a.city = b.city AND a.id < b.id;

-- Deliberate CROSS JOIN: product variants
CREATE TABLE sizes (size VARCHAR(5));
CREATE TABLE colours (colour VARCHAR(10));
INSERT INTO sizes VALUES ('S'), ('M'), ('L');
INSERT INTO colours VALUES ('black'), ('white'), ('red'), ('blue');
SELECT s.size, c.colour FROM sizes s CROSS JOIN colours c;      -- 12 rows

-- Report grid: every day × every category, zero-sales days included
WITH RECURSIVE days AS (
  SELECT DATE '2025-06-01' AS d UNION ALL SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2025-06-30'
)
SELECT days.d, cat.category, COALESCE(SUM(oi.qty * oi.unit_price), 0) AS revenue
FROM days
CROSS JOIN (SELECT DISTINCT category FROM products) AS cat
LEFT JOIN orders o       ON DATE(o.ordered_at) = days.d
LEFT JOIN order_items oi ON oi.order_id = o.id
LEFT JOIN products p     ON p.id = oi.product_id AND p.category = cat.category
GROUP BY days.d, cat.category;` },
  quiz: [
    ['Why does an inner self join of employees to managers omit the CEO?', ['The CEO has no id', 'The CEO’s manager_id is NULL, so ON is never TRUE', 'Self joins skip the first row'], 1, 'Use LEFT JOIN to keep top-level rows.'],
    ['How many rows does `A CROSS JOIN B` return with 20 and 30 rows?', ['50', '600', '30'], 1, 'Every pair: 20 × 30.'],
    ['Why add `a.id < b.id` when pairing rows of one table?', ['Performance only', 'To avoid self-pairs and duplicate reversed pairs', 'MySQL requires it'], 1, 'Each unordered pair appears once.'],
  ],
},

'join-fanout': {
  min: 16,
  learn: ['Recognise join fan-out (row multiplication)', 'See why SUM and COUNT inflate after joining two child tables', 'Aggregate before joining (pre-aggregation in derived tables/CTEs)', 'Use COUNT(DISTINCT) correctly and know its limits', 'Check join cardinality before trusting totals', 'Avoid “fixing” duplicates with DISTINCT'],
  met: ['Rows after join', 'Reported revenue', 'Real revenue', 'Error'],
  nodes: {
    ord: { k: 'chips', x: 180, y: 90, w: 260, l: 'order 101', c: ['101 · Ada'] },
    items: { k: 'chips', x: 180, y: 220, w: 300, l: 'order_items (3 lines)', c: ['desk 479.00', 'lamps 79.80', 'cable 12.50'] },
    pays: { k: 'chips', x: 180, y: 360, w: 300, l: 'payments (2 parts)', c: ['card 400.00', 'voucher 171.30'] },
    join: { x: 560, y: 220, l: 'JOIN both children', i: 'graph', sub: '3 × 2 = 6 rows', w: 220 },
    res: { k: 'chips', x: 890, y: 220, w: 260, l: 'ROWS AFTER JOIN', c: [] },
    note: { k: 'text', x: 520, y: 450, w: 700, l: 'TOTALS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The report', h: 'Revenue and payments per order',
      p: ['Finance wants, per order, the goods total (from `order_items`) and the amount paid (from `payments`). Order 101 has 3 item lines worth 479.00 (desk), 79.80 (two lamps) and 12.50 (cable): goods total 571.30. It was paid in 2 parts, card 400.00 and voucher 171.30: paid total 571.30.', 'A natural query joins `orders` to both child tables and sums. The numbers come out wrong, and no error appears.'],
      c: ['key', 'Joining two independent child tables of the same parent multiplies rows.'],
      show: ['ord', 'items', 'pays', 'note'], o: { note: { t: 'items total 571.30 · payments total 571.30 (2 payments)' } }, m: ['?', '?', '571.30', '?'] },
    { tag: 'PROBLEM', n: 'Multiplication', h: '3 lines × 2 payments = 6 rows',
      p: ['`FROM orders o JOIN order_items i ON i.order_id = o.id JOIN payments p ON p.order_id = o.id`: for order 101, each of the 3 item rows pairs with each of the 2 payment rows, because both only have to match the same order id. The join produces **6 rows**: desk+card, desk+voucher, lamp+card, lamp+voucher, cable+card, cable+voucher.', 'This is **fan-out**: rows multiply along each one-to-many relationship you join through, and two sibling one-to-many joins multiply each other.'],
      c: ['warn', 'Parent → children A and parent → children B joined together = |A| × |B| rows per parent.'],
      add: ['join', 'res'], o: { join: { s: 'bad' }, res: { c: ['desk · card', 'desk · voucher', 'lamp · card', 'lamp · voucher', 'cable · card', 'cable · voucher'], bad: [1, 3, 5] }, note: { t: 'each item row appears twice, each payment row three times' } }, f: [['items', 'join', 'acc2', '3'], ['pays', 'join', 'acc2', '2'], ['join', 'res', 'bad', '6 rows']], m: ['!6', '?', '571.30', '?'] },
    { tag: 'PROBLEM', n: 'Wrong sums', h: 'The totals double and triple',
      p: ['`SUM(i.qty * i.unit_price)` over those 6 rows counts each item twice: **1,142.60** instead of 571.30. `SUM(p.amount)` counts each payment three times: **1,713.90**. The report says the customer overpaid by 571.30, and finance spends a day reconciling a difference that does not exist.', 'The query looks fine, runs fast, and returns confident wrong numbers. Fan-out is one of the most expensive SQL bugs in analytics.'],
      c: ['warn', 'SUM after fan-out over-counts. COUNT(*) does too.'],
      o: { note: { t: 'SUM(items) = 1,142.60 (×2) · SUM(payments) = 1,713.90 (×3) · real: 571.30 each' } }, m: ['6', '!1,142.60', '571.30', '!×2 / ×3'] },
    { tag: 'THEORY', n: 'Cardinality', h: 'Theory: predicting how many rows a join returns',
      p: ['Relationships have a **cardinality**: one-to-one (a user and their profile), one-to-many (a customer and their orders), many-to-many (orders and products, through order_items). The size of a join follows from it. For an equi-join on key k, the number of output rows is the sum over every value of k of count_left(k) × count_right(k).',
        'Joining a parent to its children (1:N) gives exactly one row per child: the parent is repeated, but the child rows are not. Fan-out appears when you join **two different child tables** of the same parent: for order 101 with 3 lines and 2 payments, the join produces 3 × 2 = 6 rows, so each line appears twice and each payment three times. Any SUM over those rows is multiplied.',
        'Before writing a join, say the expected row count out loud: “one row per order line” or “one row per payment”. If the two child tables do not have a relationship to each other, joining them directly is almost always wrong. Data-warehouse modellers call this the **fan trap**; its sibling, the **chasm trap**, is when two child tables are joined through a parent and rows go missing because one side has no children. Both have the same cure: aggregate each child to the parent’s grain first.'],
      c: ['key', 'Output rows for key k = rows_left(k) × rows_right(k). Two child tables of one parent multiply.'],
      table: [['Join', 'Rows for order 101'], ['orders ⋈ order_items', '3 (one per line)'], ['orders ⋈ payments', '2 (one per payment)'], ['orders ⋈ items ⋈ payments', '3 × 2 = 6']],
      o: { note: { t: 'rows(k) = left(k) × right(k) → order 101: 3 lines × 2 payments = 6 rows' } } },
    { tag: 'SOLUTION', n: 'Pre-aggregate', h: 'Aggregate each child first, then join',
      p: ['Reduce each child table to **one row per order** before joining: `WITH item_totals AS (SELECT order_id, SUM(qty * unit_price) AS goods FROM order_items GROUP BY order_id), pay_totals AS (SELECT order_id, SUM(amount) AS paid FROM payments GROUP BY order_id) SELECT o.id, it.goods, pt.paid FROM orders o LEFT JOIN item_totals it ON it.order_id = o.id LEFT JOIN pay_totals pt ON pt.order_id = o.id;`', 'Each CTE has at most one row per order, so joining them is one-to-one: no multiplication. LEFT JOINs keep orders that have no payments yet (with NULL paid).'],
      c: ['key', 'Aggregate to the parent’s grain first, then join: one-to-one joins cannot fan out.'],
      o: { join: { s: 'good', l: 'JOIN pre-aggregated', sub: '1 × 1 × 1 = 1 row' }, res: { c: ['101 · goods 571.30 · paid 571.30'], bad: [], hl: [0] }, items: { hl: [0, 1, 2] }, pays: { hl: [0, 1] }, note: { t: 'item_totals (1 row/order) ⋈ pay_totals (1 row/order) → 1 row, correct sums' } }, f: [['items', 'join', 'good', 'SUM → 1 row'], ['pays', 'join', 'good', 'SUM → 1 row'], ['join', 'res', 'good', '1 row']], d: ['+ Correct totals', '+ Fewer rows to process'], m: ['+1', '+571.30', '571.30', '+0'] },
    { tag: 'CONCEPT', n: 'Grain', h: 'Think in grain: one row per what?',
      p: ['Every table and every intermediate result has a **grain**: “one row per order”, “one row per order line”, “one row per payment”. A join between results of different grains changes the grain of the output to the finer one, or to a product of both if they are siblings.', 'Before writing a SUM, ask: “what is one row of the thing I am summing?” If it is not the grain of the measure, aggregate first. Writing the grain in a comment above each CTE prevents most fan-out bugs.'],
      c: ['tip', 'Comment each CTE with its grain: -- one row per order.'],
      o: { note: { t: 'orders: 1/order · order_items: 1/line · payments: 1/payment · join siblings → 1/(line × payment)' } } },
    { tag: 'TRADE-OFF', n: 'DISTINCT traps', h: 'Why DISTINCT is not the fix',
      p: ['Tempting patches: `SELECT DISTINCT ...` (removes identical rows, but distinct rows with equal amounts are real data, and it does nothing for sums) or `SUM(DISTINCT amount)` (wrong when two payments happen to have the same amount: 2 × 50.00 becomes 50.00). `COUNT(DISTINCT i.id)` does correctly count item lines after fan-out, because it counts unique keys, but there is no safe `SUM` equivalent.', 'Patching symptoms hides the grain problem until the next report reuses the query. Fix the shape of the query instead.'],
      c: ['warn', 'SUM(DISTINCT x) is almost never what you want: equal values are collapsed.'],
      o: { note: { t: 'SUM(DISTINCT amount): 50 + 50 → 50 ✗ · COUNT(DISTINCT i.id) ✓ counts lines correctly' } } },
    { tag: 'SOLUTION', n: 'Check cardinality', h: 'Check cardinality before trusting a total',
      p: ['Quick checks: compare `COUNT(*)` of the joined result with the row count of the table whose grain you expect (if joined orders > orders, something fanned out); check uniqueness of join keys (`SELECT order_id, COUNT(*) FROM payments GROUP BY order_id HAVING COUNT(*) > 1`); and reconcile one known order by hand.', 'In dbt and similar tools, uniqueness tests on keys of every model catch fan-out automatically.'],
      c: ['tip', 'If a join result has more rows than the table whose grain you intended, you have fan-out.'],
      o: { note: { t: 'SELECT COUNT(*) FROM (…joined…) t;  vs  SELECT COUNT(*) FROM orders;  → 6 vs 1 → fan-out' } } },
    { tag: 'CONCEPT', n: 'Window alternative', h: 'Another fix: window aggregates instead of a second join',
      p: ['Sometimes you need detail rows *and* a parent-level total, for example every order line together with the order’s total and its share of it. Joining a pre-aggregated subquery works, but MySQL 8 offers a direct alternative: a **window aggregate** that computes the total per order without collapsing the rows: `SELECT order_id, product_id, qty * unit_price AS line_total, SUM(qty * unit_price) OVER (PARTITION BY order_id) AS order_total FROM order_items;`.',
        'Because the window sum is computed over the lines of one table, nothing is multiplied: each line appears once, and order_total is correct on every line. The share is then simply `line_total / order_total`. Module 06 covers windows in depth.',
        'Choosing between the fixes: aggregate-then-join when you need one row per parent with several child totals (lines total and payments total); window aggregates when you need child rows decorated with parent totals; a correlated scalar subquery when you need a single number for a few rows and an index makes it cheap. All three avoid joining two unrelated child tables.'],
      c: ['tip', 'Need lines plus order totals? SUM(…) OVER (PARTITION BY order_id) adds the total without a second join.'],
      o: { note: { t: 'SUM(qty * unit_price) OVER (PARTITION BY order_id) → order total on every line, no fan-out' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: join fan-out',
      table: [['Concept', 'Rule'], ['Fan-out', 'Rows multiply along one-to-many joins'], ['Sibling children', '|A| × |B| rows per parent'], ['Symptom', 'Inflated SUM / COUNT, no error'], ['Fix', 'Aggregate children to parent grain, then join'], ['Grain', 'Know “one row per what” at every step'], ['DISTINCT', 'Not a fix; SUM(DISTINCT) collapses equal values'], ['Check', 'Compare row counts, test key uniqueness']],
      c: ['tip', 'See it live: Playground → “Fan-out bug” example.'],
      o: { note: { t: 'Aggregate first, join second.' } }, m: ['1', '571.30', '571.30', '0'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE payments (id INT PRIMARY KEY, order_id INT NOT NULL, method VARCHAR(20), amount DECIMAL(10,2));
INSERT INTO payments VALUES (1, 101, 'card', 400.00), (2, 101, 'voucher', 171.30);

-- ✗ Fan-out: items × payments
SELECT o.id,
       SUM(i.qty * i.unit_price) AS goods,    -- doubled
       SUM(p.amount)             AS paid,     -- tripled
       COUNT(*)                  AS joined_rows
FROM orders o
JOIN order_items i ON i.order_id = o.id
JOIN payments    p ON p.order_id = o.id
WHERE o.id = 101
GROUP BY o.id;

-- ✓ Aggregate each child to one row per order, then join
WITH item_totals AS (          -- grain: one row per order
  SELECT order_id, SUM(qty * unit_price) AS goods, COUNT(*) AS lines
  FROM order_items GROUP BY order_id
),
pay_totals AS (                -- grain: one row per order
  SELECT order_id, SUM(amount) AS paid
  FROM payments GROUP BY order_id
)
SELECT o.id, it.goods, it.lines, COALESCE(pt.paid, 0) AS paid,
       it.goods - COALESCE(pt.paid, 0) AS outstanding
FROM orders o
LEFT JOIN item_totals it ON it.order_id = o.id
LEFT JOIN pay_totals  pt ON pt.order_id = o.id
ORDER BY o.id;

-- Cardinality check: does a join key repeat?
SELECT order_id, COUNT(*) FROM payments GROUP BY order_id HAVING COUNT(*) > 1;` },
  quiz: [
    ['An order has 4 item lines and 3 payments. Joining both to the order yields how many rows for it?', ['7', '12', '4'], 1, 'Sibling one-to-many joins multiply: 4 × 3.'],
    ['Best fix for inflated SUMs after joining two child tables?', ['SELECT DISTINCT', 'Aggregate each child to one row per parent, then join', 'SUM(DISTINCT …)'], 1, 'Pre-aggregation restores a one-to-one join.'],
    ['Which is safe after fan-out?', ['SUM(amount)', 'COUNT(DISTINCT item_id)', 'SUM(DISTINCT amount)'], 1, 'Counting unique keys is unaffected by duplication.'],
  ],
},

'semi-anti-joins': {
  min: 15,
  learn: ['Ask “has at least one match?” with EXISTS (semi-join)', 'Ask “has no match?” with NOT EXISTS (anti-join)', 'Compare EXISTS, IN and JOIN + DISTINCT', 'Use LEFT JOIN … IS NULL as an anti-join', 'Avoid NOT IN with NULLs', 'Know how MySQL optimises semi-joins and anti-joins'],
  met: ['Duplicates', 'NULL safety', 'Rows examined', 'Result rows'],
  nodes: {
    cust: { k: 'chips', x: 190, y: 110, w: 300, l: 'customers', c: ['1 Ada', '2 Grace', '3 Alan', '4 Katherine'] },
    ord: { k: 'chips', x: 190, y: 300, w: 300, l: 'orders', c: ['101 → 1', '102 → 1', '103 → 2', '104 → 9'] },
    ex: { x: 560, y: 200, l: 'EXISTS (…)', i: 'check', sub: 'stop at first match', w: 200 },
    res: { k: 'chips', x: 870, y: 200, w: 220, l: 'RESULT', c: [] },
    note: { k: 'text', x: 520, y: 440, w: 700, l: 'NOW', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Yes/no questions', h: 'Questions about existence',
      p: ['Two common questions: “which customers have **ever** ordered?” and “which customers have **never** ordered?”. We do not want order details, just the customers, each once. Joining and then deduplicating works but is clumsy and can be slow.', 'SQL has dedicated patterns: the **semi-join** (keep a row if at least one match exists) and the **anti-join** (keep a row if no match exists).'],
      c: ['key', 'Semi-join: “has a match?”. Anti-join: “has no match?”. Each left row appears at most once.'],
      show: ['cust', 'ord', 'note'], o: { note: { t: 'Who ordered? Who never ordered? (each customer once)' } }, m: ['?', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'JOIN duplicates', h: 'JOIN answers the wrong question',
      p: ['`SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id` returns Ada **twice** (two orders) and Grace once. Adding DISTINCT fixes the output but makes the database build all pairs first and then remove duplicates; for a customer with 10,000 orders, that is 10,000 rows produced to answer “yes”.', 'The join answers “list all customer–order pairs”, not “does a pair exist?”.'],
      c: ['warn', 'JOIN + DISTINCT for existence checks wastes work and hides intent.'],
      add: ['res'], o: { res: { c: ['Ada', 'Ada', 'Grace'], bad: [1] }, note: { t: 'JOIN → Ada, Ada, Grace → DISTINCT needed' } }, f: [['cust', 'res', 'bad', 'duplicates']], m: ['!1', 'ok', '!all pairs', '3'] },
    { tag: 'THEORY', n: 'Algebra', h: 'Theory: semi-join ⋉ and anti-join ▷',
      p: ['Relational algebra has two operators for existence questions. The **semi-join** A ⋉ B returns the rows of A that have at least one matching row in B. The **anti-join** A ▷ B returns the rows of A that have no match in B. Two properties make them different from an ordinary join: the result contains **only A’s columns**, and every row of A appears **at most once**, no matter how many matches it has.',
        'So the result of a semi- or anti-join is always a subset of A. That is exactly the shape of questions like “customers who ordered” (Ada appears once despite two orders) and “products never shipped”. An inner join answers a different question (“pairs of customer and order”) and has to be repaired with DISTINCT to look like a semi-join, which costs a sort or hash and breaks as soon as you select an order column.',
        'SQL has no ⋉ keyword. You express a semi-join with `EXISTS (subquery)` or `IN (subquery)`, and an anti-join with `NOT EXISTS`, `LEFT JOIN … WHERE right.key IS NULL`, or (only when NULLs are impossible) `NOT IN`. The optimizer recognises these shapes and executes them with special semi-join strategies.'],
      c: ['key', 'Semi-join: rows of A with a match, each once. Anti-join: rows of A with no match. Only A’s columns.'],
      o: { note: { t: 'customers ⋉ orders → Ada, Grace · customers ▷ orders → Alan, Katherine' } } },
    { tag: 'SOLUTION', n: 'EXISTS', h: 'EXISTS: the semi-join',
      p: ['`SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` For each customer, the subquery asks: is there **any** order with this customer id? It can stop at the **first** match. Ada: order 101 matches → TRUE, stop (102 never examined). Grace: 103 → TRUE. Alan, Katherine: no match → FALSE.', 'The `SELECT 1` inside is a convention: EXISTS ignores the select list and only cares whether a row exists.'],
      c: ['key', 'EXISTS stops at the first match and returns each outer row at most once.'],
      add: ['ex'], o: { cust: { hl: [0, 1], bad: [2, 3] }, ord: { hl: [0, 2], dim: [1] }, ex: { s: 'good', sub: 'Ada: 101 ✓ stop · Grace: 103 ✓' }, res: { c: ['Ada', 'Grace'], bad: [], hl: [0, 1] }, note: { t: 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)' } }, f: [['cust', 'ex', 'acc2', 'each customer'], ['ord', 'ex', 'acc2', 'first match'], ['ex', 'res', 'good', '2 rows']], d: ['+ No duplicates', '+ Stops at first match'], m: ['+0', 'yes', '+fewer', '2'] },
    { tag: 'SOLUTION', n: 'IN', h: 'IN (subquery): a semi-join too',
      p: ['`WHERE c.id IN (SELECT customer_id FROM orders)` expresses the same thing and MySQL 8 optimises it into the same semi-join strategies (table pull-out, first-match, materialisation, loose scan). Use whichever reads better: IN for simple key lists, EXISTS for correlated conditions with several columns (`... AND o.status = ‘paid’ AND o.total > 100`).', 'For **positive** checks, IN and EXISTS are both safe with NULLs. The danger is only with NOT IN.'],
      c: ['tip', 'IN and EXISTS are equivalent for semi-joins in modern MySQL; pick the clearer one.'],
      o: { ex: { l: 'IN (SELECT …)', sub: 'semi-join strategies' }, note: { t: 'WHERE c.id IN (SELECT customer_id FROM orders)  → Ada, Grace' } } },
    { tag: 'SOLUTION', n: 'NOT EXISTS', h: 'NOT EXISTS: the anti-join',
      p: ['“Never ordered”: `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`. Ada: a match exists → excluded at the first match. Alan: no match after checking → **kept**. Result: Alan and Katherine. It is correct regardless of NULLs because EXISTS is always TRUE or FALSE.', 'Anti-joins answer many business questions: products never sold, users who signed up but never activated, invoices without payments, orphan rows for data-quality checks.'],
      c: ['key', 'NOT EXISTS is the safe, readable anti-join.'],
      o: { ex: { l: 'NOT EXISTS (…)', s: 'good', sub: 'keep when no match' }, cust: { hl: [2, 3], bad: [0, 1] }, ord: { hl: [], dim: [] }, res: { c: ['Alan', 'Katherine'], hl: [0, 1] }, note: { t: 'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)' } }, f: [['cust', 'ex', 'acc2', ''], ['ord', 'ex', 'acc2', 'any?'], ['ex', 'res', 'good', 'no match → keep']], m: ['0', '+yes', 'fewer', '2'] },
    { tag: 'SOLUTION', n: 'LEFT JOIN IS NULL', h: 'Anti-join with LEFT JOIN … IS NULL',
      p: ['The classic alternative: `FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL`. The LEFT JOIN pads unmatched customers with NULLs, and the WHERE keeps only those padded rows. Test a column that can never be NULL in a real match, ideally the right table’s primary key.', 'MySQL 8.0.17+ recognises both forms and can execute them as an antijoin. NOT EXISTS states the intent more directly; LEFT JOIN … IS NULL is handy when you also want columns from other joined tables.'],
      c: ['tip', 'In LEFT JOIN … IS NULL, test the right table’s primary key, not a nullable column.'],
      o: { note: { t: 'LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL  → Alan, Katherine' } } },
    { tag: 'PROBLEM', n: 'NOT IN', h: 'Reminder: NOT IN and NULLs',
      p: ['`WHERE c.id NOT IN (SELECT customer_id FROM orders)` returns Alan and Katherine **today**. If `orders.customer_id` is nullable and one row has NULL (a guest checkout), the query returns **nothing**, as module 02 showed: `3 NOT IN (1, 2, NULL)` is UNKNOWN.', 'Either make the column NOT NULL, add `WHERE customer_id IS NOT NULL` in the subquery, or simply use NOT EXISTS.'],
      c: ['warn', 'NOT IN + a NULL in the subquery = empty result. Prefer NOT EXISTS.'],
      o: { res: { c: [], hl: [] }, note: { t: 'one guest order with customer_id NULL → NOT IN returns 0 rows' } }, m: ['0', '!no', 'fewer', '!0'] },
    { tag: 'CONCEPT', n: 'How MySQL runs them', h: 'How MySQL executes semi- and anti-joins',
      p: ['MySQL 8 rewrites `IN (subquery)` and `EXISTS (subquery)` into an internal semi-join and then chooses a strategy. **Table pull-out**: if the subquery’s key is unique, it is turned into a plain join. **FirstMatch**: for each outer row, scan the inner table and stop at the first match (EXPLAIN shows “FirstMatch”). **LooseScan**: read the inner table through an index, taking only the first row of each key value. **Materialization**: run the subquery once into a temporary table with a unique index, then look up each outer row. **Duplicate Weedout**: run a normal join and remove duplicates with a temporary table.',
        'Since MySQL 8.0.17, `NOT EXISTS` and `NOT IN` (when provably NULL-free) are likewise turned into an internal **anti-join**, and EXPLAIN FORMAT=TREE shows “Nested loop antijoin”. With an index on the inner join column (orders.customer_id), each outer row costs one index probe.',
        'Practical result: write the form that states your intent most clearly (EXISTS / NOT EXISTS), make sure the correlated column is indexed, and let the optimizer pick the strategy. If performance is poor, look at EXPLAIN to see which strategy was chosen before rewriting by hand.'],
      c: ['tip', 'Write EXISTS / NOT EXISTS for intent; index the inner column; check EXPLAIN for the semi-join strategy.'],
      table: [['Strategy', 'Idea'], ['Table pull-out', 'inner key unique → plain join'], ['FirstMatch', 'stop at the first match per outer row'], ['LooseScan', 'first index entry per key'], ['Materialization', 'subquery once into a temp table'], ['Duplicate Weedout', 'join, then remove duplicates']],
      o: { note: { t: 'EXPLAIN FORMAT=TREE → “Nested loop semijoin” / “Nested loop antijoin”' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: semi- and anti-joins',
      table: [['Question', 'Pattern', 'NULL-safe'], ['Has a match', 'EXISTS / IN (subquery)', 'Yes'], ['Has no match', 'NOT EXISTS', 'Yes'], ['Has no match', 'LEFT JOIN … WHERE right.pk IS NULL', 'Yes'], ['Has no match', 'NOT IN (subquery)', 'No!'], ['Each left row', 'At most once', '—'], ['JOIN + DISTINCT', 'Works, wasteful', '—']],
      c: ['tip', 'Playground → Join visualizer → semi-join / anti-join to watch EXISTS stop at the first match.'],
      o: { res: { c: ['Alan', 'Katherine'], hl: [0, 1] }, note: { t: 'EXISTS for “some”, NOT EXISTS for “none”.' } }, m: ['0', 'yes', 'fewer', '2'] },
  ],
  code: { title: 'SQL', src: `-- Semi-join: customers who ordered (each once)
SELECT c.id, c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

SELECT c.id, c.name FROM customers c
WHERE c.id IN (SELECT o.customer_id FROM orders o);

-- With extra conditions, EXISTS reads naturally
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.id AND o.status = 'paid'
                AND o.ordered_at >= '2025-06-01');

-- Anti-join: customers who never ordered
SELECT c.id, c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

SELECT c.id, c.name FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- Products never sold
SELECT p.sku, p.name FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);

-- See MySQL's strategy (look for "semijoin" / "antijoin" in the plan)
EXPLAIN FORMAT=TREE
SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` },
  quiz: [
    ['Ada has 2 orders. How many times does she appear with WHERE EXISTS (…orders…)?', ['2', '1', '0'], 1, 'A semi-join returns each outer row at most once.'],
    ['Which anti-join breaks if the subquery column contains NULL?', ['NOT EXISTS', 'NOT IN', 'LEFT JOIN … IS NULL'], 1, 'NOT IN becomes UNKNOWN for every row.'],
    ['In LEFT JOIN orders o … WHERE ? IS NULL, which column should you test?', ['o.status (nullable)', 'o.id (primary key)', 'c.id'], 1, 'A primary key is never NULL in a real match.'],
  ],
},
};
