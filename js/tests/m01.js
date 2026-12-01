export default {
'what-is-a-database': [
  ['m', "In the relational model, what is a **relation**?", ["A foreign key between two tables", "A set of tuples (rows) that share the same attributes (columns): what SQL calls a table", "A JOIN clause", "A link between two databases"], 1, "Codd’s relation is the mathematical name for a table; relationships between tables are a separate idea."],
  ['m', "Which statement about row order in a table is true?", ["Rows are always returned in insertion order", "A table is a set: it has no guaranteed order unless the query has ORDER BY", "Rows come back sorted by primary key, guaranteed", "Order is alphabetical by the first column"], 1, "InnoDB often returns PK order for simple scans, but only ORDER BY guarantees it."],
  ['m', "What does a **primary key** guarantee?", ["Fast inserts", "Each row is uniquely identified and the key columns are never NULL", "The column is indexed alphabetically", "The table cannot be joined"], 1, "PRIMARY KEY = UNIQUE + NOT NULL, one per table."],
  ['m', "A **foreign key** is…", ["A key imported from another database", "A column whose values must match a key in another (or the same) table", "An encrypted key", "A second primary key"], 1, "It enforces referential integrity: orders.customer_id must exist in customers.id."],
  ['m', "What does RDBMS stand for?", ["Rapid Data Block Management Service", "Relational Database Management System", "Remote Database Messaging System", "Row Data Binary Mapping Standard"], 1, "MySQL, PostgreSQL, SQL Server, Oracle and SQLite are all RDBMSs."],
  ['m', "In MySQL, which component decides **how** to execute a query (which index, which join order)?", ["The parser", "The optimizer", "The storage engine", "The client"], 1, "Parser checks syntax, optimizer chooses the plan, the executor runs it against the storage engine."],
  ['m', "What is InnoDB?", ["A SQL dialect", "MySQL’s default transactional storage engine", "A MySQL client", "A query language for JSON"], 1, "InnoDB provides transactions, row locks, MVCC and crash recovery."],
  ['m', "SQL is described as **declarative**. What does that mean?", ["You describe the result you want; the database decides how to get it", "You write loops over rows", "It cannot change data", "It only works on one table"], 0, "The optimizer turns the declaration into an execution plan."],
  ['m', "MySQL runs as a client/server system. Where does query execution happen?", ["In the client library", "In the server process (mysqld)", "In the browser", "In the operating system kernel"], 1, "Clients send SQL text over a connection; mysqld parses, plans and executes it."],
  ['m', "What is a **schema** in MySQL?", ["A single row", "A named container of tables and other objects; in MySQL it is a synonym for a database", "An index type", "A backup file"], 1, "CREATE SCHEMA and CREATE DATABASE are the same in MySQL."],
  ['m', "Which is the best description of a **candidate key**?", ["Any column", "A minimal set of columns that uniquely identifies rows; one is chosen as the primary key", "A key that may contain duplicates", "A foreign key that is not enforced"], 1, "Email might be a candidate key next to id."],
  ['m', "Why do many designs use a **surrogate key** (e.g. an AUTO_INCREMENT id)?", ["It is required by SQL", "It is short, stable and meaningless, so it never needs to change when business data changes", "It makes rows sort alphabetically", "It removes the need for indexes"], 1, "Natural keys like email can change; surrogate ids do not."],
  ['m', "What is the cardinality of a table?", ["Its number of columns", "Its number of rows", "Its number of indexes", "Its size in bytes"], 1, "Degree = number of columns; cardinality = number of rows."],
  ['m', "Which is **not** a typical job of an RDBMS?", ["Enforcing constraints", "Concurrency control", "Rendering web pages", "Crash recovery"], 2, "Rendering is the application’s job."],
  ['m', "Data integrity means…", ["Data is encrypted", "Data stays accurate and consistent, enforced by types, keys and constraints", "Data is backed up", "Data is compressed"], 1, "Constraints let the database reject invalid data instead of trusting every application."],
  ['m', "In InnoDB, rows of a table are physically stored…", ["In insertion order in a heap", "In a clustered B+tree ordered by the primary key", "In random order", "In a separate file per row"], 1, "The clustered index *is* the table in InnoDB."],
  ['m', "What does **NULL** represent in a relational database?", ["Zero", "An empty string", "A missing or unknown value", "The string 'NULL'"], 2, "NULL is not a value at all; comparisons with it give UNKNOWN."],
  ['m', "Which pair is a **one-to-many** relationship in the sample shop database?", ["customers → orders", "order_items → order_items", "products → sku", "employees → salary"], 0, "One customer has many orders; each order belongs to one customer."],
  ['m', "Why is a relational database a good fit for an online shop’s orders?", ["It stores images best", "Related data, constraints and multi-row transactions are first-class features", "It needs no schema", "It cannot be queried"], 1, "Orders, items, payments must stay consistent together."],
  ['m', "The result of every SELECT is itself…", ["A file", "A table (a relation-like result set), so queries can be nested", "A single value", "A stored procedure"], 1, "Closure: query results can feed other queries (subqueries, CTEs, views)."],
  ['o', `SELECT COUNT(*) FROM customers;`, ["5", "6", "7", "8"], 1, "Six customers, including Margaret who never ordered."],
  ['o', `SELECT COUNT(*) FROM orders;`, ["6", "7", "8", "9"], 2, "Orders 101 to 108."],
  ['o', `SELECT name FROM customers WHERE id = 3;`, ["Ada Lovelace", "Alan Turing", "Grace Hopper", "(no rows)"], 1, "A primary key lookup returns at most one row."],
  ['o', `SELECT name FROM customers WHERE id = 99;`, ["NULL", "(no rows)", "0", "Error"], 1, "No matching key means an empty result, not NULL."],
  ['o', `SELECT customer_id FROM orders WHERE id = 104;`, ["1", "2", "3", "4"], 2, "orders.customer_id is the foreign key: order 104 belongs to customer 3 (Alan)."],
  ['o', `SELECT c.name
FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.id = 106;`, ["Grace Hopper", "Katherine Johnson", "Linus Torvalds", "Ada Lovelace"], 1, "Follow the foreign key from the order to its customer."],
  ['o', `SELECT COUNT(*) FROM orders WHERE customer_id = 1;`, ["1", "2", "3", "4"], 2, "Ada has orders 101, 102 and 107: one customer, many orders."],
  ['o', `SELECT COUNT(*) FROM employees WHERE manager_id IS NULL;`, ["0", "1", "2", "9"], 1, "Only Maya has no manager: the top of the self-referencing hierarchy."],
  ['o', `SELECT COUNT(*) FROM order_items WHERE order_id = 106;`, ["1", "2", "3", "4"], 2, "The composite key (order_id, product_id) allows several lines per order."],
  ['o', `SELECT COUNT(DISTINCT category) FROM products;`, ["3", "4", "5", "7"], 1, "furniture, lighting, electronics, decor."],
  ['o', `SELECT email FROM customers WHERE id = 6;`, ["(no rows)", "NULL", "''", "margaret@example.com"], 1, "The row exists; its email value is unknown (NULL)."],
  ['o', `SELECT COUNT(*) FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`, ["0", "1", "2", "3"], 1, "Margaret (id 6) has no orders."],
  ['t', "Explain the difference between a **database**, a **DBMS** and a **table**, using MySQL as the example.", "A database (schema in MySQL) is a named collection of related data objects: tables, views, routines. The DBMS is the software that stores, protects and queries it: the mysqld server with its parser, optimizer, executor and storage engines such as InnoDB.\nA table is one relation inside a database: a set of rows with the same typed columns. Applications never touch files directly; they send SQL to the DBMS, which enforces types, constraints, permissions and transactions."],
  ['t', "Walk through what happens inside MySQL when a client sends `SELECT name FROM customers WHERE id = 3`.", "The connection thread receives the text. The parser checks syntax and builds a parse tree; the resolver checks that the table and columns exist and that the user has privileges.\nThe optimizer considers access paths: id is the primary key, so it chooses a const lookup on the clustered index rather than a full scan.\nThe executor asks InnoDB for the row; InnoDB walks the B+tree (from the buffer pool if the pages are cached, otherwise from disk), applies MVCC visibility for the current read view, and returns the row. The server sends the result set back over the protocol."],
  ['t', "Why do relational databases model data as tables with keys instead of nested objects, and what does that buy you?", "Tables with keys keep each fact in one place (normalization) and let you combine data any way you like at query time with joins, instead of being locked into one nesting chosen at write time.\nKeys give identity and referential integrity, so the database can reject orphan rows. Because the model is declarative and set-based, the optimizer can choose indexes and join orders, and constraints plus transactions keep data consistent under concurrency. The cost is that reading an aggregate (an order with its items) needs joins."],
  ['t', "What is the difference between a natural key and a surrogate key? When would you pick each?", "A natural key comes from the business data (email, ISBN, country code); a surrogate key is an artificial identifier (AUTO_INCREMENT or UUID) with no meaning.\nNatural keys avoid an extra column and are self-describing, but they can change, be reused or be long, which ripples into every foreign key. Surrogate keys are compact and stable, and suit InnoDB’s clustered PK. A common design: surrogate primary key plus a UNIQUE constraint on the natural key so duplicates are still rejected."],
  ['t', "Why does a query without ORDER BY not have a guaranteed order, even if it looks sorted every time you run it?", "Relationally a table is a set, and SQL only promises an order when you ask for one. The order you see is a side effect of the plan: a clustered index scan returns PK order, an index on another column returns that order, a hash join or parallel read can return anything.\nAdding an index, upgrading MySQL, data growth or a different plan can change it silently. Any code that relies on order must say ORDER BY, with a unique tie-breaker if the order must be deterministic."],
  ['t', "What does it mean that NULL is a marker for a missing value rather than a value? Give two consequences.", "NULL says the value is unknown or not applicable; it is not zero, empty string or false.\nConsequences: comparisons with NULL (=, <>, <) yield UNKNOWN, so `WHERE email = NULL` matches nothing and you must use IS NULL; aggregates like COUNT(col), SUM and AVG skip NULLs; `NOT IN` against a list containing NULL returns no rows; UNIQUE indexes allow multiple NULLs in MySQL."],
  ['t', "Describe the role of the storage engine in MySQL’s architecture and why InnoDB is the default.", "MySQL separates the SQL layer (connections, parsing, optimization, execution) from pluggable storage engines that store and retrieve rows. The engine decides file format, indexing, locking and transactional behaviour.\nInnoDB is the default because it is ACID: redo/undo logs give crash recovery and rollback, row-level locking and MVCC allow high concurrency, it enforces foreign keys, and its clustered primary key layout makes PK lookups and range scans fast. MyISAM, the old default, had table locks and no transactions."],
  ['t', "What is referential integrity and how does a foreign key enforce it?", "Referential integrity means every reference points to something that exists: no order for a customer that is not in customers.\nA FOREIGN KEY (orders.customer_id) REFERENCES customers(id) makes InnoDB check on insert/update of the child that the parent key exists, and on delete/update of the parent apply the chosen action: RESTRICT/NO ACTION (reject), CASCADE (follow), or SET NULL. It needs an index on the child column, which InnoDB creates if missing."],
  ['t', "Explain the term **closure** in relational algebra and why it matters for SQL.", "Closure means every relational operation takes relations and returns a relation. Selection, projection, join, union all produce tables.\nFor SQL it means any query result can be used where a table is expected: in FROM as a derived table, in a CTE, in a view, in IN or EXISTS. That composability is why complex queries can be built step by step from small, testable parts."],
  ['t', "An interviewer asks: “What makes a database relational, and how is it different from a spreadsheet?” Answer in a few sentences.", "A relational database stores data in typed tables of rows, identifies rows by keys, links tables through foreign keys, and is queried declaratively with set-based SQL. The DBMS enforces types, constraints and permissions, and gives transactions with concurrency control and crash recovery.\nA spreadsheet is a grid of cells: no enforced types or keys, no referential integrity, no safe concurrent writers, no query optimizer, and it does not scale to millions of rows or many users."],
  ['c', "Look up one row by key", "Return the **name and city** of the customer with id **4**.", `SELECT *
FROM customers;`, '', `SELECT name, city
FROM customers
WHERE id = 4;`],
  ['c', "Follow a foreign key", "Show the **status** of every order placed by **Grace Hopper** (customer id 2). Return the order `id` and `status`.", `SELECT id, status
FROM orders;`, '', `SELECT id, status
FROM orders
WHERE customer_id = 2;`],
  ['c', "Who reports to whom", "List the **names** of employees whose manager is **Omar** (employee id 2).", `SELECT name, manager_id
FROM employees;`, '', `SELECT name
FROM employees
WHERE manager_id = 2;`],
],

'sql-types-dialects': [
  ['m', "`CREATE TABLE`, `ALTER TABLE` and `DROP TABLE` belong to which sublanguage?", ["DML", "DDL", "DCL", "TCL"], 1, "Data Definition Language defines structure."],
  ['m', "`INSERT`, `UPDATE` and `DELETE` belong to…", ["DDL", "DML", "DCL", "TCL"], 1, "Data Manipulation Language changes rows."],
  ['m', "`GRANT` and `REVOKE` belong to…", ["DCL", "DQL", "DDL", "TCL"], 0, "Data Control Language manages permissions."],
  ['m', "`COMMIT`, `ROLLBACK` and `SAVEPOINT` belong to…", ["DML", "DCL", "TCL", "DDL"], 2, "Transaction Control Language."],
  ['m', "Some texts call `SELECT` DQL. What does that stand for?", ["Data Query Language", "Dynamic Query Logic", "Database Quality Layer", "Data Queue Language"], 0, "Others count SELECT as part of DML."],
  ['m', "In MySQL, what happens to an open transaction when you run a DDL statement such as `ALTER TABLE`?", ["Nothing", "It is implicitly committed", "It is rolled back", "The DDL waits for COMMIT"], 1, "MySQL DDL causes an implicit commit; PostgreSQL has transactional DDL."],
  ['m', "Which database is known for **transactional DDL** (you can roll back a CREATE TABLE)?", ["MySQL", "PostgreSQL", "MyISAM", "Excel"], 1, "PostgreSQL DDL can be part of a transaction."],
  ['m', "Which syntax limits rows in **SQL Server**?", ["LIMIT 10", "SELECT TOP 10 …", "ROWNUM <= 10 only", "FETCH 10"], 1, "SQL Server uses TOP (and OFFSET/FETCH since 2012)."],
  ['m', "Which syntax is standard SQL for limiting rows, supported by PostgreSQL, Oracle 12c+ and SQL Server?", ["LIMIT 10", "TOP 10", "FETCH FIRST 10 ROWS ONLY", "ROWS 10"], 2, "MySQL uses LIMIT; LIMIT also works in PostgreSQL and SQLite."],
  ['m', "How does MySQL quote identifiers by default?", ["Double quotes", "Backticks", "Square brackets", "Single quotes"], 1, "Double quotes work only with ANSI_QUOTES sql_mode; SQL Server uses [brackets]."],
  ['m', "In MySQL’s default mode, what does `||` mean?", ["String concatenation", "Logical OR", "Bitwise OR", "Comment"], 1, "Use CONCAT() in MySQL; || concatenates in PostgreSQL, Oracle and SQLite (and in MySQL with PIPES_AS_CONCAT)."],
  ['m', "How does PostgreSQL generate auto-increment ids in modern versions?", ["AUTO_INCREMENT", "GENERATED … AS IDENTITY (or SERIAL)", "IDENTITY(1,1)", "ROWID only"], 1, "SQL Server uses IDENTITY(1,1); MySQL uses AUTO_INCREMENT."],
  ['m', "Which database is **embedded** (a library in your process, a single file) rather than a server?", ["MySQL", "Oracle", "SQLite", "SQL Server"], 2, "This course’s playground runs SQLite compiled to WebAssembly."],
  ['m', "What is the ISO/ANSI SQL standard’s role?", ["Every database implements it fully", "It defines a common core; every vendor implements a subset plus extensions (a dialect)", "It is only for MySQL", "It defines storage formats"], 1, "Hence dialect differences in limits, upserts, functions."],
  ['m', "The MySQL upsert syntax is…", ["MERGE INTO", "INSERT … ON DUPLICATE KEY UPDATE", "INSERT … ON CONFLICT DO UPDATE", "UPSERT"], 1, "PostgreSQL/SQLite use ON CONFLICT; SQL Server/Oracle use MERGE."],
  ['m', "Oracle’s procedural extension is called…", ["T-SQL", "PL/SQL", "PL/pgSQL", "SQL/PSM only"], 1, "SQL Server: T-SQL; PostgreSQL: PL/pgSQL; MySQL: stored programs based on SQL/PSM."],
  ['m', "Which statement is DDL even though it removes all rows?", ["DELETE FROM t", "TRUNCATE TABLE t", "UPDATE t SET x = NULL", "SELECT * FROM t"], 1, "TRUNCATE drops and recreates the table: fast, implicit commit, resets AUTO_INCREMENT."],
  ['m', "Which string comparison is case-insensitive by default in MySQL 8 with utf8mb4_0900_ai_ci?", ["'a' = 'A' is true", "'a' = 'A' is false", "It raises an error", "Depends on the client"], 0, "ci = case-insensitive, ai = accent-insensitive. PostgreSQL and SQLite compare case-sensitively by default."],
  ['m', "Which is a **procedural** construct, not plain declarative SQL?", ["SELECT … WHERE", "A WHILE loop inside a stored procedure", "JOIN", "GROUP BY"], 1, "Procedural extensions add variables, loops and error handlers."],
  ['m', "Why do ORMs and migration tools need a **dialect** setting?", ["For logging", "To generate the right SQL for the target database (quoting, limits, types, upserts)", "To pick a port", "To encrypt queries"], 1, "Hibernate Dialect, SQLAlchemy dialects, Liquibase database types."],
  ['o', `-- DDL: create a table, then DML: add rows
CREATE TABLE tags (id INT PRIMARY KEY, label VARCHAR(20));
INSERT INTO tags VALUES (1, 'new'), (2, 'sale');
SELECT COUNT(*) FROM tags;`, ["0", "1", "2", "Error"], 2, "DDL defined the structure, DML filled it, DQL read it."],
  ['o', `CREATE TABLE t (x INT);
INSERT INTO t VALUES (1), (2), (3);
DELETE FROM t WHERE x > 1;
SELECT COUNT(*) FROM t;`, ["0", "1", "2", "3"], 1, "DELETE is DML and removes only matching rows."],
  ['o', `START TRANSACTION;
DELETE FROM order_items;
ROLLBACK;
SELECT COUNT(*) FROM order_items;`, ["0", "14", "8", "Error"], 1, "TCL: ROLLBACK undoes the DELETE, so all 14 lines are back."],
  ['o', `START TRANSACTION;
UPDATE products SET price = 1 WHERE id = 7;
COMMIT;
SELECT price FROM products WHERE id = 7;`, ["18", "1", "NULL", "0"], 1, "COMMIT makes the change permanent."],
  ['o', `SELECT CONCAT('My', 'SQL');`, ["MySQL", "My SQL", "1", "NULL"], 0, "CONCAT is the portable way to join strings in MySQL."],
  ['o', `SELECT name FROM products ORDER BY price DESC LIMIT 1;`, ["Office chair", "Standing desk", "27\" monitor", "USB-C cable"], 1, "LIMIT is MySQL/PostgreSQL/SQLite syntax; SQL Server would write TOP 1."],
  ['o', `SELECT name FROM products ORDER BY price LIMIT 2 OFFSET 1;`, ["USB-C cable | Plant pot", "Plant pot | Desk lamp", "Desk lamp | Mechanical keyboard", "USB-C cable | Desk lamp"], 1, "Skip the cheapest (cable 12.50), take the next two."],
  ['o', `CREATE TABLE t (x INT);
INSERT INTO t VALUES (5);
UPDATE t SET x = x * 2;
UPDATE t SET x = x + 1;
SELECT x FROM t;`, ["10", "11", "12", "6"], 1, "Statements run in order: 5 → 10 → 11."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY);
INSERT INTO t VALUES (1), (2);
DROP TABLE t;
CREATE TABLE t (id INT PRIMARY KEY);
SELECT COUNT(*) FROM t;`, ["2", "0", "Error", "1"], 1, "DROP removed table and data; the new table is empty."],
  ['o', `SELECT COALESCE(NULL, 'fallback');`, ["NULL", "fallback", "''", "Error"], 1, "COALESCE is standard SQL and works the same in every major dialect."],
  ['o', `SELECT CASE WHEN 'a' < 'b' THEN 'yes' ELSE 'no' END;`, ["yes", "no", "NULL", "1"], 0, "CASE is standard SQL, not a vendor extension."],
  ['o', `SELECT UPPER('sql'), LOWER('SQL');`, ["SQL, sql", "sql, SQL", "SQL, SQL", "sql, sql"], 0, "Basic string functions are portable."],
  ['t', "List the SQL sublanguages and give one MySQL statement for each.", "DDL defines structure: CREATE TABLE, ALTER TABLE, DROP, TRUNCATE. DML changes data: INSERT, UPDATE, DELETE, REPLACE. DQL reads data: SELECT (often grouped with DML).\nDCL controls access: GRANT, REVOKE, CREATE USER. TCL controls transactions: START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT. Knowing the category matters because MySQL DDL causes an implicit commit, while DML is transactional in InnoDB."],
  ['t', "What is a SQL dialect? Give three concrete differences between MySQL and PostgreSQL.", "A dialect is one vendor’s implementation of the SQL standard: a common core plus its own syntax, types and functions.\nDifferences: identifiers are quoted with backticks in MySQL and double quotes in PostgreSQL; MySQL upserts with INSERT … ON DUPLICATE KEY UPDATE while PostgreSQL uses ON CONFLICT DO UPDATE; MySQL auto-increments with AUTO_INCREMENT while PostgreSQL uses identity columns; `||` is OR in MySQL but concatenation in PostgreSQL; PostgreSQL DDL is transactional, MySQL’s is not; default string comparison is case-insensitive in MySQL and case-sensitive in PostgreSQL."],
  ['t', "Why does MySQL implicitly commit around DDL, and what practical problem does that cause for migrations?", "MySQL’s data dictionary changes and table rebuilds are not part of the InnoDB transaction the way row changes are, so a DDL statement commits any open transaction before and after it.\nIn a migration that mixes several ALTERs and data fixes, a failure half-way leaves the schema partly changed: you cannot ROLLBACK the earlier ALTERs. Tools like Flyway/Liquibase therefore keep one DDL per changeset, write explicit rollback scripts, and make migrations idempotent or forward-fixable."],
  ['t', "Compare TRUNCATE TABLE and DELETE FROM t without WHERE.", "Both remove all rows. DELETE is DML: it removes rows one by one, writes undo/redo for each, fires DELETE triggers, can be rolled back and keeps the AUTO_INCREMENT counter.\nTRUNCATE is DDL in MySQL: it drops and recreates the table, so it is very fast, causes an implicit commit, cannot be rolled back, does not fire triggers, resets AUTO_INCREMENT and fails if other tables reference it through foreign keys."],
  ['t', "Why should SQL that must run on several databases stick to standard features, and what typically breaks?", "Each vendor extends the standard differently, so non-standard SQL locks you in and breaks when tests run on another engine (for example H2 or SQLite in CI and MySQL in production).\nCommon breakages: LIMIT vs TOP vs FETCH FIRST, identifier quoting, upsert syntax, auto-increment, date functions (DATE_FORMAT vs to_char), string concatenation, boolean types, case sensitivity and collations, and implicit type conversions. ORMs hide some of this behind a dialect; for the rest, test on the real engine (Testcontainers)."],
  ['t', "What is the difference between a procedural extension (PL/SQL, T-SQL, MySQL stored programs) and plain SQL?", "Plain SQL is declarative and set-based: one statement describes a result or a change over a set of rows.\nProcedural extensions add programming constructs inside the server: variables, IF/CASE statements, loops, cursors, exception handlers and stored procedures/functions/triggers. They are useful to keep multi-step logic close to the data, but they are vendor-specific, harder to test and version, and row-by-row loops are usually much slower than one set-based statement."],
  ['t', "Explain why `SELECT 'a' = 'A'` can return 1 in MySQL but false in PostgreSQL.", "String comparison follows the column or connection collation. MySQL 8’s default utf8mb4_0900_ai_ci is accent- and case-insensitive, so 'a' and 'A' compare equal; PostgreSQL’s default collations compare case-sensitively.\nThis affects WHERE filters, UNIQUE constraints (two emails differing only by case collide in MySQL), GROUP BY and joins. Use a _bin or _cs collation in MySQL, or LOWER()/citext in PostgreSQL, to make intent explicit."],
  ['t', "Which SQL features are close to universal across dialects, and which are the usual portability traps?", "Close to universal: SELECT/FROM/WHERE, joins, GROUP BY/HAVING, ORDER BY, subqueries, CASE, COALESCE, UNION, basic aggregates, CTEs and window functions in modern versions.\nTraps: row limiting, identifier quoting, upserts (ON DUPLICATE KEY vs ON CONFLICT vs MERGE), auto-increment/identity, date/time functions and types, boolean type, string concatenation, case sensitivity, integer division (MySQL 7/2 = 3.5000, PostgreSQL and SQLite give 3), and DDL transactionality."],
  ['t', "A teammate asks why the course playground can run your MySQL queries even though it is SQLite. What is going on and what are the limits?", "The playground translates common MySQL syntax before running it: AUTO_INCREMENT keys, UNSIGNED, ENGINE options, START TRANSACTION, backticks, SHOW TABLES, DESCRIBE, EXPLAIN, and it registers MySQL-like functions such as DATE_FORMAT, DATEDIFF, YEAR, GREATEST.\nLimits remain: stored procedures, users and GRANT, MySQL-specific locking and isolation behaviour, ON DUPLICATE KEY UPDATE, integer division, collations and some types behave differently. For production-like checks use a real MySQL 8 server."],
  ['t', "What does it mean that MySQL is a server database and SQLite an embedded database, and when would you pick each?", "MySQL runs as a separate server process: many clients connect over the network, it manages users and permissions, memory (buffer pool), replication and concurrent writers with row locks.\nSQLite is a library linked into your application: the database is one file, there is no server or user management, and writes serialize on a database lock. Pick SQLite for local apps, mobile, tests, small sites and edge caches; pick MySQL/PostgreSQL for multi-user services with concurrent writes, replication and operational tooling."],
  ['c', "DDL + DML in one script", "Create a table `colors(id INT PRIMARY KEY, name VARCHAR(20))`, insert **red, green, blue** with ids 1 to 3, then **select all rows** ordered by id.", `CREATE TABLE colors (id INT PRIMARY KEY, name VARCHAR(20));
SELECT * FROM colors;`, '', `CREATE TABLE colors (id INT PRIMARY KEY, name VARCHAR(20));
INSERT INTO colors VALUES (1, 'red'), (2, 'green'), (3, 'blue');
SELECT * FROM colors ORDER BY id;`, true],
  ['c', "Change data, then read it", "Raise the price of the **Plant pot** (id 7) to **20**, then return `name, price` of all **decor** products.", `SELECT name, price
FROM products
WHERE category = 'decor';`, '', `UPDATE products SET price = 20 WHERE id = 7;
SELECT name, price
FROM products
WHERE category = 'decor';`],
  ['c', "Undo with TCL", "Inside a transaction delete **all orders items for order 101**, roll it back, and then show the **number of lines of order 101** as `lines`.", `START TRANSACTION;
DELETE FROM order_items WHERE order_id = 101;
COMMIT;
SELECT COUNT(*) AS lines FROM order_items WHERE order_id = 101;`, '', `START TRANSACTION;
DELETE FROM order_items WHERE order_id = 101;
ROLLBACK;
SELECT COUNT(*) AS lines FROM order_items WHERE order_id = 101;`],
],

'select-basics': [
  ['m', "What does `SELECT DISTINCT city FROM customers` return?", ["Every row", "Each different city once", "Only cities that appear once", "The number of cities"], 1, "DISTINCT removes duplicate result rows."],
  ['m', "DISTINCT applies to…", ["Only the first column", "The whole selected row (all listed columns together)", "Only text columns", "Only the ORDER BY column"], 1, "`SELECT DISTINCT a, b` keeps each different (a, b) pair."],
  ['m', "Why is `SELECT *` discouraged in application code?", ["It is slower to parse", "It returns columns you do not need, breaks when columns are added or reordered, and prevents covering-index reads", "It is not standard SQL", "It ignores NULLs"], 1, "Name the columns you use."],
  ['m', "Can ORDER BY use a column alias defined in the SELECT list?", ["No, never", "Yes: ORDER BY is evaluated after SELECT", "Only in PostgreSQL", "Only with DISTINCT"], 1, "Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT."],
  ['m', "Can WHERE use a column alias defined in the SELECT list (in MySQL)?", ["Yes", "No: WHERE is evaluated before SELECT", "Only for numbers", "Only with AS"], 1, "Repeat the expression, or use a derived table/CTE."],
  ['m', "Where do NULLs appear with `ORDER BY email ASC` in MySQL?", ["Last", "First", "Randomly", "They are excluded"], 1, "MySQL and SQLite treat NULL as smallest; PostgreSQL and Oracle put NULLs last in ASC."],
  ['m', "`LIMIT 10 OFFSET 20` returns…", ["Rows 10 to 20", "Rows 21 to 30 of the ordered result", "20 rows starting at 10", "The first 30 rows"], 1, "Skip 20, take 10. MySQL also accepts LIMIT 20, 10."],
  ['m', "Why is deep OFFSET pagination slow?", ["It is not", "The server must still produce and discard all skipped rows", "OFFSET disables indexes", "LIMIT locks the table"], 1, "Keyset pagination (WHERE id > last_id) avoids it."],
  ['m', "Without ORDER BY, LIMIT 5 returns…", ["The first 5 inserted rows", "Any 5 rows the plan happens to produce", "The 5 smallest ids, guaranteed", "An error"], 1, "Always pair LIMIT with ORDER BY."],
  ['m', "What does `ORDER BY 2` mean?", ["Order by the number 2 (no effect)", "Order by the second column of the SELECT list", "Order by the second row", "Syntax error"], 1, "Legal but fragile; prefer names."],
  ['m', "`ORDER BY category, price DESC` sorts…", ["Both descending", "By category ascending, then within each category by price descending", "By price only", "By category descending"], 1, "Each key has its own direction."],
  ['m', "What is the type of `price * 2` in the SELECT list?", ["A new stored column", "A computed expression evaluated per row; nothing is stored", "An error", "A constant"], 1, "Expressions produce derived columns in the result only."],
  ['m', "Why give a computed column an alias with AS?", ["It is required", "To give the result column a readable, stable name for clients and outer queries", "It makes it faster", "To index it"], 1, "Otherwise the column name is the expression text."],
  ['m', "Which keyword is optional when aliasing a column?", ["SELECT", "AS", "FROM", "BY"], 1, "`price * 2 doubled` works, but AS is clearer."],
  ['m', "Which clause runs **last** in the logical order?", ["SELECT", "ORDER BY", "LIMIT", "WHERE"], 2, "LIMIT/OFFSET apply after sorting."],
  ['m', "For deterministic pagination, the ORDER BY must…", ["Use DESC", "Be unique (add a tie-breaker such as id)", "Use LIMIT 1", "Include all columns"], 1, "Ties can swap between pages otherwise."],
  ['m', "Can you SELECT without a FROM clause in MySQL?", ["No", "Yes, e.g. SELECT 1 + 1 or SELECT NOW()", "Only in procedures", "Only with DUAL"], 1, "FROM DUAL is accepted for Oracle compatibility but optional."],
  ['m', "`SELECT name AS \"Full name\"` in MySQL default mode…", ["Errors", "Creates the alias Full name (double-quoted string used as alias)", "Selects the literal string", "Requires backticks"], 1, "For aliases MySQL accepts quotes; backticks are the identifier quoting."],
  ['m', "Which is evaluated first logically: DISTINCT or ORDER BY?", ["ORDER BY", "DISTINCT", "Simultaneously", "Depends on the index"], 1, "DISTINCT is part of SELECT; ORDER BY comes after."],
  ['m', "What does `SELECT COUNT(DISTINCT city)` compute?", ["Number of rows", "Number of different non-NULL cities", "Number of NULL cities", "Number of duplicate cities"], 1, "DISTINCT inside an aggregate."],
  ['o', `SELECT DISTINCT city FROM customers ORDER BY city;`, ["Boston | Hampton | London | New York | Portland", "Boston | Hampton | London | London | New York | Portland", "London | New York | Hampton | Portland | Boston", "Boston | London | New York"], 0, "London appears twice in the table but once after DISTINCT."],
  ['o', `SELECT name, price * 2 AS doubled
FROM products WHERE id = 3;`, ["Desk lamp, 79.8", "Desk lamp, 39.9", "Desk lamp, 79.80", "Desk lamp, 80"], 0, "Expression per row; numbers shown without trailing zeros."],
  ['o', `SELECT name FROM products ORDER BY price DESC LIMIT 3;`, ["Standing desk | 27\" monitor | Office chair", "Standing desk | Office chair | 27\" monitor", "USB-C cable | Plant pot | Desk lamp", "27\" monitor | Standing desk | Office chair"], 0, "499, 329, 249."],
  ['o', `SELECT name FROM employees ORDER BY salary DESC, name LIMIT 2 OFFSET 5;`, ["Sara | Tom", "Tom | Sara", "Ines | Kofi", "Ravi | Sara"], 0, "Order: Maya, Omar, Lena, Mei, Ravi, then Sara and Tom tie at 120000 and are ordered by name."],
  ['o', `SELECT COUNT(DISTINCT dept) FROM employees;`, ["2", "3", "4", "9"], 1, "Exec, Engineering, Sales."],
  ['o', `SELECT DISTINCT dept, salary FROM employees WHERE dept = 'Sales'
ORDER BY salary DESC;`, ["Sales, 150000 | Sales, 98000", "Sales, 150000", "Sales, 150000 | Sales, 98000 | Sales, 98000", "Sales, 98000"], 0, "Ines and Kofi share (Sales, 98000), so it appears once."],
  ['o', `SELECT name FROM customers ORDER BY email LIMIT 1;`, ["Ada Lovelace", "Margaret Hamilton", "Alan Turing", "Grace Hopper"], 1, "In MySQL (and SQLite) NULL sorts first ascending; Margaret has no email."],
  ['o', `SELECT 10 + 5 * 2 AS v;`, ["30", "20", "25", "15"], 1, "Multiplication before addition."],
  ['o', `SELECT name, price FROM products
ORDER BY category DESC, price
LIMIT 2;`, ["Desk lamp, 39.9 | Office chair, 249", "Office chair, 249 | Standing desk, 499", "Desk lamp, 39.9 | Plant pot, 18", "Plant pot, 18 | USB-C cable, 12.5"], 0, "Categories descending: lighting first (lamp), then furniture by ascending price (chair)."],
  ['o', `SELECT id FROM orders ORDER BY ordered_at DESC LIMIT 1;`, ["101", "107", "108", "106"], 2, "Latest order is 2025-08-09 (108)."],
  ['o', `SELECT UPPER(sku) AS code, name FROM products ORDER BY id DESC LIMIT 1;`, ["PLT-0007, Plant pot", "DSK-0001, Standing desk", "plt-0007, Plant pot", "CBL-0006, USB-C cable"], 0, "Highest id is 7."],
  ['o', `SELECT COUNT(*) FROM (SELECT DISTINCT customer_id FROM orders) AS t;`, ["5", "6", "8", "4"], 0, "Customers 1 to 5 have orders; derived tables need an alias in MySQL."],
  ['t', "Describe the logical processing order of a SELECT statement and one bug it explains.", "Logical order: FROM (and joins), WHERE, GROUP BY, HAVING, SELECT (expressions, aliases, window functions), DISTINCT, ORDER BY, LIMIT/OFFSET.\nIt explains why you cannot use a SELECT alias in WHERE (it does not exist yet) but can in ORDER BY, why WHERE cannot filter on aggregates (use HAVING), and why LIMIT without ORDER BY returns arbitrary rows. The optimizer may physically reorder work, but results must match this logical order."],
  ['t', "Why is `SELECT *` risky in production code? Give at least three reasons.", "It transfers columns you do not need (more I/O, network and memory, especially with TEXT/BLOB/JSON). It prevents covering-index plans because the engine must fetch full rows. It couples code to column order and set: adding a column changes results, can break INSERT … SELECT, positional mappings and views.\nIt also hides intent in code review and can leak sensitive columns. SELECT * is fine for interactive exploration."],
  ['t', "Explain OFFSET pagination vs keyset (seek) pagination.", "OFFSET pagination (ORDER BY id LIMIT 20 OFFSET 10000) makes the server read and discard 10,000 rows before returning 20, so later pages get slower, and concurrent inserts shift rows between pages.\nKeyset pagination remembers the last key seen: WHERE id > 12345 ORDER BY id LIMIT 20. With an index it seeks straight to the position: constant cost per page and stable results. Downsides: no jumping to page N, and the sort key must be unique (add id as tie-breaker for multi-column sorts)."],
  ['t', "What does DISTINCT cost, and when is it a code smell?", "DISTINCT needs the server to detect duplicates: it sorts or hashes the whole result (often a temporary table), which costs memory and time and may block streaming of results.\nIt is a smell when used to hide duplicates created by a wrong join (fan-out): the real fix is to join correctly, use EXISTS for a semi-join, or aggregate before joining. Legitimate uses: listing unique values, COUNT(DISTINCT …)."],
  ['t', "How does MySQL order NULLs, and how would you put NULLs last in an ascending sort?", "MySQL treats NULL as lower than any value: first in ASC, last in DESC. PostgreSQL and Oracle do the opposite by default and support NULLS FIRST/LAST, which MySQL lacks.\nIn MySQL: `ORDER BY email IS NULL, email` (false=0 sorts before true=1) or `ORDER BY COALESCE(email, 'zzzz')` (less clear, defeats indexes)."],
  ['t', "Why can the same query without ORDER BY return rows in a different order after you add an index?", "Without ORDER BY the order is whatever the chosen plan produces. Before the index, a full clustered scan returned primary-key order. With a new secondary index the optimizer may read through that index, returning rows in index order, or use a different join algorithm.\nNothing in SQL promised order, so the change is legal. Code and tests must specify ORDER BY explicitly, with a unique tie-breaker if exact order matters."],
  ['t', "What are expressions and aliases in the SELECT list, and how are they used by outer queries?", "Expressions compute values per row (price * qty, CONCAT(first, ' ', last), CASE …). They exist only in the result. An alias names the result column; the alias becomes the column name visible to clients, to ORDER BY, and to outer queries when the SELECT is used as a derived table, CTE or view.\nFor filtering on a computed value, wrap the query: SELECT * FROM (SELECT price * qty AS total FROM …) t WHERE total > 100."],
  ['t', "Explain why `ORDER BY salary DESC LIMIT 3` can be non-deterministic, and how to fix it.", "If several rows tie on salary around the cut-off (e.g. two at 120000 competing for the last slot), SQL does not define which one comes first, so different runs or plans can return different rows.\nAdd a unique tie-breaker: ORDER BY salary DESC, id. If you want all rows that tie for the top 3 salaries, use DENSE_RANK() or a subquery instead of LIMIT."],
  ['t', "What does it mean that SQL results are bags (multisets) and not sets?", "Pure relational theory uses sets (no duplicates). SQL tables and results are bags: duplicates are allowed unless a key prevents them, and SELECT keeps duplicates unless you add DISTINCT.\nConsequences: UNION removes duplicates but UNION ALL does not; COUNT(*) counts duplicate rows; joins can multiply rows (fan-out). Always know whether your query can produce duplicates."],
  ['t', "How would you return the 2nd page of products, 3 per page, sorted by price? Write the query and explain each clause.", "SELECT id, name, price FROM products ORDER BY price, id LIMIT 3 OFFSET 3;\nORDER BY price sorts the result; id breaks ties so pages never overlap. OFFSET 3 skips the first page (3 rows) and LIMIT 3 returns the next 3. In MySQL you can also write LIMIT 3, 3 (offset first). For large tables prefer keyset: WHERE (price, id) > (last_price, last_id)."],
  ['c', "Top three by price", "Return `name` and `price` of the **three most expensive products**, most expensive first.", `SELECT name, price
FROM products;`, '', `SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 3;`, true],
  ['c', "Distinct statuses", "Return each **order status** once, in alphabetical order.", `SELECT status
FROM orders;`, '', `SELECT DISTINCT status
FROM orders
ORDER BY status;`, true],
  ['c', "Computed column with alias", "For every order item return `order_id`, `product_id` and the line total `qty * unit_price` named **line_total**, biggest line first (ties by order_id, then product_id).", `SELECT order_id, product_id, qty, unit_price
FROM order_items;`, '', `SELECT order_id, product_id, qty * unit_price AS line_total
FROM order_items
ORDER BY line_total DESC, order_id, product_id;`, true],
],

'where-filtering': [
  ['m', "`WHERE a OR b AND c` is evaluated as…", ["(a OR b) AND c", "a OR (b AND c)", "Left to right", "Error"], 1, "AND binds tighter than OR. Use parentheses."],
  ['m', "`price BETWEEN 100 AND 300` is equivalent to…", ["price > 100 AND price < 300", "price >= 100 AND price <= 300", "price > 100 AND price <= 300", "price IN (100, 300)"], 1, "BETWEEN is inclusive on both ends."],
  ['m', "Why is `ordered_at BETWEEN '2025-06-01' AND '2025-06-30'` a bug for DATETIME columns?", ["It is not", "It misses times later than midnight on June 30", "It includes July", "BETWEEN does not work with dates"], 1, "Use ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01'."],
  ['m', "In `LIKE 'A%'`, what does `%` match?", ["Exactly one character", "Any sequence of zero or more characters", "A digit", "A literal percent sign"], 1, "`_` matches exactly one character."],
  ['m', "Which LIKE pattern can use a normal B-tree index?", ["'%son'", "'Ada%'", "'%da%'", "'_da%'"], 1, "Only a fixed prefix allows an index range scan."],
  ['m', "`city IN ('London', 'Boston')` is equivalent to…", ["city = 'London' AND city = 'Boston'", "city = 'London' OR city = 'Boston'", "city BETWEEN 'London' AND 'Boston'", "city LIKE 'London%Boston'"], 1, "IN is shorthand for ORs of equality."],
  ['m', "How do you match rows where email is missing?", ["email = NULL", "email IS NULL", "email = ''", "email == NULL"], 1, "Any comparison with NULL yields UNKNOWN."],
  ['m', "Which rows pass a WHERE clause?", ["Rows where the condition is TRUE or UNKNOWN", "Only rows where the condition is TRUE", "Rows where it is not FALSE", "All rows"], 1, "UNKNOWN (from NULL) is filtered out just like FALSE."],
  ['m', "`NOT (a AND b)` is equivalent to…", ["NOT a AND NOT b", "NOT a OR NOT b", "a OR b", "NOT a AND b"], 1, "De Morgan’s law."],
  ['m', "How do you search for a literal underscore with LIKE?", ["LIKE '_'", "LIKE '\\_' (escape it)", "LIKE '%'", "You cannot"], 1, "Escape `_` and `%`, or use ESCAPE '!'."],
  ['m', "Is `WHERE YEAR(ordered_at) = 2025` index-friendly?", ["Yes", "No: wrapping the column in a function prevents a range scan (not sargable)", "Only in MySQL 8", "Only with LIMIT"], 1, "Rewrite as a range on the raw column."],
  ['m', "Is MySQL’s `=` on strings case-sensitive with the default collation?", ["Yes", "No (utf8mb4_0900_ai_ci is case-insensitive)", "Only for VARCHAR", "Only with LIKE"], 1, "Use a _bin collation or BINARY for case-sensitive compares."],
  ['m', "`WHERE price <> 249` excludes rows where price is…", ["249 only", "249 and NULL", "NULL only", "Nothing"], 1, "NULL <> 249 is UNKNOWN, so NULL rows disappear too."],
  ['m', "Which is the clearest way to write ‘status is paid or shipped and total is over 100’?", ["status = 'paid' OR status = 'shipped' AND total > 100", "status IN ('paid', 'shipped') AND total > 100", "status = 'paid' AND 'shipped' AND total > 100", "status LIKE 'paid|shipped'"], 1, "IN avoids the AND/OR precedence trap."],
  ['m', "WHERE is evaluated…", ["After GROUP BY", "Before GROUP BY, row by row", "After ORDER BY", "Only on indexed columns"], 1, "To filter groups use HAVING."],
  ['m', "Which comparison is true in MySQL?", ["NULL = NULL", "NULL IS NULL", "NULL <> NULL", "NULL > 0"], 1, "IS NULL is the only test that returns TRUE for NULL (and MySQL’s <=> null-safe equality)."],
  ['m', "What does MySQL’s `<=>` operator do?", ["Spaceship comparison", "NULL-safe equality: NULL <=> NULL is 1", "Range check", "Pattern match"], 1, "Standard SQL spelling: IS NOT DISTINCT FROM."],
  ['m', "`WHERE name LIKE '%a%'` on a 10M-row table will…", ["Use an index seek", "Scan every row (or a whole index)", "Fail", "Use a hash index"], 1, "Leading wildcard: consider FULLTEXT search for word search."],
  ['m', "What is the effect of `WHERE 1 = 0`?", ["Error", "Returns no rows (useful to copy a table’s structure)", "Returns all rows", "Returns NULL"], 1, "CREATE TABLE t2 AS SELECT * FROM t WHERE 1 = 0."],
  ['m', "Comparing a VARCHAR column to a number (`WHERE phone = 5551234`) in MySQL…", ["Is fine and fast", "Converts each value to a number: surprising matches and no index use", "Raises an error", "Compares lengths"], 1, "Always compare strings to string literals."],
  ['o', `SELECT name FROM customers WHERE city = 'London' ORDER BY name;`, ["Ada Lovelace | Alan Turing", "Alan Turing | Ada Lovelace", "Ada Lovelace", "Ada Lovelace | Alan Turing | Grace Hopper"], 0, "Two Londoners."],
  ['o', `SELECT COUNT(*) FROM products WHERE price BETWEEN 39.9 AND 249;`, ["2", "3", "4", "5"], 1, "Inclusive: lamp 39.90, keyboard 119, chair 249."],
  ['o', `SELECT COUNT(*) FROM orders
WHERE status = 'paid' OR status = 'shipped' AND customer_id = 1;`, ["3", "5", "6", "2"], 1, "AND first: (shipped AND customer 1) = 101, 107; plus all paid (102, 106, 108) = 5."],
  ['o', `SELECT COUNT(*) FROM orders
WHERE (status = 'paid' OR status = 'shipped') AND customer_id = 1;`, ["2", "3", "5", "1"], 1, "With parentheses: Ada’s orders 101, 102, 107."],
  ['o', `SELECT name FROM products WHERE name LIKE '%desk%' ORDER BY id;`, ["Standing desk", "Standing desk | Desk lamp", "Desk lamp", "(no rows)"], 1, "SQLite and MySQL’s default collation both match case-insensitively for ASCII."],
  ['o', `SELECT sku FROM products WHERE sku LIKE '___-0004';`, ["MON-0004", "(no rows)", "MON-0004 | KBD-0005", "M-0004"], 0, "Each `_` matches exactly one character."],
  ['o', `SELECT COUNT(*) FROM customers WHERE email = NULL;`, ["0", "1", "6", "NULL"], 0, "`= NULL` is UNKNOWN for every row."],
  ['o', `SELECT COUNT(*) FROM customers WHERE email IS NULL;`, ["0", "1", "5", "6"], 1, "Margaret."],
  ['o', `SELECT COUNT(*) FROM customers WHERE email <> 'ada@example.com';`, ["5", "4", "6", "3"], 1, "Six rows minus Ada minus Margaret (NULL <> … is UNKNOWN) = 4."],
  ['o', `SELECT id FROM orders
WHERE ordered_at >= '2025-07-01' AND ordered_at < '2025-08-01'
ORDER BY id;`, ["104 | 105 | 106", "104 | 105", "105 | 106 | 107", "103 | 104 | 105 | 106"], 0, "The half-open range catches every time on every July day."],
  ['o', `SELECT name FROM employees
WHERE dept = 'Sales' AND NOT salary > 100000
ORDER BY name;`, ["Ines | Kofi", "Lena", "Ines | Kofi | Lena", "(no rows)"], 0, "Lena earns 150000; Ines and Kofi 98000."],
  ['o', `SELECT COUNT(*) FROM products WHERE category NOT IN ('electronics', 'furniture');`, ["2", "3", "5", "7"], 0, "lighting and decor: lamp and pot."],
  ['t', "Explain AND/OR precedence with an example of a real bug and its fix.", "AND binds tighter than OR, so `WHERE status = 'paid' OR status = 'shipped' AND customer_id = 1` means paid orders of anyone OR shipped orders of customer 1. The intent was ‘customer 1’s paid or shipped orders’.\nFix with parentheses `(status = 'paid' OR status = 'shipped') AND customer_id = 1`, or better `status IN ('paid','shipped') AND customer_id = 1`. Rule: whenever AND and OR are mixed, add parentheses."],
  ['t', "Why should date ranges be written as half-open intervals (>= start AND < next_start)?", "BETWEEN is inclusive on both ends; with DATETIME values `BETWEEN '2025-06-01' AND '2025-06-30'` stops at 2025-06-30 00:00:00 and misses the rest of the last day. Writing `'2025-06-30 23:59:59'` breaks with fractional seconds.\nA half-open range `>= '2025-06-01' AND < '2025-07-01'` covers every instant exactly once, chains without gaps or overlaps between periods, and stays sargable so an index on the column can be used."],
  ['t', "What is a sargable predicate? Give two non-sargable examples and their rewrites.", "Sargable (Search ARGument-able) means the predicate compares the bare indexed column with something, so the optimizer can do an index range scan.\n`WHERE YEAR(ordered_at) = 2025` → `WHERE ordered_at >= '2025-01-01' AND ordered_at < '2026-01-01'`. `WHERE price * 1.2 > 120` → `WHERE price > 100`. `WHERE name LIKE '%son'` cannot use a B-tree; consider a reversed-column index or FULLTEXT. Implicit conversions (comparing a VARCHAR to a number) are also non-sargable."],
  ['t', "Explain three-valued logic in WHERE clauses with an example involving `<>`.", "Comparisons can be TRUE, FALSE or UNKNOWN; anything compared with NULL is UNKNOWN. WHERE keeps only TRUE rows.\n`WHERE email <> 'ada@example.com'` drops Ada (FALSE) and also Margaret, whose email is NULL (UNKNOWN), which surprises people. To include NULLs: `WHERE email <> 'ada@example.com' OR email IS NULL`, or in MySQL `NOT (email <=> 'ada@example.com')`."],
  ['t', "How do LIKE wildcards work, and when should you use FULLTEXT instead?", "`%` matches any sequence (including empty), `_` exactly one character; escape them with backslash or an ESCAPE clause to match literally. A pattern with a constant prefix ('Ada%') can use a B-tree range scan; a leading wildcard ('%ada%') must check every row.\nFor searching words in text (product descriptions, articles) use a FULLTEXT index with MATCH … AGAINST, which tokenizes words, ranks relevance and scales; or an external search engine for advanced needs."],
  ['t', "Why can comparing a string column to a number in MySQL be both wrong and slow?", "MySQL converts types implicitly: for `WHERE phone = 5551234` it converts every phone string to a number. Strings like '5551234abc' or '05551234' can match, and the conversion on the column side makes the predicate non-sargable, so the index on phone is ignored and the table is scanned.\nAlways compare with the column’s type: `WHERE phone = '5551234'`. The same applies to joins on columns of different types or collations."],
  ['t', "What is De Morgan’s law and how does it help rewrite WHERE clauses?", "NOT (A AND B) = NOT A OR NOT B, and NOT (A OR B) = NOT A AND NOT B. It lets you push NOT inward to make conditions readable and sometimes index-friendly: `NOT (status = 'paid' OR status = 'shipped')` becomes `status <> 'paid' AND status <> 'shipped'`, i.e. `status NOT IN ('paid','shipped')`.\nWith NULLs, remember that NOT UNKNOWN is still UNKNOWN, so negation never brings back NULL rows."],
  ['t', "WHERE vs HAVING: what is the difference and why does it matter for performance?", "WHERE filters individual rows before grouping; HAVING filters groups after aggregation and may reference aggregates such as COUNT(*) > 2.\nPut every condition that does not depend on an aggregate in WHERE: it reduces rows early, can use indexes, and makes grouping cheaper. HAVING `city = 'London'` works in MySQL but filters after the expensive grouping."],
  ['t', "How does `IN (list)` compare with a chain of ORs, and what happens with a NULL in the list?", "`x IN (a, b, c)` means `x = a OR x = b OR x = c`; MySQL sorts constant lists and uses binary search, and can use an index with multiple range scans, so it is at least as fast and clearer.\nA NULL in the list matters for NOT IN: `x NOT IN (1, NULL)` means `x <> 1 AND x <> NULL`, and the second part is UNKNOWN, so no row is ever returned. With IN, a NULL in the list just never matches."],
  ['t', "Explain how MySQL collations affect WHERE comparisons and how to do a case-sensitive search.", "Each string column has a character set and collation that define how characters compare. MySQL 8’s default utf8mb4_0900_ai_ci ignores case and accents, so `WHERE name = 'ada lovelace'` matches 'Ada Lovelace' and 'é' equals 'e'.\nFor a case-sensitive comparison use a binary or _cs collation: `WHERE name COLLATE utf8mb4_bin = 'Ada'`, or define the column with that collation (useful for tokens or codes). Applying COLLATE to the column in WHERE can prevent index use; prefer a correctly collated column."],
  ['c', "Filter with IN and a range", "Return `name` and `price` of **electronics or decor** products priced **below 100**.", `SELECT name, price, category
FROM products;`, '', `SELECT name, price
FROM products
WHERE category IN ('electronics', 'decor') AND price < 100;`],
  ['c', "Half-open date range", "Return the `id` of every order placed in **June 2025** (any time of day), ordered by id.", `SELECT id, ordered_at
FROM orders
WHERE ordered_at BETWEEN '2025-06-01' AND '2025-06-20'
ORDER BY id;`, '', `SELECT id
FROM orders
WHERE ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01'
ORDER BY id;`, true],
  ['c', "Keep the NULLs", "Return the names of customers whose email is **not** `ada@example.com`, **including** customers with no email.", `SELECT name
FROM customers
WHERE email <> 'ada@example.com';`, '', `SELECT name
FROM customers
WHERE email <> 'ada@example.com' OR email IS NULL;`],
],
};
