export default {
'subqueries': [
  ['m', "A **scalar** subquery must return…", ["Any number of rows", "At most one row with one column", "One column, many rows", "A table"], 1, "More than one row raises ‘Subquery returns more than 1 row’."],
  ['m', "A scalar subquery that returns no rows yields…", ["0", "NULL", "An error", "An empty string"], 1, "Wrap in COALESCE if needed."],
  ['m', "Where can a subquery appear?", ["Only in WHERE", "In SELECT, FROM (derived table), WHERE, HAVING, and as a value in INSERT/UPDATE", "Only in FROM", "Only in HAVING"], 1, "Results are tables: closure."],
  ['m', "In MySQL, a derived table (subquery in FROM) must have…", ["An index", "An alias", "A LIMIT", "An ORDER BY"], 1, "Every derived table must have its own alias."],
  ['m', "`WHERE price > (SELECT AVG(price) FROM products)` is…", ["Correlated", "A non-correlated scalar subquery, evaluated once", "A join", "Invalid"], 1, "It does not reference the outer row."],
  ['m', "`WHERE price > ALL (SELECT price FROM products WHERE category = 'decor')` means…", ["Greater than at least one", "Greater than every value returned", "Equal to all", "Greater than the sum"], 1, "> ALL = > MAX (careful with NULLs and empty sets)."],
  ['m', "`> ANY (subquery)` is equivalent to…", ["> MAX", "> MIN (greater than at least one value)", "= ANY", "IN"], 1, "= ANY is the same as IN."],
  ['m', "What does `x > ALL (empty subquery)` return?", ["FALSE", "TRUE", "NULL", "Error"], 1, "Vacuous truth: there is no value to violate it."],
  ['m', "A row subquery compares several columns: which syntax is valid in MySQL?", ["WHERE (a, b) = (SELECT x, y FROM t LIMIT 1)", "WHERE a, b = SELECT x, y", "WHERE [a, b] = …", "Not supported"], 0, "Row constructors."],
  ['m', "A subquery in the SELECT list that references the outer row is…", ["Not allowed", "A correlated scalar subquery, evaluated per outer row (conceptually)", "A derived table", "A CTE"], 1, "Index the correlation column."],
  ['m', "Can a derived table reference columns from other tables in the same FROM clause?", ["Yes, always", "Only as a LATERAL derived table (MySQL 8.0.14+)", "Never in any database", "Only in WHERE"], 1, "LATERAL lets it see preceding tables."],
  ['m', "Why might `IN (SELECT …)` be preferable to a JOIN for filtering?", ["It returns more columns", "It does not duplicate outer rows when the subquery has duplicates", "It is required", "It avoids indexes"], 1, "Semi-join semantics."],
  ['m', "MySQL may merge a derived table into the outer query. This is called…", ["Materialization", "Derived merge", "Pushdown hashing", "Inlining views only"], 1, "Otherwise it materializes into a temporary table."],
  ['m', "Can you use LIMIT inside an IN subquery in MySQL?", ["Yes", "No: ‘This version doesn’t yet support LIMIT & IN/ALL/ANY/SOME subquery’ (wrap it in a derived table)", "Only LIMIT 1", "Only with ORDER BY"], 1, "A known MySQL limitation."],
  ['m', "Which is a correct ‘products priced above their category average’ approach?", ["Non-correlated subquery", "Correlated subquery on category, or join to a derived table of averages per category", "GROUP BY only", "HAVING price > AVG(price)"], 1, "Each row compares with its own group."],
  ['m', "A subquery used as a value in INSERT (`INSERT INTO t (x) VALUES ((SELECT MAX(id) FROM u))`)…", ["Is invalid", "Works if it returns one value", "Needs a join", "Needs a CTE"], 1, "Scalar subqueries are expressions."],
  ['m', "Subquery error ‘Operand should contain 1 column(s)’ means…", ["Too many rows", "The subquery returns more than one column where one is expected", "Syntax error", "Missing alias"], 1, "Return a single column for =, IN, scalar uses."],
  ['m', "Is there a performance difference between `SELECT … WHERE id IN (subquery)` and the equivalent JOIN in MySQL 8?", ["Always huge", "Often none: the optimizer converts semi-joins to joins; check EXPLAIN", "IN is always faster", "JOIN never works"], 1, "Measure, do not guess."],
  ['m', "Derived tables are useful to…", ["Create indexes", "Compute an intermediate result (e.g. totals per order) and then filter or join it", "Store data", "Lock rows"], 1, "Or use a CTE for readability."],
  ['m', "What does `SELECT (SELECT COUNT(*) FROM orders) / (SELECT COUNT(*) FROM customers)` compute?", ["An error", "Orders per customer as one value", "A table", "A join"], 1, "Two scalar subqueries in an expression."],
  ['o', `SELECT name FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;`, ["Standing desk | 27\" monitor | Office chair", "Standing desk | 27\" monitor", "Standing desk", "Standing desk | 27\" monitor | Office chair | Mechanical keyboard"], 0, "Average ≈ 180.91."],
  ['o', `SELECT (SELECT MAX(price) FROM products) - (SELECT MIN(price) FROM products);`, ["486.5", "499", "12.5", "480.5"], 0, "Two scalar subqueries in one expression."],
  ['o', `SELECT name FROM customers WHERE id = (SELECT customer_id FROM orders WHERE id = 108);`, ["Linus Torvalds", "Katherine Johnson", "(no rows)", "Ada Lovelace"], 0, "Order 108 belongs to customer 5."],
  ['o', `SELECT (SELECT name FROM customers WHERE id = 99) IS NULL;`, ["0", "1", "(no rows)", "Error"], 1, "An empty scalar subquery is NULL."],
  ['o', `SELECT t.order_id, t.total FROM (
  SELECT order_id, SUM(qty * unit_price) AS total
  FROM order_items GROUP BY order_id
) AS t
WHERE t.total < 200
ORDER BY t.total;`, ["105, 72 | 102, 156.5", "102, 156.5", "105, 72", "105, 72 | 102, 156.5 | 104, 249"], 0, "Filter on an aggregate computed in a derived table."],
  ['o', `SELECT COUNT(*) FROM products
WHERE price > (SELECT MAX(price) FROM products WHERE category = 'electronics');`, ["0", "1", "2", "3"], 1, "Only the desk (499) beats every electronics price. In MySQL `> ALL (SELECT price …)` gives the same here (the playground engine has no ANY/ALL)."],
  ['o', `SELECT COUNT(*) FROM products
WHERE price > (SELECT MIN(price) FROM products WHERE category = 'electronics');`, ["6", "5", "7", "1"], 0, "Everything except the cable (12.50). This is what `> ANY (SELECT price …)` means in MySQL."],
  ['o', `SELECT COUNT(*) FROM products WHERE price > (SELECT MAX(price) FROM products WHERE 1 = 0);`, ["0", "7", "NULL", "Error"], 0, "MAX of an empty set is NULL, so every comparison is UNKNOWN. Note the difference: `> ALL (empty set)` would be TRUE for all 7 rows."],
  ['o', `SELECT name FROM employees
WHERE (dept, salary) = (SELECT dept, MAX(salary) FROM employees WHERE dept = 'Sales' GROUP BY dept);`, ["Lena", "Ines | Kofi", "Maya", "(no rows)"], 0, "Row subquery comparing two columns at once."],
  ['o', `SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS n
FROM customers c
ORDER BY n DESC, c.name
LIMIT 2;`, ["Ada Lovelace, 3 | Grace Hopper, 2", "Ada Lovelace, 3 | Alan Turing, 1", "Grace Hopper, 2 | Ada Lovelace, 3", "Ada Lovelace, 5 | Grace Hopper, 3"], 0, "A correlated scalar subquery per customer."],
  ['o', `SELECT ROUND(AVG(n), 2) FROM (
  SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id
) AS per_customer;`, ["1.6", "1.33", "8", "1.5"], 0, "8 orders over 5 customers who ordered."],
  ['o', `SELECT name FROM products
WHERE category IN (SELECT category FROM products GROUP BY category HAVING COUNT(*) = 1)
ORDER BY name;`, ["Desk lamp | Plant pot", "Plant pot", "Desk lamp", "Office chair | Standing desk"], 0, "Products alone in their category: lighting and decor."],
  ['t', "List the kinds of subqueries by shape (scalar, row, table) and where each can be used.", "Scalar: one row, one column; usable anywhere a value is: SELECT list, WHERE comparisons, SET clauses, VALUES. Row: one row, several columns; used with row constructors (a, b) = (SELECT x, y …). Table: any number of rows and columns; used in FROM as a derived table (needs an alias), with IN / EXISTS / ANY / ALL in WHERE and HAVING, and in INSERT … SELECT.\nNon-correlated subqueries can be evaluated once; correlated ones reference the outer row."],
  ['t', "Explain the semantics of ANY and ALL, including empty sets and NULLs.", "x > ANY (S) is TRUE if x is greater than at least one value in S (equivalent to x > MIN(S) without NULLs); = ANY is IN. x > ALL (S) is TRUE if x is greater than every value (x > MAX(S)); <> ALL is NOT IN.\nEdge cases: ALL over an empty set is TRUE, ANY over an empty set is FALSE. If S contains NULL and no definite answer exists, the result is UNKNOWN, so > ALL with a NULL can reject everything, like NOT IN. MIN/MAX-based rewrites behave differently on empty sets (they return NULL)."],
  ['t', "What is a derived table, and how does MySQL execute it (merge vs materialize)?", "A derived table is a subquery in FROM, given an alias and used like a table. MySQL either merges it into the outer query (like inlining a view), so the optimizer sees base tables and can use their indexes, or materializes it into an internal temporary table, sometimes adding an automatic index on it for joins.\nAggregates, DISTINCT, LIMIT, UNION and window functions prevent merging. EXPLAIN shows DERIVED for materialization. The optimizer_switch derived_merge controls the behaviour."],
  ['t', "When would you write a subquery instead of a join, and when a join instead of a subquery?", "Subquery when you filter by existence or membership (IN/EXISTS) without needing the other table’s columns, when you need a scalar like an overall average, or when you want an intermediate aggregation (derived table) before joining.\nJoin when you need columns from both tables in the output or one row per match. In MySQL 8 many subqueries are rewritten into joins anyway, so prefer the clearest form and verify the plan."],
  ['t', "What is a LATERAL derived table and what problem does it solve?", "A LATERAL derived table (MySQL 8.0.14+) can reference columns of tables listed before it in the FROM clause, like a correlated subquery that returns a whole table.\nExample: for each customer, their two most recent orders: FROM customers c, LATERAL (SELECT * FROM orders o WHERE o.customer_id = c.id ORDER BY ordered_at DESC LIMIT 2) AS recent. Without LATERAL you would need window functions or a correlated subquery per column."],
  ['t', "Why does MySQL reject `SELECT … WHERE id IN (SELECT … LIMIT 5)` and how do you work around it?", "MySQL does not support LIMIT in subqueries used with IN, ALL, ANY or SOME. Wrap the limited query in a derived table so it is materialized first: WHERE id IN (SELECT id FROM (SELECT id FROM t ORDER BY created_at DESC LIMIT 5) AS x).\nAlternatively, join to the derived table, or use a window function (ROW_NUMBER() ≤ 5) in a CTE."],
  ['t', "How do you find rows above their group’s average with a subquery, and what are two alternatives?", "Correlated subquery: SELECT * FROM products p WHERE price > (SELECT AVG(price) FROM products WHERE category = p.category).\nAlternatives: join to a derived table of averages per category (one aggregation pass), or a window function: SELECT * FROM (SELECT p.*, AVG(price) OVER (PARTITION BY category) AS cat_avg FROM products p) x WHERE price > cat_avg, which computes all group averages in one scan."],
  ['t', "What errors are typical with scalar subqueries, and how do you defend against them?", "‘Subquery returns more than 1 row’ when the subquery is not guaranteed unique, and ‘Operand should contain 1 column(s)’ when it returns several columns. Empty results silently become NULL, which can make comparisons UNKNOWN.\nDefend by filtering on a unique key, aggregating (MAX, MIN, SUM), adding LIMIT 1 only when any row is truly acceptable (with ORDER BY), and COALESCE-ing the result when NULL is not wanted."],
  ['t', "Explain closure in practice: how can the output of one query feed another?", "Every SELECT returns a table, so it can be used where a table is expected: as a derived table in FROM, in a CTE, in a view, in IN/EXISTS, as a scalar in an expression, or as the source of INSERT … SELECT and CREATE TABLE … AS SELECT.\nThis lets you build complex logic in layers: compute totals per order, then filter totals, then join to customers. CTEs make the layering readable; the optimizer may still merge layers."],
  ['t', "How would you compute each order’s share of its customer’s total spend using subqueries?", "Compute order totals in one derived table and customer totals in another (or the same with a window function), then divide:\nSELECT t.order_id, t.customer_id, t.total, t.total / c.total AS share FROM (SELECT o.id AS order_id, o.customer_id, SUM(oi.qty * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, o.customer_id) t JOIN (SELECT o.customer_id, SUM(oi.qty * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id) c ON c.customer_id = t.customer_id.\nWith window functions: SUM(total) OVER (PARTITION BY customer_id) replaces the second derived table."],
  ['c', "Above the average", "Return `name` and `price` of products priced **above the average price**, plus `vs_avg` = how far above it they are, rounded to 2 decimals.", `SELECT name, price FROM products;`, '', `SELECT name, price, ROUND(price - (SELECT AVG(price) FROM products), 2) AS vs_avg
FROM products
WHERE price > (SELECT AVG(price) FROM products);`],
  ['c', "Big orders", "Using a derived table of order totals, return `order_id` and `total` for orders whose total is **above 500**, largest first.", `SELECT order_id, qty * unit_price AS total
FROM order_items;`, '', `SELECT t.order_id, t.total
FROM (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) AS t
WHERE t.total > 500
ORDER BY t.total DESC;`, true],
  ['c', "Latest order per customer", "For each customer who ordered, return `name` and the `id` of their **most recent** order as `last_order`.", `SELECT c.name, o.id AS last_order
FROM customers c JOIN orders o ON o.customer_id = c.id;`, '', `SELECT c.name, o.id AS last_order
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.ordered_at = (SELECT MAX(o2.ordered_at) FROM orders o2 WHERE o2.customer_id = c.id);`],
],

'correlated-subqueries': [
  ['m', "A correlated subquery is one that…", ["Runs once", "References a column from the outer query", "Uses a JOIN", "Has GROUP BY"], 1, "It must be (conceptually) re-evaluated per outer row."],
  ['m', "Conceptual cost of a correlated subquery without optimization?", ["Once per query", "Once per outer row", "Once per index", "Zero"], 1, "N outer rows × cost of the inner query."],
  ['m', "Which index makes `(SELECT MAX(ordered_at) FROM orders o2 WHERE o2.customer_id = c.id)` cheap?", ["orders(status)", "orders(customer_id, ordered_at)", "customers(name)", "orders(id)"], 1, "The MAX is the last entry of the customer’s index range."],
  ['m', "Correlated subquery for ‘products above their category average’ compares each row with…", ["The global average", "The average of products in the same category as that row", "The previous row", "Nothing"], 1, "Correlation on category."],
  ['m', "Can a correlated subquery appear in the SELECT list?", ["No", "Yes, as a per-row computed value", "Only in WHERE", "Only in HAVING"], 1, "E.g. order count per customer."],
  ['m', "A common rewrite of a correlated aggregate subquery is…", ["CROSS JOIN", "Join to a derived table grouped by the correlation key (or a window function)", "UNION", "DISTINCT"], 1, "Aggregate once instead of per row."],
  ['m', "EXISTS subqueries are almost always…", ["Non-correlated", "Correlated", "Scalar", "Derived tables"], 1, "They test the current outer row."],
  ['m', "MySQL caches correlated subquery results for repeated outer values?", ["Never", "It can (subquery cache / materialization strategies), but do not rely on it", "Always", "Only with hints"], 1, "Indexes are the reliable fix."],
  ['m', "‘Top earner per department’ with a correlated subquery:", ["WHERE salary = (SELECT MAX(salary) FROM employees e2 WHERE e2.dept = e.dept)", "GROUP BY dept", "ORDER BY salary LIMIT 1", "HAVING MAX(salary)"], 0, "Returns ties too."],
  ['m', "A correlated subquery in UPDATE (`SET total = (SELECT SUM(…) FROM items WHERE items.order_id = orders.id)`)…", ["Is invalid", "Updates each row with its own computed value", "Updates all rows with one value", "Needs a trigger"], 1, "Classic denormalized total refresh."],
  ['m', "‘Running count’ via correlated subquery (`SELECT COUNT(*) FROM t t2 WHERE t2.id <= t.id`) is…", ["O(n)", "O(n²) without help; window functions do it in one pass", "Constant", "Not possible"], 1, "Prefer COUNT(*) OVER (ORDER BY id)."],
  ['m', "Correlation name scope: inside the subquery, an unqualified column name resolves to…", ["The outer table first", "The nearest (inner) table that has it, then outer tables", "An error always", "Random"], 1, "A typo can silently correlate to the outer table: qualify columns."],
  ['m', "A famous bug: `WHERE id IN (SELECT id FROM orders)` where the intended column was customer_id. Why does it run?", ["It errors", "If the inner table has id, it compares order ids with customer ids; if it did not, id would resolve to the outer table and match everything", "It is fine", "MySQL fixes it"], 1, "Always qualify columns in subqueries."],
  ['m', "Which is usually fastest in MySQL 8 for ‘customers with at least one order’?", ["Correlated COUNT(*) > 0", "EXISTS (correlated)", "JOIN + DISTINCT", "All equal"], 1, "EXISTS stops at the first match and becomes a semi-join."],
  ['m', "A correlated subquery that references two outer tables…", ["Is invalid", "Is allowed", "Needs LATERAL", "Needs a CTE"], 1, "Correlation can use any outer column."],
  ['m', "Which window function replaces ‘previous order date’ correlated subqueries?", ["ROW_NUMBER", "LAG", "NTILE", "RANK"], 1, "LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)."],
  ['m', "Can a derived table (non-LATERAL) be correlated with the outer query?", ["Yes", "No: only subqueries in SELECT/WHERE/HAVING (or LATERAL derived tables) can", "Only in PostgreSQL", "Only with USING"], 1, "LATERAL was added for this."],
  ['m', "Correlated subquery `(SELECT name FROM customers c WHERE c.id = o.customer_id)` in a SELECT list is equivalent to…", ["An INNER JOIN", "A LEFT JOIN to customers on a unique key", "A CROSS JOIN", "A semi-join"], 1, "Missing customers give NULL rather than dropping the order."],
  ['m', "Why can a correlated subquery be fine on small outer sets?", ["It is cached", "N is small and each probe uses an index: total cost is low", "It runs once", "It is never fine"], 1, "Cost = outer rows × probe cost."],
  ['m', "‘Second highest salary per department’ with a correlated subquery uses…", ["COUNT of distinct higher salaries in the same dept = 1", "MAX only", "LIMIT 2", "GROUP BY only"], 0, "Or DENSE_RANK() = 2."],
  ['o', `SELECT name, salary FROM employees e
WHERE salary = (SELECT MAX(salary) FROM employees e2 WHERE e2.dept = e.dept)
ORDER BY name;`, ["Lena, 150000 | Maya, 250000 | Omar, 180000", "Maya, 250000", "Omar, 180000 | Lena, 150000", "Lena, 150000 | Omar, 180000"], 0, "Top earner of each department."],
  ['o', `SELECT p.name FROM products p
WHERE p.price > (SELECT AVG(p2.price) FROM products p2 WHERE p2.category = p.category)
ORDER BY p.name;`, ["27\" monitor | Standing desk", "27\" monitor | Mechanical keyboard | Standing desk", "Standing desk", "27\" monitor"], 0, "Electronics average ≈ 153.5, furniture 374."],
  ['o', `SELECT o.id, (SELECT name FROM customers c WHERE c.id = o.customer_id) AS who
FROM orders o WHERE o.id IN (101, 104)
ORDER BY o.id;`, ["101, Ada Lovelace | 104, Alan Turing", "101, Ada Lovelace", "104, Alan Turing", "101, NULL | 104, NULL"], 0, "A per-row lookup."],
  ['o', `SELECT id, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS lines
FROM orders o
ORDER BY lines DESC, id
LIMIT 1;`, ["106, 3", "101, 2", "103, 2", "106, 2"], 0, "Order 106 has three lines."],
  ['o', `SELECT name FROM employees e
WHERE (SELECT COUNT(DISTINCT salary) FROM employees e2
       WHERE e2.dept = e.dept AND e2.salary > e.salary) = 1
ORDER BY name;`, ["Ines | Kofi | Mei", "Mei", "Ines | Kofi", "Mei | Ravi"], 0, "Second-highest salary per department: Mei (145000) in Engineering; Ines and Kofi tie in Sales."],
  ['o', `SELECT o.id, (SELECT MAX(o2.ordered_at) FROM orders o2
              WHERE o2.customer_id = o.customer_id AND o2.ordered_at < o.ordered_at) AS prev
FROM orders o WHERE o.customer_id = 1
ORDER BY o.id;`, ["101, NULL | 102, 2025-06-01 10:15:00 | 107, 2025-06-20 18:40:00", "101, 2025-06-01 10:15:00 | 102, 2025-06-20 18:40:00", "102, 2025-06-01 10:15:00 | 107, 2025-06-20 18:40:00", "101, NULL | 102, NULL | 107, NULL"], 0, "The previous order of the same customer."],
  ['o', `SELECT COUNT(*) FROM customers c
WHERE (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) = 0;`, ["0", "1", "5", "6"], 1, "Works, but NOT EXISTS stops sooner."],
  ['o', `SELECT id, (SELECT COUNT(*) FROM employees e2 WHERE e2.id <= e.id) AS running
FROM employees e
WHERE id IN (3, 9)
ORDER BY id;`, ["3, 3 | 9, 9", "3, 1 | 9, 2", "3, 6 | 9, 0", "3, 3 | 9, 3"], 0, "A running count via correlation (O(n²) in general)."],
  ['o', `UPDATE orders SET status = 'cancelled'
WHERE (SELECT SUM(qty * unit_price) FROM order_items oi WHERE oi.order_id = orders.id) > 600;
SELECT id FROM orders WHERE status = 'cancelled' ORDER BY id;`, ["103 | 104 | 106", "103 | 106", "104", "101 | 103 | 106"], 0, "Each order is compared with its own total: 103 and 106 exceed 600 and join the already cancelled 104."],
  ['o', `SELECT c.name FROM customers c
WHERE 2 <= (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.name;`, ["Ada Lovelace | Grace Hopper", "Ada Lovelace", "Grace Hopper", "(no rows)"], 0, "Correlated subqueries may appear on either side of a comparison."],
  ['o', `SELECT d.dept, (SELECT e.name FROM employees e WHERE e.dept = d.dept ORDER BY e.hired_at LIMIT 1) AS first_hire
FROM (SELECT DISTINCT dept FROM employees) d
ORDER BY d.dept;`, ["Engineering, Omar | Exec, Maya | Sales, Lena", "Engineering, Ravi | Exec, Maya | Sales, Lena", "Engineering, Omar | Sales, Lena", "Engineering, Sara | Exec, Maya | Sales, Kofi"], 0, "A correlated top-1 per group with ORDER BY … LIMIT 1."],
  ['o', `SELECT COUNT(*) FROM products p
WHERE EXISTS (SELECT 1 FROM order_items oi
              WHERE oi.product_id = p.id AND oi.unit_price < p.price);`, ["0", "2", "7", "3"], 1, "Desk and monitor were sold below list price at least once."],
  ['t', "What does ‘correlated’ mean and how does it change how often a subquery runs?", "A correlated subquery references a column of the outer query (o2.customer_id = c.id), so its result depends on the current outer row. Logically it is evaluated once per outer row, unlike a non-correlated subquery evaluated once.\nIn practice the optimizer may transform it (semi-join, decorrelation into a join with a derived table, caching repeated values), but you should design for the worst case: outer rows × inner cost, made cheap with an index on the correlation columns."],
  ['t', "How would you rewrite a correlated aggregate subquery in the SELECT list as a join? Show both versions.", "Correlated: SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS n FROM customers c.\nJoin to a pre-aggregated derived table: SELECT c.name, COALESCE(t.n, 0) AS n FROM customers c LEFT JOIN (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) t ON t.customer_id = c.id.\nThe join version aggregates once and scales better for many outer rows; the correlated version is simple and fine when the outer set is small and indexed."],
  ['t', "Why should columns inside subqueries always be qualified with table aliases?", "SQL resolves an unqualified name to the innermost table that has it, then to outer tables. If you mistype or the inner table lacks the column, the name silently binds to the outer query, turning the subquery into a correlated one with a completely different meaning, for example WHERE id IN (SELECT id FROM orders) when id was meant to be customer_id.\nQualifying every column (o.customer_id) makes such mistakes errors instead of wrong results."],
  ['t', "Explain how to find the top-N per group without window functions, and why window functions are better.", "Correlated count: keep rows for which fewer than N rows in the same group rank higher: WHERE (SELECT COUNT(*) FROM t t2 WHERE t2.grp = t.grp AND t2.score > t.score) < N. Or a self join with GROUP BY and HAVING COUNT(*) < N.\nThese are O(n²) per group and get tie handling subtly wrong. ROW_NUMBER() / RANK() / DENSE_RANK() OVER (PARTITION BY grp ORDER BY score DESC) computes ranks in one sort per group and makes tie semantics explicit."],
  ['t', "When is a correlated subquery the most readable and efficient choice?", "When the outer set is small or highly filtered, the inner lookup is an indexed point or short range query, and the subquery expresses a per-row question clearly: EXISTS checks, the latest related row via ORDER BY … LIMIT 1, or a lookup value with NULL for no match.\nFor large outer sets with aggregates, a set-based join or window function usually wins."],
  ['t', "What indexes support correlated subqueries that use MAX/MIN or ORDER BY … LIMIT 1?", "A composite index with the correlation (equality) columns first and the ordered column next: orders(customer_id, ordered_at). For each outer row MySQL seeks to the customer’s range and reads its first or last entry: one probe instead of scanning all of the customer’s orders.\nIf the subquery also returns other columns, they come from the clustered index lookup, or add them to make the index covering."],
  ['t', "How can a correlated subquery be used to update denormalized data, and what are the risks?", "UPDATE orders o SET o.total = (SELECT SUM(qty * unit_price) FROM order_items oi WHERE oi.order_id = o.id) recomputes each order’s total from its lines.\nRisks: it touches every row (add WHERE to limit), holds locks on orders and reads all lines in one transaction (batch it), orders without lines get NULL (COALESCE to 0), and MySQL forbids reading the updated table itself in the subquery (error 1093)."],
  ['t', "Explain why a running total written as a correlated subquery is O(n²).", "For each row it sums all rows up to that row: row 1 reads 1 row, row 2 reads 2, …, row n reads n. Total work is about n²/2 row reads. With 100,000 rows that is about 5 billion.\nSUM(x) OVER (ORDER BY id ROWS UNBOUNDED PRECEDING) sorts once and keeps a running sum: O(n log n) for the sort plus O(n) accumulation."],
  ['t', "How does MySQL 8 handle EXISTS and IN correlated subqueries internally?", "The optimizer converts them into semi-joins (or anti-joins for NOT EXISTS) and chooses a strategy: FirstMatch, LooseScan, Materialization (lookup in a deduplicated temp table) or DuplicateWeedout. It can also reorder the subquery tables with the outer tables like a normal join.\nEXPLAIN shows the strategy; EXPLAIN FORMAT=TREE or ANALYZE shows actual loops and rows. If the conversion is impossible (e.g. some aggregates or LIMIT), it falls back to per-row execution."],
  ['t', "What is the difference between a correlated subquery in SELECT and a LEFT JOIN when the related table has several matching rows?", "A scalar subquery must return at most one row; with several matches MySQL raises ‘Subquery returns more than 1 row’ (at runtime, only for rows where it happens). A LEFT JOIN would instead return one output row per match, silently multiplying rows.\nSo the subquery form documents and enforces the at-most-one assumption, while the join form needs a unique key or aggregation to stay correct."],
  ['c', "Top earner per department", "Return `dept`, `name` and `salary` of the **highest-paid employee in each department** (all of them if tied), using a correlated subquery.", `SELECT dept, name, salary FROM employees;`, '', `SELECT e.dept, e.name, e.salary
FROM employees e
WHERE e.salary = (SELECT MAX(e2.salary) FROM employees e2 WHERE e2.dept = e.dept);`],
  ['c', "Line counts per order", "Return every order `id` with its number of lines as `lines` using a **correlated subquery** in the SELECT list, ordered by id.", `SELECT id FROM orders ORDER BY id;`, '', `SELECT o.id, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS lines
FROM orders o
ORDER BY o.id;`, true],
  ['c', "Above category average", "Return `name`, `category` and `price` of products priced **above the average of their own category**.", `SELECT name, category, price FROM products
WHERE price > (SELECT AVG(price) FROM products);`, '', `SELECT p.name, p.category, p.price
FROM products p
WHERE p.price > (SELECT AVG(p2.price) FROM products p2 WHERE p2.category = p.category);`],
],

'set-operations': [
  ['m', "UNION vs UNION ALL?", ["Same", "UNION removes duplicate rows; UNION ALL keeps all rows and is cheaper", "UNION ALL removes duplicates", "UNION sorts by the first column always"], 1, "Use UNION ALL unless you need deduplication."],
  ['m', "Requirements for combining two SELECTs with UNION?", ["Same table", "Same number of columns with compatible types", "Same column names", "Same WHERE"], 1, "Names come from the first SELECT."],
  ['m', "Which SELECT’s column names are used in the result of a UNION?", ["The last", "The first", "Both concatenated", "None"], 1, "Alias in the first SELECT."],
  ['m', "Since which MySQL version are INTERSECT and EXCEPT supported?", ["5.7", "8.0.0", "8.0.31", "Never"], 2, "Before that, emulate with IN/EXISTS/joins."],
  ['m', "`A EXCEPT B` returns…", ["Rows in both", "Distinct rows of A that are not in B", "Rows of B not in A", "All rows"], 1, "EXCEPT ALL keeps duplicates by count."],
  ['m', "`A INTERSECT B` returns…", ["Distinct rows present in both", "All rows of A", "Rows in A or B", "Rows in neither"], 0, "Row equality treats NULLs as equal here."],
  ['m', "Where does ORDER BY go in a UNION?", ["In each SELECT", "Once at the end, applying to the whole result", "Before UNION", "Not allowed"], 1, "Parenthesize individual SELECTs to order/limit them separately."],
  ['m', "How do set operations compare NULLs when deduplicating?", ["NULL ≠ NULL", "NULLs are treated as equal (not distinct)", "NULL rows are dropped", "Error"], 1, "Unlike = comparisons."],
  ['m', "Precedence: INTERSECT vs UNION?", ["Same, left to right", "INTERSECT binds tighter than UNION and EXCEPT", "UNION first", "Random"], 1, "Standard SQL; use parentheses."],
  ['m', "A typical use of UNION ALL is…", ["Removing duplicates", "Stacking similar data from several tables or queries (e.g. events from two sources)", "Joining", "Pivoting"], 1, "Add a source column to know where each row came from."],
  ['m', "Why is UNION more expensive than UNION ALL?", ["It is not", "It needs a temporary table or sort to remove duplicates", "It locks tables", "It uses more columns"], 1, "Big unions can spill to disk."],
  ['m', "Type of the result column when one SELECT returns INT and another VARCHAR?", ["Error", "A type that can hold both (string)", "INT", "NULL"], 1, "Keep types aligned."],
  ['m', "Which is a correct emulation of INTERSECT before MySQL 8.0.31?", ["UNION ALL", "SELECT DISTINCT a.x FROM a WHERE EXISTS (SELECT 1 FROM b WHERE b.x = a.x)", "CROSS JOIN", "NOT IN"], 1, "Careful with NULLs: = does not match NULLs, INTERSECT does."],
  ['m', "`SELECT 1 UNION SELECT 1 UNION ALL SELECT 1` returns how many rows?", ["1", "2", "3", "0"], 1, "Left to right: (1 UNION 1) = one row, then UNION ALL adds one."],
  ['m', "Can you UNION queries over different tables with different column names?", ["No", "Yes, if column counts and types match", "Only with aliases", "Only views"], 1, "Names are just labels."],
  ['m', "LIMIT applied after a UNION without parentheses…", ["Applies to the last SELECT only", "Applies to the whole union result", "Errors", "Is ignored"], 1, "(SELECT … LIMIT 3) UNION ALL (SELECT … LIMIT 3) limits each."],
  ['m', "Which operator emulates FULL OUTER JOIN in MySQL?", ["INTERSECT", "UNION (ALL) of a LEFT JOIN and the unmatched part of a RIGHT JOIN", "EXCEPT", "CROSS JOIN"], 1, "Seen in the joins module."],
  ['m', "To label which branch a row came from, you…", ["Cannot", "Add a constant column, e.g. SELECT 'web' AS source, …", "Use ROWNUM", "Use GROUP BY"], 1, "Constants are fine in any SELECT."],
  ['m', "`EXCEPT` vs `NOT EXISTS` difference with duplicates?", ["None", "EXCEPT removes duplicates from the first input; NOT EXISTS keeps outer rows as they are", "NOT EXISTS removes duplicates", "EXCEPT keeps all"], 1, "Plus EXCEPT compares every column."],
  ['m', "Can OR conditions on different indexed columns be rewritten with UNION for performance?", ["Never", "Yes: (WHERE a = ?) UNION (WHERE b = ?) can use two indexes (MySQL can also do index merge)", "Only with LIMIT", "Only for strings"], 1, "Measure with EXPLAIN."],
  ['o', `SELECT city FROM customers WHERE id <= 3
UNION
SELECT city FROM customers WHERE id >= 3
ORDER BY city;`, ["Boston | Hampton | London | New York | Portland", "Boston | Hampton | London | London | New York | Portland", "London | New York", "Boston | Hampton | London | London | London | New York | Portland"], 0, "UNION deduplicates London."],
  ['o', `SELECT city FROM customers WHERE id <= 3
UNION ALL
SELECT city FROM customers WHERE id >= 3
ORDER BY city;`, ["Boston | Hampton | London | New York | Portland", "Boston | Hampton | London | London | London | New York | Portland", "Boston | Hampton | London | London | New York | Portland", "London | London | London"], 1, "Alan (id 3) appears in both branches; Ada is also in London."],
  ['o', `SELECT customer_id FROM orders WHERE status = 'shipped'
INTERSECT
SELECT customer_id FROM orders WHERE status = 'paid'
ORDER BY customer_id;`, ["1", "1 | 2", "2", "(no rows)"], 0, "Only Ada has both shipped and paid orders."],
  ['o', `SELECT id FROM customers
EXCEPT
SELECT customer_id FROM orders
ORDER BY id;`, ["6", "(no rows)", "1 | 2 | 3 | 4 | 5", "5 | 6"], 0, "Customer ids with no orders."],
  ['o', `SELECT 'customer' AS kind, name FROM customers WHERE city = 'London'
UNION ALL
SELECT 'employee', name FROM employees WHERE dept = 'Exec'
ORDER BY kind, name;`, ["customer, Ada Lovelace | customer, Alan Turing | employee, Maya", "Ada Lovelace | Alan Turing | Maya", "customer, Ada Lovelace | employee, Maya", "employee, Maya | customer, Ada Lovelace | customer, Alan Turing"], 0, "A label column tells the sources apart; names come from the first SELECT."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT status FROM orders
  UNION
  SELECT 'refunded'
) s;`, ["5", "4", "9", "1"], 0, "Four distinct statuses plus one new value."],
  ['o', `SELECT 1 UNION SELECT 1 UNION ALL SELECT 1
ORDER BY 1;`, ["1", "1 | 1", "1 | 1 | 1", "(no rows)"], 1, "Evaluated left to right."],
  ['o', `SELECT NULL AS x UNION SELECT NULL;`, ["NULL", "NULL | NULL", "(no rows)", "Error"], 0, "For set operations, NULLs count as duplicates of each other."],
  ['o', `SELECT product_id FROM order_items WHERE order_id = 101
UNION
SELECT product_id FROM order_items WHERE order_id = 106
ORDER BY product_id;`, ["1 | 2 | 3", "1 | 3 | 1 | 2 | 3", "1 | 3", "1 | 1 | 2 | 3 | 3"], 0, "Products in either order, once each."],
  ['o', `SELECT name FROM products WHERE category = 'electronics'
EXCEPT
SELECT p.name FROM products p JOIN order_items oi ON oi.product_id = p.id
WHERE oi.order_id = 102
ORDER BY name;`, ["27\" monitor", "Mechanical keyboard | USB-C cable", "27\" monitor | Mechanical keyboard", "(no rows)"], 0, "Electronics not in order 102."],
  ['o', `SELECT x FROM (SELECT 3 AS x UNION ALL SELECT 1 UNION ALL SELECT 2) t
ORDER BY x DESC
LIMIT 2;`, ["3 | 2", "3 | 1", "1 | 2", "2 | 1"], 0, "ORDER BY and LIMIT apply to the combined result."],
  ['o', `SELECT dept FROM employees WHERE salary > 140000
INTERSECT
SELECT dept FROM employees WHERE salary < 100000
ORDER BY dept;`, ["Sales", "Engineering | Sales", "(no rows)", "Exec | Sales"], 0, "Sales has Lena above 140000 and Ines/Kofi below 100000; Engineering has nobody under 100000."],
  ['t', "Explain UNION, UNION ALL, INTERSECT and EXCEPT and how each treats duplicates.", "UNION returns rows from either query with duplicates removed; UNION ALL returns all rows from both, duplicates kept. INTERSECT returns distinct rows present in both; EXCEPT returns distinct rows of the first not present in the second (MySQL 8.0.31+ also supports the ALL variants, which work on counts).\nAll require the same number of columns with compatible types; result names come from the first query; NULLs are treated as equal when comparing rows. Deduplicating variants need a sort or hash, so use ALL when duplicates are impossible or wanted."],
  ['t', "Why should UNION ALL be the default choice, and when is UNION needed?", "UNION ALL simply concatenates results, streaming rows without a temporary table, so it is cheaper and preserves legitimate duplicates (two identical payments are two payments).\nUse UNION only when duplicates must be removed, for example a distinct list of email addresses from customers and newsletter subscribers. Using UNION by habit can hide data issues and costs a deduplication step on large results."],
  ['t', "How did you write INTERSECT and EXCEPT before MySQL 8.0.31, and what NULL difference must you watch?", "INTERSECT: SELECT DISTINCT a.cols FROM a WHERE EXISTS (SELECT 1 FROM b WHERE b.x = a.x AND …) or an inner join with DISTINCT. EXCEPT: SELECT DISTINCT … FROM a WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.x = a.x).\nDifference: set operators treat NULL as equal to NULL, while = in the EXISTS condition does not, so rows with NULLs would not match. Use the null-safe <=> in MySQL to replicate set semantics exactly."],
  ['t', "How do ORDER BY and LIMIT interact with UNION?", "Without parentheses, ORDER BY and LIMIT at the end apply to the combined result, and the ORDER BY can only refer to result column names or positions.\nTo sort or limit each branch, wrap them: (SELECT … ORDER BY x LIMIT 3) UNION ALL (SELECT … ORDER BY x LIMIT 3). An ORDER BY inside a branch without LIMIT is ignored by MySQL, because row order of a union branch is not meaningful."],
  ['t', "Give a practical example where UNION ALL is the right tool for reporting.", "An activity feed combining different event tables: SELECT 'order' AS type, id, customer_id, ordered_at AS at FROM orders UNION ALL SELECT 'ticket', id, customer_id, created_at FROM tickets ORDER BY at DESC LIMIT 50.\nEach branch maps its columns to a common shape, a constant column records the source, and the final ORDER BY sorts the combined stream."],
  ['t', "How can UNION help performance with OR conditions on different columns?", "WHERE email = ? OR phone = ? may not use either index efficiently (MySQL can sometimes do an index merge). Rewriting as SELECT … WHERE email = ? UNION SELECT … WHERE phone = ? lets each branch use its own index; UNION (not ALL) removes rows matching both.\nVerify with EXPLAIN: modern MySQL index merge may already handle it, and the UNION adds a deduplication step."],
  ['t', "What are the column type and naming rules of a UNION result?", "The number of columns must match. Each result column gets a type that can hold the values of all branches (e.g. INT and DECIMAL become DECIMAL, numbers and strings become a string type), and its name comes from the first SELECT.\nMismatched types can produce surprising string results and sorting; cast explicitly in each branch when they differ, and alias columns in the first branch."],
  ['t', "How do you compare two tables for differences using set operations?", "Rows in A not in B: SELECT * FROM a EXCEPT SELECT * FROM b; rows in B not in A: the reverse. Combine with labels: (SELECT 'only_a', … EXCEPT …) UNION ALL (SELECT 'only_b', …).\nThis compares every column with NULL-safe equality, which is ideal for validating migrations or ETL loads. For large tables, compare checksums per key range first, then drill down."],
  ['t', "What is the difference between EXCEPT and NOT IN/NOT EXISTS in terms of columns compared?", "EXCEPT compares entire rows across all selected columns, treating NULLs as equal, and returns distinct rows. NOT EXISTS lets you choose which columns define a match (and any condition, like ranges), returns the outer rows unchanged including duplicates and other columns, and treats NULL according to the predicate you write.\nNOT IN compares one column (or row constructor) and fails when the subquery contains NULL."],
  ['t', "Why might a UNION query be slower than expected, and how do you check?", "Each branch runs separately, then UNION builds a temporary table to deduplicate (on disk if large or containing TEXT/BLOB). ORDER BY on the combined result needs another sort, and indexes cannot help the final sort.\nCheck with EXPLAIN (UNION RESULT row, ‘Using temporary’) and EXPLAIN ANALYZE. Use UNION ALL, push filters and limits into the branches, and select only needed columns."],
  ['c', "One list of people", "Return a single list with columns `kind` and `name`: every **customer** (kind `'customer'`) and every **employee** (kind `'employee'`), ordered by kind, then name.", `SELECT 'customer' AS kind, name FROM customers ORDER BY name;`, '', `SELECT 'customer' AS kind, name FROM customers
UNION ALL
SELECT 'employee', name FROM employees
ORDER BY kind, name;`, true],
  ['c', "Customers with no orders using EXCEPT", "Return the `id` of customers who have **no orders**, using **EXCEPT**.", `SELECT id FROM customers;`, '', `SELECT id FROM customers
EXCEPT
SELECT customer_id FROM orders;`],
  ['c', "Products in both orders", "Return the `product_id`s that appear in **both** order 102 **and** order 103, using INTERSECT.", `SELECT product_id FROM order_items WHERE order_id = 102;`, '', `SELECT product_id FROM order_items WHERE order_id = 102
INTERSECT
SELECT product_id FROM order_items WHERE order_id = 103;`],
],

'ctes': [
  ['m', "A Common Table Expression is introduced with…", ["DEFINE", "WITH name AS (SELECT …)", "TEMP TABLE", "DECLARE"], 1, "Available since MySQL 8.0."],
  ['m', "The main benefit of a CTE over nested derived tables is…", ["Always faster", "Readability: named steps, written top-down, and reusable within the query", "It is stored", "It locks rows"], 1, "Performance is usually similar."],
  ['m', "How long does a (non-recursive) CTE exist?", ["Until the session ends", "Only for the single statement that defines it", "Until COMMIT", "Forever"], 1, "Use a view or temporary table to reuse across statements."],
  ['m', "Can one CTE reference an earlier CTE in the same WITH clause?", ["No", "Yes", "Only if recursive", "Only in PostgreSQL"], 1, "WITH a AS (…), b AS (SELECT … FROM a) …"],
  ['m', "Can a CTE be referenced more than once in the main query?", ["No", "Yes (MySQL may materialize it once)", "Only twice", "Only in subqueries"], 1, "A derived table would have to be repeated."],
  ['m', "Can a CTE be used with UPDATE or DELETE in MySQL?", ["No", "Yes: WITH … UPDATE / DELETE (multi-table forms) is supported", "Only INSERT", "Only SELECT"], 1, "MySQL 8 allows WITH before SELECT, UPDATE, DELETE and in INSERT … SELECT."],
  ['m', "Does MySQL always materialize CTEs?", ["Yes", "No: it can merge a CTE into the outer query like a derived table, or materialize it", "Never", "Only with indexes"], 1, "Similar rules to derived tables."],
  ['m', "Which is valid syntax for column names of a CTE?", ["WITH t(a, b) AS (SELECT …)", "WITH t AS (a, b) SELECT", "WITH t COLUMNS a, b", "Not allowed"], 0, "Or alias inside the SELECT."],
  ['m', "A CTE is visible…", ["To other statements in the session", "Only within the statement it is defined for", "To all users", "In information_schema"], 1, "It is a named subquery."],
  ['m', "Which is a good use of a CTE?", ["Store data permanently", "Break a report into steps: totals per order → per customer → rank", "Create users", "Index tables"], 1, "Each step readable and testable."],
  ['m', "Can you debug a multi-CTE query step by step?", ["No", "Yes: change the final SELECT to SELECT * FROM an intermediate CTE", "Only with a debugger", "Only in Workbench"], 1, "A practical advantage."],
  ['m', "Is `WITH` allowed inside a subquery in MySQL 8?", ["No", "Yes, a subquery can have its own WITH clause", "Only in FROM", "Only recursive"], 1, "CTEs can be nested."],
  ['m', "Which is true of CTEs and indexes?", ["CTEs have indexes you define", "A materialized CTE may get an automatic index for joins, but you cannot declare indexes on it", "CTEs cannot be joined", "CTEs disable indexes on base tables"], 1, "For heavy reuse, consider a temporary table with indexes."],
  ['m', "Replacing a complex view with a CTE in each query…", ["Changes results", "Keeps logic local to the query but duplicates it across queries", "Is invalid", "Is faster always"], 1, "Views share logic; CTEs scope it."],
  ['m', "CTE names must be…", ["Globally unique", "Unique within the WITH clause and they shadow tables with the same name in that statement", "Prefixed with cte_", "Uppercase"], 1, "Avoid naming a CTE like a real table."],
  ['m', "WITH totals AS (…) SELECT … FROM totals t1 JOIN totals t2 … works?", ["No", "Yes: the CTE can be self-joined", "Only recursive", "Only once"], 1, "Derived tables cannot be referenced twice."],
  ['m', "What does `WITH RECURSIVE` add?", ["Speed", "Allows a CTE to reference itself to iterate (hierarchies, series)", "Temporary storage", "Nothing"], 1, "Next lesson."],
  ['m', "A CTE that is defined but never used…", ["Errors", "Is allowed and simply not executed", "Runs anyway", "Is cached"], 1, "Unused CTEs are ignored."],
  ['m', "What is the logical evaluation of a non-recursive CTE?", ["Before every row", "As if its SELECT ran first and produced a named result used by the main query", "After the main query", "In parallel always"], 1, "The optimizer may still merge it."],
  ['m', "Which databases support CTEs?", ["Only MySQL", "All major ones: MySQL 8+, PostgreSQL, SQL Server, Oracle, SQLite", "Only PostgreSQL", "None"], 1, "Standard SQL:1999."],
  ['o', `WITH totals AS (
  SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id
)
SELECT COUNT(*) FROM totals WHERE total > 300;`, ["3", "4", "5", "2"], 1, "558.80, 683, 787.90 and 315."],
  ['o', `WITH totals AS (
  SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id
),
per_customer AS (
  SELECT o.customer_id, SUM(t.total) AS spend
  FROM orders o JOIN totals t ON t.order_id = o.id
  GROUP BY o.customer_id
)
SELECT customer_id, spend FROM per_customer ORDER BY spend DESC LIMIT 1;`, ["1, 1030.3", "4, 787.9", "2, 755", "1, 558.8"], 0, "Ada: 558.80 + 156.50 + 315."],
  ['o', `WITH london AS (SELECT id FROM customers WHERE city = 'London')
SELECT COUNT(*) FROM orders WHERE customer_id IN (SELECT id FROM london);`, ["3", "4", "2", "1"], 1, "Ada’s 3 orders plus Alan’s 1."],
  ['o', `WITH t(a, b) AS (SELECT 1, 2)
SELECT a + b FROM t;`, ["3", "12", "1", "Error"], 0, "Column names declared after the CTE name."],
  ['o', `WITH totals AS (
  SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id
)
SELECT a.order_id, b.order_id FROM totals a JOIN totals b
  ON b.total > a.total * 2.0
WHERE a.order_id = 102
ORDER BY b.order_id;`, ["102, 101 | 102, 103 | 102, 106", "102, 101 | 102, 103 | 102, 106 | 102, 107", "102, 101 | 102, 103", "102, 106"], 1, "A CTE referenced twice: orders worth more than twice order 102’s 156.50 (313): 101, 103, 106 and 107 (315)."],
  ['o', `WITH avg_price AS (SELECT AVG(price) AS a FROM products)
SELECT COUNT(*) FROM products, avg_price WHERE price < a;`, ["4", "3", "5", "7"], 0, "Below ≈ 180.91: lamp, keyboard, cable, pot."],
  ['o', `WITH unused AS (SELECT 1 / 0.0 AS boom)
SELECT 'fine';`, ["fine", "NULL", "Error", "(no rows)"], 0, "Unused CTEs are not evaluated."],
  ['o', `WITH paid AS (SELECT * FROM orders WHERE status = 'paid'),
     big AS (SELECT * FROM paid WHERE customer_id > 3)
SELECT id FROM big ORDER BY id;`, ["106 | 108", "102 | 106 | 108", "108", "106"], 0, "A CTE built on an earlier CTE."],
  ['o', `WITH dept_avg AS (SELECT dept, AVG(salary) AS a FROM employees GROUP BY dept)
SELECT e.name FROM employees e JOIN dept_avg d ON d.dept = e.dept
WHERE e.salary > d.a
ORDER BY e.name;`, ["Lena | Mei | Omar", "Mei | Omar", "Lena | Omar", "Lena | Maya | Mei | Omar"], 0, "Above department average: Omar and Mei (avg 141000), Lena (avg ≈ 115333)."],
  ['o', `WITH s AS (SELECT status, COUNT(*) AS n FROM orders GROUP BY status)
SELECT status FROM s WHERE n = (SELECT MAX(n) FROM s) ORDER BY status;`, ["paid | shipped", "shipped", "paid", "cancelled | pending"], 0, "Ties for the most common status."],
  ['o', `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 4)
SELECT GROUP_CONCAT(x ORDER BY x SEPARATOR '-') FROM n;`, ["1-2-3-4", "1-2-3", "4-3-2-1", "1-2-3-4-5"], 0, "A preview of recursion: a generated series."],
  ['o', `WITH c AS (SELECT city, COUNT(*) AS n FROM customers GROUP BY city)
SELECT SUM(n), COUNT(*) FROM c;`, ["6, 5", "6, 6", "5, 5", "6, 4"], 0, "Six customers in five cities."],
  ['t', "What is a CTE, what is its scope, and how does it differ from a view and a temporary table?", "A CTE (WITH name AS (SELECT …)) is a named subquery that exists only for the one statement it precedes. It can be referenced several times in that statement and by later CTEs in the same WITH clause.\nA view is a stored, named query shared by all sessions and statements. A temporary table holds actual data for the session, can be indexed and reused across statements, but must be created and filled explicitly. Choose CTEs for readable single queries, views for shared logic, temporary tables for heavy reuse in multi-step jobs."],
  ['t', "How does MySQL execute a CTE: merged or materialized?", "Like derived tables, a CTE can be merged into the outer query (its definition inlined, letting the optimizer use base-table indexes and push down conditions) or materialized into an internal temporary table, possibly with an automatic index for joins.\nA CTE referenced several times is typically materialized once and reused. Aggregation, DISTINCT, LIMIT, UNION and window functions prevent merging. EXPLAIN shows the decision; hints MERGE / NO_MERGE influence it."],
  ['t', "Rewrite a nested derived-table query as CTEs and explain the readability gain.", "Nested: SELECT … FROM (SELECT customer_id, SUM(total) FROM (SELECT order_id, SUM(qty*unit_price) total FROM order_items GROUP BY order_id) t JOIN orders o ON … GROUP BY customer_id) c JOIN customers ….\nWith CTEs: WITH order_totals AS (…), customer_spend AS (SELECT o.customer_id, SUM(t.total) … FROM orders o JOIN order_totals t …) SELECT … FROM customer_spend JOIN customers ….\nEach step has a name and reads top to bottom, intermediate steps can be inspected by selecting from them, and a step can be reused without copying."],
  ['t', "When would you use a temporary table instead of a CTE?", "When an intermediate result is used by several statements (a multi-step ETL or report), when it is expensive and you want to compute it once and index it for later joins, or when you want to inspect or adjust it between steps.\nCTEs are better for single queries: no extra statements, no cleanup, and the optimizer can merge them. Temporary tables are per session and disappear at disconnect."],
  ['t', "Can CTEs be used for data modification in MySQL? Give an example.", "Yes, MySQL 8 supports WITH before UPDATE and DELETE (using multi-table syntax) and inside INSERT … SELECT. Example: WITH old AS (SELECT id FROM orders WHERE ordered_at < '2024-01-01') DELETE o FROM orders o JOIN old ON old.id = o.id.\nUnlike PostgreSQL, MySQL CTEs cannot contain INSERT/UPDATE/DELETE themselves (no data-modifying CTEs with RETURNING)."],
  ['t', "What are common CTE mistakes?", "Assuming a CTE is an optimization fence or always cached (MySQL may inline it); naming a CTE like a real table and confusing readers; very long chains doing work that a single aggregation could do; forgetting that the CTE is re-evaluated per statement (not across statements); and using recursive CTEs without a termination condition.\nAlso, ORDER BY inside a CTE has no guaranteed effect on the final result: sort in the outer query."],
  ['t', "How do you debug a long query built from several CTEs?", "Run it step by step: replace the final SELECT with SELECT * FROM first_cte LIMIT 20, check row counts and grain, then move to the next CTE. Check that each step has the expected number of rows (COUNT(*) vs COUNT(DISTINCT key)) to catch fan-out early.\nFor performance, run EXPLAIN ANALYZE on the full query to see which step dominates, and consider materializing a heavy step in a temporary table while experimenting."],
  ['t', "Why can referencing a CTE twice be better than repeating a derived table twice?", "The derived table text would be duplicated and possibly executed twice; any later fix must be applied in both places. A CTE defines the logic once; MySQL can materialize it once and read it twice (e.g. self-joins of totals, comparing with the maximum).\nIt also makes the relationship between the two uses obvious to readers."],
  ['t', "Explain how a CTE can make ‘filter by an aggregate of an aggregate’ queries clear.", "Some questions need two aggregation levels: ‘statuses whose count equals the maximum count’. Compute counts in a CTE, WITH s AS (SELECT status, COUNT(*) n FROM orders GROUP BY status), then filter: SELECT status FROM s WHERE n = (SELECT MAX(n) FROM s).\nWithout the CTE you would nest the same GROUP BY twice. With window functions you can also write SELECT status FROM (SELECT status, COUNT(*) n, MAX(COUNT(*)) OVER () mx FROM orders GROUP BY status) t WHERE n = mx."],
  ['t', "Are CTEs portable, and what dialect differences exist?", "CTEs are standard SQL:1999 and supported by MySQL 8+, MariaDB 10.2+, PostgreSQL, SQL Server, Oracle and SQLite. Differences: PostgreSQL 12+ inlines by default but supports MATERIALIZED / NOT MATERIALIZED, and allows data-modifying CTEs; SQL Server requires a semicolon before WITH when it follows another statement; MySQL 5.7 has no CTEs.\nRECURSIVE is required in MySQL, PostgreSQL and SQLite, but not in SQL Server or Oracle."],
  ['c', "Average order value per customer", "Using CTEs, return each customer’s `customer_id` and `avg_order` = the **average of their order totals**, rounded to 2 decimals.", `SELECT o.customer_id, AVG(oi.qty * oi.unit_price) AS avg_order
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.customer_id;`, '', `WITH totals AS (
  SELECT o.customer_id, o.id, SUM(oi.qty * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.customer_id, o.id
)
SELECT customer_id, ROUND(AVG(total), 2) AS avg_order
FROM totals
GROUP BY customer_id;`],
  ['c', "Above department average", "Using a CTE of department averages, return `name`, `dept` and `salary` of employees earning **more than their department’s average**.", `SELECT name, dept, salary FROM employees;`, '', `WITH dept_avg AS (SELECT dept, AVG(salary) AS a FROM employees GROUP BY dept)
SELECT e.name, e.dept, e.salary
FROM employees e JOIN dept_avg d ON d.dept = e.dept
WHERE e.salary > d.a;`],
  ['c', "Most popular status", "Using a CTE, return the `status` (or statuses, if tied) with the **highest number of orders**.", `SELECT status, COUNT(*) FROM orders GROUP BY status;`, '', `WITH s AS (SELECT status, COUNT(*) AS n FROM orders GROUP BY status)
SELECT status FROM s WHERE n = (SELECT MAX(n) FROM s);`],
],

'recursive-ctes': [
  ['m', "A recursive CTE consists of…", ["One SELECT", "An anchor (non-recursive) member UNION [ALL] a recursive member that references the CTE", "Two tables", "A stored procedure"], 1, "The anchor seeds; the recursive part iterates."],
  ['m', "When does recursion stop?", ["After 10 steps", "When the recursive member returns no new rows", "When the anchor ends", "Never"], 1, "Always have a terminating condition."],
  ['m', "MySQL’s default limit on recursion depth is…", ["100", "1000 (cte_max_recursion_depth)", "Unlimited", "10"], 1, "Raise per session if needed."],
  ['m', "Which keyword is required in MySQL for a self-referencing CTE?", ["LOOP", "RECURSIVE", "ITERATE", "CONNECT BY"], 1, "WITH RECURSIVE."],
  ['m', "Oracle’s older alternative to recursive CTEs is…", ["START WITH … CONNECT BY", "LOOP", "PIVOT", "MODEL"], 0, "Oracle also supports recursive CTEs."],
  ['m', "UNION vs UNION ALL in a recursive CTE?", ["Same", "UNION removes duplicate rows each iteration, which can stop cycles; UNION ALL is faster but loops forever on cycles without a guard", "UNION ALL is required", "UNION is not allowed"], 1, "Use a depth limit or path check on graphs with cycles."],
  ['m', "Typical uses of recursive CTEs:", ["Sorting", "Org charts, category trees, bill of materials, number/date series, graph traversal", "Indexing", "Locking"], 1, "Anything hierarchical or iterative."],
  ['m', "In MySQL, the data types of recursive CTE columns come from…", ["The recursive member", "The anchor member (so strings can be truncated if the anchor is short)", "The widest value", "The table definition"], 1, "CAST(name AS CHAR(500)) in the anchor for paths."],
  ['m', "Can the recursive member contain aggregates, LIMIT, or DISTINCT in MySQL?", ["Yes", "No: aggregates, window functions, GROUP BY, ORDER BY, DISTINCT and LIMIT are not allowed in the recursive part", "Only LIMIT", "Only GROUP BY"], 1, "Do aggregation in the outer query."],
  ['m', "How do you track depth in a hierarchy?", ["You cannot", "Add a level column: 0 in the anchor, level + 1 in the recursive member", "Use ROWNUM", "Use COUNT"], 1, "Also useful to stop at a maximum depth."],
  ['m', "How do you build the path to each node (e.g. 'Maya > Omar > Ravi')?", ["GROUP_CONCAT", "Carry a path string: CONCAT(parent.path, ' > ', child.name) in the recursive member", "ORDER BY", "Not possible"], 1, "Cast the anchor path wide enough."],
  ['m', "To detect cycles in a graph traversal you can…", ["Ignore them", "Carry a path and stop when the next node is already in it (e.g. FIND_IN_SET or LOCATE)", "Use INTERSECT", "Use RIGHT JOIN"], 1, "Or limit depth."],
  ['m', "Generating every date of a month is done by…", ["A loop in the app only", "A recursive CTE adding 1 day until the end date", "INTERSECT", "CROSS JOIN only"], 1, "Then LEFT JOIN facts for gap-free reports."],
  ['m', "Finding all **subordinates** of a manager walks the tree…", ["Upward (child → parent)", "Downward (parent → children): join employees e ON e.manager_id = tree.id", "Sideways", "Randomly"], 1, "Upward: join ON e.id = tree.manager_id."],
  ['m', "Each iteration of the recursive member sees…", ["All rows produced so far", "Only the rows produced by the previous iteration (the working set)", "The base table only", "Nothing"], 1, "Semi-naive evaluation."],
  ['m', "Which index speeds ‘find children of these nodes’ in an org chart?", ["employees(name)", "employees(manager_id)", "employees(salary)", "None"], 1, "Each iteration looks up children by parent id."],
  ['m', "A safety guard against runaway recursion inside the query is…", ["LIMIT in the recursive member", "A depth condition such as WHERE level < 20 in the recursive member", "ORDER BY", "DISTINCT"], 1, "Plus cte_max_recursion_depth."],
  ['m', "Alternatives to recursive queries for very read-heavy trees include…", ["None", "Closure tables, nested sets, materialized path columns", "Triggers only", "Views only"], 1, "Trade write complexity for fast reads."],
  ['m', "Since MySQL 8.0.19, recursive iteration can also be limited by…", ["max_execution_time only", "A LIMIT clause in the outermost query of the recursive CTE", "WHERE ROWNUM", "Nothing"], 1, "LIMIT on the CTE’s query expression caps rows produced."],
  ['m', "Bill of materials (BOM) explosion multiplies quantities by…", ["Adding them", "Carrying qty along the path and multiplying parent qty × child qty", "Counting rows", "Averaging"], 1, "Total parts needed for one product."],
  ['o', `WITH RECURSIVE n AS (
  SELECT 1 AS x
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 5
)
SELECT SUM(x) FROM n;`, ["10", "15", "5", "21"], 1, "1 + 2 + 3 + 4 + 5."],
  ['o', `WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS depth FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.depth + 1
  FROM employees e JOIN chain c ON e.manager_id = c.id
)
SELECT MAX(depth) FROM chain;`, ["2", "3", "4", "1"], 1, "Maya 0 → Omar 1 → Ravi 2 → Tom/Sara 3."],
  ['o', `WITH RECURSIVE chain AS (
  SELECT id, name, 0 AS depth FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, c.depth + 1
  FROM employees e JOIN chain c ON e.manager_id = c.id
)
SELECT depth, COUNT(*) FROM chain GROUP BY depth ORDER BY depth;`, ["0, 1 | 1, 2 | 2, 4 | 3, 2", "0, 1 | 1, 2 | 2, 2 | 3, 4", "0, 1 | 1, 3 | 2, 3 | 3, 2", "1, 2 | 2, 4 | 3, 2"], 0, "Level sizes of the org chart."],
  ['o', `WITH RECURSIVE sub AS (
  SELECT id, name FROM employees WHERE name = 'Omar'
  UNION ALL
  SELECT e.id, e.name FROM employees e JOIN sub s ON e.manager_id = s.id
)
SELECT name FROM sub WHERE name <> 'Omar' ORDER BY name;`, ["Mei | Ravi | Sara | Tom", "Mei | Ravi", "Ravi | Tom | Sara", "Lena | Mei | Ravi | Sara | Tom"], 0, "Everyone under Omar, at any depth."],
  ['o', `WITH RECURSIVE up AS (
  SELECT id, name, manager_id FROM employees WHERE name = 'Sara'
  UNION ALL
  SELECT m.id, m.name, m.manager_id FROM employees m JOIN up ON m.id = up.manager_id
)
SELECT GROUP_CONCAT(name ORDER BY id SEPARATOR ' < ') FROM up;`, ["Maya < Omar < Ravi < Sara", "Sara < Ravi < Omar < Maya", "Maya < Omar < Sara", "Sara"], 0, "Walking upward from Sara; ordered by id here for display."],
  ['o', `WITH RECURSIVE path AS (
  SELECT id, CAST(name AS CHAR(200)) AS p FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, CONCAT(path.p, ' > ', e.name) FROM employees e JOIN path ON e.manager_id = path.id
)
SELECT p FROM path WHERE id = 9;`, ["Maya > Omar > Ravi > Sara", "Sara", "Maya > Ravi > Sara", "Omar > Ravi > Sara"], 0, "Carrying the path; the anchor is cast wide enough."],
  ['o', `WITH RECURSIVE d AS (
  SELECT DATE('2025-06-01') AS day
  UNION ALL
  SELECT DATE_ADD(day, INTERVAL 1 DAY) FROM d WHERE day < '2025-06-07'
)
SELECT COUNT(*), MAX(day) FROM d;`, ["7, 2025-06-07", "6, 2025-06-06", "7, 2025-06-08", "8, 2025-06-07"], 0, "A date series, the backbone of gap-free reports."],
  ['o', `WITH RECURSIVE d AS (
  SELECT DATE('2025-06-19') AS day
  UNION ALL
  SELECT DATE_ADD(day, INTERVAL 1 DAY) FROM d WHERE day < '2025-06-22'
)
SELECT d.day, COUNT(o.id) FROM d
LEFT JOIN orders o ON o.ordered_at >= d.day AND o.ordered_at < DATE_ADD(d.day, INTERVAL 1 DAY)
GROUP BY d.day ORDER BY d.day;`, ["2025-06-19, 0 | 2025-06-20, 1 | 2025-06-21, 1 | 2025-06-22, 0", "2025-06-20, 1 | 2025-06-21, 1", "2025-06-19, 1 | 2025-06-20, 1 | 2025-06-21, 0 | 2025-06-22, 0", "2025-06-19, 0 | 2025-06-20, 0 | 2025-06-21, 2 | 2025-06-22, 0"], 0, "Days with no orders still appear, with 0."],
  ['o', `WITH RECURSIVE fib(n, a, b) AS (
  SELECT 1, 0, 1
  UNION ALL
  SELECT n + 1, b, a + b FROM fib WHERE n < 10
)
SELECT a FROM fib WHERE n = 10;`, ["34", "55", "21", "89"], 0, "The 10th Fibonacci number in this indexing (starting at 0)."],
  ['o', `WITH RECURSIVE n AS (
  SELECT 1 AS x
  UNION ALL
  SELECT x * 2 FROM n WHERE x < 100
)
SELECT MAX(x), COUNT(*) FROM n;`, ["128, 8", "64, 7", "100, 7", "128, 7"], 0, "1, 2, 4, …, 64, 128: the check happens before doubling."],
  ['o', `WITH RECURSIVE sub AS (
  SELECT id, salary FROM employees WHERE name = 'Ravi'
  UNION ALL
  SELECT e.id, e.salary FROM employees e JOIN sub s ON e.manager_id = s.id
)
SELECT SUM(salary) FROM sub;`, ["380000", "240000", "140000", "260000"], 0, "Ravi plus his whole team: 140000 + 120000 + 120000."],
  ['o', `WITH RECURSIVE g AS (
  SELECT 1 AS node, CAST('1' AS CHAR(100)) AS seen
  UNION ALL
  SELECT CASE WHEN node = 3 THEN 1 ELSE node + 1 END,
         CONCAT(seen, ',', CASE WHEN node = 3 THEN 1 ELSE node + 1 END)
  FROM g
  WHERE INSTR(CONCAT(',', seen, ','), CONCAT(',', CASE WHEN node = 3 THEN 1 ELSE node + 1 END, ',')) = 0
)
SELECT seen FROM g ORDER BY LENGTH(seen) DESC LIMIT 1;`, ["1,2,3", "1,2,3,1", "1,2", "1"], 0, "A cycle 1 → 2 → 3 → 1 stopped by checking the path."],
  ['t', "Explain how a recursive CTE is evaluated step by step.", "1. Run the anchor member; its rows form the result so far and the working set. 2. Run the recursive member, where the CTE name refers only to the current working set (the rows from the previous iteration). 3. Append the new rows to the result (UNION ALL) or only those not already present (UNION); they become the next working set. 4. Repeat until an iteration produces no rows.\nThe final result is all rows produced. MySQL aborts if iterations exceed cte_max_recursion_depth (1000 by default)."],
  ['t', "Write a recursive CTE for an org chart that returns each employee’s depth and path, and explain the casting issue in MySQL.", "WITH RECURSIVE tree AS (SELECT id, name, 0 AS depth, CAST(name AS CHAR(1000)) AS path FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, t.depth + 1, CONCAT(t.path, ' > ', e.name) FROM employees e JOIN tree t ON e.manager_id = t.id) SELECT * FROM tree ORDER BY path.\nIn MySQL the column types of a recursive CTE are fixed by the anchor. Without the CAST, path would be VARCHAR the length of the root’s name, and longer paths would be truncated (or error in strict mode). Casting to a wide CHAR in the anchor avoids it."],
  ['t', "How do you protect a recursive query against cycles and runaway recursion?", "For trees with clean data, the recursion stops naturally at leaves. For graphs or dirty data: carry a path (list of visited ids) and stop when the next id is already in it; add a depth column with WHERE depth < N in the recursive member; use UNION instead of UNION ALL when rows repeat exactly.\nMySQL also enforces cte_max_recursion_depth (default 1000) and max_execution_time, and since 8.0.19 a LIMIT on the CTE caps rows. Prevent cycles at write time where possible (CHECK and application validation)."],
  ['t', "Compare recursive CTEs with adjacency lists, closure tables, nested sets and materialized paths for hierarchies.", "Adjacency list (parent_id) is simple to write and maintain; reading subtrees needs recursive CTEs, fine for moderate sizes with an index on parent_id.\nClosure table stores every ancestor–descendant pair with depth: subtree and ancestor queries are simple joins; writes insert many rows. Nested sets (lft/rgt) make subtree reads a range query but inserts renumber large parts of the tree. Materialized path ('/1/2/4/') allows prefix queries with LIKE and is easy to read, but moving subtrees requires updating paths. Choose by read/write ratio and tree size."],
  ['t', "How would you generate a calendar of dates for a report and why is it useful?", "WITH RECURSIVE days AS (SELECT DATE('2025-06-01') AS d UNION ALL SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2025-06-30') SELECT … FROM days LEFT JOIN orders ….\nIt produces every date in the range, so a LEFT JOIN of facts plus COUNT/COALESCE shows days with zero activity. For long ranges or frequent use, a permanent calendar table with attributes (weekday, holiday, fiscal period) is better; raise cte_max_recursion_depth for more than 1000 days."],
  ['t', "What restrictions does MySQL place on the recursive member, and how do you work around them?", "The recursive SELECT cannot contain aggregate functions, window functions, GROUP BY, ORDER BY, DISTINCT or LIMIT, and must reference the CTE exactly once, in FROM (not in a subquery), and not on the inner side of a LEFT JOIN.\nWork around by doing aggregation in the outer query after recursion (e.g. SUM of salaries in the subtree), carrying values like depth or path as columns, and limiting depth with WHERE conditions."],
  ['t', "Explain how to compute a bill of materials (total parts needed) with a recursive CTE.", "Table components(parent_id, child_id, qty). Anchor: the direct components of the product with their qty. Recursive member: join components on child = parent of the previous level and multiply quantities: SELECT c.child_id, r.qty * c.qty FROM components c JOIN bom r ON c.parent_id = r.child_id.\nThe outer query groups by part and sums quantities, because the same part can be reached through several branches. Add a depth guard in case the data contains a cycle."],
  ['t', "Why does each iteration see only the previous iteration’s rows, and why does that matter for performance?", "This ‘semi-naive’ evaluation means each level joins only the newly found rows with the base table, not the entire result so far, so work is proportional to the size of the hierarchy rather than growing quadratically.\nIt also explains how to write queries: conditions in the recursive member refer to the parent row from the previous level. An index on the join column (manager_id) makes each level a set of index lookups."],
  ['t', "How do you walk a hierarchy upwards (ancestors) versus downwards (descendants)?", "Downwards: start with the node and repeatedly find rows whose parent is in the working set: JOIN employees e ON e.manager_id = tree.id.\nUpwards: start with the node and repeatedly find the parent of the working set row: JOIN employees m ON m.id = tree.manager_id. Upward walks follow one row per level and are cheap with the primary key; downward walks can fan out and need an index on manager_id."],
  ['t', "What is the difference between UNION and UNION ALL in a recursive CTE?", "With UNION ALL, every row produced by the recursive member is added and used for the next iteration, even if an identical row was seen before: fast, but a cycle loops until the depth limit.\nWith UNION, rows identical to existing rows are discarded and not iterated again, which naturally stops cycles when rows are exactly repeated (e.g. only node id). If you carry depth or path, rows differ, so UNION no longer prevents cycles; use explicit path checks."],
  ['c', "Everyone under Omar", "Return the `name` of every employee who reports to **Omar** directly or indirectly (not Omar himself).", `SELECT name FROM employees WHERE manager_id = 2;`, '', `WITH RECURSIVE sub AS (
  SELECT id, name FROM employees WHERE name = 'Omar'
  UNION ALL
  SELECT e.id, e.name FROM employees e JOIN sub s ON e.manager_id = s.id
)
SELECT name FROM sub WHERE name <> 'Omar';`],
  ['c', "Org chart with depth", "Return every employee’s `name` and `depth` (Maya = 0), ordered by depth then name.", `SELECT name, 0 AS depth FROM employees ORDER BY name;`, '', `WITH RECURSIVE t AS (
  SELECT id, name, 0 AS depth FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, t.depth + 1 FROM employees e JOIN t ON e.manager_id = t.id
)
SELECT name, depth FROM t ORDER BY depth, name;`, true],
  ['c', "Daily orders without gaps", "Return every date from **2025-07-01 to 2025-07-16** as `day` with the number of orders that day as `orders` (0 when none), in date order.", `SELECT DATE(ordered_at) AS day, COUNT(*) AS orders
FROM orders
WHERE ordered_at >= '2025-07-01' AND ordered_at < '2025-07-17'
GROUP BY day ORDER BY day;`, '', `WITH RECURSIVE d AS (
  SELECT DATE('2025-07-01') AS day
  UNION ALL
  SELECT DATE_ADD(day, INTERVAL 1 DAY) FROM d WHERE day < '2025-07-16'
)
SELECT d.day, COUNT(o.id) AS orders
FROM d
LEFT JOIN orders o ON o.ordered_at >= d.day AND o.ordered_at < DATE_ADD(d.day, INTERVAL 1 DAY)
GROUP BY d.day
ORDER BY d.day;`, true],
],
};
