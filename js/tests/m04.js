export default {
'inner-join': [
  ['m', "What does an INNER JOIN return?", ["All rows of both tables", "Only pairs of rows that satisfy the ON condition", "Only the left table’s rows", "The Cartesian product always"], 1, "Rows without a partner disappear."],
  ['m', "Conceptually, an INNER JOIN is…", ["A UNION", "A Cartesian product filtered by the ON condition", "A subquery", "A GROUP BY"], 1, "The optimizer never actually builds the full product if it can avoid it."],
  ['m', "In MySQL, `JOIN` without a qualifier means…", ["LEFT JOIN", "INNER JOIN", "CROSS JOIN only", "FULL JOIN"], 1, "In MySQL JOIN, INNER JOIN and CROSS JOIN are syntactic equivalents."],
  ['m', "Why use table aliases (`orders o`)?", ["Required", "Shorter, readable column references, and required to join a table to itself", "Faster execution", "To create indexes"], 1, "Qualify every column in multi-table queries."],
  ['m', "What error do you get selecting `id` when both joined tables have an `id` column?", ["None", "Column 'id' in field list is ambiguous", "It picks the first", "It picks the last"], 1, "Qualify it: o.id or c.id."],
  ['m', "`JOIN … USING (customer_id)` requires…", ["An index", "A column with the same name in both tables", "A foreign key", "Unique values"], 1, "USING also merges the column into one in SELECT *."],
  ['m', "Does the order of tables in an INNER JOIN change the result set?", ["Yes", "No: inner joins are commutative and associative (the optimizer may reorder them)", "Only with indexes", "Only for 3+ tables"], 1, "Column order in SELECT * changes, rows do not."],
  ['m', "Which join algorithm does MySQL use for an equi-join without a usable index (8.0.18+)?", ["Nested loop only", "Hash join", "Merge join", "Bitmap join"], 1, "With an index on the join column, index nested-loop is typical."],
  ['m', "Why index the foreign key column (orders.customer_id)?", ["Required by syntax", "So the inner side of a nested-loop join is a fast index lookup instead of a scan", "To make it unique", "No benefit"], 1, "Also needed for FK checks."],
  ['m', "Where should a filter on the joined table go in an INNER JOIN: ON or WHERE?", ["Only ON", "Either: for INNER JOIN the result is the same", "Only WHERE", "Neither"], 1, "It matters for OUTER joins."],
  ['m', "An old-style join `FROM a, b WHERE a.id = b.a_id` is…", ["Invalid", "An implicit inner join (comma join); forgetting the WHERE gives a Cartesian product", "A left join", "A cross join always"], 1, "Explicit JOIN … ON is clearer."],
  ['m', "Joining orders → customers is a many-to-one join. How many rows can it produce?", ["At most one per customer", "At most one per order", "Always more than orders", "Exactly customers × orders"], 1, "Each order matches at most one customer."],
  ['m', "Joining customers → orders (one-to-many) produces…", ["One row per customer", "One row per matching order (customers repeat)", "One row per order and customer pair of all combinations", "Fewer rows than customers always"], 1, "Parents repeat once per child."],
  ['m', "A join condition `ON o.customer_id = c.id AND o.status = 'paid'` in an INNER JOIN…", ["Is invalid", "Keeps only paid orders (same as putting the status test in WHERE)", "Keeps all orders", "Keeps unpaid ones"], 1, "ON can hold any boolean condition."],
  ['m', "Can you join on a non-equality condition (e.g. `ON o.total BETWEEN b.low AND b.high`)?", ["No", "Yes: a theta/range join, e.g. assigning rows to price bands", "Only in PostgreSQL", "Only with CROSS JOIN"], 1, "Equi-joins are just the common case."],
  ['m', "Joining two columns of different types (INT vs VARCHAR) in MySQL…", ["Errors", "Converts values and may prevent index use", "Is always fast", "Returns no rows"], 1, "Keep FK and PK types identical."],
  ['m', "STRAIGHT_JOIN in MySQL…", ["Is a FULL JOIN", "Forces the optimizer to join tables in the written order", "Removes duplicates", "Is a cross join"], 1, "A hint for rare cases where the optimizer chooses badly."],
  ['m', "How many rows does `customers JOIN orders ON 1 = 1` return here?", ["8", "6", "48", "14"], 2, "A condition that is always true makes a Cartesian product: 6 × 8."],
  ['m', "NATURAL JOIN joins on…", ["The primary key", "All columns with the same name in both tables (risky: renamed or added columns change it)", "Foreign keys", "Nothing"], 1, "Avoid it in production code."],
  ['m', "A three-table join orders → order_items → products returns…", ["One row per order", "One row per order line, with order and product columns attached", "One row per product", "One row per customer"], 1, "The most detailed table sets the grain."],
  ['o', `SELECT COUNT(*) FROM orders o JOIN customers c ON c.id = o.customer_id;`, ["6", "8", "48", "9"], 1, "Each of the 8 orders matches exactly one customer."],
  ['o', `SELECT COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id;`, ["6", "8", "9", "5"], 1, "Same pairs from the other side; Margaret has no partner and disappears."],
  ['o', `SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.id = 103;`, ["Grace Hopper", "Ada Lovelace", "Alan Turing", "(no rows)"], 0, "Order 103 belongs to customer 2."],
  ['o', `SELECT o.id, p.name
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.id = 106
ORDER BY p.name;`, ["106, Desk lamp | 106, Office chair | 106, Standing desk", "106, Standing desk", "106, Office chair | 106, Standing desk", "106, Desk lamp"], 0, "Three lines, three products."],
  ['o', `SELECT COUNT(*) FROM customers c
JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';`, ["3", "8", "6", "2"], 0, "The extra ON condition keeps only paid orders."],
  ['o', `SELECT c.name, o.id FROM customers c
JOIN orders o USING (id)
ORDER BY o.id;`, ["(no rows)", "Ada Lovelace, 101", "Error", "Ada Lovelace, 1"], 0, "USING (id) matches customers.id with orders.id: no customer id is between 101 and 108."],
  ['o', `SELECT DISTINCT c.city FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'shipped'
ORDER BY c.city;`, ["London | New York", "London", "London | New York | Portland", "Boston | London"], 0, "Shipped orders belong to Ada (London) and Grace (New York)."],
  ['o', `SELECT p.category, SUM(oi.qty) AS units
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.category ORDER BY units DESC, p.category;`, ["electronics, 13 | decor, 4 | lighting, 3 | furniture, 3", "electronics, 12 | decor, 4 | furniture, 4 | lighting, 3", "electronics, 13 | decor, 4 | furniture, 3 | lighting, 3", "furniture, 4 | electronics, 12 | decor, 4 | lighting, 3"], 1, "Join, then aggregate per category."],
  ['o', `SELECT COUNT(*) FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN customers c ON c.id = o.customer_id
WHERE c.city = 'London';`, ["5", "6", "3", "4"], 1, "Ada’s 5 lines plus Alan’s 1 line."],
  ['o', `SELECT e.name, m.name FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.dept = 'Sales'
ORDER BY e.name;`, ["Ines, Lena | Kofi, Lena | Lena, Maya", "Ines, Lena | Kofi, Lena", "Lena, Maya", "Ines, Maya | Kofi, Maya | Lena, Maya"], 0, "A join can pair a table with itself."],
  ['o', `SELECT o.id FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE p.category = 'furniture'
ORDER BY o.id;`, ["101 | 104 | 106 | 106", "101 | 104 | 106", "104 | 106", "101 | 106"], 0, "Order 106 has two furniture lines, so it appears twice."],
  ['o', `SELECT COUNT(*) FROM products p
JOIN order_items oi ON oi.unit_price < p.price AND oi.product_id = p.id;`, ["0", "2", "3", "14"], 1, "Lines sold below list price: the desk in order 101 (479 < 499) and the monitor in order 107 (315 < 329)."],
  ['t', "Describe how an INNER JOIN works conceptually and how MySQL actually executes it.", "Conceptually: take the Cartesian product of the two tables and keep only the pairs where the ON condition is TRUE. Rows with no partner vanish.\nPhysically MySQL never builds the full product. For each row of the outer (driving) table it looks up matching rows in the inner table (nested-loop join), ideally via an index on the join column (index lookup per row). Without a usable index, MySQL 8.0.18+ builds a hash table on the smaller input and probes it (hash join). The optimizer picks the join order and access methods by estimated cost."],
  ['t', "What is the ‘grain’ of a join result, and why should you think about it before aggregating?", "The grain is what one row of the result represents: joining customers to orders gives one row per order; adding order_items gives one row per order line. The finest table in the join sets the grain.\nAggregates count and sum at that grain: COUNT(*) after joining to order_items counts lines, not orders; summing order-level values (shipping fee) at line grain multiplies them. Decide the grain you need and aggregate child tables before joining when necessary."],
  ['t', "Explain why a filter can go in ON or WHERE for an inner join but not for an outer join.", "For an INNER JOIN, a row survives only if every condition is TRUE, whether it is written in ON or WHERE, so placement is just style (keep join conditions in ON and filters in WHERE).\nFor a LEFT JOIN, ON decides which right rows match; unmatched left rows are still kept with NULLs. A WHERE condition on a right-table column runs after that and removes the NULL-padded rows, silently turning the LEFT JOIN into an inner join."],
  ['t', "Why should join columns have identical types and collations?", "If types differ (INT vs VARCHAR, or utf8mb4_bin vs utf8mb4_0900_ai_ci), MySQL must convert one side for every comparison. Conversion on the indexed side makes the index unusable for lookups, so a fast index nested-loop becomes a scan or hash join.\nConversions can also produce wrong matches ('12abc' = 12) or ‘Illegal mix of collations’ errors. Foreign keys enforce matching types, which is another reason to declare them."],
  ['t', "Compare explicit JOIN … ON syntax with old comma joins.", "Comma joins (FROM a, b WHERE a.id = b.a_id) mix join conditions with filters in WHERE; forgetting one condition silently produces a Cartesian product, and outer joins cannot be expressed (except vendor syntax like Oracle’s (+)).\nExplicit JOIN … ON keeps each table’s join condition next to it, makes inner vs outer intent visible, and mixing comma joins with JOIN in MySQL has precedence surprises (the comma binds weaker), which can cause ‘unknown column’ errors."],
  ['t', "What is a nested-loop join and when is it efficient?", "For each row from the outer input, find matching rows in the inner input. Cost ≈ outer rows × cost of one inner lookup.\nIt is efficient when the outer input is small (after filters) and the inner side has an index on the join column, so each lookup is a few B-tree page reads. It is terrible when the inner side must be scanned for every outer row; then a hash join (one pass over each input) is better."],
  ['t', "How does MySQL choose the join order of a multi-table query, and how can you influence it?", "The optimizer estimates, for possible orders, the rows each step produces (using index statistics and histograms) and the cost of access methods, then picks the cheapest plan; with many tables it uses heuristics (optimizer_search_depth).\nYou influence it by giving it good information (ANALYZE TABLE, histograms, correct indexes), by rewriting the query, or with hints: STRAIGHT_JOIN, JOIN_ORDER(), JOIN_FIXED_ORDER(), index hints. Hints should be the last resort because data changes."],
  ['t', "What is the difference between an equi-join and a non-equi (theta) join? Give an example of each.", "An equi-join matches rows with equality: orders.customer_id = customers.id. It can use index lookups and hash joins.\nA non-equi join uses another comparison: matching each order to a discount band with ON o.total >= b.min_total AND o.total < b.max_total, or finding overlapping bookings with range conditions. These typically need range scans or nested loops and can produce many rows, so filter carefully."],
  ['t', "How do you check whether a join produced the number of rows you expected?", "Know the relationship: many-to-one joins (child → parent) must keep the child row count; one-to-many multiply parents. Compare COUNT(*) before and after the join, and COUNT(DISTINCT key) of the table whose grain should be kept.\nIf the count grew unexpectedly, the join key is not unique on the side you assumed (duplicates, missing condition, or a join to two child tables). If it shrank, some rows have no partner: an inner join where an outer join was needed, or NULL/mismatched keys."],
  ['t', "Explain USING vs ON and why NATURAL JOIN is discouraged.", "ON takes any condition. USING (col) is shorthand for equality on same-named columns and returns that column once in SELECT *.\nNATURAL JOIN joins on every column with the same name in both tables, chosen implicitly. Adding a column like created_at or updated_at to both tables silently changes the join condition and the results. Explicit ON keeps behaviour stable."],
  ['c', "Orders with customer names", "Return `order_id`, the customer’s `name` and the order `status` for every order, ordered by order id.", `SELECT id AS order_id, customer_id, status
FROM orders
ORDER BY id;`, '', `SELECT o.id AS order_id, c.name, o.status
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.id;`, true],
  ['c', "What did Ada buy?", "Return the distinct **product names** that **Ada Lovelace** (customer 1) has ordered, alphabetically.", `SELECT product_id FROM order_items;`, '', `SELECT DISTINCT p.name
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.customer_id = 1
ORDER BY p.name;`, true],
  ['c', "Discounted lines", "Return `order_id`, product `name`, list `price` and `unit_price` for order lines sold **below** the product’s list price.", `SELECT order_id, product_id, unit_price FROM order_items;`, '', `SELECT oi.order_id, p.name, p.price, oi.unit_price
FROM order_items oi
JOIN products p ON p.id = oi.product_id
WHERE oi.unit_price < p.price;`],
],

'outer-joins': [
  ['m', "A LEFT JOIN returns…", ["Only matches", "Every left row, with matching right rows or NULLs when there is no match", "Every right row", "Only unmatched rows"], 1, "Left rows are preserved."],
  ['m', "`a RIGHT JOIN b` is equivalent to…", ["a LEFT JOIN b", "b LEFT JOIN a (with the same ON)", "a JOIN b", "a CROSS JOIN b"], 1, "Most teams write only LEFT JOINs for readability."],
  ['m', "Does MySQL support FULL OUTER JOIN?", ["Yes", "No: emulate it with LEFT JOIN UNION RIGHT JOIN (or anti-join part with UNION ALL)", "Only in 8.0", "Only with InnoDB"], 1, "PostgreSQL, SQL Server, Oracle and SQLite 3.39+ have it."],
  ['m', "Putting `WHERE o.status = 'paid'` after `customers c LEFT JOIN orders o` …", ["Keeps every customer", "Removes customers without paid orders: the LEFT JOIN behaves like an INNER JOIN", "Errors", "Has no effect"], 1, "NULL status is not 'paid'."],
  ['m', "Where should a condition on the right table go to keep all left rows?", ["WHERE", "In the ON clause", "In HAVING", "In ORDER BY"], 1, "ON decides what counts as a match."],
  ['m', "A condition on the **left** table in the ON clause of a LEFT JOIN (`ON … AND c.city = 'London'`)…", ["Filters customers", "Does not remove left rows; non-London customers are kept but get no match", "Errors", "Same as WHERE"], 1, "To filter left rows use WHERE."],
  ['m', "How do you find customers **without** orders with a LEFT JOIN?", ["WHERE o.id IS NOT NULL", "WHERE o.id IS NULL", "HAVING COUNT(*) = 0", "ON o.id IS NULL"], 1, "Test a right-side column that is never NULL for real matches."],
  ['m', "COUNT(*) vs COUNT(o.id) after `customers LEFT JOIN orders` grouped by customer?", ["Same", "COUNT(*) counts the NULL-padded row as 1; COUNT(o.id) gives 0 for customers without orders", "COUNT(o.id) errors", "COUNT(*) gives 0"], 1, "A very common reporting bug."],
  ['m', "Chaining `a LEFT JOIN b … JOIN c ON c.x = b.y` (inner join after left join)…", ["Keeps all a rows", "Can drop the a rows that had no b, because the inner join needs b.y to match", "Is invalid", "Same as all LEFT JOINs"], 1, "Once outer, stay outer down the chain (or parenthesize)."],
  ['m', "How many rows does `customers LEFT JOIN orders` return here?", ["6", "8", "9", "14"], 2, "8 matched rows plus Margaret padded with NULLs."],
  ['m', "Are rows padded with NULLs ever produced by an INNER JOIN?", ["Yes", "No", "Only with USING", "Only in MySQL"], 1, "Only outer joins invent NULL rows."],
  ['m', "A FULL OUTER JOIN of customers and orders keeps…", ["Only matches", "Matches, unmatched customers and unmatched orders", "Only unmatched rows", "Only orders"], 1, "Useful to reconcile two lists."],
  ['m', "Emulating FULL JOIN as `LEFT JOIN … UNION RIGHT JOIN …` can lose…", ["Nothing ever", "Legitimate duplicate rows, because UNION removes duplicates (UNION ALL with an anti-join is exact)", "NULLs", "The ordering"], 1, "Exact form: left join UNION ALL (right rows with no left match)."],
  ['m', "Which is correct to show every product and how many times it was ordered (0 if never)?", ["FROM order_items LEFT JOIN products", "FROM products LEFT JOIN order_items … COUNT(oi.order_id)", "FROM products JOIN order_items … COUNT(*)", "FROM products RIGHT JOIN order_items"], 1, "Preserve the side you report on."],
  ['m', "Does the order of tables matter for a LEFT JOIN?", ["No", "Yes: the left side is preserved", "Only for performance", "Only with indexes"], 1, "Outer joins are not commutative."],
  ['m', "`LEFT JOIN … ON 1 = 0` returns…", ["No rows", "Every left row with NULLs on the right", "A Cartesian product", "Error"], 1, "Nothing matches, everything on the left is kept."],
  ['m', "What does `COALESCE(SUM(oi.qty), 0)` fix in a LEFT JOIN report?", ["Duplicates", "Shows 0 instead of NULL for left rows without matches", "Ordering", "Performance"], 1, "SUM of only NULLs is NULL."],
  ['m', "Can the optimizer turn a LEFT JOIN into an INNER JOIN?", ["Never", "Yes, when a WHERE condition rejects NULL-padded rows anyway (outer-join simplification)", "Always", "Only with hints"], 1, "That is exactly the WHERE trap seen from the optimizer’s side."],
  ['m', "LEFT JOIN with a one-to-many right side keeps a left row with three matches as…", ["One row", "Three rows", "Four rows", "Zero rows"], 1, "Outer joins still multiply matches."],
  ['m', "Which join finds orders whose customer row is missing (orphans)?", ["customers LEFT JOIN orders WHERE o.id IS NULL", "orders LEFT JOIN customers WHERE c.id IS NULL", "orders JOIN customers", "CROSS JOIN"], 1, "Preserve the child side."],
  ['o', `SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;`, ["8", "9", "6", "14"], 1, "8 matches + 1 NULL-padded row for Margaret."],
  ['o', `SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`, ["Margaret Hamilton", "(no rows)", "Margaret Hamilton | Linus Torvalds", "NULL"], 0, "The anti-join pattern."],
  ['o', `SELECT c.name, COUNT(*) AS n
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE c.id = 6
GROUP BY c.id, c.name;`, ["Margaret Hamilton, 0", "Margaret Hamilton, 1", "(no rows)", "Margaret Hamilton, NULL"], 1, "COUNT(*) counts the NULL-padded row."],
  ['o', `SELECT c.name, COUNT(o.id) AS n
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE c.id = 6
GROUP BY c.id, c.name;`, ["Margaret Hamilton, 0", "Margaret Hamilton, 1", "(no rows)", "Margaret Hamilton, NULL"], 0, "COUNT(o.id) skips NULL."],
  ['o', `SELECT COUNT(*) FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid';`, ["3", "6", "8", "9"], 0, "WHERE removed every non-paid and NULL-padded row."],
  ['o', `SELECT COUNT(*) FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';`, ["3", "6", "8", "9"], 1, "All 6 customers kept: 3 with a paid order, 3 padded with NULLs."],
  ['o', `SELECT c.name, o.id FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND c.city = 'London'
ORDER BY c.id, o.id;`, ["Ada Lovelace, 101 | Ada Lovelace, 102 | Ada Lovelace, 107 | Grace Hopper, NULL | Alan Turing, 104 | Katherine Johnson, NULL | Linus Torvalds, NULL | Margaret Hamilton, NULL", "Ada Lovelace, 101 | Ada Lovelace, 102 | Ada Lovelace, 107 | Alan Turing, 104", "Ada Lovelace, 101 | Ada Lovelace, 102 | Ada Lovelace, 107 | Grace Hopper, 103 | Grace Hopper, 105 | Alan Turing, 104", "Grace Hopper, NULL | Katherine Johnson, NULL"], 0, "A left-table condition in ON does not filter customers; it only stops non-Londoners from matching."],
  ['o', `SELECT p.name, COUNT(oi.order_id) AS times
FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id
GROUP BY p.id, p.name
ORDER BY times DESC, p.name
LIMIT 2;`, ["USB-C cable, 3 | 27\" monitor, 2", "USB-C cable, 3 | Desk lamp, 2", "27\" monitor, 2 | USB-C cable, 3", "Standing desk, 2 | USB-C cable, 3"], 0, "The cable is on 3 orders; four products tie at 2 and the alphabet breaks the tie."],
  ['o', `SELECT o.id, c.name FROM orders o
RIGHT JOIN customers c ON c.id = o.customer_id
WHERE o.id IS NULL;`, ["NULL, Margaret Hamilton", "(no rows)", "109, NULL", "NULL, NULL"], 0, "RIGHT JOIN preserves customers; it is customers LEFT JOIN orders written the other way."],
  ['o', `SELECT c.name, COALESCE(SUM(oi.qty * oi.unit_price), 0) AS spend
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE c.id IN (5, 6)
GROUP BY c.id, c.name
ORDER BY c.id;`, ["Linus Torvalds, 250.5 | Margaret Hamilton, 0", "Linus Torvalds, 250.5 | Margaret Hamilton, NULL", "Linus Torvalds, 250.5", "Linus Torvalds, 238 | Margaret Hamilton, 0"], 0, "Stay outer down the chain and COALESCE the empty sum."],
  ['o', `SELECT COUNT(*) FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id;`, ["14", "15", "9", "8"], 0, "The inner join to order_items drops Margaret’s NULL-padded row again."],
  ['o', `SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
UNION
SELECT c.name, o.id FROM customers c RIGHT JOIN orders o ON o.customer_id = c.id
ORDER BY 2, 1
LIMIT 3;`, ["Margaret Hamilton, NULL | Ada Lovelace, 101 | Ada Lovelace, 102", "Ada Lovelace, 101 | Ada Lovelace, 102 | Ada Lovelace, 107", "NULL, 109 | Margaret Hamilton, NULL | Ada Lovelace, 101", "Margaret Hamilton, NULL"], 0, "The MySQL emulation of FULL OUTER JOIN (no orphan orders exist here, so only Margaret is unmatched)."],
  ['t', "Explain exactly what a LEFT JOIN produces, including how it handles one-to-many matches.", "For each row of the left table, the LEFT JOIN emits one output row per right row that satisfies ON. If no right row satisfies ON, it emits the left row once with every right-side column NULL.\nSo a customer with three orders appears three times, a customer with none appears once with NULLs. The left table’s row count is a lower bound on the result, never the exact count unless the right side has at most one match per left row."],
  ['t', "Why does a WHERE condition on the right table turn a LEFT JOIN into an inner join? Show the fix.", "WHERE runs after the join. NULL-padded rows have NULL in every right column, so a condition like o.status = 'paid' evaluates to UNKNOWN and the row is removed, exactly as if no outer join had been done.\nFix: move the condition into ON (LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'), so it limits what counts as a match while unmatched customers survive. If you really want only customers with paid orders, write an INNER JOIN to make intent obvious."],
  ['t', "How do you emulate FULL OUTER JOIN in MySQL correctly?", "Take all left rows with their matches (LEFT JOIN), then add the right rows that have no left match:\nSELECT … FROM a LEFT JOIN b ON a.k = b.k UNION ALL SELECT … FROM a RIGHT JOIN b ON a.k = b.k WHERE a.k IS NULL.\nUsing plain UNION between a LEFT and a RIGHT JOIN also works when rows are unique, but UNION removes genuine duplicate rows and costs a deduplication step; the UNION ALL + anti-join form is exact and cheaper."],
  ['t', "What is the anti-join pattern with LEFT JOIN … IS NULL, and which column should you test?", "LEFT JOIN the table that may lack matches, then keep rows where a right-side column is NULL: those are left rows with no partner (customers without orders).\nTest a column that cannot be NULL in a real match, the right table’s primary key or the join column itself. Testing a nullable column (o.shipped_at) would also return customers whose matched orders simply have NULL there. NOT EXISTS expresses the same thing more directly and is never fooled by duplicates."],
  ['t', "Why does `COUNT(*)` show 1 for customers with no orders after a LEFT JOIN, and what else can go wrong with aggregates over outer joins?", "The unmatched customer still produces one row (padded with NULLs), and COUNT(*) counts rows, so it shows 1. COUNT(o.id) skips the NULL and shows 0.\nOther pitfalls: SUM/AVG of right-side columns return NULL for unmatched groups (wrap in COALESCE); AVG over joined rows is weighted by the number of matches; joining two one-to-many children multiplies rows (fan-out), inflating sums and counts."],
  ['t', "What happens when an INNER JOIN follows a LEFT JOIN in the same FROM clause, and how do you keep the outer semantics?", "Joins are evaluated left to right. a LEFT JOIN b produces rows with NULL b columns for unmatched a rows; then JOIN c ON c.b_id = b.id needs b.id to match, which NULL never does, so those a rows are dropped.\nKeep it outer: make the second join a LEFT JOIN too, or join b and c first in parentheses (a LEFT JOIN (b JOIN c ON …) ON …), which means ‘a with its b rows that have a c’."],
  ['t', "LEFT JOIN vs NOT EXISTS for finding missing rows: which would you use and why?", "Both express an anti-join. NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) states the intent directly, cannot be fooled by which column you test, never multiplies rows, and MySQL 8 optimizes it as an anti-join.\nLEFT JOIN … IS NULL is equally fast in modern MySQL and handy when you also need columns from the matched side in other parts of the query. Avoid NOT IN when the subquery column can be NULL."],
  ['t', "Explain the difference between a condition on the left table placed in ON versus WHERE in a LEFT JOIN.", "In ON, a left-table condition only controls whether that left row can match; the row is still preserved. So LEFT JOIN orders o ON o.customer_id = c.id AND c.city = 'London' keeps every customer but gives non-Londoners no orders, a confusing result.\nIn WHERE, the same condition filters customers out entirely. Rule: conditions about which left rows you want belong in WHERE; conditions about which right rows count as matches belong in ON."],
  ['t', "How would you build a report of every product with its total units sold, including products never sold?", "Start from products so every product is preserved, LEFT JOIN the sales lines, and aggregate per product:\nSELECT p.id, p.name, COALESCE(SUM(oi.qty), 0) AS units FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id GROUP BY p.id, p.name.\nIf only non-cancelled orders count, join orders inside the outer side: LEFT JOIN (order_items oi JOIN orders o ON o.id = oi.order_id AND o.status <> 'cancelled') ON oi.product_id = p.id, or aggregate sales in a subquery first and LEFT JOIN that."],
  ['t', "Why do most teams avoid RIGHT JOIN?", "Every RIGHT JOIN can be written as a LEFT JOIN by swapping the tables. Reading a query where the preserved table is on the right, especially in chains mixing LEFT and RIGHT, is error-prone.\nUsing only LEFT JOINs gives a consistent mental model: the first table in FROM is the anchor whose rows are preserved, and each later table is optional."],
  ['c', "Every customer’s order count", "Return every customer’s `name` with their number of orders as `orders` (0 for customers who never ordered).", `SELECT c.name, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;`, '', `SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;`],
  ['c', "Every customer and their paid orders", "Return every customer’s `name` and the `id` of each of their **paid** orders as `paid_order` (NULL if none). Every customer must appear.", `SELECT c.name, o.id AS paid_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid';`, '', `SELECT c.name, o.id AS paid_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';`],
  ['c', "Reconcile two lists", "The extra tables hold invoices and payments by `ref`. Emulate a **FULL OUTER JOIN** in MySQL style: return `invoice_ref` and `payment_ref` for all refs from both sides (NULL where one side is missing).", `SELECT i.ref AS invoice_ref, p.ref AS payment_ref
FROM invoices i
LEFT JOIN payments p ON p.ref = i.ref;`, `CREATE TABLE invoices (ref VARCHAR(5) PRIMARY KEY);
CREATE TABLE payments (ref VARCHAR(5) PRIMARY KEY);
INSERT INTO invoices VALUES ('A'), ('B'), ('C');
INSERT INTO payments VALUES ('B'), ('C'), ('D');`, `SELECT i.ref AS invoice_ref, p.ref AS payment_ref
FROM invoices i LEFT JOIN payments p ON p.ref = i.ref
UNION ALL
SELECT i.ref, p.ref
FROM invoices i RIGHT JOIN payments p ON p.ref = i.ref
WHERE i.ref IS NULL;`],
],

'self-cross-joins': [
  ['m', "A self join is…", ["A special keyword", "Joining a table to itself using two different aliases", "A recursive CTE", "A join with no ON"], 1, "Aliases make the two roles distinct."],
  ['m', "Why must you alias both sides in a self join?", ["Style", "Otherwise column references are ambiguous: which copy is which?", "Performance", "MySQL requires 3 aliases"], 1, "e (employee) and m (manager)."],
  ['m', "To list each employee with their manager’s name including the CEO, use…", ["INNER JOIN employees m", "LEFT JOIN employees m ON m.id = e.manager_id", "CROSS JOIN", "RIGHT JOIN employees e"], 1, "The CEO has no manager."],
  ['m', "A CROSS JOIN of a 6-row and a 7-row table returns…", ["13 rows", "42 rows", "7 rows", "6 rows"], 1, "Every combination."],
  ['m', "A legitimate use of CROSS JOIN is…", ["Joining orders to customers", "Generating all combinations, e.g. every store × every day for a report grid", "Removing duplicates", "Anti-joins"], 1, "Then LEFT JOIN facts onto the grid."],
  ['m', "Comparing rows within the same table (pairs of products in the same category) uses…", ["GROUP BY", "A self join with a condition such as a.id < b.id", "UNION", "HAVING"], 1, "a.id < b.id avoids self-pairs and mirrored duplicates."],
  ['m', "Why `a.id < b.id` instead of `a.id <> b.id` when listing pairs?", ["Faster only", "<> returns each pair twice (A,B) and (B,A); < returns it once", "<> is invalid", "No difference"], 1, "Unordered pairs."],
  ['m', "Self joins handle how many levels of a hierarchy?", ["Unlimited", "One level per join (use a recursive CTE for arbitrary depth)", "Two levels", "None"], 1, "Each extra level needs another alias."],
  ['m', "An accidental CROSS JOIN usually comes from…", ["Using LEFT JOIN", "A missing or wrong join condition (e.g. comma join without WHERE)", "Using DISTINCT", "Indexes"], 1, "Row counts explode: a classic production incident."],
  ['m', "Find employees earning more than their manager: which join?", ["employees e JOIN employees m ON m.id = e.manager_id WHERE e.salary > m.salary", "employees CROSS JOIN employees", "GROUP BY manager_id", "UNION"], 0, "Self join plus a comparison."],
  ['m', "Duplicate detection with a self join: `a.email = b.email AND a.id < b.id` returns…", ["Unique rows", "Pairs of rows sharing an email (each pair once)", "Nothing", "All rows"], 1, "GROUP BY … HAVING COUNT(*) > 1 is an alternative."],
  ['m', "In MySQL, `CROSS JOIN` with an ON clause…", ["Errors", "Behaves like INNER JOIN (MySQL treats them as equivalent)", "Is a LEFT JOIN", "Ignores ON"], 1, "Standard SQL forbids ON with CROSS JOIN; MySQL is lenient."],
  ['m', "Sessions that overlap in time can be found with…", ["UNION", "A self join on a.start < b.end AND b.start < a.end AND a.id < b.id", "GROUP BY start", "DISTINCT"], 1, "Interval overlap test."],
  ['m', "A CROSS JOIN with a one-row table (e.g. SELECT AVG(price) AS a) is useful to…", ["Multiply rows", "Attach a constant/aggregate to every row", "Remove duplicates", "Anti-join"], 1, "Like a scalar subquery used many times."],
  ['m', "Which is better for ‘previous row by date for each employee’ in MySQL 8: self join or LAG()?", ["Self join always", "LAG() window function: one pass, simpler", "CROSS JOIN", "UNION"], 1, "Self joins for previous rows need a correlated MAX: costly."],
  ['m', "How many rows does a self join of employees on equal dept (`a.dept = b.dept`) produce, including a row paired with itself?", ["9", "35", "81", "13"], 1, "5² + 3² + 1² = 35."],
  ['m', "Self joins on large tables without an index on the join column…", ["Are fast", "Can be very slow (each row probes the whole table)", "Fail", "Are cached"], 1, "Index manager_id."],
  ['m', "A cross join of 1,000 × 1,000 rows yields…", ["2,000 rows", "1,000,000 rows", "1,000 rows", "Error"], 1, "Products grow fast."],
  ['m', "Which query lists each employee with their manager’s manager?", ["One self join", "Two self joins: e → m → mm (LEFT JOINs to keep top levels)", "A CROSS JOIN", "Impossible"], 1, "One alias per level."],
  ['m', "When pairing customers living in the same city, the condition is…", ["a.city = b.city AND a.id < b.id", "a.city <> b.city", "a.id = b.id", "a.city = b.city only"], 0, "Same city, each pair once."],
  ['o', `SELECT COUNT(*) FROM customers CROSS JOIN products;`, ["13", "42", "7", "6"], 1, "6 × 7 combinations."],
  ['o', `SELECT e.name, m.name AS manager
FROM employees e LEFT JOIN employees m ON m.id = e.manager_id
WHERE e.id IN (1, 2, 6)
ORDER BY e.id;`, ["Maya, NULL | Omar, Maya | Tom, Ravi", "Omar, Maya | Tom, Ravi", "Maya, Maya | Omar, Maya | Tom, Ravi", "Maya, NULL | Omar, Maya | Tom, Omar"], 0, "LEFT JOIN keeps Maya, who has no manager."],
  ['o', `SELECT COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id;`, ["9", "8", "1", "0"], 1, "Everyone except Maya has a manager."],
  ['o', `SELECT COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;`, ["0", "1", "2", "8"], 0, "Nobody here out-earns their manager."],
  ['o', `SELECT a.name, b.name FROM customers a
JOIN customers b ON a.city = b.city AND a.id < b.id;`, ["Ada Lovelace, Alan Turing", "Alan Turing, Ada Lovelace", "Ada Lovelace, Alan Turing | Alan Turing, Ada Lovelace", "(no rows)"], 0, "Only London has two customers; a.id < b.id lists the pair once."],
  ['o', `SELECT COUNT(*) FROM employees a JOIN employees b
ON a.dept = b.dept AND a.id < b.id;`, ["13", "35", "26", "9"], 0, "Engineering 5·4/2 = 10 pairs plus Sales 3·2/2 = 3."],
  ['o', `SELECT e.name, mm.name AS grand_manager
FROM employees e
JOIN employees m ON m.id = e.manager_id
JOIN employees mm ON mm.id = m.manager_id
WHERE e.name IN ('Tom', 'Ines')
ORDER BY e.name;`, ["Ines, Maya | Tom, Omar", "Ines, Lena | Tom, Ravi", "Ines, Maya | Tom, Maya", "Tom, Omar"], 0, "Two levels up: Ines → Lena → Maya; Tom → Ravi → Omar."],
  ['o', `SELECT c.name, ROUND(p.price, 0)
FROM customers c CROSS JOIN products p
WHERE c.id = 1 AND p.category = 'furniture'
ORDER BY p.price;`, ["Ada Lovelace, 249 | Ada Lovelace, 499", "Ada Lovelace, 499", "Ada Lovelace, 249", "(no rows)"], 0, "Every combination, filtered."],
  ['o', `SELECT name, price, ROUND(price - a.avg_price, 2) AS diff
FROM products CROSS JOIN (SELECT AVG(price) AS avg_price FROM products) a
WHERE id = 1;`, ["Standing desk, 499, 318.09", "Standing desk, 499, 318.1", "Standing desk, 499, 180.91", "Standing desk, 499, 499"], 0, "Cross join with a one-row derived table attaches the average to each row."],
  ['o', `SELECT s.size, c.color FROM
 (SELECT 'S' AS size UNION ALL SELECT 'M') s
 CROSS JOIN (SELECT 'red' AS color UNION ALL SELECT 'blue') c
ORDER BY s.size DESC, c.color;`, ["S, blue | S, red | M, blue | M, red", "M, blue | M, red | S, blue | S, red", "S, red | M, blue", "S, blue | M, red"], 0, "All variants of a product: sizes × colors."],
  ['o', `SELECT m.name, COUNT(e.id) AS reports
FROM employees m LEFT JOIN employees e ON e.manager_id = m.id
GROUP BY m.id, m.name
HAVING reports = 0
ORDER BY m.name;`, ["Ines | Kofi | Mei | Sara | Tom", "Ines, 0 | Kofi, 0 | Mei, 0 | Sara, 0 | Tom, 0", "Ines, 0 | Kofi, 0 | Sara, 0 | Tom, 0", "Maya, 0"], 1, "Employees who manage nobody: the leaves of the tree."],
  ['o', `SELECT o1.id, o2.id FROM orders o1
JOIN orders o2 ON o2.customer_id = o1.customer_id
 AND o2.ordered_at > o1.ordered_at
WHERE o1.customer_id = 1
ORDER BY o1.id, o2.id;`, ["101, 102 | 101, 107 | 102, 107", "101, 102 | 102, 107", "101, 107", "102, 101 | 107, 101 | 107, 102"], 0, "Each of Ada’s orders paired with her later orders."],
  ['t', "Explain how a self join models a manager hierarchy and its limits.", "employees e JOIN employees m ON m.id = e.manager_id treats the same table in two roles: the employee row and the manager row. Each additional join (mm ON mm.id = m.manager_id) climbs one more level, and LEFT JOINs keep people near the top.\nLimit: the number of levels is fixed when you write the query. For arbitrary depth (all reports under someone, full path to the CEO) use a recursive CTE, or a closure table or path column for very frequent reads."],
  ['t', "What is a CROSS JOIN, when is it useful, and what is the danger?", "A CROSS JOIN returns every combination of rows: |A| × |B| rows. Useful for generating grids (every product × every month, every size × colour), attaching a one-row result (an average or parameters) to every row, and test data.\nDanger: accidental Cartesian products from a missing join condition or comma join multiply rows enormously, causing wrong totals, huge temporary tables, and outages. Always check expected row counts."],
  ['t', "How do you list unordered pairs of rows (e.g. products in the same category) without duplicates or self-pairs?", "Self join with the grouping condition and a strict ordering on the key: FROM products a JOIN products b ON a.category = b.category AND a.id < b.id.\na.id <> b.id would return both (A,B) and (B,A); without any id condition each row also pairs with itself. With n rows in a group there are n(n−1)/2 pairs, which grows quadratically, so restrict groups on big tables."],
  ['t', "How would you find overlapping bookings for the same room?", "Self join bookings on the same room where the intervals overlap: a.room_id = b.room_id AND a.id < b.id AND a.start_at < b.end_at AND b.start_at < a.end_at.\nTwo half-open intervals [s1, e1) and [s2, e2) overlap exactly when s1 < e2 and s2 < e1. An index on (room_id, start_at) helps. To prevent overlaps rather than detect them, MySQL needs locking logic in the application or triggers (PostgreSQL has exclusion constraints)."],
  ['t', "Self join vs window function: how would you compare each order with the same customer’s previous order?", "With MySQL 8 window functions: LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at) gives the previous order in one ordered pass.\nWith a self join you must find, for each order, the latest earlier order of the same customer (a correlated MAX subquery or join plus anti-join), which is more code and often O(n²) per customer. Window functions are clearer and faster; self joins remain for pairwise comparisons that are not ‘previous/next’."],
  ['t', "Why can a self join on a large table be slow, and what helps?", "Each row of the outer copy probes the inner copy. Without an index on the join column (manager_id, email, category) each probe is a scan: O(n²). Even with indexes, non-equality conditions (ranges, overlaps) can produce many candidate rows.\nHelps: index the join columns (composite indexes for equality + range), filter both sides early, use window functions or GROUP BY when they express the problem, and limit the pairing to small groups."],
  ['t', "How can a CROSS JOIN with a calendar fill gaps in a report?", "Build the full grid of dimensions first, e.g. every store × every day in the period (CROSS JOIN stores with a calendar table or generated dates). Then LEFT JOIN the facts (sales) onto the grid and COALESCE missing measures to 0.\nThe grid guarantees one row per combination, including combinations with no activity, which GROUP BY on the facts alone can never produce."],
  ['t', "What is the difference between `a.id <> b.id` and `a.id < b.id` in a self join, in result size?", "With n rows in a group, `a.id <> b.id` returns ordered pairs: n(n−1). `a.id < b.id` returns unordered pairs: n(n−1)/2, each pair once. Without any id condition you get n² rows including each row paired with itself.\nChoose based on whether direction matters (A→B and B→A distinct) or not."],
  ['t', "How would you find employees who are in the same department as their manager?", "Self join employee to manager and compare departments: SELECT e.name, m.name FROM employees e JOIN employees m ON m.id = e.manager_id WHERE e.dept = m.dept.\nA LEFT JOIN is not needed because rows without a manager cannot satisfy the comparison anyway. Index manager_id to make the lookup cheap."],
  ['t', "Why does MySQL treat JOIN, INNER JOIN and CROSS JOIN as equivalent, and why should you still write them differently?", "In MySQL’s grammar they are interchangeable: CROSS JOIN with ON acts as an inner join, and JOIN without ON is a cross join. Standard SQL separates them: CROSS JOIN has no condition, INNER JOIN requires ON or USING.\nWrite CROSS JOIN only when you mean all combinations and INNER JOIN … ON for matching. It documents intent, makes accidental Cartesian products visible in review, and keeps queries portable."],
  ['c', "Employees and managers", "Return every employee’s `name` with their manager’s name as `manager` (NULL for the top), ordered by employee id.", `SELECT name, manager_id FROM employees ORDER BY id;`, '', `SELECT e.name, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;`, true],
  ['c', "Colleagues in the same department", "Return each unordered pair of **Sales** colleagues as `a` and `b` (names), each pair once, with `a` having the lower id.", `SELECT name FROM employees WHERE dept = 'Sales';`, '', `SELECT x.name AS a, y.name AS b
FROM employees x
JOIN employees y ON x.dept = y.dept AND x.id < y.id
WHERE x.dept = 'Sales';`],
  ['c', "Every customer × category grid", "Return every combination of customer `name` and product `category` (distinct categories) with how many order **lines** that customer has in that category as `lines` (0 if none).", `SELECT c.name, p.category, COUNT(*) AS lines
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
GROUP BY c.name, p.category;`, '', `SELECT c.name, cat.category, COUNT(x.order_id) AS lines
FROM customers c
CROSS JOIN (SELECT DISTINCT category FROM products) cat
LEFT JOIN (
  SELECT o.customer_id, p.category, oi.order_id
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p ON p.id = oi.product_id
) x ON x.customer_id = c.id AND x.category = cat.category
GROUP BY c.id, c.name, cat.category;`],
],

'join-fanout': [
  ['m', "What is join fan-out?", ["An index type", "Rows multiplying because a join matches several rows on the other side", "A join algorithm", "A MySQL setting"], 1, "One order × three lines = three rows."],
  ['m', "After joining orders to order_items, `COUNT(*)` per customer counts…", ["Orders", "Order lines", "Customers", "Products"], 1, "Grain is now the line."],
  ['m', "Joining a parent to **two** one-to-many children at once causes…", ["Nothing special", "A cross product of the children per parent: totals multiply", "An error", "A left join"], 1, "items × payments rows per order."],
  ['m', "Which fixes an inflated SUM after joining two child tables?", ["SUM(DISTINCT …)", "Aggregate each child separately (subquery/CTE per child), then join the results", "DISTINCT in SELECT", "ORDER BY"], 1, "SUM(DISTINCT) breaks when two values are equal."],
  ['m', "Is `COUNT(DISTINCT o.id)` a valid fix for counting orders after a fan-out?", ["No", "Yes for counts, but not for sums", "Only in PostgreSQL", "Only with GROUP BY"], 1, "Distinct ids are safe to count."],
  ['m', "Why is `SELECT DISTINCT` after a fan-out join often a smell?", ["It is slow only", "It hides a wrong join or wrong grain instead of fixing it, and costs a sort/hash", "It is not allowed", "It removes NULLs"], 1, "Use EXISTS or pre-aggregation."],
  ['m', "Order header has `shipping_fee`. Summing it after joining to order_items…", ["Is correct", "Counts the fee once per line: wrong", "Errors", "Gives NULL"], 1, "Keep header-level measures at header grain."],
  ['m', "How do you check a join for fan-out quickly?", ["Run EXPLAIN only", "Compare COUNT(*) with COUNT(DISTINCT <expected key>) of the result", "Add LIMIT", "Look at indexes"], 1, "If they differ, the grain changed."],
  ['m', "Which join cannot fan out the left side?", ["Joining to a table on its primary key (many-to-one)", "Joining to a child table", "Cross join", "Self join on a non-unique column"], 0, "At most one match per left row."],
  ['m', "Semi-join intent (‘customers who have an order’) without fan-out is best written as…", ["JOIN orders + DISTINCT", "WHERE EXISTS (SELECT 1 FROM orders …)", "CROSS JOIN", "UNION"], 1, "EXISTS stops at the first match."],
  ['m', "AVG(o.total) after joining orders to order_items is…", ["The average order total", "Weighted by the number of lines per order: wrong", "Always NULL", "Correct when using DISTINCT"], 1, "Big orders count multiple times."],
  ['m', "A customer has 3 orders and 2 addresses. Joining customer → orders → addresses (both on customer_id) yields how many rows for her?", ["5", "6", "3", "2"], 1, "3 × 2."],
  ['m', "Which pattern avoids fan-out for ‘total spend and number of payments per customer’?", ["One big join", "Two subqueries grouped by customer, LEFT JOINed to customers", "DISTINCT", "HAVING"], 1, "Each child aggregated to customer grain first."],
  ['m', "Correlated scalar subqueries in SELECT (`(SELECT SUM(…) FROM items WHERE …)`) avoid fan-out because…", ["They are cached", "Each returns one value per outer row", "They use indexes", "They are not allowed"], 1, "Fine with indexes, but run per row."],
  ['m', "Is fan-out ever desired?", ["Never", "Yes: when you want one output row per child (e.g. listing order lines with order data)", "Only with LEFT JOIN", "Only in MySQL"], 1, "It is about knowing the grain."],
  ['m', "Joining order_items → products (many-to-one) changes the number of rows?", ["Yes, it multiplies", "No: each line matches exactly one product", "It halves them", "Depends on price"], 1, "Many-to-one keeps the grain."],
  ['m', "`SUM(DISTINCT oi.qty * oi.unit_price)` is wrong when…", ["Never", "Two different lines have the same amount: one is dropped", "Values are NULL", "There are no lines"], 1, "Distinct values ≠ distinct rows."],
  ['m', "Which keyword in a join diagram signals possible fan-out?", ["One-to-one", "One-to-many on the side you join to", "Primary key", "Unique"], 1, "Crow’s foot pointing at the joined table."],
  ['m', "What is the grain of `orders JOIN payments` if each order has up to two payments?", ["Order", "Payment", "Customer", "Product"], 1, "One row per payment."],
  ['m', "Best general rule against fan-out bugs?", ["Always use DISTINCT", "Aggregate to the target grain before joining, and verify row counts", "Avoid joins", "Use RIGHT JOIN"], 1, "Pre-aggregate, then join one-to-one."],
  ['o', `SELECT COUNT(*) FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE c.id = 1;`, ["3", "5", "1", "8"], 1, "Ada: 3 orders with 2 + 2 + 1 lines."],
  ['o', `SELECT COUNT(DISTINCT o.id) FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE c.id = 1;`, ["3", "5", "1", "2"], 0, "Counting distinct orders undoes the fan-out for counts."],
  ['o', `CREATE TABLE payments (order_id INT, amount DECIMAL(10,2));
INSERT INTO payments VALUES (101, 300), (101, 258.80);
SELECT SUM(oi.qty * oi.unit_price)
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN payments p ON p.order_id = o.id
WHERE o.id = 101;`, ["558.8", "1117.6", "279.4", "838.2"], 1, "2 lines × 2 payments = 4 rows: each line counted twice."],
  ['o', `CREATE TABLE payments (order_id INT, amount DECIMAL(10,2));
INSERT INTO payments VALUES (101, 300), (101, 258.80);
SELECT SUM(p.amount)
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN payments p ON p.order_id = o.id
WHERE o.id = 101;`, ["558.8", "1117.6", "300", "858.8"], 1, "Each payment is repeated once per line."],
  ['o', `CREATE TABLE payments (order_id INT, amount DECIMAL(10,2));
INSERT INTO payments VALUES (101, 300), (101, 258.80);
SELECT i.total, p.paid FROM
 (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) i
JOIN (SELECT order_id, SUM(amount) AS paid FROM payments GROUP BY order_id) p
  ON p.order_id = i.order_id;`, ["558.8, 558.8", "1117.6, 1117.6", "558.8, 300", "1117.6, 558.8"], 0, "Aggregate each child to order grain, then join one-to-one."],
  ['o', `SELECT c.name, COUNT(*) AS n
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name
ORDER BY n DESC, c.name
LIMIT 2;`, ["Ada Lovelace, 5 | Grace Hopper, 3", "Ada Lovelace, 3 | Grace Hopper, 2", "Ada Lovelace, 5 | Katherine Johnson, 3", "Grace Hopper, 3 | Ada Lovelace, 5"], 0, "n counts lines, not orders. Grace and Katherine tie at 3 lines; Grace wins alphabetically."],
  ['o', `SELECT COUNT(*) FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`, ["5", "8", "6", "14"], 0, "A semi-join never multiplies customers."],
  ['o', `SELECT COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id;`, ["5", "8", "6", "14"], 1, "The plain join repeats customers once per order."],
  ['o', `SELECT ROUND(AVG(t.total), 2) FROM (
  SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id
) t;`, ["384.09", "219.48", "3072.7", "558.8"], 0, "Average of 8 order totals (3072.70 / 8)."],
  ['o', `SELECT ROUND(AVG(oi.qty * oi.unit_price), 2) FROM order_items oi;`, ["384.09", "219.48", "3072.7", "219.5"], 1, "Average per line (3072.70 / 14): a different question."],
  ['o', `SELECT o.id, COUNT(*) FROM orders o
JOIN order_items a ON a.order_id = o.id
JOIN order_items b ON b.order_id = o.id
WHERE o.id IN (106, 107)
GROUP BY o.id ORDER BY o.id;`, ["106, 9 | 107, 1", "106, 3 | 107, 1", "106, 6 | 107, 1", "106, 9 | 107, 2"], 0, "Joining the same child twice squares the lines: 3 × 3."],
  ['o', `SELECT c.name,
  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS orders,
  (SELECT COUNT(*) FROM orders o JOIN order_items oi ON oi.order_id = o.id
    WHERE o.customer_id = c.id) AS lines
FROM customers c WHERE c.id = 1;`, ["Ada Lovelace, 3, 5", "Ada Lovelace, 5, 5", "Ada Lovelace, 3, 3", "Ada Lovelace, 15, 5"], 0, "Correlated scalar subqueries keep each measure at its own grain."],
  ['t', "Explain join fan-out with a concrete example and how it corrupts aggregates.", "Fan-out happens when a row matches several rows in the joined table. An order with 2 lines and 2 payments joined to both becomes 2 × 2 = 4 rows. SUM(line amounts) counts each line twice, SUM(payments) counts each payment twice, COUNT(*) gives 4 instead of 1 order.\nThe query runs without error and gives plausible but inflated numbers, which is why fan-out bugs reach dashboards."],
  ['t', "What is the ‘pre-aggregate then join’ pattern and why does it fix fan-out?", "Reduce every child table to the grain of the parent before joining: SELECT order_id, SUM(…) FROM order_items GROUP BY order_id, and the same for payments. Each derived table then has at most one row per order, so joining them to orders is one-to-one and cannot multiply rows.\nIt also often performs better because aggregation happens on smaller inputs. Use LEFT JOINs to keep parents that have no children and COALESCE the missing sums."],
  ['t', "Why is COUNT(DISTINCT …) an acceptable patch for counts but SUM(DISTINCT …) is not for sums?", "COUNT(DISTINCT o.id) counts unique order ids; duplicates created by the join have the same id, so they collapse correctly.\nSUM(DISTINCT amount) removes duplicate *values*, not duplicate rows: two different lines that both cost 12.50 would be counted once, under-reporting the total. Sums must be computed at the correct grain."],
  ['t', "How do you detect fan-out while developing a query?", "Before aggregating, run the join and compare COUNT(*) with COUNT(DISTINCT key) for the grain you expect (order id, customer id). Check join cardinalities against the schema: joining on a non-unique column of the other table multiplies.\nAlso sanity-check totals against a simple single-table query (total revenue from order_items alone), and build complex queries step by step with CTEs, checking row counts at each step."],
  ['t', "When is it right to use EXISTS instead of a JOIN?", "When you only need to test whether a related row exists (customers who ordered, products ever sold) and do not need its columns. EXISTS is a semi-join: each outer row appears at most once, no DISTINCT is needed, and the database can stop at the first match.\nA JOIN returns a row per match and forces DISTINCT or GROUP BY to undo the multiplication."],
  ['t', "Explain why AVG after a fan-out join gives a weighted average.", "If each order total is repeated once per line, AVG(total) over the joined rows weights each order by its number of lines: an order with 3 lines counts three times, an order with 1 line once.\nCompute order totals at order grain first (subquery or CTE), then average those, so each order counts once."],
  ['t', "A report joins customers, orders, order_items and support_tickets and shows wrong revenue. Diagnose and fix.", "orders → order_items and customers → support_tickets are both one-to-many from the customer. Joining all four makes one row per (line, ticket) combination for each customer, multiplying revenue by the number of tickets and ticket counts by the number of lines.\nFix: aggregate revenue per customer in one CTE (from orders and lines), ticket counts per customer in another, then LEFT JOIN both CTEs to customers. Each CTE has one row per customer, so the final join cannot fan out."],
  ['t', "How do correlated scalar subqueries compare with pre-aggregated derived tables for avoiding fan-out?", "A scalar subquery in SELECT returns one value per outer row, so it cannot fan out and is easy to read: (SELECT SUM(…) FROM order_items WHERE order_id = o.id).\nIt runs once per outer row (fast with an index on the correlation column, slow without), and several measures mean several subqueries. Pre-aggregated derived tables or CTEs compute everything in a few set-based passes, which scales better for large reports. MySQL can sometimes transform one into the other."],
  ['t', "What is the grain of a fact table and how does it relate to fan-out?", "The grain is what one row represents (one order line, one payment, one page view). Every measure in the table must be valid at that grain: a line amount belongs on order_items, the shipping fee on orders.\nFan-out appears when you join facts of different grains and sum a measure at a finer grain than it belongs to. Designing and querying with explicit grain avoids double counting."],
  ['t', "Why is SELECT DISTINCT after joins a warning sign in code review?", "It usually means the author saw duplicate rows and hid them without understanding why. The duplicates often come from a join to a one-to-many table used only for filtering (better as EXISTS) or a missing join condition.\nDISTINCT also costs a sort or temporary table and can silently remove legitimate duplicates. Ask: what is the intended grain, and which join breaks it?"],
  ['c', "Orders and lines per customer", "For each customer who ordered, return `name`, the number of **orders** as `orders` and the number of **order lines** as `lines`.", `SELECT c.name, COUNT(o.id) AS orders, COUNT(oi.product_id) AS lines
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name;`, '', `SELECT c.name, COUNT(DISTINCT o.id) AS orders, COUNT(oi.product_id) AS lines
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name;`],
  ['c', "Billed vs paid", "The extra `payments` table may hold several payments per order. Return `order_id`, `billed` (sum of its lines) and `paid` (sum of its payments, 0 if none) for **every order**.", `SELECT o.id AS order_id, SUM(oi.qty * oi.unit_price) AS billed, SUM(p.amount) AS paid
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
LEFT JOIN payments p ON p.order_id = o.id
GROUP BY o.id;`, `CREATE TABLE payments (id INT PRIMARY KEY, order_id INT, amount DECIMAL(10,2));
INSERT INTO payments VALUES (1, 101, 300), (2, 101, 258.80), (3, 103, 683), (4, 106, 500), (5, 106, 287.90);`, `SELECT o.id AS order_id, b.billed, COALESCE(p.paid, 0) AS paid
FROM orders o
JOIN (SELECT order_id, SUM(qty * unit_price) AS billed FROM order_items GROUP BY order_id) b ON b.order_id = o.id
LEFT JOIN (SELECT order_id, SUM(amount) AS paid FROM payments GROUP BY order_id) p ON p.order_id = o.id;`],
  ['c', "Customers who bought electronics", "Return the **names** of customers who have ordered at least one **electronics** product, each once, without using DISTINCT.", `SELECT c.name
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE p.category = 'electronics';`, '', `SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p ON p.id = oi.product_id
  WHERE o.customer_id = c.id AND p.category = 'electronics'
);`],
],

'semi-anti-joins': [
  ['m', "A **semi-join** returns…", ["Rows from both tables", "Rows of the first table that have at least one match, each once", "Rows without a match", "A Cartesian product"], 1, "EXISTS / IN."],
  ['m', "An **anti-join** returns…", ["Matching rows", "Rows of the first table that have no match", "Both tables", "NULLs only"], 1, "NOT EXISTS / LEFT JOIN … IS NULL."],
  ['m', "Why does `EXISTS (SELECT 1 …)` use `1`?", ["It must", "The select list is ignored; only whether a row exists matters", "1 means TRUE", "For indexes"], 1, "SELECT * works too."],
  ['m', "Can EXISTS stop early?", ["No", "Yes: at the first matching row", "Only with LIMIT", "Only for NOT EXISTS"], 1, "That is why it is efficient."],
  ['m', "`WHERE id IN (SELECT customer_id FROM orders)` is…", ["An anti-join", "A semi-join", "A cross join", "Invalid"], 1, "Duplicates in the subquery do not duplicate outer rows."],
  ['m', "Which anti-join form breaks when the subquery returns NULL?", ["NOT EXISTS", "NOT IN", "LEFT JOIN … IS NULL", "EXCEPT"], 1, "x NOT IN (…, NULL) is never TRUE."],
  ['m', "Does MySQL 8 optimize EXISTS and IN subqueries as joins?", ["Never", "Yes: semi-join and anti-join strategies (FirstMatch, LooseScan, Materialization, DuplicateWeedout)", "Only IN", "Only with hints"], 1, "Old advice ‘never use IN subqueries in MySQL’ is outdated."],
  ['m', "Which index makes `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` fast?", ["orders(status)", "orders(customer_id)", "customers(name)", "None"], 1, "The correlation column."],
  ['m', "‘Customers who bought product 5 AND product 6’ can be written as…", ["IN (5, 6)", "Two EXISTS conditions combined with AND (or GROUP BY … HAVING COUNT(DISTINCT product_id) = 2)", "UNION", "OR"], 1, "IN (5, 6) means 5 OR 6."],
  ['m', "Relational division (‘customers who bought every electronics product’) is typically written as…", ["One EXISTS", "Double NOT EXISTS, or GROUP BY with HAVING COUNT(DISTINCT …) = (total count)", "UNION ALL", "CROSS JOIN only"], 1, "‘No product exists that they did not buy’."],
  ['m', "EXISTS vs JOIN when you need columns from the other table?", ["EXISTS returns them", "Use a JOIN (EXISTS only filters)", "Both return them", "Neither"], 1, "Semi-joins only test."],
  ['m', "`NOT EXISTS` with a correlated subquery returning NULL values…", ["Breaks", "Works correctly: it only checks whether any row satisfies the condition", "Returns everything", "Errors"], 1, "NULL-safe by design."],
  ['m', "Which returns products never ordered?", ["products JOIN order_items", "products WHERE NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = products.id)", "products WHERE id IN (SELECT product_id FROM order_items)", "order_items LEFT JOIN products"], 1, "Anti-join."],
  ['m', "`EXCEPT` (MySQL 8.0.31+) differs from NOT EXISTS because…", ["Identical always", "EXCEPT compares whole rows and removes duplicates; NOT EXISTS uses any condition and keeps the outer rows as they are", "EXCEPT is faster always", "NOT EXISTS needs indexes"], 1, "Different tools for different shapes."],
  ['m', "A correlated subquery references…", ["Only its own tables", "A column of the outer query", "A temporary table", "An index"], 1, "e.g. o.customer_id = c.id."],
  ['m', "Which is true about `IN (SELECT …)` with duplicates in the subquery?", ["Outer rows are duplicated", "Outer rows still appear once", "It errors", "Only first duplicate counts"], 1, "Unlike a JOIN."],
  ['m', "In MySQL, `WHERE (a, b) IN (SELECT x, y FROM …)` is…", ["Invalid", "A valid row-constructor semi-join", "A cross join", "Only for constants"], 1, "Row comparisons are supported."],
  ['m', "Fastest way to answer ‘is there any order at all for customer 3?’", ["SELECT COUNT(*) … > 0", "SELECT EXISTS (SELECT 1 FROM orders WHERE customer_id = 3)", "SELECT * FROM orders", "GROUP BY"], 1, "COUNT reads all matches; EXISTS stops at one."],
  ['m', "Anti-join via LEFT JOIN should test which column for NULL?", ["Any column", "A non-nullable column of the right table, typically its key", "A left-table column", "The ON column of the left table"], 1, "So real matches never look unmatched."],
  ['m', "Which describes ‘customers whose every order was shipped’ (and who have orders)?", ["EXISTS shipped", "EXISTS (any order) AND NOT EXISTS (order not shipped)", "NOT EXISTS shipped", "IN shipped"], 1, "Universal conditions are double negations."],
  ['o', `SELECT name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'cancelled');`, ["Alan Turing", "Ada Lovelace", "(no rows)", "Alan Turing | Grace Hopper"], 0, "Only order 104 was cancelled."],
  ['o', `SELECT COUNT(*) FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);`, ["0", "1", "7", "3"], 0, "Every product has been ordered at least once."],
  ['o', `SELECT name FROM products
WHERE id IN (SELECT product_id FROM order_items WHERE qty >= 3)
ORDER BY name;`, ["Plant pot | USB-C cable", "Plant pot", "USB-C cable", "Desk lamp | Plant pot | USB-C cable"], 0, "Lines with qty ≥ 3: pot × 4, cable × 3."],
  ['o', `SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
              WHERE o.customer_id = c.id AND oi.product_id = 5)
  AND EXISTS (SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
              WHERE o.customer_id = c.id AND oi.product_id = 6)
ORDER BY c.name;`, ["Ada Lovelace | Linus Torvalds", "Ada Lovelace", "Grace Hopper | Linus Torvalds", "Ada Lovelace | Grace Hopper | Linus Torvalds"], 0, "Bought both the keyboard (5) and the cable (6)."],
  ['o', `SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
  AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status <> 'paid')
ORDER BY c.name;`, ["Katherine Johnson | Linus Torvalds", "Ada Lovelace | Katherine Johnson | Linus Torvalds", "Linus Torvalds", "Margaret Hamilton"], 0, "Customers whose every order is paid (and who have orders)."],
  ['o', `SELECT COUNT(*) FROM customers
WHERE id IN (SELECT customer_id FROM orders);`, ["5", "8", "6", "1"], 0, "IN never duplicates outer rows."],
  ['o', `SELECT c.name FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM products p
  WHERE p.category = 'furniture'
    AND NOT EXISTS (
      SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
      WHERE o.customer_id = c.id AND oi.product_id = p.id));`, ["Katherine Johnson", "Ada Lovelace | Katherine Johnson", "(no rows)", "Alan Turing"], 0, "Relational division: no furniture product exists that Katherine did not buy (order 106 has both)."],
  ['o', `SELECT c.name FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
HAVING SUM(o.status = 'shipped') = COUNT(*)
ORDER BY c.name;`, ["(no rows)", "Ada Lovelace", "Grace Hopper", "Ada Lovelace | Grace Hopper"], 0, "Nobody has only shipped orders: Ada has a paid one, Grace a pending one."],
  ['o', `SELECT EXISTS (SELECT 1 FROM orders WHERE customer_id = 6) AS has_orders;`, ["0", "1", "NULL", "(no rows)"], 0, "EXISTS as a value is 0 or 1."],
  ['o', `SELECT name FROM employees m
WHERE EXISTS (SELECT 1 FROM employees e WHERE e.manager_id = m.id)
ORDER BY name;`, ["Lena | Maya | Omar | Ravi", "Maya | Omar", "Lena | Maya | Omar | Ravi | Mei", "Ines | Kofi | Mei | Sara | Tom"], 0, "Managers: anyone who appears as someone’s manager."],
  ['o', `SELECT p.name FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.order_id
  WHERE oi.product_id = p.id AND o.status = 'shipped')
ORDER BY p.name;`, ["Desk lamp | Mechanical keyboard | Office chair | Plant pot", "Mechanical keyboard | Office chair | Plant pot", "Office chair | Plant pot", "Plant pot"], 1, "Shipped orders 101, 103, 107 contain desk, lamp, monitor, cable."],
  ['o', `SELECT COUNT(*) FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'pending'
WHERE o.id IS NULL;`, ["5", "1", "6", "0"], 0, "Anti-join: customers without a pending order (only Grace has one)."],
  ['t', "Define semi-join and anti-join and list the SQL forms for each.", "A semi-join returns each row of A that has at least one matching row in B, without B’s columns and without duplicates: WHERE EXISTS (correlated subquery), WHERE a.k IN (SELECT b.k …), or a JOIN plus DISTINCT (worse).\nAn anti-join returns rows of A with no match in B: WHERE NOT EXISTS (…), LEFT JOIN B … WHERE B.key IS NULL, NOT IN (subquery) only if the subquery column can never be NULL, and EXCEPT for whole-row comparisons (MySQL 8.0.31+)."],
  ['t', "Why is NOT EXISTS preferred over NOT IN for anti-joins?", "NOT IN compares the value with every subquery value using <>; if any subquery value is NULL, the comparison is UNKNOWN and no outer row is returned, a silent and complete failure that appears only when a NULL sneaks in.\nNOT EXISTS evaluates the correlated condition for each candidate row and only asks whether any row matches, so NULLs in unrelated rows do not matter. Both are optimized as anti-joins in MySQL 8, so there is no speed reason to prefer NOT IN."],
  ['t', "How do MySQL 8 semi-join strategies work at a high level?", "MySQL rewrites IN/EXISTS subqueries into semi-joins and picks a strategy by cost: FirstMatch (for each outer row, stop at the first inner match), LooseScan (read the inner index skipping duplicates), Materialization (build a deduplicated temporary table of inner values, optionally used as a lookup), and DuplicateWeedout (run as a normal join and remove duplicates with a temp table).\nAnti-joins (NOT EXISTS, NOT IN on non-nullable columns) are similarly transformed in 8.0.17+. EXPLAIN shows the chosen strategy."],
  ['t', "What is relational division? Write a query for ‘customers who bought every furniture product’.", "Division finds A rows related to all rows of a set B. Double negation: customers for whom no furniture product exists that they have not bought:\nSELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.category = 'furniture' AND NOT EXISTS (SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE o.customer_id = c.id AND oi.product_id = p.id)).\nCounting alternative: GROUP BY customer HAVING COUNT(DISTINCT furniture product bought) = (SELECT COUNT(*) FROM products WHERE category = 'furniture')."],
  ['t', "When would you choose a JOIN over EXISTS, and vice versa?", "Use a JOIN when you need columns from the other table or one output row per match (list each order with its customer). Use EXISTS when the other table is only a filter (‘has at least one…’), because it returns each outer row once, needs no DISTINCT, and can stop at the first match.\nPerformance is often similar in MySQL 8 thanks to semi-join transformations, so choose the form that states the intent."],
  ['t', "How would you express ‘customers whose every order is shipped’ correctly, and what edge case must you handle?", "A universal condition becomes a negated existential: no order exists that is not shipped: NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status <> 'shipped').\nEdge case: customers with no orders satisfy it vacuously. If they should be excluded, add EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id). Also think about NULL statuses: o.status <> 'shipped' is UNKNOWN for NULL, so add OR o.status IS NULL if NULL means not shipped."],
  ['t', "Why is `SELECT COUNT(*) FROM orders WHERE customer_id = ?` > 0 a worse existence check than EXISTS?", "COUNT has to find and count every matching row; for a customer with 10,000 orders it reads 10,000 index entries. EXISTS (or SELECT 1 … LIMIT 1) stops after the first match.\nIn application code, use SELECT EXISTS(SELECT 1 FROM orders WHERE customer_id = ?) and read a boolean."],
  ['t', "Explain how `IN (subquery)` differs from a JOIN when the subquery returns duplicates.", "IN is a membership test: an outer row qualifies if its value appears at least once, so it appears once in the result no matter how many times the value appears in the subquery.\nA JOIN produces one output row per matching subquery row, so duplicates multiply outer rows and you would need DISTINCT. That is the semantic difference between a semi-join and an inner join."],
  ['t', "How does EXCEPT compare with NOT EXISTS for finding missing rows?", "EXCEPT (MySQL 8.0.31+) takes two queries with the same columns and returns distinct rows of the first that do not appear in the second, comparing all columns and treating NULLs as equal.\nNOT EXISTS keeps the outer rows as they are (with duplicates and any extra columns), can use any correlation condition (ranges, several tables), and works in all MySQL 8 versions. EXCEPT is concise when comparing two lists of the same shape, such as ids in staging vs production."],
  ['t', "What indexes support semi- and anti-joins, and why?", "The correlated subquery looks up the inner table by the correlation column(s), so index those: orders(customer_id) for ‘customers with orders’, order_items(product_id) for ‘products ever sold’. With extra filters, a composite index puts equality columns first: orders(customer_id, status).\nWith the index each outer row costs a few page reads and FirstMatch can stop at the first entry; without it, MySQL may materialize the subquery or scan repeatedly."],
  ['c', "Customers who never ordered", "Return the names of customers with **no orders**, using an anti-join.", `SELECT c.name
FROM customers c
JOIN orders o ON o.customer_id = c.id;`, '', `SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`],
  ['c', "Products never in a pending order", "Return the names of products that do **not** appear in any **pending** order.", `SELECT p.name FROM products p;`, '', `SELECT p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.order_id
  WHERE oi.product_id = p.id AND o.status = 'pending'
);`],
  ['c', "Bought everything in a category", "Return the names of customers who bought **every electronics product** (relational division).", `SELECT c.name FROM customers c;`, '', `SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM products p
  WHERE p.category = 'electronics'
    AND NOT EXISTS (
      SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
      WHERE o.customer_id = c.id AND oi.product_id = p.id
    )
);`],
],
};
