const SEED = `
CREATE TABLE customers (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60) NOT NULL, email VARCHAR(100) NOT NULL, city VARCHAR(30) NOT NULL, created_at DATE NOT NULL, UNIQUE (email));
INSERT INTO customers (id, name, email, city, created_at) VALUES
(1,'Ana Rivera','ana@shop.test','Pune','2025-01-10'),(2,'Ben Okafor','ben@shop.test','Delhi','2025-02-03'),(3,'Cy Mendez','cy@shop.test','Mumbai','2025-03-15'),(4,'Dia Patel','dia@shop.test','Pune','2025-04-01'),
(5,'Eli Novak','eli@shop.test','Goa','2025-05-20'),(6,'Fay Ito','fay@shop.test','Delhi','2025-06-11'),(7,'Gus Brandt','gus@shop.test','Chennai','2025-07-02'),(8,'Hana Cho','hana@shop.test','Mumbai','2025-08-19');

CREATE TABLE products (id INT AUTO_INCREMENT PRIMARY KEY, sku VARCHAR(10) NOT NULL, name VARCHAR(60) NOT NULL, category VARCHAR(20) NOT NULL, price DECIMAL(10,2) NOT NULL, stock INT NOT NULL, attrs JSON NOT NULL, UNIQUE (sku));
INSERT INTO products (id, sku, name, category, price, stock, attrs) VALUES
(1,'BK-101','SQL Basics','book',29.00,40,'{"pages":320,"author":"R. Date","format":"paperback"}'),
(2,'BK-102','Designing Data Systems','book',49.00,25,'{"pages":616,"author":"M. Klepp","format":"hardcover"}'),
(3,'EL-201','USB-C Hub','electronics',35.00,60,'{"ports":7,"color":"grey"}'),
(4,'EL-202','Mechanical Keyboard','electronics',89.00,15,'{"switch":"brown","color":"black","layout":"ISO"}'),
(5,'EL-203','Noise-cancelling Headphones','electronics',199.00,8,'{"color":"black","wireless":true,"battery_h":30}'),
(6,'CL-301','Running Shirt','clothing',25.00,100,'{"color":"blue","size":"M","fabric":"polyester"}'),
(7,'CL-302','Rain Jacket','clothing',79.00,30,'{"color":"black","size":"L","waterproof":true}'),
(8,'HM-401','Desk Lamp','home',42.00,20,'{"color":"white","watts":9}'),
(9,'HM-402','Coffee Grinder','home',55.00,12,'{"color":"black","watts":150}'),
(10,'TY-501','Puzzle 1000 pc','toys',22.00,45,'{"pieces":1000,"age":"8+"}');

CREATE TABLE orders (id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, status VARCHAR(10) NOT NULL, ordered_at DATE NOT NULL, FOREIGN KEY (customer_id) REFERENCES customers (id));
INSERT INTO orders (id, customer_id, status, ordered_at) VALUES
(1,1,'shipped','2026-01-05'),(2,1,'shipped','2026-01-20'),(3,1,'paid','2026-02-08'),(4,1,'pending','2026-02-25'),
(5,2,'shipped','2026-01-12'),(6,2,'paid','2026-02-14'),(7,3,'shipped','2026-01-18'),(8,3,'cancelled','2026-02-02'),(9,3,'paid','2026-02-10'),
(10,4,'shipped','2026-01-25'),(11,5,'paid','2026-02-05'),(12,5,'shipped','2026-02-18'),(13,6,'pending','2026-02-27'),(14,7,'shipped','2026-01-30');

CREATE TABLE order_items (id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, product_id INT NOT NULL, qty INT NOT NULL, unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id), FOREIGN KEY (product_id) REFERENCES products (id));
INSERT INTO order_items (id, order_id, product_id, qty, unit_price) VALUES
(1,1,1,1,29.00),(2,1,3,1,35.00),(3,2,2,1,49.00),(4,2,10,2,22.00),(5,3,4,1,89.00),(6,3,3,2,35.00),(7,3,6,1,25.00),(8,4,5,1,199.00),
(9,5,1,2,29.00),(10,5,2,1,49.00),(11,6,7,1,79.00),(12,6,6,2,25.00),(13,7,8,1,42.00),(14,7,9,1,55.00),(15,8,4,1,89.00),
(16,9,1,1,29.00),(17,9,3,1,35.00),(18,9,10,1,22.00),(19,10,5,1,199.00),(20,10,3,1,35.00),(21,11,6,3,25.00),(22,11,10,1,22.00),
(23,12,9,1,55.00),(24,12,8,2,42.00),(25,13,2,1,49.00),(26,14,7,1,79.00),(27,14,6,1,25.00),(28,14,1,1,29.00);

CREATE TABLE events (id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, kind VARCHAR(12) NOT NULL, product_id INT NOT NULL, created_at DATETIME NOT NULL);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 400)
INSERT INTO events (id, customer_id, kind, product_id, created_at)
SELECT i, 1 + (i * 7) % 8,
  CASE WHEN i % 10 = 0 THEN 'purchase' WHEN i % 10 IN (1, 2) THEN 'add_to_cart' WHEN i % 10 IN (3, 4, 5) THEN 'search' ELSE 'view' END,
  1 + (i * 3) % 10,
  DATE_ADD('2026-02-01 00:00:00', INTERVAL FLOOR(SQRT(i)) * 86400 + (i * 37) % 1440 * 60 SECOND)
FROM n;
`;

const M = 'MySQL Reference Manual';
const L = {
  join: [['f', 'inner-join'], ['f', 'group-by-having'], ['f', 'aggregate-functions']],
  stack: [['f', 'python-drivers'], ['f', 'jdbc'], ['f', 'sql-vs-nosql']],
  drv: [['f', 'python-drivers'], ['h', 'py', 'context-managers'], ['x', 'PEP 249: Python Database API Specification v2.0', 'https://peps.python.org/pep-0249/', 'Python.org']],
  param: [['f', 'python-drivers'], ['f', 'capstone-sql-injection'], ['x', 'OWASP: SQL Injection Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', 'OWASP']],
  txn: [['f', 'python-drivers'], ['f', 'acid'], ['h', 'fast', 'transactions'], ['x', 'MySQL 8.4: START TRANSACTION, COMMIT and ROLLBACK', 'https://dev.mysql.com/doc/refman/8.4/en/commit.html', M]],
  insert: [['f', 'insert-update-delete'], ['f', 'python-drivers'], ['x', 'MySQL 8.4: INSERT statement', 'https://dev.mysql.com/doc/refman/8.4/en/insert.html', M]],
  sa: [['f', 'sqlalchemy-core-orm'], ['h', 'fast', 'sqlalchemy-setup'], ['x', 'SQLAlchemy 2.0 Unified Tutorial', 'https://docs.sqlalchemy.org/en/20/tutorial/index.html', 'SQLAlchemy docs']],
  saorm: [['f', 'sqlalchemy-core-orm'], ['h', 'fast', 'relationships'], ['h', 'fast', 'crud-endpoints'], ['x', 'SQLAlchemy 2.0: Using the Session', 'https://docs.sqlalchemy.org/en/20/orm/session_basics.html', 'SQLAlchemy docs']],
  n1: [['f', 'sqlalchemy-core-orm'], ['f', 'join-fanout'], ['h', 'fast', 'pagination-performance'], ['x', 'SQLAlchemy 2.0: Relationship loading techniques', 'https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html', 'SQLAlchemy docs']],
  outer: [['f', 'outer-joins'], ['f', 'sqlalchemy-core-orm']],
  pd: [['f', 'pandas-sql'], ['h', 'py', 'generators-deep'], ['x', 'pandas: read_sql', 'https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html', 'pandas docs']],
  pdagg: [['f', 'pandas-sql'], ['f', 'group-by-having'], ['f', 'string-date-functions'], ['h', 'sys', 'oltp-olap']],
  pdw: [['f', 'pandas-sql'], ['x', 'pandas: DataFrame.to_sql', 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html', 'pandas docs']],
  alem: [['f', 'alembic-migrations'], ['h', 'fast', 'alembic-migrations'], ['x', 'Alembic Tutorial', 'https://alembic.sqlalchemy.org/en/latest/tutorial.html', 'Alembic docs']],
  ddl: [['f', 'create-tables-types'], ['f', 'constraints-keys'], ['x', 'MySQL 8.4: CREATE TABLE statement', 'https://dev.mysql.com/doc/refman/8.4/en/create-table.html', M]],
  jdbc: [['f', 'jdbc'], ['x', 'Oracle: JDBC Basics tutorial', 'https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html', 'Oracle Java Tutorials']],
  pool: [['f', 'jdbc'], ['f', 'sqlalchemy-core-orm'], ['h', 'sys', 'napkin-math'], ['x', 'HikariCP: About Pool Sizing', 'https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing', 'HikariCP wiki']],
  keyset: [['f', 'query-tuning'], ['f', 'jdbc'], ['h', 'fast', 'pagination-performance'], ['x', 'Use The Index, Luke: Paging through results', 'https://use-the-index-luke.com/sql/partial-results/fetch-next-page', 'Use The Index, Luke']],
  jpa: [['f', 'jpa-hibernate'], ['x', 'Hibernate ORM User Guide', 'https://docs.jboss.org/hibernate/orm/6.4/userguide/html_single/Hibernate_User_Guide.html', 'Hibernate docs']],
  jpan1: [['f', 'jpa-hibernate'], ['f', 'sqlalchemy-core-orm'], ['f', 'inner-join'], ['x', 'Hibernate ORM User Guide: Fetching', 'https://docs.jboss.org/hibernate/orm/6.4/userguide/html_single/Hibernate_User_Guide.html#fetching', 'Hibernate docs']],
  spring: [['f', 'spring-data-jpa'], ['x', 'Spring Data JPA Reference', 'https://docs.spring.io/spring-data/jpa/reference/', 'Spring docs']],
  tx: [['f', 'spring-data-jpa'], ['f', 'acid'], ['x', 'Spring Framework: Declarative transaction management', 'https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html', 'Spring docs']],
  mig: [['f', 'liquibase-flyway'], ['f', 'alembic-migrations'], ['x', 'Flyway documentation', 'https://documentation.red-gate.com/fd', 'Redgate'], ['x', 'Liquibase documentation', 'https://docs.liquibase.com/', 'Liquibase']],
  atomic: [['f', 'locking-deadlocks'], ['f', 'acid'], ['f', 'insert-update-delete'], ['h', 'sys', 'lost-updates-write-skew']],
  grow: [['f', 'sql-vs-nosql'], ['f', 'group-by-having'], ['f', 'string-date-functions'], ['h', 'sys', 'access-patterns']],
  nosql: [['f', 'sql-vs-nosql'], ['f', 'nosql-types'], ['h', 'sys', 'data-models'], ['h', 'sys', 'access-patterns']],
  cap: [['f', 'sql-vs-nosql'], ['f', 'choosing-database'], ['h', 'sys', 'linearizability-cap'], ['h', 'sys', 'consistency-models']],
  choose: [['f', 'choosing-database'], ['f', 'sql-vs-nosql'], ['h', 'sys', 'oltp-olap'], ['x', 'Martin Fowler: Polyglot Persistence', 'https://martinfowler.com/bliki/PolyglotPersistence.html', 'martinfowler.com']],
  kv: [['f', 'nosql-types'], ['h', 'sys', 'caching-basics'], ['h', 'sys', 'design-kv-store'], ['x', 'Redis: Data types', 'https://redis.io/docs/latest/develop/data-types/', 'Redis docs']],
  doc: [['f', 'nosql-types'], ['f', 'json-in-mysql'], ['x', 'MySQL 8.4: The JSON data type', 'https://dev.mysql.com/doc/refman/8.4/en/json.html', M]],
  wide: [['f', 'nosql-types'], ['h', 'sys', 'lsm-trees'], ['h', 'sys', 'partitioning-strategies'], ['x', 'Apache Cassandra: Data modeling', 'https://cassandra.apache.org/doc/latest/cassandra/data-modeling/intro.html', 'Apache Cassandra docs']],
  graph: [['f', 'nosql-types'], ['f', 'self-cross-joins'], ['f', 'recursive-ctes'], ['x', 'Neo4j: Cypher manual', 'https://neo4j.com/docs/cypher-manual/current/', 'Neo4j docs']],
  sync: [['f', 'choosing-database'], ['h', 'sys', 'cdc-event-sourcing'], ['h', 'sys', 'sagas-outbox'], ['h', 'sys', 'distributed-transactions']],
};

export default {
  min: 200,
  ref: 'Joinery m11 SQL vs NoSQL · m12 SQL from Python · m13 SQL from Java · PEP 249 (DB-API) · SQLAlchemy 2.0, Alembic and pandas docs · JDBC tutorial, HikariCP wiki, Hibernate and Spring Data JPA references, Flyway/Liquibase docs · MySQL 8.4 Reference Manual',
  brief: 'ShopLine is an online shop whose **order history page** and **checkout** must be built in code. The team builds the same feature **twice** against one MySQL schema: first in a **Python** service (a DB-API driver, **SQLAlchemy** Core and ORM, **pandas** for reports, **Alembic** for schema changes), then in a **Java / Spring** service (**JDBC** and **HikariCP**, **JPA / Hibernate**, **Spring Data**, **Flyway / Liquibase**). You meet the classic traps on the way (**SQL built from strings, N+1 queries, lazy loading surprises, transactions that forget to roll back, pools that are too big**), write the SQL that each library should emit, and then the product grows (an activity feed, sessions, a catalogue with varying attributes, recommendations) and you **decide, data set by data set, what stays in MySQL and what moves to another store, and why**.',
  met: ['Queries per page', 'Stores in use', 'Layers built', 'Stage'],
  seed: SEED,
  nodes: {
    note: { k: 'text', x: 500, y: 34, w: 900, l: 'NOTE', t: '—' },
    py: { x: 75, y: 150, w: 130, l: 'Python service', i: 'code', sub: 'orders feature' },
    java: { x: 75, y: 370, w: 130, l: 'Java service', i: 'code', sub: 'same feature' },
    sqla: { x: 260, y: 105, w: 140, l: 'SQLAlchemy', i: 'layers', sub: 'Core + ORM' },
    pandas: { x: 260, y: 172, w: 140, l: 'pandas', i: 'chart', sub: 'read_sql' },
    alembic: { x: 260, y: 239, w: 140, l: 'Alembic', i: 'doc', sub: 'migrations' },
    jdbc: { x: 260, y: 318, w: 140, l: 'JDBC', i: 'tool', sub: 'prepared stmts' },
    jpa: { x: 260, y: 385, w: 140, l: 'JPA / Hibernate', i: 'layers', sub: 'entities' },
    spring: { x: 260, y: 452, w: 140, l: 'Spring Data JPA', i: 'gear', sub: 'repositories' },
    flyway: { x: 420, y: 452, w: 120, l: 'Flyway', i: 'doc', sub: 'V1__, V2__ files' },
    pool: { x: 425, y: 270, w: 130, l: 'Connection pool', i: 'layers', sub: 'Hikari · QueuePool' },
    customers: { k: 'db', x: 590, y: 105, w: 130, l: 'customers', sub: '8 rows' },
    products: { k: 'db', x: 735, y: 105, w: 130, l: 'products', sub: '10 rows · JSON attrs' },
    orders: { k: 'db', x: 590, y: 180, w: 130, l: 'orders', sub: '14 rows' },
    items: { k: 'db', x: 735, y: 180, w: 130, l: 'order_items', sub: '28 rows' },
    events: { k: 'db', x: 662, y: 255, w: 160, l: 'events', sub: 'clickstream · grows fast' },
    mysql: { k: 'db', x: 662, y: 350, w: 210, l: 'MySQL 8 · InnoDB', sub: 'ACID · one source of truth' },
    kv: { x: 905, y: 120, w: 120, l: 'Key-value', i: 'bolt', sub: 'sessions · TTL' },
    docs: { x: 905, y: 200, w: 120, l: 'Document store', i: 'doc', sub: 'catalogue' },
    wide: { x: 905, y: 280, w: 120, l: 'Wide-column', i: 'grid', sub: 'activity feed' },
    graph: { x: 905, y: 360, w: 120, l: 'Graph', i: 'graph', sub: 'recommendations' },
    outbox: { x: 662, y: 450, w: 200, l: 'Outbox + CDC', i: 'bolt', sub: 'keeps stores in sync' },
  },
  steps: [
    // ───────────── 1 · The feature
    { ph: '1 · The feature', n: 'The brief', tag: 'SETUP', h: 'One feature, built twice, against one database',
      p: ['**ShopLine** sells books, gadgets and clothes. The first feature on the roadmap is small and real: a customer opens **“My orders”** and sees every order with its **total**, and at checkout the shop **places an order** (an order row, its item rows, and a stock update, all or nothing). Two teams will build it. The **Python team** uses a Python service; the **Java team** uses Spring. Both talk to the **same MySQL schema**, so whatever is true in the database (keys, constraints, transactions) must hold in both.', 'You need no experience with either language. Each tool is introduced when you need it, with the code **next to the SQL it produces**: that is the whole skill. A library such as SQLAlchemy or Hibernate does not replace SQL, it **writes SQL for you**, and you are responsible for what it writes. Later the product grows (a clickstream, sessions, a flexible catalogue, recommendations) and you decide what should **stay in MySQL** and what should move somewhere else.'],
      table: [['Phase', 'What you build', 'The SQL idea underneath'], ['Python', 'driver → SQLAlchemy → pandas → Alembic', 'parameters, transactions, JOIN vs N+1, aggregation'], ['Java', 'JDBC → JPA → Spring Data → Flyway', 'PreparedStatement, pools, fetch plans, paging'], ['In code', 'pools and transactions', 'atomic updates, retries'], ['Beyond MySQL', 'SQL vs NoSQL, per data set', 'access patterns and trade-offs']],
      c: ['key', 'Libraries write SQL for you. Reading and judging that SQL is the skill that carries across every language.'],
      learn: L.stack,
      show: ['py', 'java', 'mysql', 'customers', 'orders', 'items', 'products', 'note'],
      f: [['py', 'mysql', 'dim', 'SQL'], ['java', 'mysql', 'dim', 'SQL']],
      o: { note: { t: 'One feature, two services, one MySQL schema. What each library emits is what matters.' } }, m: ['—', '1', '0/10', 'brief'] },
    { ph: '1 · The feature', n: 'First move', h: 'Your turn: what must be identical in both services?',
      p: ['Two teams, two languages, one database. Before anyone writes code, the tech lead asks what **must** be the same in both implementations so that they behave identically for the customer.'],
      task: { k: 'mcq', q: 'Which of these must be the same in the Python and the Java service?',
        opts: ['The **contract with the database**: the tables, the constraints, the SQL meaning of each operation and where transactions begin and end', 'The names of the classes and variables', 'The web framework, so that both teams use the same annotations', 'The connection string, with the same pool size in both'],
        ans: 0, learn: L.stack,
        why: ['', 'Names are a matter of style and language convention; nobody sees them, and Java and Python naming rules differ anyway.', 'Frameworks differ by language (FastAPI or Flask vs Spring). The behaviour must match, not the framework.', 'Pool sizes depend on each service’s traffic and on how many instances run (you will compute that later). A shared connection string is not a contract.'],
        hint: 'Which option describes behaviour a customer or another team could observe, rather than something internal to one codebase?',
        answer: 'The **database contract**. If Python writes an order and its items in one transaction but Java writes them separately, a crash in Java leaves half an order that the Python code never produces. The schema (keys, `NOT NULL`, `CHECK`), the meaning of each operation (“place order” is atomic) and the transaction boundaries are what both services share. Everything language-specific (naming, framework, pool size) can differ. This is also why the **schema lives in migrations** rather than in either codebase (phases 5 and 9).',
        sol: { o: { note: { t: 'The shared contract: tables, constraints, atomic operations and transaction boundaries.' } }, m: ['—', '1', '1/10', 'contract'] } } },
    { ph: '1 · The feature', n: 'The database', tag: 'SETUP', h: 'Customers, products, orders, items and an events log',
      p: ['The seed has **8 customers**, **10 products** (books, electronics, clothing, home, toys; each with a JSON `attrs` column for attributes that differ per product), **14 orders** with statuses `pending`, `paid`, `shipped` and `cancelled`, and **28 order_items**. A customer’s **order total is not stored**: it is `SUM(qty * unit_price)` over the order’s items. Note that `unit_price` is copied into the item at purchase time, so a later price change does not rewrite history.', 'There is also an **`events`** table: a **clickstream** of 400 rows (`view`, `search`, `add_to_cart`, `purchase`) over 20 days that the website writes constantly. It is small here, but it grows every day, and it is the first hint that not all data in a shop looks alike. Customer 8 (Hana) has **no orders**, which will matter for joins. As always this course runs SQLite behind a MySQL 8 translation layer; everything graded here is plain MySQL 8 syntax, and Python or Java code is shown, explained and checked with questions rather than executed.'],
      table: [['Table', 'Rows', 'Key columns'], ['customers', '8', 'id, name, email (unique), city, created_at'], ['products', '10', 'id, sku (unique), name, category, price, stock, attrs (JSON)'], ['orders', '14', 'id, customer_id → customers, status, ordered_at'], ['order_items', '28', 'id, order_id → orders, product_id → products, qty, unit_price'], ['events', '400', 'id, customer_id, kind, product_id, created_at']],
      c: ['warn', 'Python and Java are not executed in this course: you read the code, predict the SQL it emits, and write that SQL here, where it is graded on a real database.'],
      learn: [['f', 'constraints-keys'], ['f', 'sql-types-dialects']],
      show: ['py', 'java', 'mysql', 'customers', 'products', 'orders', 'items', 'events', 'note'],
      f: [['orders', 'customers', 'dim', 'customer_id'], ['items', 'orders', 'dim', 'order_id'], ['items', 'products', 'dim', 'product_id']],
      o: { note: { t: 'Totals are computed from order_items. Customer 8 has no orders. events is a growing log.' } }, m: ['—', '1', '1/10', 'tour'] },
    { ph: '1 · The feature', n: 'Order history', h: 'Your turn: the query behind “My orders”',
      p: ['Whatever the language, the page needs one result: for **customer 1 (Ana)**, every order with its date, status and **total**, newest first. This is the SQL both services must end up sending. Write it first, in plain SQL; the rest of the project is about getting each library to send exactly this.'],
      task: { k: 'sql', q: 'Return `id`, `ordered_at`, `status` and `total` (the sum of `qty * unit_price` over the order’s items) for customer 1’s orders, newest first (ties broken by `id` descending).',
        learn: L.join,
        hint: 'FROM orders o JOIN order_items i ON i.order_id = o.id, WHERE o.customer_id = 1, GROUP BY o.id, o.ordered_at, o.status, then ORDER BY o.ordered_at DESC, o.id DESC.',
        answer: 'One **JOIN** plus one **GROUP BY**: `orders` joined to `order_items`, grouped per order, with `SUM(i.qty * i.unit_price)` as the total. Ana has four orders totalling **199, 184, 93 and 64**. Remember the shape: **one round trip returns the whole page**. Every ORM trap in this project is a way of turning this single query into dozens.',
        sql: { starter: '-- order history for customer 1\nSELECT * FROM orders;', ordered: true,
          solution: 'SELECT o.id, o.ordered_at, o.status, SUM(i.qty * i.unit_price) AS total\nFROM orders o JOIN order_items i ON i.order_id = o.id\nWHERE o.customer_id = 1\nGROUP BY o.id, o.ordered_at, o.status\nORDER BY o.ordered_at DESC, o.id DESC;' },
        sol: { o: { note: { t: 'Reference query: one JOIN + GROUP BY gives the whole page in one round trip.' }, orders: { s: 'good' } }, m: ['1', '1', '2/10', 'query'] } } },

    // ───────────── 2 · Python drivers
    { ph: '2 · Python drivers', n: 'DB-API driver', tag: 'CONCEPT', h: 'A driver speaks the database’s protocol; you send SQL text and values',
      p: ['Python defines one standard shape for database drivers, the **DB-API (PEP 249)**, so `mysql-connector-python`, `PyMySQL`, `psycopg2` and `sqlite3` all look alike: you open a **connection**, ask it for a **cursor**, call `cursor.execute(sql, values)`, then read rows with `fetchone()`, `fetchmany(n)` or `fetchall()`. The driver sends your SQL over the network to MySQL and turns result rows into Python tuples (or dicts with a dictionary cursor).', 'The crucial detail is the second argument. In `cursor.execute("… WHERE customer_id = %s", (customer_id,))` the `%s` is **not Python string formatting**: it is a **placeholder** the driver fills in itself, sending the SQL and the values **separately** (or escaping them correctly). The values are always **data**, never SQL. That one habit prevents SQL injection, and it also lets MySQL reuse the statement plan. The tuple needs a trailing comma when it has one element: `(customer_id,)`.'],
      code: [
        { title: 'PYTHON · MYSQL-CONNECTOR-PYTHON', noviz: true, src: `import os
import mysql.connector                      # a DB-API 2.0 driver (PEP 249)

HISTORY_SQL = """
SELECT o.id, o.ordered_at, o.status, SUM(i.qty * i.unit_price) AS total
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.customer_id = %s                    -- placeholder, filled by the driver
GROUP BY o.id, o.ordered_at, o.status
ORDER BY o.ordered_at DESC, o.id DESC
"""

conn = mysql.connector.connect(
    host="db", user="shop_app", password=os.environ["DB_PASSWORD"], database="shop")
try:
    cur = conn.cursor(dictionary=True)      # rows come back as dicts
    cur.execute(HISTORY_SQL, (1,))          # values travel as a tuple, never glued in
    for row in cur.fetchall():
        print(row["id"], row["total"])
finally:
    conn.close()                            # always give the connection back` },
        { title: 'SQL · WHAT THE SERVER RECEIVES', noviz: true, src: `-- text protocol: the driver escapes the value and inlines it
SELECT o.id, ... WHERE o.customer_id = 1 ...

-- server-side prepared statement (cursor(prepared=True) / useServerPrepStmts in Java):
PREPARE s FROM 'SELECT o.id, ... WHERE o.customer_id = ? ...';
EXECUTE s USING @cid;` }],
      c: ['key', 'A placeholder is not string formatting. The driver keeps SQL and values apart, so a value can never change the structure of the query.'],
      learn: L.drv,
      show: ['py', 'java', 'mysql', 'customers', 'products', 'orders', 'items', 'events', 'note'],
      add: [],
      f: [['py', 'mysql', 'good', 'execute(sql, (id,))']],
      o: { note: { t: 'DB-API: connection → cursor → execute(sql, values) → fetch. Placeholders keep data out of the SQL.' }, py: { s: 'good' } }, m: ['1', '1', '2/10', 'driver'] },
    { ph: '2 · Python drivers', n: 'String or parameter?', h: 'Your turn: which call is safe?',
      p: ['A teammate writes the history lookup in four different ways. The customer id comes from the URL (`/customers/<id>/orders`), so assume an attacker can put anything there.'],
      task: { k: 'mcq', q: 'Which version is safe against SQL injection and also works for any value?',
        opts: ['`cur.execute("SELECT … WHERE customer_id = %s", (customer_id,))`', '`cur.execute(f"SELECT … WHERE customer_id = {customer_id}")`', '`cur.execute("SELECT … WHERE customer_id = " + customer_id)`', '`cur.execute("SELECT … WHERE customer_id = %s" % customer_id)`'],
        ans: 0, learn: L.param,
        why: ['', 'An f-string pastes the value into the SQL text before the driver sees it. The value `1 OR 1=1` becomes part of the query’s structure.', 'String concatenation is the classic injection: whatever the user typed is now SQL.', 'The `%` operator is **Python** string formatting, not the driver’s placeholder. It looks almost identical to the safe version, which is why this bug is so common.'],
        hint: 'Look for the version where the SQL text is a constant and the value is passed as a separate argument.',
        answer: 'Only the first keeps **SQL and data apart**: the SQL text never changes, the value goes in the second argument, and the driver escapes it or sends it separately. The last option differs from the first by one character (`%` instead of `,`), and it is the most dangerous because it looks parameterized. Placeholders cover **values** only: table names, column names and `ORDER BY` directions cannot be parameters, so for those you use an **allow-list** in code.',
        sol: { o: { note: { t: 'Constant SQL + separate values = no injection. Identifiers need an allow-list.' }, py: { s: 'good' } }, m: ['1', '1', '3/10', 'safe'] } } },
    { ph: '2 · Python drivers', n: 'Commit & rollback', tag: 'CONCEPT', h: 'Placing an order is several statements that must succeed together',
      p: ['Placing an order is three writes: insert the **order**, insert its **items**, and **reduce the stock**. If the process dies after the first, you have an order with no items. The database already knows how to make several statements all-or-nothing: a **transaction**. With DB-API drivers a transaction **starts implicitly** with your first statement, and **nothing is saved until `conn.commit()`**; `conn.rollback()` undoes everything since the last commit. Closing a connection without committing silently discards your work.', 'The reliable pattern is `try / commit / except rollback / finally close`, or a context manager that does the same. For many rows of the same shape, use **`cursor.executemany(sql, list_of_tuples)`**: the driver sends the statement once and the rows in a batch (the MySQL drivers rewrite it into a multi-row `INSERT`), which is far faster than looping with `execute`. To get the id MySQL generated for the order, read **`cursor.lastrowid`** right after the insert.'],
      code: [
        { title: 'PYTHON · PLACE AN ORDER IN ONE TRANSACTION', noviz: true, src: `def place_order(conn, customer_id, lines):          # lines = [(product_id, qty, unit_price), ...]
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO orders (customer_id, status, ordered_at) VALUES (%s, 'pending', CURDATE())",
            (customer_id,))
        order_id = cur.lastrowid                     # the AUTO_INCREMENT id just generated

        cur.executemany(
            "INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (%s, %s, %s, %s)",
            [(order_id, p, q, price) for p, q, price in lines])

        conn.commit()                                # all rows become visible together
        return order_id
    except Exception:
        conn.rollback()                              # nothing was saved: no half order
        raise
    finally:
        cur.close()` },
        { title: 'SQL · THE SAME TRANSACTION', noviz: true, src: `START TRANSACTION;
INSERT INTO orders (customer_id, status, ordered_at) VALUES (8, 'pending', CURDATE());
SET @oid = LAST_INSERT_ID();
INSERT INTO order_items (order_id, product_id, qty, unit_price)
VALUES (@oid, 3, 1, 35.00), (@oid, 10, 2, 22.00);
COMMIT;      -- or ROLLBACK; to undo both inserts` }],
      c: ['warn', 'Forgetting commit() is the classic bug: the code “works” (no error), and the data vanishes when the connection closes.'],
      learn: L.txn,
      add: [],
      f: [['py', 'mysql', 'good', 'BEGIN … COMMIT']],
      o: { note: { t: 'A transaction makes the order, its items and the stock update all-or-nothing.' } }, m: ['1', '1', '3/10', 'tx'] },
    { ph: '2 · Python drivers', n: 'Order the steps', h: 'Your turn: the safe order for place_order',
      p: ['Here are the steps of `place_order`, shuffled. Put them in the order that gives you an all-or-nothing, leak-free operation.'],
      task: { k: 'order', q: 'Put the steps in a working order.',
        items: ['Take a connection from the pool', 'INSERT the order and read `cursor.lastrowid`', '`executemany` the INSERT of all the order’s items', '`conn.commit()`', 'Close the connection (return it to the pool)'],
        learn: L.txn,
        hint: 'You need the order’s id before its items, and nothing is permanent until the commit. The connection goes back last, whether it worked or not.',
        answer: '**Connection → insert order (get `lastrowid`) → `executemany` items → `commit` → close.** The items need the order’s generated id, so the parent goes first. The commit comes only after **every** write succeeded; on any error you would jump to `rollback` instead. The connection is released in a `finally` block so a failure cannot leak it, and a leaked connection is how pools run dry in production.',
        sol: { o: { note: { t: 'connect → insert order → executemany items → commit (or rollback) → close.' } }, m: ['1', '1', '4/10', 'tx order'] } } },
    { ph: '2 · Python drivers', n: 'Place an order', h: 'Your turn: the SQL inside place_order',
      p: ['Hana (customer 8) has never ordered. She buys **1 USB-C Hub** (product 3, price 35.00) and **2 Puzzles** (product 10, price 22.00). In the real service these statements run inside the transaction above; here you run them in sequence and check the result.'],
      task: { k: 'sql', q: 'Insert **order 15** for customer 8 (status `pending`, date `2026-03-01`), insert its two items with a **single multi-row INSERT** (what `executemany` becomes), then return `id` and `total` for order 15.',
        learn: L.insert,
        hint: 'INSERT INTO orders (id, customer_id, status, ordered_at) VALUES (15, 8, …); INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (15, 3, 1, 35.00), (15, 10, 2, 22.00); then the JOIN + SUM for order 15.',
        answer: 'Three statements: one parent row, one **multi-row INSERT** for the children, one query to check. The total is 35.00 + 2 × 22.00 = **79**. Notice that `unit_price` is **copied from the product** into the item: the shop sells at the price shown at checkout even if the catalogue changes tomorrow. In production the order id comes from `lastrowid` rather than a literal, and the stock update from the next phases joins the same transaction.',
        sql: { starter: '-- place order 15 for customer 8 and show its total', ordered: true,
          solution: "INSERT INTO orders (id, customer_id, status, ordered_at) VALUES (15, 8, 'pending', '2026-03-01');\nINSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (15, 3, 1, 35.00), (15, 10, 2, 22.00);\nSELECT o.id, SUM(i.qty * i.unit_price) AS total\nFROM orders o JOIN order_items i ON i.order_id = o.id\nWHERE o.id = 15\nGROUP BY o.id;" },
        sol: { o: { note: { t: 'Order 15: 35 + 2 × 22 = 79, written as one multi-row INSERT.' }, orders: { sub: '15 rows' }, items: { sub: '30 rows' } }, m: ['1', '1', '5/10', 'order placed'] } } },

    // ───────────── 3 · SQLAlchemy
    { ph: '3 · SQLAlchemy', n: 'Engine, pool & Core', tag: 'CONCEPT', h: 'The engine owns a pool; Core builds SQL from Python objects',
      p: ['Raw SQL strings work, but you repeat them, mistype column names, and cannot build a query piece by piece. **SQLAlchemy** has two layers. **Core** lets you describe tables as Python objects and build statements with `select()`, `insert()`, `update()`, which it compiles into parameterized SQL for the driver. The **ORM** (next step) sits on top and maps rows to Python objects. Both start from an **`Engine`**.', 'The `Engine` is created **once per process** (not per request): it holds the **connection pool** (`QueuePool` by default: `pool_size=5` kept connections, up to `max_overflow=10` extra under load) and knows the dialect (`mysql+pymysql://…`). `engine.connect()` borrows a connection from the pool and `close()` **returns** it instead of closing the socket. Two settings matter in production: **`pool_pre_ping=True`** (test a connection before use, so a connection MySQL closed after `wait_timeout` does not crash a request) and **`pool_recycle`** (retire connections older than N seconds). Use `with engine.begin() as conn:` for a transaction that commits on success and rolls back on an exception.'],
      code: [
        { title: 'PYTHON · SQLALCHEMY CORE', noviz: true, src: `from sqlalchemy import create_engine, select, func, text
from sqlalchemy import MetaData, Table

engine = create_engine(
    "mysql+pymysql://shop_app:***@db/shop",
    pool_size=5, max_overflow=10,        # up to 15 connections for this process
    pool_pre_ping=True, pool_recycle=1800,
)
md = MetaData()
orders = Table("orders", md, autoload_with=engine)         # reflect the real tables
items = Table("order_items", md, autoload_with=engine)

stmt = (
    select(orders.c.id, orders.c.ordered_at, orders.c.status,
           func.sum(items.c.qty * items.c.unit_price).label("total"))
    .join(items, items.c.order_id == orders.c.id)
    .where(orders.c.customer_id == 1)                       # becomes a bound parameter
    .group_by(orders.c.id, orders.c.ordered_at, orders.c.status)
    .order_by(orders.c.ordered_at.desc(), orders.c.id.desc())
)
with engine.connect() as conn:                              # borrowed from the pool …
    rows = conn.execute(stmt).mappings().all()              # … and returned here

with engine.begin() as conn:                                # BEGIN … COMMIT (ROLLBACK on error)
    conn.execute(text("UPDATE products SET stock = stock - :q WHERE id = :p AND stock >= :q"),
                 {"q": 2, "p": 5})` },
        { title: 'SQL · WHAT CORE SENDS', noviz: true, src: `SELECT orders.id, orders.ordered_at, orders.status, sum(order_items.qty * order_items.unit_price) AS total
FROM orders INNER JOIN order_items ON order_items.order_id = orders.id
WHERE orders.customer_id = %(customer_id_1)s          -- bound parameter, value sent separately
GROUP BY orders.id, orders.ordered_at, orders.status
ORDER BY orders.ordered_at DESC, orders.id DESC` }],
      table: [['Setting', 'What it does', 'Typical value'], ['pool_size', 'connections kept open per process', '5–20'], ['max_overflow', 'extra connections allowed for bursts', '5–10'], ['pool_pre_ping', 'checks a connection is alive before using it', 'True'], ['pool_recycle', 'retires connections older than N seconds (below wait_timeout)', '1800']],
      c: ['key', 'One Engine per process. Borrow a connection, finish quickly, give it back.'],
      learn: L.sa,
      add: ['sqla', 'pool'],
      f: [['py', 'sqla', 'good'], ['sqla', 'pool', 'good', 'borrow'], ['pool', 'mysql', 'good', 'N connections']],
      o: { note: { t: 'SQLAlchemy: Engine + pool once per process; Core compiles Python objects to parameterized SQL.' }, sqla: { s: 'good' } }, m: ['1', '1', '5/10', 'Core'] },
    { ph: '3 · SQLAlchemy', n: 'ORM sessions', tag: 'CONCEPT', h: 'The ORM maps rows to objects and tracks what you changed',
      p: ['With the **ORM** you declare a class per table (`class Customer(Base)`), with `Mapped[...]` attributes for columns and `relationship()` for links such as `customer.orders`. A **`Session`** is a unit of work: it loads objects, remembers their original values (the **identity map**), and when you `commit()` it works out what changed and emits the `INSERT`, `UPDATE` and `DELETE` statements in a safe order. That is the **unit of work** pattern. Load an order, set `order.status = "shipped"`, commit, and the UPDATE is written for you.', 'A Session holds a connection once it starts working, so it must be **short-lived**: one per request or per operation (`with Session(engine) as s:`), never a global. Its objects belong to it: after it closes they are **detached**, and touching an unloaded relationship raises `DetachedInstanceError`. Convenience has a price: `customer.orders` **looks like** a plain list, but the first time you read it SQLAlchemy runs a query. That quiet query is where the next problem, **N+1**, comes from.'],
      code: [
        { title: 'PYTHON · SQLALCHEMY ORM', noviz: true, src: `from sqlalchemy import ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, Session

class Base(DeclarativeBase): pass

class Customer(Base):
    __tablename__ = "customers"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    orders: Mapped[list["Order"]] = relationship(back_populates="customer")   # lazy by default

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id"))
    status: Mapped[str]
    customer: Mapped[Customer] = relationship(back_populates="orders")

with Session(engine) as session:                  # one unit of work
    order = session.get(Order, 3)                 # SELECT … FROM orders WHERE id = 3
    order.status = "shipped"                      # only recorded in memory (dirty)
    session.commit()                              # UPDATE orders SET status='shipped' WHERE id = 3` },
        { title: 'SQL · WHAT THE SESSION EMITTED', noviz: true, src: `BEGIN
SELECT orders.id, orders.customer_id, orders.status FROM orders WHERE orders.id = 3
UPDATE orders SET status = 'shipped' WHERE orders.id = 3     -- only the changed column
COMMIT` }],
      c: ['warn', 'Reading a relationship attribute can run SQL. In a loop that is the most common performance bug in ORM code.'],
      learn: L.saorm,
      f: [['py', 'sqla', 'good'], ['sqla', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'Session = unit of work: tracks changes, emits INSERT/UPDATE/DELETE on commit. Keep it short-lived.' } }, m: ['1', '1', '5/10', 'ORM'] },
    { ph: '3 · SQLAlchemy', n: 'The N+1 problem', tag: 'CONCEPT', h: 'One query for the list, then one more per row',
      p: ['Consider the admin page “customers and their orders”. The natural code is `for c in session.scalars(select(Customer)): print(c.name, len(c.orders))`. The first line loads all customers: **1 query**. Then, for each customer, the **first read of `c.orders`** fires a lazy `SELECT … FROM orders WHERE customer_id = ?`: **N more queries**. With 8 customers that is 9 queries, with 50 on a page it is **51**, and with 10,000 it is a service outage. This is the **N+1 problem**.', 'It hides well: it works in development with 8 rows, every query is individually fast (0.2 ms), and the database shows no slow query. The cost is the **round trips**: each one pays network latency, and 51 × 2 ms is 100 ms for a page that needs 4 ms. The SQL fix is always the same idea: **ask for the related rows in the same query (a JOIN) or in one extra query (an `IN` list)** instead of once per parent. The tell-tale sign is a log with the same statement repeated with different ids, which you can enable with `echo=True` on the engine.'],
      code: [
        { title: 'PYTHON · THE N+1 LOOP', noviz: true, src: `engine = create_engine(URL, echo=True)         # echo=True prints every statement

with Session(engine) as session:
    for c in session.scalars(select(Customer)):        # 1 query: all customers
        print(c.name, len(c.orders))                   # +1 query PER customer (lazy load)` },
        { title: 'SQL · THE LOG YOU WILL SEE', noviz: true, src: `SELECT customers.id, customers.name FROM customers
SELECT orders.id, orders.customer_id, orders.status FROM orders WHERE orders.customer_id = 1
SELECT orders.id, orders.customer_id, orders.status FROM orders WHERE orders.customer_id = 2
SELECT orders.id, orders.customer_id, orders.status FROM orders WHERE orders.customer_id = 3
...                                                           -- 8 customers = 1 + 8 = 9 queries` }],
      c: ['key', 'N+1 = 1 query for the parents + 1 query for each parent. Look for the same SQL repeated with a different id.'],
      learn: L.n1,
      f: [['py', 'sqla', 'bad', 'loop'], ['sqla', 'pool', 'bad', '1 + N queries'], ['pool', 'mysql', 'bad']],
      o: { note: { t: 'Lazy loading in a loop: 1 query for customers + 1 per customer = N+1 round trips.' }, sqla: { s: 'bad' } }, m: ['!9', '1', '5/10', 'N+1'] },
    { ph: '3 · SQLAlchemy', n: 'Cost of N+1', h: 'Your turn: count the round trips',
      p: ['The customers page shows **50 customers** with their orders, loaded lazily as above. Each query to MySQL costs about **2 ms** of network round trip, ignoring how fast MySQL itself answers.'],
      task: { k: 'num', q: 'How many milliseconds of pure round-trip time does the lazy version spend (1 query for customers + 1 per customer, at 2 ms each)?', unit: 'ms', calc: '(1 + 50) * 2', tol: 0.5, learn: L.n1,
        hint: 'Count the queries first: one for the list plus one per customer, then multiply by 2 ms.',
        answer: '(1 + 50) × 2 ms = **102 ms**, against about **4 ms** for the two-query or one-query versions you will see next. Nothing is slow in the database; the time goes to waiting for the network 51 times. It also grows **linearly with page size**, and under load all those tiny queries tie up pool connections, so the whole service slows together.',
        sol: { o: { note: { t: '51 queries × 2 ms ≈ 102 ms for a page that needs 4 ms.' } } } } },
    { ph: '3 · SQLAlchemy', n: 'The JOIN fix', h: 'Your turn: the single query joinedload emits',
      p: ['`select(Customer).options(joinedload(Customer.orders))` replaces the 1 + N queries with **one `LEFT JOIN`**: customers on the left, their orders on the right. A customer with no orders must still appear (once, with NULLs on the right), which is why it is a **LEFT** join and not an inner join.'],
      task: { k: 'sql', q: 'Return `id`, `name`, and the order’s `id` as `order_id` and `status` for **every customer** (customers with no orders must still appear), ordered by customer id then order id.',
        learn: L.outer,
        hint: 'FROM customers c LEFT JOIN orders o ON o.customer_id = c.id, select c.id, c.name, o.id AS order_id, o.status, ORDER BY c.id, o.id.',
        answer: 'One round trip, **15 rows**: Ana’s four orders, Ben’s two, Cy’s three, Dia’s one, Eli’s two, Fay’s one, Gus’s one, and **Hana with a NULL order** (an inner join would silently drop her). The ORM then folds repeated customer columns into one object each. Note the cost: customer columns are **repeated** on every order row, and with a second collection (items) the rows would multiply. That trade-off is the next step.',
        sql: { starter: '-- customers with their orders, one query\nSELECT * FROM customers;', ordered: true,
          solution: 'SELECT c.id, c.name, o.id AS order_id, o.status\nFROM customers c LEFT JOIN orders o ON o.customer_id = c.id\nORDER BY c.id, o.id;' },
        sol: { o: { note: { t: 'joinedload: one LEFT JOIN, 15 rows, Hana kept with a NULL order.' }, sqla: { s: 'good' } }, m: ['1', '1', '6/10', 'JOIN'] } } },
    { ph: '3 · SQLAlchemy', n: 'Loader strategies', tag: 'CONCEPT', h: 'joinedload, selectinload, subqueryload and lazy="raise"',
      p: ['SQLAlchemy lets you choose, per query, **how** related rows are loaded. **`joinedload`** adds a `LEFT OUTER JOIN` to the same statement: one round trip, but each parent row repeats once per child, so it suits **many-to-one** (an order’s customer) and small collections. **`selectinload`** runs a **second query** with `WHERE customer_id IN (1, 2, 3, …)` for the whole page: two round trips, no row multiplication, so it suits **one-to-many collections** and nested ones (customer → orders → items) and is usually the best default for lists. **`lazyload`** is the default (the N+1 trap), and `lazy="raise"` on the relationship turns any accidental lazy load into an **error**, which is a good guard in tests.', 'Rules of thumb: load **exactly what the page uses**; prefer `selectinload` for collections; prefer `joinedload` for “belongs to” links; never `joinedload` two sibling collections at once (the result is a **cartesian product**: 5 orders × 8 reviews = 40 rows per customer). And check the emitted SQL: the strategy is a tool, not a guarantee.'],
      code: [
        { title: 'PYTHON · LOADER OPTIONS', noviz: true, src: `from sqlalchemy.orm import joinedload, selectinload

# many-to-one: the order's customer comes in the same row
stmt = select(Order).options(joinedload(Order.customer)).where(Order.id == 3)

# one-to-many, nested: 3 queries total for the whole page, whatever its size
stmt = (select(Customer).limit(50)
        .options(selectinload(Customer.orders).selectinload(Order.items)))` },
        { title: 'SQL · WHAT SELECTINLOAD SENDS', noviz: true, src: `SELECT customers.id, customers.name FROM customers LIMIT 50
SELECT orders.customer_id, orders.id, orders.status FROM orders
 WHERE orders.customer_id IN (1, 2, 3, 4, 5, 6, 7, 8)          -- one query for every parent on the page
SELECT order_items.order_id, order_items.id, order_items.qty FROM order_items
 WHERE order_items.order_id IN (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)` }],
      table: [['Loader', 'Queries', 'Best for', 'Watch out'], ['lazy (default)', '1 + N', 'one object, one relationship', 'N+1 in loops'], ['joinedload', '1', 'many-to-one, tiny collections', 'rows multiply; two collections = cartesian product'], ['selectinload', '1 + 1 per level', 'collections on a page', 'IN list length on huge pages'], ['lazy="raise"', '—', 'guarding tests', 'raises instead of loading']],
      c: ['key', 'Choose the loader by the shape of the relationship: joinedload for “belongs to”, selectinload for “has many”.'],
      learn: L.n1,
      f: [['py', 'sqla', 'good'], ['sqla', 'pool', 'good', '3 queries'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'selectinload: parents, then children IN (…): a constant number of queries per page.' }, sqla: { s: 'good' } }, m: ['3', '1', '6/10', 'loaders'] },
    { ph: '3 · SQLAlchemy', n: 'Which loader?', h: 'Your turn: pick the strategy',
      p: ['The “My orders” page shows **a page of 50 customers**, each with **all their orders**, and each order with **its lines**. Orders per customer vary from 0 to hundreds.'],
      task: { k: 'mcq', q: 'Which loading strategy is the best default for this nested one-to-many page?',
        opts: ['`selectinload(Customer.orders).selectinload(Order.items)`: one query per level, using IN lists', '`joinedload` for both collections in one huge JOIN', 'The default lazy loading, since it only loads what is read', '`lazy="eager"` on both relationships, so every query always loads everything'],
        ans: 0, learn: L.n1,
        why: ['', 'Joining customers × orders × items repeats customer and order columns on every line row: a customer with 100 orders of 5 lines is 500 wide rows. It also cannot be paged correctly with LIMIT.', 'Lazy loading is the N+1 trap: 1 + 50 + (50 × orders) queries for this page.', 'Always loading everything makes every other screen pay for data it never shows. Choose per query, not globally.'],
        hint: 'You want a number of queries that does not depend on the page size or the number of orders, and no row multiplication.',
        answer: '**`selectinload` per level**: 3 queries for the whole page (customers, then their orders `IN (…)`, then their items `IN (…)`), whatever the page size. `joinedload` is great for “belongs to” links but multiplies rows through collections, and a `LIMIT` on a joined collection cuts through parents. The general rule: decide the loading plan **per use case**, and log the SQL to prove it.',
        sol: { o: { note: { t: 'Nested collections: selectinload at each level, 3 queries per page.' } }, m: ['3', '1', '7/10', 'loaders'] } } },

    // ───────────── 4 · pandas
    { ph: '4 · pandas', n: 'read_sql & chunks', tag: 'CONCEPT', h: 'pandas turns a query into a DataFrame, so keep the query small',
      p: ['The analytics team wants numbers in notebooks, which means **pandas**. `pd.read_sql(sql, engine, params=…)` runs a query and returns a **DataFrame** (a table in memory). Pass values through **`params`**, never an f-string; with SQLAlchemy use `text("… WHERE ordered_at >= :since")` and `params={"since": "2026-02-01"}`. A DataFrame lives entirely in **your process’s memory**, which is where trouble starts: `SELECT * FROM events` on a 20-million-row table tries to copy 20 million rows over the network into RAM.', 'Two defences. First, **`chunksize=100_000`** turns `read_sql` into a **generator** of smaller DataFrames, so you process and discard each chunk (the driver can stream with a server-side cursor). Second, and better: **do the heavy work in SQL**. The database has indexes, a query optimizer and the data right there; pandas has only what you sent it. Select **only the columns** you need, **filter in `WHERE`**, and **aggregate in `GROUP BY`** so that the DataFrame holds hundreds of summary rows, not millions of raw ones.'],
      code: [
        { title: 'PYTHON · PANDAS + SQLALCHEMY', noviz: true, src: `import pandas as pd
from sqlalchemy import text

# parameters, not f-strings
df = pd.read_sql(
    text("SELECT id, customer_id, kind, created_at FROM events WHERE created_at >= :since"),
    engine, params={"since": "2026-02-10"})

# a stream of small frames instead of one giant one
total = 0
for chunk in pd.read_sql(text("SELECT kind FROM events"), engine, chunksize=100_000):
    total += len(chunk)                      # process, then let the chunk be garbage collected

# write a DataFrame back (staging tables, small result tables)
summary.to_sql("daily_kind_counts", engine, if_exists="append", index=False,
               chunksize=5_000, method="multi")` },
        { title: 'SQL · WHAT TO SEND INSTEAD OF SELECT *', noviz: true, src: `-- 20 million rows over the wire, grouped in Python:
SELECT * FROM events;

-- 20 rows over the wire, grouped where the data lives:
SELECT DATE(created_at) AS d, kind, COUNT(*) AS n
FROM events
WHERE created_at >= '2026-02-10'
GROUP BY DATE(created_at), kind;` }],
      c: ['key', 'Select only needed columns, filter and aggregate in SQL, and use chunksize when the result can still be big.'],
      learn: L.pd,
      add: ['pandas'],
      f: [['py', 'pandas', 'good'], ['pandas', 'pool', 'good', 'read_sql'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'pandas holds results in memory: push filtering and aggregation into SQL, stream the rest.' }, pandas: { s: 'good' } }, m: ['2', '1', '6/10', 'pandas'] },
    { ph: '4 · pandas', n: 'Push it down', h: 'Your turn: the aggregation pandas should not do',
      p: ['A notebook loads **every order item** into a DataFrame joined to orders and products, then runs `df.groupby(["month", "category"])["revenue"].sum()`. That moves 28 rows here and 28 million in production, only to shrink them to a few dozen numbers. Send the aggregation to MySQL.'],
      task: { k: 'sql', q: 'Return `month` (formatted `YYYY-MM` from `ordered_at`), `category` and `revenue` (the sum of `qty * unit_price`) for all orders **except `cancelled`** ones, grouped by month and category, ordered by month then category.',
        learn: L.pdagg,
        hint: 'Join orders → order_items → products, WHERE o.status <> ‘cancelled’, month = DATE_FORMAT(o.ordered_at, ‘%Y-%m’), GROUP BY month, p.category.',
        answer: 'Ten rows come back (five categories × two months) instead of 28 raw lines, and the **same query on a hundred million items still returns ten rows**. The January electronics total is 269 and February’s is 393. `DATE_FORMAT` is MySQL’s function (SQLite uses `strftime`; the translation layer maps one to the other here). Rule of thumb: **if the result is smaller than the input, the database should be the one shrinking it**.',
        sql: { starter: '-- revenue per month and category, cancelled orders excluded\nSELECT * FROM order_items;', ordered: true,
          solution: "SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, p.category, SUM(i.qty * i.unit_price) AS revenue\nFROM orders o\nJOIN order_items i ON i.order_id = o.id\nJOIN products p ON p.id = i.product_id\nWHERE o.status <> 'cancelled'\nGROUP BY DATE_FORMAT(o.ordered_at, '%Y-%m'), p.category\nORDER BY month, p.category;" },
        sol: { o: { note: { t: 'GROUP BY in MySQL: ten summary rows travel, not millions of lines.' }, pandas: { s: 'good' } }, m: ['2', '1', '7/10', 'pushed down'] } } },
    { ph: '4 · pandas', n: 'to_sql pitfalls', h: 'Your turn: writing DataFrames back',
      p: ['`DataFrame.to_sql(name, engine, if_exists=…, index=…, chunksize=…, method=…)` is convenient, and it is easy to damage a database with it.'],
      task: { k: 'multi', q: 'Which statements about `to_sql` are TRUE? (select all that apply)',
        opts: ['`if_exists="replace"` **drops the table and recreates it** from the DataFrame, losing primary keys, foreign keys, indexes and exact column types', '`to_sql` creates a primary key from the DataFrame index automatically', '`chunksize` with `method="multi"` reduces round trips when loading many rows', 'It suits loading a **staging table** that SQL then validates and merges into real tables', 'It is the right way to save each order a customer places at checkout', 'It enforces business rules, such as “stock must not go negative”'],
        ans: [0, 2, 3], learn: L.pdw,
        why: ['', 'The index is written as an ordinary column only when `index=True`; no primary key is declared, so duplicates and NULLs are not prevented.', '', '', 'Checkout needs a transaction, parameter binding and rules per order; it is OLTP work for the driver or ORM, not a bulk loader.', '`to_sql` writes rows; rules live in the schema (`CHECK`, keys) or in your SQL. It will happily insert a negative stock if the table lets it.'],
        hint: 'Think of what “replace” has to do to give you a table that exactly matches the DataFrame, and of what a bulk loader does and does not know about your business.',
        answer: '**Replace is destructive** (it is a `DROP TABLE` plus `CREATE TABLE` with guessed types: `TEXT` for strings, `BIGINT` for ints). Use `append` into a table you created with a migration. **Batching** (`chunksize`, `method="multi"`) cuts round trips. The healthiest pattern for imports is **load into a staging table, then validate and merge with SQL** (`INSERT … SELECT`). It is for bulk and analytics work, not for transactional writes.',
        sol: { o: { note: { t: 'to_sql: append into tables you own; replace drops keys and types; stage then merge in SQL.' } }, m: ['2', '1', '7/10', 'to_sql'] } } },
    { ph: '4 · pandas', n: 'Memory maths', h: 'Your turn: how big is that DataFrame?',
      p: ['An analyst runs `pd.read_sql("SELECT * FROM events", engine)` against production, where **events has 20 million rows**. A DataFrame row with five columns (several strings and a datetime) takes about **100 bytes** in memory, before pandas makes temporary copies.'],
      task: { k: 'num', q: 'Roughly how many GB of RAM does the DataFrame need (20 million rows × 100 bytes)?', unit: 'GB', calc: '20e6 * 100 / 1e9', tol: 0.1, learn: L.pd,
        hint: 'Multiply rows by bytes per row, then divide by one billion to get gigabytes.',
        answer: '20,000,000 × 100 B = 2,000,000,000 B = **2 GB**, and the driver’s fetch buffer plus pandas’ copies can double or triple that. On a 4 GB notebook server one such query is an out-of-memory crash. The remedies, in order of preference: **aggregate in SQL**, select fewer columns and rows, then `chunksize`, and only then buy more RAM.',
        sol: { o: { note: { t: '20M rows × 100 bytes = 2 GB: aggregate in SQL or stream with chunksize.' } } } } },

    // ───────────── 5 · Alembic
    { ph: '5 · Alembic', n: 'Migrations', tag: 'CONCEPT', h: 'Schema changes are versioned code, applied in order',
      p: ['Two services share one schema, and the schema changes: a new table, a new index, a new column. If a developer runs `ALTER TABLE` by hand on their laptop, production will never learn about it. **Alembic** (SQLAlchemy’s migration tool) keeps each change as a small **revision file** with an `upgrade()` that applies it and a `downgrade()` that reverses it. Revisions form a chain (`down_revision` points at the previous one), and the database stores the current revision id in an **`alembic_version`** table.', 'Day to day: `alembic revision -m "add addresses"` creates a file; `alembic revision --autogenerate` compares your ORM models with the live database and **drafts** the migration (always review it: it misses renames, which look like a drop plus an add, and some constraint changes); `alembic upgrade head` applies every missing revision; `alembic downgrade -1` reverses the last one. Safe rules: **never edit an applied revision** (write a new one), **test upgrades on a copy of production data**, and make big changes in steps (**expand, then contract**): add the new column nullable, backfill, switch the code, only later add `NOT NULL` or drop the old column.'],
      code: [
        { title: 'PYTHON · ALEMBIC REVISION 0002', noviz: true, src: `"""add addresses

Revision ID: 0002
Revises: 0001
"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"

def upgrade():
    op.create_table(
        "addresses",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("customer_id", sa.Integer, sa.ForeignKey("customers.id"), nullable=False),
        sa.Column("line1", sa.String(120), nullable=False),
        sa.Column("city", sa.String(40), nullable=False),
        sa.Column("is_default", sa.Integer, nullable=False, server_default="0"),
        sa.CheckConstraint("is_default IN (0, 1)", name="ck_addresses_default"),
    )

def downgrade():
    op.drop_table("addresses")` },
        { title: 'SQL · WHAT UPGRADE RUNS', noviz: true, src: `CREATE TABLE addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  line1 VARCHAR(120) NOT NULL,
  city VARCHAR(40) NOT NULL,
  is_default INT NOT NULL DEFAULT 0,
  CONSTRAINT ck_addresses_default CHECK (is_default IN (0, 1)),
  FOREIGN KEY (customer_id) REFERENCES customers (id)
);
UPDATE alembic_version SET version_num = '0002' WHERE version_num = '0001';` }],
      c: ['key', 'The database remembers which revision it is at. Code, schema and history move together, in order.'],
      learn: L.alem,
      add: ['alembic'],
      f: [['py', 'alembic', 'good'], ['alembic', 'mysql', 'good', 'DDL']],
      o: { note: { t: 'Alembic: each schema change is a numbered revision with upgrade() and downgrade().' }, alembic: { s: 'good' } }, m: ['2', '1', '7/10', 'Alembic'] },
    { ph: '5 · Alembic', n: 'A migration’s DDL', h: 'Your turn: write what revision 0002 sends to MySQL',
      p: ['Customers want to save **delivery addresses**. Revision 0002 creates the table shown above. Write the `CREATE TABLE` that its `upgrade()` runs; your schema is tested against the same checks a reviewer would try by hand.'],
      task: { k: 'schema', q: 'Create `addresses` with `id` (generated primary key), `customer_id` (required, a foreign key to `customers`), `line1` (required), `city` (required) and `is_default` (required, default 0, only 0 or 1 allowed).',
        learn: L.ddl,
        sql: { starter: '-- CREATE TABLE addresses ( ... );',
          solution: 'CREATE TABLE addresses (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  customer_id INT NOT NULL,\n  line1 VARCHAR(120) NOT NULL,\n  city VARCHAR(40) NOT NULL,\n  is_default INT NOT NULL DEFAULT 0,\n  CHECK (is_default IN (0, 1)),\n  FOREIGN KEY (customer_id) REFERENCES customers (id)\n);',
          tests: [
            ["INSERT INTO addresses (customer_id, line1, city) VALUES (1, '12 Park Road', 'Pune')", 'ok', 'a normal address (is_default falls back to 0)'],
            ["INSERT INTO addresses (customer_id, line1, city) VALUES (99, '1 Nowhere St', 'Goa')", 'fail', 'an unknown customer is rejected'],
            ["INSERT INTO addresses (customer_id, city) VALUES (1, 'Pune')", 'fail', 'line1 is required'],
            ["INSERT INTO addresses (customer_id, line1, city, is_default) VALUES (1, '5 Hill Rd', 'Pune', 2)", 'fail', 'is_default must be 0 or 1'],
          ] },
        hint: 'customer_id INT NOT NULL with FOREIGN KEY (customer_id) REFERENCES customers (id); is_default INT NOT NULL DEFAULT 0 with CHECK (is_default IN (0, 1)).',
        answer: 'The migration is **just DDL**, and the rules (`NOT NULL`, foreign key, `CHECK`) live **in the database**, so the Python service, the Java service and a hand-run script are all held to them. MySQL 8.0.16+ enforces `CHECK` constraints (older versions parsed and ignored them). Alembic’s `downgrade()` would be `DROP TABLE addresses`. Which service runs migrations? **One** of them, or a separate deploy job, never both.',
        sol: { add: [], o: { note: { t: 'Revision 0002: addresses, with keys and rules enforced by MySQL itself.' }, alembic: { s: 'good' } }, m: ['2', '1', '8/10', 'migrated'] } } },
    { ph: '5 · Alembic', n: 'Migration workflow', h: 'Your turn: ship a schema change safely',
      p: ['The team will add `addresses` to production. Put the workflow in the order that a careful team follows.'],
      task: { k: 'order', q: 'Put the steps of a safe Alembic change in order.',
        items: ['Change the ORM model (or write the DDL by hand)', 'Run `alembic revision --autogenerate -m "add addresses"`', 'Open the generated file and review `upgrade()` and `downgrade()`', 'Run `alembic upgrade head` on a copy of production data', 'Run `alembic upgrade head` in production, then deploy the new code'],
        learn: L.alem,
        hint: 'Draft, then review the draft, then rehearse on a copy, and only then touch production. The schema goes before the code that needs it.',
        answer: '**Model → autogenerate → review → rehearse on a copy → production, then code.** Autogenerate is a **draft**: it cannot tell a rename from a drop-and-add, may miss server defaults, and knows nothing about your data. The rehearsal catches locking and timing (a `ALTER` that takes 40 minutes on a big table). Migrating **before** deploying code means the old code keeps working against the expanded schema, which is the heart of expand-and-contract.',
        sol: { o: { note: { t: 'Model → autogenerate → review → rehearse on a copy → upgrade production → deploy code.' } }, m: ['2', '1', '8/10', 'workflow'] } } },

    // ───────────── 6 · JDBC
    { ph: '6 · JDBC', n: 'JDBC basics', tag: 'CONCEPT', h: 'The same feature in Java, one layer closer to the database',
      p: ['Now the Java team starts from the bottom. **JDBC** is Java’s standard database API, and it mirrors Python’s DB-API. A **`DataSource`** hands out `Connection`s (normally from a pool, next steps). From a connection you create a **`PreparedStatement`** with `?` placeholders, bind values with `setInt(1, id)`, `setString(2, status)` (**indexes start at 1**), run `executeQuery()` for a `SELECT` or `executeUpdate()` for writes, and read a **`ResultSet`** row by row with `while (rs.next())`.', '`Connection`, `PreparedStatement` and `ResultSet` all hold resources, so you must close them. Java’s **try-with-resources** (`try (Connection c = ds.getConnection(); PreparedStatement ps = …) { … }`) closes them in reverse order, **even when an exception is thrown**. With a pool, `close()` on the connection does not close the socket: it **returns the connection to the pool**. Forgetting it is a **connection leak**, and the usual symptom is a service that freezes after an hour with every thread waiting for a connection that never comes back.'],
      code: [
        { title: 'JAVA · JDBC QUERY', noviz: true, src: `record OrderRow(long id, java.sql.Date orderedAt, String status, java.math.BigDecimal total) {}

static final String HISTORY_SQL = """
    SELECT o.id, o.ordered_at, o.status, SUM(i.qty * i.unit_price) AS total
    FROM orders o JOIN order_items i ON i.order_id = o.id
    WHERE o.customer_id = ?
    GROUP BY o.id, o.ordered_at, o.status
    ORDER BY o.ordered_at DESC, o.id DESC
    """;

List<OrderRow> history(DataSource ds, long customerId) throws SQLException {
    List<OrderRow> out = new ArrayList<>();
    try (Connection con = ds.getConnection();                       // borrowed from the pool
         PreparedStatement ps = con.prepareStatement(HISTORY_SQL)) {
        ps.setLong(1, customerId);                                   // placeholders start at 1
        try (ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                out.add(new OrderRow(rs.getLong("id"), rs.getDate("ordered_at"),
                                     rs.getString("status"), rs.getBigDecimal("total")));
            }
        }
    }                                                                // closed in reverse order, even on error
    return out;
}` },
        { title: 'SQL · THE SAME QUERY', noviz: true, src: `SELECT o.id, o.ordered_at, o.status, SUM(i.qty * i.unit_price) AS total
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.customer_id = ?          -- bound with ps.setLong(1, customerId)
GROUP BY o.id, o.ordered_at, o.status
ORDER BY o.ordered_at DESC, o.id DESC` }],
      table: [['Python DB-API', 'JDBC'], ['connect()', 'DataSource.getConnection()'], ['cursor.execute(sql, (v,))', 'ps.setX(1, v); ps.executeQuery()'], ['%s placeholder', '? placeholder'], ['fetchall()', 'while (rs.next())'], ['conn.commit()', 'con.commit() (after setAutoCommit(false))'], ['with … as', 'try-with-resources']],
      c: ['key', 'Always use PreparedStatement with ? placeholders, and always try-with-resources: the pooled connection must go back.'],
      learn: L.jdbc,
      add: ['jdbc'],
      f: [['java', 'jdbc', 'good'], ['jdbc', 'pool', 'good', 'getConnection'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'JDBC: DataSource → Connection → PreparedStatement (? placeholders) → ResultSet.' }, java: { s: 'good' }, jdbc: { s: 'good' } }, m: ['1', '1', '8/10', 'JDBC'] },
    { ph: '6 · JDBC', n: 'close() with a pool', h: 'Your turn: what does Connection.close() do?',
      p: ['A reviewer asks a junior developer why the code calls `con.close()` when the application uses **HikariCP**, and whether that destroys a perfectly good, expensive connection.'],
      task: { k: 'mcq', q: 'With a pooled `DataSource`, what does `close()` on the `Connection` you borrowed actually do?',
        opts: ['It **returns** the connection to the pool (after rolling back anything uncommitted), ready for the next borrower', 'It closes the TCP socket to MySQL and the pool must open a new one next time', 'Nothing: the pool detects unused connections by itself', 'It commits the open transaction and keeps the socket for the same thread'],
        ans: 0, learn: L.jdbc,
        why: ['', 'That would defeat the pool: opening a connection costs a TCP + TLS + authentication handshake (milliseconds to tens of milliseconds). Pools exist to avoid it.', 'The pool cannot know you are done. Without `close()` the connection stays “in use” forever: a **leak**, until the pool is exhausted and requests wait and time out.', 'It never commits for you. Hikari rolls back uncommitted work when the connection is returned, precisely so the next borrower starts clean.'],
        hint: 'The object you hold is a proxy wrapped around the real connection. What would a pool want a “close” to mean?',
        answer: 'The `Connection` from a pool is a **proxy**: its `close()` returns the real connection to the pool (and resets state such as autocommit and any open transaction). That is why try-with-resources is non-negotiable: **every code path must give it back**. Pools can also help you catch mistakes: Hikari’s `leakDetectionThreshold` logs a stack trace for any connection held longer than the threshold.',
        sol: { o: { note: { t: 'close() on a pooled connection = return to the pool. Leaks exhaust it.' } }, m: ['1', '1', '8/10', 'close'] } } },
    { ph: '6 · JDBC', n: 'Sizing the pool', tag: 'CONCEPT', h: 'A bigger pool is usually a slower database',
      p: ['**HikariCP** is the default pool in Spring Boot. Its main setting is `maximumPoolSize` (default 10). It feels natural to think “more traffic, so more connections”, but MySQL has finite CPU cores and disks: past a point, extra connections do not run in parallel, they **queue inside MySQL** and add context switching and memory (each connection costs memory for its buffers and thread). The HikariCP maintainers recommend a **small** pool, sized from throughput: by **Little’s law**, the connections in use at once = **requests per second × seconds each request holds a connection**.', 'Then check the **sum across instances**: if twelve application servers each allow 20 connections that is 240, and MySQL’s `max_connections` is 151 by default. Under load the 152nd connection attempt fails with “Too many connections”, in every instance at once. Other settings that matter: `connectionTimeout` (how long a thread waits for a connection before failing, default 30 s), `maxLifetime` (retire connections before MySQL’s `wait_timeout` or a firewall does), `leakDetectionThreshold`, and `minimumIdle`. Python’s SQLAlchemy has the same ideas under other names (`pool_size`, `max_overflow`, `pool_timeout`, `pool_recycle`).'],
      code: [
        { title: 'JAVA · HIKARICP CONFIGURATION', noviz: true, src: `HikariConfig cfg = new HikariConfig();
cfg.setJdbcUrl("jdbc:mysql://db:3306/shop?useServerPrepStmts=true&cachePrepStmts=true");
cfg.setUsername("shop_app");
cfg.setPassword(System.getenv("DB_PASSWORD"));
cfg.setMaximumPoolSize(10);            // sized from throughput x hold time, not from "how many users"
cfg.setConnectionTimeout(5_000);       // wait max 5 s for a free connection, then fail fast
cfg.setMaxLifetime(1_500_000);         // 25 min: below wait_timeout and any firewall idle timeout
cfg.setLeakDetectionThreshold(10_000); // log a stack trace if a connection is held > 10 s
DataSource ds = new HikariDataSource(cfg);` },
        { title: 'YAML · SPRING BOOT EQUIVALENT', noviz: true, src: `spring:
  datasource:
    url: jdbc:mysql://db:3306/shop
    username: shop_app
    password: \${DB_PASSWORD}
    hikari:
      maximum-pool-size: 10
      connection-timeout: 5000
      max-lifetime: 1500000
      leak-detection-threshold: 10000` }],
      c: ['key', 'Pool size = requests per second × seconds each request holds a connection. Then check instances × pool against max_connections.'],
      learn: L.pool,
      f: [['java', 'jdbc', 'good'], ['jdbc', 'pool', 'good', 'max 10'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'Small pools win: connections in use = requests/s × hold time.' }, pool: { s: 'good' } },
      task: { k: 'num', q: 'The checkout endpoint handles **400 requests per second** and each request holds a connection for **25 ms** (0.025 s). By Little’s law, how many connections are in use on average?', unit: 'connections', calc: '400 * 0.025', tol: 0.1, learn: L.pool,
        hint: 'Connections in use = arrival rate × time each one is held.',
        answer: '400 req/s × 0.025 s = **10 connections** in use on average. A pool of 10–15 handles that with headroom for bursts; a pool of 200 would not make anything faster, and 12 instances × 200 would try to open 2,400 connections against a server that allows 151. If the number looks too high, **make the queries faster** (shorter hold time) before making the pool bigger, and never hold a connection while doing something slow such as an HTTP call.',
        sol: { o: { note: { t: '400 req/s × 25 ms = 10 connections in flight: pool of 10–15, not 200.' } }, m: ['1', '1', '9/10', 'pool sized'] } } },
    { ph: '6 · JDBC', n: 'Transactions in JDBC', tag: 'CONCEPT', h: 'setAutoCommit(false), then commit or rollback',
      p: ['A JDBC connection starts in **autocommit mode**: every statement is its own transaction, committed immediately. That is exactly wrong for placing an order. You call **`con.setAutoCommit(false)`** to start grouping, run the statements, then **`con.commit()`** on success and **`con.rollback()`** in the `catch`. To send many item rows efficiently use **`ps.addBatch()`** for each row and **one `executeBatch()`**; add `rewriteBatchedStatements=true` to the MySQL URL so Connector/J rewrites it into multi-row inserts. To read the generated order id, create the statement with **`Statement.RETURN_GENERATED_KEYS`** and read `ps.getGeneratedKeys()`.', 'Two rules prevent subtle bugs. **Restore autocommit** before the connection returns to the pool (Hikari does it for you, but do not rely on it for other pools). And keep the transaction **short**: do all slow work (calling a payment API, rendering emails) **outside** it, because open transactions hold locks and a pooled connection hostage. Manual transaction code like this is what Spring’s `@Transactional` generates for you (steps ahead); it is worth knowing what is underneath.'],
      code: [
        { title: 'JAVA · PLACE AN ORDER WITH JDBC', noviz: true, src: `long placeOrder(DataSource ds, long customerId, List<Line> lines) throws SQLException {
    try (Connection con = ds.getConnection()) {
        con.setAutoCommit(false);                                   // BEGIN
        try {
            long orderId;
            try (PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO orders (customer_id, status, ordered_at) VALUES (?, 'pending', CURDATE())",
                    Statement.RETURN_GENERATED_KEYS)) {
                ps.setLong(1, customerId);
                ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) { keys.next(); orderId = keys.getLong(1); }
            }
            try (PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?)")) {
                for (Line l : lines) {
                    ps.setLong(1, orderId); ps.setLong(2, l.productId());
                    ps.setInt(3, l.qty());  ps.setBigDecimal(4, l.unitPrice());
                    ps.addBatch();                                  // queue the row
                }
                ps.executeBatch();                                  // one round trip
            }
            con.commit();                                           // COMMIT
            return orderId;
        } catch (SQLException | RuntimeException e) {
            con.rollback();                                         // ROLLBACK: no half order
            throw e;
        }
    }
}` },
        { title: 'SQL · THE SAME TRANSACTION', noviz: true, src: `START TRANSACTION;
INSERT INTO orders (customer_id, status, ordered_at) VALUES (?, 'pending', CURDATE());
INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?), (?, ?, ?, ?);
COMMIT;      -- rollback() sends ROLLBACK instead` }],
      c: ['warn', 'In autocommit mode every statement commits alone. Without setAutoCommit(false) there is no transaction at all.'],
      learn: L.txn.concat([['f', 'jdbc']]),
      f: [['java', 'jdbc', 'good', 'commit / rollback'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'JDBC transaction: setAutoCommit(false) → statements → commit(), or rollback() on any failure.' } }, m: ['1', '1', '9/10', 'JDBC tx'] },
    { ph: '6 · JDBC', n: 'Keyset paging', h: 'Your turn: the next page without OFFSET',
      p: ['“My orders” shows **2 orders per page**, newest first. `LIMIT 2 OFFSET 1000` makes MySQL read and throw away 1,000 rows before returning two, so deep pages get slower and slower. **Keyset (seek) paging** remembers the **last row of the previous page** and asks for rows after it: the cost no longer depends on how deep you are. The sort key must be **unique**, so use `(ordered_at, id)`.', 'Page 1 for Ana returned orders 4 and 3 (dates 2026-02-25 and 2026-02-08). The JDBC code binds the last seen `ordered_at` and `id` and runs the query you will write now.'],
      task: { k: 'sql', q: 'Return page 2 for **customer 1**: `id`, `ordered_at` and `status` of the **2** orders that come **after** order 3 (`ordered_at = 2026-02-08`) in the order newest first, ties by `id` descending. Do not use OFFSET.',
        learn: L.keyset,
        hint: 'WHERE customer_id = 1 AND (ordered_at < ‘2026-02-08’ OR (ordered_at = ‘2026-02-08’ AND id < 3)), ORDER BY ordered_at DESC, id DESC, LIMIT 2.',
        answer: 'The `WHERE` clause says “strictly after (2026-02-08, 3) in this sort order”, and with an index on `(customer_id, ordered_at, id)` MySQL **seeks straight to that position** and reads two rows: orders **2** and **1**. MySQL 8 also accepts the row-constructor form `(ordered_at, id) < (?, ?)`, but its optimizer does not always use the index for it, so the explicit OR form is the safe habit. The trade-off: keyset paging cannot jump to “page 50”, which is fine for infinite scroll and “next / previous”.',
        sql: { starter: '-- page 2: the two orders after (2026-02-08, id 3)\nSELECT id, ordered_at, status FROM orders WHERE customer_id = 1;', ordered: true,
          solution: "SELECT id, ordered_at, status\nFROM orders\nWHERE customer_id = 1\n  AND (ordered_at < '2026-02-08' OR (ordered_at = '2026-02-08' AND id < 3))\nORDER BY ordered_at DESC, id DESC\nLIMIT 2;" },
        sol: { o: { note: { t: 'Keyset page: seek after (ordered_at, id), read two rows. No OFFSET.' }, jdbc: { s: 'good' } }, m: ['1', '1', '9/10', 'keyset'] } } },

    // ───────────── 7 · JPA & Hibernate
    { ph: '7 · JPA & Hibernate', n: 'Persistence context', tag: 'CONCEPT', h: 'JPA maps rows to objects and notices what you changed',
      p: ['Writing `ResultSet` mapping code for every table gets tedious, so Java teams use **JPA** (the standard API) with **Hibernate** (the implementation). You mark a class with `@Entity`, its key with `@Id`, links with `@OneToMany` / `@ManyToOne`, and an **`EntityManager`** (Hibernate’s `Session`) loads and saves objects. The EntityManager’s working set is the **persistence context**: a **first-level cache** keyed by entity type and id, so asking twice for `Order 3` in one transaction returns the **same object** with one query.', 'Objects it loaded are **managed**. At commit (or before a query, a “flush”), Hibernate compares each managed object with the snapshot it took on load, and writes an **`UPDATE`** for anything that differs: this is **dirty checking**, and it means that inside a transaction you never need to call `save()` to update a loaded entity. Lazy relationships are fetched **on first access, inside the session**. After the transaction ends, entities are **detached** and touching an unloaded lazy collection throws `LazyInitializationException`. Same ideas as SQLAlchemy’s Session, with different names.'],
      code: [
        { title: 'JAVA · ENTITIES', noviz: true, src: `@Entity @Table(name = "orders")
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)       // AUTO_INCREMENT
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)          // set LAZY explicitly: the JPA default is EAGER
    @JoinColumn(name = "customer_id")
    private Customer customer;

    private String status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)   // LAZY by default
    private List<OrderItem> items = new ArrayList<>();

    public void setStatus(String status) { this.status = status; }
}

@Transactional
public void ship(long orderId) {
    Order o = em.find(Order.class, orderId);    // SELECT … FROM orders WHERE id = ?
    o.setStatus("shipped");                     // no save() call anywhere
}                                               // commit → flush → UPDATE orders SET status = 'shipped' WHERE id = ?` },
        { title: 'SQL · WHAT HIBERNATE SENT', noviz: true, src: `select o.id, o.customer_id, o.status from orders o where o.id = ?
update orders set customer_id = ?, status = ? where id = ?     -- by default ALL columns; @DynamicUpdate sends only the changed one` }],
      c: ['key', 'Managed entity + changed field + transaction commit = UPDATE. The persistence context is the unit of work.'],
      learn: L.jpa,
      add: ['jpa'],
      f: [['java', 'jpa', 'good'], ['jpa', 'jdbc', 'good', 'generates SQL'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'JPA: EntityManager + persistence context. Dirty checking turns field changes into UPDATEs.' }, jpa: { s: 'good' } }, m: ['1', '1', '9/10', 'JPA'] },
    { ph: '7 · JPA & Hibernate', n: 'Dirty checking', h: 'Your turn: no save(), will it update?',
      p: ['The `ship` method above loads an order, changes one field and never calls `save()`, `persist()` or `merge()`. A new developer is sure it is a bug and wants to add `repository.save(order)`.'],
      task: { k: 'mcq', q: 'What happens when the `@Transactional` method returns normally?',
        opts: ['Hibernate flushes at commit and sends an `UPDATE` for the changed order', 'Nothing is written: without `save()` the change stays only in memory', 'An exception is thrown because the entity was modified without being saved', 'Hibernate inserts a second copy of the order'],
        ans: 0, learn: L.jpa,
        why: ['', 'That is the behaviour of a **detached** object or code outside a transaction. Inside a transaction, the entity is managed and tracked.', 'JPA has no such rule: modifying managed entities is the normal way to update them.', 'An insert happens only for new (transient) objects that you `persist`. This one has an id and is managed.'],
        hint: 'The object came from `em.find` in this transaction. Is it managed or detached?',
        answer: '**Dirty checking** writes the `UPDATE` at flush/commit. `save()` on an already managed entity is a harmless no-op, which is why both styles seem to work. It does **not** work outside a transaction, or for an object loaded in a previous transaction and passed in from elsewhere (that one is detached and needs `merge`). Two consequences to remember: accidental setter calls (for example, normalising a field in a getter) **will** be saved, and the flush before a query can emit an UPDATE earlier than you expect.',
        sol: { o: { note: { t: 'Managed entities are saved by dirty checking at commit: no save() needed.' } }, m: ['1', '1', '9/10', 'dirty'] } } },
    { ph: '7 · JPA & Hibernate', n: 'Fetching & N+1', tag: 'CONCEPT', h: 'The same N+1 problem, and the JPQL that fixes it',
      p: ['Hibernate has the identical trap. `customerRepository.findAll()` then `customer.getOrders().size()` in a loop issues **1 + N** queries, and a `@ManyToOne` mapped without `fetch = LAZY` is **EAGER by default** (JPA’s default for `@ManyToOne` and `@OneToOne`), so even loading orders can silently load every customer, one query each. The first defence is to **declare every association `LAZY`** and fetch deliberately per use case.', 'The tools: **`JOIN FETCH`** in JPQL (`select c from Customer c left join fetch c.orders`) adds the join and fills the collection in the same query; an **`@EntityGraph`** does the same declaratively on a repository method; **`@BatchSize(size = 50)`** (or `hibernate.default_batch_fetch_size`) loads lazy collections for **up to 50 parents per `IN` query**, turning 1 + N into 1 + N/50 with no code change. Caveats: do not `JOIN FETCH` two collections in one query (**`MultipleBagFetchException`** or a cartesian product), and **never paginate a fetch-joined collection** (Hibernate warns “firstResult/maxResults specified with collection fetch; applying in memory”: it loads everything, then slices).'],
      code: [
        { title: 'JAVA · FETCH PLANS', noviz: true, src: `// N+1: findAll() = 1 query, then getOrders() lazily = N queries
for (Customer c : customerRepository.findAll()) {
    log.info("{} has {} orders", c.getName(), c.getOrders().size());
}

// one query: JOIN FETCH fills the collection
@Query("select distinct c from Customer c left join fetch c.orders")
List<Customer> findAllWithOrders();

// declarative alternative on a repository method
@EntityGraph(attributePaths = {"orders"})
List<Customer> findByCity(String city);

// 1 + N/50 queries without touching the queries
@OneToMany(mappedBy = "customer")
@BatchSize(size = 50)
private List<Order> orders;` },
        { title: 'SQL · WHAT JOIN FETCH SENDS', noviz: true, src: `select c.id, c.name, o.id, o.status
from customers c left join orders o on o.customer_id = c.id` }],
      table: [['Tool', 'Effect', 'Watch out'], ['fetch = LAZY on every association', 'nothing loads unless asked', 'LazyInitializationException outside the transaction'], ['JOIN FETCH / @EntityGraph', 'one query with a join', 'one collection only; no pagination on it'], ['@BatchSize', 'IN (…) per 50 parents', 'still more than one query'], ['DTO projection (select new …)', 'only the columns you need', 'read-only, not managed']],
      c: ['key', 'Make everything LAZY, then fetch exactly what the use case needs, and check the SQL log.'],
      learn: L.jpan1,
      f: [['java', 'jpa', 'good'], ['jpa', 'jdbc', 'good', 'JOIN FETCH'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'Hibernate: LAZY everywhere, JOIN FETCH or @EntityGraph per use case, @BatchSize as a safety net.' } }, m: ['2', '1', '10/10', 'fetch'] },
    { ph: '7 · JPA & Hibernate', n: 'The fetch-join SQL', h: 'Your turn: the graph in one query',
      p: ['The order history screen also lists **what is in each order**: product name, quantity and unit price. A `JOIN FETCH` of `orders` → `items` → `product` would produce one wide result. Write the SQL Hibernate generates for **customer 1**.'],
      task: { k: 'sql', q: 'Return `order_id` (`o.id`), product `name`, `qty` and `unit_price` for every line of **customer 1’s** orders, ordered by order id then item id.',
        learn: L.jpan1,
        hint: 'FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id, WHERE o.customer_id = 1, ORDER BY o.id, i.id.',
        answer: '**Eight rows**: order 1 (2 lines), order 2 (2), order 3 (3) and order 4 (1). One query loads the whole object graph, which is exactly what `JOIN FETCH` does, but note the cost: the order’s columns repeat on every line, and if you also fetched `customer.orders` and `customer.reviews` the rows would **multiply**. The alternative of three small queries (`selectinload` in Python, `@BatchSize` in Java) trades one round trip for flat rows.',
        sql: { starter: '-- every line of customer 1’s orders, with the product name\nSELECT * FROM order_items;', ordered: true,
          solution: 'SELECT o.id AS order_id, p.name, i.qty, i.unit_price\nFROM orders o\nJOIN order_items i ON i.order_id = o.id\nJOIN products p ON p.id = i.product_id\nWHERE o.customer_id = 1\nORDER BY o.id, i.id;' },
        sol: { o: { note: { t: 'JOIN FETCH of orders → items → product: one query, 8 wide rows.' }, jpa: { s: 'good' } }, m: ['1', '1', '10/10', 'join fetch'] } } },
    { ph: '7 · JPA & Hibernate', n: 'JPA pitfalls', h: 'Your turn: which statements are true?',
      p: ['A code review of the Java service finds several of the usual JPA surprises. Decide which of the statements below are accurate.'],
      task: { k: 'multi', q: 'Which statements about JPA/Hibernate are TRUE? (select all that apply)',
        opts: ['`@ManyToOne` and `@OneToOne` are **EAGER by default**, so declare `fetch = FetchType.LAZY` explicitly', '`@OneToMany` collections are **LAZY by default**', 'A `JOIN FETCH` of two different `List` collections can throw `MultipleBagFetchException` or multiply rows', 'Marking every association `EAGER` is the cleanest fix for N+1', 'A Lombok-generated `toString()` that prints a lazy collection is harmless', 'Open-session-in-view lets controllers touch lazy fields, and so it hides N+1 queries until production'],
        ans: [0, 1, 2, 5], learn: L.jpan1,
        why: ['', '', '', 'EAGER is decided at **mapping time for every query**, so each screen pays for data it never shows, and it can still produce N+1 (EAGER via `findAll()` loads each parent’s relations one by one).', '`toString()` runs outside your control (logging, debuggers) and triggers lazy loads, or recurses forever through a bidirectional link.', ''],
        hint: 'Remember the defaults: a “to-one” link is eager, a “to-many” link is lazy. Then ask which choices are made per query rather than globally.',
        answer: 'True: (0) the eager default for to-one links, (1) lazy collections, (2) two bag fetches, (5) open-session-in-view (Spring Boot enables `spring.jpa.open-in-view` by default) keeps the session open through the view layer, so lazy loads **succeed silently** during rendering instead of failing fast: turn it off and fetch what the use case needs. False: global EAGER is the opposite of the fix, and a naive `toString()` is a classic source of surprise queries and `StackOverflowError`.',
        sol: { o: { note: { t: 'LAZY on to-one links, no global EAGER, one collection per fetch join, open-in-view off.' } }, m: ['1', '1', '10/10', 'pitfalls'] } } },

    // ───────────── 8 · Spring Data JPA
    { ph: '8 · Spring Data JPA', n: 'Repositories', tag: 'CONCEPT', h: 'Declare an interface; Spring writes the implementation',
      p: ['**Spring Data JPA** removes the boilerplate above the EntityManager. You declare `interface OrderRepository extends JpaRepository<Order, Long>` and get `findById`, `save`, `delete`, `findAll(Pageable)` for free. You can also add **derived query methods** whose **names are parsed into JPQL**: `findFirstByCustomerIdAndStatusOrderByOrderedAtDesc(long customerId, String status)` becomes `WHERE customer_id = ? AND status = ? ORDER BY ordered_at DESC LIMIT 1`. When a name gets silly, write the query yourself with **`@Query`** (JPQL, or `nativeQuery = true` for plain SQL).', 'Paging: pass a **`Pageable`** (`PageRequest.of(page, size, Sort.by("orderedAt").descending())`). A `Page<Order>` result costs **two queries**: the page with `LIMIT/OFFSET` **and a `count(*)`** for the total; `Slice<Order>` skips the count and only knows “is there a next page”. Both use **OFFSET**, so deep pages get slow (use keyset paging like you wrote before for huge tables). Remember that repositories return **entities**: for a read-only screen, a **projection** (an interface or record with just the fields, or a DTO constructor expression) selects only those columns.'],
      code: [
        { title: 'JAVA · SPRING DATA REPOSITORY', noviz: true, src: `public interface OrderRepository extends JpaRepository<Order, Long> {

    // derived query: the NAME is the query
    Optional<Order> findFirstByCustomerIdAndStatusOrderByOrderedAtDesc(long customerId, String status);

    // explicit JPQL with a fetch plan; entity graph avoids N+1 for items
    @EntityGraph(attributePaths = "items")
    @Query("select o from Order o where o.customer.id = :cid order by o.orderedAt desc, o.id desc")
    List<Order> history(@Param("cid") long customerId);

    // projection: only the columns the page shows
    @Query("""
        select o.id as id, o.orderedAt as orderedAt, o.status as status,
               sum(i.qty * i.unitPrice) as total
        from Order o join o.items i where o.customer.id = :cid
        group by o.id, o.orderedAt, o.status order by o.orderedAt desc, o.id desc""")
    Page<OrderSummary> summaries(@Param("cid") long customerId, Pageable pageable);
}

Page<OrderSummary> page = repo.summaries(1L, PageRequest.of(0, 2));   // LIMIT 2 + a count query` },
        { title: 'SQL · WHAT THE DERIVED QUERY SENDS', noviz: true, src: `select o.id, o.customer_id, o.status, o.ordered_at
from orders o
where o.customer_id = ? and o.status = ?
order by o.ordered_at desc
limit 1

-- a Page also runs:   select count(o.id) from orders o join order_items i … where o.customer_id = ?` }],
      c: ['key', 'A method name or an @Query becomes SQL. Pageable adds LIMIT/OFFSET and, for Page, a count query.'],
      learn: L.spring,
      add: ['spring'],
      f: [['java', 'spring', 'good'], ['spring', 'jpa', 'good', 'derived queries'], ['jpa', 'jdbc', 'good'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: 'Spring Data: JpaRepository gives CRUD, derived queries, @Query, paging, projections.' }, spring: { s: 'good' } }, m: ['1', '1', '10/10', 'Spring Data'] },
    { ph: '8 · Spring Data JPA', n: 'A derived query', h: 'Your turn: the SQL behind a method name',
      p: ['The repository method `findFirstByCustomerIdAndStatusOrderByOrderedAtDesc(1L, "shipped")` answers “what was Ana’s **most recent shipped** order?” for a tracking widget. Write the SQL Spring Data generates.'],
      task: { k: 'sql', q: 'Return `id`, `status` and `ordered_at` of customer 1’s **most recent order with status `shipped`**: one row.',
        learn: L.spring,
        hint: 'WHERE customer_id = 1 AND status = ‘shipped’ ORDER BY ordered_at DESC LIMIT 1.',
        answer: 'Order **2** (shipped on 2026-01-20; order 1 is older and orders 3 and 4 are not shipped). The method name parsed into `where customer_id = ? and status = ? order by ordered_at desc limit 1`: **`First`** is `LIMIT 1`, **`By…And…`** is the `WHERE`, **`OrderBy…Desc`** is the sort. A composite index on `(customer_id, status, ordered_at)` makes this a single index seek. Name parsing is nice for short queries; once a name reads like a paragraph, switch to `@Query`.',
        sql: { starter: '-- Ana’s latest shipped order\nSELECT * FROM orders WHERE customer_id = 1;', ordered: true,
          solution: "SELECT id, status, ordered_at\nFROM orders\nWHERE customer_id = 1 AND status = 'shipped'\nORDER BY ordered_at DESC\nLIMIT 1;" },
        sol: { o: { note: { t: 'findFirstBy…OrderBy…Desc = WHERE + ORDER BY + LIMIT 1.' }, spring: { s: 'good' } }, m: ['1', '1', '10/10', 'derived'] } } },
    { ph: '8 · Spring Data JPA', n: '@Transactional', tag: 'CONCEPT', h: 'Declarative transactions: powerful, with sharp edges',
      p: ['Instead of `setAutoCommit(false)` and `try/catch`, Spring lets you annotate a service method with **`@Transactional`**. Spring wraps the bean in a **proxy** that begins a transaction before the method, **commits** if it returns normally and **rolls back** if it throws. Repository calls made inside it join the same transaction and share one EntityManager, so the order, items and stock update from earlier become all-or-nothing with a single annotation. `@Transactional(readOnly = true)` is a hint for queries (Hibernate skips dirty checking, and the driver may route to a replica).', 'The edges are all consequences of the **proxy**. (1) **Self-invocation:** calling `this.otherTransactionalMethod()` from the same class bypasses the proxy, so its annotation is ignored. (2) **Visibility:** the annotation only applies to public methods called from **outside** the bean. (3) **Rollback rules:** by default only **unchecked** exceptions (`RuntimeException`, `Error`) roll back; a **checked** exception (`IOException`, your own `extends Exception`) **commits** unless you write `rollbackFor = Exception.class`. (4) **Swallowing** the exception in a `catch` means the proxy never sees it, so it commits. (5) Keep the transaction short: no HTTP calls inside it.'],
      code: [
        { title: 'JAVA · @TRANSACTIONAL', noviz: true, src: `@Service
public class CheckoutService {
    private final OrderRepository orders;
    private final ProductRepository products;

    @Transactional(rollbackFor = Exception.class)          // also roll back on checked exceptions
    public long placeOrder(long customerId, List<Line> lines) throws OutOfStockException {
        Order order = orders.save(new Order(customerId));          // INSERT orders
        for (Line l : lines) {
            int updated = products.reserveStock(l.productId(), l.qty());   // UPDATE … WHERE stock >= ?
            if (updated == 0) throw new OutOfStockException(l.productId());  // rolls back everything above
            order.addItem(l.productId(), l.qty(), l.unitPrice());          // INSERT order_items at flush
        }
        return order.getId();                                       // COMMIT when the proxy sees a normal return
    }

    @Transactional(readOnly = true)
    public List<OrderSummary> history(long customerId) { return orders.summaries(customerId, Pageable.unpaged()).getContent(); }
}` },
        { title: 'SQL · WHAT SPRING ISSUES', noviz: true, src: `-- begin (proxy)
insert into orders (customer_id, status, ordered_at) values (?, ?, ?)
update products set stock = stock - ? where id = ? and stock >= ?
insert into order_items (order_id, product_id, qty, unit_price) values (?, ?, ?, ?)
-- commit (normal return)  |  rollback (exception that matches the rollback rule)` }],
      c: ['warn', 'A checked exception commits by default, and so does an exception you catch and swallow. Both leave half-done work behind.'],
      learn: L.tx,
      f: [['java', 'spring', 'good', '@Transactional'], ['spring', 'jpa', 'good'], ['jpa', 'jdbc', 'good'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good']],
      o: { note: { t: '@Transactional = proxy around the method: commit on return, rollback on unchecked exceptions only.' } }, m: ['1', '1', '10/10', '@Transactional'] },
    { ph: '8 · Spring Data JPA', n: 'Rollback rules', h: 'Your turn: what really rolls back?',
      p: ['A support ticket says “orders sometimes exist without items”. The service has several `@Transactional` methods and a few habits that look innocent. Judge each statement.'],
      task: { k: 'multi', q: 'Which statements about Spring’s `@Transactional` are TRUE? (select all that apply)',
        opts: ['A `RuntimeException` thrown out of the method rolls the transaction back by default', 'A checked exception such as `IOException` rolls back by default', 'Calling another `@Transactional` method on `this` (same class) does not go through the proxy, so its settings are ignored', '`@Transactional` on a `private` method is applied', '`readOnly = true` is a hint that lets Hibernate and the driver optimise read-only work', 'Catching the exception inside the method and not rethrowing it still rolls back'],
        ans: [0, 2, 4], learn: L.tx,
        why: ['', 'Checked exceptions **commit** by default (a design decision inherited from EJB). Use `rollbackFor = Exception.class` when your business exceptions are checked.', '', 'Proxies intercept calls to public methods from other beans. A private method is never intercepted.', '', 'If the proxy never sees the exception, it sees a normal return and **commits**. Rethrow, or call `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`.'],
        hint: 'Everything here is a consequence of one fact: the transaction logic lives in a proxy that wraps calls coming from other beans.',
        answer: 'True: (0) runtime exceptions roll back, (2) self-invocation bypasses the proxy, (4) `readOnly` is an optimisation hint. False: a checked exception **commits**, private methods are not advised, and a swallowed exception **commits** whatever was already written. “Orders without items” is typically one of those two: an exception caught and logged halfway through `placeOrder`, or a checked `OutOfStockException` with no `rollbackFor`.',
        sol: { o: { note: { t: 'Roll back on unchecked exceptions; checked ones and swallowed ones commit.' } }, m: ['1', '1', '10/10', 'rollback'] } } },

    // ───────────── 9 · Flyway & Liquibase
    { ph: '9 · Flyway & Liquibase', n: 'Flyway & Liquibase', tag: 'CONCEPT', h: 'The Java ecosystem’s migration tools',
      p: ['The Java team needs the same discipline as Alembic. **Flyway** keeps **versioned SQL files** in `db/migration` named `V1__create_tables.sql`, `V2__add_addresses.sql`, … It runs on application startup (Spring Boot does it automatically when it is on the classpath), applies files not yet recorded in the **`flyway_schema_history`** table in version order, and stores each file’s **checksum**. **Liquibase** instead describes changes as **changesets** (YAML, XML, JSON or SQL) with an `id` and `author`, tracked in **`DATABASECHANGELOG`**, and it can generate rollbacks and run conditional changes (“only if the column does not exist”).', 'Both give you the guarantees you want: **ordered**, **exactly once**, **recorded**, **repeatable on a new machine**. And both stop you from the worst habit: if you **edit a migration that has already been applied**, Flyway’s `validate` compares checksums and **refuses to start** (“Migration checksum mismatch”). The right move is always a **new** migration. Other rules: one migration, one concern; never run application code from a migration; for large tables use online schema-change tools or expand/contract; and **one tool owns the schema**: if Alembic and Flyway both manage the same database, they will fight.'],
      code: [
        { title: 'SQL · V3__ORDER_STATUS_HISTORY.SQL', noviz: true, src: `-- src/main/resources/db/migration/V3__order_status_history.sql
CREATE TABLE order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status VARCHAR(10) NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders (id)
);
CREATE INDEX ix_osh_order ON order_status_history (order_id, changed_at);` },
        { title: 'YAML · LIQUIBASE CHANGESET', noviz: true, src: `databaseChangeLog:
  - changeSet:
      id: 3-order-status-history
      author: shop-team
      changes:
        - createTable:
            tableName: order_status_history
            columns:
              - column: { name: id, type: INT, autoIncrement: true, constraints: { primaryKey: true } }
              - column: { name: order_id, type: INT, constraints: { nullable: false, foreignKeyName: fk_osh_order, references: orders(id) } }
              - column: { name: status, type: VARCHAR(10), constraints: { nullable: false } }
              - column: { name: changed_at, type: DATETIME, defaultValueComputed: CURRENT_TIMESTAMP }
        - createIndex: { tableName: order_status_history, indexName: ix_osh_order, columns: [{ column: { name: order_id } }, { column: { name: changed_at } }] }` },
        { title: 'JAVA · FLYWAY AT STARTUP', noviz: true, src: `// Spring Boot runs this automatically; shown here to see what happens
Flyway flyway = Flyway.configure()
    .dataSource(ds)
    .locations("classpath:db/migration")
    .validateOnMigrate(true)        // refuse to continue if an applied file changed
    .load();
flyway.migrate();                   // applies V3 if flyway_schema_history is at V2` }],
      c: ['key', 'Applied migrations are history: never edit them. Fix forward with a new version.'],
      learn: L.mig,
      add: ['flyway'],
      f: [['java', 'flyway', 'good'], ['flyway', 'mysql', 'good', 'DDL, in order']],
      o: { note: { t: 'Flyway/Liquibase: ordered, exactly-once, checksummed schema changes, run at startup.' }, flyway: { s: 'good' } }, m: ['1', '1', '10/10', 'Flyway'] },
    { ph: '9 · Flyway & Liquibase', n: 'Migration V3', h: 'Your turn: write migration V3',
      p: ['Product wants a **history of order status changes** (“paid at 10:02, shipped at 14:30”). Write the migration `V3` creates: a table `order_status_history` with a generated id, the order it belongs to (a foreign key), the status (required) and a timestamp that defaults to now, plus an **index** to read one order’s history in time order.'],
      task: { k: 'schema', q: 'Create `order_status_history` (`id`, `order_id` → `orders`, `status` required, `changed_at` required with default `CURRENT_TIMESTAMP`) and an index on `(order_id, changed_at)`.',
        learn: L.mig,
        sql: { starter: '-- V3__order_status_history.sql',
          solution: 'CREATE TABLE order_status_history (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  order_id INT NOT NULL,\n  status VARCHAR(10) NOT NULL,\n  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  FOREIGN KEY (order_id) REFERENCES orders (id)\n);\nCREATE INDEX ix_osh_order ON order_status_history (order_id, changed_at);',
          tests: [
            ["INSERT INTO order_status_history (order_id, status) VALUES (1, 'shipped')", 'ok', 'a history row (changed_at defaults to now)'],
            ["INSERT INTO order_status_history (order_id, status, changed_at) VALUES (2, 'paid', '2026-01-21 10:02:00')", 'ok', 'an explicit timestamp'],
            ["INSERT INTO order_status_history (order_id, status) VALUES (999, 'paid')", 'fail', 'an unknown order is rejected'],
            ["INSERT INTO order_status_history (order_id) VALUES (1)", 'fail', 'a history row needs a status'],
          ] },
        hint: 'CREATE TABLE with order_id INT NOT NULL and FOREIGN KEY (order_id) REFERENCES orders (id), changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP; then CREATE INDEX … ON order_status_history (order_id, changed_at).',
        answer: 'Two statements in one file (Flyway runs the file in order; on MySQL each DDL statement commits implicitly, so a half-applied migration cannot be rolled back: keep each file small). The **composite index** `(order_id, changed_at)` serves `WHERE order_id = ? ORDER BY changed_at` without a sort. Because the file is now **applied**, Flyway stores its checksum: any later change goes into `V4__…`.',
        sol: { o: { note: { t: 'V3: order_status_history with FK, defaults and a composite index.' }, flyway: { s: 'good' } }, m: ['1', '1', '10/10', 'V3'] } } },
    { ph: '9 · Flyway & Liquibase', n: 'An edited migration', h: 'Your turn: the checksum mismatch',
      p: ['A developer notices a typo in `V3__order_status_history.sql` (`VARCHAR(10)` should be `VARCHAR(20)`), fixes it in place and pushes. The app **refuses to start in staging** with `Validate failed: Migrations have failed validation … checksum mismatch for migration version 3`.'],
      task: { k: 'mcq', q: 'What is the correct way to fix the column size?',
        opts: ['Revert the edit to V3 and add **`V4__widen_status.sql`** with `ALTER TABLE order_status_history MODIFY status VARCHAR(20) NOT NULL`', 'Delete the `flyway_schema_history` row for V3 so it runs again', 'Turn off validation (`validateOnMigrate=false`) so the checksum is ignored', 'Drop the table in every environment and let V3 recreate it'],
        ans: 0, learn: L.mig,
        why: ['', 'Re-running V3 would fail (the table exists) or, worse, drop and recreate it, and every environment would then differ in history.', 'Silencing the check means environments quietly diverge: staging runs the new V3, production ran the old one, and nobody can tell which schema is right.', 'Dropping tables destroys data and is impossible in production; it also teaches the team that history is editable.'],
        hint: 'An applied migration is history. What do you do to history you want to change?',
        answer: '**Revert and move forward**: V3 stays exactly as it was applied (its checksum is a promise that production ran this text), and V4 widens the column. On very large tables the `ALTER` itself needs care (online DDL, `ALGORITHM=INPLACE`, or an expand/contract plan). For genuinely local mistakes **before** anyone applied the file, editing is fine: that is what `flyway clean` on a dev database is for.',
        sol: { o: { note: { t: 'Never edit an applied migration: add V4 that fixes it.' } }, m: ['1', '1', '10/10', 'fix forward'] } } },

    // ───────────── 10 · Transactions in code
    { ph: '10 · Transactions in code', n: 'Lost updates', tag: 'CONCEPT', h: 'Read-modify-write in code races; one SQL statement does not',
      p: ['Both services must reduce **stock** when an order is placed. The tempting code is **read-modify-write**: `product = repo.findById(5); product.setStock(product.getStock() - qty); save(product)` (or `SELECT stock …`, subtract in Python, `UPDATE … SET stock = 6`). Two customers checking out at the same moment both read **stock 8**; one writes 6, the other writes 1; the final value is wrong and **one sale vanished**. This is a **lost update**, and no amount of `try/commit` in the application prevents it, because the race happens between the read and the write.', 'The fix is to let the database do the arithmetic **atomically** in one statement and to put the rule in the `WHERE`: `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`. MySQL locks the row for the duration of the statement, applies the subtraction to the **current** value, and reports **rows affected**: **1** means you got the stock, **0** means someone else did (or there was not enough), so you roll back and tell the customer. Other tools: `SELECT … FOR UPDATE` (lock first, then update), a **version column** (optimistic locking, JPA’s `@Version`: the UPDATE adds `AND version = ?` and a failure means “retry”), or a unique constraint plus **retry on deadlock / serialization errors**, since a deadlock victim must be retried by your code.'],
      code: [
        { title: 'PYTHON · ATOMIC STOCK UPDATE', noviz: true, src: `cur.execute(
    "UPDATE products SET stock = stock - %s WHERE id = %s AND stock >= %s",
    (qty, product_id, qty))
if cur.rowcount == 0:                       # nobody had enough stock: abort the whole order
    conn.rollback()
    raise OutOfStock(product_id)` },
        { title: 'JAVA · THE SAME WITH SPRING DATA', noviz: true, src: `@Modifying
@Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
int reserveStock(@Param("id") long id, @Param("qty") int qty);     // returns rows affected

// optimistic alternative: @Version Long version; Hibernate adds "and version = ?" and throws on conflict
// retry policy: catch CannotAcquireLockException / OptimisticLockingFailureException, rerun the WHOLE transaction` },
        { title: 'SQL · THE RACE AND THE FIX', noviz: true, src: `-- two sessions, stock = 8, each buys some: read-modify-write loses one sale
-- A: SELECT stock ...  -> 8          B: SELECT stock ... -> 8
-- A: UPDATE ... SET stock = 6        B: UPDATE ... SET stock = 1      (final 1, should be -1 → error)

-- atomic: the check and the change are one statement
UPDATE products SET stock = stock - 2 WHERE id = 5 AND stock >= 2;   -- 1 row affected
UPDATE products SET stock = stock - 7 WHERE id = 5 AND stock >= 7;   -- 0 rows affected: refused` }],
      c: ['key', 'Do arithmetic and checks in one UPDATE. Rows affected = 0 is your signal to roll back.'],
      learn: L.atomic,
      show: ['py', 'java', 'sqla', 'jdbc', 'jpa', 'spring', 'pool', 'products', 'orders', 'items', 'customers', 'mysql', 'note'],
      f: [['py', 'sqla', 'good'], ['java', 'spring', 'good'], ['sqla', 'pool', 'good'], ['spring', 'pool', 'good'], ['pool', 'mysql', 'good', 'atomic UPDATE']],
      o: { note: { t: 'Lost update: read-modify-write races. UPDATE … SET stock = stock - ? WHERE stock >= ? is atomic.' }, products: { s: 'good' } }, m: ['1', '1', '10/10', 'atomic'] },
    { ph: '10 · Transactions in code', n: 'Two buyers, 8 in stock', h: 'Your turn: the guarded UPDATE',
      p: ['The Noise-cancelling Headphones (product 5) have **8 in stock**. Buyer A wants **2** and buyer B wants **7**; their requests arrive one after the other. Run A’s and B’s atomic updates **in that order** and then show the product’s `id` and `stock`. B must be refused by the `WHERE`, not by application code.'],
      task: { k: 'sql', q: 'Run `UPDATE … SET stock = stock - 2 … AND stock >= 2` for product 5 (buyer A), then the same with 7 (buyer B), then return `id` and `stock` of product 5.',
        learn: L.atomic,
        hint: 'UPDATE products SET stock = stock - 2 WHERE id = 5 AND stock >= 2; then the same with 7; finally SELECT id, stock FROM products WHERE id = 5.',
        answer: 'Stock ends at **6**: A’s update leaves 6, B’s `stock >= 7` is false (0 rows affected), so nothing is subtracted and **stock never goes negative**. In code you would check the rows-affected count, roll back B’s whole order and show “only 6 left”. If you wrote `SET stock = stock - 7` without the guard, the table would hold **-1**, which is why the rule also belongs in the schema as `CHECK (stock >= 0)`.',
        sql: { starter: '-- buyer A (2) then buyer B (7); show product 5’s stock\nSELECT id, stock FROM products WHERE id = 5;', ordered: true,
          solution: 'UPDATE products SET stock = stock - 2 WHERE id = 5 AND stock >= 2;\nUPDATE products SET stock = stock - 7 WHERE id = 5 AND stock >= 7;\nSELECT id, stock FROM products WHERE id = 5;' },
        sol: { o: { note: { t: 'A gets 2 (stock 6); B’s guarded update affects 0 rows: no overselling.' } }, m: ['1', '1', '10/10', 'no oversell'] } } },

    // ───────────── 11 · Growing past MySQL
    { ph: '11 · Growing past MySQL', n: 'The product grows', tag: 'SETUP', h: 'Four new requirements, and an events table that never stops',
      p: ['Six months later ShopLine is a success, and the roadmap lands. **(1) An activity feed**: “recently viewed” and “you searched for…”, built from the click stream. **(2) Sessions**: keep customers logged in across servers. **(3) A catalogue** of 50,000 products from many suppliers, where a book has `pages` and `author`, a jacket has `size` and `waterproof`, and a new supplier brings new attributes weekly. **(4) Recommendations**: “customers who bought this also bought…”. The default reflex is “put it in MySQL, we know it”. The senior move is to ask **how each data set is read and written**, and what **fails** if it is slow or briefly wrong.', 'The first sign of trouble is already in the data: **`events`** receives a row for every page view, search and click. In the seed it is 400 rows over 20 days, **growing every day**. Look at what that curve means for a table that is **append-only** (rows are never updated), **time-ordered**, and read mostly as “the latest N rows for one customer” or as aggregates. Compare that to `orders`, which is small, relational and must be **exactly right**. They are different workloads, and the next steps decide where each belongs.'],
      table: [['Data set', 'Write pattern', 'Read pattern', 'If it is wrong or slow…'], ['Orders & payments', 'few, transactional, multi-row', 'by customer, joins, reports', 'money is lost'], ['Sessions', 'constant, tiny, expire in minutes', 'one key lookup per request', 'users are logged out'], ['Catalogue', 'rare, flexible shape', 'search and filter by any attribute', 'a product is hard to find'], ['Activity feed (events)', 'huge append-only stream', 'latest N for one customer; aggregates', 'a feed is a bit stale'], ['Recommendations', 'batch recomputed', 'fast lookup, or multi-hop traversal', 'a suggestion is weaker']],
      c: ['key', 'Choose storage from access patterns and failure costs, not from fashion and not from habit.'],
      learn: L.grow,
      show: ['mysql', 'customers', 'products', 'orders', 'items', 'events', 'py', 'java', 'note'],
      f: [['py', 'events', 'good', 'writes constantly'], ['java', 'events', 'good']],
      o: { note: { t: 'Five data sets with five different workloads. events grows every day and is append-only.' }, events: { s: 'bad' } }, m: ['1', '1', '10/10', 'growth'],
      task: { k: 'sql', q: 'Show the **growth** of the `events` log: return `d` (the date of `created_at`) and `n` (how many events happened that day), ordered by date.',
        learn: L.grow,
        hint: 'SELECT DATE(created_at) AS d, COUNT(1) AS n FROM events GROUP BY DATE(created_at) ORDER BY d.',
        answer: 'Twenty rows: **3, 5, 7, 9, … 39** events per day, then a single event on the last day (the data stops mid-day). Each day adds **two more events than the day before**, so the log grows **quadratically** in this toy data and, in a real shop, with traffic. A table that gains tens of millions of rows a day makes `GROUP BY` scans slow, bloats backups and buffer pool, and competes with checkout for the same server. That is the signal to treat events differently from orders.',
        sql: { starter: '-- events per day\nSELECT * FROM events;', ordered: true,
          solution: 'SELECT DATE(created_at) AS d, COUNT(1) AS n\nFROM events\nGROUP BY DATE(created_at)\nORDER BY d;' },
        sol: { o: { note: { t: 'events per day: 3, 5, 7 … 39. Growth is the signal.' } }, m: ['1', '1', '11/12', 'growth seen'] } } },
    { ph: '11 · Growing past MySQL', n: 'SQL vs NoSQL', tag: 'CONCEPT', h: 'Five families of stores, each good at one access pattern',
      p: ['“NoSQL” means “not only the relational model”. **Relational (MySQL)**: tables, joins, constraints, **multi-row ACID transactions**, ad-hoc queries; scales up well and out with effort (replicas for reads, sharding for writes). **Document (MongoDB)**: one JSON-like document per entity, flexible shape, great when you read and write **a whole aggregate** (a product with all its attributes) by key or by a few indexed fields. **Key-value (Redis, DynamoDB)**: `get(key)` / `set(key, value)` at memory speed with **TTL expiry**; no query language beyond the key. **Wide-column (Cassandra, HBase, Bigtable)**: rows partitioned by a key and **sorted within the partition**, built for **huge write volumes** and queries you design in advance. **Graph (Neo4j)**: nodes and edges, built for **multi-hop traversals** (friends of friends).', 'Two ideas decide most choices. **Access patterns**: relational databases let you ask *any* question later (flexible reads, normalised writes); most NoSQL stores make **one family of questions** extremely cheap and everything else awkward, so you design the data around the queries you know. **CAP and consistency**: when a network partition splits replicas, a distributed store must choose between **consistency** (refuse some requests rather than return stale or conflicting data) and **availability** (keep answering, possibly with stale data). Many NoSQL systems let you **tune this per operation** (quorum reads and writes). Money wants consistency; a “recently viewed” strip can be a few seconds stale.'],
      table: [['Family', 'Strength', 'Typical example', 'Weakness'], ['Relational', 'joins, constraints, transactions, ad hoc SQL', 'MySQL, PostgreSQL', 'horizontal write scaling is work'], ['Document', 'flexible aggregates, one read per entity', 'MongoDB, DynamoDB', 'joins and cross-document transactions are awkward'], ['Key-value', 'sub-millisecond lookup, TTL', 'Redis, Memcached', 'no queries beyond the key; memory-bound'], ['Wide-column', 'massive append throughput, partitioned reads', 'Cassandra, Bigtable', 'query-first modelling; no joins; weak ad hoc'], ['Graph', 'multi-hop relationships', 'Neo4j', 'poor for bulk scans and aggregates']],
      c: ['key', 'Pick the store whose cheap operations are exactly the ones your access pattern needs.'],
      learn: L.nosql,
      add: ['kv', 'docs', 'wide', 'graph'],
      f: [['mysql', 'kv', 'dim'], ['mysql', 'docs', 'dim'], ['mysql', 'wide', 'dim'], ['mysql', 'graph', 'dim']],
      o: { note: { t: 'Relational, document, key-value, wide-column, graph: each makes one family of queries cheap.' } }, m: ['1', '1', '11/12', 'models'] },
    { ph: '11 · Growing past MySQL', n: 'CAP in practice', h: 'Your turn: consistency or availability?',
      p: ['A distributed store keeps customers’ **shopping carts** on three replicas in two data centres. The link between the data centres fails for ten minutes. Each side can still talk to its customers. The business says: “**never refuse an Add to cart**; we can merge carts afterwards”.'],
      task: { k: 'mcq', q: 'Which choice during the partition matches that business rule?',
        opts: ['Stay **available**: both sides keep accepting writes, accept that replicas disagree for a while, and **reconcile** afterwards (an AP choice)', 'Stay **consistent**: refuse writes on the side that cannot reach a majority (a CP choice)', 'Stop the whole shop until the link is back', 'Choose “CA”: keep both consistency and availability during the partition'],
        ans: 0, learn: L.cap,
        why: ['', 'That protects consistency but violates the rule: customers on the minority side would see errors. It is the right choice for money, not for this cart.', 'That sacrifices availability on both sides, and it is not a choice anyone wants for an add-to-cart button.', 'Partitions are not optional in a distributed system, so “CA” is not available once the network can split. During a partition you pick C **or** A.'],
        hint: 'Rewrite the business rule: which of “every request gets an answer” and “every read sees the latest write” is being given up?',
        answer: '**Availability over consistency (AP)**: keep serving, let replicas diverge, merge later (a cart can merge by union with the latest quantity per item; this is how Dynamo-style stores were designed). The same system would choose **CP** for **account balances** and **stock reservations**, where an out-of-date answer costs money. This is why the choice is made **per data set**, not per company, and why “which NoSQL is best” has no answer without “for what”.',
        sol: { o: { note: { t: 'Carts: AP (stay available, merge later). Money and stock: CP (refuse rather than be wrong).' } }, m: ['1', '1', '11/12', 'CAP'] } } },
    { ph: '11 · Growing past MySQL', n: 'Decision 1: orders', h: 'Your turn: where do orders and payments live?',
      p: ['**Data set 1: orders, order items, payments, customers.** Relationships everywhere (customer → orders → items → product), a few thousand writes a minute at peak, each one **multi-row and all-or-nothing**, constantly reported on (“revenue by month”, “who ordered X”), and legally something you must not lose or double-charge.'],
      task: { k: 'mcq', q: 'Where should this data set live?',
        opts: ['**Stay in MySQL**: foreign keys, multi-row ACID transactions and ad hoc SQL are exactly its strengths', 'A document store, with each order as one JSON document', 'A key-value store keyed by order id', 'A graph database, because orders link customers and products'],
        ans: 0, learn: L.choose,
        why: ['', 'One document per order is natural to read, but the **stock update, the order, the payment** span several aggregates, and most document stores give weak or no cross-document transactions. Reports like “revenue by category” also become map-reduce jobs instead of one GROUP BY.', 'A key-value store gives you `get(order_id)` and nothing else: no “all orders of customer 1”, no totals, no constraints.', 'The relationships here are shallow (two hops) and queried with aggregates, which SQL does very well. Graphs earn their keep on deep, variable-length traversals.'],
        hint: 'Which store gives you multi-row transactions, constraints and flexible reporting at once?',
        answer: '**MySQL, and it should stay there.** The workload is **relational, transactional and reported on**. Everything you did in this project (JOINs for the history page, transactions for placing an order, `UPDATE … WHERE stock >= ?`, foreign keys) is what MySQL is for. Trade-off to know: a single primary scales vertically; when writes outgrow it, add **read replicas** first, then **partition** by customer, before even considering a different model.',
        sol: { o: { note: { t: 'Orders & payments: stay in MySQL (ACID, constraints, ad hoc SQL).' }, mysql: { s: 'good' } }, m: ['1', '1', '11/12', 'orders: MySQL'] } } },
    { ph: '11 · Growing past MySQL', n: 'Decision 2: sessions', h: 'Your turn: where do sessions live?',
      p: ['**Data set 2: login sessions.** After a customer logs in, **every request** needs “who is this?” in under a millisecond. A session is a small blob (user id, cart id, flags) that is read on **every page view**, rewritten often, and **should disappear after 30 minutes** of inactivity. Losing one means the customer logs in again.'],
      task: { k: 'mcq', q: 'What is the best home for sessions?',
        opts: ['A **key-value store with TTL** (for example Redis): `GET session:<token>`, `EXPIRE 1800`', 'A `sessions` table in MySQL with a nightly delete job', 'A wide-column store partitioned by user id', 'Server memory in each web server (sticky sessions only)'],
        ans: 0, learn: L.kv,
        why: ['', 'It works at small scale, but every request now spends a MySQL round trip and a write, the table churns millions of short-lived rows, and you must build expiry yourself. It is a fine start; it is not the best fit.', 'Wide-column is built for enormous append volumes and queries designed in advance. A single-key lookup with expiry is simpler than that and cheaper elsewhere.', 'Memory in one server dies with it and ties users to that server (sticky routing), which breaks autoscaling and rolling deploys.'],
        hint: 'Access pattern: a lookup by one key, extremely frequent, tiny values, data that should expire by itself.',
        answer: '**Key-value with TTL.** `get`/`set` are O(1) in memory, expiry is built in, and the cost of an outage is mild (re-login), so even weaker durability is acceptable. Keep the **source of truth for credentials in MySQL**; the session store only caches the authenticated state. Failure modes to design for: if the store is down, can the app fall back or fail clearly? Sizing is memory, not disk: millions of sessions × a few hundred bytes still fit in a few GB.',
        sol: { o: { note: { t: 'Sessions: key-value store with TTL. Credentials stay in MySQL.' }, kv: { s: 'good' } }, f: [['mysql', 'kv', 'dim'], ['py', 'kv', 'good', 'session lookup']], m: ['1', '2', '11/12', 'sessions: KV'] } } },
    { ph: '11 · Growing past MySQL', n: 'Decision 3: catalogue', tag: 'CONCEPT', h: 'Varying attributes: a JSON column, or a document store?',
      p: ['**Data set 3: the catalogue.** Every product has `name`, `price`, `category`, then attributes that differ: books have `pages` and `author`, keyboards have `switch` and `layout`, jackets have `size` and `waterproof`. In a strict relational design you either add dozens of mostly-NULL columns, or use **EAV** (an `attributes(product_id, name, value)` table: flexible, but queries need one self-join per attribute and values lose their types). Two better answers exist. **MySQL’s `JSON` column** (the seed’s `attrs`) keeps flexible attributes **inside the product row**, with validation and indexable paths through generated columns. A **document store** (MongoDB, Elasticsearch/OpenSearch for search) makes the whole product one document and adds faceted search, relevance and scale-out.', 'The honest rule: **start with the JSON column** while the catalogue is thousands of products, the attributes are for display and light filtering, and you want product, price and stock in **one transaction** with orders. Move to a document or search store when you need **full-text relevance and facets** over millions of items, per-supplier schemas that change weekly, or read volumes that would swamp MySQL. The move is a **copy**, not a replacement: MySQL stays the source of truth and a pipeline (step ahead) keeps the search index current.'],
      code: [
        { title: 'SQL · JSON ATTRIBUTES IN MYSQL', noviz: true, src: `-- every product keeps its own attributes in one column
SELECT name, JSON_UNQUOTE(JSON_EXTRACT(attrs, '$.color')) AS color
FROM products
WHERE JSON_UNQUOTE(JSON_EXTRACT(attrs, '$.color')) = 'black';

-- MySQL only: index a JSON path through a generated column
ALTER TABLE products
  ADD COLUMN color VARCHAR(20) GENERATED ALWAYS AS (attrs->>'$.color') STORED,
  ADD INDEX ix_products_color (color);` },
        { title: 'JAVA · THE JSON COLUMN IN HIBERNATE 6', noviz: true, src: `@Entity @Table(name = "products")
public class Product {
    @Id private Long id;
    private String name;

    @JdbcTypeCode(SqlTypes.JSON)                 // Hibernate 6: map a JSON column to a Map
    @Column(columnDefinition = "json")
    private Map<String, Object> attrs;
}` },
        { title: 'PYTHON · THE JSON COLUMN IN SQLALCHEMY', noviz: true, src: `from sqlalchemy import JSON

class Product(Base):
    __tablename__ = "products"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    attrs: Mapped[dict] = mapped_column(JSON)    # serialised to / from a JSON column

black = session.scalars(select(Product).where(Product.attrs["color"].as_string() == "black"))` }],
      table: [['Option', 'Good when', 'Cost'], ['Many nullable columns', 'a few stable optional attributes', 'wide, sparse table'], ['EAV table', 'rarely', 'self-join per attribute, no types'], ['MySQL JSON column', 'thousands to a few million products, light filtering', 'weaker constraints, index via generated columns'], ['Document / search store', 'millions of items, facets, relevance, supplier-specific schemas', 'a second system to run and keep in sync']],
      c: ['key', 'Flexible shape does not automatically mean a new database: MySQL’s JSON column covers a lot of it.'],
      learn: L.doc,
      add: ['docs'],
      f: [['mysql', 'docs', 'dim', 'only if it outgrows JSON'], ['products', 'mysql', 'good']],
      o: { note: { t: 'Catalogue: JSON attrs in MySQL first; a document/search store when facets and scale demand it.' }, docs: { s: 'dim' } }, m: ['1', '2', '11/12', 'catalogue'],
      task: { k: 'sql', q: 'Using the JSON `attrs` column, return the `name` and `color` (as plain text, no quotes) of every product whose colour is **black**, ordered by `id`.',
        learn: L.doc,
        hint: 'JSON_UNQUOTE(JSON_EXTRACT(attrs, ‘$.color’)) gives the text; use it in both the SELECT list and the WHERE clause.',
        answer: 'Four black products: **Mechanical Keyboard, Noise-cancelling Headphones, Rain Jacket, Coffee Grinder**. Products without a `color` key (books, the puzzle) simply return NULL and are filtered out, which is the flexibility you wanted. On MySQL you would normally write `attrs->>\'$.color\'`, and add the **generated column + index** shown above once the filter is hot: without it MySQL scans every row. This is the “stay in MySQL” answer for the catalogue, with a clear trigger for revisiting it.',
        sql: { starter: '-- black products from the JSON attrs\nSELECT name, attrs FROM products;', ordered: true,
          solution: "SELECT name, JSON_UNQUOTE(JSON_EXTRACT(attrs, '$.color')) AS color\nFROM products\nWHERE JSON_UNQUOTE(JSON_EXTRACT(attrs, '$.color')) = 'black'\nORDER BY id;" },
        sol: { o: { note: { t: 'Four black products found by a JSON path in plain SQL.' }, products: { s: 'good' } }, m: ['1', '2', '12/12', 'catalogue: JSON'] } } },
    { ph: '11 · Growing past MySQL', n: 'Decision 4: activity feed', h: 'Your turn: where do clicks and the feed live?',
      p: ['**Data set 4: the events / activity feed.** At full scale ShopLine records **50 million events a day**, written once and **never updated**. The two reads that matter are “the **latest 50 events for customer X**” (the feed, thousands of times a second) and daily aggregates for dashboards. Losing a few seconds of events is acceptable; making checkout slow is not.'],
      task: { k: 'mcq', q: 'Which design fits best?',
        opts: ['A **wide-column (or time-series) store** partitioned by customer and sorted by time, so the feed is one partition read; aggregates go to an analytics store', 'Keep one huge `events` table in the same MySQL as orders and add more indexes', 'A document store with one document per event', 'A graph database, because events connect customers and products'],
        ans: 0, learn: L.wide,
        why: ['', 'It works until it does not: tens of millions of daily inserts and the indexes on them fight with checkout for IO, buffer pool and backups, and one primary is a single point of write throughput. It is acceptable only at small scale, which this is not.', 'A document per event gives flexible fields, but you gain nothing over rows for a fixed-shape, append-only stream, and range queries per customer sorted by time are not what it optimises.', 'Events have no multi-hop traversals to answer; a graph store would add cost and its bulk write throughput is modest.'],
        hint: 'Write pattern: enormous, append-only, never updated. Read pattern: one customer’s newest rows, sorted by time.',
        answer: 'A **wide-column / time-series store** such as Cassandra or ClickHouse-style columnar analytics, with the **partition key = customer** and the **clustering key = time descending**, so “latest 50 for customer X” reads one contiguous slice; aggregates run on a columnar engine. The trade-off is the loss of joins and ad hoc queries: you model **per query** and denormalise. Its cheapest-by-far operation (append) matches the workload, and an outage of the feed does not stop checkout. Until volume demands it, a **partitioned** MySQL table (`PARTITION BY RANGE` on date, drop old partitions) is a legitimate stepping stone.',
        sol: { add: ['wide'], f: [['mysql', 'wide', 'dim'], ['py', 'wide', 'good', 'append events']], o: { note: { t: 'Events: append-only, partition by customer, sort by time: a wide-column or time-series store.' }, wide: { s: 'good' }, events: { s: 'dim' } }, m: ['1', '3', '12/12', 'feed: wide'] } } },
    { ph: '11 · Growing past MySQL', n: 'Decision 5: recommendations', tag: 'CONCEPT', h: '“Customers also bought”: SQL first, a graph when depth demands it',
      p: ['**Data set 5: recommendations.** The first, simplest model is **co-purchase counting**: for a product, find the **other products that appear in the same orders** and rank them by how often. That is a **self-join on `order_items`** (items in the same order, different product), a `GROUP BY` and a count: plain SQL, precomputable by a nightly job into a small `recommendations(product_id, other_id, score)` table, served by a primary-key lookup or a cache. For thousands of products and millions of orders this is perfectly fine in MySQL (with an index on `order_items(order_id, product_id)`).', 'A **graph database** earns its place when the questions are **multi-hop and variable-length**: “people who bought this and **their friends’ friends** also…”, fraud rings, shortest paths, “which suppliers connect these two parts”. In SQL each extra hop is another self-join (or a recursive CTE), and the cost explodes with depth; a graph store follows **edge pointers** and its cost depends only on the part of the graph it touches. So: precompute depth-1 in SQL; reach for a graph (or a vector index for “similar by meaning”) only when you really ask deeper or fuzzier questions.'],
      code: [
        { title: 'SQL · CO-PURCHASE (DEPTH 1)', noviz: true, src: `-- products bought in the same order as product 1, most frequent first
SELECT b.product_id, COUNT(*) AS together
FROM order_items a
JOIN order_items b ON b.order_id = a.order_id AND b.product_id <> a.product_id
WHERE a.product_id = 1
GROUP BY b.product_id
ORDER BY together DESC, b.product_id;` },
        { title: 'SQL · DEPTH 2 IS ANOTHER JOIN (CYPHER IS ONE PATTERN)', noviz: true, src: `-- depth 2 in SQL: another self-join per hop
SELECT DISTINCT d.product_id
FROM order_items a
JOIN order_items b ON b.order_id = a.order_id AND b.product_id <> a.product_id
JOIN order_items c ON c.product_id = b.product_id AND c.order_id <> b.order_id
JOIN order_items d ON d.order_id = c.order_id AND d.product_id NOT IN (a.product_id, b.product_id)
WHERE a.product_id = 1;

-- the same idea in a graph query language (Neo4j Cypher, shown for comparison only):
-- MATCH (p:Product {id: 1})<-[:BOUGHT]-(:Order)-[:BOUGHT]->(q:Product) RETURN q.id, count(*) AS together` }],
      c: ['key', 'Depth 1 is a self-join. Depth 4 across millions of edges is where a graph store pays for itself.'],
      learn: L.graph,
      add: ['graph'],
      f: [['mysql', 'graph', 'dim', 'only for deep traversals']],
      o: { note: { t: 'Recommendations: precompute co-purchase in SQL; a graph store only for deep multi-hop questions.' }, graph: { s: 'dim' } }, m: ['1', '3', '12/12', 'recs'],
      task: { k: 'sql', q: 'Return the products most often bought **in the same order as product 1** (SQL Basics): `product_id` and `together` (how many orders contain both), most frequent first, ties by `product_id`.',
        learn: L.graph,
        hint: 'Self-join order_items a and b on a.order_id = b.order_id with b.product_id <> a.product_id, WHERE a.product_id = 1, GROUP BY b.product_id, ORDER BY together DESC, b.product_id.',
        answer: 'Product **3 (USB-C Hub)** appears with the book in **2** orders (1 and 9); products **2, 6, 7 and 10** once each. That is a depth-1 recommendation computed with one self-join, and a nightly job can store the top 10 per product so the page does a primary-key lookup. Notice the join condition `b.product_id <> a.product_id`: without it every product would be “bought together” with itself.',
        sql: { starter: '-- products bought together with product 1\nSELECT * FROM order_items WHERE product_id = 1;', ordered: true,
          solution: 'SELECT b.product_id, COUNT(1) AS together\nFROM order_items a\nJOIN order_items b ON b.order_id = a.order_id AND b.product_id <> a.product_id\nWHERE a.product_id = 1\nGROUP BY b.product_id\nORDER BY together DESC, b.product_id;' },
        sol: { o: { note: { t: 'Co-purchase: product 3 twice, 2/6/7/10 once. A self-join, no graph needed yet.' }, graph: { s: 'dim' } }, m: ['1', '3', '12/12', 'recs: SQL'] } } },
    { ph: '11 · Growing past MySQL', n: 'Keeping stores in sync', h: 'Your turn: how does the search index learn about a new product?',
      p: ['The catalogue now has a **search index** next to MySQL (for facets and relevance). When an editor changes a price in MySQL, the index must follow. A developer proposes: “in `updateProduct`, write to MySQL, then call the search index; if either fails, log it”.'],
      task: { k: 'mcq', q: 'What is the most reliable way to keep the two stores consistent?',
        opts: ['The **transactional outbox**: write the change and an `outbox` row in the **same MySQL transaction**, and let a relay (or CDC from the binlog) publish it to the index, retrying until it succeeds', 'Write to MySQL, then call the index in the same method (a dual write) and hope both succeed', 'Write to the index first, then MySQL', 'Make nightly full copies and accept that the index is a day stale'],
        ans: 0, learn: L.sync,
        why: ['', 'A **dual write** has no shared transaction: if the process dies between the two calls, or the second call fails, the stores silently disagree forever, and nobody knows which rows.', 'The same problem, mirrored: the index now has a change that MySQL may never have committed.', 'Safe, but a day of stale prices on a shop is itself a bug, and a full copy gets slower as the catalogue grows. A nightly copy is a fine **backup** to the stream, not the main path.'],
        hint: 'You cannot make two different systems commit together. What can you make atomic, and who can then do the second step with retries?',
        answer: '**Outbox plus relay/CDC.** The change and the event land **atomically in MySQL** (one transaction), a separate process reads the outbox (or the binlog via CDC) and delivers to the index **at least once**, and the consumer is **idempotent** (re-applying the same event is harmless). The index becomes **eventually consistent**: it may lag by seconds, which is acceptable for search, and MySQL remains the source of truth that can rebuild it. This pattern is how you add stores without two-phase commit.',
        sol: { add: ['outbox'], f: [['mysql', 'outbox', 'good', 'same transaction'], ['outbox', 'docs', 'good'], ['outbox', 'wide', 'good'], ['outbox', 'kv', 'dim']], o: { note: { t: 'MySQL stays the source of truth; an outbox/CDC stream feeds the other stores (at least once, idempotent).' }, outbox: { s: 'good' } }, m: ['1', '4', '12/12', 'in sync'] } } },

    // ───────────── 12 · Wrap-up
    { ph: '12 · Wrap-up', n: 'The decisions', tag: 'CONCEPT', h: 'Five data sets, five answers, one source of truth',
      table: [['Data set', 'Home', 'Why', 'Trade-off you accept'], ['Orders, payments, customers', 'MySQL', 'multi-row ACID, constraints, joins, reports', 'single-primary writes: scale with replicas, then partitioning'], ['Sessions', 'Key-value with TTL (Redis)', 'one key per request, expiry built in', 'memory-bound; weaker durability; re-login on loss'], ['Catalogue', 'MySQL JSON column now; document/search store later', 'transactional with orders; flexible attrs without a second system', 'weaker constraints; sync pipeline once you split'], ['Events / activity feed', 'Wide-column or time-series (analytics aside)', 'append-only volume, partition by customer, sort by time', 'no joins, query-first modelling'], ['Recommendations', 'SQL job into a lookup table; graph for deep traversals', 'depth 1 is a self-join; precompute', 'extra system only when depth demands it']],
      c: ['key', 'Polyglot persistence is a cost: every extra store is something to run, secure, back up and keep in sync. Add one only when a data set’s access pattern clearly needs it.'],
      learn: L.choose,
      show: ['py', 'java', 'sqla', 'jdbc', 'pool', 'customers', 'products', 'orders', 'items', 'events', 'mysql', 'kv', 'docs', 'wide', 'graph', 'outbox', 'note'],
      f: [['py', 'sqla', 'good'], ['java', 'jdbc', 'good'], ['sqla', 'pool', 'good'], ['jdbc', 'pool', 'good'], ['pool', 'mysql', 'good'], ['mysql', 'outbox', 'good'], ['outbox', 'docs', 'good'], ['outbox', 'wide', 'good'], ['pool', 'kv', 'good']],
      o: { note: { t: 'MySQL is the source of truth for transactions; each other store serves one access pattern.' }, mysql: { s: 'good' }, kv: { s: 'good' }, docs: { s: 'dim' }, wide: { s: 'good' }, graph: { s: 'dim' }, outbox: { s: 'good' } }, m: ['2', '4', '12/12', 'done'] },
    { ph: '12 · Wrap-up', n: 'What interviewers ask', tag: 'CONCEPT', h: 'The questions behind this project',
      table: [['Question', 'Short answer'], ['How do you prevent SQL injection in Python and Java?', 'Parameterized queries: %s / :name with a driver or SQLAlchemy; ? with PreparedStatement; allow-list identifiers. Never format values into SQL.'], ['What is the N+1 problem and how do you fix it?', '1 query for the parents, 1 per parent for children. Fix with JOIN / JOIN FETCH / joinedload, or IN-list loading (selectinload, @BatchSize), and log SQL to prove it.'], ['joinedload vs selectinload?', 'joinedload: one query, rows multiply; good for to-one. selectinload: an extra IN query per level; good for collections and nested loads.'], ['What does a connection pool do and how big should it be?', 'Reuses expensive connections. Size from requests/s × hold time, small; instances × pool must stay under max_connections.'], ['Why is a checked exception a trap in Spring?', '@Transactional rolls back on unchecked exceptions by default; checked ones commit unless rollbackFor is set. Swallowed exceptions commit too.'], ['What is dirty checking?', 'Hibernate compares managed entities with their load snapshot at flush and issues UPDATEs for changes, with no save() needed.'], ['How do you avoid lost updates on stock?', 'One atomic UPDATE with a guard (stock >= ?), check rows affected; or SELECT … FOR UPDATE; or optimistic locking with a version column; retry on deadlock.'], ['Why Flyway, Liquibase or Alembic?', 'Versioned, ordered, exactly-once, repeatable schema changes. Never edit an applied migration; fix forward. One tool owns the schema.'], ['pandas and SQL?', 'Aggregate and filter in SQL, select only needed columns, use params and chunksize; to_sql for staging, not for transactional writes.'], ['When would you pick NoSQL?', 'When an access pattern or scale need is not served by relational: key lookups with TTL, huge append-only streams, flexible aggregates at scale, deep graphs. Choose per data set and name the trade-off.'], ['What is CAP?', 'During a partition you choose consistency or availability. Money and stock: consistency. Carts and feeds: availability with later reconciliation.'], ['How do you keep two stores in sync?', 'Transactional outbox or CDC with idempotent consumers; avoid dual writes.']],
      c: ['tip', 'Tell the story: “same feature in two stacks, I read the SQL each library emitted, and I decided storage per data set from its access pattern.”'],
      learn: [['f', 'python-drivers'], ['f', 'sqlalchemy-core-orm'], ['f', 'jdbc'], ['f', 'jpa-hibernate'], ['f', 'spring-data-jpa'], ['f', 'sql-vs-nosql'], ['f', 'choosing-database'], ['h', 'sys', 'sagas-outbox']] },
    { ph: '12 · Wrap-up', n: 'Your pitch', h: 'Your turn: explain the data layer',
      p: ['Finish like an interview: “You built the same feature in Python and Java. Walk me through the data layer, then tell me what you would keep in MySQL and what you would move.” Two minutes, with specifics.'],
      task: { k: 'text', q: 'Explain how you built “order history and place order” in Python and Java (drivers, pools, ORM, N+1, transactions, migrations) and then decide, per data set, what stays in MySQL and what moves, and why.',
        learn: [['f', 'python-drivers'], ['f', 'sqlalchemy-core-orm'], ['f', 'jdbc'], ['f', 'jpa-hibernate'], ['f', 'spring-data-jpa'], ['f', 'sql-vs-nosql'], ['f', 'nosql-types'], ['f', 'choosing-database']],
        hint: 'Use the order: the contract (one SQL, one schema), safe access (parameters, transactions, pools), the ORM traps and fixes (N+1, fetch plans, @Transactional), migrations, then the storage decisions with their trade-offs.',
        answer: 'Both services implement the same contract on one MySQL schema. The history page is **one JOIN + GROUP BY** (a total per order), and “place order” is **one transaction**: insert the order, batch the items, decrement stock with `UPDATE … SET stock = stock - ? WHERE stock >= ?` and check rows affected, then commit or roll back. In Python I use parameterized queries (`%s`), a SQLAlchemy engine with one pool per process (`pool_pre_ping`), `selectinload` for collections instead of lazy N+1 (1 + 50 queries became 3), and pandas only after aggregating in SQL, with Alembic for revisions. In Java I use `PreparedStatement` with try-with-resources, a small HikariCP pool sized by throughput (400 req/s × 25 ms ≈ 10 connections, instances × pool below `max_connections`), JPA with every association `LAZY` and `JOIN FETCH` / `@EntityGraph` per use case, Spring Data repositories and keyset paging, `@Transactional(rollbackFor = Exception.class)` because checked exceptions commit by default, and Flyway versioned migrations that I never edit after applying. On storage: **orders and payments stay in MySQL** (ACID, constraints, reports); **sessions** go to a key-value store with TTL; the **catalogue** stays in MySQL as a JSON column until facets and scale justify a document/search store; the **events feed** moves to a wide-column or time-series store partitioned by customer; **recommendations** start as a nightly SQL co-purchase job and use a graph only for deep traversals. MySQL remains the source of truth, with an **outbox/CDC** stream feeding the other stores, which are eventually consistent. Every extra store costs operations, so I add one only when an access pattern clearly needs it.',
        sol: { o: { note: { t: 'Done: one contract, two stacks, and a storage decision for every data set.' } }, m: ['2', '4', '12/12', 'complete'] } } },
  ],
};
