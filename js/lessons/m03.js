// Module 03 · Aggregation & Functions (detailed, MySQL 8)
export default {
'aggregate-functions': {
  min: 14,
  learn: ['Summarise many rows into one with COUNT, SUM, AVG, MIN, MAX', 'Know the difference between COUNT(*), COUNT(col) and COUNT(DISTINCT col)', 'See how aggregates treat NULL', 'Avoid integer and rounding surprises in averages', 'Combine aggregates with WHERE filters', 'Understand why non-aggregated columns need GROUP BY'],
  met: ['Rows in', 'Rows out', 'NULLs ignored', 'Answer'],
  nodes: {
    rows: { k: 'chips', x: 230, y: 120, w: 400, l: 'order_items.unit_price × qty (8 rows)', c: ['958.00', '79.80', '119.00', '37.50', '658.00', '25.00', '249.00', 'NULL'] },
    agg: { x: 600, y: 120, l: 'Aggregate', i: 'filter', sub: 'many rows → one value', w: 200 },
    out: { k: 'chips', x: 880, y: 120, w: 230, l: 'RESULT (1 row)', c: [] },
    note: { k: 'text', x: 500, y: 330, w: 660, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'One number', h: '“How much did we sell?”',
      p: ['Management asks for a single number: total revenue. The data is spread over thousands of order-item rows. An **aggregate function** collapses many rows into one value: `SELECT SUM(qty * unit_price) FROM order_items;`.', 'Aggregates are the bridge from rows (what happened) to metrics (what it means). They also have rules about NULL and about which other columns you may select that trip up beginners.'],
      c: ['key', 'Aggregate functions turn a set of rows into a single value.'],
      show: ['rows', 'note'], o: { note: { t: 'SELECT SUM(qty * unit_price) AS revenue FROM order_items;' } }, m: ['8', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'The five', h: 'COUNT, SUM, AVG, MIN, MAX',
      p: ['`COUNT(*)` counts rows. `SUM(x)` adds values, `AVG(x)` averages them, `MIN(x)` / `MAX(x)` find extremes (they also work on strings and dates: the earliest order is `MIN(ordered_at)`). Without GROUP BY, the whole table (after WHERE) is one group, so the result is exactly one row.', 'In our 8 line totals, one is NULL (a line with an unknown price). `SUM` = 2,126.30, `COUNT(*)` = 8, `MAX` = 958.00.'],
      c: ['tip', 'An aggregate query without GROUP BY always returns exactly one row, even on an empty table.'],
      add: ['agg', 'out'], o: { agg: { s: 'good' }, out: { c: ['SUM 2126.30', 'COUNT(*) 8', 'MAX 958.00'] }, note: { t: 'SELECT SUM(t), COUNT(*), MAX(t) FROM line_totals;' } }, f: [['rows', 'agg', 'good', '8 rows'], ['agg', 'out', 'good', '1 row']], m: ['8', '+1', '?', '+2126.30'] },
    { tag: 'PROBLEM', n: 'NULLs', h: 'Aggregates skip NULLs',
      p: ['Every aggregate except `COUNT(*)` **ignores NULL**. `COUNT(line_total)` is 7, not 8. `AVG(line_total)` = 2,126.30 / 7 = 303.76, not / 8. That is usually right (unknown is not zero), but it surprises people comparing `AVG(x)` with `SUM(x) / COUNT(*)`.', 'And on an empty set, `SUM` returns **NULL**, not 0, so dashboards show blanks. `COALESCE(SUM(x), 0)` fixes that.'],
      c: ['warn', 'SUM of no rows is NULL. Wrap with COALESCE(…, 0) for reports.'],
      o: { rows: { bad: [7] }, out: { c: ['COUNT(*) 8', 'COUNT(t) 7', 'AVG(t) 303.76'], hl: [1, 2] }, note: { t: 'AVG ignores the NULL row: 2126.30 / 7 · SUM(empty) = NULL' } }, m: ['8', '1', '+1', '303.76'] },
    { tag: 'SOLUTION', n: 'COUNT variants', h: 'COUNT(*), COUNT(col), COUNT(DISTINCT col)',
      p: ['`COUNT(*)`: number of rows. `COUNT(email)`: rows where email is not NULL. `COUNT(DISTINCT customer_id)`: number of different customers. On `orders`, `COUNT(*)` = 8 orders, `COUNT(DISTINCT customer_id)` = 5 customers who ordered.', 'In MySQL, `COUNT(DISTINCT a, b)` counts distinct combinations. DISTINCT counting needs sorting or hashing; on huge tables it is noticeably slower than COUNT(*).'],
      c: ['key', 'Rows, known values, or different values: pick the COUNT that answers your question.'],
      o: { out: { c: ['orders 8', 'customers 5'] }, note: { t: 'SELECT COUNT(*) AS orders, COUNT(DISTINCT customer_id) AS customers FROM orders;' } } },
    { tag: 'PROBLEM', n: 'Averages', h: 'Rounding and integer traps',
      p: ['MySQL’s `/` always returns a decimal (5 / 2 = 2.5000), unlike some databases where integer division truncates; `DIV` does integer division. `AVG` over DECIMAL returns DECIMAL with extra scale: present it with `ROUND(AVG(price), 2)`.', 'Averages of averages are a classic error: the average order value per month averaged over 12 months is not the yearly average order value unless months have equal order counts. Compute `SUM(revenue) / COUNT(orders)` over the whole period instead.'],
      c: ['warn', 'Never average averages unless the groups are the same size.'],
      o: { note: { t: 'ROUND(AVG(price), 2) · SUM(total) / COUNT(*) over the year ≠ AVG(monthly averages)' } } },
    { tag: 'SOLUTION', n: 'With WHERE', h: 'Filter first, then aggregate',
      p: ['WHERE runs before aggregation: `SELECT SUM(oi.qty * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status <> ‘cancelled’ AND o.ordered_at >= ‘2025-06-01’ AND o.ordered_at < ‘2025-07-01’;` gives June revenue excluding cancellations.', 'Careful with joins before aggregates: joining to a child table multiplies rows (fan-out, module 04). Aggregate at the right grain.'],
      c: ['tip', 'WHERE filters rows before they reach the aggregate.'],
      o: { note: { t: 'June revenue, cancelled excluded: WHERE status <> ‘cancelled’ AND ordered_at in June' } } },
    { tag: 'CONCEPT', n: 'Mixing columns', h: 'Why “name, SUM(x)” needs GROUP BY',
      p: ['`SELECT category, SUM(price) FROM products;` asks for one total but also a category: which one? MySQL 8 with the default `ONLY_FULL_GROUP_BY` mode rejects it (“In aggregated query without GROUP BY, expression #1 … contains nonaggregated column”). Older MySQL modes returned an arbitrary category, silently.', 'If you want one total **per** category, you need GROUP BY: next lesson.'],
      c: ['key', 'Selected columns must be aggregated or listed in GROUP BY.'],
      o: { note: { t: 'ERROR 1140: In aggregated query without GROUP BY, expression #1 … contains nonaggregated column' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: aggregate functions',
      table: [['Function', 'Note'], ['COUNT(*)', 'Rows'], ['COUNT(col)', 'Non-NULL values'], ['COUNT(DISTINCT col)', 'Different values'], ['SUM / AVG', 'Ignore NULL; SUM(empty) = NULL'], ['MIN / MAX', 'Numbers, strings, dates'], ['Presentation', 'ROUND, COALESCE(…, 0)'], ['Mixing columns', 'Needs GROUP BY']],
      c: ['tip', 'Next: GROUP BY and HAVING.'],
      o: { note: { t: 'Many rows in, one value out.' } }, m: ['8', '1', '1', '2126.30'] },
  ],
  code: { title: 'SQL', src: `SELECT COUNT(*)                       AS order_lines,
       SUM(qty * unit_price)          AS revenue,
       ROUND(AVG(qty * unit_price), 2) AS avg_line,
       MIN(unit_price)                AS cheapest,
       MAX(unit_price)                AS priciest
FROM order_items;

SELECT COUNT(*) AS orders, COUNT(DISTINCT customer_id) AS customers FROM orders;
SELECT COUNT(*) AS customers, COUNT(email) AS with_email FROM customers;

-- Empty set: SUM is NULL
SELECT SUM(qty) FROM order_items WHERE order_id = -1;                 -- NULL
SELECT COALESCE(SUM(qty), 0) FROM order_items WHERE order_id = -1;    -- 0

-- June revenue without cancelled orders
SELECT SUM(oi.qty * oi.unit_price) AS june_revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status <> 'cancelled'
  AND o.ordered_at >= '2025-06-01' AND o.ordered_at < '2025-07-01';

-- Division in MySQL
SELECT 5 / 2, 5 DIV 2;                       -- 2.5000, 2

-- Rejected under ONLY_FULL_GROUP_BY
SELECT category, SUM(price) FROM products;   -- ERROR 1140` },
  quiz: [
    ['What does COUNT(email) count?', ['All rows', 'Rows where email is not NULL', 'Distinct emails'], 1, 'Aggregates skip NULL; COUNT(*) does not.'],
    ['What does SUM return over zero rows?', ['0', 'NULL', 'Error'], 1, 'Wrap with COALESCE for 0.'],
    ['Why does `SELECT category, SUM(price) FROM products` fail in MySQL 8?', ['Typo', 'category is neither aggregated nor grouped (ONLY_FULL_GROUP_BY)', 'SUM needs DISTINCT'], 1, 'Add GROUP BY category.'],
  ],
},

'group-by-having': {
  min: 16,
  learn: ['Group rows and aggregate per group with GROUP BY', 'Understand the ONLY_FULL_GROUP_BY rule and functional dependence', 'Filter groups with HAVING (and rows with WHERE)', 'Group by expressions such as month', 'Add subtotals with WITH ROLLUP', 'Sort and limit grouped results'],
  met: ['Groups', 'Rows per group', 'Filtered groups', 'Result rows'],
  nodes: {
    rows: { k: 'chips', x: 230, y: 110, w: 420, l: 'order lines (category, amount)', c: ['furniture 958', 'lighting 79.8', 'electronics 119', 'electronics 37.5', 'electronics 658', 'decor 72', 'furniture 249', 'lighting 39.9'] },
    group: { x: 620, y: 110, l: 'GROUP BY category', i: 'layers', sub: 'one bucket per value', w: 220 },
    having: { x: 620, y: 270, l: 'HAVING SUM(amount) > 200', i: 'filter', sub: 'filter groups', w: 260 },
    out: { k: 'chips', x: 920, y: 190, w: 220, l: 'RESULT', c: [] },
    note: { k: 'text', x: 470, y: 430, w: 680, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Per category', h: 'One total per category',
      p: ['Finance now wants revenue **per category**. That is not one number but one number per group: furniture, lighting, electronics, decor. GROUP BY splits rows into **buckets** by the values of the grouping columns, then runs the aggregates once per bucket.', 'The result has one row per group.'],
      c: ['key', 'GROUP BY: partition rows into groups, then aggregate each group to one row.'],
      show: ['rows', 'note'], o: { note: { t: 'SELECT p.category, SUM(oi.qty * oi.unit_price) FROM … GROUP BY p.category' } }, m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Buckets', h: 'Rows fall into buckets',
      p: ['MySQL reads the 8 lines and assigns each to the bucket of its category: furniture gets 958 and 249; lighting 79.8 and 39.9; electronics 119, 37.5 and 658; decor 72. Then SUM runs per bucket: furniture 1,207, lighting 119.7, electronics 814.5, decor 72.', 'Internally MySQL uses an index that is already sorted by the group column, or a temporary hash table (shown as “Using temporary” in EXPLAIN).'],
      c: ['tip', 'An index on the GROUP BY column lets MySQL group without a temporary table.'],
      add: ['group', 'out'], o: { group: { s: 'good' }, rows: { hl: [2, 3, 4] }, out: { c: ['furniture 1207.0', 'lighting 119.7', 'electronics 814.5', 'decor 72.0'] }, note: { t: '4 buckets → 4 result rows' } }, f: [['rows', 'group', 'good', '8 rows'], ['group', 'out', 'good', '4 groups']], m: ['4', '1–3', '0', '4'] },
    { tag: 'CONCEPT', n: 'The rule', h: 'Every selected column: grouped or aggregated',
      p: ['In a grouped query, each output row represents a whole group, so every selected column must have **one value per group**: either it is in GROUP BY, or it is inside an aggregate. `SELECT category, name, SUM(...) GROUP BY category` fails: a category has many product names.', 'MySQL 8 enforces this with `ONLY_FULL_GROUP_BY` but is smart about **functional dependence**: if you `GROUP BY p.id`, you may select `p.name` without aggregating it, because the primary key determines the name. Use `ANY_VALUE(col)` when you truly do not care which value appears.'],
      c: ['warn', 'Never turn off ONLY_FULL_GROUP_BY to “fix” an error; it hides real bugs.'],
      o: { note: { t: 'GROUP BY p.id → p.name allowed (functionally dependent) · GROUP BY category → name not allowed' } } },
    { tag: 'SOLUTION', n: 'HAVING', h: 'HAVING filters groups',
      p: ['“Only categories with more than 200 in revenue”: the condition is about the **aggregate**, which does not exist yet when WHERE runs. HAVING runs after grouping: `... GROUP BY category HAVING SUM(amount) > 200`. Lighting (119.7) and decor (72) are removed; furniture and electronics remain.', 'MySQL lets HAVING use SELECT aliases (`HAVING revenue > 200`), a convenient extension; standard SQL requires the expression.'],
      c: ['key', 'WHERE filters rows before grouping. HAVING filters groups after aggregation.'],
      add: ['having'], o: { having: { s: 'good' }, out: { c: ['furniture 1207.0', 'electronics 814.5'], hl: [0, 1] }, note: { t: '… GROUP BY category HAVING SUM(amount) > 200' } }, f: [['group', 'having', 'good', '4 groups'], ['having', 'out', 'good', '2 groups']], m: ['4', '1–3', '+2 removed', '+2'] },
    { tag: 'PROBLEM', n: 'WHERE vs HAVING', h: 'Putting row filters in HAVING',
      p: ['`... GROUP BY category HAVING o.status <> ‘cancelled’` is wrong or rejected: status is a row-level property. Row conditions belong in WHERE, where they also reduce the rows to group (faster). Rule of thumb: if the condition contains an aggregate, HAVING; otherwise WHERE.', 'Mixing them correctly: `WHERE o.status <> ‘cancelled’ GROUP BY category HAVING COUNT(DISTINCT o.id) >= 2` (categories with at least two non-cancelled orders).'],
      c: ['tip', 'Aggregate in the condition → HAVING. No aggregate → WHERE.'],
      o: { note: { t: 'WHERE status <> ‘cancelled’ … GROUP BY category HAVING COUNT(DISTINCT o.id) >= 2' } } },
    { tag: 'SOLUTION', n: 'By month', h: 'Grouping by expressions: per month',
      p: ['`GROUP BY DATE_FORMAT(ordered_at, ‘%Y-%m’)` (or `YEAR(ordered_at), MONTH(ordered_at)`) gives monthly totals. MySQL allows the alias in GROUP BY: `SELECT DATE_FORMAT(ordered_at, ‘%Y-%m’) AS month, ... GROUP BY month ORDER BY month`.', 'Months with no orders are simply missing from the output; to show zeros, LEFT JOIN from a calendar (recursive CTE) as shown in module 04.'],
      c: ['tip', 'Missing groups are missing rows. Join to a calendar for gap-free time series.'],
      o: { out: { c: ['2025-06 1,812', '2025-07 1,029', '2025-08 553'] }, note: { t: 'SELECT DATE_FORMAT(ordered_at, ‘%Y-%m’) AS month, … GROUP BY month ORDER BY month' } } },
    { tag: 'SOLUTION', n: 'ROLLUP', h: 'Subtotals with WITH ROLLUP',
      p: ['`GROUP BY category, status WITH ROLLUP` adds subtotal rows per category (status NULL) and a grand total row (both NULL). `GROUPING(status)` returns 1 on those super-aggregate rows, so you can label them: `IF(GROUPING(status), ‘All’, status)`.', 'Useful for reports; for complex pivots, conditional aggregation (next lesson) is often clearer.'],
      c: ['tip', 'WITH ROLLUP adds subtotal and total rows; GROUPING() tells them apart from real NULLs.'],
      o: { note: { t: 'GROUP BY category, status WITH ROLLUP → per-category subtotals + grand total' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: GROUP BY and HAVING',
      table: [['Clause', 'Role'], ['GROUP BY cols', 'One output row per distinct combination'], ['Selected columns', 'Grouped, aggregated, or functionally dependent'], ['ANY_VALUE()', 'Explicit “any value” for MySQL'], ['WHERE', 'Filter rows before grouping'], ['HAVING', 'Filter groups by aggregates'], ['Expressions', 'Group by month etc.'], ['WITH ROLLUP', 'Subtotals and totals']],
      c: ['tip', 'Next: CASE expressions and conditional aggregation.'],
      o: { note: { t: 'Rows → groups → filtered groups → sorted.' } }, m: ['4', '1–3', '2 removed', '2'] },
  ],
  code: { title: 'SQL', src: `-- Revenue per category (non-cancelled), only big categories
SELECT p.category,
       SUM(oi.qty * oi.unit_price)  AS revenue,
       COUNT(DISTINCT o.id)         AS orders
FROM order_items oi
JOIN orders o   ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.status <> 'cancelled'          -- row filter
GROUP BY p.category
HAVING revenue > 200                   -- group filter (MySQL allows the alias)
ORDER BY revenue DESC;

-- Functional dependence: grouping by the PK allows other columns of that table
SELECT c.id, c.name, COUNT(o.id) AS orders
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;

-- Monthly totals
SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY month
ORDER BY month;

-- Subtotals and grand total
SELECT IF(GROUPING(p.category), 'ALL', p.category) AS category,
       IF(GROUPING(o.status),   'ALL', o.status)   AS status,
       SUM(oi.qty * oi.unit_price) AS revenue
FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id
GROUP BY p.category, o.status WITH ROLLUP;` },
  quiz: [
    ['Where does a condition on SUM(amount) belong?', ['WHERE', 'HAVING', 'ON'], 1, 'Aggregates exist only after grouping.'],
    ['GROUP BY c.id. May you select c.name without aggregating it in MySQL 8?', ['No', 'Yes, because c.id (the PK) functionally determines c.name', 'Only with DISTINCT'], 1, 'MySQL detects functional dependence on keys.'],
    ['What does WITH ROLLUP add?', ['Sorting', 'Subtotal and grand total rows', 'Window functions'], 1, 'GROUPING() identifies those rows.'],
  ],
},

'case-expressions': {
  min: 14,
  learn: ['Write searched and simple CASE expressions', 'Bucket values into labels', 'Use CASE in ORDER BY for custom sort orders', 'Pivot rows to columns with conditional aggregation', 'Use MySQL IF() and know its portability', 'Avoid CASE pitfalls with NULL and missing ELSE'],
  met: ['Queries needed', 'Columns in pivot', 'Unlabelled rows', 'Portability'],
  nodes: {
    rows: { k: 'chips', x: 230, y: 120, w: 400, l: 'orders.status', c: ['shipped', 'paid', 'shipped', 'cancelled', 'pending', 'paid', 'shipped', 'paid'] },
    cs: { x: 620, y: 120, l: 'CASE WHEN … THEN … END', i: 'route', sub: 'per row', w: 250 },
    out: { k: 'chips', x: 920, y: 120, w: 230, l: 'RESULT', c: [] },
    note: { k: 'text', x: 470, y: 330, w: 680, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Labels', h: 'If-then logic inside a query',
      p: ['The dashboard wants a simplified status: “open” for pending and paid, “done” for shipped, “void” for cancelled. And a single row with counts per simplified status as columns. Both need conditional logic **inside** SQL, which is what `CASE` provides.', 'CASE is an expression: it produces a value for each row and can be used in SELECT, WHERE, ORDER BY, GROUP BY and inside aggregates.'],
      c: ['key', 'CASE computes a value per row from conditions: SQL’s if/else.'],
      show: ['rows', 'note'], o: { note: { t: 'pending/paid → open · shipped → done · cancelled → void' } }, m: ['!4 queries', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Two forms', h: 'Searched and simple CASE',
      p: ['**Searched** CASE tests conditions in order: `CASE WHEN status IN (‘pending’,‘paid’) THEN ‘open’ WHEN status = ‘shipped’ THEN ‘done’ ELSE ‘void’ END`. The first TRUE branch wins. **Simple** CASE compares one expression with values: `CASE status WHEN ‘shipped’ THEN ‘done’ WHEN ‘cancelled’ THEN ‘void’ ELSE ‘open’ END`.', 'Without ELSE, unmatched rows get **NULL**. Always write an ELSE, even if it is `ELSE ‘unknown’`, so new status values do not silently become NULL.'],
      c: ['warn', 'A CASE without ELSE returns NULL for anything unmatched.'],
      add: ['cs', 'out'], o: { cs: { s: 'good' }, out: { c: ['done', 'open', 'done', 'void', 'open', 'open', 'done', 'open'] }, note: { t: 'CASE WHEN status IN (‘pending’,‘paid’) THEN ‘open’ WHEN status = ‘shipped’ THEN ‘done’ ELSE ‘void’ END' } }, f: [['rows', 'cs', 'good', 'each row'], ['cs', 'out', 'good', 'label']], m: ['4 queries', '?', '+0', 'standard'] },
    { tag: 'SOLUTION', n: 'Buckets', h: 'Bucketing numbers',
      p: ['Price bands: `CASE WHEN price < 50 THEN ‘budget’ WHEN price < 300 THEN ‘mid’ ELSE ‘premium’ END AS band`. Because branches are evaluated in order, the second condition only needs `< 300`. Combine with GROUP BY to count products per band.', 'Order the WHEN branches from most specific to least; a broad first branch would swallow everything.'],
      c: ['tip', 'Branches are checked top to bottom; the first match wins.'],
      o: { note: { t: 'SELECT CASE … END AS band, COUNT(*) FROM products GROUP BY band;' } } },
    { tag: 'SOLUTION', n: 'Custom order', h: 'CASE in ORDER BY',
      p: ['Show pending orders first, then paid, then shipped, then cancelled, an order that is not alphabetical: `ORDER BY CASE status WHEN ‘pending’ THEN 1 WHEN ‘paid’ THEN 2 WHEN ‘shipped’ THEN 3 ELSE 4 END, ordered_at DESC`. MySQL’s `FIELD(status, ‘pending’, ‘paid’, ‘shipped’)` does the same more briefly (MySQL-only).', 'An ENUM column sorts by its declared order, which is another MySQL-specific way to get this.'],
      c: ['tip', 'CASE in ORDER BY expresses business sort orders portably.'],
      o: { note: { t: 'ORDER BY CASE status WHEN ‘pending’ THEN 1 WHEN ‘paid’ THEN 2 … END' } } },
    { tag: 'SOLUTION', n: 'Pivot', h: 'Conditional aggregation: pivoting',
      p: ['One row, a column per state: `SELECT SUM(CASE WHEN status IN (‘pending’,‘paid’) THEN 1 ELSE 0 END) AS open, SUM(CASE WHEN status = ‘shipped’ THEN 1 ELSE 0 END) AS done, SUM(CASE WHEN status = ‘cancelled’ THEN 1 ELSE 0 END) AS void FROM orders;` → open 4, done 3, void 1. One pass over the table instead of three queries.', 'In MySQL a boolean expression is 1 or 0, so `SUM(status = ‘shipped’)` is a compact equivalent. Add `GROUP BY month` to get a pivot table with months as rows.'],
      c: ['key', 'SUM(CASE WHEN cond THEN x ELSE 0 END) turns rows into columns in one pass.'],
      o: { out: { c: ['open 4', 'done 3', 'void 1'], hl: [0, 1, 2] }, note: { t: 'SUM(CASE WHEN status = ‘shipped’ THEN 1 ELSE 0 END) AS done …' } }, d: ['+ One scan instead of three queries', '+ Pivot table shape'], m: ['+1 query', '+3', '0', 'standard'] },
    { tag: 'CONCEPT', n: 'IF & NULL', h: 'IF(), IFNULL() and CASE with NULL',
      p: ['MySQL’s `IF(cond, a, b)` is shorthand for a two-branch CASE; it is MySQL-only (SQL Server has `IIF`). Prefer CASE in code that might move between databases.', 'NULL needs care: `CASE status WHEN NULL THEN ...` never matches, because simple CASE uses `=`. Write `CASE WHEN status IS NULL THEN ‘unknown’ ...` instead.'],
      c: ['warn', 'Simple CASE x WHEN NULL never matches. Use WHEN x IS NULL.'],
      o: { note: { t: 'IF(qty > 10, ‘bulk’, ‘normal’) (MySQL) · CASE WHEN email IS NULL THEN ‘no email’ ELSE email END' } }, m: ['1 query', '3', '0', 'MySQL IF'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: CASE',
      table: [['Use', 'Pattern'], ['Labels', 'CASE WHEN … THEN … ELSE … END'], ['Buckets', 'Ordered WHEN branches'], ['Custom sort', 'ORDER BY CASE … (or FIELD() in MySQL)'], ['Pivot', 'SUM(CASE WHEN … THEN 1 ELSE 0 END)'], ['MySQL shortcut', 'IF(), SUM(boolean)'], ['NULL', 'WHEN x IS NULL'], ['Always', 'Write an ELSE']],
      c: ['tip', 'Next: string, number and date functions.'],
      o: { note: { t: 'Logic per row, pivots per group.' } }, m: ['1 query', '3', '0', 'standard'] },
  ],
  code: { title: 'SQL', src: `-- Labels
SELECT id, status,
       CASE WHEN status IN ('pending','paid') THEN 'open'
            WHEN status = 'shipped'           THEN 'done'
            ELSE 'void'
       END AS stage
FROM orders;

-- Price bands
SELECT CASE WHEN price < 50  THEN 'budget'
            WHEN price < 300 THEN 'mid'
            ELSE 'premium' END AS band,
       COUNT(*) AS products
FROM products
GROUP BY band;

-- Business sort order
SELECT id, status FROM orders
ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'paid' THEN 2 WHEN 'shipped' THEN 3 ELSE 4 END,
         ordered_at DESC;
SELECT id, status FROM orders ORDER BY FIELD(status, 'pending', 'paid', 'shipped', 'cancelled');  -- MySQL

-- Pivot: one row per month, a column per stage
SELECT DATE_FORMAT(ordered_at, '%Y-%m') AS month,
       SUM(CASE WHEN status IN ('pending','paid') THEN 1 ELSE 0 END) AS open_orders,
       SUM(status = 'shipped')   AS shipped,      -- MySQL: boolean = 1/0
       SUM(status = 'cancelled') AS cancelled
FROM orders
GROUP BY month
ORDER BY month;

-- NULL handling
SELECT name, CASE WHEN email IS NULL THEN '(no email)' ELSE email END AS email FROM customers;` },
  quiz: [
    ['What does a CASE without ELSE return for unmatched rows?', ['0', 'NULL', 'An error'], 1, 'Always add an ELSE.'],
    ['How do you count shipped and cancelled orders as two columns in one query?', ['Two queries', 'SUM(CASE WHEN … THEN 1 ELSE 0 END) per column', 'GROUP BY status only'], 1, 'Conditional aggregation pivots.'],
    ['Does `CASE status WHEN NULL THEN …` match NULL statuses?', ['Yes', 'No, simple CASE uses = which is never true for NULL', 'Only in MySQL'], 1, 'Use WHEN status IS NULL.'],
  ],
},

'string-date-functions': {
  min: 15,
  learn: ['Manipulate strings with CONCAT, SUBSTRING, REPLACE, TRIM, UPPER/LOWER', 'Round and format numbers correctly', 'Work with dates: NOW vs UTC_TIMESTAMP, DATE_ADD, DATEDIFF, TIMESTAMPDIFF', 'Format and parse dates with DATE_FORMAT and STR_TO_DATE', 'Convert time zones with CONVERT_TZ', 'Keep functions away from indexed columns in WHERE'],
  met: ['Functions used', 'Time zone bugs', 'Index-friendly filters', 'Portability'],
  nodes: {
    str: { x: 180, y: 100, l: 'Strings', i: 'doc', sub: 'CONCAT, SUBSTRING, TRIM', w: 230 },
    num: { x: 180, y: 240, l: 'Numbers', i: 'chart', sub: 'ROUND, TRUNCATE, FORMAT', w: 220 },
    dt: { x: 560, y: 170, l: 'Dates & times', i: 'clock', sub: 'DATE_ADD, DATEDIFF, DATE_FORMAT', w: 280 },
    tz: { x: 900, y: 170, l: 'Time zones', i: 'globe', sub: 'UTC + CONVERT_TZ', w: 200 },
    note: { k: 'text', x: 520, y: 400, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Transforming', h: 'Shaping values for reports',
      p: ['Reports need “Lovelace, Ada”, prices with two decimals, “orders older than 30 days”, months as “Jun 2025”, and times shown in the customer’s time zone. MySQL has a large library of scalar functions that work on one value at a time (unlike aggregates, which work on groups).', 'This lesson covers the ones you use daily, plus the dialect differences that matter when moving between databases.'],
      c: ['key', 'Scalar functions transform one value per row; aggregates summarise many rows.'],
      show: ['str', 'num', 'dt', 'note'], o: { note: { t: 'CONCAT · SUBSTRING · ROUND · DATE_ADD · DATEDIFF · DATE_FORMAT · CONVERT_TZ' } }, m: ['0', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Strings', h: 'String functions',
      p: ['`CONCAT(last, ‘, ’, first)` joins strings (any NULL makes the result NULL; `CONCAT_WS(‘ ’, a, b)` skips NULLs). `UPPER`, `LOWER`, `TRIM` (also `LTRIM`/`RTRIM`), `REPLACE(s, from, to)`, `SUBSTRING(s, start, len)` (1-based), `LEFT(s, n)`, `RIGHT(s, n)`, `CHAR_LENGTH(s)` (characters) vs `LENGTH(s)` (bytes: an emoji is 4).', '`SUBSTRING_INDEX(email, ‘@’, -1)` extracts the domain; `LOCATE(‘@’, email)` finds positions; `REGEXP_LIKE` / `REGEXP_REPLACE` (MySQL 8) handle patterns. Remember: `||` is OR in MySQL by default, not concatenation.'],
      c: ['warn', 'LENGTH counts bytes. Use CHAR_LENGTH for characters in utf8mb4.'],
      o: { str: { s: 'good' }, note: { t: 'CONCAT(last_name, ‘, ’, first_name) · SUBSTRING_INDEX(email, ‘@’, -1) · CHAR_LENGTH(name)' } }, m: ['+8', '?', '?', 'MySQL'] },
    { tag: 'CONCEPT', n: 'Numbers', h: 'Number functions',
      p: ['`ROUND(x, 2)` rounds half away from zero for DECIMAL (round-to-even rules apply to floating point), `TRUNCATE(x, 2)` cuts, `CEIL`/`FLOOR`, `ABS`, `MOD(a, b)` or `a % b`, `POW`, `SQRT`. `FORMAT(1234567.891, 2)` returns the **string** ‘1,234,567.89’ for display only.', 'Do rounding at the end of a calculation, not on every intermediate step, or totals stop adding up. Money stays DECIMAL throughout.'],
      c: ['tip', 'FORMAT() returns text for display; never store or compare its output.'],
      o: { num: { s: 'good' }, note: { t: 'ROUND(SUM(qty * unit_price), 2) · FORMAT(revenue, 2) → ‘1,234,567.89’' } } },
    { tag: 'SOLUTION', n: 'Date math', h: 'Date arithmetic',
      p: ['`DATE_ADD(d, INTERVAL 30 DAY)` or simply `d + INTERVAL 30 DAY`; `DATE_SUB` for subtraction; `DATEDIFF(a, b)` returns days between dates; `TIMESTAMPDIFF(MINUTE, start, end)` returns any unit. `DATE(ts)` takes the date part, `LAST_DAY(d)` the month’s last day, `DAYOFWEEK`, `WEEKDAY`, `YEAR`, `MONTH`.', '“Orders older than 30 days”: `WHERE ordered_at < UTC_TIMESTAMP() - INTERVAL 30 DAY`. Note the bare column on the left: index-friendly.'],
      c: ['key', 'Put the arithmetic on the constant side: column < NOW() - INTERVAL 30 DAY.'],
      o: { dt: { s: 'good' }, note: { t: 'WHERE ordered_at < UTC_TIMESTAMP() - INTERVAL 30 DAY · TIMESTAMPDIFF(HOUR, ordered_at, shipped_at)' } } },
    { tag: 'SOLUTION', n: 'Formatting', h: 'DATE_FORMAT and STR_TO_DATE',
      p: ['`DATE_FORMAT(ordered_at, ‘%b %Y’)` → ‘Jun 2025’; `%Y-%m-%d %H:%i:%s` for ISO-like output (`%i` is minutes, `%m` is month: a classic mix-up). `STR_TO_DATE(‘01/06/2025’, ‘%d/%m/%Y’)` parses imported strings into real DATEs.', 'Other dialects: PostgreSQL `to_char`/`to_date`, SQL Server `FORMAT`/`CONVERT`, so date formatting code rarely ports unchanged.'],
      c: ['warn', 'In MySQL format strings, %i is minutes and %m is month.'],
      o: { note: { t: 'DATE_FORMAT(ordered_at, ‘%b %Y’) → Jun 2025 · STR_TO_DATE(‘01/06/2025’, ‘%d/%m/%Y’)' } } },
    { tag: 'PROBLEM', n: 'NOW()', h: 'NOW() depends on the session time zone',
      p: ['`NOW()` and `CURRENT_TIMESTAMP` return the current time in the **session time zone**, which may be the server’s system zone. Two app servers with different settings write different values for the same instant into DATETIME columns. `UTC_TIMESTAMP()` always returns UTC.', 'Pick one convention: store DATETIME in UTC (write `UTC_TIMESTAMP()`, or set `time_zone = ‘+00:00’` on every connection), and convert only when displaying.'],
      c: ['warn', 'NOW() follows the session time zone. Use UTC_TIMESTAMP() or set the session to UTC.'],
      add: ['tz'], o: { tz: { s: 'bad', sub: 'mixed zones' }, note: { t: 'SELECT @@global.time_zone, @@session.time_zone, NOW(), UTC_TIMESTAMP();' } }, m: ['8', '!yes', '?', 'MySQL'] },
    { tag: 'SOLUTION', n: 'CONVERT_TZ', h: 'Converting for display',
      p: ['`CONVERT_TZ(ordered_at, ‘+00:00’, ‘Europe/London’)` converts a UTC DATETIME to London time, handling summer time. Named zones need MySQL’s time zone tables loaded (`mysql_tzinfo_to_sql /usr/share/zoneinfo | mysql -u root mysql`); otherwise CONVERT_TZ returns NULL. Many teams convert in application code instead, using the user’s zone.', 'Daily reports “per local day” must group by the converted date, not the UTC date, or late-evening orders land on the wrong day.'],
      c: ['tip', 'Group by DATE(CONVERT_TZ(ts, ‘+00:00’, zone)) for local-day reports.'],
      o: { tz: { s: 'good', sub: 'UTC stored, local shown' }, note: { t: 'DATE(CONVERT_TZ(ordered_at, ‘+00:00’, ‘Europe/London’)) AS local_day' } }, f: [['dt', 'tz', 'good', 'convert at the edge']], m: ['8', '+no', '+yes', 'MySQL'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: scalar functions',
      table: [['Need', 'MySQL'], ['Join strings', 'CONCAT / CONCAT_WS (not ||)'], ['Parts', 'SUBSTRING, LEFT, SUBSTRING_INDEX'], ['Length', 'CHAR_LENGTH (chars) vs LENGTH (bytes)'], ['Rounding', 'ROUND at the end; FORMAT for display'], ['Date math', 'INTERVAL, DATEDIFF, TIMESTAMPDIFF'], ['Format / parse', 'DATE_FORMAT / STR_TO_DATE'], ['Now', 'UTC_TIMESTAMP() for storage'], ['Zones', 'CONVERT_TZ (needs tz tables)']],
      c: ['tip', 'Next module: joins, row by row.'],
      o: { note: { t: 'Transform for display, keep filters index-friendly, store UTC.' } }, m: ['8', 'no', 'yes', 'MySQL'] },
  ],
  code: { title: 'SQL', src: `-- Strings
SELECT CONCAT(UPPER(SUBSTRING(name, 1, 1)), LOWER(SUBSTRING(name, 2))) AS proper,
       SUBSTRING_INDEX(email, '@', -1)        AS domain,
       CHAR_LENGTH('Mug 😀') AS chars, LENGTH('Mug 😀') AS bytes,     -- 5 vs 8
       REGEXP_REPLACE(phone, '[^0-9]', '')     AS digits
FROM customers;

-- Numbers
SELECT ROUND(SUM(qty * unit_price), 2) AS revenue, FORMAT(SUM(qty * unit_price), 2) AS display
FROM order_items;

-- Date arithmetic (index-friendly filter)
SELECT id, ordered_at FROM orders WHERE ordered_at < UTC_TIMESTAMP() - INTERVAL 30 DAY;
SELECT DATEDIFF('2025-07-01', '2025-06-01') AS days,
       TIMESTAMPDIFF(HOUR, '2025-06-01 10:00', '2025-06-03 16:30') AS hours;

-- Formatting and parsing
SELECT DATE_FORMAT(ordered_at, '%b %Y') AS month_label,
       DATE_FORMAT(ordered_at, '%Y-%m-%d %H:%i') AS minute_precision
FROM orders;
SELECT STR_TO_DATE('01/06/2025', '%d/%m/%Y');

-- Time zones
SELECT @@session.time_zone, NOW(), UTC_TIMESTAMP();
SET time_zone = '+00:00';
SELECT DATE(CONVERT_TZ(ordered_at, '+00:00', 'Europe/London')) AS local_day, COUNT(*)
FROM orders GROUP BY local_day;     -- requires loaded time zone tables` },
  quiz: [
    ['How do you concatenate strings in MySQL by default?', ['a || b', 'CONCAT(a, b)', 'a + b'], 1, '|| means OR unless PIPES_AS_CONCAT is set.'],
    ['Which is index-friendly?', ['DATEDIFF(NOW(), ordered_at) > 30', 'ordered_at < UTC_TIMESTAMP() - INTERVAL 30 DAY', 'DATE(ordered_at) < …'], 1, 'Keep the column bare.'],
    ['In DATE_FORMAT, what is %i?', ['Month', 'Minutes', 'ISO week'], 1, '%m is month, %i is minutes.'],
  ],
},
};
