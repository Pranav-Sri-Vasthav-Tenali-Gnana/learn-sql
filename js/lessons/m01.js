// Module 01 · Databases & SQL Basics (detailed, MySQL 8)
export default {
'what-is-a-database': {
  min: 14,
  learn: ['Explain why spreadsheets and files break down for shared data', 'Describe tables, rows, columns and keys in the relational model', 'Know what an RDBMS does for you (constraints, transactions, concurrency)', 'Follow a query through the MySQL server: connection, parser, optimizer, InnoDB', 'Understand that SQL is declarative: you say what, the optimizer decides how', 'Run your first statements against MySQL'],
  met: ['Copies of the data', 'Conflicting edits', 'Integrity rules enforced', 'Questions answerable'],
  nodes: {
    sheet: { k: 'doc', x: 130, y: 100, l: 'orders_final_v3.xlsx', i: 'doc', sub: 'emailed around', w: 220 },
    team: { k: 'user', x: 130, y: 300, n: 3, l: 'Sales, Finance, Ops', sub: 'each with a copy' },
    client: { x: 430, y: 100, l: 'Client (app / mysql CLI)', i: 'user', sub: 'sends SQL text', w: 230 },
    parser: { x: 430, y: 230, l: 'Parser', i: 'code', sub: 'syntax + names', w: 170 },
    opt: { x: 700, y: 230, l: 'Optimizer', i: 'brain', sub: 'chooses a plan', w: 180 },
    innodb: { k: 'db', x: 700, y: 380, l: 'InnoDB storage engine', i: 'db', sub: 'pages, indexes, locks, redo log', w: 260, h: 74 },
    tables: { k: 'chips', x: 430, y: 390, w: 250, l: 'TABLES', c: ['customers', 'orders', 'order_items', 'products'] },
    note: { k: 'text', x: 880, y: 90, w: 230, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The spreadsheet', h: 'A business running on a spreadsheet',
      p: ['A small online shop tracks orders in `orders_final_v3.xlsx`. Every row repeats the customer’s name, email and address, the product name and price. Sales keeps one copy, Finance another, Ops a third, all emailed around. On Monday Finance fixes a customer’s email; on Tuesday Sales sends a quote to the old one because their copy never got the fix.', 'Nobody can answer simple questions reliably: “How much did London customers spend in June?” needs someone to merge three files by hand, and two people editing at the same time overwrite each other’s work.'],
      c: ['key', 'Shared, changing data needs one source of truth that many people and programs can read and write safely at the same time.'],
      show: ['sheet', 'team', 'note'], o: { sheet: { s: 'bad' }, team: { s: 'bad', sub: '3 diverging copies' }, note: { t: 'Which email is right? Which copy has the June orders?' } }, f: [['sheet', 'team', 'bad', 'email copies']], m: ['!3', '!weekly', '!0', '!few'] },
    { tag: 'CONCEPT', n: 'Relational model', h: 'Tables, rows, columns and keys',
      p: ['A **relational database** stores data in **tables** (relations). Each table describes one kind of thing: `customers`, `products`, `orders`. Each **row** is one instance (one customer); each **column** is one attribute with a declared type (`email VARCHAR(254)`). A **primary key** (`customers.id`) uniquely identifies every row; a **foreign key** (`orders.customer_id`) points at a row in another table.', 'Facts are stored once, in the table they belong to: the customer’s email lives in one row of `customers`, and every order refers to that customer by id. Fixing the email once fixes it everywhere.'],
      c: ['key', 'One fact, one place. Tables reference each other by keys instead of copying data.'],
      add: ['tables'], o: { sheet: { s: 'dim' }, team: { s: '' }, note: { t: 'customers(id, name, email) ← orders(id, customer_id, ordered_at) ← order_items(order_id, product_id, qty)' } }, f: [], d: ['+ Each fact stored once', '+ Rows linked by keys, not copies'], m: ['+1', '!weekly', '!0', '!few'] },
    { tag: 'THEORY', n: 'Relational model', h: 'Theory: the relational model behind the tables',
      p: ['In 1970 Edgar F. Codd, a researcher at IBM, proposed the **relational model**: store all data as **relations** (what SQL calls tables), each a set of **tuples** (rows) over named **attributes** (columns), and each attribute draws its values from a **domain** (its type: integers, dates, strings of up to 100 characters). Nothing in the model says how the data sits on disk. That separation is the whole point: you describe *what* the data is, and the system decides *how* to store it.',
        'The model comes with **relational algebra**, a small set of operations that take tables and return tables: **selection** σ (keep rows that satisfy a condition, SQL’s WHERE), **projection** π (keep some columns, SQL’s SELECT list), **join** ⋈ (combine rows of two tables that match), **union**, **difference** and **rename**. Because every operation returns a table, operations compose: the output of a join can be filtered, projected and joined again. This *closure* property is why a SQL query can be nested inside another.',
        'SQL is close to the model but not identical. A pure relation is a **set**, so it cannot contain duplicate rows and has no row order. SQL tables and results are **bags** (multisets): duplicates are allowed unless you ask for DISTINCT or declare a key, and order exists only when you write ORDER BY. Keep that difference in mind; it explains DISTINCT, UNION vs UNION ALL, and why “the first row” is meaningless without ORDER BY.'],
      c: ['key', 'Tables are relations, queries are relational algebra: every operation takes tables and returns a table.'],
      table: [['Algebra', 'Symbol', 'SQL'], ['Selection', 'σ', 'WHERE'], ['Projection', 'π', 'SELECT col, …'], ['Join', '⋈', 'JOIN … ON'], ['Union / difference', '∪ / −', 'UNION / EXCEPT']],
      o: { note: { t: 'σ city=London (customers) → SELECT * FROM customers WHERE city = ‘London’' } } },
    { tag: 'CONCEPT', n: 'RDBMS', h: 'What a database server does for you',
      p: ['An **RDBMS** (relational database management system) such as MySQL is a server program that stores the tables and serves many clients at once. It enforces **constraints** (an order cannot point at a customer that does not exist; a price cannot be negative), runs **transactions** (all-or-nothing changes), manages **concurrency** (two clerks updating stock at once both get correct results), and keeps data **durable** (a committed change survives a power cut, thanks to a write-ahead redo log).', 'Applications, BI tools and people all connect to the same server, so there is one truth, with permissions deciding who can see or change what.'],
      c: ['tip', 'Push integrity rules into the database itself; every application then gets them for free.'],
      add: ['client', 'innodb'], o: { team: { s: 'good', sub: 'all connect to one server' }, innodb: { s: 'good' }, note: { t: 'one MySQL server · many clients · constraints · transactions · durability' } }, f: [['team', 'client', 'acc2', 'connect'], ['client', 'innodb', 'good', 'SQL']], m: ['1', '+0', '+all', 'few'] },
    { tag: 'CONCEPT', n: 'Inside MySQL', h: 'Following a query through the server',
      p: ['When a client sends `SELECT name FROM customers WHERE city = ‘London’;`, MySQL’s SQL layer first **parses** it (is the syntax valid, do the table and columns exist, are you allowed to read them). The **optimizer** then considers ways to execute it: scan the whole table, or use an index on `city`? It estimates costs from statistics and picks a **plan**.', 'The executor runs the plan by asking the **storage engine** for rows. In MySQL 8 that is almost always **InnoDB**, which stores tables in 16 KB pages organised as B-trees, caches hot pages in the buffer pool, takes row locks and writes changes to the redo log. Results stream back to the client.'],
      c: ['key', 'MySQL = SQL layer (parser, optimizer, executor) + pluggable storage engine (InnoDB by default).'],
      add: ['parser', 'opt'], o: { parser: { s: 'good' }, opt: { s: 'good', sub: 'index on city? cost?' }, note: { t: 'SELECT name FROM customers WHERE city = ‘London’;' } }, f: [['client', 'parser', 'acc2', 'SQL text'], ['parser', 'opt', 'good', 'parse tree'], ['opt', 'innodb', 'good', 'plan → rows']] },
    { tag: 'CONCEPT', n: 'Declarative', h: 'SQL is declarative: say what, not how',
      p: ['In Python you would write a loop: open the file, read each line, check the city, collect names. In SQL you describe the **result** you want (“names of customers in London”) and the optimizer decides **how** to get it: which index, which join order, which algorithm. The same query keeps working, and often gets faster, when you add an index or the data grows a thousandfold.', 'This is the biggest mental shift for programmers: think in **sets of rows**, not in loops. A query takes tables in and produces a table out.'],
      c: ['tip', 'Think “which rows and columns do I want?”, not “how do I loop over them?”.'],
      o: { opt: { sub: 'decides how' }, note: { t: 'Every query: tables in → one result table out' } } },
    { tag: 'THEORY', n: 'Data independence', h: 'Theory: schema, instance and data independence',
      p: ['Database theory separates the **schema** (the structure: table names, columns, types, keys, constraints) from the **instance** (the rows stored right now). The schema changes rarely and deliberately; the instance changes with every INSERT. When people say “the database design”, they mean the schema.',
        'The classic ANSI/SPARC architecture describes three levels. The **internal** level is physical storage: InnoDB pages of 16 KB, B-tree indexes, files on disk. The **conceptual** level is the logical schema of tables and relationships that you design. The **external** level is what each user or application sees, often through views. Two kinds of **data independence** follow. *Physical* independence: you can add an index, move a table to faster disks or change the row format and no query has to change. *Logical* independence: you can add a column or split a table and, with a view standing in for the old shape, existing queries keep working.',
        'This is the practical reason relational databases outlived the systems before them. In older navigational databases, programs followed pointers from record to record, so reorganising storage broke programs. With SQL you can tune storage for years without touching application code.'],
      c: ['tip', 'Add an index, and every existing query still works, only faster. That is physical data independence.'],
      o: { note: { t: 'external (views, apps) → conceptual (tables, keys) → internal (pages, B-trees, files)' } } },
    { tag: 'SOLUTION', n: 'First statements', h: 'Your first statements in MySQL',
      p: ['Connect with `mysql -u app -p shop` (or a GUI such as MySQL Workbench, DBeaver or DataGrip). `SHOW DATABASES;`, `USE shop;`, `SHOW TABLES;` and `DESCRIBE customers;` explore what exists. `SELECT * FROM customers LIMIT 5;` reads rows. Statements end with `;`. Keywords are case-insensitive; table names may be case-sensitive on Linux, so use lowercase names consistently.', 'In the Playground you can run the same kind of queries right now in your browser; it translates `SHOW TABLES` and `DESCRIBE` for its SQLite engine.'],
      c: ['tip', 'Use lowercase snake_case for tables and columns: it avoids case-sensitivity surprises between Windows, macOS and Linux servers.'],
      o: { tables: { hl: [0] }, note: { t: 'mysql> SHOW TABLES;  DESCRIBE customers;  SELECT * FROM customers LIMIT 5;' } }, m: ['1', '0', 'all', '+any'] },
    { tag: 'CASE', n: 'The shop, fixed', h: 'Case: the same shop on MySQL',
      p: ['The shop moves to MySQL: four tables, one server. Finance’s email fix is a single `UPDATE customers SET email = ... WHERE id = 42;`, visible to Sales immediately. “London revenue in June” is one query joining customers, orders and order items, answered in milliseconds. Two clerks reducing stock at the same moment are serialized by row locks, so stock never goes negative.', 'The spreadsheet still has a role: it becomes an **export** of a query, not the source of truth.'],
      c: ['key', 'The database is the system of record; spreadsheets and reports are views of it.'],
      o: { sheet: { s: 'good', sub: 'now an export' }, team: { s: 'good' }, note: { t: 'UPDATE customers SET email = ‘ada@new.example’ WHERE id = 42;  -- one place, everyone sees it' } }, f: [['innodb', 'sheet', 'good', 'export'], ['team', 'client', 'acc2', '']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: relational databases',
      table: [['Term', 'Meaning'], ['Table', 'Set of rows describing one kind of thing'], ['Row / column', 'One instance / one typed attribute'], ['Primary key', 'Uniquely identifies a row'], ['Foreign key', 'Points at a row in another table'], ['RDBMS', 'Server: constraints, transactions, concurrency, durability'], ['MySQL layers', 'Parser → optimizer → executor → InnoDB'], ['SQL', 'Declarative: describe the result, not the loop']],
      c: ['tip', 'Next: the different kinds of SQL statements, and how MySQL differs from other databases.'],
      o: { note: { t: 'One source of truth, queried declaratively.' } }, m: ['1', '0', 'all', 'any'] },
  ],
  code: { title: 'SQL', src: `-- Connect:  mysql -u root -p
CREATE DATABASE shop CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE shop;

CREATE TABLE customers (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(254) UNIQUE,
  city       VARCHAR(80),
  joined_at  DATE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE orders (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id  INT UNSIGNED NOT NULL,
  ordered_at   DATETIME NOT NULL,
  status       ENUM('pending','paid','shipped','cancelled') NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB;

INSERT INTO customers (name, email, city, joined_at) VALUES
  ('Ada Lovelace', 'ada@example.com', 'London', '2025-01-14'),
  ('Grace Hopper', 'grace@example.com', 'New York', '2025-02-03');

INSERT INTO orders (customer_id, ordered_at, status) VALUES
  (1, '2025-06-01 10:15:00', 'shipped'),
  (1, '2025-06-20 18:40:00', 'paid');

SHOW TABLES;
DESCRIBE customers;
SELECT * FROM customers;

-- One fact, one place: fix the email once
UPDATE customers SET email = 'ada@new.example' WHERE id = 1;

-- The database refuses broken references:
INSERT INTO orders (customer_id, ordered_at, status) VALUES (999, NOW(), 'paid');
-- ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails` },
  quiz: [
    ['What does a foreign key do?', ['Encrypts a column', 'Points at a row in another table and prevents references to missing rows', 'Makes a column unique'], 1, 'orders.customer_id must match an existing customers.id.'],
    ['In MySQL, which component decides whether to use an index?', ['The parser', 'The optimizer', 'The client'], 1, 'It estimates costs and picks a plan.'],
    ['What does “SQL is declarative” mean?', ['You write loops', 'You describe the result; the database chooses how to compute it', 'SQL has no syntax'], 1, 'Think in sets, not loops.'],
  ],
},

'sql-types-dialects': {
  min: 16,
  learn: ['Classify statements into DDL, DML, DQL, DCL and TCL', 'Know which statements auto-commit in MySQL', 'Compare MySQL, PostgreSQL, SQL Server, Oracle and SQLite', 'Recognise dialect differences: limits, auto-increment, upserts, quoting, types', 'Write portable SQL where it matters', 'Know which dialect this course and its playground use'],
  met: ['Statement kinds', 'Portable queries', 'Dialect surprises', 'Engines compared'],
  nodes: {
    ddl: { x: 150, y: 70, l: 'DDL', i: 'grid', sub: 'CREATE · ALTER · DROP · TRUNCATE', w: 260 },
    dml: { x: 150, y: 170, l: 'DML', i: 'code', sub: 'INSERT · UPDATE · DELETE', w: 230 },
    dql: { x: 150, y: 270, l: 'DQL', i: 'search', sub: 'SELECT', w: 160 },
    dcl: { x: 150, y: 370, l: 'DCL', i: 'lock', sub: 'GRANT · REVOKE', w: 190 },
    tcl: { x: 150, y: 470, l: 'TCL', i: 'clock', sub: 'START TRANSACTION · COMMIT · ROLLBACK', w: 290 },
    std: { x: 560, y: 70, l: 'ISO SQL standard', i: 'doc', sub: 'SQL-92 … SQL:2023', w: 220 },
    dialects: { k: 'chips', x: 560, y: 250, w: 340, l: 'DIALECTS', c: ['MySQL / MariaDB', 'PostgreSQL', 'SQL Server (T-SQL)', 'Oracle (PL/SQL)', 'SQLite'] },
    note: { k: 'text', x: 600, y: 420, w: 420, l: 'COMPARE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Many kinds', h: '“SQL” is several languages in one',
      p: ['People say “SQL” for everything from `SELECT name FROM customers` to `CREATE TABLE`, `GRANT SELECT ON shop.* TO analyst` and `ROLLBACK`. These statements do very different jobs: describe structure, change data, read data, control access, and group changes into transactions. Knowing the categories helps you read documentation, reason about permissions, and avoid surprises such as a DDL statement silently committing your open transaction.', 'There is a second sense of “types of SQL”: **dialects**. MySQL, PostgreSQL, SQL Server, Oracle and SQLite all speak SQL, but not exactly the same SQL.'],
      c: ['key', 'Two axes: what a statement does (sublanguage) and which database speaks it (dialect).'],
      show: ['ddl', 'dml', 'dql', 'dcl', 'tcl', 'note'], o: { note: { t: 'CREATE TABLE … · INSERT … · SELECT … · GRANT … · COMMIT' } }, m: ['5', '?', '?', '0'] },
    { tag: 'CONCEPT', n: 'DDL', h: 'DDL: Data Definition Language',
      p: ['DDL defines **structure**: `CREATE DATABASE`, `CREATE TABLE`, `ALTER TABLE ... ADD COLUMN`, `CREATE INDEX`, `DROP TABLE`, `TRUNCATE TABLE`, `RENAME TABLE`. It changes the schema (the data dictionary), not individual rows.', 'Important MySQL behaviour: DDL statements cause an **implicit commit**. If you run `START TRANSACTION; UPDATE ...; ALTER TABLE ...; ROLLBACK;`, the UPDATE was already committed by the ALTER and the ROLLBACK cannot undo it. PostgreSQL, by contrast, supports transactional DDL. Also, `TRUNCATE` is DDL in MySQL: it drops and recreates the table quickly, cannot be rolled back, and resets AUTO_INCREMENT.'],
      c: ['warn', 'In MySQL, DDL implicitly commits any open transaction. Never mix DDL into a transaction you might roll back.'],
      o: { ddl: { s: 'good' }, note: { t: 'ALTER TABLE customers ADD COLUMN phone VARCHAR(30);  -- implicit COMMIT in MySQL' } } },
    { tag: 'CONCEPT', n: 'DML & DQL', h: 'DML and DQL: changing and reading rows',
      p: ['**DML** (Data Manipulation Language) changes rows: `INSERT`, `UPDATE`, `DELETE`, plus MySQL’s `REPLACE` and `INSERT ... ON DUPLICATE KEY UPDATE`. DML runs inside transactions and can be rolled back. **DQL** (Data Query Language) is `SELECT`, which reads without changing anything. Many textbooks fold SELECT into DML; the distinction matters mainly for permissions (read-only users get SELECT only).', 'Most of this course is DQL: filtering, joins, grouping, subqueries, window functions.'],
      c: ['tip', 'Analysts and reporting tools usually need only DQL rights (SELECT), never DML.'],
      o: { dml: { s: 'good' }, dql: { s: 'good' }, note: { t: 'UPDATE products SET price = 449 WHERE id = 1;  ·  SELECT * FROM products;' } } },
    { tag: 'CONCEPT', n: 'DCL & TCL', h: 'DCL and TCL: permissions and transactions',
      p: ['**DCL** (Data Control Language) manages access: `CREATE USER`, `GRANT SELECT, INSERT ON shop.orders TO ‘app’@‘%’`, `REVOKE`, and in MySQL 8 roles (`CREATE ROLE`, `GRANT role TO user`). **TCL** (Transaction Control Language) groups statements into atomic units: `START TRANSACTION` (or `BEGIN`), `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `SET autocommit = 0`.', 'MySQL runs with **autocommit on** by default: every statement outside an explicit transaction commits immediately.'],
      c: ['warn', 'With autocommit on, an UPDATE without a WHERE clause is permanent the moment it finishes.'],
      o: { dcl: { s: 'good' }, tcl: { s: 'good' }, note: { t: 'GRANT SELECT ON shop.* TO ‘analyst’@‘%’;  START TRANSACTION; … COMMIT;' } }, m: ['+5 known', '?', '?', '0'] },
    { tag: 'CONCEPT', n: 'Dialects', h: 'One standard, many dialects',
      p: ['The ISO/IEC SQL standard (SQL-92, SQL:1999 with recursive queries, SQL:2003 with window functions, up to SQL:2023 with JSON and property graphs) defines a common core. Every database implements most of the core, skips some parts, and adds extensions: **MySQL** (and its fork MariaDB), **PostgreSQL**, **Microsoft SQL Server** (T-SQL), **Oracle** (with PL/SQL for procedures) and **SQLite** (embedded, a single file, used in phones and browsers).', 'Basic `SELECT ... FROM ... WHERE ... JOIN ... GROUP BY ... ORDER BY` is portable. Differences show up in limits/pagination, auto-generated ids, upserts, string functions, date handling, quoting, data types and procedural code.'],
      c: ['key', 'Core querying is portable; DDL details, functions and procedural code are dialect-specific.'],
      add: ['std', 'dialects'], o: { std: { s: 'good' }, note: { t: 'standard core ≈ portable · extensions ≈ dialect-specific' } }, f: [['std', 'dialects', 'good', 'implement + extend']], m: ['5 known', '+core', '?', '+5'] },
    { tag: 'THEORY', n: 'History', h: 'Theory: how SQL became a standard',
      p: ['SQL began as **SEQUEL** (Structured English Query Language), designed at IBM in 1974 by Donald Chamberlin and Raymond Boyce for System R, the research prototype that proved Codd’s relational model could be fast. The name was shortened to SQL for trademark reasons, which is why both “ess-cue-ell” and “sequel” are correct pronunciations. Relational Software (later Oracle) shipped the first commercial SQL database in 1979, IBM followed with SQL/DS and DB2.',
        'ANSI standardised SQL in 1986 and ISO in 1987. The milestones you still feel today: **SQL-92** (outer joins, CASE, the JOIN syntax, isolation levels), **SQL:1999** (recursive CTEs, triggers, roles, Boolean type), **SQL:2003** (window functions, MERGE, sequences), **SQL:2011** (temporal tables), **SQL:2016** (JSON functions, row pattern matching) and **SQL:2023** (a native JSON type and property-graph queries, SQL/PGQ).',
        'The standard defines a mandatory **Core SQL** plus many optional features, and no product implements all of it. Vendors also added features before the standard existed (MySQL’s LIMIT, SQL Server’s TOP, Oracle’s ROWNUM) and kept them for compatibility afterwards. That is where dialects come from: the shared core is large, the edges differ. When you learn SQL, learn the standard idea first, then the dialect spelling.'],
      c: ['key', 'Standard SQL is the shared core; dialects are older vendor features that stayed for compatibility.'],
      table: [['Version', 'Big additions'], ['SQL-92', 'JOIN syntax, outer joins, CASE, isolation levels'], ['SQL:1999', 'recursive CTEs, triggers, roles'], ['SQL:2003', 'window functions, MERGE'], ['SQL:2016', 'JSON functions'], ['SQL:2023', 'JSON type, property graphs']],
      o: { note: { t: 'SEQUEL (1974) → ANSI SQL-86 → SQL-92 → SQL:1999 → SQL:2003 → … → SQL:2023' } } },
    { tag: 'CASE', n: 'Side by side', h: 'The differences you will actually hit',
      p: ['**First 10 rows**: MySQL/PostgreSQL/SQLite `LIMIT 10`; SQL Server `SELECT TOP 10` or `OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY`; Oracle `FETCH FIRST 10 ROWS ONLY` (12c+). **Auto ids**: MySQL `AUTO_INCREMENT`; PostgreSQL `GENERATED ALWAYS AS IDENTITY` (or `SERIAL`); SQL Server `IDENTITY(1,1)`; Oracle identity columns or sequences; SQLite `INTEGER PRIMARY KEY`. **Upsert**: MySQL `INSERT ... ON DUPLICATE KEY UPDATE`; PostgreSQL/SQLite `ON CONFLICT ... DO UPDATE`; SQL Server/Oracle `MERGE`.', '**Quoting identifiers**: MySQL uses backticks `` `order` ``; standard SQL, PostgreSQL and Oracle use double quotes; SQL Server uses `[order]`. **Strings**: MySQL `CONCAT(a, b)` (`||` means OR by default!); PostgreSQL/Oracle/SQLite `a || b`; SQL Server `a + b`. **Booleans**: MySQL `BOOLEAN` is `TINYINT(1)`; PostgreSQL has a real boolean. **FULL OUTER JOIN** is missing in MySQL (emulate with UNION).'],
      c: ['warn', 'In MySQL, `a || b` is logical OR unless PIPES_AS_CONCAT is set. Use CONCAT() for strings.'],
      add: [], o: { dialects: { hl: [0] }, note: { t: 'LIMIT 10 · TOP 10 · FETCH FIRST 10 ROWS ONLY  |  AUTO_INCREMENT · IDENTITY · SERIAL' } }, m: ['5 known', 'core', '+8 listed', '5'] },
    { tag: 'CASE', n: 'Choosing', h: 'Case: where each dialect shines',
      p: ['**MySQL**: the most widely deployed open-source database for web apps (WordPress, many SaaS products), simple to operate, excellent read performance, mature replication; managed as Amazon RDS/Aurora MySQL, Cloud SQL, Azure Database for MySQL. **PostgreSQL**: richest standards support and extensions (PostGIS, pgvector), transactional DDL. **SQL Server**: Microsoft ecosystems, strong BI tooling. **Oracle**: large enterprises, advanced features, licensing costs. **SQLite**: embedded in apps, phones, browsers and tests, no server at all.', 'Skills transfer: once you understand joins, grouping, indexes and transactions in one, learning another is mostly syntax.'],
      c: ['tip', 'Learn concepts once; look up dialect syntax when you switch databases.'],
      o: { dialects: { hl: [0, 1, 2, 3, 4] }, note: { t: 'web apps → MySQL · extensions → PostgreSQL · Microsoft → SQL Server · enterprise → Oracle · embedded → SQLite' } } },
    { tag: 'SOLUTION', n: 'This course', h: 'What this course and its playground use',
      p: ['All lessons use **MySQL 8** syntax (InnoDB, `AUTO_INCREMENT`, backticks, `LIMIT`, `ON DUPLICATE KEY UPDATE`, `DATE_FORMAT`). When another dialect does something notably differently, the lesson says so.', 'The Playground runs **SQLite** compiled to WebAssembly in your browser, because no MySQL build runs inside a web page. Core queries behave the same; the Playground translates common MySQL-only syntax (`AUTO_INCREMENT`, `ENGINE=InnoDB`, `SHOW TABLES`, `DESCRIBE`, `START TRANSACTION`) and adds MySQL-style functions such as `NOW()`, `DATE_FORMAT()` and `DATEDIFF()`, showing exactly what it changed. For full MySQL behaviour (locking, EXPLAIN format, stored procedures), use a local MySQL server; the code tabs are written for it.'],
      c: ['key', 'Lessons = MySQL 8. Playground = SQLite with a MySQL translation layer. Code tabs = run them on real MySQL.'],
      o: { dialects: { hl: [0, 4] }, note: { t: 'docker run -d --name mysql -e MYSQL_ROOT_PASSWORD=dev -p 3306:3306 mysql:8.4' } }, m: ['5 known', 'core', '8 listed', '5'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: kinds of SQL',
      table: [['Kind', 'Statements', 'MySQL note'], ['DDL', 'CREATE, ALTER, DROP, TRUNCATE', 'Implicit commit'], ['DML', 'INSERT, UPDATE, DELETE, REPLACE', 'Transactional (InnoDB)'], ['DQL', 'SELECT', 'Read-only'], ['DCL', 'CREATE USER, GRANT, REVOKE, roles', 'Per user@host'], ['TCL', 'START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT', 'autocommit=1 by default'], ['Dialects', 'MySQL, PostgreSQL, SQL Server, Oracle, SQLite', 'LIMIT, AUTO_INCREMENT, backticks, CONCAT']],
      c: ['tip', 'Next: SELECT in depth.'],
      o: { note: { t: 'Know the category, know the dialect.' } }, m: ['5 known', 'core', '8 listed', '5'] },
  ],
  code: { title: 'SQL', src: `-- DDL: structure (implicit commit in MySQL)
CREATE TABLE coupons (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(20) NOT NULL UNIQUE,
  percent_off TINYINT UNSIGNED NOT NULL CHECK (percent_off BETWEEN 1 AND 90)
) ENGINE=InnoDB;
ALTER TABLE coupons ADD COLUMN expires_at DATE NULL;

-- DML: change rows (MySQL upsert)
INSERT INTO coupons (code, percent_off) VALUES ('WELCOME10', 10)
  ON DUPLICATE KEY UPDATE percent_off = VALUES(percent_off);
UPDATE coupons SET expires_at = '2026-12-31' WHERE code = 'WELCOME10';

-- DQL: read
SELECT code, percent_off FROM coupons ORDER BY percent_off DESC LIMIT 10;

-- DCL: access control
CREATE USER 'analyst'@'%' IDENTIFIED BY 'change-me';
GRANT SELECT ON shop.* TO 'analyst'@'%';

-- TCL: transactions
START TRANSACTION;
UPDATE coupons SET percent_off = 15 WHERE code = 'WELCOME10';
SAVEPOINT before_delete;
DELETE FROM coupons WHERE code = 'WELCOME10';
ROLLBACK TO SAVEPOINT before_delete;   -- undo only the delete
COMMIT;

-- Same intent, different dialects ------------------------------------------
-- First 10 rows:   MySQL/PostgreSQL/SQLite  ... LIMIT 10
--                  SQL Server               SELECT TOP 10 ...
--                  Oracle 12c+              ... FETCH FIRST 10 ROWS ONLY
-- Auto id:         MySQL     id INT AUTO_INCREMENT PRIMARY KEY
--                  Postgres  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY
--                  SQL Srv   id INT IDENTITY(1,1) PRIMARY KEY
-- Upsert:          MySQL     INSERT ... ON DUPLICATE KEY UPDATE ...
--                  Postgres  INSERT ... ON CONFLICT (code) DO UPDATE SET ...
--                  SQL Srv / Oracle  MERGE INTO ... USING ...
-- Quote a name:    MySQL \`order\` · standard/Postgres/Oracle "order" · SQL Server [order]
-- Concatenate:     MySQL CONCAT(a, b) · Postgres/Oracle/SQLite a || b · SQL Server a + b` },
  quiz: [
    ['Which category is GRANT?', ['DDL', 'DCL', 'TCL'], 1, 'Data Control Language manages permissions.'],
    ['In MySQL you START TRANSACTION, UPDATE, then ALTER TABLE, then ROLLBACK. What happens to the UPDATE?', ['Rolled back', 'Already committed by the ALTER (implicit commit)', 'Error'], 1, 'DDL implicitly commits in MySQL.'],
    ['How do you get the first 10 rows in SQL Server?', ['LIMIT 10', 'SELECT TOP 10 … (or OFFSET/FETCH)', 'ROWNUM <= 10 only'], 1, 'LIMIT is MySQL/PostgreSQL/SQLite syntax.'],
  ],
},

'select-basics': {
  min: 14,
  learn: ['Read columns and expressions with SELECT', 'Name output columns with aliases', 'Remove duplicates with DISTINCT', 'Sort with ORDER BY, including multiple keys and NULL placement', 'Page through results with LIMIT and OFFSET', 'Avoid SELECT * in application code'],
  met: ['Columns returned', 'Rows returned', 'Bytes sent', 'Deterministic order'],
  nodes: {
    tbl: { k: 'chips', x: 200, y: 140, w: 330, l: 'products (7 rows × 5 columns)', c: ['id', 'sku', 'name', 'category', 'price'] },
    q: { x: 560, y: 70, l: 'SELECT', i: 'search', sub: 'projection', w: 170 },
    sort: { x: 560, y: 200, l: 'ORDER BY', i: 'layers', sub: 'sort', w: 170 },
    lim: { x: 560, y: 330, l: 'LIMIT', i: 'cut', sub: 'take N', w: 150 },
    res: { k: 'chips', x: 880, y: 200, w: 230, l: 'RESULT', c: ['name', 'price_with_vat'] },
    note: { k: 'text', x: 330, y: 440, w: 560, l: 'QUERY', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The table', h: 'A table of products',
      p: ['The `products` table has 7 rows and 5 columns: `id`, `sku`, `name`, `category`, `price`. A product page needs only names and prices, a category menu needs only distinct categories, and the homepage shows the three most expensive items. Each of these is one SELECT.', 'Every SELECT takes a table in and produces a new result table: some columns (projection), some rows (filtering, sorting, limiting).'],
      c: ['key', 'A SELECT result is itself a table: columns you choose, rows that qualify.'],
      show: ['tbl', 'note'], o: { note: { t: 'SELECT * FROM products;  -- 7 rows × 5 columns' } }, m: ['5', '7', '~1 KB', '!no'] },
    { tag: 'CONCEPT', n: 'Projection', h: 'Choosing columns and expressions',
      p: ['`SELECT name, price FROM products;` returns just two columns. You can compute expressions: `SELECT name, price * 1.20 AS price_with_vat FROM products;`. The `AS` keyword gives the output column a name (an **alias**); without it, MySQL names the column after the expression text.', 'Functions work too: `UPPER(name)`, `ROUND(price * 1.20, 2)`, `CONCAT(sku, ‘ – ’, name)`. Aliases with spaces need backticks in MySQL: `` AS `Price incl. VAT` ``.'],
      c: ['tip', 'Always alias computed columns; client code reads columns by name.'],
      add: ['q', 'res'], o: { tbl: { hl: [2, 4] }, q: { s: 'good' }, note: { t: 'SELECT name, ROUND(price * 1.20, 2) AS price_with_vat FROM products;' } }, f: [['tbl', 'q', 'good', 'name, price'], ['q', 'res', 'good', 'project']], m: ['+2', '7', '+300 B', 'no'] },
    { tag: 'PROBLEM', n: 'SELECT *', h: 'Why SELECT * hurts in applications',
      p: ['`SELECT *` is great for exploring, risky in code. It sends columns you do not need (imagine a 2 MB `description` TEXT column), prevents covering-index optimisations, and silently changes when someone adds or reorders columns: code reading columns by position breaks, and a new `cost_price` column leaks into an API response.', 'In application queries, list the columns you need.'],
      c: ['warn', 'SELECT * in production code couples you to the table’s current shape and wastes I/O.'],
      o: { tbl: { hl: [0, 1, 2, 3, 4] }, res: { c: ['id', 'sku', 'name', 'category', 'price', '+ new columns…'], bad: [5] }, note: { t: 'SELECT * → every column, including ones added next year' } }, m: ['!all', '7', '!grows', 'no'] },
    { tag: 'THEORY', n: 'Projection', h: 'Theory: SELECT is projection, and it runs late',
      p: ['The SELECT list performs **projection**: from every row that survived FROM and WHERE, it computes the output columns. Those can be stored columns, expressions (`price * 1.2`), function calls, constants or subqueries. Each output column gets a name, either the expression text or the **alias** you give with AS. The result is itself a table with no name, which is why it can feed another query.',
        'Although SELECT is written first, it is evaluated almost last: FROM → WHERE → GROUP BY → HAVING → **SELECT** → ORDER BY → LIMIT. That explains a rule that surprises beginners: `SELECT price * 1.2 AS gross FROM products WHERE gross > 100` fails with “Unknown column ‘gross’ in ‘where clause’”, because WHERE runs before the alias exists. ORDER BY runs after SELECT, so `ORDER BY gross` works. MySQL also lets you use aliases in GROUP BY and HAVING as an extension; standard SQL and PostgreSQL are stricter about HAVING.',
        'SQL results are **bags**: projection keeps duplicates. `SELECT city FROM customers` returns London twice. That is deliberate, because removing duplicates costs a sort or a hash, and often you want the duplicates (to count them, for example). You pay for uniqueness only when you ask for it with DISTINCT.'],
      c: ['warn', 'You cannot use a SELECT alias in WHERE: WHERE runs before SELECT. Repeat the expression or use a derived table.'],
      o: { note: { t: 'FROM → WHERE → GROUP BY → HAVING → SELECT (aliases born here) → ORDER BY → LIMIT' } } },
    { tag: 'SOLUTION', n: 'DISTINCT', h: 'DISTINCT: unique rows',
      p: ['`SELECT DISTINCT category FROM products;` returns each category once: furniture, lighting, electronics, decor. DISTINCT applies to the **whole selected row**: `SELECT DISTINCT category, price` returns unique (category, price) pairs, not unique categories.', 'DISTINCT requires the database to sort or hash the results to find duplicates, so it costs work on large results. If you find yourself adding DISTINCT to “fix” duplicate rows after a join, the join is probably wrong (module 04 explains fan-out).'],
      c: ['warn', 'DISTINCT as a band-aid for duplicate join rows hides a bug. Fix the join instead.'],
      o: { tbl: { hl: [3] }, res: { c: ['furniture', 'lighting', 'electronics', 'decor'] }, note: { t: 'SELECT DISTINCT category FROM products;  -- 4 rows' } }, m: ['1', '+4', 'small', 'no'] },
    { tag: 'CONCEPT', n: 'No order', h: 'Without ORDER BY, order is not guaranteed',
      p: ['A table is a **set**: rows have no inherent order. Without `ORDER BY`, MySQL returns rows in whatever order the chosen plan produces, often primary-key order for InnoDB scans, but a different index, a parallel read or a newer version can change it. Code that assumes “the first row is the newest” works until it does not.', 'If order matters, say so with `ORDER BY`.'],
      c: ['key', 'No ORDER BY = no promised order. Ever.'],
      add: ['sort'], o: { sort: { s: 'hot', sub: 'missing' }, note: { t: 'SELECT name FROM products;  -- order depends on the plan, not on you' } } },
    { tag: 'SOLUTION', n: 'ORDER BY', h: 'Sorting with ORDER BY',
      p: ['`ORDER BY price DESC, name ASC` sorts by price high to low, then by name for ties. You can sort by aliases (`ORDER BY price_with_vat`) and expressions. In MySQL, NULLs sort **first** in ascending order and last in descending; to push NULLs last in ascending order use `ORDER BY email IS NULL, email`.', 'Always add a unique tie-breaker (usually `id`) when results are paginated, so ties never shuffle between pages.'],
      c: ['tip', 'Make sorts deterministic: end ORDER BY with a unique column such as id.'],
      o: { sort: { s: 'good', sub: 'price DESC, id' }, note: { t: 'SELECT name, price FROM products ORDER BY price DESC, id;' } }, f: [['q', 'sort', 'good', 'rows'], ['sort', 'res', 'good', 'sorted']], m: ['2', '7', 'small', '+yes'] },
    { tag: 'SOLUTION', n: 'LIMIT', h: 'LIMIT and OFFSET',
      p: ['`... ORDER BY price DESC, id LIMIT 3` returns the three most expensive products. `LIMIT 3 OFFSET 6` (or MySQL’s `LIMIT 6, 3`) skips six rows and returns the next three: page 3 of 3-per-page. LIMIT without ORDER BY returns an arbitrary subset.', 'OFFSET still reads and discards the skipped rows, so deep pages get slow on big tables; module 08 shows keyset pagination (`WHERE id > last_seen`).'],
      c: ['warn', 'LIMIT without ORDER BY returns “some” rows, not “the first” rows.'],
      add: ['lim'], o: { lim: { s: 'good' }, res: { c: ['Standing desk 499', '27" monitor 329', 'Office chair 249'] }, note: { t: 'SELECT name, price FROM products ORDER BY price DESC, id LIMIT 3;' } }, f: [['q', 'sort', 'good', ''], ['sort', 'lim', 'good', 'sorted'], ['lim', 'res', 'good', 'top 3']], m: ['2', '+3', '+tiny', 'yes'] },
    { tag: 'THEORY', n: 'How sorting runs', h: 'Theory: what ORDER BY and LIMIT cost',
      p: ['Sorting n rows costs about n·log n comparisons. MySQL either reads rows already in order from an index (no sort at all; EXPLAIN shows nothing special) or sorts them itself, which EXPLAIN reports as **Using filesort**. Despite the name, a filesort happens in memory when the rows fit in `sort_buffer_size` and spills to temporary files on disk only when they do not.',
        'With `ORDER BY … LIMIT 10`, MySQL can use a **top-N** strategy: it keeps only the best 10 rows seen so far in a small priority queue instead of sorting everything. That makes “the 10 most expensive products” cheap even on a big table. OFFSET is different: `LIMIT 20 OFFSET 100000` still produces and discards 100,000 rows before returning 20, so deep pages get slower and slower.',
        'The fix for deep pagination is **keyset (seek) pagination**: remember the last row of the previous page and continue after it, `WHERE (price, id) > (39.90, 3) ORDER BY price, id LIMIT 20`. With an index on (price, id) every page costs the same. Also note the tie rule: if ORDER BY columns are not unique, rows with equal values can come back in any order, and LIMIT may pick different ones on different runs. Always add a unique tie-breaker such as the primary key.'],
      c: ['tip', 'Deep OFFSET pages are slow; paginate with WHERE (sort_col, id) > (last values) instead. Always end ORDER BY with a unique column.'],
      o: { note: { t: 'ORDER BY price DESC, id LIMIT 10 → top-N heap; OFFSET 100000 → reads and discards 100k rows' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: SELECT basics',
      table: [['Clause', 'Purpose'], ['`SELECT col, expr AS alias`', 'Choose and compute columns'], ['`SELECT *`', 'Exploration only'], ['`DISTINCT`', 'Unique rows (whole row)'], ['`ORDER BY a DESC, id`', 'Deterministic sort'], ['NULLs in MySQL', 'First in ASC, last in DESC'], ['`LIMIT n OFFSET m`', 'Take a slice (after sorting)']],
      c: ['tip', 'Next: filtering rows with WHERE.'],
      o: { note: { t: 'Choose columns, sort deterministically, then limit.' } }, m: ['2', '3', 'tiny', 'yes'] },
  ],
  code: { title: 'SQL', src: `SELECT * FROM products;                                -- explore only

SELECT name,
       price,
       ROUND(price * 1.20, 2)            AS price_with_vat,
       CONCAT(sku, ' - ', UPPER(name))   AS label
FROM products;

SELECT DISTINCT category FROM products ORDER BY category;

-- Most expensive first; id breaks ties deterministically
SELECT name, price
FROM products
ORDER BY price DESC, id
LIMIT 3;

-- Page 2 with 3 rows per page
SELECT name, price
FROM products
ORDER BY price DESC, id
LIMIT 3 OFFSET 3;          -- MySQL also accepts: LIMIT 3, 3

-- NULLs last in ascending order (MySQL puts NULLs first by default)
SELECT name, email
FROM customers
ORDER BY email IS NULL, email;` },
  quiz: [
    ['What does `SELECT DISTINCT category, price` return?', ['Unique categories', 'Unique (category, price) combinations', 'An error'], 1, 'DISTINCT applies to the whole selected row.'],
    ['Without ORDER BY, rows come back…', ['In insertion order, guaranteed', 'In an order that is not guaranteed', 'Sorted by primary key, guaranteed'], 1, 'Order is a property of the plan, not of the table.'],
    ['Where do NULLs sort in MySQL with ORDER BY col ASC?', ['Last', 'First', 'Randomly'], 1, 'Use ORDER BY col IS NULL, col to put them last.'],
  ],
},

'where-filtering': {
  min: 15,
  learn: ['Filter rows with WHERE and comparison operators', 'Combine conditions with AND, OR, NOT and parentheses', 'Use IN, BETWEEN, LIKE and IS NULL correctly', 'Understand the logical order in which a query is evaluated', 'Know why you cannot use a SELECT alias in WHERE', 'Write filters that can use indexes'],
  met: ['Rows scanned', 'Rows returned', 'Logic bugs', 'Index usable'],
  nodes: {
    from: { x: 130, y: 90, l: '1 FROM / JOIN', i: 'grid', sub: 'which rows exist', w: 190 },
    where: { x: 130, y: 200, l: '2 WHERE', i: 'filter', sub: 'keep matching rows', w: 190 },
    group: { x: 130, y: 310, l: '3 GROUP BY / HAVING', i: 'layers', sub: 'group, filter groups', w: 230 },
    select: { x: 130, y: 420, l: '4 SELECT', i: 'search', sub: 'compute columns, aliases', w: 220 },
    order: { x: 470, y: 420, l: '5 ORDER BY · LIMIT', i: 'cut', sub: 'sort, slice', w: 210 },
    rows: { k: 'chips', x: 640, y: 150, w: 320, l: 'orders.status', c: ['shipped', 'paid', 'shipped', 'cancelled', 'pending', 'paid', 'shipped', 'paid'] },
    note: { k: 'text', x: 700, y: 330, w: 380, l: 'WHERE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Only some rows matter',
      p: ['The finance team wants orders that are paid or shipped, placed in June 2025, by customers in London. The `orders` table has millions of rows; the answer needs a few hundred. `WHERE` is how you tell MySQL which rows to keep.', 'Filtering early matters twice: the result is correct, and the database can skip most of the table if an index matches the condition.'],
      c: ['key', 'WHERE keeps rows for which the condition is TRUE. Not FALSE, and not UNKNOWN.'],
      show: ['rows', 'note'], o: { note: { t: 'paid or shipped · June 2025 · London customers' } }, m: ['!all', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Comparisons', h: 'Comparison operators',
      p: ['`=`, `<>` (or `!=`), `<`, `<=`, `>`, `>=` compare values: `WHERE status = ‘paid’`, `WHERE price >= 100`. Strings compare according to the column’s **collation**: with MySQL’s default `utf8mb4_0900_ai_ci`, comparisons are accent- and case-insensitive, so `‘ADA’ = ‘ada’` is true. Dates compare chronologically when stored as `DATE`/`DATETIME`.', 'Quote strings with single quotes. Double quotes also work in MySQL by default, but they mean identifiers in standard SQL, so stick to single quotes.'],
      c: ['tip', 'MySQL’s default collation is case-insensitive: WHERE email = ‘ADA@X.COM’ matches ada@x.com.'],
      o: { rows: { hl: [1, 5, 7] }, note: { t: 'WHERE status = ‘paid’  → 3 rows' } }, m: ['all', '3', '0', '?'] },
    { tag: 'PROBLEM', n: 'AND/OR', h: 'AND binds tighter than OR',
      p: ['A first attempt: `WHERE status = ‘paid’ OR status = ‘shipped’ AND ordered_at >= ‘2025-06-01’`. Because **AND has higher precedence than OR**, MySQL reads it as `status = ‘paid’ OR (status = ‘shipped’ AND ordered_at >= ...)`: every paid order from any date is included. The report overstates June revenue.', 'This is one of the most common SQL logic bugs, and it never raises an error.'],
      c: ['warn', 'Mixing AND and OR without parentheses is a bug waiting to happen.'],
      o: { rows: { hl: [0, 1, 2, 5, 6, 7], bad: [1, 5] }, note: { t: 'paid OR (shipped AND June)  ← paid orders from any month leak in' } }, m: ['all', '!too many', '!1', '?'] },
    { tag: 'SOLUTION', n: 'Parentheses & IN', h: 'Parentheses, IN and BETWEEN',
      p: ['Make intent explicit: `WHERE (status = ‘paid’ OR status = ‘shipped’) AND ordered_at >= ‘2025-06-01’`. Shorter and clearer: `WHERE status IN (‘paid’, ‘shipped’)`. For ranges, `BETWEEN a AND b` is inclusive at both ends.', 'For datetimes, prefer half-open ranges: `ordered_at >= ‘2025-06-01’ AND ordered_at < ‘2025-07-01’`. `BETWEEN ‘2025-06-01’ AND ‘2025-06-30’` misses everything after midnight on June 30, because ‘2025-06-30’ means 00:00:00.'],
      c: ['key', 'Dates: use >= start AND < next_start. BETWEEN with DATETIME silently drops the last day.'],
      o: { rows: { hl: [0, 1, 2], bad: [] }, note: { t: 'WHERE status IN (‘paid’,‘shipped’) AND ordered_at >= ‘2025-06-01’ AND ordered_at < ‘2025-07-01’' } }, m: ['all', '+3', '+0', '?'] },
    { tag: 'SOLUTION', n: 'LIKE & NULL', h: 'LIKE patterns and IS NULL',
      p: ['`LIKE` matches patterns: `%` = any sequence, `_` = exactly one character. `WHERE name LIKE ‘Ada%’` finds names starting with Ada; `LIKE ‘%desk%’` finds “desk” anywhere (case-insensitive under the default collation). To match a literal `%` or `_`, escape it: `LIKE ‘50\\%%’`.', 'Missing values are `NULL`, and `NULL` is not equal to anything, not even NULL. `WHERE email = NULL` returns nothing; you must write `WHERE email IS NULL` / `IS NOT NULL`. The NULL lesson in module 02 goes deeper.'],
      c: ['warn', '`= NULL` is never true. Use IS NULL.'],
      o: { note: { t: 'WHERE name LIKE ‘%desk%’ · WHERE email IS NULL · NOT LIKE ‘test%’' } } },
    { tag: 'THEORY', n: 'Predicates', h: 'Theory: predicates, logic laws and selectivity',
      p: ['A WHERE clause is a **predicate**: a condition evaluated once per row that yields TRUE, FALSE or UNKNOWN (the third value appears when NULL is involved). Only rows where it is **TRUE** pass. FALSE and UNKNOWN are both rejected, which is why `WHERE email <> ‘x’` silently skips rows whose email is NULL.',
        'Boolean algebra applies, and it is useful for rewriting conditions. **De Morgan’s laws**: `NOT (a AND b)` equals `NOT a OR NOT b`, and `NOT (a OR b)` equals `NOT a AND NOT b`. So “not (London and paid)” is “not London, or not paid”. Distribution: `a AND (b OR c)` equals `(a AND b) OR (a AND c)`. The optimizer uses these laws internally to normalise your WHERE into conjunctions it can match against indexes.',
        '**Selectivity** is the fraction of rows a predicate keeps. `status = ‘cancelled’` might keep 2% of orders (highly selective), `status <> ‘cancelled’` keeps 98%. The optimizer estimates selectivity from index statistics and, in MySQL 8, from **histograms** (`ANALYZE TABLE orders UPDATE HISTOGRAM ON status;`). Good estimates lead to good plans: use the index for selective predicates, scan the table for unselective ones.'],
      c: ['key', 'Only TRUE passes a WHERE. Selective predicates (few rows) are where indexes pay off.'],
      table: [['Law', 'Rewrite'], ['De Morgan', 'NOT (a AND b) = NOT a OR NOT b'], ['De Morgan', 'NOT (a OR b) = NOT a AND NOT b'], ['Distribution', 'a AND (b OR c) = (a AND b) OR (a AND c)']],
      o: { note: { t: 'per row: predicate → TRUE (keep) | FALSE (drop) | UNKNOWN (drop)' } } },
    { tag: 'CONCEPT', n: 'Logical order', h: 'The logical order of evaluation',
      p: ['You write `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`, but SQL is evaluated logically in a different order: **FROM/JOIN** (which rows exist) → **WHERE** (filter rows) → **GROUP BY** → **HAVING** (filter groups) → **SELECT** (compute output columns and aliases) → **DISTINCT** → **ORDER BY** → **LIMIT**.', 'This explains many errors: `WHERE price_with_vat > 100` fails because the alias is created in SELECT, which comes *after* WHERE. ORDER BY can use aliases because it comes after SELECT. (The optimizer may physically reorder work, but results must match this logical order.)'],
      c: ['key', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.'],
      add: ['from', 'where', 'group', 'select', 'order'], o: { where: { s: 'good' }, note: { t: 'WHERE price_with_vat > 100  ✗ Unknown column (alias not yet defined)' } }, f: [['from', 'where', 'good', 'rows'], ['where', 'group', 'good', 'kept rows'], ['group', 'select', 'good', 'groups'], ['select', 'order', 'good', 'columns']] },
    { tag: 'SOLUTION', n: 'Index-friendly', h: 'Write filters an index can use',
      p: ['A condition is **sargable** (can use an index) when the column stands alone: `WHERE ordered_at >= ‘2025-06-01’` can use an index on `ordered_at`. Wrapping the column in a function usually prevents it: `WHERE YEAR(ordered_at) = 2025` or `WHERE DATE(ordered_at) = ‘2025-06-01’` forces MySQL to compute the function for every row.', 'Same for leading wildcards: `LIKE ‘desk%’` can use an index on `name`, `LIKE ‘%desk’` cannot. Rewrite as ranges on the bare column.'],
      c: ['tip', 'Keep the column bare on one side of the comparison; transform the constant instead.'],
      o: { where: { sub: 'bare column → index range' }, note: { t: 'YEAR(ordered_at) = 2025  ✗ full scan  →  ordered_at >= ‘2025-01-01’ AND ordered_at < ‘2026-01-01’  ✓' } }, m: ['+range only', '3', '0', '+yes'] },
    { tag: 'CONCEPT', n: 'Collations', h: 'Collations decide what “equal” means',
      p: ['When you compare strings, the column’s **collation** decides the rules. MySQL 8’s default, `utf8mb4_0900_ai_ci`, is **accent-insensitive** (ai) and **case-insensitive** (ci): `WHERE name = ‘ada lovelace’` matches “Ada Lovelace”, and `‘resume’ = ‘résumé’` is true. LIKE follows the same rules, so `LIKE ‘ada%’` matches “Ada”. This is convenient for search and surprising for codes and passwords.',
        'For exact matching, use a case- and accent-sensitive collation on the column (`utf8mb4_0900_as_cs`) or a binary one (`utf8mb4_bin`), or force it in a single comparison: `WHERE sku = ‘dsk-0001’ COLLATE utf8mb4_0900_as_cs`. Beware: applying COLLATE or a function such as LOWER() to the **column** side usually stops MySQL from using an index on it, so prefer fixing the column definition.',
        'Trailing spaces are another collation detail. The 0900 collations are **NO PAD**: ‘abc’ and ‘abc ’ are different. Older collations such as utf8mb4_general_ci are **PAD SPACE** and treat them as equal. Other databases differ too: PostgreSQL compares case-sensitively by default. When results differ between environments, check the collation first.'],
      c: ['warn', 'MySQL’s default collation is case- and accent-insensitive: ‘ADA’ = ‘ada’ = ‘Ádá’.'],
      o: { note: { t: 'utf8mb4_0900_ai_ci: ‘Ada’ = ‘ada’ · utf8mb4_0900_as_cs: ‘Ada’ ≠ ‘ada’' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: WHERE',
      table: [['Tool', 'Note'], ['`= <> < <= > >=`', 'Collation decides string comparison'], ['AND / OR', 'AND binds tighter: use parentheses'], ['`IN (...)`', 'Clear list of alternatives'], ['`BETWEEN`', 'Inclusive; avoid for DATETIME ranges'], ['`LIKE` % _', 'Leading % prevents index use'], ['`IS NULL`', 'Never `= NULL`'], ['Logical order', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'], ['Sargable', 'Bare column, function on the constant']],
      c: ['tip', 'Next module: creating tables with the right types and constraints.'],
      o: { note: { t: 'Precise filters, explicit precedence, index-friendly shapes.' } }, m: ['range only', '3', '0', 'yes'] },
  ],
  code: { title: 'SQL', src: `-- Paid or shipped orders in June 2025 by London customers
SELECT o.id, o.ordered_at, o.status
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.status IN ('paid', 'shipped')
  AND o.ordered_at >= '2025-06-01'
  AND o.ordered_at <  '2025-07-01'
  AND c.city = 'London'
ORDER BY o.ordered_at;

-- Precedence bug vs fix
SELECT id, status FROM orders
WHERE status = 'paid' OR status = 'shipped' AND ordered_at >= '2025-06-01';       -- ✗
SELECT id, status FROM orders
WHERE (status = 'paid' OR status = 'shipped') AND ordered_at >= '2025-06-01';     -- ✓

-- Patterns and NULLs
SELECT name FROM products WHERE name LIKE '%desk%';
SELECT name FROM customers WHERE email IS NULL;
SELECT name FROM customers WHERE email = NULL;          -- always 0 rows

-- Aliases are not visible in WHERE (logical order)
SELECT name, price * 1.2 AS gross FROM products WHERE gross > 100;              -- ✗ Unknown column
SELECT name, price * 1.2 AS gross FROM products WHERE price * 1.2 > 100;        -- ✓
SELECT name, price * 1.2 AS gross FROM products HAVING gross > 100;             -- ✓ MySQL extension

-- Sargable rewrite
SELECT COUNT(*) FROM orders WHERE YEAR(ordered_at) = 2025;                       -- full scan
SELECT COUNT(*) FROM orders WHERE ordered_at >= '2025-01-01' AND ordered_at < '2026-01-01';` },
  quiz: [
    ['How does MySQL read `a OR b AND c`?', ['(a OR b) AND c', 'a OR (b AND c)', 'Error'], 1, 'AND has higher precedence than OR.'],
    ['Why does `WHERE gross > 100` fail when gross is a SELECT alias?', ['Typo', 'WHERE is evaluated before SELECT creates the alias', 'Aliases are not allowed'], 1, 'Logical order: FROM → WHERE → … → SELECT.'],
    ['Which filter can use an index on ordered_at?', ['YEAR(ordered_at) = 2025', 'ordered_at >= ‘2025-01-01’ AND ordered_at < ‘2026-01-01’', 'DATE(ordered_at) LIKE ‘2025%’'], 1, 'The column must stand alone.'],
  ],
},
};
