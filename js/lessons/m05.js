// Module 05 · Subqueries, Sets & CTEs (detailed, MySQL 8)
export default {
'subqueries': {
  min: 15,
  learn: ['Use scalar subqueries that return one value', 'Use IN / ANY / ALL with list subqueries', 'Use derived tables (subqueries in FROM)', 'Know the rules: aliases, one column, one row', 'Understand how MySQL 8 executes subqueries', 'Choose between subqueries, joins and CTEs'],
  met: ['Query steps', 'Rows returned', 'Errors', 'Readability'],
  nodes: {
    outer: { x: 180, y: 120, l: 'Outer query', i: 'search', sub: 'products above average', w: 230 },
    inner: { x: 560, y: 120, l: '(SELECT AVG(price) …)', i: 'filter', sub: 'scalar: 1 value', w: 250 },
    list: { x: 560, y: 260, l: '(SELECT product_id …)', i: 'layers', sub: 'list for IN', w: 240 },
    derived: { x: 180, y: 300, l: 'FROM (SELECT …) AS t', i: 'grid', sub: 'derived table', w: 240 },
    out: { k: 'chips', x: 900, y: 190, w: 220, l: 'RESULT', c: [] },
    note: { k: 'text', x: 520, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Two-step question', h: 'Questions that need another query’s answer',
      p: ['“Products priced above the average price.” You first need the average (one query), then the products above it (another). A **subquery** nests the first query inside the second: `SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);`.', 'Subqueries let one SQL statement express multi-step logic. They can return a single value, a list, or a whole table, and each kind goes in different places.'],
      c: ['key', 'A subquery is a SELECT inside another statement, in parentheses.'],
      show: ['outer', 'note'], o: { note: { t: 'WHERE price > (SELECT AVG(price) FROM products)' } }, m: ['2', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Closure', h: 'Theory: why queries can nest at all',
      p: ['Every SQL query returns a table. That **closure** property, inherited from relational algebra, is what makes subqueries possible: anywhere SQL expects a table, a value or a list, you can put a query that produces one. The shape of the result decides where it may go.',
        'There are three shapes. A **scalar** subquery returns one row and one column, a single value, and fits anywhere an expression fits. A **row** or **list** subquery returns one column of many rows (or one row of many columns) and fits in IN, ANY, ALL and row comparisons such as `(a, b) = (SELECT x, y …)`. A **table** subquery returns many rows and columns and fits in FROM (as a derived table) or after EXISTS.',
        'The database checks shapes when it runs the query. A scalar subquery that turns out to return two rows raises error 1242; one that returns no rows yields NULL. A derived table without an alias raises error 1248. Knowing the shape you expect before you write the subquery prevents most of these errors.'],
      c: ['key', 'Queries return tables, so tables, lists and single values can all come from a nested query.'],
      table: [['Shape', 'Rows × columns', 'Where it fits'], ['Scalar', '1 × 1', 'any expression'], ['List / row', 'n × 1 or 1 × m', 'IN, ANY, ALL, row compare'], ['Table', 'n × m', 'FROM … AS t, EXISTS']],
      o: { note: { t: 'scalar → WHERE price > (…) · list → WHERE id IN (…) · table → FROM (…) AS t' } } },
    { tag: 'CONCEPT', n: 'Scalar', h: 'Scalar subqueries: exactly one value',
      p: ['A **scalar subquery** returns one row and one column, usable anywhere a value is: in WHERE (`price > (SELECT AVG(price) ...)`), in SELECT (`SELECT name, price - (SELECT AVG(price) FROM products) AS diff_from_avg`). Here the average is 180.91, so the desk (499), monitor (329) and chair (249) qualify.', 'If it returns more than one row, MySQL errors: “Subquery returns more than 1 row” (1242). If it returns none, the value is NULL, which makes comparisons UNKNOWN.'],
      c: ['warn', 'A scalar subquery must return at most one row; zero rows means NULL.'],
      add: ['inner', 'out'], o: { inner: { s: 'good', sub: 'AVG = 180.91' }, out: { c: ['Standing desk 499', '27" monitor 329', 'Office chair 249'], hl: [0, 1, 2] }, note: { t: 'SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);' } }, f: [['inner', 'outer', 'good', '180.91'], ['outer', 'out', 'good', '3 rows']], m: ['1 statement', '+3', '0', '+clear'] },
    { tag: 'SOLUTION', n: 'IN / ANY / ALL', h: 'List subqueries with IN, ANY, ALL',
      p: ['A subquery returning one column of many rows works with `IN`: `WHERE id IN (SELECT product_id FROM order_items WHERE qty >= 2)` (products ever bought in quantity). `> ANY (subquery)` means greater than at least one value; `> ALL (subquery)` greater than every value (`price > ALL (SELECT price FROM products WHERE category = ‘lighting’)`).', 'Remember module 02: `NOT IN` with a subquery that can return NULL returns nothing. Prefer NOT EXISTS for negative checks.'],
      c: ['warn', 'NOT IN (subquery) breaks when the subquery yields NULL; use NOT EXISTS.'],
      add: ['list'], o: { list: { s: 'good' }, note: { t: 'WHERE id IN (SELECT product_id FROM order_items WHERE qty >= 2)' } }, f: [['list', 'outer', 'good', 'list of ids']] },
    { tag: 'SOLUTION', n: 'Derived tables', h: 'Subqueries in FROM: derived tables',
      p: ['A subquery in FROM produces a temporary result you can query like a table; it **must have an alias**: `SELECT AVG(order_total) FROM (SELECT order_id, SUM(qty * unit_price) AS order_total FROM order_items GROUP BY order_id) AS t;`. That is “average order value”: aggregate per order first, then average the totals (aggregating at the right grain, as in the fan-out lesson).', 'MySQL 8 can merge simple derived tables into the outer query or materialize them into a temporary table; EXPLAIN shows which (`<derived2>`).'],
      c: ['key', 'Derived tables (FROM (SELECT …) AS t) let you aggregate in stages.'],
      add: ['derived'], o: { derived: { s: 'good' }, out: { c: ['avg order 432.55'], hl: [0] }, note: { t: 'SELECT AVG(order_total) FROM (SELECT order_id, SUM(…) AS order_total FROM order_items GROUP BY order_id) AS t;' } }, f: [['derived', 'outer', 'good', 'per-order totals']], m: ['1 statement', '1', '0', 'clear'] },
    { tag: 'CONCEPT', n: 'ANY / ALL logic', h: 'ANY and ALL, precisely (and their empty-set surprise)',
      p: ['`x > ANY (subquery)` is TRUE if x is greater than **at least one** value; it is equivalent to `x > (SELECT MIN(…))` when there are no NULLs. `x > ALL (subquery)` is TRUE if x is greater than **every** value, equivalent to `x > (SELECT MAX(…))`. `= ANY` is the same as IN, and `<> ALL` is the same as NOT IN, including NOT IN’s NULL trap.',
        'The surprise is the empty set. If the subquery returns no rows, `x > ALL (…)` is **TRUE** (x is greater than every one of zero values, vacuously), while `x > (SELECT MAX(…))` compares with NULL and is UNKNOWN. So “products more expensive than every product in category ‘garden’” returns all products when there is no garden category with ALL, and none with MAX. Both are defensible; choose the one that matches the business meaning.',
        'NULLs inside the subquery also matter: if any value is NULL and no other value already decides the result, ALL and ANY return UNKNOWN. In practice, MIN/MAX scalar subqueries are easier to reason about and are what most people write; keep ANY/ALL for when they read more naturally.'],
      c: ['warn', 'x > ALL (empty set) is TRUE, x > (SELECT MAX(…) of empty set) is UNKNOWN.'],
      table: [['Form', 'Equivalent (no NULLs)'], ['x > ANY (s)', 'x > (SELECT MIN …)'], ['x > ALL (s)', 'x > (SELECT MAX …)'], ['x = ANY (s)', 'x IN (s)'], ['x <> ALL (s)', 'x NOT IN (s)']],
      o: { note: { t: 'price > ALL (SELECT price FROM products WHERE category = ‘garden’) → TRUE for all (no garden rows)' } } },
    { tag: 'PROBLEM', n: 'Nesting', h: 'When nesting gets unreadable',
      p: ['Three levels of derived tables, each with its own aliases, quickly become hard to read and debug: you read from the innermost parenthesis outwards, and repeated subqueries are computed and maintained twice. Errors such as “Every derived table must have its own alias” (1248) are common.', 'Common table expressions (CTEs, lesson 4 of this module) express the same steps top to bottom with names.'],
      c: ['tip', 'More than one level of nesting? Consider a CTE.'],
      o: { note: { t: 'SELECT … FROM (SELECT … FROM (SELECT … ) a JOIN (SELECT … ) b …) c  ← hard to follow' } } },
    { tag: 'TRADE-OFF', n: 'Subquery or join', h: 'Trade-off: subquery, join or CTE?',
      p: ['Use a **join** when you need columns from both tables in the output. Use **EXISTS / IN subqueries** when you only filter by the existence of related rows (semi-joins, no duplicates). Use **derived tables or CTEs** for staged aggregation. Use **scalar subqueries** for single reference values.', 'Performance is usually similar in MySQL 8, which rewrites many subqueries into joins or semi-joins. Write the clearest form first, then check EXPLAIN if it is slow.'],
      c: ['key', 'Join for columns, EXISTS for existence, CTE/derived for stages, scalar for one value.'],
      o: { note: { t: 'columns from both → JOIN · “has any?” → EXISTS · staged aggregates → CTE · one value → scalar' } } },
    { tag: 'THEORY', n: 'Execution', h: 'Theory: how MySQL 8 executes subqueries',
      p: ['A non-correlated subquery (one that does not mention the outer query) only needs to run **once**. MySQL evaluates a scalar subquery like `(SELECT AVG(price) FROM products)` a single time and reuses the value. A derived table in FROM is either **merged** into the outer query (when it is simple: no aggregation, DISTINCT, LIMIT or UNION) or **materialized** into an internal temporary table, which EXPLAIN shows as `<derived2>`. MySQL can even add an index to a materialized derived table on the fly (“auto_key”).',
        'IN and EXISTS subqueries are turned into **semi-joins** (previous module) and executed with FirstMatch, LooseScan, materialization or duplicate weedout. Since MySQL 8.0.16 the optimizer can also push conditions from the outer query down into a derived table (“derived condition pushdown”), so filtering happens before materialization.',
        'The upshot: in modern MySQL, a subquery is rarely slow just because it is a subquery. It is slow when it is correlated without a supporting index, or when a large derived table has to be materialized and scanned. EXPLAIN tells you which case you are in, and the next lesson shows correlated subqueries in detail.'],
      c: ['tip', 'Non-correlated subqueries run once; derived tables are merged or materialized. EXPLAIN shows which.'],
      o: { note: { t: 'EXPLAIN → select_type: SUBQUERY (runs once) · DERIVED (<derived2>) · semijoin strategy' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: subqueries',
      table: [['Kind', 'Returns', 'Used in'], ['Scalar', '1 row × 1 column', 'WHERE, SELECT, SET'], ['List', 'n rows × 1 column', 'IN, ANY, ALL'], ['Table (derived)', 'n rows × m columns', 'FROM (… ) AS alias'], ['EXISTS', 'TRUE/FALSE', 'WHERE (next lessons)'], ['Errors', '1242 more than 1 row; 1248 missing alias', '—']],
      c: ['tip', 'Next: correlated subqueries that run per row.'],
      o: { note: { t: 'Answer the inner question, use it in the outer one.' } }, m: ['1 statement', '3', '0', 'clear'] },
  ],
  code: { title: 'SQL', src: `-- Scalar subquery
SELECT name, price, ROUND(price - (SELECT AVG(price) FROM products), 2) AS vs_avg
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;

-- List subquery
SELECT name FROM products
WHERE id IN (SELECT product_id FROM order_items WHERE qty >= 2);

-- ALL: more expensive than every lighting product
SELECT name, price FROM products
WHERE price > ALL (SELECT price FROM products WHERE category = 'lighting');

-- Derived table: average order value (aggregate per order first)
SELECT ROUND(AVG(order_total), 2) AS avg_order_value
FROM (
  SELECT order_id, SUM(qty * unit_price) AS order_total
  FROM order_items
  GROUP BY order_id
) AS t;

-- Error examples
SELECT name FROM products WHERE price = (SELECT price FROM products WHERE category = 'electronics');
-- ERROR 1242 (21000): Subquery returns more than 1 row
SELECT AVG(x) FROM (SELECT 1 AS x);
-- ERROR 1248 (42000): Every derived table must have its own alias` },
  quiz: [
    ['What happens if a scalar subquery returns 3 rows?', ['First row used', 'Error 1242: Subquery returns more than 1 row', 'NULL'], 1, 'Scalar subqueries must return at most one row.'],
    ['What must a derived table in FROM have in MySQL?', ['An index', 'An alias', 'A LIMIT'], 1, 'Otherwise error 1248.'],
    ['Average order value from order_items should be computed by…', ['AVG(qty * unit_price)', 'Summing per order in a derived table, then AVG', 'COUNT(*)'], 1, 'Aggregate to the order grain first.'],
  ],
},

'correlated-subqueries': {
  min: 15,
  learn: ['Recognise correlated subqueries that reference the outer row', 'Trace their per-row execution', 'Use them for “latest per group” and per-row comparisons', 'Rewrite them as joins or window functions when faster', 'Know how MySQL optimises them', 'Index for correlated lookups'],
  met: ['Inner executions', 'Rows examined', 'Query time', 'Readability'],
  nodes: {
    outer: { k: 'chips', x: 220, y: 120, w: 360, l: 'customers (outer rows)', c: ['1 Ada', '2 Grace', '3 Alan', '4 Katherine', '5 Linus'] },
    inner: { x: 600, y: 120, l: 'SELECT MAX(ordered_at) … WHERE o.customer_id = c.id', i: 'filter', sub: 'runs per outer row', w: 360 },
    out: { k: 'chips', x: 960, y: 260, w: 220, l: 'RESULT', c: [] },
    alt: { x: 600, y: 300, l: 'window / join rewrite', i: 'bolt', sub: 'one pass', w: 230 },
    note: { k: 'text', x: 480, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Per-row question', h: 'A different answer for every row',
      p: ['“Each customer with the date of their latest order.” The inner question (“latest order date”) has a different answer per customer. A **correlated subquery** refers to a column of the outer query, so conceptually it is re-evaluated for each outer row: `SELECT c.name, (SELECT MAX(o.ordered_at) FROM orders o WHERE o.customer_id = c.id) AS last_order FROM customers c;`.', 'The link `o.customer_id = c.id` is the **correlation**: `c.id` comes from outside.'],
      c: ['key', 'Correlated subquery = a subquery that uses a column of the current outer row.'],
      show: ['outer', 'note'], o: { note: { t: '(SELECT MAX(o.ordered_at) FROM orders o WHERE o.customer_id = c.id)' } }, m: ['?', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Evaluation model', h: 'Theory: the nested-iteration model',
      p: ['The SQL standard defines a correlated subquery by **nested iteration**: for each row of the outer query, substitute that row’s values for the outer references and evaluate the subquery. Conceptually the subquery is a function of the outer row: last_order(c) = MAX(ordered_at) over orders where customer_id = c.id. This model is the definition of the result, not a promise about execution.',
        'Because it is a definition, the optimizer is free to compute the same result in a cheaper way: caching results for repeated outer values, turning EXISTS into a semi-join, or **decorrelating** the subquery into a grouped derived table joined once (MySQL’s `subquery_to_derived` transformation, off by default). Researchers have studied decorrelation since the 1980s (Won Kim’s 1982 paper on nested queries is the classic) because naive nested iteration can be very slow.',
        'For you, the nested-iteration model is the right way to **read** a correlated subquery and predict its result, and the right worst case to assume for its **cost**: number of outer rows × cost of one inner execution. Make the inner execution an index lookup and that worst case is perfectly acceptable.'],
      c: ['key', 'Read a correlated subquery as a function of the outer row; budget its cost as outer rows × one inner lookup.'],
      o: { note: { t: 'for each customer c: last_order(c) = (SELECT MAX(ordered_at) FROM orders WHERE customer_id = c.id)' } } },
    { tag: 'CONCEPT', n: 'Per row', h: 'Tracing it row by row',
      p: ['Outer row Ada (id 1): run the inner query with `c.id = 1` → MAX over orders 101, 102, 107 → 2025-08-03. Grace (2): orders 103, 105 → 2025-07-15. Alan (3): 104 → 2025-07-02. Katherine (4): 106 → 2025-07-16. Linus (5): 108 → 2025-08-09. Customer 6 (Margaret) has no orders → NULL.', 'With an index on `orders(customer_id, ordered_at)`, each inner execution is a tiny index lookup (MySQL can read the max directly from the end of the index range), so even thousands of outer rows are fast.'],
      c: ['tip', 'Index the correlated columns: (customer_id, ordered_at) makes each inner lookup trivial.'],
      add: ['inner', 'out'], o: { outer: { hl: [0] }, inner: { s: 'good', sub: 'c.id = 1 → 2025-08-03' }, out: { c: ['Ada 2025-08-03', 'Grace 2025-07-15', 'Alan 2025-07-02', 'Katherine 2025-07-16', 'Linus 2025-08-09'] }, note: { t: 'per outer row: one index lookup on (customer_id, ordered_at)' } }, f: [['outer', 'inner', 'acc2', 'c.id'], ['inner', 'out', 'good', 'MAX per customer']], m: ['+5', 'small', '1 ms', 'clear'] },
    { tag: 'SOLUTION', n: 'Latest row', h: 'Fetching the latest row, not just its date',
      p: ['“Each customer’s latest order with its status”: correlate in WHERE: `SELECT o.* FROM orders o WHERE o.ordered_at = (SELECT MAX(o2.ordered_at) FROM orders o2 WHERE o2.customer_id = o.customer_id);`. Ties (two orders at the same timestamp) return both; add a tie-breaker on id if needed.', 'This “greatest-n-per-group” pattern is extremely common. In MySQL 8, window functions (module 06) often express it more cleanly: `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id DESC) = 1`.'],
      c: ['key', 'Latest-per-group: correlated MAX, or ROW_NUMBER() = 1 in MySQL 8.'],
      o: { note: { t: 'WHERE o.ordered_at = (SELECT MAX(o2.ordered_at) FROM orders o2 WHERE o2.customer_id = o.customer_id)' } } },
    { tag: 'PROBLEM', n: 'Slow version', h: 'When per-row execution hurts',
      p: ['Without a suitable index, each inner execution scans `orders`: 100,000 customers × 2 million orders becomes catastrophically slow. Correlated subqueries in the SELECT list that compute several aggregates (count, sum, max) run several scans per row.', 'MySQL 8 can transform some correlated scalar subqueries into joins with derived tables (the `subquery_to_derived` optimizer switch, off by default), but you should not rely on it.'],
      c: ['warn', 'Several correlated aggregates per row = several lookups per row. Consider one grouped join.'],
      o: { inner: { s: 'bad', sub: 'full scan per row' }, note: { t: '100k customers × scan of 2M orders → minutes' } }, m: ['!100k', '!2×10¹¹', '!minutes', 'clear'] },
    { tag: 'SOLUTION', n: 'Rewrite', h: 'Rewrite as one grouped join',
      p: ['Compute all per-customer aggregates once, then join: `SELECT c.name, s.last_order, s.orders, s.spent FROM customers c LEFT JOIN (SELECT o.customer_id, MAX(o.ordered_at) AS last_order, COUNT(*) AS orders, SUM(oi.qty * oi.unit_price) AS spent FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id) s ON s.customer_id = c.id;`. One pass over orders instead of one per customer.', 'Mind the fan-out: `COUNT(*)` after joining order_items counts lines, not orders; use `COUNT(DISTINCT o.id)`.'],
      c: ['tip', 'Many aggregates per row → one GROUP BY in a derived table/CTE, then LEFT JOIN.'],
      add: ['alt'], o: { alt: { s: 'good' }, inner: { s: 'dim' }, note: { t: 'LEFT JOIN (SELECT customer_id, MAX(…), COUNT(DISTINCT o.id), SUM(…) … GROUP BY customer_id) s' } }, f: [['alt', 'out', 'good', 'one pass']], m: ['+1 pass', '+2M', '+0.4 s', 'clear'] },
    { tag: 'SOLUTION', n: 'LATERAL', h: 'LATERAL derived tables: correlation in FROM',
      p: ['A correlated subquery in SELECT can return only one value. What if you need **several columns**, or **several rows**, per outer row, such as each customer’s two most recent orders? MySQL 8.0.14 added **LATERAL** derived tables: a subquery in FROM that may refer to tables listed before it.',
        '`SELECT c.name, r.id, r.ordered_at FROM customers c CROSS JOIN LATERAL (SELECT o.id, o.ordered_at FROM orders o WHERE o.customer_id = c.id ORDER BY o.ordered_at DESC LIMIT 2) AS r;` For each customer the lateral subquery runs with that customer’s id and returns up to two rows, which are joined to the customer. Use `LEFT JOIN LATERAL (…) AS r ON TRUE` to keep customers with no orders.',
        'LATERAL is the SQL standard’s general form of “for each row, run this query” (SQL Server calls it CROSS APPLY / OUTER APPLY). With an index on (customer_id, ordered_at), each lateral execution reads just two index entries. It is often the clearest way to write top-N-per-group when N is small, as an alternative to ROW_NUMBER().'],
      c: ['tip', 'Need several columns or rows per outer row? JOIN LATERAL (… WHERE inner.fk = outer.id … LIMIT n).'],
      o: { note: { t: 'customers c CROSS JOIN LATERAL (SELECT … WHERE o.customer_id = c.id ORDER BY ordered_at DESC LIMIT 2) r' } } },
    { tag: 'SOLUTION', n: 'EXISTS', h: 'Correlated EXISTS',
      p: ['EXISTS subqueries are correlated by nature: `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = ‘paid’)`. MySQL turns them into semi-joins, stopping at the first match per outer row, which is usually optimal.', 'So correlation is not bad in itself; it is a tool. The question is always whether each inner execution is cheap (indexed) and whether you repeat work that one grouped pass could do.'],
      c: ['key', 'Correlation is fine when each inner lookup is cheap; repetitive heavy work should be grouped once.'],
      o: { note: { t: 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = ‘paid’)' } } },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Correlated subquery pitfalls',
      p: ['**Unqualified column names.** Inside a subquery, an unqualified column is resolved against the subquery’s own tables first and, if none has it, against the outer query. Suppose `payments` has `order_id` but no `customer_id`, and you write `SELECT name FROM customers WHERE id IN (SELECT id FROM payments)` meaning payments’ customer. If payments has an `id` column you compare customer ids with payment ids (wrong but quiet); if you mistype a column that only the outer table has, the subquery silently correlates to the outer row and the filter becomes always true. Always qualify columns in subqueries with aliases (`p.customer_id`).',
        '**Scalar subqueries that are not scalar.** `(SELECT ordered_at FROM orders o WHERE o.customer_id = c.id)` works in testing while every customer has one order, then fails with error 1242 in production when someone orders twice. Make the single-row guarantee explicit with an aggregate (MAX) or ORDER BY … LIMIT 1.',
        '**Hidden repetition.** Three correlated subqueries in a SELECT list (count, sum, last date) mean three inner executions per outer row. Each may be indexed and fast, but the grouped-join rewrite does all three in one pass. Measure with EXPLAIN ANALYZE before deciding.'],
      c: ['warn', 'Always qualify columns inside subqueries (o.customer_id), or a typo can silently correlate to the outer table.'],
      o: { note: { t: 'unqualified column missing in the inner table → silently resolved to the outer row (always-true filter)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: correlated subqueries',
      table: [['Idea', 'Detail'], ['Correlated', 'Inner query uses an outer column'], ['Execution', 'Conceptually once per outer row'], ['Fast when', 'Indexed lookup per row'], ['Latest per group', 'Correlated MAX or ROW_NUMBER() = 1'], ['Many aggregates', 'Rewrite as GROUP BY + LEFT JOIN'], ['EXISTS', 'Correlated semi-join, stops at first match']],
      c: ['tip', 'Next: combining result sets with UNION, INTERSECT and EXCEPT.'],
      o: { note: { t: 'Correlate for clarity, group for heavy lifting.' } }, m: ['1 pass', '2M', '0.4 s', 'clear'] },
  ],
  code: { title: 'SQL', src: `CREATE INDEX ix_orders_customer_date ON orders (customer_id, ordered_at);

-- Latest order date per customer (correlated scalar subquery)
SELECT c.name,
       (SELECT MAX(o.ordered_at) FROM orders o WHERE o.customer_id = c.id) AS last_order
FROM customers c;

-- Latest order row per customer
SELECT o.*
FROM orders o
WHERE o.ordered_at = (SELECT MAX(o2.ordered_at) FROM orders o2 WHERE o2.customer_id = o.customer_id);

-- Same with a window function (MySQL 8)
SELECT * FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id DESC) AS rn
  FROM orders o
) t WHERE rn = 1;

-- Several aggregates per customer: one grouped pass + LEFT JOIN
SELECT c.name, s.last_order, COALESCE(s.orders, 0) AS orders, COALESCE(s.spent, 0) AS spent
FROM customers c
LEFT JOIN (
  SELECT o.customer_id,
         MAX(o.ordered_at)            AS last_order,
         COUNT(DISTINCT o.id)         AS orders,
         SUM(oi.qty * oi.unit_price)  AS spent
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.customer_id
) s ON s.customer_id = c.id;` },
  quiz: [
    ['What makes a subquery “correlated”?', ['It uses GROUP BY', 'It references a column of the outer query', 'It is in FROM'], 1, 'Its result depends on the current outer row.'],
    ['What makes a correlated subquery fast in MySQL?', ['DISTINCT', 'An index matching the correlated columns', 'LIMIT 1 on the outer query'], 1, 'Each per-row execution becomes an index lookup.'],
    ['You need count, sum and max per customer. Better than three correlated subqueries?', ['Three more subqueries', 'One GROUP BY in a derived table/CTE joined to customers', 'CROSS JOIN'], 1, 'One pass instead of three per row.'],
  ],
},

'set-operations': {
  min: 13,
  learn: ['Combine results vertically with UNION and UNION ALL', 'Find common rows with INTERSECT and differences with EXCEPT (MySQL 8.0.31+)', 'Follow the rules: same column count, compatible types, names from the first query', 'Order and limit combined results', 'Emulate INTERSECT/EXCEPT on older MySQL', 'Choose UNION ALL for speed when duplicates are impossible or wanted'],
  met: ['Queries combined', 'Duplicates removed', 'Sort cost', 'MySQL version needed'],
  nodes: {
    a: { k: 'chips', x: 200, y: 120, w: 300, l: 'A: customers in London', c: ['Ada', 'Alan'] },
    b: { k: 'chips', x: 200, y: 300, w: 300, l: 'B: customers who ordered in June', c: ['Ada', 'Grace'] },
    op: { x: 560, y: 210, l: 'UNION / INTERSECT / EXCEPT', i: 'layers', sub: 'combine rows', w: 280 },
    out: { k: 'chips', x: 900, y: 210, w: 220, l: 'RESULT', c: [] },
    note: { k: 'text', x: 520, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Two lists', h: 'Two lists of customers',
      p: ['Marketing has two lists: customers in London (Ada, Alan) and customers who ordered in June (Ada, Grace). They ask: everyone on either list (for a newsletter), people on both (a VIP segment), and Londoners who did not order in June (a reminder campaign).', 'Joins combine tables **side by side** (more columns). **Set operations** combine results **vertically** (more or fewer rows) with the same columns.'],
      c: ['key', 'Set operations stack or compare result sets that have the same shape.'],
      show: ['a', 'b', 'note'], o: { note: { t: 'either list · both lists · London but not June' } }, m: ['2', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Set theory', h: 'Theory: union, intersection and difference',
      p: ['Set operations come straight from set theory. For two sets A and B: the **union** A ∪ B contains everything in A or B; the **intersection** A ∩ B contains what is in both; the **difference** A − B contains what is in A but not in B. In SQL, A and B are query results, and an element is a whole row: two rows are “the same” when all their columns are equal.',
        'Classic SQL results are bags, so SQL offers two versions of each operation. The default form (UNION, INTERSECT, EXCEPT, also written with DISTINCT) treats inputs as **sets**: duplicates are removed. The ALL form (UNION ALL, INTERSECT ALL, EXCEPT ALL) uses **bag** arithmetic: UNION ALL concatenates (a row appearing 2 and 3 times appears 5 times); INTERSECT ALL keeps the minimum count (2); EXCEPT ALL subtracts counts (a row 3 times in A and once in B appears twice).',
        'Two properties are worth remembering. Union and intersection are commutative (A ∪ B = B ∪ A); difference is not (A − B ≠ B − A). And for set comparison, NULLs are treated as equal to each other, unlike in WHERE: two rows (NULL, ‘x’) are considered duplicates by UNION and match each other in INTERSECT.'],
      c: ['key', 'Default UNION/INTERSECT/EXCEPT remove duplicates (sets); the ALL forms keep and count them (bags).'],
      table: [['Operation', 'Set result', 'ALL (bag) result for a row 3× in A, 1× in B'], ['UNION', 'once', '4×'], ['INTERSECT', 'once', '1×'], ['EXCEPT', 'not present', '2×']],
      o: { note: { t: 'A ∪ B · A ∩ B · A − B (EXCEPT) — rows compared column by column, NULL equals NULL here' } } },
    { tag: 'SOLUTION', n: 'UNION', h: 'UNION and UNION ALL',
      p: ['`SELECT name FROM ... london UNION SELECT name FROM ... june` returns Ada, Alan, Grace: **UNION removes duplicates** (Ada appears once), which requires sorting or hashing the combined result. `UNION ALL` keeps every row (Ada twice) and is cheaper because it just appends.', 'Use UNION ALL whenever duplicates are impossible (disjoint conditions) or desired (counting appearances). That is most of the time in reporting.'],
      c: ['tip', 'Default to UNION ALL; use UNION only when you need de-duplication.'],
      add: ['op', 'out'], o: { op: { s: 'good', l: 'UNION', sub: 'dedupe' }, out: { c: ['Ada', 'Alan', 'Grace'], hl: [0, 1, 2] }, a: { hl: [0, 1] }, b: { hl: [0, 1] }, note: { t: 'UNION → Ada, Alan, Grace · UNION ALL → Ada, Alan, Ada, Grace' } }, f: [['a', 'op', 'good', ''], ['b', 'op', 'good', ''], ['op', 'out', 'good', '3 rows']], m: ['2', '+1 removed', 'sort', 'any'] },
    { tag: 'SOLUTION', n: 'INTERSECT', h: 'INTERSECT: in both',
      p: ['`... INTERSECT ...` returns rows present in both results: **Ada**. MySQL supports INTERSECT and EXCEPT since **8.0.31**; before that, emulate with `WHERE EXISTS` / `IN` or an inner join on all columns.', 'Like UNION, INTERSECT de-duplicates by default; `INTERSECT ALL` keeps multiplicities.'],
      c: ['warn', 'INTERSECT/EXCEPT need MySQL 8.0.31+. On older servers, use EXISTS / NOT EXISTS.'],
      o: { op: { l: 'INTERSECT', sub: 'in both' }, out: { c: ['Ada'], hl: [0] }, a: { hl: [0] }, b: { hl: [0] }, note: { t: 'london INTERSECT june → Ada' } }, m: ['2', '1', 'sort', '+8.0.31'] },
    { tag: 'SOLUTION', n: 'EXCEPT', h: 'EXCEPT: in the first, not the second',
      p: ['`london EXCEPT june` returns Londoners who did not order in June: **Alan**. Order matters: `june EXCEPT london` gives Grace. Emulation for older MySQL: `SELECT ... FROM london_list l WHERE NOT EXISTS (SELECT 1 FROM june_list j WHERE j.id = l.id)`.', 'Set operations compare whole rows, so include the key (id) in both sides, or two different customers named “Ada” would be treated as the same row.'],
      c: ['key', 'Compare on keys: set operations match entire rows, names alone are ambiguous.'],
      o: { op: { l: 'EXCEPT', sub: 'first minus second' }, out: { c: ['Alan'], hl: [0] }, a: { hl: [1] }, b: { hl: [] }, note: { t: 'london EXCEPT june → Alan · june EXCEPT london → Grace' } } },
    { tag: 'SOLUTION', n: 'Before 8.0.31', h: 'INTERSECT and EXCEPT without the keywords',
      p: ['INTERSECT and EXCEPT arrived only in MySQL **8.0.31** (late 2022); many servers in production are older, and MariaDB, PostgreSQL and SQL Server spell some details differently (Oracle used MINUS for years). You can always express both with semi- and anti-joins.',
        'Intersection: “customers who ordered in June and in July” → `SELECT DISTINCT c.id FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.ordered_at >= ‘2025-06-01’ AND o.ordered_at < ‘2025-07-01’) AND EXISTS (… July …)`. Difference: “ordered in June but not in July” → the same with `NOT EXISTS` for July.',
        'When comparing whole rows of several columns, an INNER JOIN on all columns gives an intersection and a LEFT JOIN … WHERE b.col IS NULL gives a difference, but join conditions treat NULL as not equal, so rows with NULLs behave differently from INTERSECT/EXCEPT. Use the NULL-safe `<=>` in the join condition if NULLs must match.'],
      c: ['tip', 'No INTERSECT/EXCEPT? Use EXISTS for intersection and NOT EXISTS for difference.'],
      o: { note: { t: 'A INTERSECT B ≈ A WHERE EXISTS (B) · A EXCEPT B ≈ A WHERE NOT EXISTS (B)' } } },
    { tag: 'CONCEPT', n: 'Rules', h: 'The rules of set operations',
      p: ['Each query must return the **same number of columns** with **compatible types**; column names come from the **first** query. `ORDER BY` and `LIMIT` at the end apply to the combined result (use the first query’s column names or positions); to sort or limit an individual part, wrap it in parentheses.', 'A common use: combine different sources into one report shape, adding a literal column to label them: `SELECT ‘order’ AS kind, id, ordered_at AS at FROM orders UNION ALL SELECT ‘refund’, id, refunded_at FROM refunds ORDER BY at`.'],
      c: ['tip', 'Add a literal “kind” column to know which branch each row came from.'],
      o: { note: { t: 'SELECT ‘order’ AS kind, id, ordered_at AS at FROM orders UNION ALL SELECT ‘refund’, id, refunded_at FROM refunds ORDER BY at' } } },
    { tag: 'PROBLEM', n: 'Precedence & sorting', h: 'Precedence, ORDER BY and column names',
      p: ['**Precedence.** INTERSECT binds tighter than UNION and EXCEPT (as in the standard): `A UNION B INTERSECT C` means `A UNION (B INTERSECT C)`. Use parentheses whenever you mix operators, so the reader does not need to know the rule.',
        '**ORDER BY and LIMIT** apply to the whole combined result when written at the end. To sort or limit one branch, wrap it in parentheses: `(SELECT … ORDER BY ordered_at DESC LIMIT 3) UNION ALL (SELECT … LIMIT 3)`. ORDER BY may refer to the column names of the **first** SELECT, or to positions (`ORDER BY 2`), but positions are fragile.',
        '**Column names and types.** The result takes its column names from the first SELECT. Columns are matched by **position**, not by name: `SELECT name, city … UNION SELECT city, name …` silently mixes cities into the name column. Types are unified per position; mixing a number and a string yields strings. Always list the same columns in the same order in every branch, and alias them in the first one.'],
      c: ['warn', 'Set operations match columns by position, not by name. Keep the column order identical in every branch.'],
      o: { note: { t: 'A UNION B INTERSECT C = A UNION (B INTERSECT C) · columns matched by position · names from first SELECT' } } },
    { tag: 'TRADE-OFF', n: 'Cost of DISTINCT', h: 'Trade-off: UNION vs UNION ALL cost',
      p: ['UNION (distinct) must find duplicates across the combined result. MySQL does this by inserting every row into an internal temporary table with a unique index, and EXPLAIN shows an extra “UNION RESULT <union1,2>” step. For large results that temporary table may spill to disk. UNION ALL simply streams rows from each branch one after another, with no temporary table at all (since MySQL 5.7, in most cases).',
        'So the default should be **UNION ALL**, and plain UNION should be a deliberate decision: “these branches can overlap and I want each row once”. If the branches are disjoint by construction (different statuses, different years, a WHERE that excludes the other branch), UNION ALL gives the same rows faster.',
        'A related pattern: splitting an OR across indexes. `WHERE customer_id = 1 OR product_sku = ‘DSK-1’` may not use either index well; `SELECT … WHERE customer_id = 1 UNION SELECT … WHERE product_sku = ‘DSK-1’` lets each branch use its own index, and UNION removes rows matched by both. MySQL’s index-merge optimisation sometimes does this automatically.'],
      c: ['tip', 'Default to UNION ALL. Use UNION only when overlapping branches must be de-duplicated.'],
      o: { note: { t: 'UNION → temp table with unique index (dedupe) · UNION ALL → stream rows, no temp table' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: set operations',
      table: [['Operator', 'Returns', 'MySQL'], ['UNION', 'Rows in either, deduplicated', 'All versions'], ['UNION ALL', 'All rows, duplicates kept', 'All versions (cheaper)'], ['INTERSECT', 'Rows in both', '8.0.31+'], ['EXCEPT', 'Rows in first, not second', '8.0.31+'], ['Rules', 'Same column count, compatible types', 'Names from first query'], ['FULL JOIN emulation', 'LEFT JOIN UNION ALL anti-join', 'Module 04']],
      c: ['tip', 'Next: common table expressions.'],
      o: { note: { t: 'Joins add columns; set operations add or remove rows.' } }, m: ['2', '1', 'sort', '8.0.31'] },
  ],
  code: { title: 'SQL', src: `-- Two lists (same shape: id, name)
WITH london AS (SELECT id, name FROM customers WHERE city = 'London'),
     june   AS (SELECT DISTINCT c.id, c.name FROM customers c JOIN orders o ON o.customer_id = c.id
                WHERE o.ordered_at >= '2025-06-01' AND o.ordered_at < '2025-07-01')
SELECT id, name FROM london
UNION                      -- Ada, Alan, Grace
SELECT id, name FROM june;

-- INTERSECT / EXCEPT (MySQL 8.0.31+)
-- (repeat the WITH clause above before each statement)
-- SELECT id, name FROM london INTERSECT SELECT id, name FROM june;   -- Ada
-- SELECT id, name FROM london EXCEPT    SELECT id, name FROM june;   -- Alan

-- Emulation for older MySQL
SELECT l.id, l.name FROM customers l
WHERE l.city = 'London'
  AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = l.id
                  AND o.ordered_at >= '2025-06-01' AND o.ordered_at < '2025-07-01');

-- One timeline from two tables, labelled
SELECT 'order' AS kind, id, ordered_at AS at FROM orders
UNION ALL
SELECT 'signup', id, joined_at FROM customers
ORDER BY at DESC
LIMIT 20;` },
  quiz: [
    ['Difference between UNION and UNION ALL?', ['None', 'UNION removes duplicates (extra work); UNION ALL keeps all rows', 'UNION ALL sorts'], 1, 'Prefer UNION ALL unless you need de-duplication.'],
    ['Which MySQL version introduced INTERSECT and EXCEPT?', ['5.7', '8.0.31', '9.0'], 1, 'Before that, emulate with EXISTS/NOT EXISTS.'],
    ['Where do the result column names of a UNION come from?', ['The last query', 'The first query', 'Both'], 1, 'Alias columns in the first SELECT.'],
  ],
},

'ctes': {
  min: 14,
  learn: ['Write common table expressions with WITH', 'Chain several CTEs into a readable pipeline', 'Reuse a CTE several times in one query', 'Use CTEs with INSERT, UPDATE and DELETE in MySQL', 'Know how MySQL executes CTEs (merge vs materialise)', 'Comment each CTE with its grain'],
  met: ['Nesting levels', 'Duplicated subqueries', 'Readability', 'MySQL version'],
  nodes: {
    c1: { x: 160, y: 110, l: 'order_totals', i: 'layers', sub: '1 row per order', w: 200 },
    c2: { x: 460, y: 110, l: 'customer_stats', i: 'user', sub: '1 row per customer', w: 220 },
    c3: { x: 780, y: 110, l: 'segments', i: 'filter', sub: 'VIP / regular / new', w: 200 },
    final: { x: 460, y: 290, l: 'final SELECT', i: 'search', sub: 'count per segment', w: 200 },
    note: { k: 'text', x: 470, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Nested mess', h: 'A three-level nested query',
      p: ['A segmentation report started as derived tables inside derived tables: totals per order, inside stats per customer, inside a CASE assigning segments, inside a final count. It works, but reading it means starting from the innermost parentheses, and the per-order totals subquery is pasted twice.', 'Common table expressions name each step and list them top to bottom.'],
      c: ['key', 'A CTE is a named subquery defined with WITH before the main statement.'],
      show: ['note'], o: { note: { t: 'SELECT … FROM (SELECT … FROM (SELECT … FROM (…) a) b) c  ← inside-out reading' } }, m: ['!3', '!2', '!low', '8.0+'] },
    { tag: 'THEORY', n: 'What a CTE is', h: 'Theory: a CTE is a named, statement-scoped query',
      p: ['A **common table expression** (SQL:1999, MySQL 8.0) defines a named result that exists only for the duration of one statement: `WITH paid AS (SELECT … ) SELECT … FROM paid`. It is like a view that you declare inline and that disappears when the statement ends. Several CTEs can be chained, each one able to reference the ones defined before it.',
        'A CTE is not a temporary table and not a variable. Nothing is stored between statements, and you cannot reference a CTE from the next query. Within the statement, MySQL decides whether to **merge** the CTE into the outer query (like a derived table) or **materialize** it once into an internal temporary table. A CTE referenced several times is materialized once and read several times, which a repeated derived table cannot do.',
        'The main benefit is readability: a long query becomes a top-to-bottom pipeline of named steps (“paid orders” → “totals per customer” → “ranked customers”) that you can test one at a time by selecting from an intermediate step. The SQL is read in the same order the logic flows, instead of inside-out through nested parentheses.'],
      c: ['key', 'A CTE is a named subquery that lives for one statement; MySQL merges it or materializes it once.'],
      o: { note: { t: 'WITH a AS (…), b AS (SELECT … FROM a) SELECT … FROM b — names vanish after the statement' } } },
    { tag: 'SOLUTION', n: 'WITH', h: 'WITH name AS (…)',
      p: ['`WITH order_totals AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) SELECT AVG(total) FROM order_totals;` The CTE is visible only within this statement. Several CTEs are separated by commas, and each can refer to the ones before it.', 'MySQL supports CTEs since **8.0**. On 5.7, derived tables are the only option.'],
      c: ['tip', 'Comment each CTE with its grain: -- one row per order.'],
      add: ['c1'], o: { c1: { s: 'good' }, note: { t: 'WITH order_totals AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id)' } } },
    { tag: 'SOLUTION', n: 'Pipeline', h: 'A pipeline of named steps',
      p: ['`WITH order_totals AS (...), customer_stats AS (SELECT o.customer_id, COUNT(*) AS orders, SUM(t.total) AS spent FROM orders o JOIN order_totals t ON t.order_id = o.id GROUP BY o.customer_id), segments AS (SELECT customer_id, CASE WHEN spent >= 1000 THEN ‘VIP’ WHEN orders >= 2 THEN ‘regular’ ELSE ‘new’ END AS segment FROM customer_stats) SELECT segment, COUNT(*) FROM segments GROUP BY segment;`', 'Each step has a name, a clear grain, and can be tested on its own by changing the final SELECT to `SELECT * FROM customer_stats`. That makes debugging analytic SQL much easier.'],
      c: ['key', 'Debug a CTE pipeline by selecting from each intermediate step.'],
      add: ['c2', 'c3', 'final'], o: { c2: { s: 'good' }, c3: { s: 'good' }, final: { s: 'good', sub: 'VIP 1 · regular 1 · new 3' }, note: { t: 'order_totals → customer_stats → segments → SELECT segment, COUNT(*)' } }, f: [['c1', 'c2', 'good', 'per order'], ['c2', 'c3', 'good', 'per customer'], ['c3', 'final', 'good', 'segments']], d: ['+ Top-to-bottom reading', '+ Each step testable'], m: ['+0', '2', '+high', '8.0+'] },
    { tag: 'CONCEPT', n: 'Debug step by step', h: 'Building and debugging a query one CTE at a time',
      p: ['CTEs change how you write complex SQL. Instead of composing the whole query in your head, build it step by step and **look at each intermediate result**. Write the first CTE and end the statement with `SELECT * FROM step1;`. When it is right, add `step2 AS (…)` and change the final line to `SELECT * FROM step2;`. Each step is small enough to verify by eye.',
        'This makes grain problems visible early. If `step1` should have one row per order, check it: `SELECT order_id, COUNT(*) FROM step1 GROUP BY order_id HAVING COUNT(*) > 1;` must return nothing. If `step2` should have one row per customer, check that too. Most wrong totals are caught here, long before they reach a dashboard.',
        'Name CTEs after what a row means (`order_totals`, `customer_spend`, `ranked_customers`), not after their position (`t1`, `t2`). And keep comments on non-obvious filters: `-- cancelled orders never count as revenue`. The query becomes documentation of the business rule.'],
      c: ['tip', 'Develop CTE by CTE: SELECT * FROM the newest step, verify its grain, then add the next step.'],
      o: { note: { t: 'WITH order_totals AS (…) SELECT * FROM order_totals; -- verify, then add customer_spend AS (…)' } } },
    { tag: 'SOLUTION', n: 'Reuse', h: 'Reusing a CTE',
      p: ['A CTE can be referenced several times: compare each customer’s spend with the average spend using `customer_stats` twice: `SELECT s.customer_id, s.spent, s.spent - (SELECT AVG(spent) FROM customer_stats) AS vs_avg FROM customer_stats s`. With derived tables, you would paste the same subquery twice and keep them in sync forever.', 'MySQL may **materialize** a CTE referenced more than once (compute it once into a temporary table) or **merge** a single-use CTE into the outer query; EXPLAIN shows `<derived>` entries for materialized ones.'],
      c: ['tip', 'Referenced twice? Write it once as a CTE.'],
      o: { note: { t: 'customer_stats used twice: rows and AVG(spent)' } }, m: ['0', '+0', 'high', '8.0+'] },
    { tag: 'TRADE-OFF', n: 'CTE vs view vs temp', h: 'Trade-off: CTE, derived table, view or temporary table?',
      p: ['**Derived table** `FROM (SELECT …) AS t`: fine for one small inline step; becomes unreadable when nested or repeated. **CTE**: the same power, named, chainable, referenced several times, read top to bottom. Use it for multi-step queries inside one statement.',
        '**View** (`CREATE VIEW paid_orders AS …`, module 10): a named query stored in the schema, usable by every statement and every user with privileges. Use it when the same logic is needed across many queries or applications. **Temporary table** (`CREATE TEMPORARY TABLE tmp AS SELECT …`): real rows stored for the session, which you can index and query repeatedly across several statements. Use it for heavy intermediate results reused many times in a script.',
        'Performance in MySQL is usually the same for a CTE and an equivalent derived table, because both go through the same merge-or-materialize logic. In PostgreSQL before version 12, CTEs were always materialized (an “optimization fence”), which is why older advice warns against them; that no longer applies to MySQL 8 or modern PostgreSQL.'],
      c: ['key', 'One statement → CTE. Many statements or users → view. Heavy reused intermediate data in a session → temporary table.'],
      table: [['Tool', 'Lifetime', 'Best for'], ['Derived table', 'one query', 'one small inline step'], ['CTE', 'one statement', 'readable multi-step queries'], ['View', 'permanent (schema)', 'shared logic across queries'], ['Temporary table', 'session', 'reused heavy intermediate results']],
      o: { note: { t: 'CTE: one statement · VIEW: whole schema · TEMPORARY TABLE: one session, indexable' } } },
    { tag: 'SOLUTION', n: 'With DML', h: 'CTEs with UPDATE and DELETE',
      p: ['MySQL allows WITH before `UPDATE` and `DELETE` (and in `INSERT ... SELECT`): `WITH stale AS (SELECT id FROM orders WHERE status = ‘pending’ AND ordered_at < UTC_TIMESTAMP() - INTERVAL 7 DAY) UPDATE orders o JOIN stale s ON s.id = o.id SET o.status = ‘cancelled’;`.', 'Writing the selection as a CTE first lets you run it as a SELECT to preview exactly which rows will change, the safe-update habit from module 02.'],
      c: ['tip', 'Preview the CTE with SELECT before attaching the UPDATE/DELETE.'],
      o: { note: { t: 'WITH stale AS (…) UPDATE orders o JOIN stale s ON s.id = o.id SET o.status = ‘cancelled’' } } },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'CTE pitfalls in MySQL',
      p: ['**Version.** CTEs need MySQL 8.0 or MariaDB 10.2. On MySQL 5.7 `WITH` is a syntax error; rewrite with derived tables.',
        '**Scope.** A CTE belongs to exactly one statement. `WITH t AS (…) SELECT … ; SELECT * FROM t;` fails on the second statement. Also, in MySQL a CTE name shadows a real table with the same name inside that statement, which can confuse readers: avoid naming a CTE `orders`.',
        '**Modifying statements.** MySQL allows a WITH clause at the start of UPDATE and DELETE (`WITH old AS (…) DELETE FROM sessions WHERE id IN (SELECT id FROM old)`) and inside INSERT … SELECT, but unlike PostgreSQL it does **not** allow data-modifying statements inside a CTE (`WITH d AS (DELETE … RETURNING …)`). Code ported from PostgreSQL that uses that pattern must be rewritten as separate statements in a transaction.'],
      c: ['warn', 'MySQL CTEs cannot contain INSERT/UPDATE/DELETE (no RETURNING); that is a PostgreSQL feature.'],
      o: { note: { t: 'MySQL: WITH … DELETE FROM t WHERE … ✓ · WITH d AS (DELETE … RETURNING …) ✗' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: CTEs',
      table: [['Feature', 'Detail'], ['Syntax', 'WITH a AS (…), b AS (… a …) SELECT …'], ['Scope', 'One statement'], ['Reuse', 'Reference a CTE several times'], ['Execution', 'Merged or materialized by MySQL'], ['DML', 'WITH … UPDATE / DELETE / INSERT … SELECT'], ['Version', 'MySQL 8.0+'], ['Habit', 'Grain comment per CTE']],
      c: ['tip', 'Next: recursive CTEs for trees and series.'],
      o: { note: { t: 'Name the steps; read top to bottom.' } }, m: ['0', '0', 'high', '8.0+'] },
  ],
  code: { title: 'SQL', src: `WITH order_totals AS (          -- grain: one row per order
  SELECT order_id, SUM(qty * unit_price) AS total
  FROM order_items
  GROUP BY order_id
),
customer_stats AS (             -- grain: one row per customer who ordered
  SELECT o.customer_id, COUNT(*) AS orders, SUM(t.total) AS spent
  FROM orders o
  JOIN order_totals t ON t.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY o.customer_id
),
segments AS (                   -- grain: one row per customer
  SELECT customer_id,
         CASE WHEN spent >= 1000 THEN 'VIP'
              WHEN orders >= 2   THEN 'regular'
              ELSE 'new' END AS segment
  FROM customer_stats
)
SELECT segment, COUNT(*) AS customers
FROM segments
GROUP BY segment
ORDER BY customers DESC;

-- Reuse: compare with the average
WITH customer_stats AS (
  SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id
)
SELECT customer_id, orders, orders - (SELECT AVG(orders) FROM customer_stats) AS vs_avg
FROM customer_stats;

-- CTE + UPDATE: preview first by replacing UPDATE … with SELECT * FROM stale
WITH stale AS (
  SELECT id FROM orders
  WHERE status = 'pending' AND ordered_at < UTC_TIMESTAMP() - INTERVAL 7 DAY
)
UPDATE orders o JOIN stale s ON s.id = o.id SET o.status = 'cancelled';` },
  quiz: [
    ['Which MySQL version first supports CTEs?', ['5.7', '8.0', '8.0.31'], 1, 'Use derived tables on 5.7.'],
    ['How do you debug a long CTE pipeline?', ['Rewrite as subqueries', 'Change the final SELECT to read from an intermediate CTE', 'Use EXPLAIN only'], 1, 'Each step can be inspected.'],
    ['Can a later CTE reference an earlier one in the same WITH?', ['No', 'Yes', 'Only if recursive'], 1, 'That is how pipelines are built.'],
  ],
},

'recursive-ctes': {
  min: 16,
  learn: ['Write a recursive CTE with an anchor and a recursive member', 'Walk an org chart top-down and compute depth and path', 'Walk a hierarchy bottom-up (ancestors)', 'Generate number and date series', 'Prevent infinite loops with depth limits and cycle checks', 'Know MySQL’s cte_max_recursion_depth'],
  met: ['Levels walked', 'Rows produced', 'Self-joins needed', 'Loop safety'],
  nodes: {
    anchor: { x: 180, y: 100, l: 'Anchor', i: 'flag', sub: 'manager_id IS NULL → Maya', w: 230 },
    rec: { x: 560, y: 100, l: 'Recursive member', i: 'route', sub: 'employees JOIN chain', w: 240 },
    levels: { k: 'chips', x: 560, y: 280, w: 420, l: 'chain (level by level)', c: ['0 Maya', '1 Omar', '1 Lena', '2 Ravi', '2 Mei', '2 Ines', '2 Kofi', '3 Tom', '3 Sara'] },
    note: { k: 'text', x: 470, y: 440, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Trees', h: 'Hierarchies of unknown depth',
      p: ['The org chart: Maya → Omar, Lena; Omar → Ravi, Mei; Lena → Ines, Kofi; Ravi → Tom, Sara. HR asks for everyone with their level and reporting path. A self-join reaches one level; two self-joins reach two. The depth can change any day, so a fixed number of joins does not work.', 'Category trees, comment threads, bill-of-materials and folder structures have the same shape. A **recursive CTE** walks any depth.'],
      c: ['key', 'Recursive CTE = start rows (anchor) + a rule to find the next level (recursive member), repeated until no new rows.'],
      show: ['note'], o: { note: { t: 'Maya → Omar, Lena → Ravi, Mei, Ines, Kofi → Tom, Sara (depth may change)' } }, m: ['?', '?', '!n joins', '?'] },
    { tag: 'THEORY', n: 'Fixed point', h: 'Theory: recursion as repeated joins until nothing is new',
      p: ['A recursive CTE computes a **fixed point**. Start with the anchor rows R₀. Run the recursive member using only the rows produced in the previous iteration to get R₁, then again to get R₂, and so on. Stop when an iteration produces **no new rows**. The result is R₀ ∪ R₁ ∪ R₂ ∪ … . For an org chart, R₀ is the CEO, R₁ her direct reports, R₂ their reports.',
        'This is how SQL computes a **transitive closure**: “all ancestors”, “all descendants”, “every station reachable from here”. Plain relational algebra cannot express transitive closure for unknown depth (every query has a fixed number of joins), which is why SQL:1999 added recursion. Each iteration is effectively one more self join.',
        'Two rules follow. The recursive member must eventually produce nothing, or the query never ends (MySQL stops it at `cte_max_recursion_depth`, 1000 by default). And the recursive member may reference the CTE only once and may not use aggregates, window functions, GROUP BY, ORDER BY, LIMIT or DISTINCT on the recursive part in MySQL, because the iteration is defined row set by row set.'],
      c: ['key', 'Recursive CTE = anchor, then repeat the recursive join on the newest rows until an iteration adds nothing.'],
      o: { note: { t: 'R₀ = anchor · Rₙ₊₁ = join(Rₙ) · stop when Rₙ₊₁ = ∅ · result = R₀ ∪ R₁ ∪ …' } } },
    { tag: 'CONCEPT', n: 'Anchor', h: 'Step 1: the anchor member',
      p: ['`WITH RECURSIVE chain AS ( SELECT id, name, manager_id, 0 AS depth, CAST(name AS CHAR(500)) AS path FROM employees WHERE manager_id IS NULL ...`. The **anchor** is a normal SELECT that produces the starting rows: here, the root (Maya) at depth 0.', 'The `CAST(name AS CHAR(500))` matters in MySQL: the column types of a recursive CTE are fixed by the anchor, so a path that grows would otherwise be truncated to the anchor’s length (error “Data too long” in strict mode).'],
      c: ['warn', 'In MySQL, size string columns in the anchor (CAST … AS CHAR(n)) or they truncate as they grow.'],
      add: ['anchor', 'levels'], o: { anchor: { s: 'good' }, levels: { hl: [0], dim: [1, 2, 3, 4, 5, 6, 7, 8] }, note: { t: 'SELECT id, name, manager_id, 0 AS depth, CAST(name AS CHAR(500)) AS path FROM employees WHERE manager_id IS NULL' } }, m: ['1', '1', '0', '?'] },
    { tag: 'CONCEPT', n: 'Recursion', h: 'Step 2: the recursive member, level by level',
      p: ['`UNION ALL SELECT e.id, e.name, e.manager_id, c.depth + 1, CONCAT(c.path, ‘ > ’, e.name) FROM employees e JOIN chain c ON e.manager_id = c.id )`. MySQL runs it repeatedly: iteration 1 joins employees to the rows produced so far (Maya) → Omar, Lena at depth 1. Iteration 2 joins to Omar and Lena → Ravi, Mei, Ines, Kofi at depth 2. Iteration 3 → Tom, Sara. Iteration 4 finds nothing new and stops.', 'Each iteration only sees the rows added by the previous one, which is why it walks exactly one level per step.'],
      c: ['key', 'Each iteration joins the source table to the previous iteration’s new rows; it stops when nothing new appears.'],
      add: ['rec'], o: { rec: { s: 'good', sub: 'depth 1 → 2 → 3 → stop' }, levels: { hl: [0, 1, 2, 3, 4, 5, 6, 7, 8], dim: [] }, note: { t: 'iteration 1: Omar, Lena · 2: Ravi, Mei, Ines, Kofi · 3: Tom, Sara · 4: none → done' } }, f: [['anchor', 'rec', 'good', 'seed'], ['rec', 'rec', 'good', 'next level'], ['rec', 'levels', 'good', 'rows']], d: ['+ Any depth with one query', '+ Depth and path computed'], m: ['+4', '+9', '+0', '?'] },
    { tag: 'SOLUTION', n: 'Upwards', h: 'Walking upwards: ancestors',
      p: ['Reverse the direction for “who are Tom’s managers?”: anchor = Tom’s row; recursive member joins `employees m ON m.id = c.manager_id`. Result: Tom → Ravi → Omar → Maya. Breadcrumbs for a category page (“Home > Electronics > Monitors”) use the same pattern.', 'Swap which side of the join refers to the CTE, and you change the direction of the walk.'],
      c: ['tip', 'Down the tree: e.manager_id = c.id. Up the tree: m.id = c.manager_id.'],
      o: { levels: { c: ['Tom', 'Ravi', 'Omar', 'Maya'], hl: [0, 1, 2, 3] }, note: { t: 'anchor: WHERE name = ‘Tom’ · recursive: JOIN employees m ON m.id = c.manager_id' } } },
    { tag: 'SOLUTION', n: 'Series', h: 'Generating series: numbers and dates',
      p: ['Recursion also generates rows from nothing: `WITH RECURSIVE days AS (SELECT DATE ‘2025-06-01’ AS d UNION ALL SELECT d + INTERVAL 1 DAY FROM days WHERE d < ‘2025-06-30’) SELECT d FROM days;` produces 30 dates. LEFT JOIN facts onto it to get a report row for every day, including days with zero orders.', 'MySQL has no `generate_series` function (PostgreSQL does), so this is the standard MySQL technique, along with numbers tables.'],
      c: ['tip', 'Recursive date series + LEFT JOIN = gap-free daily reports in MySQL.'],
      o: { levels: { c: ['2025-06-01', '2025-06-02', '…', '2025-06-30'], hl: [] }, note: { t: 'WITH RECURSIVE days AS (SELECT DATE ‘2025-06-01’ d UNION ALL SELECT d + INTERVAL 1 DAY FROM days WHERE d < ‘2025-06-30’)' } } },
    { tag: 'PROBLEM', n: 'Cycles', h: 'Cycles and runaway recursion',
      p: ['Bad data can contain a cycle: an import sets Maya’s manager to Tom. Walking down from Maya now loops forever: Maya → … → Tom → Maya → …. MySQL protects you with `cte_max_recursion_depth` (default **1000**): the query fails with “Recursive query aborted after 1001 iterations”.', 'Defend explicitly: stop at a sensible depth (`WHERE c.depth < 20`) and skip rows already on the path (`WHERE FIND_IN_SET(e.id, c.id_path) = 0` with a comma-separated id path).'],
      c: ['warn', 'Add a depth limit and a cycle check to recursive CTEs over data you do not fully control.'],
      o: { rec: { s: 'bad', sub: 'cycle: Tom → Maya' }, note: { t: 'ERROR 3636: Recursive query aborted after 1001 iterations. Try increasing @@cte_max_recursion_depth' } }, m: ['!1001', '!∞', '0', '!no'] },
    { tag: 'SOLUTION', n: 'Safe recursion', h: 'Depth limits and cycle checks',
      p: ['Track visited ids in a path column: anchor `CAST(id AS CHAR(1000)) AS id_path`; recursive member `CONCAT(c.id_path, ‘,’, e.id)` with `WHERE FIND_IN_SET(e.id, c.id_path) = 0 AND c.depth < 20`. The walk now stops at cycles and at depth 20.', 'Better still, prevent cycles at write time (application checks, or a closure table maintained by triggers) for hierarchies that change often.'],
      c: ['key', 'Visited-path check + depth cap = recursion that always terminates.'],
      o: { rec: { s: 'good', sub: 'stops on cycles, depth ≤ 20' }, note: { t: 'WHERE FIND_IN_SET(e.id, c.id_path) = 0 AND c.depth < 20' } }, m: ['4', '9', '0', '+yes'] },
    { tag: 'CASE', n: 'Paths & BOM', h: 'Case: building paths and exploding a bill of materials',
      p: ['Recursive CTEs can carry values from level to level. To print an org chart with full paths, accumulate a string: anchor `CAST(name AS CHAR(500)) AS path`, recursive member `CONCAT(chain.path, ‘ > ’, e.name)`. The CAST in the anchor matters: MySQL sizes the column from the anchor, and without it longer paths are truncated (or error in strict mode). Ordering by path then prints the tree in reading order.',
        'A **bill of materials** is the manufacturing version of the same idea: a bike contains 2 wheels, a wheel contains 32 spokes. To know how many spokes one bike needs, multiply quantities along the path: anchor `qty AS total_qty`, recursive member `parent.total_qty * child.qty`. Summing total_qty per leaf part gives the shopping list for building N bikes.',
        'Carrying a path also gives you cycle detection: refuse to extend a path that already contains the next id (`WHERE FIND_IN_SET(e.id, chain.ids) = 0`). These patterns (paths, multiplied quantities, accumulated costs, depth) cover most real uses of recursion in business databases.'],
      c: ['tip', 'CAST the anchor’s path column wide enough: MySQL sizes recursive columns from the anchor row.'],
      o: { note: { t: 'anchor: CAST(name AS CHAR(500)) AS path · recursive: CONCAT(path, ‘ > ’, e.name), parent_qty * qty' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: recursive CTEs',
      table: [['Part', 'Role'], ['WITH RECURSIVE', 'Required keyword in MySQL'], ['Anchor', 'Start rows (root, a leaf, a first date)'], ['UNION ALL', 'Add each iteration’s rows'], ['Recursive member', 'Join source to previous iteration'], ['Column types', 'Fixed by the anchor: CAST strings wide'], ['Safety', 'Depth cap, visited-path check, cte_max_recursion_depth'], ['Uses', 'Org charts, categories, breadcrumbs, date series']],
      c: ['tip', 'Run the “Recursive CTE” example in the Playground.'],
      o: { note: { t: 'Seed, repeat, stop when nothing new.' } }, m: ['4', '9', '0', 'yes'] },
  ],
  code: { title: 'SQL', src: `-- Org chart top-down with depth and path (cycle-safe)
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS depth,
         CAST(name AS CHAR(500))  AS path,
         CAST(id   AS CHAR(1000)) AS id_path
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.depth + 1,
         CONCAT(c.path, ' > ', e.name),
         CONCAT(c.id_path, ',', e.id)
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
  WHERE FIND_IN_SET(e.id, c.id_path) = 0      -- stop at cycles
    AND c.depth < 20                          -- hard depth cap
)
SELECT depth, CONCAT(REPEAT('  ', depth), name) AS org, path
FROM chain
ORDER BY path;

-- Ancestors of Tom (bottom-up)
WITH RECURSIVE up AS (
  SELECT id, name, manager_id FROM employees WHERE name = 'Tom'
  UNION ALL
  SELECT m.id, m.name, m.manager_id FROM employees m JOIN up ON m.id = up.manager_id
)
SELECT name FROM up;

-- Every day of June with revenue (zero days included)
WITH RECURSIVE days AS (
  SELECT DATE '2025-06-01' AS d
  UNION ALL
  SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2025-06-30'
)
SELECT days.d, COALESCE(SUM(oi.qty * oi.unit_price), 0) AS revenue
FROM days
LEFT JOIN orders o       ON o.ordered_at >= days.d AND o.ordered_at < days.d + INTERVAL 1 DAY
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY days.d
ORDER BY days.d;

SET SESSION cte_max_recursion_depth = 5000;   -- if you legitimately need deeper recursion` },
  quiz: [
    ['What are the two parts of a recursive CTE?', ['SELECT and WHERE', 'Anchor member and recursive member joined by UNION ALL', 'Two CTEs'], 1, 'The anchor seeds, the recursive member repeats.'],
    ['Why CAST(name AS CHAR(500)) in the anchor?', ['Speed', 'Column types come from the anchor; growing strings would be truncated', 'MySQL requires CAST'], 1, 'Size growing columns up front.'],
    ['What stops a recursive CTE stuck in a cycle in MySQL by default?', ['Nothing', 'cte_max_recursion_depth (1000)', 'A timeout of 1 s'], 1, 'Add your own depth cap and cycle check too.'],
  ],
},
};
