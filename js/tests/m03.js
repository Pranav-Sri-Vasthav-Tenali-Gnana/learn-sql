export default {
'aggregate-functions': [
  ['m', "Which aggregate does **not** ignore NULLs?", ["SUM(x)", "COUNT(*)", "AVG(x)", "MAX(x)"], 1, "COUNT(*) counts rows, whatever they contain."],
  ['m', "Without GROUP BY, `SELECT COUNT(*) FROM orders` returns…", ["One row per order", "Exactly one row", "Zero rows if the table is empty", "One row per status"], 1, "The whole table is one group; even an empty table gives one row with 0."],
  ['m', "`SELECT SUM(price) FROM products WHERE 1 = 0` returns…", ["0", "One row containing NULL", "No rows", "Error"], 1, "SUM of nothing is NULL; wrap in COALESCE(…, 0)."],
  ['m', "What does `COUNT(DISTINCT customer_id)` count?", ["All rows", "Different non-NULL customer ids", "NULL customer ids", "Duplicates"], 1, "DISTINCT inside an aggregate removes duplicates first."],
  ['m', "Which aggregate works on strings and dates as well as numbers?", ["SUM", "AVG", "MIN / MAX", "STDDEV"], 2, "MIN/MAX use the type’s ordering (collation for strings)."],
  ['m', "Why can `AVG(int_column)` in MySQL return 141000.0000?", ["Bug", "AVG returns a DECIMAL with extra scale for exact integer input", "It is a float", "Rounding error"], 1, "Format or ROUND the result for display."],
  ['m', "Can you mix an aggregate and a plain column without GROUP BY (`SELECT name, MAX(price) FROM products`)?", ["Yes, always", "Not with ONLY_FULL_GROUP_BY (MySQL 8 default): name is not aggregated or grouped", "Only in SQLite", "Only with DISTINCT"], 1, "SQLite allows it and picks the row with the max; MySQL rejects it."],
  ['m', "How do you find the product with the highest price, including its name, portably?", ["SELECT name, MAX(price) FROM products", "ORDER BY price DESC LIMIT 1, or WHERE price = (SELECT MAX(price) FROM products)", "SELECT MAX(name, price)", "GROUP BY name"], 1, "The subquery form returns all ties."],
  ['m', "What does `SUM(qty * unit_price)` compute?", ["Sum of qty times sum of price", "The sum of each row’s product", "Average price", "Error"], 1, "Aggregates take any per-row expression."],
  ['m', "Which is true about `AVG(x)` vs `SUM(x) / COUNT(*)`?", ["Always equal", "They differ when x has NULLs: AVG divides by COUNT(x)", "AVG is always larger", "SUM/COUNT is invalid"], 1, "Decide what NULL should mean."],
  ['m', "What does `GROUP_CONCAT(name ORDER BY name SEPARATOR ', ')` produce?", ["A JSON array", "One string joining the group’s names in order", "A count", "One row per name"], 1, "Mind group_concat_max_len (default 1024 bytes) truncation."],
  ['m', "Which aggregate builds a JSON array in MySQL 8?", ["JSON_ARRAYAGG", "ARRAY_AGG", "LISTAGG", "STRING_AGG"], 0, "JSON_OBJECTAGG builds objects. PostgreSQL has array_agg/string_agg."],
  ['m', "What does `COUNT(1)` count?", ["Rows where the first column is not NULL", "All rows, same as COUNT(*)", "Only 1 row", "Distinct rows"], 1, "1 is never NULL. COUNT(*) is the idiomatic form; performance is identical."],
  ['m', "Which is faster on InnoDB for an exact row count of a huge table?", ["COUNT(*) is O(1) like MyISAM", "COUNT(*) still scans an index (InnoDB keeps no exact row count due to MVCC)", "COUNT(id) is O(1)", "SHOW TABLE STATUS is exact"], 1, "Use estimates from information_schema or maintain a counter if you need speed."],
  ['m', "STDDEV_POP vs STDDEV_SAMP differ in…", ["Nothing", "Dividing by n vs n − 1", "Handling NULLs", "Types"], 1, "Sample standard deviation uses n − 1."],
  ['m', "Can aggregates appear in WHERE?", ["Yes", "No: use HAVING or a subquery", "Only COUNT", "Only in MySQL"], 1, "WHERE runs before aggregation."],
  ['m', "`SELECT MAX(ordered_at) FROM orders` on DATETIME returns…", ["The largest number", "The latest timestamp", "The first inserted row", "An error"], 1, "Dates order chronologically."],
  ['m', "What does `SUM(DISTINCT price)` do when two products cost 98?", ["Adds 98 twice", "Adds 98 once", "Errors", "Returns NULL"], 1, "Rarely what you want for money."],
  ['m', "Conditional counting without GROUP BY can be written as…", ["COUNT(WHERE …)", "SUM(CASE WHEN cond THEN 1 ELSE 0 END) or COUNT(CASE WHEN cond THEN 1 END)", "COUNT(cond = TRUE) only", "Not possible"], 1, "In MySQL SUM(cond) also works because booleans are 0/1."],
  ['m', "Aggregates over an empty set: COUNT gives ___ and MAX gives ___.", ["0, 0", "0, NULL", "NULL, NULL", "NULL, 0"], 1, "Only COUNT returns 0."],
  ['o', `SELECT COUNT(*), MIN(price), MAX(price) FROM products;`, ["7, 12.5, 499", "7, 18, 499", "6, 12.5, 499", "7, 12.5, 329"], 0, "Seven products from the cable to the desk."],
  ['o', `SELECT SUM(qty) FROM order_items;`, ["14", "22", "23", "20"], 2, "1+2+1+3+2+2+1+4+1+1+1+1+2+1 = 23."],
  ['o', `SELECT ROUND(AVG(price), 2) FROM products;`, ["180.91", "180.21", "181", "126.64"], 0, "1266.40 / 7."],
  ['o', `SELECT SUM(qty * unit_price) FROM order_items WHERE order_id = 101;`, ["518.9", "558.8", "479", "598.7"], 1, "479 + 2 × 39.90."],
  ['o', `SELECT COUNT(DISTINCT customer_id) FROM orders;`, ["8", "5", "6", "3"], 1, "Customers 1 to 5 placed orders."],
  ['o', `SELECT SUM(price) FROM products WHERE price > 1000;`, ["0", "NULL", "(no rows)", "1266.4"], 1, "Aggregate over no rows: one row with NULL."],
  ['o', `SELECT COUNT(*) FROM products WHERE price > 1000;`, ["0", "NULL", "(no rows)", "7"], 0, "COUNT returns 0, not NULL."],
  ['o', `SELECT MIN(name), MAX(name) FROM customers;`, ["Ada Lovelace, Margaret Hamilton", "Ada Lovelace, Linus Torvalds", "Alan Turing, Margaret Hamilton", "Ada Lovelace, Katherine Johnson"], 0, "MIN/MAX on strings use alphabetical order."],
  ['o', `SELECT MAX(ordered_at) FROM orders WHERE status = 'shipped';`, ["2025-08-03 08:20:00", "2025-08-09 21:10:00", "2025-06-21 09:05:00", "2025-06-01 10:15:00"], 0, "Order 107 is the latest shipped one."],
  ['o', `SELECT SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END),
       COUNT(CASE WHEN status = 'shipped' THEN 1 END)
FROM orders;`, ["3, 3", "3, 2", "2, 3", "8, 8"], 0, "Conditional aggregation in one pass."],
  ['o', `SELECT GROUP_CONCAT(name ORDER BY name SEPARATOR ', ')
FROM employees WHERE dept = 'Sales';`, ["Ines, Kofi, Lena", "Lena, Ines, Kofi", "Ines,Kofi,Lena", "Kofi, Ines, Lena"], 0, "One string per group, ordered and separated as requested."],
  ['o', `SELECT SUM(salary), MAX(salary) - MIN(salary) FROM employees;`, ["1301000, 152000", "1301000, 130000", "1201000, 152000", "1301000, 250000"], 0, "Total payroll, and the gap between Maya (250000) and Ines/Kofi (98000)."],
  ['t', "Explain how each standard aggregate treats NULL and what each returns on an empty input.", "COUNT(*) counts rows and returns 0 for no rows. COUNT(expr) counts rows where expr is not NULL (0 for none). SUM, AVG, MIN and MAX ignore NULLs and return NULL if there are no non-NULL inputs, including an empty table.\nSo AVG divides by the number of non-NULL values, SUM of an empty filter is NULL (use COALESCE(SUM(x), 0) in reports), and COUNT(col) < COUNT(*) whenever the column has NULLs."],
  ['t', "Why does MySQL 8 reject `SELECT name, MAX(price) FROM products`, and what should you write instead?", "With ONLY_FULL_GROUP_BY (default), every selected column must be aggregated, grouped, or functionally dependent on the grouped columns. Without GROUP BY there is one group, and name has many values in it, so the result would be arbitrary (older MySQL returned a random name).\nTo get the most expensive product: SELECT name, price FROM products ORDER BY price DESC LIMIT 1, or SELECT name, price FROM products WHERE price = (SELECT MAX(price) FROM products) to include ties, or a window function (RANK() OVER (ORDER BY price DESC))."],
  ['t', "Why is `SELECT COUNT(*) FROM big_table` slow on InnoDB, and what alternatives exist?", "Because of MVCC, different transactions can see different numbers of rows, so InnoDB cannot keep one exact counter like MyISAM did. COUNT(*) must traverse an index (it picks the smallest secondary index) and check visibility of each entry.\nAlternatives: approximate counts from information_schema.TABLES or EXPLAIN; a counter table updated in the same transaction as inserts and deletes; caching the number; counting a filtered range that an index covers; or summary tables refreshed periodically."],
  ['t', "What is the difference between `COUNT(*)`, `COUNT(col)` and `COUNT(DISTINCT col)`? Give a use for each.", "COUNT(*) counts rows: number of orders. COUNT(col) counts rows where col is not NULL: customers who gave an email, or after a LEFT JOIN, COUNT(o.id) counts actual matches so customers without orders show 0.\nCOUNT(DISTINCT col) counts different non-NULL values: number of distinct customers who ordered, or distinct orders after a join that fanned out to lines. It needs a sort or hash, so it is costlier."],
  ['t', "How does GROUP_CONCAT work and what is its main pitfall?", "GROUP_CONCAT([DISTINCT] expr [ORDER BY …] [SEPARATOR 'x']) concatenates the non-NULL values of a group into one string; without ORDER BY the order is not guaranteed.\nPitfall: the result is silently truncated at group_concat_max_len (1024 bytes by default) with only a warning. Raise the session variable when building long lists, or use JSON_ARRAYAGG. Also, concatenated strings are hard to process later; keep them for display."],
  ['t', "What is conditional aggregation, and why is it often better than several separate queries?", "Conditional aggregation puts a CASE (or a boolean) inside an aggregate: SUM(CASE WHEN status = 'paid' THEN total END), COUNT(CASE WHEN … THEN 1 END), AVG(CASE …). Rows not matching contribute NULL and are skipped.\nIt computes many metrics in a single pass over the data, so one scan replaces several queries or several UNIONs, the numbers are consistent with each other (same snapshot), and it is the standard way to pivot rows into columns."],
  ['t', "Explain why `AVG(x)` and `SUM(x) / COUNT(*)` can differ, with an example.", "AVG(x) = SUM(x) / COUNT(x): NULLs are excluded from both the sum and the count. SUM(x) / COUNT(*) divides by all rows.\nRatings 4, NULL, 2: AVG = 6 / 2 = 3, while SUM / COUNT(*) = 6 / 3 = 2. Which is right depends on meaning: unrated is ‘no opinion’ (use AVG) or ‘counts as zero’ (use AVG(COALESCE(x, 0)))."],
  ['t', "How would you get the top-selling product and its quantity in a way that handles ties?", "First compute quantity per product, then keep the rows equal to the maximum:\nWITH q AS (SELECT product_id, SUM(qty) AS sold FROM order_items GROUP BY product_id) SELECT p.name, q.sold FROM q JOIN products p ON p.id = q.product_id WHERE q.sold = (SELECT MAX(sold) FROM q).\nOr RANK() OVER (ORDER BY SUM(qty) DESC) and filter rank = 1. ORDER BY … LIMIT 1 would drop tied products."],
  ['t', "Why can floating-point aggregation give results like 1266.3999999999999, and how do you avoid it?", "FLOAT/DOUBLE store binary approximations, so adding many values accumulates tiny errors, and the order of summation can change the last digits.\nStore money and quantities that need exactness as DECIMAL, whose SUM is exact, and ROUND only at presentation time (or at defined business steps like tax calculation). Never compare floating aggregates with = ; use a tolerance."],
  ['t', "An aggregate query over a LEFT JOIN returns 1 order for a customer who has none. Why, and how do you fix it?", "The LEFT JOIN emits the customer once with NULLs for the order columns. COUNT(*) counts that row, so the customer shows 1.\nCount a column from the right table that is never NULL in a real match, such as COUNT(o.id): the NULL-padded row is skipped and the customer shows 0. The same applies to SUM: use COALESCE(SUM(o.total), 0)."],
  ['c', "Order statistics", "Return in one row the **number of orders** (`orders`), the **number of distinct customers** who ordered (`customers`) and the **latest order time** (`latest`).", `SELECT COUNT(*) AS orders FROM orders;`, '', `SELECT COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS customers,
       MAX(ordered_at) AS latest
FROM orders;`],
  ['c', "Revenue excluding cancellations", "Return the total revenue `SUM(qty * unit_price)` as `revenue` for all orders **except cancelled** ones.", `SELECT SUM(qty * unit_price) AS revenue
FROM order_items;`, '', `SELECT SUM(oi.qty * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status <> 'cancelled';`],
  ['c', "Status counts in one row", "Return one row with the number of orders that are `paid`, `shipped`, and **neither** (`other`).", `SELECT status FROM orders;`, '', `SELECT SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid,
       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
       SUM(CASE WHEN status NOT IN ('paid', 'shipped') THEN 1 ELSE 0 END) AS other
FROM orders;`],
],

'group-by-having': [
  ['m', "What does GROUP BY do?", ["Sorts rows", "Collapses rows with equal grouping values into one row per group", "Filters rows", "Removes NULLs"], 1, "Aggregates then summarise each group."],
  ['m', "WHERE vs HAVING?", ["Same thing", "WHERE filters rows before grouping; HAVING filters groups after aggregation", "HAVING runs first", "WHERE can use aggregates"], 1, "Filter early with WHERE when you can."],
  ['m', "Under ONLY_FULL_GROUP_BY, which SELECT is valid with `GROUP BY c.id`?", ["SELECT c.id, c.name, COUNT(*) (name depends on id, the PK)", "SELECT o.status, COUNT(*)", "SELECT o.id, COUNT(*)", "None"], 0, "MySQL detects functional dependence on the primary key."],
  ['m', "Does GROUP BY guarantee sorted output in MySQL 8?", ["Yes", "No: add ORDER BY (implicit sorting was removed in 8.0)", "Only for numbers", "Only with indexes"], 1, "Old code relying on it broke in 8.0."],
  ['m', "Can HAVING reference a SELECT alias in MySQL?", ["No", "Yes (MySQL extension)", "Only numbers", "Only with GROUP BY 1"], 1, "Standard SQL requires repeating the aggregate."],
  ['m', "`GROUP BY dept, YEAR(hired_at)` creates groups for…", ["Each dept", "Each year", "Each (dept, year) combination present in the data", "All combinations including empty ones"], 2, "Groups exist only where rows exist."],
  ['m', "What does WITH ROLLUP add?", ["Indexes", "Subtotal and grand-total rows (with NULL in the rolled-up columns)", "Sorting", "Duplicate removal"], 1, "GROUPING() tells a real NULL from a subtotal row."],
  ['m', "How do you show days with zero orders in a per-day report?", ["GROUP BY handles it", "Join from a calendar/date series table with LEFT JOIN, then COALESCE counts to 0", "Use HAVING COUNT(*) = 0", "Use DISTINCT"], 1, "GROUP BY cannot invent missing groups."],
  ['m', "Which query counts orders per customer including customers with none?", ["FROM orders GROUP BY customer_id", "FROM customers LEFT JOIN orders … GROUP BY customers.id with COUNT(orders.id)", "FROM customers JOIN orders … COUNT(*)", "HAVING COUNT(*) >= 0"], 1, "Start from the side you must keep."],
  ['m', "`HAVING COUNT(*) > 1` after `GROUP BY email` finds…", ["Unique emails", "Duplicate emails", "NULL emails only", "All emails"], 1, "Classic duplicate detection."],
  ['m', "Can you GROUP BY an expression?", ["No", "Yes, e.g. GROUP BY DATE(ordered_at) or a CASE bucket", "Only columns", "Only in PostgreSQL"], 1, "Repeat the expression in SELECT (or use its alias in MySQL)."],
  ['m', "What does `GROUP BY` do with NULL values in the grouping column?", ["Drops them", "Puts all NULLs in one group", "One group per NULL", "Errors"], 1, "Label it with COALESCE for reports."],
  ['m', "Why put a filter on `status` in WHERE rather than HAVING?", ["Required", "Rows are removed before the expensive grouping and an index can help", "HAVING cannot use columns", "No difference"], 1, "HAVING is for conditions on aggregates."],
  ['m', "How does MySQL typically execute GROUP BY without a helpful index?", ["Nested loop", "With a temporary table (hash/sort) to collect groups", "With a full-text index", "It cannot"], 1, "An index on the grouping columns can allow streaming aggregation."],
  ['m', "Which index helps `SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id`?", ["(status)", "(customer_id)", "(ordered_at)", "None can"], 1, "A loose or tight index scan in group order."],
  ['m', "`COUNT(*)` per group after joining orders to order_items counts…", ["Orders", "Order lines (one row per line after the join)", "Customers", "Products"], 1, "Use COUNT(DISTINCT o.id) for orders."],
  ['m', "What does `GROUP BY 1` mean?", ["Group everything into one group", "Group by the first SELECT column", "Group by id = 1", "Error"], 1, "Legal in MySQL, fragile when the select list changes."],
  ['m', "How do you keep only groups whose total is above the average group total?", ["WHERE SUM(x) > AVG(x)", "HAVING SUM(x) > (SELECT AVG(t) FROM (SELECT SUM(x) t … GROUP BY …) s)", "GROUP BY AVG", "Not possible"], 1, "Aggregates of aggregates need a subquery or CTE."],
  ['m', "Which is the same as `SELECT DISTINCT city FROM customers`?", ["SELECT city FROM customers GROUP BY city", "SELECT city FROM customers HAVING city", "SELECT COUNT(city)", "SELECT city ORDER BY city"], 0, "GROUP BY without aggregates deduplicates."],
  ['m', "Are aggregate results in HAVING computed per row or per group?", ["Per row", "Per group", "Once for the table", "Per index page"], 1, "HAVING sees one row per group."],
  ['o', `SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status;`, ["cancelled, 1 | paid, 3 | pending, 1 | shipped, 3", "paid, 3 | shipped, 3 | cancelled, 1 | pending, 1", "cancelled, 1 | paid, 3 | shipped, 3", "cancelled, 1 | paid, 2 | pending, 1 | shipped, 4"], 0, "Eight orders in four statuses."],
  ['o', `SELECT dept, COUNT(*), SUM(salary) FROM employees GROUP BY dept ORDER BY dept;`, ["Engineering, 5, 705000 | Exec, 1, 250000 | Sales, 3, 346000", "Engineering, 5, 705000 | Sales, 3, 346000", "Engineering, 4, 585000 | Exec, 1, 250000 | Sales, 3, 346000", "Exec, 1, 250000 | Engineering, 5, 705000 | Sales, 3, 346000"], 0, "Five engineers, three in sales, one exec."],
  ['o', `SELECT customer_id FROM orders
GROUP BY customer_id HAVING COUNT(*) > 1
ORDER BY customer_id;`, ["1 | 2", "1", "1 | 2 | 3", "2"], 0, "Ada has 3 orders, Grace 2."],
  ['o', `SELECT category, SUM(price) FROM products
WHERE price < 300
GROUP BY category
ORDER BY category;`, ["decor, 18 | electronics, 131.5 | furniture, 249 | lighting, 39.9", "decor, 18 | electronics, 460.5 | furniture, 748 | lighting, 39.9", "electronics, 131.5 | furniture, 249", "decor, 18 | electronics, 131.5 | lighting, 39.9"], 0, "WHERE removes the desk (499) and monitor (329) before grouping."],
  ['o', `SELECT category FROM products
GROUP BY category
HAVING SUM(price) > 400
ORDER BY category;`, ["electronics | furniture", "furniture", "electronics", "decor | lighting"], 0, "Furniture 748 and electronics 460.50."],
  ['o', `SELECT c.name, COUNT(o.id) AS n
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY n DESC, c.name
LIMIT 3;`, ["Ada Lovelace, 3 | Grace Hopper, 2 | Alan Turing, 1", "Ada Lovelace, 3 | Grace Hopper, 2 | Margaret Hamilton, 0", "Ada Lovelace, 3 | Grace Hopper, 2 | Katherine Johnson, 1", "Grace Hopper, 2 | Ada Lovelace, 3 | Alan Turing, 1"], 0, "Ties at 1 are broken alphabetically: Alan first."],
  ['o', `SELECT o.id, SUM(oi.qty * oi.unit_price) AS total
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id
HAVING total > 600
ORDER BY total DESC;`, ["106, 787.9 | 103, 683", "103, 683 | 106, 787.9", "106, 787.9", "106, 787.9 | 103, 683 | 101, 558.8"], 0, "Order totals above 600."],
  ['o', `SELECT YEAR(hired_at) AS y, COUNT(*) FROM employees
GROUP BY y ORDER BY y;`, ["2019, 2 | 2020, 1 | 2021, 2 | 2023, 2 | 2024, 2", "2019, 2 | 2020, 1 | 2021, 2 | 2022, 0 | 2023, 2 | 2024, 2", "2019, 1 | 2020, 1 | 2021, 2 | 2023, 3 | 2024, 2", "2019, 2 | 2021, 2 | 2023, 2 | 2024, 2"], 0, "No row for 2022: GROUP BY cannot create empty groups."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT dept FROM employees GROUP BY dept HAVING AVG(salary) > 140000
) t;`, ["1", "2", "3", "0"], 1, "Exec 250000 and Engineering 141000 qualify; Sales averages about 115333."],
  ['o', `SELECT p.category, COUNT(*) AS lines
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.category
ORDER BY lines DESC, p.category;`, ["electronics, 7 | furniture, 4 | lighting, 2 | decor, 1", "electronics, 6 | furniture, 4 | lighting, 2 | decor, 1", "furniture, 4 | electronics, 7 | lighting, 2 | decor, 1", "electronics, 7 | furniture, 3 | lighting, 2 | decor, 1"], 0, "Counting order lines per category."],
  ['o', `SELECT manager_id, COUNT(*) FROM employees
GROUP BY manager_id
ORDER BY manager_id;`, ["NULL, 1 | 1, 2 | 2, 2 | 3, 2 | 4, 2", "1, 2 | 2, 2 | 3, 2 | 4, 2", "NULL, 1 | 1, 2 | 2, 2 | 3, 2", "1, 3 | 2, 2 | 3, 2 | 4, 2"], 0, "Maya’s NULL manager forms its own group, sorted first."],
  ['o', `SELECT customer_id, COUNT(*) AS n FROM orders
WHERE status <> 'cancelled'
GROUP BY customer_id
HAVING n = 1
ORDER BY customer_id;`, ["4 | 5", "3, 1 | 4, 1 | 5, 1", "4, 1 | 5, 1", "3, 1 | 4, 1"], 2, "Alan’s only order was cancelled, so he drops out in WHERE."],
  ['t', "Explain the order in which WHERE, GROUP BY, HAVING, SELECT and ORDER BY are applied and why it matters.", "FROM/JOIN builds the rows, WHERE removes rows, GROUP BY forms groups, aggregates are computed, HAVING removes groups, SELECT computes output expressions, ORDER BY sorts, LIMIT trims.\nIt matters because: aggregates are not available in WHERE; filters in WHERE reduce the work of grouping and can use indexes; HAVING is only for aggregate conditions; aliases from SELECT exist for ORDER BY (and in MySQL for HAVING) but not for WHERE."],
  ['t', "What is ONLY_FULL_GROUP_BY and what is functional dependence?", "ONLY_FULL_GROUP_BY (default since MySQL 5.7.5) rejects queries that select, order by or HAVING-reference a non-aggregated column that is not in GROUP BY, because its value would be ambiguous within a group.\nFunctional dependence is the exception: if you GROUP BY c.id (a primary or unique NOT NULL key), then c.name is determined by c.id, so MySQL allows it. ANY_VALUE(col) explicitly says ‘any value is fine’ when you know it is constant within the group."],
  ['t', "Why does a per-day orders report miss days without orders, and how do you fix it?", "GROUP BY only creates groups from rows that exist; a day with no orders has no rows, so it has no group.\nFix: generate the full set of days (a calendar table, or a recursive CTE producing each date), LEFT JOIN orders on the day, GROUP BY the calendar day, and use COUNT(o.id) / COALESCE(SUM(…), 0) so missing days show 0. Calendar tables are also useful for business days and fiscal periods."],
  ['t', "How does MySQL physically execute GROUP BY, and how can an index make it cheaper?", "Without a usable index MySQL builds an internal temporary table keyed by the group columns (in memory, spilling to disk if large) and updates aggregates as it scans, then possibly sorts for ORDER BY.\nIf an index starts with the grouping columns, MySQL can read rows already in group order and aggregate in a stream (no temp table), and for MIN/MAX per group even jump with a loose index scan. EXPLAIN shows ‘Using temporary’ or ‘Using index for group-by’."],
  ['t', "What does WITH ROLLUP do and how do you label its rows?", "GROUP BY a, b WITH ROLLUP adds super-aggregate rows: subtotals for each a (with b NULL) and a grand total (both NULL), in one pass.\nBecause NULL might also be a real value, use GROUPING(b) (MySQL 8.0.1+), which is 1 for a rolled-up column: SELECT IF(GROUPING(a), 'All', a) … . Before 8.0.12 ROLLUP could not be combined with ORDER BY."],
  ['t', "How do you find duplicate rows by email and keep only one of each?", "Find them: SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1.\nTo delete extras keeping the lowest id: DELETE u FROM users u JOIN users k ON k.email = u.email AND k.id < u.id (MySQL multi-table delete), or with a window function: rank rows by ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) in a derived table and delete those with rn > 1. Then add a UNIQUE index so it cannot happen again."],
  ['t', "Why do totals become wrong when you GROUP BY after joining a parent to two child tables?", "Joining orders to order_items and to payments produces one row per (item, payment) pair for each order: the join fans out. SUM(items) is multiplied by the number of payments, and SUM(payments) by the number of items.\nAggregate each child separately first (subqueries or CTEs grouped by order_id), then join the one-row-per-order results; or use correlated scalar subqueries. COUNT(DISTINCT) can patch counts but not sums."],
  ['t', "When would you use GROUP BY instead of DISTINCT, and are they executed differently?", "Use GROUP BY when you need aggregates per group; DISTINCT when you only need unique rows. SELECT DISTINCT a, b and SELECT a, b … GROUP BY a, b return the same rows and MySQL usually executes them the same way (temporary table or index).\nGROUP BY makes intent explicit and allows HAVING; DISTINCT is shorter for simple deduplication. Neither guarantees order in MySQL 8."],
  ['t', "Explain how to compute ‘percentage of total’ per group.", "Each group’s value divided by the total across groups. With a scalar subquery: SELECT category, SUM(x) AS s, 100 * SUM(x) / (SELECT SUM(x) FROM …) AS pct FROM … GROUP BY category.\nWith a window function over the grouped result: 100 * SUM(x) / SUM(SUM(x)) OVER () — window functions run after GROUP BY, so SUM(SUM(x)) OVER () is the grand total. Round only for display and handle division by zero with NULLIF."],
  ['t', "How do you aggregate at two levels, for example the average order value per customer?", "Aggregate the inner level first, then aggregate its result: WITH order_totals AS (SELECT o.customer_id, o.id, SUM(oi.qty * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id, o.id) SELECT customer_id, AVG(total) FROM order_totals GROUP BY customer_id.\nAveraging line amounts directly (AVG(qty * unit_price) grouped by customer) gives the average line, not the average order, because orders with more lines weigh more. Nested aggregates like AVG(SUM(x)) are not allowed in one level; use a derived table or CTE."],
  ['c', "Customers with many orders", "Return `customer_id` and the number of orders as `orders` for customers with **at least 2** orders.", `SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id;`, '', `SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 2;`],
  ['c', "Department payroll", "For each department return `dept`, `headcount`, and `avg_salary` rounded to 0 decimals, for departments with **more than one** employee, highest average first.", `SELECT dept, salary FROM employees;`, '', `SELECT dept, COUNT(*) AS headcount, ROUND(AVG(salary), 0) AS avg_salary
FROM employees
GROUP BY dept
HAVING COUNT(*) > 1
ORDER BY avg_salary DESC;`, true],
  ['c', "Best customers by spend", "For each customer who ordered, return `name` and total spend `spend` = `SUM(qty * unit_price)` over **non-cancelled** orders, highest first. Keep only customers who spent **more than 500**.", `SELECT c.name, SUM(oi.qty * oi.unit_price) AS spend
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name;`, '', `SELECT c.name, SUM(oi.qty * oi.unit_price) AS spend
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY c.id, c.name
HAVING SUM(oi.qty * oi.unit_price) > 500
ORDER BY spend DESC;`, true],
],

'case-expressions': [
  ['m', "What does a CASE expression return when no WHEN matches and there is no ELSE?", ["0", "NULL", "An error", "The first WHEN value"], 1, "Always consider adding ELSE."],
  ['m', "The difference between simple and searched CASE?", ["None", "Simple compares one expression to values (CASE status WHEN 'paid' …); searched evaluates full conditions (CASE WHEN price > 100 …)", "Simple is faster always", "Searched cannot use ELSE"], 1, "Simple CASE cannot test NULL with WHEN NULL."],
  ['m', "In a searched CASE, if several WHEN conditions are true…", ["All results are returned", "The first true WHEN wins", "The last wins", "Error"], 1, "Order buckets from most specific to least."],
  ['m', "`CASE status WHEN NULL THEN 'x' END` for a NULL status returns…", ["x", "NULL (because NULL = NULL is not true)", "Error", "status"], 1, "Use CASE WHEN status IS NULL THEN …"],
  ['m', "Can CASE be used in ORDER BY?", ["No", "Yes, e.g. custom sort order of statuses", "Only in SELECT", "Only with numbers"], 1, "ORDER BY CASE status WHEN 'pending' THEN 1 … END."],
  ['m', "Can CASE be used inside an aggregate?", ["No", "Yes: SUM(CASE WHEN … THEN amount END) is conditional aggregation", "Only COUNT", "Only in HAVING"], 1, "The basis of pivots."],
  ['m', "What is a pivot in SQL?", ["An index", "Turning row values (e.g. statuses) into columns, usually with conditional aggregation", "A join type", "A trigger"], 1, "MySQL has no PIVOT keyword; SQL Server and Oracle do."],
  ['m', "MySQL’s `IF(cond, a, b)` is equivalent to…", ["CASE WHEN cond THEN a ELSE b END", "COALESCE(a, b)", "NULLIF(a, b)", "IFNULL(cond, a)"], 0, "IF is MySQL-specific; CASE is portable."],
  ['m', "What type does a CASE return when branches return INT and DECIMAL?", ["Error", "A common type that fits all branches (DECIMAL)", "INT", "String"], 1, "Mixing strings and numbers can make the result a string."],
  ['m', "Is CASE evaluation short-circuit?", ["Never", "Generally WHEN branches are evaluated in order and later ones skipped once one is true (but do not rely on it for side effects)", "Always evaluates all", "Only in ORDER BY"], 1, "Useful to guard divisions: CASE WHEN d = 0 THEN NULL ELSE n / d END."],
  ['m', "Which expression buckets prices into 'cheap' (<50), 'mid' (<300) and 'premium'?", ["CASE WHEN price < 50 THEN 'cheap' WHEN price < 300 THEN 'mid' ELSE 'premium' END", "CASE price WHEN < 50 THEN 'cheap' END", "IF(price < 50, 'cheap', 'mid', 'premium')", "CASE WHEN price < 300 THEN 'mid' WHEN price < 50 THEN 'cheap' ELSE 'premium' END"], 0, "The last option never yields cheap: first match wins."],
  ['m', "Can you GROUP BY a CASE expression?", ["No", "Yes, to report per bucket", "Only with ROLLUP", "Only constants"], 1, "Repeat the expression or use its alias (MySQL)."],
  ['m', "Can CASE appear in an UPDATE’s SET clause?", ["No", "Yes: UPDATE … SET price = CASE WHEN … END updates rows differently in one statement", "Only in WHERE", "Only with JOIN"], 1, "One pass instead of several UPDATEs."],
  ['m', "Using `COUNT(CASE WHEN cond THEN 1 END)` works because…", ["COUNT counts TRUEs", "Non-matching rows give NULL, which COUNT skips", "CASE returns 0", "It is a special syntax"], 1, "ELSE 0 would make COUNT count everything."],
  ['m', "Which is a portable way to avoid division by zero?", ["n / d", "n / NULLIF(d, 0) or CASE WHEN d = 0 THEN NULL ELSE n / d END", "IFERROR(n / d)", "TRY_DIVIDE"], 1, "MySQL returns NULL for x/0 with a warning; other DBs raise errors."],
  ['m', "Can a CASE return a column from one branch and a constant from another?", ["No", "Yes, as long as types are compatible", "Only constants", "Only columns"], 1, "E.g. CASE WHEN discount IS NULL THEN price ELSE price - discount END."],
  ['m', "What is the problem with `CASE WHEN score >= 50 THEN 'pass' WHEN score >= 80 THEN 'distinction' END`?", ["Syntax error", "Distinction is never reached: 80+ already matches the first branch", "NULLs crash it", "Nothing"], 1, "Order from strictest to loosest."],
  ['m', "Can CASE in a WHERE clause use an index on the column?", ["Usually not: wrapping the column in CASE is not sargable", "Always", "Only with ELSE", "Only in MySQL"], 0, "Rewrite to plain predicates when possible."],
  ['m', "How do you map status codes to labels in many queries without repeating CASE?", ["Copy-paste", "A lookup table joined in, or a view, or a generated column", "A trigger", "CASE is the only way"], 1, "Data belongs in tables."],
  ['m', "CASE vs COALESCE: `COALESCE(a, b)` is shorthand for…", ["CASE WHEN a IS NOT NULL THEN a ELSE b END", "CASE WHEN a = b THEN a END", "CASE a WHEN NULL THEN b END", "IF(a, b)"], 0, "COALESCE is defined in terms of CASE."],
  ['o', `SELECT name,
  CASE WHEN price < 50 THEN 'cheap'
       WHEN price < 300 THEN 'mid'
       ELSE 'premium' END AS band
FROM products WHERE id IN (2, 3, 4)
ORDER BY id;`, ["Office chair, mid | Desk lamp, cheap | 27\" monitor, premium", "Office chair, premium | Desk lamp, cheap | 27\" monitor, premium", "Office chair, mid | Desk lamp, mid | 27\" monitor, premium", "Office chair, mid | Desk lamp, cheap | 27\" monitor, mid"], 0, "249 mid, 39.90 cheap, 329 premium."],
  ['o', `SELECT CASE WHEN price < 50 THEN 'cheap'
            WHEN price < 300 THEN 'mid'
            ELSE 'premium' END AS band, COUNT(*)
FROM products
GROUP BY band
ORDER BY band;`, ["cheap, 3 | mid, 2 | premium, 2", "cheap, 2 | mid, 3 | premium, 2", "cheap, 3 | mid, 1 | premium, 3", "cheap, 3 | mid, 3 | premium, 1"], 0, "cheap: lamp, cable, pot; mid: chair, keyboard; premium: desk, monitor."],
  ['o', `SELECT SUM(CASE WHEN dept = 'Engineering' THEN salary END) AS eng,
       SUM(CASE WHEN dept = 'Sales' THEN salary END) AS sales,
       SUM(CASE WHEN dept = 'HR' THEN salary END) AS hr
FROM employees;`, ["705000, 346000, NULL", "705000, 346000, 0", "705000, 346000", "1301000, 346000, NULL"], 0, "No HR rows: every CASE gives NULL, and SUM of only NULLs is NULL."],
  ['o', `SELECT CASE status WHEN 'paid' THEN 'P' WHEN 'shipped' THEN 'S' END AS s
FROM orders WHERE id IN (101, 102, 104)
ORDER BY id;`, ["S | P | NULL", "S | P | C", "P | S | NULL", "S | P"], 0, "Cancelled matches no WHEN and there is no ELSE."],
  ['o', `SELECT id FROM orders
ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'paid' THEN 2 WHEN 'shipped' THEN 3 ELSE 4 END, id
LIMIT 4;`, ["105 | 102 | 106 | 108", "101 | 102 | 103 | 104", "105 | 102 | 101 | 103", "104 | 105 | 102 | 106"], 0, "Custom order: pending first, then paid by id."],
  ['o', `SELECT c.name,
  SUM(CASE WHEN o.status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
  SUM(CASE WHEN o.status = 'paid' THEN 1 ELSE 0 END) AS paid
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id IN (1, 2)
GROUP BY c.id, c.name
ORDER BY c.id;`, ["Ada Lovelace, 2, 1 | Grace Hopper, 1, 0", "Ada Lovelace, 1, 2 | Grace Hopper, 1, 0", "Ada Lovelace, 2, 1 | Grace Hopper, 1, 1", "Ada Lovelace, 3, 0 | Grace Hopper, 2, 0"], 0, "A pivot: one row per customer, one column per status."],
  ['o', `SELECT CASE WHEN NULL > 1 THEN 'a' WHEN 1 = 1 THEN 'b' ELSE 'c' END;`, ["a", "b", "c", "NULL"], 1, "The first WHEN is UNKNOWN (skipped), the second is TRUE."],
  ['o', `SELECT IF(COUNT(*) > 5, 'many', 'few') FROM customers;`, ["many", "few", "6", "NULL"], 0, "Six customers."],
  ['o', `UPDATE products SET price = CASE
    WHEN category = 'electronics' THEN price - 10
    WHEN category = 'decor' THEN price + 2
    ELSE price END;
SELECT SUM(price) FROM products;`, ["1238.4", "1266.4", "1246.4", "1228.4"], 0, "Three electronics −30, one decor +2: 1266.40 − 28."],
  ['o', `SELECT COUNT(CASE WHEN salary >= 140000 THEN 1 END),
       COUNT(CASE WHEN salary >= 140000 THEN 1 ELSE 0 END)
FROM employees;`, ["5, 5", "5, 9", "9, 9", "4, 9"], 1, "ELSE 0 is not NULL, so the second COUNT counts every row."],
  ['o', `SELECT name, CASE WHEN manager_id IS NULL THEN 'top' ELSE 'reports' END
FROM employees WHERE id <= 2
ORDER BY id;`, ["Maya, top | Omar, reports", "Maya, reports | Omar, reports", "Maya, top | Omar, top", "Maya, NULL | Omar, reports"], 0, "Test NULL with IS NULL inside a searched CASE."],
  ['o', `SELECT ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1)
FROM orders;`, ["12.5", "12", "13", "0"], 0, "1 of 8 orders. Writing 100.0 forces decimal division; with integers MySQL gives 12.5000 but PostgreSQL and SQLite would give 12."],
  ['t', "Explain conditional aggregation for a pivot, with an example query.", "Conditional aggregation groups by the row key and uses one aggregate per output column, each with a CASE that only lets matching rows through:\nSELECT customer_id, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid, SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped FROM orders GROUP BY customer_id.\nIt is a single scan, portable (MySQL has no PIVOT), and works for sums and averages too. The columns must be known when the query is written; dynamic columns need SQL generated by code or a prepared statement."],
  ['t', "Why does `CASE x WHEN NULL THEN …` never match, and how do you write it correctly?", "A simple CASE compares with =, so CASE x WHEN NULL means x = NULL, which is UNKNOWN even when x is NULL, so that branch is never taken.\nUse a searched CASE: CASE WHEN x IS NULL THEN 'missing' WHEN x = 'paid' THEN … END, or COALESCE(x, 'missing') before the simple CASE."],
  ['t', "What is the ‘first match wins’ rule in CASE and how does it shape bucket logic?", "WHEN branches are tested in order and the first TRUE one returns; later branches are not considered. So overlapping conditions must be ordered from most specific to most general, or written as non-overlapping ranges.\nExample bug: WHEN score >= 50 THEN 'pass' WHEN score >= 80 THEN 'distinction' never yields distinction. Write WHEN score >= 80 first, or use explicit ranges. Always include ELSE for values outside the ranges (including NULL)."],
  ['t', "How can CASE help in ORDER BY and in UPDATE? Give one example of each.", "ORDER BY: custom business order that is not alphabetical, e.g. ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'paid' THEN 2 WHEN 'shipped' THEN 3 ELSE 4 END, ordered_at.\nUPDATE: apply different changes in one pass, e.g. UPDATE products SET price = CASE WHEN category = 'electronics' THEN price * 0.9 WHEN category = 'decor' THEN price * 1.05 ELSE price END. One statement means one transaction, one scan and consistent results."],
  ['t', "When should a mapping implemented with CASE be moved into a table?", "When the same mapping appears in several queries, changes over time, needs translation or extra attributes (sort order, colour, is_final), or is maintained by non-developers.\nA lookup table joined in keeps the logic in data, avoids inconsistent copies, can be indexed and constrained with foreign keys. CASE remains fine for one-off reports or logic intrinsic to a query (buckets, guards)."],
  ['t', "Explain how CASE can protect against errors such as division by zero, and the limits of relying on evaluation order.", "CASE WHEN d = 0 THEN NULL ELSE n / d END avoids dividing when d is zero, because the ELSE branch is not evaluated when the WHEN is true. NULLIF(d, 0) is a shorter equivalent.\nDatabases generally evaluate CASE branches lazily, but aggregates inside branches may be computed earlier, and the optimizer can reorder predicates in WHERE (AND/OR), so do not depend on WHERE evaluation order for safety; put the guard in the expression itself."],
  ['t', "MySQL offers IF() and IFNULL(); why might a team prefer CASE and COALESCE?", "CASE and COALESCE are ANSI standard, so queries move between MySQL, PostgreSQL, SQL Server and SQLite unchanged, and ORMs and linters understand them. CASE also handles many branches cleanly, where IF must be nested.\nIF/IFNULL are shorter and fine in MySQL-only code; just be consistent."],
  ['t', "What are the type rules of a CASE expression, and what surprise can mixing types cause?", "The result type is a common type of all THEN/ELSE results: integers and decimals become DECIMAL, numbers and strings can become a string. Then ordering and comparisons follow that type.\nSurprise: CASE WHEN … THEN 10 ELSE 'n/a' END turns the column into a string, so ORDER BY sorts '10' before '9'. Keep branches the same type and format for display in the application."],
  ['t', "How would you build a histogram of order totals in buckets of 0–100, 100–500 and 500+?", "First compute totals per order, then bucket and count:\nWITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) SELECT CASE WHEN total < 100 THEN '0-100' WHEN total < 500 THEN '100-500' ELSE '500+' END AS bucket, COUNT(*) FROM t GROUP BY bucket ORDER BY MIN(total).\nOrdering by MIN(total) keeps buckets in numeric order; to show empty buckets, LEFT JOIN from a small table of bucket definitions."],
  ['t', "Explain why `SUM(CASE … THEN 1 ELSE 0 END)` and `COUNT(CASE … THEN 1 END)` both count matches, but `COUNT(CASE … THEN 1 ELSE 0 END)` does not.", "SUM adds 1 for matches and 0 for others: the sum is the number of matches. COUNT counts non-NULL values: without ELSE, non-matches produce NULL and are skipped, so it counts matches.\nWith ELSE 0, non-matches produce 0, which is not NULL, so COUNT counts every row. In MySQL SUM(condition) also works because a boolean is 0/1."],
  ['c', "Price bands", "Return each product’s `name` and a `band`: **'budget'** under 40, **'standard'** from 40 up to (not including) 300, otherwise **'premium'**.", `SELECT name, price FROM products;`, '', `SELECT name,
  CASE WHEN price < 40 THEN 'budget'
       WHEN price < 300 THEN 'standard'
       ELSE 'premium' END AS band
FROM products;`],
  ['c', "Pivot statuses per customer", "One row per customer **who ordered**: `name`, `paid`, `shipped`, `other` (counts of their orders by status).", `SELECT c.name, o.status
FROM customers c JOIN orders o ON o.customer_id = c.id;`, '', `SELECT c.name,
  SUM(CASE WHEN o.status = 'paid' THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN o.status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
  SUM(CASE WHEN o.status NOT IN ('paid', 'shipped') THEN 1 ELSE 0 END) AS other
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;`],
  ['c', "Custom sort order", "Return order `id` and `status`, sorted **pending, paid, shipped, cancelled**, and by id within each status.", `SELECT id, status FROM orders ORDER BY status, id;`, '', `SELECT id, status FROM orders
ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'paid' THEN 2 WHEN 'shipped' THEN 3 ELSE 4 END, id;`, true],
],

'string-date-functions': [
  ['m', "Which function joins strings in MySQL?", ["||", "CONCAT()", "+", "JOIN()"], 1, "|| is OR in default MySQL mode."],
  ['m', "`CONCAT('a', NULL, 'b')` in MySQL returns…", ["'ab'", "NULL", "'aNULLb'", "Error"], 1, "Use CONCAT_WS or COALESCE to skip NULLs."],
  ['m', "`CONCAT_WS('-', 'a', NULL, 'b')` returns…", ["NULL", "'a-b'", "'a--b'", "'-a-b'"], 1, "WS = with separator; NULLs are skipped."],
  ['m', "`SUBSTRING('database', 1, 4)` returns…", ["'data'", "'atab'", "'base'", "'datab'"], 0, "Positions start at 1."],
  ['m', "LENGTH vs CHAR_LENGTH in MySQL?", ["Same", "LENGTH counts bytes; CHAR_LENGTH counts characters", "LENGTH counts words", "CHAR_LENGTH counts bytes"], 1, "'é' is 2 bytes in utf8mb4."],
  ['m', "Which function removes spaces at both ends?", ["STRIP", "TRIM", "CLEAN", "CUT"], 1, "LTRIM/RTRIM for one side."],
  ['m', "What does `ROUND(2.345, 2)` return?", ["2.34", "2.35", "2.3", "2"], 1, "Exact-value DECIMAL rounds half away from zero."],
  ['m', "What does `TRUNCATE(2.789, 1)` return in MySQL?", ["2.8", "2.7", "3", "2.78"], 1, "Cuts digits without rounding."],
  ['m', "`DATE_FORMAT(d, '%Y-%m')` returns…", ["A DATE", "A string like '2025-06'", "A number", "A TIMESTAMP"], 1, "Format for display or grouping labels."],
  ['m', "`DATEDIFF('2025-06-20', '2025-06-01')` returns…", ["-19", "19", "20", "'19 days'"], 1, "First minus second, in days, ignoring times."],
  ['m', "Which function adds 7 days to a date in MySQL?", ["d + 7 (always safe)", "DATE_ADD(d, INTERVAL 7 DAY)", "ADD_DAYS(d, 7)", "DATEADD(day, 7, d)"], 1, "DATEADD(day, …) is SQL Server."],
  ['m', "`TIMESTAMPDIFF(MONTH, '2025-01-31', '2025-02-28')` returns…", ["1", "0", "28", "-1"], 1, "Only complete months count."],
  ['m', "Why is `WHERE DATE(ordered_at) = '2025-06-01'` slow on a big table?", ["DATE() is slow", "The function on the column prevents an index range scan", "Dates cannot be compared", "It is not slow"], 1, "Use ordered_at >= '2025-06-01' AND ordered_at < '2025-06-02'."],
  ['m', "What does NOW() return within one statement called twice?", ["Different times", "The same value: the statement’s start time (SYSDATE() differs)", "NULL", "UTC only"], 1, "Consistent within a statement."],
  ['m', "Which converts between time zones in MySQL?", ["TZ()", "CONVERT_TZ(dt, from, to)", "AT TIME ZONE", "SET_TZ"], 1, "Named zones need the time zone tables loaded."],
  ['m', "`LOWER(email) = 'ada@example.com'` in WHERE…", ["Uses the email index", "Prevents normal index use; a functional index on (LOWER(email)) can help", "Is required in MySQL", "Errors"], 1, "MySQL 8.0.13+ supports functional key parts."],
  ['m', "`REPLACE('a-b-c', '-', '')` returns…", ["'abc'", "'a-b-c'", "'a b c'", "NULL"], 0, "Replaces every occurrence."],
  ['m', "`LPAD('7', 3, '0')` returns…", ["'700'", "'007'", "'7'", "'0007'"], 1, "Pads on the left to length 3."],
  ['m', "Which returns the last day of the month?", ["END_OF_MONTH(d)", "LAST_DAY(d)", "EOMONTH(d) in MySQL", "MONTH_END(d)"], 1, "EOMONTH is SQL Server."],
  ['m', "`DAYNAME('2025-06-01')` returns…", ["'Monday'", "'Sunday'", "1", "'Sun'"], 1, "June 1, 2025 is a Sunday."],
  ['o', `SELECT CONCAT(name, ' <', email, '>') FROM customers WHERE id = 1;`, ["Ada Lovelace <ada@example.com>", "Ada Lovelace<ada@example.com>", "NULL", "Ada Lovelace <ada@example.com"], 0, "CONCAT joins the pieces."],
  ['o', `SELECT CONCAT(name, ' <', email, '>') FROM customers WHERE id = 6;`, ["Margaret Hamilton <>", "NULL", "Margaret Hamilton", "Margaret Hamilton <NULL>"], 1, "One NULL argument makes MySQL’s CONCAT return NULL."],
  ['o', `SELECT CONCAT_WS(' | ', name, email, city) FROM customers WHERE id = 6;`, ["Margaret Hamilton | Boston", "NULL", "Margaret Hamilton |  | Boston", "Margaret Hamilton | NULL | Boston"], 0, "CONCAT_WS skips NULL values."],
  ['o', `SELECT UPPER(SUBSTRING(name, 1, 3)) FROM customers WHERE id = 2;`, ["GRA", "Gra", "RAC", "GRACE"], 0, "First three characters, upper-cased."],
  ['o', `SELECT LEFT(sku, 3), RIGHT(sku, 4) FROM products WHERE id = 5;`, ["KBD, 0005", "KBD-, 0005", "KB, 005", "MON, 0004"], 0, "LEFT/RIGHT take n characters from each end."],
  ['o', `SELECT DATEDIFF('2025-08-09', '2025-06-01');`, ["69", "70", "-69", "68"], 0, "June has 29 days left after the 1st, July 31, plus 9 in August."],
  ['o', `SELECT DATE_FORMAT(ordered_at, '%Y-%m') AS m, COUNT(*)
FROM orders GROUP BY m ORDER BY m;`, ["2025-06, 3 | 2025-07, 3 | 2025-08, 2", "2025-06, 2 | 2025-07, 4 | 2025-08, 2", "2025-06, 3 | 2025-07, 2 | 2025-08, 3", "06, 3 | 07, 3 | 08, 2"], 0, "Orders per month."],
  ['o', `SELECT DATE_ADD('2025-06-01', INTERVAL 30 DAY);`, ["2025-07-01", "2025-06-31", "2025-07-02", "2025-06-30"], 0, "June has 30 days."],
  ['o', `SELECT ROUND(39.9 * 1.2, 2), FLOOR(39.9), CEIL(39.1);`, ["47.88, 39, 40", "47.88, 40, 40", "47.9, 39, 39", "47.88, 39, 39"], 0, "FLOOR goes down, CEIL goes up."],
  ['o', `SELECT REPLACE(LOWER(name), ' ', '.') FROM customers WHERE id = 3;`, ["alan.turing", "Alan.Turing", "alan turing", "alan_turing"], 0, "Lower-case then replace spaces."],
  ['o', `SELECT name FROM employees
WHERE hired_at >= '2023-01-01' AND hired_at < '2024-01-01'
ORDER BY hired_at;`, ["Tom | Ines", "Ines | Tom", "Tom | Ines | Kofi", "Kofi | Sara"], 0, "A sargable year range instead of YEAR(hired_at) = 2023."],
  ['o', `SELECT TIMESTAMPDIFF(YEAR, hired_at, '2025-06-01') AS yrs
FROM employees WHERE name IN ('Maya', 'Sara')
ORDER BY yrs DESC;`, ["6 | 0", "7 | 1", "6 | 1", "5 | 0"], 0, "Maya: full years from 2019-01-07; Sara was hired in July 2024, less than a year."],
  ['t', "Why can wrapping a column in a function in WHERE make a query slow, and how do you rewrite common cases?", "An index stores raw column values in order. WHERE DATE(ordered_at) = '2025-06-01' or WHERE LOWER(email) = ? asks for a computed value, so MySQL cannot seek in the index and evaluates the function on every row.\nRewrites: ranges on the raw column (ordered_at >= '2025-06-01' AND ordered_at < '2025-06-02'); store data normalized (emails lower-cased on write); or create a functional index / indexed generated column on the expression (MySQL 8.0.13+: INDEX ((LOWER(email))))."],
  ['t', "Explain the difference between DATETIME arithmetic with DATE_ADD and adding numbers directly (`ordered_at + 1`).", "DATE_ADD(d, INTERVAL 1 DAY) understands calendars: month lengths, leap years, and month-end clamping (2025-01-31 + 1 MONTH = 2025-02-28).\n`ordered_at + 1` converts the datetime to a number like 20250601101500 and adds 1, giving a meaningless number, not a date. Always use DATE_ADD/DATE_SUB/INTERVAL syntax or TIMESTAMPDIFF for date math."],
  ['t', "How should applications handle time zones with MySQL?", "Store instants in UTC: either TIMESTAMP columns (converted using the session time_zone) or DATETIME with the application always writing UTC. Set the connection time_zone explicitly ('+00:00') so conversion never depends on server defaults.\nConvert to the user’s zone at the edges (application or CONVERT_TZ with loaded zone tables). For ‘local business day’ reports, convert before grouping. Keep DATE for pure calendar dates like birthdays."],
  ['t', "What is the difference between LENGTH and CHAR_LENGTH, and why does it matter for validation and indexes?", "LENGTH returns bytes, CHAR_LENGTH characters. In utf8mb4 one character takes 1–4 bytes, so 'José' has 4 characters and 5 bytes, and an emoji 1 character and 4 bytes.\nValidation of user-visible limits should use CHAR_LENGTH (VARCHAR(n) also counts characters), while index key limits, row sizes and storage are in bytes, which is why indexing long utf8mb4 VARCHARs can hit the 3072-byte limit."],
  ['t', "How do ROUND and TRUNCATE behave in MySQL, and why should money rounding be explicit?", "ROUND(x, d) rounds to d decimals; for exact DECIMAL values it rounds half away from zero (2.345 → 2.35), for approximate FLOAT/DOUBLE it follows the C library (often half to even). TRUNCATE(x, d) cuts digits without rounding.\nMoney rules (tax per line vs per invoice, banker’s rounding) are business decisions. Round at defined steps with DECIMAL types, in one place, so database reports and application totals agree."],
  ['t', "How would you count orders per calendar month in MySQL, and how would you show months with no orders?", "Group by a month key: SELECT DATE_FORMAT(ordered_at, '%Y-%m') AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month. (Or YEAR() and MONTH(), or the first day of the month.)\nMonths without orders need a month series: a calendar table or a recursive CTE generating the first day of each month, LEFT JOIN orders on ordered_at >= month_start AND ordered_at < month_start + INTERVAL 1 MONTH, COUNT(o.id)."],
  ['t', "What are common string functions you would use to clean imported data in SQL?", "TRIM/LTRIM/RTRIM remove spaces; REPLACE removes or swaps characters; UPPER/LOWER normalize case; SUBSTRING/LEFT/RIGHT/SUBSTRING_INDEX extract parts (SUBSTRING_INDEX(email, '@', -1) gives the domain); NULLIF(TRIM(col), '') turns empty strings into NULL; REGEXP_REPLACE (MySQL 8) handles patterns; CAST converts to numbers or dates; STR_TO_DATE parses date strings.\nRun cleaning in a staging table, check counts before and after, then move data to the real table with constraints."],
  ['t', "Explain why NOW() and SYSDATE() can return different values, and why it matters for replication.", "NOW() (and CURRENT_TIMESTAMP) returns the time the statement started, constant within the statement and stored-routine call. SYSDATE() returns the time at the moment it is evaluated, so it can change within a statement.\nWith statement-based replication, NOW() replicates correctly because the binlog carries the timestamp; SYSDATE() can produce different values on the replica unless --sysdate-is-now is set. Row-based replication avoids the problem."],
  ['t', "How does collation influence string comparison, sorting and functions like LOWER in MySQL?", "The collation defines character equality and order. With utf8mb4_0900_ai_ci, comparisons ignore case and accents ('Ada' = 'ada', 'é' = 'e'), ORDER BY uses linguistic rules, and GROUP BY and UNIQUE treat such strings as equal.\nThat makes LOWER() unnecessary for case-insensitive matching. For exact comparisons (tokens, passwords hashes, codes) use utf8mb4_bin or BINARY columns. Joining columns with different collations can fail (illegal mix) or block index use."],
  ['t', "How do you calculate someone’s age or tenure in whole years correctly in MySQL?", "Use TIMESTAMPDIFF(YEAR, start_date, CURDATE()): it counts complete years, considering month and day, so someone hired on 2024-07-01 has 0 years on 2025-06-01.\nDATEDIFF(…)/365 is wrong around leap years and birthdays, and YEAR(now) - YEAR(start) overcounts before the anniversary. For many rows, compute against a fixed reference date passed as a parameter to keep results reproducible."],
  ['c', "Email domains", "Return each distinct **email domain** (the part after `@`) as `domain`, for customers that have an email, sorted alphabetically.", `SELECT email FROM customers;`, '', `SELECT DISTINCT SUBSTRING(email, INSTR(email, '@') + 1) AS domain
FROM customers
WHERE email IS NOT NULL
ORDER BY domain;`, true],
  ['c', "Orders per month", "Return `month` formatted as `YYYY-MM` and the number of orders `orders` in that month, oldest month first.", `SELECT ordered_at FROM orders;`, '', `SELECT DATE_FORMAT(ordered_at, '%Y-%m') AS month, COUNT(*) AS orders
FROM orders
GROUP BY month
ORDER BY month;`, true],
  ['c', "Days since joining", "Return each customer’s `name` and `days` = number of days between their `joined_at` and **2025-09-01**, longest-standing customer first.", `SELECT name, joined_at FROM customers;`, '', `SELECT name, DATEDIFF('2025-09-01', joined_at) AS days
FROM customers
ORDER BY days DESC;`, true],
],
};
