export default {
'views': [
  ['m', "A (non-materialized) view is…", ["A copy of data", "A stored, named query that is executed when you select from it", "An index", "A temporary table"], 1, "No data is stored."],
  ['m', "Does MySQL support materialized views natively?", ["Yes", "No: emulate them with summary tables refreshed by jobs, events or triggers", "Only in 8.4", "Only for InnoDB"], 1, "PostgreSQL and Oracle have them."],
  ['m', "Typical uses of views:", ["Speed up everything", "Hide complexity, provide a stable interface, restrict columns/rows for security", "Store backups", "Replace indexes"], 1, "Abstraction and access control."],
  ['m', "MySQL’s view algorithms are…", ["HASH and BTREE", "MERGE (inline into the outer query) and TEMPTABLE (materialize first)", "FAST and SLOW", "None"], 1, "UNDEFINED lets MySQL choose (prefers MERGE)."],
  ['m', "Which makes a view use TEMPTABLE (not mergeable)?", ["A WHERE clause", "Aggregates, DISTINCT, GROUP BY, UNION, LIMIT or window functions", "A join", "Column aliases"], 1, "Then outer filters cannot use base indexes inside the view."],
  ['m', "Is a view with a simple SELECT … FROM one table WHERE … updatable in MySQL?", ["Never", "Yes: UPDATE/INSERT through it change the base table", "Only with triggers", "Only in PostgreSQL"], 1, "Joins are updatable in limited ways."],
  ['m', "WITH CHECK OPTION on an updatable view…", ["Checks syntax", "Rejects inserts/updates through the view that would produce rows the view cannot see", "Adds an index", "Makes it read-only"], 1, "Keeps writes inside the view’s WHERE."],
  ['m', "SQL SECURITY DEFINER vs INVOKER for a view?", ["No difference", "DEFINER runs with the creator’s privileges; INVOKER with the caller’s", "INVOKER is faster", "DEFINER is read-only"], 1, "DEFINER enables exposing data without granting base-table access."],
  ['m', "How do you change a view’s definition?", ["ALTER TABLE", "CREATE OR REPLACE VIEW or ALTER VIEW", "UPDATE VIEW", "Drop the base table"], 1, "Replace atomically."],
  ['m', "If a base table column used by a view is dropped…", ["The view adapts", "The view becomes invalid and errors when used", "MySQL refuses the drop", "The column is recreated"], 1, "Check views when migrating (CHECK TABLE v)."],
  ['m', "`SELECT *` in a view definition is expanded…", ["At each use", "At view creation time: columns added to the base table later do not appear", "Never", "Dynamically"], 1, "Recreate the view to pick up new columns."],
  ['m', "Do views improve performance by themselves?", ["Yes, always", "No: a merged view is just the query; a TEMPTABLE view may even be slower", "Only for joins", "Only with indexes on views"], 1, "MySQL cannot index views."],
  ['m', "A view can be used for row-level security by…", ["Encrypting rows", "Filtering rows (e.g. WHERE tenant_id = …) and granting access only to the view", "Using triggers", "Using indexes"], 1, "Combine with DEFINER security."],
  ['m', "Can a view reference another view?", ["No", "Yes (nested views), though deep nesting hurts readability and optimization", "Only one level", "Only with UNION"], 1, "Keep stacks shallow."],
  ['m', "Which is true of ORDER BY in a view definition?", ["It always orders results", "It is allowed but ignored when the outer query has its own ORDER BY; do not rely on it", "It is forbidden", "It creates an index"], 1, "Order in the final query."],
  ['m', "Where are view definitions stored?", ["In the view’s own file", "In the data dictionary (information_schema.VIEWS)", "In the binary log only", "In the client"], 1, "SHOW CREATE VIEW shows them."],
  ['m', "A view over orders JOIN customers used as `SELECT … FROM v WHERE customer_id = 1` with MERGE…", ["Scans everything", "Pushes the filter into the merged query, using indexes", "Materializes all rows", "Errors"], 1, "MERGE is usually best."],
  ['m', "Renaming a column via a view helps…", ["Nothing", "Keep old column names for legacy clients during a migration", "Speed", "Locking"], 1, "Expand–contract migrations."],
  ['m', "Can you create an index on a view in MySQL?", ["Yes", "No (SQL Server has indexed views; MySQL does not)", "Only unique", "Only on TEMPTABLE views"], 1, "Index the base tables."],
  ['m', "A view with aggregates is updatable?", ["Yes", "No", "Only INSERT", "Only DELETE"], 1, "Rows do not map to base rows."],
  ['o', `CREATE VIEW paid_orders AS SELECT id, customer_id FROM orders WHERE status = 'paid';
SELECT COUNT(*) FROM paid_orders;`, ["3", "8", "0", "1"], 0, "A view is a named query: here the three paid orders."],
  ['o', `CREATE VIEW order_totals AS
SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id;
SELECT order_id FROM order_totals WHERE total > 600 ORDER BY order_id;`, ["103 | 106", "106", "101 | 103 | 106", "(no rows)"], 0, "An aggregate view (TEMPTABLE in MySQL), filtered outside."],
  ['o', `CREATE VIEW v AS SELECT id, name FROM customers WHERE city = 'London';
INSERT INTO customers VALUES (7, 'New Londoner', 'nl@example.com', 'London', '2025-09-01');
SELECT COUNT(*) FROM v;`, ["2", "3", "1", "0"], 1, "Views are evaluated at query time, so new base rows appear."],
  ['o', `CREATE VIEW v AS SELECT * FROM products;
ALTER TABLE products ADD COLUMN weight DECIMAL(6,2);
SELECT COUNT(*) FROM v WHERE price > 100;`, ["4", "3", "7", "Error"], 0, "The view still works; in MySQL its column list was fixed at creation, so it will not show weight."],
  ['o', `CREATE VIEW cust_spend AS
SELECT c.id, c.name, COALESCE(SUM(oi.qty * oi.unit_price), 0) AS spend
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name;
SELECT name FROM cust_spend ORDER BY spend DESC LIMIT 1;`, ["Ada Lovelace", "Katherine Johnson", "Grace Hopper", "Margaret Hamilton"], 0, "Hide a multi-join aggregation behind a simple name."],
  ['o', `CREATE VIEW v1 AS SELECT id, salary, dept FROM employees;
CREATE VIEW v2 AS SELECT dept, AVG(salary) AS a FROM v1 GROUP BY dept;
SELECT dept FROM v2 WHERE a > 200000;`, ["Exec", "Engineering", "Sales", "(no rows)"], 0, "Views can be stacked (keep it shallow)."],
  ['o', `CREATE VIEW public_customers AS SELECT id, name, city FROM customers;
SELECT COUNT(*) FROM public_customers WHERE city = 'Boston';`, ["1", "0", "2", "6"], 0, "Exposing only non-sensitive columns (no email) through a view."],
  ['o', `CREATE VIEW v AS SELECT id, status FROM orders WHERE customer_id = 1;
DROP VIEW v;
CREATE VIEW v AS SELECT id, status FROM orders WHERE customer_id = 2;
SELECT COUNT(*) FROM v;`, ["3", "2", "5", "0"], 1, "Dropping a view never touches the data; the new definition shows Grace’s 2 orders."],
  ['o', `CREATE OR REPLACE VIEW v AS SELECT id FROM orders WHERE status = 'shipped';
CREATE OR REPLACE VIEW v AS SELECT id FROM orders WHERE status = 'pending';
SELECT id FROM v;`, ["105", "101 | 103 | 107", "(no rows)", "Error"], 0, "CREATE OR REPLACE swaps the definition."],
  ['o', `CREATE VIEW eng AS SELECT name, salary FROM employees WHERE dept = 'Engineering';
UPDATE employees SET dept = 'Sales' WHERE name = 'Tom';
SELECT COUNT(*) FROM eng;`, ["5", "4", "3", "6"], 1, "The view reflects base-table changes immediately."],
  ['o', `CREATE VIEW recent AS SELECT id, ordered_at FROM orders WHERE ordered_at >= '2025-08-01';
SELECT id FROM recent ORDER BY ordered_at;`, ["107 | 108", "108 | 107", "106 | 107 | 108", "(no rows)"], 0, "Order in the outer query, not inside the view."],
  ['o', `CREATE VIEW totals AS SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id;
SELECT ROUND(SUM(t.total), 1) FROM totals t JOIN orders o ON o.id = t.order_id WHERE o.status = 'shipped';`, ["1556.8", "3072.7", "558.8", "1241.8"], 0, "Join a view like a table: shipped orders 101, 103 and 107."],
  ['t', "What is a view, and what are good and bad reasons to use one?", "A view is a named, stored SELECT; querying it runs (or merges) that SELECT against the base tables, so it always shows current data and stores none.\nGood reasons: encapsulate complex joins or business definitions (‘active customer’) in one place, provide a stable interface during schema changes, restrict columns or rows for security (with DEFINER privileges). Bad reasons: expecting a performance boost (MySQL views are not materialized), and deep stacks of views that hide expensive logic and confuse the optimizer."],
  ['t', "Explain MERGE vs TEMPTABLE view algorithms and their performance impact.", "MERGE inlines the view definition into the outer query, as if you had written the combined query; outer WHERE conditions apply to base tables and indexes are used. TEMPTABLE first materializes the view result into an internal temporary table, then runs the outer query on it, so outer filters cannot use base indexes and the whole view result is computed.\nMySQL must use TEMPTABLE for views with aggregates, DISTINCT, GROUP BY, HAVING, UNION, LIMIT, subqueries in the select list or window functions. Keep frequently filtered views mergeable, or push filters inside."],
  ['t', "How would you implement a ‘materialized view’ in MySQL?", "Create a real summary table with the needed grain and indexes. Refresh strategies: full rebuild into a new table then atomic swap (RENAME TABLE mv TO mv_old, mv_new TO mv); incremental refresh of changed groups using a watermark (updated_at, max id) with INSERT … ON DUPLICATE KEY UPDATE; or continuous maintenance with triggers or CDC (binlog consumers).\nSchedule with the event scheduler or an external job, record the last refresh time, and reconcile periodically."],
  ['t', "When is a view updatable in MySQL, and what does WITH CHECK OPTION do?", "A view is updatable when each row corresponds to exactly one row of a base table: no aggregates, DISTINCT, GROUP BY, HAVING, UNION, subqueries in the select list, and (for INSERT) all non-defaulted base columns present. Join views allow updates affecting one base table at a time.\nWITH CHECK OPTION rejects INSERT/UPDATE through the view if the resulting row would not satisfy the view’s WHERE clause, preventing writes that ‘disappear’ from the view (LOCAL checks only this view, CASCADED also underlying views)."],
  ['t', "How can views support security and multi-tenancy?", "Create a view that selects only permitted columns (no salaries or emails) and/or rows (WHERE tenant_id = …), define it with SQL SECURITY DEFINER, and grant users SELECT on the view but not on the base table. They can then read exactly what the view exposes.\nFor per-user filtering, the view can use CURRENT_USER() mapped to a tenant table. Note that views are not a complete row-level security system; test that no other path (procedures, other views) leaks data."],
  ['t', "What pitfalls exist with `SELECT *` inside view definitions?", "MySQL expands * into an explicit column list when the view is created. Columns added later to the base table do not appear; dropped or renamed columns make the view invalid and queries fail at runtime.\nList columns explicitly, recreate views as part of migrations, and run CHECK TABLE on views (or query them in tests) after schema changes."],
  ['t', "How can views help with zero-downtime schema migrations?", "During an expand–contract migration, a view can keep the old shape available: rename the table, create a view with the old name that maps new columns to old names, or combine split tables back into one shape. Old code keeps reading (and simple writes if updatable) while new code uses the new tables.\nAfter all clients move, drop the view. This decouples deploys of database and application changes."],
  ['t', "Why can nested views be a performance trap?", "Each layer may add joins, aggregates or DISTINCT. When a lower layer is not mergeable, the optimizer materializes it fully before the outer filter applies, and repeated references re-materialize it. Developers using the top view do not see the cost.\nFlatten critical paths, keep views mergeable, check EXPLAIN on queries against views, and prefer CTEs or explicit queries for complex reports."],
  ['t', "What is the difference between a view and a CTE?", "A view is a persistent schema object with privileges, visible to all sessions and statements. A CTE exists only within the statement that defines it.\nUse views for shared definitions and access control; CTEs for structuring a single query. Optimization is similar: MySQL merges or materializes both under comparable rules."],
  ['t', "How do you see and audit the views in a MySQL database?", "SHOW FULL TABLES WHERE Table_type = 'VIEW' lists them; SHOW CREATE VIEW v shows the definition, algorithm, definer and security; information_schema.VIEWS gives definitions and IS_UPDATABLE for all views.\nAudit definers (a dropped definer user breaks DEFINER views), check invalid views with CHECK TABLE, and keep view definitions in version-controlled migrations."],
  ['c', "Create a reporting view", "Create a view `customer_orders` with columns `customer_id`, `name` and `orders` (number of orders, 0 if none) for **every customer**, then select everything from it ordered by customer_id.", `SELECT id AS customer_id, name FROM customers ORDER BY id;`, '', `CREATE VIEW customer_orders AS
SELECT c.id AS customer_id, c.name, COUNT(o.id) AS orders
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;
SELECT * FROM customer_orders ORDER BY customer_id;`, true],
  ['c', "Restricted view", "Create a view `staff_public` exposing only `name` and `dept` of employees (no salary), then return the number of rows per dept as `dept, n` from the view, ordered by dept.", `SELECT dept, name FROM employees;`, '', `CREATE VIEW staff_public AS SELECT name, dept FROM employees;
SELECT dept, COUNT(*) AS n FROM staff_public GROUP BY dept ORDER BY dept;`, true],
  ['c', "Query a view like a table", "Create a view `order_totals(order_id, total)` and use it to return the **customer names** whose single order total exceeded **600**, ordered by name.", `SELECT name FROM customers ORDER BY name;`, '', `CREATE VIEW order_totals AS
SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id;
SELECT DISTINCT c.name
FROM order_totals t JOIN orders o ON o.id = t.order_id JOIN customers c ON c.id = o.customer_id
WHERE t.total > 600
ORDER BY c.name;`, true],
],

'stored-procedures': [
  ['m', "Why does the mysql client need `DELIMITER //` when creating a procedure?", ["Syntax of SQL", "The body contains semicolons; the client must not send the statement at the first `;`", "To speed it up", "For security"], 1, "Change back with DELIMITER ; afterwards. GUI tools and drivers usually do not need it."],
  ['m', "Parameter modes in MySQL procedures are…", ["READ / WRITE", "IN, OUT and INOUT", "INPUT / OUTPUT", "VAL / REF"], 1, "OUT values are read via user variables after CALL."],
  ['m', "How do you invoke a procedure?", ["EXEC p()", "CALL p(args)", "SELECT p()", "RUN p"], 1, "Functions are used in expressions instead."],
  ['m', "A stored **function** differs from a procedure in that it…", ["Cannot have parameters", "Returns a single value and can be used inside SQL expressions", "Cannot read tables", "Is faster"], 1, "CREATE FUNCTION … RETURNS type."],
  ['m', "Local variables in a procedure are declared with…", ["SET @x", "DECLARE x INT DEFAULT 0", "VAR x", "LET x"], 1, "@x is a session user variable, a different thing."],
  ['m', "A CONTINUE HANDLER FOR NOT FOUND is typically used with…", ["Triggers", "Cursors, to detect the end of the result set", "Views", "Indexes"], 1, "Sets a done flag when FETCH finds no more rows."],
  ['m', "`SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '…'` …", ["Logs a message", "Raises a user-defined error from a routine or trigger", "Commits", "Sends an email"], 1, "Aborts the statement with an error."],
  ['m', "Which loop constructs does MySQL support in routines?", ["FOR only", "LOOP, WHILE and REPEAT (with LEAVE and ITERATE)", "FOREACH", "DO WHILE only"], 1, "Labels allow LEAVE label."],
  ['m', "Why are row-by-row cursor loops often slow?", ["Cursors are buggy", "They process one row per iteration instead of letting one set-based statement do the work", "They lock tables", "They use temporary files always"], 1, "Prefer set-based SQL."],
  ['m', "Functions that modify data or are non-deterministic need which declarations when binary logging is on?", ["None", "DETERMINISTIC / READS SQL DATA / NO SQL characteristics (or log_bin_trust_function_creators)", "SECURITY INVOKER", "LANGUAGE C"], 1, "For safe replication."],
  ['m', "SQL SECURITY DEFINER for a procedure means…", ["Callers need table privileges", "It runs with the definer’s privileges; callers need only EXECUTE", "It is encrypted", "It cannot be called"], 1, "Encapsulate privileged operations."],
  ['m', "Advantages of stored procedures:", ["Easy version control and testing", "Fewer round trips for multi-statement logic, encapsulation, and privilege control", "Portability across vendors", "Faster development always"], 1, "Disadvantages: vendor lock-in, harder testing and deployment."],
  ['m', "Can a procedure return a result set?", ["No", "Yes: a SELECT inside it returns rows to the caller", "Only OUT params", "Only functions"], 1, "Drivers read them like query results."],
  ['m', "Transaction control inside a procedure…", ["Is forbidden", "Is allowed (START TRANSACTION, COMMIT, ROLLBACK), but not inside stored functions or triggers", "Is automatic", "Requires XA"], 1, "Functions/triggers run inside the caller’s statement."],
  ['m', "A DECLARE EXIT HANDLER FOR SQLEXCEPTION …", ["Ignores errors", "Runs its body on any error and then exits the block (often ROLLBACK + RESIGNAL)", "Retries", "Logs only"], 1, "Classic error handling pattern."],
  ['m', "What is the scope of a user variable @total?", ["The procedure", "The session (connection)", "The transaction", "Global"], 1, "Leaks between calls; prefer DECLARE locals."],
  ['m', "Prepared dynamic SQL inside a procedure uses…", ["EXEC(string)", "PREPARE stmt FROM @sql; EXECUTE stmt USING …; DEALLOCATE PREPARE stmt", "EVAL", "DO SQL"], 1, "Bind values to avoid injection."],
  ['m', "Where are routine definitions stored and listed?", ["In files", "In the data dictionary; information_schema.ROUTINES / SHOW CREATE PROCEDURE", "In the binlog only", "In the client"], 1, "Keep them in migrations too."],
  ['m', "Debugging stored procedures is…", ["Easy with breakpoints", "Harder than application code: no standard debugger; use logging tables or SELECTs", "Impossible", "Automatic"], 1, "One reason teams limit them."],
  ['m', "The MySQL **event scheduler** can…", ["Replace cron for in-database jobs: run SQL on a schedule (CREATE EVENT)", "Send emails", "Restart the server", "Rebuild indexes only"], 0, "e.g. refreshing summary tables nightly."],
  ['o', `-- What a procedure 'apply_discount(category, pct)' would do, as one set-based statement:
UPDATE products SET price = ROUND(price * (100 - 10) / 100.0, 2) WHERE category = 'furniture';
SELECT SUM(price) FROM products WHERE category = 'furniture';`, ["748", "673.2", "748.2", "673"], 1, "One UPDATE replaces a cursor loop over furniture rows: 449.10 + 224.10."],
  ['o', `-- Cursor-style logic written set-based: count orders per status like a loop would
SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status;`, ["cancelled, 1 | paid, 3 | pending, 1 | shipped, 3", "paid, 3 | shipped, 3", "cancelled, 1 | pending, 1", "shipped, 3"], 0, "GROUP BY does in one statement what a cursor with counters would do row by row."],
  ['o', `-- A procedure body often validates first, then acts:
SELECT CASE WHEN (SELECT COUNT(*) FROM customers WHERE id = 6) = 0 THEN 'error: no customer'
            WHEN (SELECT COUNT(*) FROM orders WHERE customer_id = 6) > 0 THEN 'has orders'
            ELSE 'ok to delete' END;`, ["ok to delete", "has orders", "error: no customer", "NULL"], 0, "Margaret exists and has no orders."],
  ['o', `-- A loop that doubles x until it exceeds 50, written as a recursive CTE:
WITH RECURSIVE l AS (SELECT 1 AS x, 0 AS iterations UNION ALL SELECT x * 2, iterations + 1 FROM l WHERE x <= 50)
SELECT MAX(x), MAX(iterations) FROM l;`, ["64, 6", "32, 5", "128, 7", "50, 6"], 0, "WHILE x <= 50 DO SET x = x * 2; END WHILE ends at 64 after 6 iterations."],
  ['o', `-- An OUT parameter result: total revenue for a customer (what CALL customer_revenue(1, @r) would compute)
SELECT SUM(oi.qty * oi.unit_price) FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.customer_id = 1;`, ["1030.3", "558.8", "755", "315"], 0, "Ada: 558.80 + 156.50 + 315."],
  ['o', `-- A stored function body 'band(price)' used per row:
SELECT name, CASE WHEN price < 50 THEN 'S' WHEN price < 300 THEN 'M' ELSE 'L' END AS band
FROM products WHERE id IN (1, 6) ORDER BY id;`, ["Standing desk, L | USB-C cable, S", "Standing desk, M | USB-C cable, S", "Standing desk, L | USB-C cable, M", "Standing desk, S | USB-C cable, L"], 0, "A deterministic function maps a value to a label."],
  ['o', `CREATE TABLE audit (msg VARCHAR(50));
START TRANSACTION;
UPDATE products SET price = price + 1 WHERE id = 7;
INSERT INTO audit VALUES ('price changed');
ROLLBACK;
SELECT (SELECT price FROM products WHERE id = 7), (SELECT COUNT(*) FROM audit);`, ["18, 0", "19, 1", "18, 1", "19, 0"], 0, "An EXIT HANDLER that rolls back undoes both the change and its audit row."],
  ['o', `-- Batch processing as a procedure would loop: process in chunks of 3 ids
WITH RECURSIVE b AS (SELECT 101 AS lo UNION ALL SELECT lo + 3 FROM b WHERE lo + 3 <= 108)
SELECT COUNT(*) FROM b;`, ["3", "2", "8", "4"], 0, "Chunks start at 101, 104, 107."],
  ['o', `-- INOUT counter incremented three times
WITH RECURSIVE c AS (SELECT 5 AS v, 0 AS n UNION ALL SELECT v + 1, n + 1 FROM c WHERE n < 3)
SELECT MAX(v) FROM c;`, ["8", "5", "3", "6"], 0, "Starting at 5, three increments give 8."],
  ['o', `-- Validation a procedure would SIGNAL on: lines with non-positive quantity
SELECT COUNT(*) FROM order_items WHERE qty <= 0;`, ["0", "1", "14", "NULL"], 0, "No bad rows, so no SIGNAL would be raised."],
  ['o', `-- 'close_order(order_id)' as two statements in one transaction
START TRANSACTION;
UPDATE orders SET status = 'shipped' WHERE id = 102 AND status = 'paid';
INSERT INTO orders VALUES (109, 1, '2025-09-01 00:00:00', 'pending');
COMMIT;
SELECT COUNT(*) FROM orders WHERE customer_id = 1 AND status = 'shipped';`, ["2", "3", "4", "1"], 1, "Order 102 was paid, so it moved to shipped: 101, 102, 107."],
  ['o', `-- Dynamic SQL is dangerous when built by concatenation: what does this filter match?
SELECT COUNT(*) FROM customers WHERE name = '' OR '1' = '1';`, ["0", "1", "6", "NULL"], 2, "Injected text turned the filter into a tautology. In procedures use PREPARE … USING with bound values."],
  ['t', "Write the skeleton of a MySQL procedure with an IN parameter, an OUT parameter and error handling.", "DELIMITER //\nCREATE PROCEDURE place_order(IN p_customer INT, OUT p_order_id INT) BEGIN DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END; START TRANSACTION; INSERT INTO orders (customer_id, ordered_at, status) VALUES (p_customer, NOW(), 'pending'); SET p_order_id = LAST_INSERT_ID(); COMMIT; END //\nDELIMITER ;\nCall it with CALL place_order(1, @id); SELECT @id; The handler rolls back and re-raises any error so the caller sees it."],
  ['t', "When are stored procedures a good idea, and when not?", "Good: multi-statement operations that must be close to the data with few round trips (batch maintenance, data fixes), enforcing a controlled interface where callers get EXECUTE but no direct table access, and scheduled database jobs.\nNot: core business logic that changes often (harder to test, version, review and deploy than application code), logic that must be portable across databases, and row-by-row processing that a set-based statement can do. Many teams keep logic in the application and use procedures sparingly."],
  ['t', "Explain cursors and handlers in MySQL routines, and why set-based SQL is usually better.", "A cursor iterates over a SELECT’s rows: DECLARE cur CURSOR FOR …; DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1; OPEN cur; loop FETCH cur INTO vars; IF done THEN LEAVE; …; CLOSE cur.\nEach iteration executes separate statements, with per-statement overhead and no chance for the optimizer to process the set as a whole. Most cursor loops can be replaced by a single UPDATE … JOIN, INSERT … SELECT or window functions, which are faster and atomic."],
  ['t', "What is the difference between a stored procedure and a stored function in MySQL?", "A procedure is invoked with CALL, can have IN/OUT/INOUT parameters, may return result sets, and can control transactions. A function returns exactly one value, is used inside expressions (SELECT f(x) …, WHERE f(x) > …), has only IN parameters, cannot return result sets or commit/rollback, and must declare characteristics (DETERMINISTIC, READS SQL DATA) when binary logging is enabled.\nFunctions in WHERE clauses run per row and are not sargable, so use them carefully."],
  ['t', "How do you handle errors and raise custom errors in MySQL routines?", "Declare handlers: DECLARE CONTINUE HANDLER FOR <condition> continues after the failing statement (often setting a flag); DECLARE EXIT HANDLER exits the current BEGIN … END block. Conditions can be SQLEXCEPTION, SQLWARNING, NOT FOUND, specific error codes or SQLSTATE values.\nRaise errors with SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock'; re-raise the caught error with RESIGNAL. GET DIAGNOSTICS retrieves error details inside a handler."],
  ['t', "What security considerations apply to stored procedures?", "With SQL SECURITY DEFINER the routine runs with the definer’s privileges: powerful for encapsulation (grant only EXECUTE), but any SQL injection inside it runs with those privileges. Dynamic SQL must use PREPARE with placeholders, never concatenated input.\nChoose a dedicated definer account with minimal privileges, review who has CREATE ROUTINE and ALTER ROUTINE, and keep definitions in version control. If the definer user is dropped, DEFINER routines fail."],
  ['t', "How should stored procedures be versioned and deployed?", "Treat them as code: store CREATE statements in the repository as migrations (Flyway repeatable migrations, Liquibase runOnChange changesets) so they are reviewed, tested and applied consistently to every environment. Use DROP PROCEDURE IF EXISTS + CREATE, or CREATE OR REPLACE where supported (MySQL 8 does not support OR REPLACE for procedures).\nWrite tests that call them with known data (e.g. in CI with Testcontainers)."],
  ['t', "What is the event scheduler and how would you use it?", "The event scheduler (event_scheduler = ON) runs stored SQL on a schedule: CREATE EVENT refresh_daily ON SCHEDULE EVERY 1 DAY STARTS '2025-01-01 02:00:00' DO CALL refresh_daily_sales();.\nUses: refreshing summary tables, purging old data in batches, rotating partitions. Considerations: it runs on every server where enabled (disable on replicas or use DISABLE ON SLAVE semantics), errors are logged but easily missed, so add monitoring tables. External schedulers are often easier to observe."],
  ['t', "Why can stored functions in WHERE clauses hurt performance?", "WHERE my_func(col) = ? evaluates the function for every candidate row, cannot use an index on col (not sargable), and if the function itself runs queries, it executes them once per row (a hidden N+1 inside the server). Non-deterministic functions may even prevent caching and some optimizations.\nPrefer inline expressions, generated columns with indexes, or joins to lookup tables."],
  ['t', "Compare business logic in stored procedures with logic in the application layer.", "Procedures: fewer network round trips, a single enforcement point for all clients, and fine-grained privileges; but vendor-specific languages, weaker tooling (testing, debugging, refactoring), harder horizontal scaling (database CPU is the scarcest resource) and coupled deployments.\nApplication layer: rich languages and tooling, easier scaling and testing, but must ensure all clients use it and handle round trips and transactions carefully. Common compromise: constraints and simple invariants in the database, workflows in the application."],
  ['c', "Set-based instead of a cursor", "Instead of a cursor loop, apply in **one statement**: increase the salary of every **Sales** employee by **5%** (round to 0 decimals). Then return `name, salary` of Sales ordered by name.", `SELECT name, salary FROM employees WHERE dept = 'Sales' ORDER BY name;`, '', `UPDATE employees SET salary = ROUND(salary * 1.05, 0) WHERE dept = 'Sales';
SELECT name, salary FROM employees WHERE dept = 'Sales' ORDER BY name;`, true],
  ['c', "What the function returns", "A stored function `order_total(id)` would sum an order’s lines. Write the equivalent query returning `id` and `total` for every **shipped** order, ordered by id.", `SELECT id FROM orders WHERE status = 'shipped' ORDER BY id;`, '', `SELECT o.id, (SELECT SUM(qty * unit_price) FROM order_items oi WHERE oi.order_id = o.id) AS total
FROM orders o
WHERE o.status = 'shipped'
ORDER BY o.id;`, true],
  ['c', "Procedure body as a transaction", "Implement the body of `cancel_order(105)`: in one transaction set order 105’s status to **cancelled** and **delete its lines**, commit, then return `(SELECT status FROM orders WHERE id = 105)` as `status` and the line count as `lines`.", `SELECT status FROM orders WHERE id = 105;`, '', `START TRANSACTION;
UPDATE orders SET status = 'cancelled' WHERE id = 105;
DELETE FROM order_items WHERE order_id = 105;
COMMIT;
SELECT (SELECT status FROM orders WHERE id = 105) AS status,
       (SELECT COUNT(*) FROM order_items WHERE order_id = 105) AS lines;`],
],

'triggers': [
  ['m', "A trigger is…", ["A scheduled job", "Code that runs automatically before or after INSERT, UPDATE or DELETE on a table", "An index", "A view"], 1, "Row-level in MySQL (FOR EACH ROW)."],
  ['m', "In MySQL, triggers fire…", ["Once per statement", "Once per affected row (FOR EACH ROW)", "Once per transaction", "On SELECT"], 1, "No statement-level triggers in MySQL."],
  ['m', "`NEW` and `OLD` refer to…", ["Tables", "The row values after and before the change", "Transactions", "Sessions"], 1, "INSERT has only NEW; DELETE only OLD."],
  ['m', "Which trigger can modify the row being written (SET NEW.col = …)?", ["AFTER INSERT", "BEFORE INSERT / BEFORE UPDATE", "AFTER DELETE", "Any"], 1, "After the write, NEW is read-only."],
  ['m', "A common legitimate use of triggers is…", ["Business workflows", "Audit logging of changes into a history table", "Sending emails", "Calling web APIs"], 1, "Also maintaining denormalized counters."],
  ['m', "If a trigger fails…", ["The change still commits", "The triggering statement fails and its changes are rolled back (InnoDB)", "Only the trigger is skipped", "The server crashes"], 1, "Trigger and statement are atomic together."],
  ['m', "Do cascaded foreign key actions fire triggers in MySQL?", ["Yes", "No: rows deleted/updated by ON DELETE/UPDATE CASCADE do not fire triggers", "Only AFTER", "Only BEFORE"], 1, "A known gap for audit triggers."],
  ['m', "How many triggers per table, event and timing can MySQL 8 have?", ["One", "Several, ordered with FOLLOWS / PRECEDES", "Two", "Unlimited without order"], 1, "Since 5.7.2."],
  ['m', "Hidden cost of triggers:", ["None", "Extra work and locks inside every write, invisible to application developers, harder debugging", "They slow SELECTs", "They disable indexes"], 1, "Document them."],
  ['m', "Can a trigger call COMMIT?", ["Yes", "No: triggers run inside the triggering statement’s transaction", "Only AFTER triggers", "Only in procedures"], 1, "No transaction control in triggers."],
  ['m', "How can a BEFORE trigger reject invalid data?", ["RETURN FALSE", "SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '…'", "DELETE NEW", "ROLLBACK"], 1, "Cross-row validation a CHECK cannot express."],
  ['m', "Bulk loads with triggers…", ["Are unaffected", "Fire the trigger once per row, slowing large imports", "Disable triggers automatically", "Fail"], 1, "Plan for it in ETL."],
  ['m', "Which is better done in a trigger than in application code?", ["Calling a payment API", "Guaranteeing an audit row for every change regardless of which client made it", "Rendering HTML", "Retry logic"], 1, "Database-level guarantee."],
  ['m', "Triggers and statement-based replication…", ["Never interact", "Triggers run on replicas when replaying statements; with row-based replication the resulting row changes are replicated instead", "Are disabled", "Break replication always"], 1, "Row-based is the modern default."],
  ['m', "How do you list triggers?", ["SHOW TRIGGERS or information_schema.TRIGGERS", "SHOW EVENTS", "DESCRIBE TRIGGER", "EXPLAIN"], 0, "SHOW CREATE TRIGGER for one."],
  ['m', "An AFTER UPDATE trigger that updates the same table…", ["Is fine", "Is not allowed in MySQL (cannot modify the table that fired it)", "Loops forever", "Is faster"], 1, "Error: Can’t update table in stored function/trigger."],
  ['m', "Updating a counter on posts from an AFTER INSERT ON comments trigger…", ["Has no locking impact", "Locks the post row inside every comment insert: a contention point for popular posts", "Is impossible", "Runs async"], 1, "Consider async aggregation."],
  ['m', "Generated columns vs triggers for derived values in the same row?", ["Triggers are better", "Generated columns are declarative and cannot drift; prefer them when the expression is deterministic", "Same", "Generated columns are slower"], 1, "Use triggers for cross-table logic."],
  ['m', "Trigger timing for maintaining an audit of the final values?", ["BEFORE", "AFTER (the change has succeeded and NEW is final)", "INSTEAD OF", "Any"], 1, "MySQL has no INSTEAD OF triggers."],
  ['m', "Which event has no OLD row?", ["UPDATE", "INSERT", "DELETE", "All have OLD"], 1, "Nothing existed before."],
  ['o', `CREATE TABLE price_audit (product_id INT, old_price DECIMAL(10,2), new_price DECIMAL(10,2));
CREATE TRIGGER trg_price AFTER UPDATE ON products FOR EACH ROW
  INSERT INTO price_audit VALUES (OLD.id, OLD.price, NEW.price);
UPDATE products SET price = price + 1 WHERE category = 'electronics';
SELECT COUNT(*) FROM price_audit;`, ["1", "3", "7", "0"], 1, "One audit row per updated row (FOR EACH ROW)."],
  ['o', `CREATE TABLE price_audit (product_id INT, old_price DECIMAL(10,2), new_price DECIMAL(10,2));
CREATE TRIGGER trg_price AFTER UPDATE ON products FOR EACH ROW
  INSERT INTO price_audit VALUES (OLD.id, OLD.price, NEW.price);
UPDATE products SET price = 20 WHERE id = 7;
SELECT old_price, new_price FROM price_audit;`, ["18, 20", "20, 18", "20, 20", "18, 18"], 0, "OLD holds the before image, NEW the after image."],
  ['o', `CREATE TABLE del_log (order_id INT);
CREATE TRIGGER trg_del AFTER DELETE ON order_items FOR EACH ROW
  INSERT INTO del_log VALUES (OLD.order_id);
DELETE FROM order_items WHERE order_id = 106;
SELECT COUNT(*) FROM del_log;`, ["1", "3", "0", "2"], 1, "Order 106 had three lines."],
  ['o', `CREATE TABLE cnt (customer_id INT PRIMARY KEY, n INT);
INSERT INTO cnt SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;
CREATE TRIGGER trg_cnt AFTER INSERT ON orders FOR EACH ROW
  UPDATE cnt SET n = n + 1 WHERE customer_id = NEW.customer_id;
INSERT INTO orders VALUES (109, 2, '2025-09-01 10:00:00', 'pending'), (110, 2, '2025-09-02 10:00:00', 'pending');
SELECT n FROM cnt WHERE customer_id = 2;`, ["2", "3", "4", "1"], 2, "A multi-row insert fires the trigger once per row."],
  ['o', `CREATE TABLE price_audit (product_id INT);
CREATE TRIGGER trg_price AFTER UPDATE ON products FOR EACH ROW
  INSERT INTO price_audit VALUES (NEW.id);
UPDATE products SET price = price WHERE id = 1;
SELECT COUNT(*) FROM price_audit;`, ["0", "1", "7", "Error"], 1, "The trigger fires for every matched row, even if nothing really changed (MySQL also fires it)."],
  ['o', `CREATE TABLE price_audit (product_id INT);
CREATE TRIGGER trg_price AFTER UPDATE ON products FOR EACH ROW
  INSERT INTO price_audit VALUES (NEW.id);
START TRANSACTION;
UPDATE products SET price = price + 1;
ROLLBACK;
SELECT COUNT(*) FROM price_audit;`, ["0", "7", "1", "14"], 0, "The trigger’s inserts belong to the same transaction and roll back with it."],
  ['o', `CREATE TABLE ins_log (id INT);
CREATE TRIGGER trg_ins AFTER INSERT ON customers FOR EACH ROW
  INSERT INTO ins_log VALUES (NEW.id);
INSERT INTO customers (id, name, email, city, joined_at)
SELECT 100 + id, CONCAT(name, ' II'), NULL, city, '2025-09-01' FROM customers WHERE city = 'London';
SELECT COUNT(*) FROM ins_log;`, ["1", "2", "6", "0"], 1, "INSERT … SELECT inserted two rows, so the trigger fired twice."],
  ['o', `CREATE TABLE hist (id INT, status VARCHAR(10), changed_to VARCHAR(10));
CREATE TRIGGER trg_status AFTER UPDATE ON orders FOR EACH ROW
  INSERT INTO hist VALUES (OLD.id, OLD.status, NEW.status);
UPDATE orders SET status = 'shipped' WHERE status = 'paid';
SELECT GROUP_CONCAT(id ORDER BY id SEPARATOR ',') FROM hist;`, ["102,106,108", "101,103,107", "102", "(no rows)"], 0, "A status history table filled automatically."],
  ['o', `CREATE TABLE hist (id INT);
CREATE TRIGGER trg_status AFTER UPDATE ON orders FOR EACH ROW
  INSERT INTO hist VALUES (OLD.id);
UPDATE orders SET status = 'paid' WHERE id = 999;
SELECT COUNT(*) FROM hist;`, ["0", "1", "8", "Error"], 0, "No matched rows, no trigger executions."],
  ['o', `CREATE TABLE stock (sku VARCHAR(5) PRIMARY KEY, qty INT);
INSERT INTO stock VALUES ('P7', 100);
CREATE TRIGGER trg_line AFTER INSERT ON order_items FOR EACH ROW
  UPDATE stock SET qty = qty - NEW.qty WHERE sku = CONCAT('P', NEW.product_id);
INSERT INTO order_items VALUES (101, 7, 5, 18.00);
SELECT qty FROM stock;`, ["100", "95", "5", "105"], 1, "Maintaining stock on each order line insert."],
  ['o', `CREATE TABLE a (v INT);
CREATE TRIGGER t1 AFTER INSERT ON employees FOR EACH ROW INSERT INTO a VALUES (1);
CREATE TRIGGER t2 AFTER INSERT ON employees FOR EACH ROW INSERT INTO a VALUES (2);
INSERT INTO employees VALUES (10, 'Zoe', 'Sales', 90000, 3, '2025-09-01');
SELECT COUNT(*) FROM a;`, ["1", "2", "0", "Error"], 1, "Several triggers on the same event all fire (MySQL orders them with FOLLOWS/PRECEDES)."],
  ['o', `CREATE TABLE deleted_customers (id INT, name VARCHAR(50));
CREATE TRIGGER trg_cdel BEFORE DELETE ON customers FOR EACH ROW
  INSERT INTO deleted_customers VALUES (OLD.id, OLD.name);
DELETE FROM customers WHERE id = 6;
SELECT name FROM deleted_customers;`, ["Margaret Hamilton", "(no rows)", "NULL", "Error"], 0, "A soft archive of deleted rows."],
  ['t', "Write a MySQL audit trigger for price changes and explain each part.", "CREATE TABLE price_audit (id BIGINT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, old_price DECIMAL(10,2), new_price DECIMAL(10,2), changed_by VARCHAR(100), changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP);\nCREATE TRIGGER trg_products_price AFTER UPDATE ON products FOR EACH ROW BEGIN IF NOT (OLD.price <=> NEW.price) THEN INSERT INTO price_audit (product_id, old_price, new_price, changed_by) VALUES (OLD.id, OLD.price, NEW.price, CURRENT_USER()); END IF; END\nAFTER UPDATE fires per row once the change succeeded; OLD/NEW give before/after values; the null-safe comparison skips no-op updates; the audit insert is in the same transaction, so it rolls back with the change (written with DELIMITER in the mysql client)."],
  ['t', "What are the hidden costs and risks of triggers?", "They add work and locks to every write on the table, invisible in application code, so latency surprises appear; bulk operations run them per row; they can create lock contention (counter updates on hot rows) and deadlocks; errors inside them make unrelated writes fail.\nThey are easy to forget during data fixes, migrations and debugging; cascaded FK changes do not fire them in MySQL, so audits can miss rows; and chains of triggers become hard to reason about. Keep them small, documented and tested."],
  ['t', "BEFORE vs AFTER triggers: when do you use each?", "BEFORE triggers run before the row is written: use them to validate or normalize data (trim, set defaults, compute columns, SIGNAL to reject). They can modify NEW.\nAFTER triggers run after the row change succeeded (constraints passed): use them for side effects that need the final values, such as audit rows or maintaining other tables. They cannot change NEW. In MySQL both run inside the same transaction as the statement."],
  ['t', "How would you implement an audit trail without triggers, and how do the options compare?", "Options: application code writes audit records in the same transaction (explicit, but every write path must remember it); change data capture from the binary log (Debezium, Maxwell) streams all changes to an audit store asynchronously, capturing every client and cascaded change; MySQL Enterprise Audit or general logs for statement-level auditing.\nTriggers guarantee atomic audits for all clients but add write cost and miss cascades; CDC is complete and decoupled but eventually consistent and needs infrastructure."],
  ['t', "Why can triggers make bulk data loads slow, and what can you do?", "A trigger runs once per row; loading 10 million rows runs 10 million extra statements (audit inserts, counter updates) inside the load transaction, also multiplying redo/undo and locks.\nOptions: load into a staging table without triggers and apply set-based transformations; temporarily drop/disable triggers during controlled maintenance (MySQL has no DISABLE TRIGGER; drop and recreate, or use a session variable checked in the trigger body); and perform the side effects in one set-based statement afterwards."],
  ['t', "Why do cascading foreign key actions not fire triggers in MySQL, and what does that imply?", "InnoDB performs cascaded deletes/updates inside the storage engine, below the SQL layer where triggers are executed, so triggers on child tables do not see them.\nImplications: audit or counter triggers on child tables silently miss rows removed by ON DELETE CASCADE. Either perform child deletes explicitly (so triggers fire), audit at the parent level, or use binlog-based CDC which sees all row changes."],
  ['t', "How can a trigger enforce a rule that CHECK constraints cannot?", "CHECK only sees the current row. A BEFORE INSERT/UPDATE trigger can query other rows or tables, for example ‘a customer may have at most 3 pending orders’: SELECT COUNT(*) INTO v FROM orders WHERE customer_id = NEW.customer_id AND status = 'pending'; IF v >= 3 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Too many pending orders'; END IF;\nUnder concurrency two inserts can both pass the check; for strict guarantees lock the customer row first (or design a unique key-based rule)."],
  ['t', "What restrictions apply to MySQL trigger bodies?", "No transaction control (COMMIT, ROLLBACK, START TRANSACTION), no statements that return result sets to the client, no modifying the table the trigger is defined on, no dynamic SQL (PREPARE), and no CALL of procedures that violate these. NEW is writable only in BEFORE triggers.\nTriggers execute with the definer’s privileges (DEFINER), so the definer needs rights on all tables touched."],
  ['t', "Triggers vs generated columns vs application logic for derived data: how do you choose?", "Same-row deterministic expressions (full name, total = price × qty, JSON extract): generated columns, which cannot drift and can be indexed. Cross-table values that must be exact at every commit for all clients (audit rows, simple counters): triggers or explicit code in the same transaction. Complex workflows or external side effects (emails, payments): application code or asynchronous processing from events/CDC.\nPrefer the most declarative option that meets the consistency need."],
  ['t', "How do triggers interact with replication?", "With statement-based replication, the replica re-executes the original statement and its triggers fire there too, so trigger logic must be deterministic and present on the replica. With row-based replication (default), the replica applies the row changes produced on the source, including those made by triggers, and triggers on the replica do not fire for replicated events.\nRow-based replication avoids double application and non-determinism."],
  ['c', "Audit trigger", "Create table `status_log(order_id INT, old_status VARCHAR(10), new_status VARCHAR(10))` and an **AFTER UPDATE** trigger on `orders` that logs status changes. Then set every **pending** order to **paid** and return the log rows ordered by order_id.", `CREATE TABLE status_log (order_id INT, old_status VARCHAR(10), new_status VARCHAR(10));
UPDATE orders SET status = 'paid' WHERE status = 'pending';
SELECT * FROM status_log ORDER BY order_id;`, '', `CREATE TABLE status_log (order_id INT, old_status VARCHAR(10), new_status VARCHAR(10));
CREATE TRIGGER trg_order_status AFTER UPDATE ON orders FOR EACH ROW
  INSERT INTO status_log VALUES (OLD.id, OLD.status, NEW.status);
UPDATE orders SET status = 'paid' WHERE status = 'pending';
SELECT * FROM status_log ORDER BY order_id;`, true],
  ['c', "Maintain a counter", "The extra table `line_counts(order_id, n)` holds lines per order. Create an **AFTER INSERT** trigger on `order_items` that increments it, insert lines `(103, 7, 1, 18)` and `(103, 3, 2, 39.9)`, then return `n` for order 103.", `INSERT INTO order_items VALUES (103, 7, 1, 18), (103, 3, 2, 39.9);
SELECT n FROM line_counts WHERE order_id = 103;`, `CREATE TABLE line_counts (order_id INT PRIMARY KEY, n INT);
INSERT INTO line_counts SELECT order_id, COUNT(*) FROM order_items GROUP BY order_id;`, `CREATE TRIGGER trg_lines AFTER INSERT ON order_items FOR EACH ROW
  UPDATE line_counts SET n = n + 1 WHERE order_id = NEW.order_id;
INSERT INTO order_items VALUES (103, 7, 1, 18), (103, 3, 2, 39.9);
SELECT n FROM line_counts WHERE order_id = 103;`],
  ['c', "Archive on delete", "Create `deleted_products(id, name)` and a **BEFORE DELETE** trigger on `products` that copies the row. Then delete the plant pot (id 7) **after removing its order lines**, and return the archived `name`.", `DELETE FROM order_items WHERE product_id = 7;
DELETE FROM products WHERE id = 7;
SELECT 'nothing archived' AS name;`, '', `CREATE TABLE deleted_products (id INT, name VARCHAR(50));
CREATE TRIGGER trg_pdel BEFORE DELETE ON products FOR EACH ROW
  INSERT INTO deleted_products VALUES (OLD.id, OLD.name);
DELETE FROM order_items WHERE product_id = 7;
DELETE FROM products WHERE id = 7;
SELECT name FROM deleted_products;`],
],

'json-in-mysql': [
  ['m', "What does MySQL’s native JSON type give you over storing JSON in TEXT?", ["Nothing", "Validation on write, an optimized binary format for fast path access, and JSON functions", "Smaller size always", "Automatic indexes"], 1, "Invalid JSON is rejected."],
  ['m', "`doc->'$.name'` returns…", ["The unquoted string", "A JSON value (strings keep their quotes), same as JSON_EXTRACT", "An error", "The key name"], 1, "Use ->> to unquote."],
  ['m', "`doc->>'$.name'` is equivalent to…", ["JSON_EXTRACT(doc, '$.name')", "JSON_UNQUOTE(JSON_EXTRACT(doc, '$.name'))", "JSON_KEYS(doc)", "doc.name"], 1, "Returns plain text."],
  ['m', "Which path selects the second element of the array `tags`?", ["$.tags[2]", "$.tags[1]", "$.tags.2", "tags[1]"], 1, "Arrays are 0-based."],
  ['m', "How do you index a JSON attribute in MySQL 8?", ["CREATE INDEX on the JSON column", "A generated column extracting it with an index, or a functional index on CAST(doc->>'$.x' AS …)", "Not possible", "FULLTEXT only"], 1, "JSON columns cannot be indexed directly."],
  ['m', "A **multi-valued index** (MySQL 8.0.17+) indexes…", ["Multiple columns", "Each element of a JSON array, for MEMBER OF / JSON_CONTAINS / JSON_OVERLAPS queries", "Two tables", "NULLs"], 1, "INDEX ((CAST(doc->'$.tags' AS CHAR(20) ARRAY)))."],
  ['m', "JSON_TABLE is used to…", ["Create JSON", "Turn a JSON document/array into relational rows and columns inside a query", "Index JSON", "Validate JSON"], 1, "Great for arrays of objects."],
  ['m', "Which function builds a JSON object?", ["JSON_MAKE", "JSON_OBJECT('k', v, …)", "TO_JSON", "OBJECT()"], 1, "JSON_ARRAY builds arrays."],
  ['m', "JSON_ARRAYAGG(col) does…", ["Splits arrays", "Aggregates values of a group into a JSON array", "Counts arrays", "Sorts arrays"], 1, "JSON_OBJECTAGG(k, v) builds objects."],
  ['m', "JSON_SET vs JSON_INSERT vs JSON_REPLACE?", ["Same", "SET inserts or replaces; INSERT only adds missing paths; REPLACE only changes existing paths", "INSERT replaces", "REPLACE adds"], 1, "JSON_REMOVE deletes paths."],
  ['m', "When is a JSON column a good choice?", ["For all data", "For sparse, variable or schemaless attributes (product specs, event payloads) not central to joins or constraints", "For foreign keys", "For money"], 1, "Core relational data stays in columns."],
  ['m', "Downsides of JSON columns?", ["None", "No foreign keys or column-level types/constraints inside, harder indexing, larger rows, easy to create inconsistent shapes", "Slower writes only", "Cannot be NULL"], 1, "Validate with CHECK (JSON_SCHEMA_VALID …) in 8.0.17+."],
  ['m', "Partial in-place updates of JSON (JSON_SET on a big document) in MySQL 8…", ["Always rewrite the whole value", "Can update in place and binlog only the diff (binlog_row_value_options = PARTIAL_JSON)", "Are not possible", "Require triggers"], 1, "Reduces write amplification."],
  ['m', "`JSON_CONTAINS(doc->'$.tags', '\"red\"')` checks…", ["Key existence", "Whether the array contains the JSON string red", "Length", "Type"], 1, "Note the JSON literal quoting."],
  ['m', "`'red' MEMBER OF (doc->'$.tags')` …", ["Is invalid", "Tests membership in a JSON array and can use a multi-valued index", "Counts members", "Sorts"], 1, "MySQL 8.0.17+."],
  ['m', "Comparing a JSON-extracted value with a number…", ["Always errors", "Works for JSON numbers; ->> returns text, so cast (CAST(doc->>'$.qty' AS UNSIGNED)) when needed", "Requires JSON_TABLE", "Is always string comparison"], 1, "Mind types."],
  ['m', "JSON_VALID(x) returns…", ["The parsed value", "1 if x is valid JSON, else 0", "The type", "An error for invalid JSON"], 1, "Useful when migrating TEXT to JSON."],
  ['m', "JSON_KEYS(doc) returns…", ["Values", "A JSON array of the top-level keys of an object", "The number of keys", "Paths"], 1, "Introspection."],
  ['m', "Maximum size of a JSON document in MySQL is limited by…", ["64 KB", "max_allowed_packet", "1 MB", "16 KB"], 1, "Large documents hurt performance anyway."],
  ['m', "Normalizing vs JSON for order lines:", ["Use JSON always", "Normalize lines (queried, aggregated, constrained); JSON fits a flexible attribute bag or a snapshot", "Use both always", "Use TEXT"], 1, "Model by access pattern."],
  ['o', `SELECT JSON_UNQUOTE(JSON_EXTRACT('{"name": "Ada", "age": 36}', '$.name'));`, ["Ada", "\"Ada\"", "NULL", "name"], 0, "JSON_UNQUOTE(JSON_EXTRACT(…)) is what col->>'$.name' means for a column. (-> and ->> only accept a column on the left, not a literal.)"],
  ['o', `SELECT JSON_EXTRACT('{"name": "Ada", "age": 36}', '$.name');`, ["Ada", "\"Ada\"", "NULL", "name"], 1, "JSON_EXTRACT (and col->'$.name') returns a JSON value: strings keep their quotes."],
  ['o', `SELECT JSON_UNQUOTE(JSON_EXTRACT('{"tags": ["red", "blue", "green"]}', '$.tags[1]'));`, ["red", "blue", "green", "NULL"], 1, "0-based array index."],
  ['o', `SELECT JSON_EXTRACT('{"a": {"b": {"c": 7}}}', '$.a.b.c') + 1;`, ["8", "7", "71", "NULL"], 0, "Nested paths; the extracted JSON number 7 is used in arithmetic."],
  ['o', `SELECT JSON_EXTRACT('{"name": "Ada"}', '$.email') IS NULL;`, ["0", "1", "NULL", "Error"], 1, "A missing path yields NULL."],
  ['o', `CREATE TABLE specs (product_id INT PRIMARY KEY, attrs JSON);
INSERT INTO specs VALUES (4, '{"size": 27, "panel": "IPS"}'), (5, '{"switches": "brown", "layout": "ISO"}'),
  (3, '{"watts": 8}');
SELECT product_id FROM specs WHERE attrs->>'$.panel' = 'IPS';`, ["4", "5", "3", "(no rows)"], 0, "Filtering on a JSON attribute (index it with a generated column in production)."],
  ['o', `CREATE TABLE specs (product_id INT PRIMARY KEY, attrs JSON);
INSERT INTO specs VALUES (4, '{"size": 27}'), (5, '{"size": 100}'), (3, '{"size": 9}');
SELECT product_id FROM specs WHERE CAST(attrs->>'$.size' AS SIGNED) > 20 ORDER BY product_id;`, ["4 | 5", "3 | 4 | 5", "4", "5"], 0, "Cast before numeric comparisons: as text, '9' > '20' would be true."],
  ['o', `SELECT JSON_LENGTH('["a", "b", "c", "d"]');`, ["4", "3", "1", "NULL"], 0, "Number of array elements."],
  ['o', `SELECT JSON_EXTRACT(JSON_SET('{"qty": 1}', '$.qty', 5), '$.qty');`, ["5", "1", "6", "NULL"], 0, "JSON_SET replaces an existing path."],
  ['o', `SELECT JSON_EXTRACT(JSON_INSERT('{"qty": 1}', '$.qty', 5), '$.qty');`, ["5", "1", "6", "NULL"], 1, "JSON_INSERT never overwrites existing paths."],
  ['o', `SELECT JSON_LENGTH(JSON_ARRAYAGG(name)) FROM employees WHERE dept = 'Engineering';`, ["5", "3", "9", "1"], 0, "JSON_ARRAYAGG collects the group into one array."],
  ['o', `SELECT JSON_UNQUOTE(JSON_EXTRACT(JSON_OBJECT('id', id, 'status', status), '$.status')) FROM orders WHERE id = 104;`, ["cancelled", "104", "\"cancelled\"", "NULL"], 0, "Build a JSON object, then read a key back."],
  ['t', "When would you use a JSON column in MySQL, and when would you normalize instead?", "Use JSON for data whose shape varies or is sparse and that is mostly read and written as a whole: product specifications per category, user preferences, raw API payloads, event properties. It avoids hundreds of nullable columns or EAV tables.\nNormalize when you filter, join, aggregate or constrain the data regularly, need foreign keys or precise types, or update parts concurrently: order lines, prices, statuses. A common hybrid keeps core attributes as columns and extras in JSON, with generated columns for the few JSON fields you query."],
  ['t', "Explain ->, ->> and JSON_EXTRACT and the quoting difference.", "JSON_EXTRACT(doc, path) returns a JSON value; col->'$.path' is shorthand for it. Strings come back as JSON strings with quotes (\"Ada\"), numbers as JSON numbers.\ncol->>'$.path' is JSON_UNQUOTE(JSON_EXTRACT(…)) and returns plain text (Ada). Use ->> for comparisons with SQL strings and display, and cast to numbers or dates when comparing numerically, because ->> returns text."],
  ['t', "How do you index JSON attributes in MySQL 8?", "Option 1: a generated column: ALTER TABLE products ADD COLUMN color VARCHAR(20) AS (attrs->>'$.color') VIRTUAL, ADD INDEX ix_color (color). Queries on attrs->>'$.color' or color can use it. Option 2: a functional index: INDEX ((CAST(attrs->>'$.size' AS UNSIGNED))). Option 3: multi-valued indexes for arrays: INDEX ((CAST(attrs->'$.tags' AS CHAR(20) ARRAY))), used by MEMBER OF, JSON_CONTAINS and JSON_OVERLAPS.\nThe expression in queries must match the indexed expression (including casts and collation)."],
  ['t', "What is JSON_TABLE and give an example of its use.", "JSON_TABLE(expr, path COLUMNS (…)) turns a JSON array (or nested structure) into a derived table with typed columns, usable in FROM and joinable with other tables.\nExample: SELECT o.id, jt.sku, jt.qty FROM orders_json o, JSON_TABLE(o.doc, '$.lines[*]' COLUMNS (sku VARCHAR(20) PATH '$.sku', qty INT PATH '$.qty')) AS jt; This lets you aggregate line data stored in JSON, migrate it into normalized tables, or join it to products."],
  ['t', "How do you keep JSON data consistent and validated in MySQL?", "The JSON type rejects malformed documents. For structure, add CHECK (JSON_SCHEMA_VALID('{…schema…}', attrs)) (8.0.17+) to enforce required keys and types. Generated columns with NOT NULL or CHECK can enforce key presence and ranges.\nValidate in the application as well, version the document shape (a schema_version key), and migrate old documents when the shape changes. JSON cannot have foreign keys, so referenced ids inside it need application checks."],
  ['t', "What are the performance characteristics of JSON columns?", "MySQL stores JSON in a binary format with an offset table, so reading a path does not require parsing the whole text, and partial updates with JSON_SET/JSON_REPLACE can be in place and binlogged as diffs.\nLarge documents still make rows wide (off-page storage, more I/O), every filter on an unindexed path scans and evaluates JSON, and sorting/grouping on extracted values needs temporary tables. Index frequently queried paths and keep documents reasonably small."],
  ['t', "Compare JSON_SET, JSON_INSERT, JSON_REPLACE and JSON_REMOVE.", "JSON_SET(doc, path, val) inserts the path if missing or replaces it if present. JSON_INSERT only adds missing paths and leaves existing values unchanged. JSON_REPLACE only changes existing paths and ignores missing ones. JSON_REMOVE(doc, path) deletes elements.\nAll return a new document; use them in UPDATE … SET doc = JSON_SET(doc, '$.qty', 5) for partial updates (eligible for in-place updates)."],
  ['t', "How would you produce a JSON API response directly from SQL, and is it a good idea?", "Use JSON_OBJECT and JSON_ARRAYAGG: SELECT JSON_OBJECT('id', c.id, 'name', c.name, 'orders', (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', o.id, 'status', o.status)) FROM orders o WHERE o.customer_id = c.id)) FROM customers c WHERE c.id = ?;\nIt saves round trips and serialization code and can be fast, but couples API shape to SQL, is harder to test and evolve, and moves CPU to the database. Useful for reporting endpoints or exports; most APIs still build JSON in the application."],
  ['t', "What is the entity–attribute–value (EAV) pattern and how does JSON compare to it?", "EAV stores attributes as rows: (entity_id, attribute, value). It supports arbitrary attributes but makes queries verbose (one join or pivot per attribute), loses types (values as strings) and is slow at scale.\nA JSON column stores the attribute bag on the entity row, with typed JSON values, simple path queries and optional indexes via generated columns. For most flexible-attribute needs in MySQL 8, JSON is simpler and faster than EAV."],
  ['t', "How would you migrate a TEXT column containing JSON strings to the JSON type safely?", "1. Find invalid documents: SELECT id FROM t WHERE JSON_VALID(payload) = 0 and fix or null them. 2. Add a new JSON column, backfill in batches (UPDATE … SET payload_json = payload WHERE id BETWEEN …). 3. Switch the application to write both, then read the new column. 4. Drop the old column.\nA direct ALTER TABLE … MODIFY payload JSON rebuilds the table and fails on any invalid row, so validate first and use an online schema change tool for big tables."],
  ['c', "Query JSON attributes", "The extra table `specs(product_id, attrs JSON)` holds attributes. Return `product_id` and the `color` attribute (as plain text) for products whose `color` is **black**, ordered by product_id.", `SELECT product_id, attrs FROM specs ORDER BY product_id;`, `CREATE TABLE specs (product_id INT PRIMARY KEY, attrs JSON);
INSERT INTO specs VALUES (1, '{"color": "black", "width": 140}'), (2, '{"color": "grey"}'),
  (4, '{"color": "black", "size": 27}'), (5, '{"layout": "ISO"}');`, `SELECT product_id, attrs->>'$.color' AS color
FROM specs
WHERE attrs->>'$.color' = 'black'
ORDER BY product_id;`, true],
  ['c', "Numeric JSON filter", "From the same kind of table, return the `product_id`s whose numeric `width` is **at least 100**, ordered.", `SELECT product_id FROM specs WHERE attrs->>'$.width' >= '100' ORDER BY product_id;`, `CREATE TABLE specs (product_id INT PRIMARY KEY, attrs JSON);
INSERT INTO specs VALUES (1, '{"width": 140}'), (2, '{"width": 95}'), (3, '{"width": 1000}'), (4, '{"depth": 50}');`, `SELECT product_id FROM specs
WHERE CAST(attrs->>'$.width' AS SIGNED) >= 100
ORDER BY product_id;`, true],
  ['c', "Update inside a document", "In the extra table, set the `stock` key of product 2’s attrs to **0** with JSON_SET, then return `product_id` and `attrs->>'$.stock'` as `stock` for all rows, ordered.", `SELECT product_id, attrs->>'$.stock' AS stock FROM specs ORDER BY product_id;`, `CREATE TABLE specs (product_id INT PRIMARY KEY, attrs JSON);
INSERT INTO specs VALUES (1, '{"stock": 5}'), (2, '{"stock": 3, "color": "red"}');`, `UPDATE specs SET attrs = JSON_SET(attrs, '$.stock', 0) WHERE product_id = 2;
SELECT product_id, attrs->>'$.stock' AS stock FROM specs ORDER BY product_id;`, true],
],

'users-privileges': [
  ['m', "A MySQL account is identified by…", ["User name only", "User name and host: 'app'@'10.0.%'", "Email", "Database name"], 1, "Same name from different hosts = different accounts."],
  ['m', "`CREATE USER 'app'@'%' IDENTIFIED BY '…'` creates…", ["A database", "An account that can connect from any host, with no privileges yet", "A superuser", "A role"], 1, "Grant explicitly."],
  ['m', "The principle of least privilege means…", ["Give ALL to be safe", "Grant only the privileges an account needs for its job", "One account for everything", "No passwords"], 1, "Limits blast radius."],
  ['m', "Which grant suits a typical web application account?", ["GRANT ALL ON *.*", "GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO 'app'@'10.0.%'", "GRANT SUPER", "GRANT FILE"], 1, "No DDL, no admin privileges."],
  ['m', "Where should schema migrations (DDL) run from?", ["The app’s runtime account", "A separate migration account with DDL privileges used only during deploys", "root always", "Any user"], 1, "Runtime accounts should not ALTER tables."],
  ['m', "Roles in MySQL 8 are…", ["Hosts", "Named collections of privileges granted to users (CREATE ROLE, GRANT role TO user)", "Databases", "Passwords"], 1, "Activate with SET DEFAULT ROLE."],
  ['m', "Why must default roles be set?", ["They are automatic", "Granted roles are inactive in a session until activated (SET ROLE / SET DEFAULT ROLE … TO user)", "To create them", "For replication"], 1, "Or activate_all_roles_on_login = ON."],
  ['m', "`REVOKE INSERT ON shop.* FROM 'app'@'%'` …", ["Deletes the user", "Removes the INSERT privilege at that level", "Revokes everything", "Locks the account"], 1, "Revoke at the same level it was granted."],
  ['m', "Privilege levels in MySQL:", ["Only global", "Global (*.*), database (db.*), table (db.t), column, and routine", "Only table", "Row level"], 1, "MySQL has no native row-level privileges."],
  ['m', "`GRANT SELECT (id, name) ON shop.customers TO 'analyst'@'%'` …", ["Is invalid", "Grants column-level SELECT on just those columns", "Grants the whole table", "Grants a view"], 1, "Column privileges exist."],
  ['m', "WITH GRANT OPTION allows the grantee to…", ["Log in", "Pass its privileges on to other accounts", "Create databases", "Bypass passwords"], 1, "Rarely needed for application accounts."],
  ['m', "SHOW GRANTS FOR 'app'@'%' displays…", ["Tables", "The privileges and roles granted to that account", "Passwords", "Sessions"], 1, "Add USING role to see role privileges."],
  ['m', "Which authentication plugin is the default in MySQL 8?", ["mysql_native_password", "caching_sha2_password", "PAM", "LDAP"], 1, "Old drivers may need upgrades."],
  ['m', "Why avoid connecting applications as root?", ["Slower", "A bug or SQL injection gets full control: DROP, FILE, user management", "It is fine", "root cannot connect remotely"], 1, "Least privilege."],
  ['m', "The FILE privilege is dangerous because…", ["It is slow", "It allows reading/writing server files via LOAD DATA INFILE / SELECT … INTO OUTFILE", "It deletes users", "It disables logging"], 1, "Keep it away from app accounts."],
  ['m', "How do you require TLS for an account?", ["SET TLS = 1", "CREATE/ALTER USER … REQUIRE SSL (or X509)", "GRANT TLS", "Not possible"], 1, "Encrypt client connections."],
  ['m', "Account locking and password expiry are set with…", ["GRANT", "ALTER USER … ACCOUNT LOCK / PASSWORD EXPIRE INTERVAL 90 DAY", "SET PASSWORD only", "REVOKE"], 1, "Also FAILED_LOGIN_ATTEMPTS."],
  ['m', "Granting EXECUTE on a DEFINER procedure lets a user…", ["Read every table", "Run the procedure’s controlled operations without direct table privileges", "Alter the procedure", "Nothing"], 1, "Encapsulation pattern."],
  ['m', "Which is a DCL statement?", ["SELECT", "GRANT", "CREATE TABLE", "COMMIT"], 1, "Data Control Language."],
  ['m', "Are privilege changes with GRANT/REVOKE effective immediately in MySQL 8?", ["Only after restart", "Yes for new statements (FLUSH PRIVILEGES is only needed after editing grant tables directly)", "Only after FLUSH", "Only for new users"], 1, "Existing sessions keep some cached privileges (e.g. global)."],
  ['o', `CREATE TABLE grants (grantee VARCHAR(20), priv VARCHAR(10), obj VARCHAR(20));
INSERT INTO grants VALUES ('app', 'SELECT', 'shop.*'), ('app', 'INSERT', 'shop.*'), ('app', 'UPDATE', 'shop.*'),
  ('report', 'SELECT', 'shop.*');
SELECT COUNT(*) FROM grants WHERE grantee = 'app';`, ["3", "4", "1", "0"], 0, "A model of the grant tables: the app account has three privileges."],
  ['o', `CREATE TABLE grants (grantee VARCHAR(20), priv VARCHAR(10), obj VARCHAR(20));
INSERT INTO grants VALUES ('app', 'SELECT', 'shop.*'), ('app', 'INSERT', 'shop.*'), ('app', 'DELETE', 'shop.*');
DELETE FROM grants WHERE grantee = 'app' AND priv = 'DELETE';
SELECT GROUP_CONCAT(priv ORDER BY priv SEPARATOR ',') FROM grants WHERE grantee = 'app';`, ["INSERT,SELECT", "DELETE,INSERT,SELECT", "SELECT", "INSERT"], 0, "What REVOKE DELETE would leave."],
  ['o', `CREATE TABLE role_grants (role VARCHAR(20), priv VARCHAR(10));
CREATE TABLE user_roles (usr VARCHAR(20), role VARCHAR(20));
INSERT INTO role_grants VALUES ('reader', 'SELECT'), ('writer', 'INSERT'), ('writer', 'UPDATE');
INSERT INTO user_roles VALUES ('ann', 'reader'), ('ann', 'writer'), ('bob', 'reader');
SELECT COUNT(DISTINCT rg.priv) FROM user_roles ur JOIN role_grants rg ON rg.role = ur.role WHERE ur.usr = 'ann';`, ["3", "2", "1", "4"], 0, "Effective privileges = union of the user’s roles."],
  ['o', `CREATE TABLE role_edges (child VARCHAR(20), parent VARCHAR(20));
CREATE TABLE role_grants (role VARCHAR(20), priv VARCHAR(10));
INSERT INTO role_edges VALUES ('senior', 'writer'), ('writer', 'reader');
INSERT INTO role_grants VALUES ('reader', 'SELECT'), ('writer', 'INSERT'), ('senior', 'DELETE');
WITH RECURSIVE r AS (SELECT 'senior' AS role UNION ALL SELECT e.parent FROM role_edges e JOIN r ON e.child = r.role)
SELECT GROUP_CONCAT(priv ORDER BY priv SEPARATOR ',') FROM role_grants WHERE role IN (SELECT role FROM r);`, ["DELETE,INSERT,SELECT", "DELETE", "INSERT,SELECT", "SELECT"], 0, "Roles granted to roles: privileges are inherited transitively."],
  ['o', `CREATE TABLE accts (usr VARCHAR(10), host VARCHAR(20));
INSERT INTO accts VALUES ('app', '%'), ('app', 'localhost'), ('app', '10.0.%');
SELECT COUNT(*) FROM accts WHERE usr = 'app';`, ["1", "3", "2", "0"], 1, "Same user name, three hosts: three distinct accounts with separate passwords and grants."],
  ['o', `CREATE TABLE accts (usr VARCHAR(10), host VARCHAR(20));
INSERT INTO accts VALUES ('app', '%'), ('app', '10.0.%'), ('app', '10.0.0.5');
SELECT host FROM accts WHERE usr = 'app' AND '10.0.0.5' LIKE host
ORDER BY LENGTH(REPLACE(host, '%', '')) DESC LIMIT 1;`, ["10.0.0.5", "10.0.%", "%", "(no rows)"], 0, "MySQL picks the most specific matching host, so the exact IP account wins."],
  ['o', `CREATE TABLE col_grants (grantee VARCHAR(20), tbl VARCHAR(20), col VARCHAR(20));
INSERT INTO col_grants VALUES ('analyst', 'customers', 'id'), ('analyst', 'customers', 'city');
SELECT COUNT(*) FROM col_grants WHERE grantee = 'analyst' AND col = 'email';`, ["0", "1", "2", "NULL"], 0, "No column grant on email: SELECT email would be denied for the analyst."],
  ['o', `CREATE VIEW customer_cities AS SELECT id, city FROM customers;
SELECT COUNT(DISTINCT city) FROM customer_cities;`, ["5", "6", "4", "1"], 0, "Granting SELECT on a view instead of the table exposes only safe columns."],
  ['o', `CREATE TABLE login_attempts (usr VARCHAR(10), ok INT);
INSERT INTO login_attempts VALUES ('app', 0), ('app', 0), ('app', 0), ('ann', 1);
SELECT usr FROM login_attempts GROUP BY usr HAVING SUM(1 - ok) >= 3;`, ["app", "ann", "(no rows)", "app | ann"], 0, "What FAILED_LOGIN_ATTEMPTS 3 would lock."],
  ['o', `CREATE TABLE privs (acct VARCHAR(10), priv VARCHAR(20));
INSERT INTO privs VALUES ('app', 'SELECT'), ('app', 'FILE'), ('app', 'SUPER'), ('etl', 'SELECT');
SELECT COUNT(*) FROM privs WHERE priv IN ('FILE', 'SUPER', 'GRANT OPTION');`, ["2", "1", "3", "0"], 0, "An audit query: the app account holds two dangerous privileges."],
  ['o', `CREATE TABLE user_roles (usr VARCHAR(20), role VARCHAR(20), is_default INT);
INSERT INTO user_roles VALUES ('ann', 'reader', 1), ('ann', 'writer', 0);
SELECT GROUP_CONCAT(role ORDER BY role SEPARATOR ',') FROM user_roles WHERE usr = 'ann' AND is_default = 1;`, ["reader", "reader,writer", "writer", "(no rows)"], 0, "Only default roles are active at login; writer must be activated with SET ROLE."],
  ['o', `CREATE TABLE tenants_rows (tenant VARCHAR(5), data VARCHAR(10));
INSERT INTO tenants_rows VALUES ('t1', 'a'), ('t2', 'b'), ('t1', 'c');
CREATE VIEW t1_rows AS SELECT data FROM tenants_rows WHERE tenant = 't1';
SELECT COUNT(*) FROM t1_rows;`, ["2", "3", "1", "0"], 0, "A filtered view as a simple row-level restriction."],
  ['t', "How would you set up MySQL accounts for a web application following least privilege?", "Create separate accounts per role: app runtime ('shop_app'@'10.0.%') with SELECT, INSERT, UPDATE, DELETE on shop.* (or narrower, table-level); migration account with ALTER, CREATE, DROP, INDEX, REFERENCES used only by the deployment pipeline; read-only reporting account (SELECT, ideally on a replica); admin accounts for DBAs with strong auth and auditing.\nRestrict hosts, require TLS, store passwords in a secret manager and rotate them, never use root from applications, and review grants with SHOW GRANTS regularly."],
  ['t', "Explain MySQL 8 roles and how activation works.", "CREATE ROLE 'app_read', 'app_write'; GRANT SELECT ON shop.* TO 'app_read'; GRANT INSERT, UPDATE, DELETE ON shop.* TO 'app_write'; GRANT 'app_read', 'app_write' TO 'svc'@'%'.\nGranted roles are not active automatically: SET DEFAULT ROLE ALL TO 'svc'@'%' activates them at login (or set activate_all_roles_on_login), and SET ROLE can switch roles within a session. Roles can be granted to roles, and mandatory_roles can apply roles to every account. CURRENT_ROLE() shows active roles."],
  ['t', "How do the user and host parts of a MySQL account interact during login?", "An account is 'user'@'host'. When a client connects, MySQL matches the client host and user name against accounts, sorting candidates from most specific host to least specific (exact IP before patterns like '10.0.%' before '%'). The first match is used, with its own password and privileges.\nPitfall: an anonymous account ''@'localhost' can match before 'app'@'%', so the app logs in as anonymous with different rights. Remove anonymous accounts and be explicit about hosts."],
  ['t', "What privileges should an application account never have, and why?", "SUPER / SYSTEM_VARIABLES_ADMIN and other admin privileges (change server settings, kill sessions); FILE (read/write server files via LOAD DATA INFILE and INTO OUTFILE); GRANT OPTION and CREATE USER (escalate or create accounts); PROCESS (see other sessions’ queries, possibly with sensitive data); SHUTDOWN, RELOAD, REPLICATION privileges; and DDL privileges (DROP, ALTER) at runtime.\nIf the application is compromised (SQL injection, leaked credentials), these turn a data breach into a server takeover or data destruction."],
  ['t', "How can you restrict access to specific columns or rows in MySQL?", "Columns: column-level grants (GRANT SELECT (id, city) ON shop.customers TO …) or a view exposing only safe columns with SQL SECURITY DEFINER and SELECT granted on the view.\nRows: MySQL has no native row-level security; use views filtering by tenant or user (mapping CURRENT_USER() to a tenant table), stored procedures as the only access path, or enforce tenancy in the application with tenant_id in every query (plus tests and query linting). Separate databases per tenant are another option."],
  ['t', "How should database passwords and credentials be managed?", "Never hard-code them in source or images. Store them in a secret manager (Vault, AWS Secrets Manager, Kubernetes secrets with encryption), inject at runtime, and rotate regularly; MySQL 8 supports dual passwords (RETAIN CURRENT PASSWORD) for zero-downtime rotation.\nUse strong authentication (caching_sha2_password), TLS for connections, password expiry and failed-login locking where appropriate, and consider IAM-based or certificate authentication in cloud environments."],
  ['t', "How does DEFINER vs INVOKER security affect views and routines?", "SQL SECURITY DEFINER (default) executes the object with the privileges of its definer account; callers only need privileges on the view or EXECUTE on the routine. This enables safe encapsulation (expose a filtered view, or a procedure that performs a controlled update) but means bugs or injection inside run with the definer’s rights.\nSQL SECURITY INVOKER checks the caller’s own privileges on underlying objects, which is safer for utility routines. Ensure the definer account exists and has minimal privileges."],
  ['t', "How would you audit who has which privileges in a MySQL instance?", "Query mysql.user, mysql.db, mysql.tables_priv, mysql.columns_priv, mysql.role_edges and mysql.default_roles, or information_schema.USER_PRIVILEGES / SCHEMA_PRIVILEGES / TABLE_PRIVILEGES; SHOW GRANTS FOR each account (with USING for roles).\nLook for accounts with % hosts, global privileges, GRANT OPTION, FILE/SUPER, unused accounts, and accounts without TLS requirements. Automate the report and compare it to an expected baseline in version control."],
  ['t', "What is the difference between DCL statements and changing the grant tables directly?", "GRANT, REVOKE, CREATE USER, ALTER USER, DROP USER and role statements update the grant tables and the in-memory privilege cache atomically, are replicated and validated.\nEditing mysql.* tables directly with INSERT/UPDATE bypasses validation, needs FLUSH PRIVILEGES to take effect, can corrupt accounts and is unsupported practice in MySQL 8. Always use DCL statements."],
  ['t', "How do privileges interact with SQL injection risk?", "SQL injection runs attacker-controlled SQL with the application account’s privileges. With least privilege (only DML on the application schema, no FILE, no DDL, no access to other schemas), injection can still read or change application data but cannot drop tables, read server files, create users or pivot to other databases.\nPrivileges limit damage; parameterized queries prevent the injection itself. Use both, plus separate read-only accounts for read-only services."],
  ['c', "Effective privileges", "Using the extra tables `user_roles(usr, role)` and `role_grants(role, priv)`, return each user `usr` with their distinct privileges as a comma list `privs` (sorted), ordered by usr.", `SELECT usr, role FROM user_roles ORDER BY usr;`, `CREATE TABLE user_roles (usr VARCHAR(20), role VARCHAR(20));
CREATE TABLE role_grants (role VARCHAR(20), priv VARCHAR(10));
INSERT INTO user_roles VALUES ('ann', 'reader'), ('ann', 'writer'), ('bob', 'reader'), ('cid', 'admin');
INSERT INTO role_grants VALUES ('reader', 'SELECT'), ('writer', 'INSERT'), ('writer', 'UPDATE'), ('writer', 'SELECT'), ('admin', 'ALL');`, `SELECT ur.usr, GROUP_CONCAT(DISTINCT rg.priv ORDER BY rg.priv SEPARATOR ',') AS privs
FROM user_roles ur JOIN role_grants rg ON rg.role = ur.role
GROUP BY ur.usr
ORDER BY ur.usr;`, true],
  ['c', "Find risky accounts", "The extra table `privs(acct, host, priv)` models grants. Return the distinct accounts (`acct`, `host`) that either connect from **any host** (`'%'`) **or** hold **FILE** or **SUPER**, ordered by acct.", `SELECT acct, host FROM privs ORDER BY acct;`, `CREATE TABLE privs (acct VARCHAR(10), host VARCHAR(20), priv VARCHAR(20));
INSERT INTO privs VALUES ('app', '10.0.%', 'SELECT'), ('app', '10.0.%', 'FILE'), ('report', '%', 'SELECT'),
  ('dba', 'localhost', 'SUPER'), ('etl', '10.1.%', 'INSERT');`, `SELECT DISTINCT acct, host FROM privs
WHERE host = '%' OR priv IN ('FILE', 'SUPER')
ORDER BY acct;`, true],
  ['c', "Safe view for analysts", "Create a view `customer_geo` with only `id` and `city` of customers (what you would GRANT SELECT on), then return the number of customers per city as `city, n` from the view, ordered by n descending then city.", `SELECT city, COUNT(*) AS n FROM customers GROUP BY city;`, '', `CREATE VIEW customer_geo AS SELECT id, city FROM customers;
SELECT city, COUNT(*) AS n FROM customer_geo GROUP BY city ORDER BY n DESC, city;`, true],
],
};
