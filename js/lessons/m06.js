// Module 06 · Window Functions (detailed, MySQL 8)
export default {
'window-basics': {
  min: 15,
  learn: ['Explain how window functions differ from GROUP BY', 'Write OVER () with PARTITION BY and ORDER BY', 'Compute per-row shares of a group total', 'Know where window functions run in the logical order', 'Filter on window results with a CTE or derived table', 'Use named windows (WINDOW clause)'],
  met: ['Rows kept', 'Queries needed', 'Self-joins avoided', 'MySQL version'],
  nodes: {
    rows: { k: 'chips', x: 230, y: 110, w: 420, l: 'employees (dept, salary)', c: ['Eng Omar 180k', 'Eng Mei 145k', 'Eng Ravi 140k', 'Eng Tom 120k', 'Sales Lena 150k', 'Sales Ines 98k', 'Sales Kofi 98k'] },
    gb: { x: 640, y: 80, l: 'GROUP BY dept', i: 'layers', sub: 'collapses rows', w: 200 },
    win: { x: 640, y: 230, l: 'AVG(salary) OVER (PARTITION BY dept)', i: 'grid', sub: 'keeps every row', w: 330 },
    out: { k: 'chips', x: 950, y: 160, w: 240, l: 'RESULT', c: [] },
    note: { k: 'text', x: 470, y: 420, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Row + group', h: 'Each row next to its group’s number',
      p: ['HR wants every employee with their salary **and** the average salary of their department, to see who is above or below. GROUP BY gives the averages but collapses employees into one row per department, losing the individual rows. Joining back to a grouped subquery works but is clumsy.', '**Window functions** compute values over a set of related rows (a window) while **keeping every row**.'],
      c: ['key', 'GROUP BY: one row per group. Window functions: every row, plus a value computed over its group.'],
      show: ['rows', 'note'], o: { note: { t: 'want: name, dept, salary, dept_avg, salary - dept_avg' } }, m: ['?', '2', '1', '8.0+'] },
    { tag: 'CONCEPT', n: 'GROUP BY vs OVER', h: 'Collapsing vs keeping rows',
      p: ['`SELECT dept, AVG(salary) FROM employees GROUP BY dept` → 2 rows: Eng 146.25k, Sales 115.33k. `SELECT name, dept, salary, AVG(salary) OVER (PARTITION BY dept) AS dept_avg FROM employees` → 7 rows, each carrying its department’s average.', '`OVER (...)` turns an aggregate into a window function. `PARTITION BY dept` defines the groups (windows); without it, `OVER ()` uses all rows as one window.'],
      c: ['key', 'Adding OVER (…) to an aggregate keeps the rows and attaches the group value.'],
      add: ['gb', 'win', 'out'], o: { gb: { s: 'hot', sub: '2 rows' }, win: { s: 'good', sub: '7 rows' }, out: { c: ['Omar 180k · 146k', 'Mei 145k · 146k', 'Ravi 140k · 146k', 'Tom 120k · 146k', 'Lena 150k · 115k', 'Ines 98k · 115k', 'Kofi 98k · 115k'] }, note: { t: 'AVG(salary) OVER (PARTITION BY dept) AS dept_avg' } }, f: [['rows', 'gb', 'bad', 'collapse'], ['rows', 'win', 'good', 'keep rows'], ['win', 'out', 'good', '7 rows']], d: ['+ Individual rows kept', '+ No join back needed'], m: ['+7', '+1', '+0', '8.0+'] },
    { tag: 'SOLUTION', n: 'Shares', h: 'Shares of a total',
      p: ['Percent of department payroll: `ROUND(100 * salary / SUM(salary) OVER (PARTITION BY dept), 1) AS pct_of_dept`. Percent of company: `salary / SUM(salary) OVER ()`. Difference from average: `salary - AVG(salary) OVER (PARTITION BY dept)`.', 'These are typical analytics questions (share of revenue per product within its category) that are awkward with GROUP BY and natural with windows.'],
      c: ['tip', 'SUM(x) OVER (PARTITION BY g) as a denominator gives shares within groups.'],
      o: { out: { c: ['Omar 30.8% of Eng', 'Lena 43.4% of Sales'], hl: [0, 1] }, note: { t: 'ROUND(100 * salary / SUM(salary) OVER (PARTITION BY dept), 1) AS pct_of_dept' } } },
    { tag: 'CONCEPT', n: 'Logical order', h: 'Where window functions run',
      p: ['Logical order: FROM → WHERE → GROUP BY → HAVING → **window functions** → SELECT list → DISTINCT → ORDER BY → LIMIT. So windows see the rows **after** WHERE and grouping. You can even window over aggregates: `SUM(SUM(amount)) OVER ()` gives the grand total next to each group’s total.', 'Consequence: you **cannot** use a window function in WHERE or HAVING. To filter on it (for example, “employees above their department average”), compute it in a CTE or derived table, then filter outside.'],
      c: ['warn', 'Window functions are not allowed in WHERE. Wrap the query and filter outside.'],
      o: { note: { t: 'WITH t AS (SELECT …, AVG(salary) OVER (PARTITION BY dept) AS a FROM employees) SELECT * FROM t WHERE salary > a' } } },
    { tag: 'SOLUTION', n: 'ORDER BY inside', h: 'ORDER BY inside OVER',
      p: ['`OVER (PARTITION BY dept ORDER BY salary DESC)` orders rows **within** each window. That matters for ranking (next lesson) and running totals (frames). Note it does not sort the final output; add a normal ORDER BY at the end for that.', 'With ORDER BY in the window, aggregate functions become **cumulative** by default (from the first row up to the current one, including ties), which is the basis of running totals.'],
      c: ['key', 'ORDER BY in OVER orders the window; it does not order the result set.'],
      o: { win: { l: 'SUM(salary) OVER (PARTITION BY dept ORDER BY salary DESC)', sub: 'cumulative' }, note: { t: 'Omar 180k → 180k · Mei 145k → 325k · Ravi 140k → 465k …' } } },
    { tag: 'SOLUTION', n: 'WINDOW clause', h: 'Named windows',
      p: ['When several columns use the same window, name it once: `SELECT name, salary, RANK() OVER w AS rnk, AVG(salary) OVER w AS avg_so_far FROM employees WINDOW w AS (PARTITION BY dept ORDER BY salary DESC);`. It reduces repetition and mistakes.', 'MySQL supports window functions since **8.0**. On 5.7, emulate with self-joins, correlated subqueries or user variables (fragile).'],
      c: ['tip', 'WINDOW w AS (…) keeps repeated window definitions consistent.'],
      o: { note: { t: '… RANK() OVER w, AVG(salary) OVER w … WINDOW w AS (PARTITION BY dept ORDER BY salary DESC)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: window basics',
      table: [['Concept', 'Detail'], ['OVER ()', 'Whole result as one window'], ['PARTITION BY', 'Separate windows per group'], ['ORDER BY in OVER', 'Order within window; cumulative aggregates'], ['vs GROUP BY', 'Rows kept, not collapsed'], ['Filtering', 'Not in WHERE: wrap in CTE'], ['WINDOW clause', 'Name and reuse a window'], ['Version', 'MySQL 8.0+']],
      c: ['tip', 'Next: ranking functions.'],
      o: { note: { t: 'Every row keeps its identity and learns about its group.' } }, m: ['7', '1', '0', '8.0+'] },
  ],
  code: { title: 'SQL', src: `-- Group averages next to each row
SELECT name, dept, salary,
       ROUND(AVG(salary) OVER (PARTITION BY dept), 0)           AS dept_avg,
       salary - ROUND(AVG(salary) OVER (PARTITION BY dept), 0)  AS vs_dept_avg,
       ROUND(100 * salary / SUM(salary) OVER (PARTITION BY dept), 1) AS pct_of_dept,
       ROUND(100 * salary / SUM(salary) OVER (), 1)             AS pct_of_company
FROM employees
ORDER BY dept, salary DESC;

-- Filter on a window value: wrap it
WITH t AS (
  SELECT name, dept, salary, AVG(salary) OVER (PARTITION BY dept) AS dept_avg
  FROM employees
)
SELECT name, dept, salary FROM t WHERE salary > dept_avg;

-- Window over aggregates: category revenue and its share of the total
SELECT p.category,
       SUM(oi.qty * oi.unit_price)                              AS revenue,
       ROUND(100 * SUM(oi.qty * oi.unit_price) / SUM(SUM(oi.qty * oi.unit_price)) OVER (), 1) AS pct
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.category;

-- Named window
SELECT name, dept, salary, RANK() OVER w AS rnk, SUM(salary) OVER w AS running
FROM employees
WINDOW w AS (PARTITION BY dept ORDER BY salary DESC);` },
  quiz: [
    ['How many rows does `AVG(salary) OVER (PARTITION BY dept)` return for 7 employees in 2 departments?', ['2', '7', '1'], 1, 'Window functions keep every row.'],
    ['Can you write WHERE RANK() OVER (…) = 1?', ['Yes', 'No: compute it in a CTE/derived table and filter outside', 'Only in MySQL'], 1, 'Windows run after WHERE.'],
    ['What does OVER () without PARTITION BY mean?', ['Error', 'The whole result set is one window', 'Each row alone'], 1, 'Useful for grand totals and shares.'],
  ],
},

'ranking-functions': {
  min: 15,
  learn: ['Number rows with ROW_NUMBER', 'Understand RANK vs DENSE_RANK with ties', 'Solve top-N per group', 'De-duplicate rows keeping the best one', 'Split rows into buckets with NTILE and compute percentiles', 'Make rankings deterministic with tie-breakers'],
  met: ['Ties handled', 'Rows per group', 'Duplicates removed', 'Deterministic'],
  nodes: {
    rows: { k: 'chips', x: 230, y: 120, w: 420, l: 'Sales salaries (DESC)', c: ['Lena 150k', 'Ines 98k', 'Kofi 98k', 'Zoe 90k'] },
    rn: { x: 640, y: 70, l: 'ROW_NUMBER', i: 'flag', sub: '1, 2, 3, 4', w: 200 },
    rk: { x: 640, y: 180, l: 'RANK', i: 'flag', sub: '1, 2, 2, 4', w: 180 },
    dr: { x: 640, y: 290, l: 'DENSE_RANK', i: 'flag', sub: '1, 2, 2, 3', w: 200 },
    out: { k: 'chips', x: 940, y: 180, w: 220, l: 'TOP 2 PER DEPT', c: [] },
    note: { k: 'text', x: 470, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Top-N', h: '“Top 2 earners per department”',
      p: ['A classic interview and reporting question: the two highest-paid people in **each** department. `ORDER BY salary DESC LIMIT 2` gives the top 2 overall, not per department. Ranking functions number rows within each partition, so you can keep ranks 1 and 2.', 'Sales has a tie: Ines and Kofi both earn 98k. How ties are numbered decides who is “top 2”.'],
      c: ['key', 'Ranking functions number rows within each partition by an ordering.'],
      show: ['rows', 'note'], o: { rows: { hl: [1, 2] }, note: { t: 'Sales: Lena 150k · Ines 98k · Kofi 98k · Zoe 90k (tie at 98k)' } }, m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Three functions', h: 'ROW_NUMBER, RANK, DENSE_RANK',
      p: ['`ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)`: 1, 2, 3, 4, always unique; ties are broken arbitrarily. `RANK()`: 1, 2, 2, **4**; tied rows share a rank and the next rank skips. `DENSE_RANK()`: 1, 2, 2, **3**; no gaps.', 'Choose by meaning: “exactly 2 rows per department” → ROW_NUMBER; “everyone in the top 2 salary positions, ties included” → RANK ≤ 2 (Lena, Ines, Kofi); “the top 2 distinct salary levels” → DENSE_RANK ≤ 2 (Lena, Ines, Kofi too, but rank 3 for Zoe instead of 4).'],
      c: ['key', 'ROW_NUMBER: unique. RANK: ties share, gaps follow. DENSE_RANK: ties share, no gaps.'],
      add: ['rn', 'rk', 'dr'], o: { rn: { s: 'good' }, rk: { s: 'good' }, dr: { s: 'good' }, note: { t: 'Lena 1/1/1 · Ines 2/2/2 · Kofi 3/2/2 · Zoe 4/4/3' } }, f: [['rows', 'rn', 'good', ''], ['rows', 'rk', 'good', ''], ['rows', 'dr', 'good', '']], m: ['+3 ways', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Top-N', h: 'Top-N per group',
      p: ['`WITH ranked AS (SELECT name, dept, salary, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id) AS rn FROM employees) SELECT * FROM ranked WHERE rn <= 2;` → Eng: Omar, Mei; Sales: Lena plus one of Ines/Kofi (the lower id, thanks to the tie-breaker).', 'This pattern replaces correlated subqueries for “latest order per customer”, “best-selling product per category”, “most recent status per ticket”.'],
      c: ['tip', 'Top-N per group: ROW_NUMBER in a CTE, then WHERE rn <= N.'],
      add: ['out'], o: { out: { c: ['Eng: Omar, Mei', 'Sales: Lena, Ines'], hl: [0, 1] }, note: { t: 'WITH ranked AS (… ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id) rn …) SELECT … WHERE rn <= 2' } }, f: [['rn', 'out', 'good', 'rn <= 2']], d: ['+ Exactly N per group', '+ One pass'], m: ['3 ways', '+2', '?', '?'] },
    { tag: 'PROBLEM', n: 'Non-deterministic', h: 'Ties make results change between runs',
      p: ['With `ORDER BY salary DESC` alone, which of Ines or Kofi gets row number 2 is undefined: it can change with a different plan, a new index, or a MySQL upgrade. Reports that “randomly” change, and pagination that skips or repeats people, follow.', 'Always add a unique tie-breaker to the window ORDER BY (`salary DESC, id`) when using ROW_NUMBER.'],
      c: ['warn', 'ROW_NUMBER without a unique tie-breaker is non-deterministic.'],
      o: { rows: { bad: [1, 2] }, note: { t: 'ORDER BY salary DESC → Ines or Kofi? undefined · ORDER BY salary DESC, id → stable' } }, m: ['3 ways', '2', '?', '!no'] },
    { tag: 'SOLUTION', n: 'De-duplicate', h: 'De-duplicating with ROW_NUMBER',
      p: ['An import created duplicate customers with the same email. Keep the earliest row per email: `WITH d AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at, id) AS rn FROM customers) DELETE c FROM customers c JOIN d ON d.id = c.id WHERE d.rn > 1;` (after re-pointing orders to the surviving id).', 'Preview first with `SELECT ... WHERE rn > 1`, and add a UNIQUE constraint afterwards so duplicates cannot return.'],
      c: ['tip', 'ROW_NUMBER() OVER (PARTITION BY duplicate_key ORDER BY keep_rule) = 1 picks the survivor.'],
      o: { note: { t: 'PARTITION BY email ORDER BY created_at, id → rn = 1 keeps, rn > 1 deletes' } }, m: ['3 ways', '2', '+0 dups', 'yes'] },
    { tag: 'SOLUTION', n: 'NTILE & percentiles', h: 'Buckets and percentiles',
      p: ['`NTILE(4) OVER (ORDER BY spent DESC)` splits customers into quartiles (1 = top 25%). `PERCENT_RANK()` gives (rank − 1) / (rows − 1) between 0 and 1; `CUME_DIST()` the fraction of rows at or below the current one.', 'MySQL has no `PERCENTILE_CONT`/`MEDIAN` function. A median can be computed with ROW_NUMBER and COUNT: take the middle row(s) of the ordered set (shown in the analytics capstone).'],
      c: ['tip', 'NTILE for quartiles/deciles; ROW_NUMBER + COUNT for medians in MySQL.'],
      o: { note: { t: 'NTILE(4) OVER (ORDER BY spent DESC) AS quartile · PERCENT_RANK() OVER (ORDER BY spent)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ranking functions',
      table: [['Function', 'Ties 98k, 98k'], ['ROW_NUMBER', '2, 3 (arbitrary without tie-breaker)'], ['RANK', '2, 2 then 4'], ['DENSE_RANK', '2, 2 then 3'], ['Top-N per group', 'ROW_NUMBER ≤ N in a CTE'], ['De-duplicate', 'rn = 1 survives'], ['NTILE(n)', 'Equal-sized buckets'], ['PERCENT_RANK / CUME_DIST', 'Relative position']],
      c: ['tip', 'Next: running totals and frames.'],
      o: { note: { t: 'Number within groups, then filter outside.' } }, m: ['3 ways', '2', '0 dups', 'yes'] },
  ],
  code: { title: 'SQL', src: `-- Compare the three ranking functions
SELECT name, dept, salary,
       ROW_NUMBER() OVER w AS row_num,
       RANK()       OVER w AS rnk,
       DENSE_RANK() OVER w AS dense
FROM employees
WINDOW w AS (PARTITION BY dept ORDER BY salary DESC, id);

-- Top 2 per department (exactly two rows each)
WITH ranked AS (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id) AS rn
  FROM employees
)
SELECT dept, name, salary FROM ranked WHERE rn <= 2 ORDER BY dept, rn;

-- Best-selling product per category
WITH sales AS (
  SELECT p.category, p.name, SUM(oi.qty) AS units,
         RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.qty) DESC) AS r
  FROM order_items oi JOIN products p ON p.id = oi.product_id
  GROUP BY p.category, p.name
)
SELECT category, name, units FROM sales WHERE r = 1;

-- De-duplicate customers by email (preview with SELECT first)
WITH d AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY joined_at, id) AS rn
  FROM customers WHERE email IS NOT NULL
)
SELECT c.* FROM customers c JOIN d ON d.id = c.id WHERE d.rn > 1;

-- Quartiles of customer spend
SELECT customer_id, spent, NTILE(4) OVER (ORDER BY spent DESC) AS quartile
FROM (SELECT o.customer_id, SUM(oi.qty * oi.unit_price) AS spent
      FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id) s;` },
  quiz: [
    ['Salaries 150, 98, 98, 90. What does RANK() give?', ['1, 2, 3, 4', '1, 2, 2, 4', '1, 2, 2, 3'], 1, 'Ties share; the next rank skips.'],
    ['Exactly 2 rows per department, ties or not?', ['RANK ≤ 2', 'ROW_NUMBER ≤ 2 with a tie-breaker', 'DENSE_RANK ≤ 2'], 1, 'ROW_NUMBER is unique.'],
    ['Why add id to the window ORDER BY?', ['Speed', 'Deterministic numbering when values tie', 'MySQL requires it'], 1, 'Otherwise results can change between runs.'],
  ],
},

'running-totals-frames': {
  min: 16,
  learn: ['Compute running totals with SUM() OVER (ORDER BY …)', 'Understand window frames: ROWS vs RANGE', 'Know the default frame and its tie surprise', 'Compute moving averages', 'Reset running totals per partition', 'Use FIRST_VALUE, LAST_VALUE and the frame they need'],
  met: ['Running total correct', 'Moving average', 'Frame explicit', 'Rows'],
  nodes: {
    days: { k: 'chips', x: 240, y: 110, w: 440, l: 'daily revenue (June)', c: ['01: 558', '02: 0', '03: 119', '03: 50', '04: 696', '05: 72', '06: 787'] },
    frame: { x: 640, y: 110, l: 'ROWS BETWEEN … AND CURRENT ROW', i: 'cut', sub: 'which rows count', w: 320 },
    out: { k: 'chips', x: 940, y: 260, w: 240, l: 'RUNNING', c: [] },
    note: { k: 'text', x: 470, y: 430, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Cumulative', h: 'Revenue to date, day by day',
      p: ['Finance wants a month-to-date line: each day’s revenue plus the cumulative total so far. In a spreadsheet you would drag a formula `=B2+C1`. In SQL, a window aggregate with an ORDER BY does this in one pass: `SUM(revenue) OVER (ORDER BY day)`.', 'Which rows are included in “so far” is controlled by the **frame**, and the default frame has a surprise.'],
      c: ['key', 'A frame selects which rows of the window feed each row’s calculation.'],
      show: ['days', 'note'], o: { note: { t: 'want: day, revenue, revenue_to_date' } }, m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Frames', h: 'Window frames: ROWS and RANGE',
      p: ['A frame is written `ROWS BETWEEN <start> AND <end>` or `RANGE BETWEEN ...`. Bounds: `UNBOUNDED PRECEDING` (first row of the partition), `n PRECEDING`, `CURRENT ROW`, `n FOLLOWING`, `UNBOUNDED FOLLOWING`. **ROWS** counts physical rows. **RANGE** includes all rows whose ORDER BY value falls in a range, so rows with equal values (peers) are always together.', 'Running total: `SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`.'],
      c: ['tip', 'ROWS = count rows. RANGE = by value, ties travel together.'],
      add: ['frame', 'out'], o: { frame: { s: 'good' }, out: { c: ['558', '558', '677', '727', '1423', '1495', '2282'] }, note: { t: 'SUM(revenue) OVER (ORDER BY day, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' } }, f: [['days', 'frame', 'good', ''], ['frame', 'out', 'good', 'cumulative']], m: ['+yes', '?', '+ROWS', '7'] },
    { tag: 'PROBLEM', n: 'Default frame', h: 'The default frame counts ties together',
      p: ['If you write only `SUM(revenue) OVER (ORDER BY day)`, the SQL standard (and MySQL) uses the default frame `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Two rows dated June 3 (119 and 50) are **peers**, so both get 727: the running total jumps by 169 at once, and the intermediate 677 never appears.', 'With one row per day this is harmless; with several rows per ORDER BY value it is surprising. Be explicit: `ROWS` and a unique ORDER BY (`day, id`).'],
      c: ['warn', 'Default frame with ORDER BY is RANGE: rows with the same ORDER BY value share one running total.'],
      o: { days: { hl: [2, 3] }, out: { c: ['558', '558', '727', '727', '1423', '1495', '2282'], bad: [2] }, note: { t: 'OVER (ORDER BY day) → June 3 rows both 727 (RANGE, peers)' } }, m: ['!surprise', '?', '!default', '7'] },
    { tag: 'SOLUTION', n: 'Moving average', h: 'Moving averages',
      p: ['A 3-day moving average smooths noise: `AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`. The first two rows average over fewer days (1 and 2), which is usually fine for charts; filter them out if you need full windows.', 'Make sure there is one row per day (use the recursive calendar from module 05) or “3 rows” will not mean “3 days” when some days have no sales.'],
      c: ['tip', 'For time-based moving windows, fill missing days first so ROWS = days.'],
      o: { frame: { l: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', sub: '3-row window' }, out: { c: ['558', '279', '226', '…'] }, note: { t: 'AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' } }, m: ['yes', '+yes', 'ROWS', '7'] },
    { tag: 'SOLUTION', n: 'Per partition', h: 'Resetting per partition',
      p: ['`SUM(amount) OVER (PARTITION BY customer_id ORDER BY ordered_at, id ROWS UNBOUNDED PRECEDING)` gives each customer’s lifetime spend at each order, resetting for every customer. Month-to-date per month: `PARTITION BY DATE_FORMAT(day, ‘%Y-%m’)`.', '`ROWS UNBOUNDED PRECEDING` is shorthand for `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.'],
      c: ['key', 'PARTITION BY resets the running calculation for each group.'],
      o: { note: { t: 'SUM(amount) OVER (PARTITION BY customer_id ORDER BY ordered_at, id ROWS UNBOUNDED PRECEDING)' } } },
    { tag: 'PROBLEM', n: 'LAST_VALUE', h: 'LAST_VALUE returns the current row?!',
      p: ['`LAST_VALUE(price) OVER (PARTITION BY category ORDER BY price)` is expected to give each category’s highest price, but returns each row’s own price. Why? The default frame ends at CURRENT ROW (and its peers), so the “last” row of the frame is the current one.', 'Fix the frame: `LAST_VALUE(price) OVER (PARTITION BY category ORDER BY price ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)`, or use `FIRST_VALUE(price) OVER (... ORDER BY price DESC)` or `MAX(price) OVER (PARTITION BY category)`.'],
      c: ['warn', 'LAST_VALUE needs a frame that extends to UNBOUNDED FOLLOWING.'],
      o: { note: { t: 'LAST_VALUE(…) OVER (… ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: frames',
      table: [['Frame', 'Meaning'], ['Default with ORDER BY', 'RANGE UNBOUNDED PRECEDING → CURRENT ROW (peers)'], ['Running total', 'ROWS UNBOUNDED PRECEDING, unique ORDER BY'], ['Moving average', 'ROWS BETWEEN n PRECEDING AND CURRENT ROW'], ['Whole partition', 'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING'], ['Reset per group', 'PARTITION BY'], ['LAST_VALUE', 'Needs the full frame']],
      c: ['tip', 'Run the “Running total” example in the Playground.'],
      o: { note: { t: 'State the frame; never rely on the default.' } }, m: ['yes', 'yes', 'ROWS', '7'] },
  ],
  code: { title: 'SQL', src: `WITH daily AS (                                   -- grain: one row per day with sales
  SELECT DATE(o.ordered_at) AS day, SUM(oi.qty * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY DATE(o.ordered_at)
)
SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS to_date,
       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3,
       SUM(revenue) OVER (PARTITION BY DATE_FORMAT(day, '%Y-%m') ORDER BY day
                          ROWS UNBOUNDED PRECEDING)                               AS month_to_date
FROM daily
ORDER BY day;

-- Default frame (RANGE) vs ROWS with duplicate ORDER BY values
SELECT id, ordered_at,
       COUNT(*) OVER (ORDER BY DATE(ordered_at))                           AS range_count,
       COUNT(*) OVER (ORDER BY DATE(ordered_at), id ROWS UNBOUNDED PRECEDING) AS rows_count
FROM orders;

-- Lifetime spend per customer at each order
SELECT o.customer_id, o.id, o.ordered_at, t.total,
       SUM(t.total) OVER (PARTITION BY o.customer_id ORDER BY o.ordered_at, o.id
                          ROWS UNBOUNDED PRECEDING) AS lifetime
FROM orders o
JOIN (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) t
  ON t.order_id = o.id;

-- LAST_VALUE needs the full frame
SELECT name, category, price,
       LAST_VALUE(price) OVER (PARTITION BY category ORDER BY price
                               ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS max_in_cat
FROM products;` },
  quiz: [
    ['What is the default frame when OVER has ORDER BY?', ['ROWS UNBOUNDED PRECEDING', 'RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'The whole partition'], 1, 'Peers share the running value.'],
    ['Frame for a 7-row moving average?', ['ROWS BETWEEN 6 PRECEDING AND CURRENT ROW', 'RANGE UNBOUNDED PRECEDING', 'ROWS 7 FOLLOWING'], 0, 'Six previous rows plus the current one.'],
    ['Why does LAST_VALUE often return the current row?', ['Bug', 'The default frame ends at the current row', 'It ignores ORDER BY'], 1, 'Extend the frame to UNBOUNDED FOLLOWING.'],
  ],
},

'lag-lead-gaps': {
  min: 16,
  learn: ['Compare rows with LAG and LEAD', 'Compute changes, growth rates and time between events', 'Detect gaps in sequences', 'Solve gaps-and-islands: streaks and sessions', 'Sessionise events with LAG and a running sum', 'Handle the first/last row defaults'],
  met: ['Self-joins avoided', 'Streaks found', 'Sessions found', 'Rows'],
  nodes: {
    ev: { k: 'chips', x: 250, y: 110, w: 460, l: 'logins of user 42 (day)', c: ['06-01', '06-02', '06-03', '06-07', '06-08', '06-12'] },
    lag: { x: 680, y: 110, l: 'LAG(day) OVER (ORDER BY day)', i: 'route', sub: 'previous row', w: 300 },
    isl: { k: 'chips', x: 680, y: 290, w: 360, l: 'ISLANDS (streaks)', c: [] },
    note: { k: 'text', x: 470, y: 440, w: 700, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Previous row', h: 'Comparing each row with the one before',
      p: ['Product wants: day-over-day revenue change, days between a customer’s orders, and each user’s login streaks. All need a row and its **neighbour** in some order. Before window functions this meant self-joins on “the maximum earlier date”, which were slow and hard to read.', '`LAG(x)` reads x from the previous row in the window’s order; `LEAD(x)` from the next.'],
      c: ['key', 'LAG looks back, LEAD looks ahead, within a partition and ordering.'],
      show: ['ev', 'note'], o: { note: { t: 'logins: 06-01, 06-02, 06-03, 06-07, 06-08, 06-12' } }, m: ['!self-joins', '?', '?', '6'] },
    { tag: 'CONCEPT', n: 'LAG/LEAD', h: 'LAG and LEAD',
      p: ['`LAG(day) OVER (PARTITION BY user_id ORDER BY day)` gives the previous login per user: NULL, 06-01, 06-02, 06-03, 06-07, 06-08. `LAG(x, n, default)` looks n rows back and returns `default` instead of NULL at the start. `DATEDIFF(day, LAG(day) OVER w)` → NULL, 1, 1, 4, 1, 4: the days since the previous login.', 'Revenue change: `revenue - LAG(revenue) OVER (ORDER BY day)`; growth: `(revenue - LAG(revenue) OVER w) / NULLIF(LAG(revenue) OVER w, 0)`.'],
      c: ['tip', 'LAG(x, 1, 0) avoids NULL on the first row when 0 is meaningful.'],
      add: ['lag'], o: { lag: { s: 'good', sub: 'gap days: –, 1, 1, 4, 1, 4' }, note: { t: 'DATEDIFF(day, LAG(day) OVER (PARTITION BY user_id ORDER BY day)) → NULL, 1, 1, 4, 1, 4' } }, f: [['ev', 'lag', 'good', 'previous']], m: ['+0', '?', '?', '6'] },
    { tag: 'SOLUTION', n: 'Gaps', h: 'Finding gaps in sequences',
      p: ['Missing invoice numbers: `SELECT prev + 1 AS gap_start, id - 1 AS gap_end FROM (SELECT id, LAG(id) OVER (ORDER BY id) AS prev FROM invoices) t WHERE id - prev > 1;`. Every place the step is bigger than 1 is a gap. Auditors love this query.', 'AUTO_INCREMENT values are **not** guaranteed gap-free (rolled-back inserts, deletes, InnoDB lock modes), so never rely on them for legally sequential numbers.'],
      c: ['warn', 'AUTO_INCREMENT can skip values. Generate legally sequential numbers separately.'],
      o: { note: { t: 'WHERE id - LAG(id) OVER (ORDER BY id) > 1 → gaps 1043–1045' } } },
    { tag: 'CONCEPT', n: 'Islands', h: 'Gaps and islands: login streaks',
      p: ['Streaks of consecutive days are **islands**. Trick: for consecutive dates, `day − ROW_NUMBER()` days is constant within a streak. Row numbers 1..6 for 06-01, 06-02, 06-03, 06-07, 06-08, 06-12 give anchors 05-31, 05-31, 05-31, 06-03, 06-03, 06-06. Group by the anchor: three islands.', '`SELECT MIN(day), MAX(day), COUNT(*) FROM (SELECT day, DATE_SUB(day, INTERVAL ROW_NUMBER() OVER (ORDER BY day) DAY) AS grp FROM logins) t GROUP BY grp;` → 06-01..06-03 (3 days), 06-07..06-08 (2), 06-12 (1).'],
      c: ['key', 'value − ROW_NUMBER() is constant across a run of consecutive values: group by it.'],
      add: ['isl'], o: { ev: { hl: [0, 1, 2] }, isl: { c: ['06-01→06-03 (3)', '06-07→06-08 (2)', '06-12 (1)'], hl: [0, 1, 2] }, note: { t: 'grp = day - INTERVAL ROW_NUMBER() OVER (ORDER BY day) DAY → 05-31, 05-31, 05-31, 06-03, 06-03, 06-06' } }, f: [['lag', 'isl', 'good', 'group by anchor']], m: ['0', '+3', '?', '6'] },
    { tag: 'SOLUTION', n: 'Sessions', h: 'Sessionising events',
      p: ['Web analytics define a session as activity without a 30-minute gap. Step 1: flag a new session when the gap to the previous event exceeds 30 minutes: `CASE WHEN TIMESTAMPDIFF(MINUTE, LAG(ts) OVER w, ts) > 30 OR LAG(ts) OVER w IS NULL THEN 1 ELSE 0 END AS new_session`. Step 2: a running sum of the flag numbers the sessions: `SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts ROWS UNBOUNDED PRECEDING) AS session_no`.', 'Then GROUP BY user and session number for duration and events per session. The same “flag + running sum” pattern detects any change of state (status changes, price changes).'],
      c: ['tip', 'Flag boundaries with LAG, number groups with a running SUM of the flags.'],
      o: { note: { t: 'new_session = gap > 30 min · session_no = SUM(new_session) OVER (… ROWS UNBOUNDED PRECEDING)' } }, m: ['0', '3', '+sessions', '6'] },
    { tag: 'CASE', n: 'Retention', h: 'Case: time between orders',
      p: ['“Median days between a customer’s first and second order” starts with `LEAD(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)` and `ROW_NUMBER()` to pick the first order of each customer, then `DATEDIFF(next_order, ordered_at)`. Customers without a second order have NULL, which is information too (no repeat purchase).', 'These building blocks (LAG/LEAD, ROW_NUMBER, running sums) solve most event-analytics questions in plain MySQL 8.'],
      c: ['key', 'LAG/LEAD + ROW_NUMBER + running SUM cover most event analytics.'],
      o: { note: { t: 'DATEDIFF(LEAD(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at), ordered_at) for rn = 1' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LAG, LEAD, gaps and islands',
      table: [['Pattern', 'SQL'], ['Previous / next', 'LAG(x) / LEAD(x) OVER (PARTITION BY … ORDER BY …)'], ['Change', 'x - LAG(x)'], ['Gaps', 'WHERE x - LAG(x) > 1'], ['Islands', 'GROUP BY x - ROW_NUMBER()'], ['Sessions', 'LAG gap flag + running SUM'], ['Defaults', 'LAG(x, 1, default)']],
      c: ['tip', 'Next module: indexes and query performance.'],
      o: { note: { t: 'Neighbours, gaps, streaks and sessions without self-joins.' } }, m: ['0', '3', 'sessions', '6'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE logins (user_id INT, day DATE, PRIMARY KEY (user_id, day));
INSERT INTO logins VALUES (42,'2025-06-01'),(42,'2025-06-02'),(42,'2025-06-03'),
                          (42,'2025-06-07'),(42,'2025-06-08'),(42,'2025-06-12');

-- Days since previous login
SELECT user_id, day,
       LAG(day) OVER w                     AS prev_day,
       DATEDIFF(day, LAG(day) OVER w)      AS gap_days
FROM logins
WINDOW w AS (PARTITION BY user_id ORDER BY day);

-- Islands: login streaks
SELECT user_id, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM (
  SELECT user_id, day,
         DATE_SUB(day, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) DAY) AS grp
  FROM logins
) t
GROUP BY user_id, grp
ORDER BY streak_start;

-- Gaps in a numeric sequence
SELECT prev + 1 AS gap_start, id - 1 AS gap_end
FROM (SELECT id, LAG(id) OVER (ORDER BY id) AS prev FROM orders) t
WHERE id - prev > 1;

-- Sessions: new session after 30 minutes of inactivity
WITH flagged AS (
  SELECT user_id, ts,
         CASE WHEN LAG(ts) OVER w IS NULL
                OR TIMESTAMPDIFF(MINUTE, LAG(ts) OVER w, ts) > 30 THEN 1 ELSE 0 END AS new_session
  FROM page_views
  WINDOW w AS (PARTITION BY user_id ORDER BY ts)
),
numbered AS (
  SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts ROWS UNBOUNDED PRECEDING) AS session_no
  FROM flagged
)
SELECT user_id, session_no, MIN(ts) AS started, MAX(ts) AS ended, COUNT(*) AS views
FROM numbered
GROUP BY user_id, session_no;` },
  quiz: [
    ['What does LAG(x) return on the first row of a partition?', ['0', 'NULL (or the given default)', 'Error'], 1, 'Use LAG(x, 1, default) to change it.'],
    ['How do you identify streaks of consecutive dates?', ['GROUP BY date', 'GROUP BY date - ROW_NUMBER() OVER (ORDER BY date)', 'DISTINCT'], 1, 'The difference is constant within a streak.'],
    ['How are sessions numbered after flagging boundaries?', ['COUNT(*)', 'Running SUM of the boundary flags', 'RANK()'], 1, 'Each boundary increments the session number.'],
  ],
},
};
