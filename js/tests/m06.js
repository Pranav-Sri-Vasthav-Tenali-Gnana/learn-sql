export default {
'window-basics': [
  ['m', "The key difference between a window function and GROUP BY?", ["None", "A window function computes over related rows but keeps every row; GROUP BY collapses rows", "Window functions are slower always", "GROUP BY keeps rows"], 1, "Detail and aggregate side by side."],
  ['m', "What does `OVER ()` with empty parentheses mean?", ["No window", "The window is the whole result set", "The current row only", "Syntax error"], 1, "SUM(x) OVER () is the grand total on every row."],
  ['m', "PARTITION BY in a window…", ["Physically partitions the table", "Splits rows into groups; the function restarts for each group", "Sorts the output", "Filters rows"], 1, "Like GROUP BY without collapsing."],
  ['m', "Since which MySQL version are window functions available?", ["5.7", "8.0", "5.6", "8.4 only"], 1, "MySQL 8.0 added them."],
  ['m', "In which clause are window functions evaluated?", ["WHERE", "After WHERE/GROUP BY/HAVING, in SELECT (and usable in ORDER BY)", "FROM", "Before WHERE"], 1, "Hence you cannot filter on them in WHERE."],
  ['m', "How do you filter on a window function result?", ["WHERE rn = 1", "Wrap the query in a derived table or CTE and filter outside", "HAVING rn = 1", "QUALIFY in MySQL"], 1, "QUALIFY exists in some warehouses, not MySQL."],
  ['m', "What does `AVG(salary) OVER (PARTITION BY dept)` give each row?", ["The overall average", "The average of its department", "A running average", "NULL"], 1, "Without ORDER BY the frame is the whole partition."],
  ['m', "Adding ORDER BY inside OVER for an aggregate like SUM changes it to…", ["Nothing", "A running (cumulative) total by default", "A sorted output", "An error"], 1, "Default frame becomes RANGE UNBOUNDED PRECEDING to CURRENT ROW."],
  ['m', "A named window is declared with…", ["WINDOW w AS (PARTITION BY …)", "DEFINE w", "WITH w", "OVER w AS"], 0, "Reuse: … OVER w."],
  ['m', "Can window functions be used together with GROUP BY in the same query?", ["No", "Yes: windows run over the grouped rows (e.g. SUM(SUM(x)) OVER ())", "Only in PostgreSQL", "Only with HAVING"], 1, "Percent of total per group."],
  ['m', "Which is a window-only function (not a plain aggregate)?", ["SUM", "ROW_NUMBER", "COUNT", "MAX"], 1, "Ranking and offset functions need OVER."],
  ['m', "`COUNT(*) OVER (PARTITION BY customer_id)` on orders gives…", ["1 on each row", "The number of orders of that row’s customer, on every row", "The total orders", "A running count"], 1, "Group size per row."],
  ['m', "Does the window ORDER BY sort the final output?", ["Yes", "No: add a query-level ORDER BY for output order", "Only with ROW_NUMBER", "Only DESC"], 1, "Different purposes."],
  ['m', "Percentage of total per row can be written as…", ["x / SUM(x)", "100 * x / SUM(x) OVER ()", "x / COUNT(*)", "PERCENT(x)"], 1, "The window total is attached to each row."],
  ['m', "Why do window functions often outperform self joins or correlated subqueries for the same question?", ["They use no CPU", "They compute over a sorted partition in one pass instead of re-reading rows per row", "They skip NULLs", "They are cached"], 1, "O(n log n) vs O(n²)."],
  ['m', "Can you nest window functions (`SUM(ROW_NUMBER() OVER …) OVER …`)?", ["Yes", "No: use a subquery/CTE for the inner step", "Only in MySQL", "Only with RANGE"], 1, "One level per query block."],
  ['m', "`MAX(price) OVER (PARTITION BY category)` vs a GROUP BY join to the max: which keeps product names directly?", ["GROUP BY", "The window version", "Neither", "Both identically"], 1, "No extra join needed."],
  ['m', "What does `SUM(qty) OVER (PARTITION BY order_id)` return for a line of order 101?", ["Its own qty", "The total quantity of order 101", "All quantities", "A running sum"], 1, "Partition total on every line."],
  ['m', "Window functions are allowed in…", ["WHERE and GROUP BY", "SELECT list and ORDER BY only", "FROM", "ON clauses"], 1, "Not in WHERE, GROUP BY or HAVING."],
  ['m', "Which keyword starts a window definition?", ["WINDOW or OVER", "PARTITION", "FRAME", "RANGE"], 0, "OVER (…) inline, WINDOW for named ones."],
  ['o', `SELECT name, salary, SUM(salary) OVER () AS total
FROM employees WHERE dept = 'Sales'
ORDER BY name;`, ["Ines, 98000, 346000 | Kofi, 98000, 346000 | Lena, 150000, 346000", "Ines, 98000, 98000 | Kofi, 98000, 196000 | Lena, 150000, 346000", "Sales, 346000", "Ines, 98000, 1301000 | Kofi, 98000, 1301000 | Lena, 150000, 1301000"], 0, "OVER () sees the whole (filtered) result; rows are kept."],
  ['o', `SELECT name, ROUND(AVG(salary) OVER (PARTITION BY dept), 0) AS dept_avg
FROM employees WHERE dept IN ('Engineering', 'Exec')
ORDER BY dept, name
LIMIT 3;`, ["Mei, 141000 | Omar, 141000 | Ravi, 141000", "Mei, 145000 | Omar, 180000 | Ravi, 140000", "Maya, 250000 | Mei, 141000 | Omar, 141000", "Mei, 144556 | Omar, 144556 | Ravi, 144556"], 0, "Each engineer sees the Engineering average."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT name, COUNT(*) OVER (PARTITION BY dept) AS n FROM employees
) t WHERE n > 1;`, ["8", "9", "2", "5"], 0, "Everyone except Maya is in a department of more than one."],
  ['o', `SELECT name, MIN(price) OVER (PARTITION BY category) AS cheapest_in_cat
FROM products WHERE category = 'electronics'
ORDER BY name;`, ["27\" monitor, 12.5 | Mechanical keyboard, 12.5 | USB-C cable, 12.5", "27\" monitor, 329 | Mechanical keyboard, 119 | USB-C cable, 12.5", "electronics, 12.5", "27\" monitor, 12.5 | Mechanical keyboard, 119 | USB-C cable, 329"], 0, "Every row keeps its identity and sees the minimum of its partition."],
  ['o', `SELECT order_id, product_id, SUM(qty) OVER (PARTITION BY order_id) AS order_qty
FROM order_items WHERE order_id IN (101, 105)
ORDER BY order_id, product_id;`, ["101, 1, 3 | 101, 3, 3 | 105, 7, 4", "101, 1, 1 | 101, 3, 2 | 105, 7, 4", "101, 1, 7 | 101, 3, 7 | 105, 7, 7", "101, 3 | 105, 4"], 0, "Partition totals repeated on each line."],
  ['o', `SELECT order_id, product_id,
       SUM(qty) OVER (ORDER BY order_id, product_id) AS running
FROM order_items WHERE order_id IN (101, 102)
ORDER BY order_id, product_id;`, ["101, 1, 1 | 101, 3, 3 | 102, 5, 4 | 102, 6, 7", "101, 1, 7 | 101, 3, 7 | 102, 5, 7 | 102, 6, 7", "101, 1, 1 | 101, 3, 2 | 102, 5, 1 | 102, 6, 3", "101, 1, 3 | 101, 3, 3 | 102, 5, 4 | 102, 6, 4"], 0, "With ORDER BY, SUM becomes cumulative."],
  ['o', `SELECT category, name, ROUND(100.0 * price / SUM(price) OVER (PARTITION BY category), 1) AS pct
FROM products WHERE category = 'furniture'
ORDER BY pct DESC;`, ["furniture, Standing desk, 66.7 | furniture, Office chair, 33.3", "furniture, Standing desk, 50 | furniture, Office chair, 50", "furniture, Office chair, 33.3 | furniture, Standing desk, 66.7", "furniture, Standing desk, 39.4 | furniture, Office chair, 19.7"], 0, "Share of the category total."],
  ['o', `SELECT status, COUNT(*) AS n, SUM(COUNT(*)) OVER () AS total
FROM orders GROUP BY status
ORDER BY status;`, ["cancelled, 1, 8 | paid, 3, 8 | pending, 1, 8 | shipped, 3, 8", "cancelled, 1, 1 | paid, 3, 4 | pending, 1, 5 | shipped, 3, 8", "cancelled, 1, 4 | paid, 3, 4 | pending, 1, 4 | shipped, 3, 4", "Error"], 0, "A window over the grouped rows: SUM of the group counts."],
  ['o', `SELECT name FROM (
  SELECT name, salary, MAX(salary) OVER (PARTITION BY dept) AS top
  FROM employees
) t WHERE salary = top
ORDER BY name;`, ["Lena | Maya | Omar", "Maya", "Omar | Lena", "Lena | Omar"], 0, "Filter on a window result in an outer query."],
  ['o', `SELECT name, salary - AVG(salary) OVER (PARTITION BY dept) AS diff
FROM employees WHERE name IN ('Omar', 'Sara')
ORDER BY name;`, ["Omar, 0 | Sara, 0", "Omar, 39000 | Sara, -21000", "Omar, 30000 | Sara, -30000", "Omar, 35444 | Sara, -24556"], 2, "WHERE runs first: the Engineering partition now holds only Omar and Sara (average 150000), not the whole department."],
  ['o', `SELECT name, salary - diff_avg AS diff FROM (
  SELECT name, AVG(salary) OVER (PARTITION BY dept) AS diff_avg, salary FROM employees
) t WHERE name IN ('Omar', 'Sara')
ORDER BY name;`, ["Omar, 39000 | Sara, -21000", "Omar, 30000 | Sara, -30000", "Omar, 35444 | Sara, -24556", "Omar, -39000 | Sara, 21000"], 0, "Compute the window over all rows first (Engineering average 141000), then filter."],
  ['o', `SELECT DISTINCT dept, COUNT(*) OVER (PARTITION BY dept) AS n
FROM employees
ORDER BY n DESC, dept;`, ["Engineering, 5 | Sales, 3 | Exec, 1", "Engineering, 5 | Exec, 1 | Sales, 3", "Engineering, 9 | Sales, 9 | Exec, 9", "Exec, 1 | Sales, 3 | Engineering, 5"], 0, "DISTINCT runs after the window: one row per department."],
  ['t', "Explain how a window function differs from an aggregate with GROUP BY, with an example.", "GROUP BY dept collapses each department into one row, so you lose individual employees. AVG(salary) OVER (PARTITION BY dept) computes the same average but attaches it to every employee row, so you can show name, salary and department average side by side, or compute salary − average.\nWindow functions run after WHERE, GROUP BY and HAVING, as part of SELECT; they never change the number of rows."],
  ['t', "Describe the parts of a window specification: PARTITION BY, ORDER BY and the frame.", "PARTITION BY divides rows into independent groups; the function restarts in each. ORDER BY defines the order of rows within each partition, needed for ranking, offsets (LAG/LEAD) and running aggregates. The frame (ROWS/RANGE BETWEEN … AND …) chooses which rows around the current row an aggregate sees.\nDefaults: no ORDER BY → the whole partition; ORDER BY without a frame → RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (cumulative, with peers included)."],
  ['t', "Why can’t you use a window function in WHERE, and what is the standard workaround?", "WHERE filters rows before the SELECT list (where window functions are computed) is evaluated, so the window values do not exist yet; filtering would also change the window itself.\nWorkaround: compute the window in a derived table or CTE, then filter in the outer query: WITH r AS (SELECT …, ROW_NUMBER() OVER (…) AS rn FROM t) SELECT * FROM r WHERE rn = 1. Some warehouses offer QUALIFY; MySQL does not."],
  ['t', "How does the position of a WHERE filter change window results? Give an example.", "Windows see only rows that survive WHERE. SELECT name, AVG(salary) OVER (PARTITION BY dept) FROM employees WHERE name = 'Omar' gives Omar’s own salary as the ‘average’, because his partition contains only him.\nTo compare a filtered row with its full group, compute the window over all rows in a subquery and filter outside. Choose deliberately: sometimes the window should only see filtered rows (e.g. ranking only active products)."],
  ['t', "How would you compute each row’s percentage of the total and of its group in one query?", "SELECT category, name, price, 100 * price / SUM(price) OVER () AS pct_total, 100 * price / SUM(price) OVER (PARTITION BY category) AS pct_category FROM products.\nBoth totals are window aggregates attached to every row, computed in one pass per window. Use a decimal literal or DECIMAL columns to avoid integer division in other databases, and NULLIF the denominator if it can be zero."],
  ['t', "What is a named window and why use one?", "WINDOW w AS (PARTITION BY dept ORDER BY salary DESC) defines a window once at the end of the SELECT; functions refer to it with OVER w, and can extend it (OVER (w ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)).\nIt removes duplication when several functions share the same window, ensures they truly use the same definition, and lets MySQL sort once for all of them."],
  ['t', "How does MySQL execute window functions physically?", "MySQL materializes the input rows (after joins, WHERE, GROUP BY) into a temporary table, sorts them by PARTITION BY and ORDER BY of each window (one sort per distinct window), then scans partitions computing function values, using frame buffers for moving frames.\nCost is dominated by the sort; an index providing the order can sometimes avoid it. EXPLAIN FORMAT=TREE shows ‘Window aggregate’ and sort steps. Many different windows mean many sorts."],
  ['t', "Show how window functions combine with GROUP BY to compute ‘share of total’ per group.", "Group first, then window over the grouped rows: SELECT category, SUM(qty * unit_price) AS revenue, 100 * SUM(qty * unit_price) / SUM(SUM(qty * unit_price)) OVER () AS pct FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY category.\nThe inner SUM is the group aggregate; the outer SUM(…) OVER () sums those group values across all groups. This replaces a second query or a scalar subquery for the grand total."],
  ['t', "When would a correlated subquery still be preferable to a window function?", "When you only need a value for a few rows (heavily filtered outer query) and an index makes each lookup cheap; window functions process whole partitions. Also when the related value comes from a different table or condition that is not a simple partition of the same row set (e.g. ‘latest price as of the order date’ from a price history table).\nFor whole-table analytics (ranks, running totals, comparisons with group statistics) window functions are usually clearer and faster."],
  ['t', "Are window functions deterministic? What can make results unstable?", "Ranking and running functions depend on the window ORDER BY. If ORDER BY has ties (two rows with the same salary), the order between tied rows is undefined: ROW_NUMBER, LAG, FIRST_VALUE and ROWS frames may differ between runs or plans. RANK and RANGE frames handle ties consistently by treating peers together.\nMake ordering unique by adding a tie-breaker (ORDER BY salary DESC, id) whenever exact results matter."],
  ['c', "Salary vs department average", "Return `name`, `dept`, `salary` and `dept_avg` (the department’s average salary, rounded to 0 decimals) for every employee.", `SELECT name, dept, salary FROM employees;`, '', `SELECT name, dept, salary, ROUND(AVG(salary) OVER (PARTITION BY dept), 0) AS dept_avg
FROM employees;`],
  ['c', "Share of order", "For every order line return `order_id`, `product_id`, the line amount `amount` (qty × unit_price) and `pct` = the line’s share of its order total in percent, rounded to 1 decimal.", `SELECT order_id, product_id, qty * unit_price AS amount FROM order_items;`, '', `SELECT order_id, product_id, qty * unit_price AS amount,
       ROUND(100.0 * qty * unit_price / SUM(qty * unit_price) OVER (PARTITION BY order_id), 1) AS pct
FROM order_items;`],
  ['c', "Customers’ order counts on every order", "Return every order’s `id`, `customer_id` and `customer_orders` = how many orders that customer has in total, ordered by id.", `SELECT id, customer_id FROM orders ORDER BY id;`, '', `SELECT id, customer_id, COUNT(*) OVER (PARTITION BY customer_id) AS customer_orders
FROM orders
ORDER BY id;`, true],
],

'ranking-functions': [
  ['m', "Salaries 150, 120, 120, 100 ordered DESC. RANK() gives…", ["1, 2, 3, 4", "1, 2, 2, 4", "1, 2, 2, 3", "1, 1, 2, 3"], 1, "Ties share a rank; the next rank skips."],
  ['m', "Same data, DENSE_RANK() gives…", ["1, 2, 2, 3", "1, 2, 2, 4", "1, 2, 3, 4", "1, 1, 1, 2"], 0, "No gaps."],
  ['m', "Same data, ROW_NUMBER() gives…", ["1, 2, 2, 3", "1, 2, 3, 4 (tie order arbitrary unless ORDER BY is unique)", "1, 1, 2, 3", "4, 3, 2, 1"], 1, "Always unique numbers."],
  ['m', "To keep exactly one row per group (de-duplication), use…", ["RANK() = 1", "ROW_NUMBER() = 1 with a deterministic ORDER BY", "DENSE_RANK() = 1", "NTILE(1)"], 1, "RANK can return several rows on ties."],
  ['m', "To return all employees tied for the top salary per department, use…", ["ROW_NUMBER() = 1", "RANK() = 1 (or DENSE_RANK() = 1)", "LIMIT 1", "MAX only"], 1, "Ties all get rank 1."],
  ['m', "`NTILE(4) OVER (ORDER BY salary)` does what?", ["Returns 4 rows", "Splits rows into 4 roughly equal buckets numbered 1–4 (quartiles)", "Ranks top 4", "Averages 4 rows"], 1, "Earlier buckets get the extra rows."],
  ['m', "PERCENT_RANK() is computed as…", ["rank / n", "(rank − 1) / (rows in partition − 1)", "row_number / n", "cume_dist × 100"], 1, "0 for the first row, 1 for the last."],
  ['m', "CUME_DIST() returns…", ["Rank gaps", "Fraction of rows with a value ≤ the current row’s value", "Cumulative sum", "Distance to max"], 1, "Includes ties."],
  ['m', "Top 3 products per category is written as…", ["GROUP BY category LIMIT 3", "ROW_NUMBER() OVER (PARTITION BY category ORDER BY sales DESC) ≤ 3 in an outer query", "ORDER BY LIMIT 3", "HAVING COUNT(*) ≤ 3"], 1, "The canonical top-N per group."],
  ['m', "Why should a ROW_NUMBER() de-duplication ORDER BY end with a unique column?", ["Style", "So the row that survives is deterministic", "Speed", "It is required"], 1, "e.g. ORDER BY updated_at DESC, id DESC."],
  ['m', "Which ranking function would you use for a leaderboard where ties share a place and the next place is skipped (1, 1, 3)?", ["DENSE_RANK", "RANK", "ROW_NUMBER", "NTILE"], 1, "Olympic-style ranking."],
  ['m', "Which for ‘the Nth highest distinct salary’?", ["RANK", "DENSE_RANK = N", "ROW_NUMBER", "NTILE"], 1, "Distinct values without gaps."],
  ['m', "Do ranking functions accept arguments?", ["Yes, the column to rank", "No (except NTILE(n)); the ORDER BY defines ranking", "Only RANK", "Only DENSE_RANK"], 1, "RANK() OVER (ORDER BY x)."],
  ['m', "Ranking without PARTITION BY ranks…", ["Per group", "Across the whole result", "Nothing", "Per page"], 1, "Global ranking."],
  ['m', "Deleting duplicates in MySQL using ROW_NUMBER typically requires…", ["DELETE … WHERE ROW_NUMBER() > 1", "A derived table/CTE of ids with rn > 1, joined or IN-ed in the DELETE", "TRUNCATE", "A trigger"], 1, "Window functions are not allowed in WHERE."],
  ['m', "Before MySQL 8, top-N per group was often done with…", ["Window functions", "User variables (@rn := …) hacks or correlated counts", "INTERSECT", "PIVOT"], 1, "Fragile; replaced by window functions."],
  ['m', "Which index helps `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC)`?", ["(ordered_at)", "(customer_id, ordered_at)", "(status)", "None can"], 1, "Rows can be read pre-sorted."],
  ['m', "Ranking direction is controlled by…", ["The function name", "ORDER BY … ASC/DESC inside OVER", "PARTITION BY", "LIMIT"], 1, "DESC for ‘highest first’."],
  ['m', "With ties, can ROW_NUMBER differ between two runs of the same query?", ["Never", "Yes, if the ORDER BY does not fully determine the order", "Only with indexes", "Only in MySQL 5.7"], 1, "Add a tie-breaker."],
  ['m', "For pagination by rank (page 2 of a leaderboard) you could use…", ["ROW_NUMBER() BETWEEN 11 AND 20 in an outer query", "RANK() = 2", "NTILE(2)", "GROUP BY page"], 0, "Or LIMIT/OFFSET or keyset pagination."],
  ['o', `SELECT name, RANK() OVER (ORDER BY salary DESC) AS r
FROM employees WHERE dept = 'Sales'
ORDER BY r, name;`, ["Lena, 1 | Ines, 2 | Kofi, 2", "Lena, 1 | Ines, 2 | Kofi, 3", "Lena, 1 | Ines, 3 | Kofi, 3", "Ines, 1 | Kofi, 1 | Lena, 3"], 0, "Ines and Kofi tie at 98000."],
  ['o', `SELECT name, DENSE_RANK() OVER (ORDER BY salary DESC) AS r
FROM employees WHERE dept = 'Engineering'
ORDER BY r, name;`, ["Omar, 1 | Mei, 2 | Ravi, 3 | Sara, 4 | Tom, 4", "Omar, 1 | Mei, 2 | Ravi, 3 | Sara, 4 | Tom, 5", "Omar, 1 | Mei, 2 | Ravi, 3 | Sara, 5 | Tom, 5", "Omar, 1 | Ravi, 2 | Mei, 3 | Sara, 4 | Tom, 4"], 0, "Sara and Tom tie at 120000; no gap after."],
  ['o', `SELECT name, RANK() OVER (ORDER BY salary DESC) AS r
FROM employees
ORDER BY r DESC, name
LIMIT 2;`, ["Ines, 8 | Kofi, 8", "Ines, 9 | Kofi, 9", "Kofi, 8 | Ines, 8", "Ines, 7 | Kofi, 7"], 0, "Eight people earn more than or equal… the tie at the bottom shares rank 8."],
  ['o', `SELECT dept, name FROM (
  SELECT dept, name, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id) AS rn
  FROM employees
) t WHERE rn = 1
ORDER BY dept;`, ["Engineering, Omar | Exec, Maya | Sales, Lena", "Engineering, Mei | Exec, Maya | Sales, Lena", "Exec, Maya", "Engineering, Omar | Sales, Lena"], 0, "Top earner per department."],
  ['o', `SELECT name FROM (
  SELECT name, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM employees
) t WHERE r = 2;`, ["Omar", "Lena", "Mei", "Maya"], 0, "Second-highest distinct salary (180000)."],
  ['o', `SELECT name, NTILE(3) OVER (ORDER BY salary DESC, id) AS bucket
FROM employees
ORDER BY bucket, salary DESC, id
LIMIT 4;`, ["Maya, 1 | Omar, 1 | Lena, 1 | Mei, 2", "Maya, 1 | Omar, 1 | Lena, 2 | Mei, 2", "Maya, 1 | Omar, 2 | Lena, 3 | Mei, 1", "Maya, 1 | Omar, 1 | Lena, 1 | Mei, 1"], 0, "9 rows into 3 buckets of 3."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT customer_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id) AS rn
  FROM orders
) t WHERE rn = 1;`, ["5", "8", "6", "1"], 0, "One latest order per customer who ordered."],
  ['o', `SELECT id FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id) AS rn
  FROM orders
) t WHERE rn = 1
ORDER BY id;`, ["104 | 105 | 106 | 107 | 108", "101 | 103 | 104 | 106 | 108", "107 | 105 | 104 | 106 | 108", "102 | 105 | 106 | 107 | 108"], 0, "Latest order per customer: Ada 107, Grace 105, Alan 104, Katherine 106, Linus 108."],
  ['o', `SELECT name, ROUND(PERCENT_RANK() OVER (ORDER BY price), 2) AS pr
FROM products
ORDER BY price
LIMIT 3;`, ["USB-C cable, 0 | Plant pot, 0.17 | Desk lamp, 0.33", "USB-C cable, 0.14 | Plant pot, 0.29 | Desk lamp, 0.43", "USB-C cable, 1 | Plant pot, 2 | Desk lamp, 3", "USB-C cable, 0 | Plant pot, 0.14 | Desk lamp, 0.29"], 0, "(rank − 1) / (7 − 1)."],
  ['o', `SELECT name, ROUND(CUME_DIST() OVER (ORDER BY salary), 2) AS cd
FROM employees WHERE dept = 'Sales'
ORDER BY salary, name;`, ["Ines, 0.67 | Kofi, 0.67 | Lena, 1", "Ines, 0.33 | Kofi, 0.67 | Lena, 1", "Ines, 0 | Kofi, 0 | Lena, 1", "Ines, 0.5 | Kofi, 0.5 | Lena, 1"], 0, "Two of three rows have salary ≤ 98000."],
  ['o', `SELECT category, name FROM (
  SELECT category, name, RANK() OVER (PARTITION BY category ORDER BY price) AS r
  FROM products
) t WHERE r = 1
ORDER BY category;`, ["decor, Plant pot | electronics, USB-C cable | furniture, Office chair | lighting, Desk lamp", "electronics, USB-C cable | furniture, Office chair", "decor, Plant pot | electronics, Mechanical keyboard | furniture, Office chair | lighting, Desk lamp", "decor, Plant pot"], 0, "Cheapest product in each category."],
  ['o', `SELECT o.customer_id, SUM(oi.qty * oi.unit_price) AS spend,
       RANK() OVER (ORDER BY SUM(oi.qty * oi.unit_price) DESC) AS r
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.customer_id
ORDER BY r
LIMIT 3;`, ["1, 1030.3, 1 | 4, 787.9, 2 | 2, 755, 3", "2, 755, 1 | 1, 1030.3, 2 | 4, 787.9, 3", "1, 1030.3, 1 | 2, 755, 2 | 4, 787.9, 3", "4, 787.9, 1 | 1, 1030.3, 2 | 2, 755, 3"], 0, "Ranking grouped results: windows run after GROUP BY."],
  ['t', "Explain ROW_NUMBER, RANK and DENSE_RANK with tied values, and when to use each.", "For ordered values 150, 120, 120, 100: ROW_NUMBER gives 1, 2, 3, 4 (ties broken arbitrarily unless the ORDER BY is unique); RANK gives 1, 2, 2, 4 (ties share a rank, then a gap); DENSE_RANK gives 1, 2, 2, 3 (no gap).\nUse ROW_NUMBER to pick exactly one row (de-duplication, latest per group, pagination); RANK for competition-style places; DENSE_RANK for ‘Nth distinct value’ questions such as the second-highest salary."],
  ['t', "Write the canonical top-N-per-group query and explain how ties are handled.", "WITH r AS (SELECT p.*, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, id) AS rn FROM products p) SELECT * FROM r WHERE rn <= 3.\nROW_NUMBER returns exactly 3 per category, breaking ties by id. Replace it with RANK() to include all rows tied at the boundary (possibly more than 3), or DENSE_RANK() for the top 3 distinct prices. The filter must be in the outer query because window functions are not allowed in WHERE."],
  ['t', "How do you delete duplicate rows in MySQL 8 keeping the newest one per key?", "Number the rows per key, newest first, and delete those numbered above 1:\nDELETE FROM users WHERE id IN (SELECT id FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at DESC, id DESC) AS rn FROM users) t WHERE rn > 1).\nThe extra derived table avoids MySQL error 1093. Run the inner SELECT first to review, do it in a transaction, and add a UNIQUE index afterwards so duplicates cannot return."],
  ['t', "What do NTILE, PERCENT_RANK and CUME_DIST compute? Give a use for each.", "NTILE(n) splits ordered rows into n buckets as evenly as possible (first buckets get one extra row when not divisible): quartiles or deciles of customers by spend for segmentation.\nPERCENT_RANK = (rank − 1) / (n − 1), from 0 to 1: relative standing ignoring ties’ size. CUME_DIST = fraction of rows with value ≤ current, in (0, 1]: ‘this salary is at or above 67% of salaries’. Use them for percentiles and distribution analysis."],
  ['t', "Why must the ORDER BY of ROW_NUMBER be deterministic for de-duplication or pagination?", "If two rows tie on the ORDER BY columns, which gets row number 1 depends on physical order and the plan. A rerun, a new index or a different MySQL version can pick the other row: de-duplication keeps a different record, pagination shows a row on two pages or none.\nAppend a unique column (id) as a final tie-breaker."],
  ['t', "How did people do top-N per group in MySQL 5.7, and why are window functions better?", "With user variables: ORDER BY grp, score and @rn := IF(@g = grp, @rn + 1, 1), @g := grp in the SELECT list, relying on undocumented evaluation order (deprecated in 8.0), or with correlated COUNT subqueries (O(n²)), or self joins with GROUP BY/HAVING.\nWindow functions are standard, declarative, deterministic with a proper ORDER BY, handle ties explicitly, and run in one sort per partition."],
  ['t', "Can you rank aggregated results? Show how.", "Yes, window functions are evaluated after GROUP BY, so they can take aggregates as their ordering: SELECT customer_id, SUM(amount) AS spend, RANK() OVER (ORDER BY SUM(amount) DESC) AS r FROM orders … GROUP BY customer_id.\nTo keep only the top 3 spenders, wrap it and filter r <= 3 outside."],
  ['t', "What index helps a ROW_NUMBER() OVER (PARTITION BY a ORDER BY b) query, and when does it help?", "An index on (a, b) (with matching direction, or descending index in MySQL 8 for DESC) can deliver rows already grouped and ordered, letting MySQL avoid a sort for the window, and, combined with a filter rn = 1 written as a lateral or correlated top-1, avoid reading whole partitions.\nIf the query also filters or joins, the optimizer may still sort; check EXPLAIN FORMAT=TREE."],
  ['t', "How would you find the second-highest salary overall, and what about when it does not exist?", "With DENSE_RANK: SELECT DISTINCT salary FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM employees) t WHERE r = 2. Or classic: SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees).\nIf there is no second distinct salary, the DENSE_RANK query returns no rows and the MAX version returns NULL. Interview variants expect NULL, so wrap: SELECT (SELECT … LIMIT 1) AS second_highest."],
  ['t', "Explain how RANK() handles ties in a leaderboard and how to show ‘T-2’ style places.", "RANK gives tied rows the same rank and skips the following ranks (1, 2, 2, 4). To mark ties, compute COUNT(*) OVER (PARTITION BY score) as the tie size and prefix 'T-' when it is above 1: CONCAT(IF(COUNT(*) OVER (PARTITION BY score) > 1, 'T-', ''), RANK() OVER (ORDER BY score DESC)).\nSort the output by rank and then by a secondary key (name) for display stability."],
  ['c', "Latest order per customer", "Return `customer_id`, `id` and `ordered_at` of each customer’s **most recent** order, using ROW_NUMBER.", `SELECT customer_id, id, ordered_at FROM orders;`, '', `SELECT customer_id, id, ordered_at FROM (
  SELECT customer_id, id, ordered_at,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id DESC) AS rn
  FROM orders
) t WHERE rn = 1;`],
  ['c', "Two most expensive per category", "Return `category`, `name` and `price` of the **two most expensive products in each category** (fewer if the category is smaller).", `SELECT category, name, price FROM products ORDER BY price DESC LIMIT 2;`, '', `SELECT category, name, price FROM (
  SELECT category, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, id) AS rn
  FROM products
) t WHERE rn <= 2;`],
  ['c', "Salary ranks with ties", "Return `name`, `salary`, and both `rnk` (RANK) and `dense` (DENSE_RANK) by salary **descending** over all employees, ordered by salary descending then name.", `SELECT name, salary FROM employees ORDER BY salary DESC;`, '', `SELECT name, salary,
       RANK() OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense
FROM employees
ORDER BY salary DESC, name;`, true],
],

'running-totals-frames': [
  ['m', "The default frame for `SUM(x) OVER (ORDER BY d)` is…", ["The whole partition", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "ROWS BETWEEN 1 PRECEDING AND CURRENT ROW", "Only the current row"], 1, "Peers (equal d) are included."],
  ['m', "ROWS vs RANGE frames differ in…", ["Nothing", "ROWS counts physical rows; RANGE uses value distance and includes all peers with equal ORDER BY values", "RANGE is faster", "ROWS requires numbers"], 1, "Ties make them differ."],
  ['m', "A 3-row moving average frame is…", ["ROWS BETWEEN 3 PRECEDING AND CURRENT ROW", "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW", "RANGE 3", "ROWS 1 FOLLOWING"], 1, "Two before plus the current row."],
  ['m', "Why can a running total with RANGE jump by more than one row’s value?", ["Bug", "Rows with the same ORDER BY value are peers and all included at once", "NULLs", "Rounding"], 1, "Use ROWS or a unique ORDER BY."],
  ['m', "`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` covers…", ["One row", "The whole partition", "Previous rows only", "Nothing"], 1, "Same as no ORDER BY for aggregates."],
  ['m', "Which frame is needed for LAST_VALUE to return the partition’s last value?", ["The default", "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", "ROWS CURRENT ROW", "RANGE 1 PRECEDING"], 1, "The default frame ends at the current row."],
  ['m', "Running total per customer needs…", ["GROUP BY", "PARTITION BY customer_id ORDER BY ordered_at", "ORDER BY only", "A self join"], 1, "Restart per customer."],
  ['m', "Can RANGE frames use INTERVAL in MySQL (e.g. last 7 days)?", ["No", "Yes: RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW with a date ORDER BY", "Only ROWS", "Only in PostgreSQL"], 1, "Value-based windows over time."],
  ['m', "Moving average with fewer than N previous rows (first rows)…", ["Errors", "Averages the rows available in the frame", "Returns NULL", "Uses zeros"], 1, "Filter or flag early rows if needed."],
  ['m', "`FIRST_VALUE(price) OVER (PARTITION BY category ORDER BY price)` returns…", ["The most expensive", "The cheapest price in the category", "NULL", "The current price"], 1, "First row of the ordered frame."],
  ['m', "`NTH_VALUE(x, 2)` returns…", ["The 2nd row’s x within the frame", "x × 2", "The 2nd partition", "The second distinct value"], 0, "NULL if the frame has fewer rows."],
  ['m', "Which is cheaper for a running total in MySQL 8?", ["Correlated subquery", "SUM() OVER (ORDER BY … ROWS UNBOUNDED PRECEDING)", "Self join with GROUP BY", "Stored procedure loop"], 1, "One pass after sorting."],
  ['m', "A cumulative percentage (Pareto) is…", ["SUM(x) / COUNT", "SUM(x) OVER (ORDER BY x DESC ROWS UNBOUNDED PRECEDING) / SUM(x) OVER ()", "AVG(x)", "RANK(x)"], 1, "Running share of the total."],
  ['m', "Frame shorthand `ROWS 2 PRECEDING` means…", ["BETWEEN 2 PRECEDING AND 2 FOLLOWING", "BETWEEN 2 PRECEDING AND CURRENT ROW", "Only the row 2 before", "Error"], 1, "Start only; end defaults to CURRENT ROW."],
  ['m', "Do frames apply to ranking functions like ROW_NUMBER?", ["Yes", "No: ranking and LAG/LEAD ignore the frame", "Only RANGE", "Only ROWS"], 1, "Frames matter for aggregates and FIRST/LAST/NTH_VALUE."],
  ['m', "A centred 3-row moving average frame is…", ["ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING", "ROWS 3 PRECEDING", "RANGE CURRENT ROW", "ROWS UNBOUNDED"], 0, "One before, current, one after."],
  ['m', "Running total that resets each month needs…", ["PARTITION BY the month (e.g. DATE_FORMAT(d, '%Y-%m')) ORDER BY d", "GROUP BY month", "Two queries", "A trigger"], 0, "Partition restarts the sum."],
  ['m', "Why sort the final output by the same key as the window ORDER BY when showing running totals?", ["Required", "Readers expect totals to grow down the page; window order does not control output order", "Speed", "To avoid NULLs"], 1, "Add a query ORDER BY."],
  ['m', "EXCLUDE CURRENT ROW in frames is supported by MySQL?", ["Yes", "No (PostgreSQL supports EXCLUDE options)", "Only for RANGE", "Only for AVG"], 1, "Use SUM(...) - x as a workaround."],
  ['m', "With `RANGE BETWEEN 100 PRECEDING AND CURRENT ROW` ordered by price, the frame holds…", ["The previous 100 rows", "Rows whose price is within 100 below the current price (and peers)", "Prices above 100", "100 rows"], 1, "Value distance, not row count."],
  ['o', `SELECT id, SUM(id) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS run
FROM customers
ORDER BY id;`, ["1, 1 | 2, 3 | 3, 6 | 4, 10 | 5, 15 | 6, 21", "1, 1 | 2, 2 | 3, 3 | 4, 4 | 5, 5 | 6, 6", "1, 21 | 2, 21 | 3, 21 | 4, 21 | 5, 21 | 6, 21", "1, 1 | 2, 3 | 3, 5 | 4, 7 | 5, 9 | 6, 11"], 0, "Cumulative sum."],
  ['o', `SELECT id, SUM(id) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS s
FROM customers
ORDER BY id;`, ["1, 1 | 2, 3 | 3, 5 | 4, 7 | 5, 9 | 6, 11", "1, 1 | 2, 3 | 3, 6 | 4, 10 | 5, 15 | 6, 21", "1, 3 | 2, 5 | 3, 7 | 4, 9 | 5, 11 | 6, 6", "1, 2 | 2, 4 | 3, 6 | 4, 8 | 5, 10 | 6, 12"], 0, "A sliding window of two rows."],
  ['o', `SELECT name, salary, SUM(salary) OVER (ORDER BY salary) AS s
FROM employees WHERE dept = 'Sales'
ORDER BY salary, name;`, ["Ines, 98000, 196000 | Kofi, 98000, 196000 | Lena, 150000, 346000", "Ines, 98000, 98000 | Kofi, 98000, 196000 | Lena, 150000, 346000", "Ines, 98000, 346000 | Kofi, 98000, 346000 | Lena, 150000, 346000", "Ines, 98000, 98000 | Kofi, 98000, 98000 | Lena, 150000, 248000"], 0, "Default RANGE frame: tied peers are added together."],
  ['o', `SELECT name, salary, SUM(salary) OVER (ORDER BY salary ROWS UNBOUNDED PRECEDING) AS s
FROM employees WHERE dept = 'Sales'
ORDER BY s;`, ["Ines, 98000, 98000 | Kofi, 98000, 196000 | Lena, 150000, 346000", "Ines, 98000, 196000 | Kofi, 98000, 196000 | Lena, 150000, 346000", "Kofi, 98000, 98000 | Ines, 98000, 196000 | Lena, 150000, 346000", "Lena, 150000, 150000 | Ines, 98000, 248000 | Kofi, 98000, 346000"], 0, "ROWS adds one row at a time (Ines first here because of the stored order of ties; add a tie-breaker in real code)."],
  ['o', `SELECT order_id, total, ROUND(AVG(total) OVER (ORDER BY order_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma3
FROM (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) t
ORDER BY order_id
LIMIT 3;`, ["101, 558.8, 558.8 | 102, 156.5, 357.65 | 103, 683, 466.1", "101, 558.8, 186.27 | 102, 156.5, 238.43 | 103, 683, 466.1", "101, 558.8, 466.1 | 102, 156.5, 466.1 | 103, 683, 466.1", "101, 558.8, 558.8 | 102, 156.5, 156.5 | 103, 683, 683"], 0, "First rows average what is available."],
  ['o', `SELECT category, name, FIRST_VALUE(name) OVER (PARTITION BY category ORDER BY price) AS cheapest
FROM products WHERE category = 'electronics'
ORDER BY price;`, ["electronics, USB-C cable, USB-C cable | electronics, Mechanical keyboard, USB-C cable | electronics, 27\" monitor, USB-C cable", "electronics, USB-C cable, USB-C cable | electronics, Mechanical keyboard, Mechanical keyboard | electronics, 27\" monitor, 27\" monitor", "electronics, USB-C cable, 27\" monitor | electronics, Mechanical keyboard, 27\" monitor | electronics, 27\" monitor, 27\" monitor", "USB-C cable"], 0, "FIRST_VALUE looks at the start of the frame."],
  ['o', `SELECT name, LAST_VALUE(name) OVER (ORDER BY price) AS lv
FROM products WHERE category = 'furniture'
ORDER BY price;`, ["Office chair, Office chair | Standing desk, Standing desk", "Office chair, Standing desk | Standing desk, Standing desk", "Office chair, Office chair | Standing desk, Office chair", "Office chair, NULL | Standing desk, NULL"], 0, "The default frame ends at the current row, so LAST_VALUE is the row itself."],
  ['o', `SELECT name, LAST_VALUE(name) OVER (ORDER BY price
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS lv
FROM products WHERE category = 'furniture'
ORDER BY price;`, ["Office chair, Standing desk | Standing desk, Standing desk", "Office chair, Office chair | Standing desk, Standing desk", "Office chair, Office chair | Standing desk, Office chair", "Standing desk, Standing desk"], 0, "With the full frame, the last value is the most expensive."],
  ['o', `SELECT id, ordered_at, SUM(1) OVER (PARTITION BY customer_id ORDER BY ordered_at) AS nth
FROM orders WHERE customer_id = 1
ORDER BY ordered_at;`, ["101, 2025-06-01 10:15:00, 1 | 102, 2025-06-20 18:40:00, 2 | 107, 2025-08-03 08:20:00, 3", "101, 2025-06-01 10:15:00, 3 | 102, 2025-06-20 18:40:00, 3 | 107, 2025-08-03 08:20:00, 3", "101, 2025-06-01 10:15:00, 1 | 102, 2025-06-20 18:40:00, 1 | 107, 2025-08-03 08:20:00, 1", "107, 2025-08-03 08:20:00, 1"], 0, "A running count per customer."],
  ['o', `SELECT name, NTH_VALUE(name, 2) OVER (ORDER BY salary DESC
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS second
FROM employees
ORDER BY salary DESC, name
LIMIT 1;`, ["Maya, Omar", "Maya, Maya", "Maya, NULL", "Omar, Lena"], 0, "The second row of the whole ordered frame."],
  ['o', `SELECT d, amt, SUM(amt) OVER (PARTITION BY m ORDER BY d) AS mtd FROM (
  SELECT DATE(ordered_at) AS d, DATE_FORMAT(ordered_at, '%Y-%m') AS m, id AS amt FROM orders
) t
WHERE m = '2025-07'
ORDER BY d;`, ["2025-07-02, 104, 104 | 2025-07-15, 105, 209 | 2025-07-16, 106, 315", "2025-07-02, 104, 104 | 2025-07-15, 105, 105 | 2025-07-16, 106, 106", "2025-07-02, 104, 315 | 2025-07-15, 105, 315 | 2025-07-16, 106, 315", "2025-07-02, 104, 104 | 2025-07-15, 105, 209"], 0, "A month-to-date sum resets per month (here summing order ids as a stand-in amount)."],
  ['o', `SELECT price, SUM(price) OVER (ORDER BY price RANGE BETWEEN 100 PRECEDING AND CURRENT ROW) AS near
FROM products
ORDER BY price
LIMIT 4;`, ["12.5, 12.5 | 18, 30.5 | 39.9, 70.4 | 119, 189.4", "12.5, 12.5 | 18, 30.5 | 39.9, 70.4 | 119, 119", "12.5, 12.5 | 18, 30.5 | 39.9, 70.4 | 119, 158.9", "12.5, 12.5 | 18, 18 | 39.9, 39.9 | 119, 119"], 2, "For 119 the frame holds prices from 19 to 119: only 39.90 and 119. For 39.90 it holds everything from −60.10 up."],
  ['t', "Explain the difference between ROWS and RANGE frames with an example involving ties.", "ROWS counts physical rows: ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW adds rows one by one, so two rows with equal ORDER BY values get different running totals (in arbitrary order).\nRANGE works on ORDER BY values: CURRENT ROW includes all peers with the same value, and offsets like 100 PRECEDING mean ‘values within 100 below’. With ties (two salaries of 98000), the default RANGE running sum shows the combined total on both rows. Use ROWS with a unique tie-breaker for row-by-row running totals, RANGE for value-based windows (last 7 days)."],
  ['t', "Why does LAST_VALUE often seem broken, and how do you fix it?", "With ORDER BY in the window and no explicit frame, the default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, so the ‘last’ row of the frame is the current row (or its last peer). LAST_VALUE then returns the current value.\nSpecify the full frame: ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING, or use FIRST_VALUE with the opposite sort order."],
  ['t', "How would you compute a 7-day moving average of daily revenue in MySQL, including days without sales?", "First build daily revenue with a calendar (recursive CTE or calendar table) LEFT JOINed to orders so every day exists with 0. Then: AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).\nWith gaps filled, ROWS 6 PRECEDING equals 7 calendar days. Without filling gaps, use RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW on the date column, which is value-based. Flag the first 6 days, where fewer than 7 days are averaged."],
  ['t', "What is a Pareto (cumulative share) analysis and how do window frames compute it?", "Sort items by contribution descending and compute each item’s cumulative share of the total, to find, for example, the products making up 80% of revenue.\nSELECT name, revenue, SUM(revenue) OVER (ORDER BY revenue DESC, id ROWS UNBOUNDED PRECEDING) / SUM(revenue) OVER () AS cum_share FROM …. The running sum uses a ROWS frame with a tie-breaker; the denominator is a whole-result window."],
  ['t', "How do running totals per group that reset by period work?", "PARTITION BY the group and the period, ORDER BY time: SUM(amount) OVER (PARTITION BY customer_id, DATE_FORMAT(ordered_at, '%Y-%m') ORDER BY ordered_at ROWS UNBOUNDED PRECEDING).\nEach (customer, month) partition starts again at zero, producing month-to-date totals. For year-to-date use the year; for fiscal periods, a calendar table column."],
  ['t', "Explain FIRST_VALUE, LAST_VALUE and NTH_VALUE and their relationship to the frame.", "They return the value of an expression from the first, last or n-th row of the current frame, not of the partition. With the default frame (ending at the current row), FIRST_VALUE gives the partition’s first row (fine), LAST_VALUE gives the current row, and NTH_VALUE(x, n) is NULL until the frame has n rows.\nSpecify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to make them partition-wide. FROM LAST and IGNORE NULLS options exist in the standard; MySQL supports FROM FIRST/LAST and RESPECT NULLS only."],
  ['t', "Why are running totals with correlated subqueries slow, and how do window functions fix it?", "A correlated running total sums all earlier rows for each row: O(n²) row reads, catastrophic on large tables.\nWindow functions sort once (O(n log n)) and update the running sum incrementally as they move through the partition (O(n)), keeping only the frame state in memory. For sliding frames, MySQL adds the entering row and removes the leaving one when the function allows it (SUM, COUNT, AVG)."],
  ['t', "How do you compute a running balance from debits and credits?", "Turn each movement into a signed amount and sum it in time order per account: SUM(CASE WHEN type = 'credit' THEN amount ELSE -amount END) OVER (PARTITION BY account_id ORDER BY created_at, id ROWS UNBOUNDED PRECEDING) AS balance.\nThe id tie-breaker gives a deterministic order for movements with the same timestamp. For very large ledgers, store periodic snapshots and sum only movements after the last snapshot."],
  ['t', "What frame does an aggregate window use when there is no ORDER BY, and why does that matter?", "Without ORDER BY the frame is the entire partition, so SUM(x) OVER (PARTITION BY g) gives the group total on every row. Adding ORDER BY changes the default frame to cumulative (RANGE UNBOUNDED PRECEDING to CURRENT ROW), so the same SUM becomes a running total.\nThis surprise breaks percentage-of-total calculations when someone adds ORDER BY for ‘neatness’. Be explicit about frames whenever ORDER BY is present."],
  ['t', "How would you detect when a running total first exceeds a threshold, e.g. the order that took a customer past 1000 in spend?", "Compute the running total per customer in a CTE: SUM(total) OVER (PARTITION BY customer_id ORDER BY ordered_at, id ROWS UNBOUNDED PRECEDING) AS running, together with LAG(running) or running − total as the previous value.\nThen select rows where running >= 1000 AND running − total < 1000: the order that crossed the threshold. This is one pass, unlike a correlated search."],
  ['c', "Running revenue", "Using order totals, return each order’s `id`, `ordered_at`, `total` and `running` = cumulative revenue in time order.", `WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id)
SELECT o.id, o.ordered_at, t.total
FROM orders o JOIN t ON t.order_id = o.id
ORDER BY o.ordered_at;`, '', `WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id)
SELECT o.id, o.ordered_at, t.total,
       SUM(t.total) OVER (ORDER BY o.ordered_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running
FROM orders o JOIN t ON t.order_id = o.id
ORDER BY o.ordered_at;`, true],
  ['c', "Running total per customer", "Return `customer_id`, order `id` and `nth` = the order’s sequence number for that customer (1 for the first order in time), ordered by customer then time.", `SELECT customer_id, id FROM orders ORDER BY customer_id, ordered_at;`, '', `SELECT customer_id, id,
       COUNT(*) OVER (PARTITION BY customer_id ORDER BY ordered_at ROWS UNBOUNDED PRECEDING) AS nth
FROM orders
ORDER BY customer_id, ordered_at;`, true],
  ['c', "Cheapest and priciest in category", "Return each product’s `name`, `category`, `cheapest` and `priciest` = names of the cheapest and most expensive product in its category.", `SELECT name, category FROM products;`, '', `SELECT name, category,
  FIRST_VALUE(name) OVER (PARTITION BY category ORDER BY price) AS cheapest,
  LAST_VALUE(name) OVER (PARTITION BY category ORDER BY price
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS priciest
FROM products;`],
],

'lag-lead-gaps': [
  ['m', "`LAG(x)` returns…", ["The next row’s x", "The previous row’s x in the window order", "The first x", "x − 1"], 1, "NULL for the first row unless a default is given."],
  ['m', "`LEAD(x, 2, 0)` returns…", ["x + 2", "x from two rows ahead, or 0 if there is none", "The 2nd value", "x from two rows back"], 1, "Offset and default."],
  ['m', "Do LAG/LEAD use the window frame?", ["Yes", "No: they use the partition and order only", "Only ROWS", "Only RANGE"], 1, "Offsets are relative to the current row."],
  ['m', "Change from the previous month is…", ["x − LEAD(x)", "x − LAG(x) OVER (ORDER BY month)", "SUM(x)", "x / COUNT"], 1, "Month-over-month difference."],
  ['m', "Days between consecutive orders of a customer use…", ["DATEDIFF(ordered_at, LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at))", "MAX − MIN", "COUNT", "LEAD only"], 0, "Partition per customer."],
  ['m', "What is a ‘gaps and islands’ problem?", ["Missing indexes", "Finding runs of consecutive values (islands) and missing ranges (gaps) in a sequence", "Disk fragmentation", "NULL handling"], 1, "Streaks, sessions, availability ranges."],
  ['m', "The classic island trick for consecutive integers is…", ["id − ROW_NUMBER() OVER (ORDER BY id) is constant within each island", "SUM(id)", "id / 2", "DENSE_RANK only"], 0, "Group by that difference."],
  ['m', "Sessionization (new session after 30 minutes idle) uses…", ["GROUP BY user", "A flag when time since LAG(ts) > 30 min, then a running SUM of flags as session id", "NTILE", "DISTINCT"], 1, "Start-of-group flags + running sum."],
  ['m', "LAG on the first row of a partition without a default returns…", ["0", "NULL", "The same row", "Error"], 1, "Provide a default or handle NULL."],
  ['m', "Which detects gaps in invoice numbers?", ["COUNT(*)", "LEAD(no) OVER (ORDER BY no) − no > 1", "MAX(no)", "RANK"], 1, "Each gap starts after the current number."],
  ['m', "Consecutive-day streaks with dates use…", ["date − INTERVAL ROW_NUMBER() DAY as the group key", "SUM(date)", "date / ROW_NUMBER", "LEAD only"], 0, "Constant for consecutive days."],
  ['m', "With duplicate dates per user, the streak trick should use…", ["ROW_NUMBER", "DENSE_RANK (or deduplicate dates first)", "NTILE", "COUNT"], 1, "Duplicates would break the arithmetic."],
  ['m', "Comparing each order with the customer’s first order uses…", ["LAG", "FIRST_VALUE(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)", "LEAD", "MIN without OVER"], 1, "Or MIN(...) OVER (PARTITION BY customer_id)."],
  ['m', "Why is LAG better than a self join for ‘previous row’?", ["It is not", "One sorted pass; no need to find the max earlier row per row", "It uses less memory always", "It works without ORDER BY"], 1, "Simpler and O(n log n)."],
  ['m', "Detecting status changes in a history table uses…", ["status <> LAG(status) OVER (PARTITION BY entity ORDER BY changed_at)", "COUNT(status)", "DISTINCT status", "GROUP BY status"], 0, "Change-point detection."],
  ['m', "The end of an island can be found with…", ["MIN", "MAX of the island’s values when grouping by the island key", "LAG only", "NTILE"], 1, "GROUP BY island → MIN start, MAX end."],
  ['m', "LEAD(x) on the last row returns…", ["The first row", "NULL (or the default)", "0", "x"], 1, "No following row."],
  ['m', "Year-over-year growth % is…", ["(x − LAG(x)) / LAG(x) × 100 ordered by year", "x / SUM(x)", "RANK(x)", "x − LEAD(x)"], 0, "Guard against zero with NULLIF."],
  ['m', "Can LAG take an offset larger than 1?", ["No", "Yes: LAG(x, 3) looks three rows back", "Only LEAD", "Only with frames"], 1, "Offsets must be non-negative constants."],
  ['m', "In MySQL 8, LAG/LEAD support IGNORE NULLS?", ["Yes", "No (only RESPECT NULLS)", "Only LEAD", "Only in 8.4"], 1, "Workarounds use MAX over a running group."],
  ['o', `SELECT id, LAG(id) OVER (ORDER BY id) AS prev, LEAD(id) OVER (ORDER BY id) AS nxt
FROM orders WHERE id <= 103
ORDER BY id;`, ["101, NULL, 102 | 102, 101, 103 | 103, 102, NULL", "101, 102, NULL | 102, 103, 101 | 103, NULL, 102", "101, 101, 102 | 102, 101, 103 | 103, 102, 103", "101, NULL, NULL | 102, 101, 103 | 103, 102, NULL"], 0, "Previous and next in order."],
  ['o', `SELECT id, DATEDIFF(ordered_at, LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)) AS gap
FROM orders WHERE customer_id = 1
ORDER BY ordered_at;`, ["101, NULL | 102, 19 | 107, 44", "101, 0 | 102, 19 | 107, 44", "101, NULL | 102, 19 | 107, 63", "101, 19 | 102, 44 | 107, NULL"], 0, "Days since Ada’s previous order."],
  ['o', `SELECT name, salary - LAG(salary, 1, salary) OVER (ORDER BY salary DESC, id) AS drop_from_prev
FROM employees
ORDER BY salary DESC, id
LIMIT 3;`, ["Maya, 0 | Omar, -70000 | Lena, -30000", "Maya, NULL | Omar, -70000 | Lena, -30000", "Maya, 0 | Omar, 70000 | Lena, 30000", "Maya, 250000 | Omar, -70000 | Lena, -30000"], 0, "The default (the row’s own salary) turns the first difference into 0."],
  ['o', `WITH s(n) AS (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 5
                 UNION ALL SELECT 6 UNION ALL SELECT 9)
SELECT MIN(n), MAX(n) FROM (
  SELECT n, n - ROW_NUMBER() OVER (ORDER BY n) AS grp FROM s
) t GROUP BY grp ORDER BY MIN(n);`, ["1, 3 | 5, 6 | 9, 9", "1, 9", "1, 3 | 5, 9", "1, 2 | 3, 5 | 6, 9"], 0, "Islands of consecutive numbers."],
  ['o', `WITH s(n) AS (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 5
                 UNION ALL SELECT 6 UNION ALL SELECT 9)
SELECT n + 1 AS gap_start, nxt - 1 AS gap_end FROM (
  SELECT n, LEAD(n) OVER (ORDER BY n) AS nxt FROM s
) t WHERE nxt - n > 1
ORDER BY n;`, ["4, 4 | 7, 8", "3, 5 | 6, 9", "4, 5 | 7, 9", "4, 4"], 0, "Gaps: the missing ranges between islands."],
  ['o', `SELECT id, status, LAG(status) OVER (ORDER BY id) AS prev
FROM orders WHERE customer_id = 2
ORDER BY id;`, ["103, shipped, NULL | 105, pending, shipped", "103, shipped, pending | 105, pending, NULL", "103, NULL, shipped | 105, shipped, pending", "105, pending, shipped"], 0, "Previous order of Grace."],
  ['o', `WITH m AS (
  SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS rev
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY month
)
SELECT month, rev, rev - LAG(rev) OVER (ORDER BY month) AS change
FROM m ORDER BY month;`, ["2025-06, 1398.3, NULL | 2025-07, 1108.9, -289.4 | 2025-08, 565.5, -543.4", "2025-06, 1398.3, 0 | 2025-07, 1108.9, -289.4 | 2025-08, 565.5, -543.4", "2025-06, 1398.3, NULL | 2025-07, 1108.9, 289.4 | 2025-08, 565.5, 543.4", "2025-06, 1398.3, NULL | 2025-07, 1108.9, -289.4"], 0, "Month-over-month change."],
  ['o', `WITH e(user_id, ts) AS (
  SELECT 1, '2025-01-01 10:00:00' UNION ALL SELECT 1, '2025-01-01 10:10:00'
  UNION ALL SELECT 1, '2025-01-01 11:30:00' UNION ALL SELECT 1, '2025-01-01 11:35:00'
  UNION ALL SELECT 1, '2025-01-01 13:00:00'
)
SELECT COUNT(DISTINCT sid) FROM (
  SELECT ts, SUM(new_s) OVER (ORDER BY ts ROWS UNBOUNDED PRECEDING) AS sid FROM (
    SELECT ts, CASE WHEN TIMESTAMPDIFF(MINUTE, LAG(ts) OVER (ORDER BY ts), ts) <= 30 THEN 0 ELSE 1 END AS new_s
    FROM e
  ) x
) y;`, ["3", "5", "2", "1"], 0, "Sessions split by gaps over 30 minutes: 10:00–10:10, 11:30–11:35, 13:00."],
  ['o', `WITH d(day) AS (SELECT '2025-03-01' UNION ALL SELECT '2025-03-02' UNION ALL SELECT '2025-03-03'
                  UNION ALL SELECT '2025-03-05' UNION ALL SELECT '2025-03-06')
SELECT MAX(len) FROM (
  SELECT COUNT(*) AS len FROM (
    SELECT day, DATE_SUB(day, INTERVAL ROW_NUMBER() OVER (ORDER BY day) DAY) AS grp FROM d
  ) t GROUP BY grp
) s;`, ["3", "2", "5", "1"], 0, "Longest streak of consecutive days."],
  ['o', `SELECT id, LEAD(ordered_at, 1, 'none') OVER (PARTITION BY customer_id ORDER BY ordered_at) AS next_order
FROM orders WHERE customer_id IN (3, 4)
ORDER BY id;`, ["104, none | 106, none", "104, NULL | 106, NULL", "104, 2025-07-16 16:45:00 | 106, none", "104, none | 106, 2025-07-02 14:30:00"], 0, "Each partition has one row, so LEAD falls back to the default."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT status, LAG(status) OVER (ORDER BY ordered_at) AS prev FROM orders
) t WHERE status <> prev;`, ["6", "7", "5", "4"], 1, "In time order every consecutive pair differs (shipped, paid, shipped, cancelled, pending, paid, shipped, paid): 7 changes. The first row has no previous and is UNKNOWN."],
  ['o', `SELECT name, salary, ROUND(100.0 * (salary - LAG(salary) OVER (ORDER BY salary)) / LAG(salary) OVER (ORDER BY salary), 1) AS pct
FROM employees WHERE dept = 'Engineering' AND salary > 130000
ORDER BY salary;`, ["Ravi, 140000, NULL | Mei, 145000, 3.6 | Omar, 180000, 24.1", "Ravi, 140000, 0 | Mei, 145000, 3.6 | Omar, 180000, 24.1", "Ravi, 140000, NULL | Mei, 145000, 5000 | Omar, 180000, 35000", "Ravi, 140000, NULL | Mei, 145000, 3.4 | Omar, 180000, 19.4"], 0, "Growth relative to the previous row."],
  ['t', "Explain LAG and LEAD and give two practical uses.", "LAG(expr, offset, default) returns expr from the row offset positions before the current row within the partition and window order; LEAD looks ahead. Missing rows give the default (NULL if omitted). They ignore frames.\nUses: period-over-period change (revenue − LAG(revenue)), time between events per user (DATEDIFF with LAG of the timestamp), detecting status changes, and pairing start/end events (LEAD of the next event time as the end of the current state)."],
  ['t', "Explain the ‘gaps and islands’ technique using ROW_NUMBER.", "For a sorted sequence of integers (or dates), consecutive values increase by 1, and so does ROW_NUMBER(). Their difference (value − ROW_NUMBER) is therefore constant within each run of consecutive values and changes when there is a gap.\nGroup by that difference to get islands: MIN(value) as start, MAX(value) as end, COUNT(*) as length. For dates, use DATE_SUB(day, INTERVAL ROW_NUMBER() DAY). Deduplicate first (or use DENSE_RANK) when values repeat. Gaps are found with LEAD(value) − value > 1."],
  ['t', "How do you split user events into sessions with a 30-minute inactivity timeout?", "1. For each event compute the previous event time per user with LAG(ts) OVER (PARTITION BY user_id ORDER BY ts). 2. Flag a new session when there is no previous event or the gap exceeds 30 minutes. 3. Running SUM of the flags per user (ROWS UNBOUNDED PRECEDING) gives a session number.\nThen GROUP BY user_id, session number for start, end, duration and event counts. This is the ‘start-of-group flag + running sum’ pattern, applicable to any grouping by condition."],
  ['t', "How would you find the longest login streak (consecutive days) per user?", "Reduce to one row per user per day (DISTINCT DATE(login_at)). Compute grp = DATE_SUB(day, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) DAY); consecutive days share grp. GROUP BY user_id, grp to get each streak’s length and bounds, then take MAX(length) per user (or ROW_NUMBER to also keep the dates).\nTime zones matter: convert timestamps to the user’s local date before deduplicating."],
  ['t', "Why is LAG(ordered_at) better than a self join to find the previous order?", "A self join needs ‘the latest earlier order of the same customer’: a join on o2.ordered_at < o1.ordered_at plus MAX and GROUP BY, or an anti-join, often O(n²) per customer and easy to get wrong with ties.\nLAG sorts each partition once and reads the previous row in O(1), handles the first row with NULL/default, and states the intent directly."],
  ['t', "How do you compute period-over-period growth safely?", "Aggregate to the period first (one row per month), then (rev − LAG(rev)) / LAG(rev). Guard divisions with NULLIF(LAG(rev), 0), and fill missing periods with a calendar so LAG compares with the real previous month, not the previous month that had data.\nFor year-over-year with monthly data, use LAG(rev, 12) on a gap-free monthly series or join each month to the same month of the previous year."],
  ['t', "How would you detect duplicate consecutive readings (e.g. a sensor sending the same value) and keep only changes?", "Compare each row with the previous one per sensor: CASE WHEN value <=> LAG(value) OVER (PARTITION BY sensor_id ORDER BY ts) THEN 0 ELSE 1 END AS changed, then keep rows with changed = 1.\nThe null-safe <=> treats two NULLs as equal and a NULL first value as a change. This compresses histories to change points (useful for slowly changing data)."],
  ['t', "What is the ‘start-of-group flag plus running sum’ pattern, and why is it so general?", "Mark rows where a new group begins (flag = 1) based on a condition comparing with the previous row (time gap, status change, value reset); then a running SUM of the flags assigns a group number to every row.\nIt turns any ‘split a sequence where X happens’ problem into a GROUP BY: sessions, status periods, streaks, contiguous price periods. It needs only LAG and a running sum."],
  ['t', "How do you find missing numbers in an invoice sequence, and why might gaps be legitimate?", "SELECT no + 1 AS gap_start, next_no − 1 AS gap_end FROM (SELECT no, LEAD(no) OVER (ORDER BY no) AS next_no FROM invoices) t WHERE next_no − no > 1.\nGaps can be legitimate when numbers come from AUTO_INCREMENT (rollbacks and failed inserts consume values). If a gap-free sequence is a legal requirement, assign numbers from a counter table in the same transaction as the invoice."],
  ['t', "Explain how to pair ‘start’ and ‘end’ events into intervals using LEAD.", "Order events per entity by time; for each start event, the next event’s time is its end: SELECT entity_id, ts AS started_at, LEAD(ts) OVER (PARTITION BY entity_id ORDER BY ts) AS ended_at, event FROM events, then keep rows where event = 'start'.\nIf events can be missing or duplicated, also bring LEAD(event) and check it is the expected 'end'; otherwise flag the anomaly. The result is a table of intervals for durations and overlap analysis."],
  ['c', "Days between orders", "For every order return `customer_id`, `id`, and `days_since_prev` = days since that customer’s previous order (NULL for their first), ordered by customer then time.", `SELECT customer_id, id, ordered_at FROM orders ORDER BY customer_id, ordered_at;`, '', `SELECT customer_id, id,
  DATEDIFF(ordered_at, LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)) AS days_since_prev
FROM orders
ORDER BY customer_id, ordered_at;`, true],
  ['c', "Islands of ids", "The extra table `seats(no)` holds booked seat numbers. Return each run of consecutive seats as `start_no`, `end_no`, ordered by start.", `SELECT no FROM seats ORDER BY no;`, `CREATE TABLE seats (no INT PRIMARY KEY);
INSERT INTO seats VALUES (1), (2), (3), (7), (8), (10), (11), (12), (13);`, `SELECT MIN(no) AS start_no, MAX(no) AS end_no
FROM (SELECT no, no - ROW_NUMBER() OVER (ORDER BY no) AS grp FROM seats) t
GROUP BY grp
ORDER BY start_no;`, true],
  ['c', "Month-over-month revenue", "Return `month` (YYYY-MM), `revenue` and `change` = revenue minus the previous month’s revenue (NULL for the first month), in month order.", `SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY month ORDER BY month;`, '', `WITH m AS (
  SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY month
)
SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM m
ORDER BY month;`, true],
],
};
