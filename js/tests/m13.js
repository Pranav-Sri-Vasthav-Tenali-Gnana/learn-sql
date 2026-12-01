export default {
'jdbc': [
  ['m', "JDBC is…", ["An ORM", "Java’s standard API for talking to relational databases through drivers", "A MySQL server", "A build tool"], 1, "java.sql / javax.sql."],
  ['m', "Why use PreparedStatement instead of Statement with string concatenation?", ["Style", "Bound parameters prevent SQL injection and allow statement reuse", "It is required by MySQL", "It caches results"], 1, "ps.setString(1, email)."],
  ['m', "JDBC parameter indexes start at…", ["0", "1", "-1", "Any"], 1, "ps.setInt(1, id)."],
  ['m', "Which method runs a SELECT?", ["executeUpdate()", "executeQuery() returning a ResultSet", "execute() only", "run()"], 1, "executeUpdate for INSERT/UPDATE/DELETE returns a count."],
  ['m', "DriverManager.getConnection vs a DataSource?", ["Same", "DataSource (e.g. HikariCP) provides pooled, configurable connections; DriverManager opens a new physical connection each time", "DriverManager pools", "DataSource is deprecated"], 1, "Use a pool in applications."],
  ['m', "HikariCP is…", ["A MySQL fork", "A fast JDBC connection pool (Spring Boot’s default)", "An ORM", "A migration tool"], 1, "Tune maximumPoolSize."],
  ['m', "Default JDBC auto-commit mode is…", ["Off", "On: each statement commits immediately", "Driver-specific always off", "Transaction per connection"], 1, "conn.setAutoCommit(false) for multi-statement transactions."],
  ['m', "try-with-resources for Connection/PreparedStatement/ResultSet ensures…", ["Faster queries", "They are closed (returned to the pool) even when exceptions occur", "Auto-commit", "Retries"], 1, "Prevents leaks."],
  ['m', "ResultSet column access `rs.getString(\"name\")` …", ["Fails", "Reads the current row’s column by label", "Reads all rows", "Moves the cursor"], 1, "Call rs.next() first."],
  ['m', "How do you read SQL NULL for an int column correctly?", ["rs.getInt returns null", "rs.getInt returns 0 for NULL; check rs.wasNull() or use rs.getObject(col, Integer.class)", "It throws", "Use getString"], 1, "Primitive getters cannot represent NULL."],
  ['m', "Getting the generated AUTO_INCREMENT key uses…", ["SELECT MAX(id)", "prepareStatement(sql, Statement.RETURN_GENERATED_KEYS) then getGeneratedKeys()", "rs.getRow()", "LAST_INSERT_ID only from a new connection"], 1, "Per statement, safe under concurrency."],
  ['m', "Batching inserts in JDBC uses…", ["A loop of executeUpdate", "ps.addBatch() per row and executeBatch(); with MySQL also rewriteBatchedStatements=true", "Multiple connections", "Streams"], 1, "The MySQL flag turns batches into multi-row INSERTs."],
  ['m', "Which JDBC URL property keeps MySQL from failing on emoji?", ["useUnicode only", "characterEncoding / connectionCollation for utf8mb4 (and a server default of utf8mb4)", "serverTimezone", "allowMultiQueries"], 1, "Charset end to end."],
  ['m', "Setting the isolation level per connection:", ["Not possible", "conn.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED)", "Only in my.cnf", "Only via SQL"], 1, "Or SET TRANSACTION in SQL."],
  ['m', "SQLException.getErrorCode() 1062 in MySQL means…", ["Deadlock", "Duplicate entry for a unique key", "Lock wait timeout", "Syntax error"], 1, "1213 deadlock, 1205 lock wait timeout."],
  ['m', "Why is `allowMultiQueries=true` risky?", ["It is slow", "It lets one string contain several statements, which makes SQL injection more damaging", "It disables pooling", "It breaks transactions"], 1, "Leave it off unless needed."],
  ['m', "Streaming a huge ResultSet with MySQL Connector/J requires…", ["Nothing", "A forward-only, read-only statement with fetchSize Integer.MIN_VALUE (or useCursorFetch=true with a positive fetch size)", "Batching", "Auto-commit off only"], 1, "Otherwise the driver buffers all rows."],
  ['m', "Pool size sizing rule of thumb?", ["As large as possible", "Small: roughly cores × 2 (plus spindle count) per database, and total across instances below max_connections", "1", "1000"], 1, "Big pools increase contention."],
  ['m', "`ps.setObject(1, LocalDateTime.now())` …", ["Fails", "Binds a DATETIME parameter via JDBC 4.2 java.time support", "Binds a string", "Binds epoch"], 1, "Prefer java.time types."],
  ['m', "Savepoints in JDBC are created with…", ["conn.mark()", "conn.setSavepoint(\"name\") and rolled back with conn.rollback(savepoint)", "Not supported", "Statement.SAVEPOINT"], 1, "Partial rollback."],
  ['o', `-- ps = conn.prepareStatement("SELECT name FROM customers WHERE id = ?"); ps.setInt(1, 3);
SELECT name FROM customers WHERE id = 3;`, ["Alan Turing", "Grace Hopper", "(no rows)", "Ada Lovelace"], 0, "The bound parameter replaces the ?."],
  ['o', `-- executeUpdate returns the affected row count
UPDATE products SET price = price * 1.1 WHERE category = 'electronics';
SELECT COUNT(*) FROM products WHERE category = 'electronics';`, ["3", "1", "7", "0"], 0, "executeUpdate would return 3."],
  ['o', `-- Batch of 3 inserts sent as one multi-row INSERT (rewriteBatchedStatements=true)
CREATE TABLE tags (id INT PRIMARY KEY, name VARCHAR(20));
INSERT INTO tags VALUES (1, 'a'), (2, 'b'), (3, 'c');
SELECT COUNT(*) FROM tags;`, ["3", "1", "0", "6"], 0, "One round trip instead of three."],
  ['o', `-- RETURN_GENERATED_KEYS after an insert
CREATE TABLE tickets (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(20));
INSERT INTO tickets (title) VALUES ('first'), ('second');
INSERT INTO tickets (title) VALUES ('third');
SELECT LAST_INSERT_ID();`, ["3", "1", "2", "0"], 0, "getGeneratedKeys() would return 3 for the last statement."],
  ['o', `-- setAutoCommit(false); two updates; commit()
START TRANSACTION;
UPDATE products SET price = price - 10 WHERE id = 1;
UPDATE products SET price = price + 10 WHERE id = 2;
COMMIT;
SELECT SUM(price) FROM products WHERE id IN (1, 2);`, ["748", "738", "758", "499"], 0, "The total is unchanged after a balanced transfer."],
  ['o', `-- An exception before commit(): catch block calls rollback()
START TRANSACTION;
DELETE FROM order_items WHERE order_id = 101;
ROLLBACK;
SELECT COUNT(*) FROM order_items WHERE order_id = 101;`, ["2", "0", "1", "14"], 0, "Rollback restores the lines."],
  ['o', `-- rs.getInt("manager_id") for Maya returns 0, but the value is NULL
SELECT manager_id IS NULL FROM employees WHERE name = 'Maya';`, ["1", "0", "NULL", "(no rows)"], 0, "Use rs.wasNull() or getObject(…, Integer.class) to tell NULL from 0."],
  ['o', `-- Injection via concatenation: "… WHERE name = '" + input + "'" with input = x' OR 'a'='a
SELECT COUNT(*) FROM customers WHERE name = 'x' OR 'a'='a';`, ["0", "6", "1", "Error"], 1, "Every row matches. PreparedStatement would compare the whole input as one string."],
  ['o', `-- Same input bound with ps.setString(1, input)
SELECT COUNT(*) FROM customers WHERE name = 'x'' OR ''a''=''a';`, ["0", "6", "1", "Error"], 0, "Bound as a single value: nothing matches."],
  ['o', `-- Savepoint: rollback(sp) keeps earlier work
START TRANSACTION;
UPDATE orders SET status = 'shipped' WHERE id = 102;
SAVEPOINT sp;
UPDATE orders SET status = 'cancelled' WHERE id = 106;
ROLLBACK TO SAVEPOINT sp;
COMMIT;
SELECT GROUP_CONCAT(status ORDER BY id SEPARATOR ',') FROM orders WHERE id IN (102, 106);`, ["shipped,paid", "paid,paid", "shipped,cancelled", "paid,cancelled"], 0, "Only the work after the savepoint was undone."],
  ['o', `-- Error 1062: duplicate unique key
SELECT COUNT(*) FROM customers WHERE email = 'ada@example.com';`, ["1", "0", "2", "6"], 0, "Inserting another row with this email would throw SQLIntegrityConstraintViolationException (1062)."],
  ['o', `-- Paging with LIMIT/OFFSET bound as parameters: page 2, size 3
SELECT id FROM products ORDER BY id LIMIT 3 OFFSET 3;`, ["4 | 5 | 6", "1 | 2 | 3", "3 | 4 | 5", "7"], 0, "ps.setInt for both values."],
  ['t', "Write a safe JDBC query with try-with-resources and explain each part.", "try (Connection c = dataSource.getConnection(); PreparedStatement ps = c.prepareStatement(\"SELECT id, name FROM customers WHERE city = ? ORDER BY id\")) { ps.setString(1, city); try (ResultSet rs = ps.executeQuery()) { while (rs.next()) { long id = rs.getLong(\"id\"); String name = rs.getString(\"name\"); … } } }\nThe DataSource supplies a pooled connection; the ? placeholder is bound with setString so input cannot change the SQL; try-with-resources closes ResultSet, statement and connection (returning it to the pool) even if an exception occurs."],
  ['t', "How do you run a multi-statement transaction in plain JDBC correctly?", "conn.setAutoCommit(false); try { …executeUpdate(debit)…; …executeUpdate(credit)…; conn.commit(); } catch (SQLException e) { conn.rollback(); throw e; } finally { conn.setAutoCommit(true); } (restore before returning a pooled connection).\nCheck update counts (0 rows = business failure), lock rows in a consistent order (SELECT … FOR UPDATE), and retry on deadlock (error 1213) or lock timeout (1205) with backoff. Spring’s @Transactional automates this pattern."],
  ['t', "Why use a connection pool like HikariCP, and how do you size it?", "Creating physical MySQL connections is slow (TCP, TLS, authentication) and limited by max_connections; a pool keeps a fixed set open and lends them per operation, giving predictable latency and protecting the database.\nSizing: smaller than intuition, often around 2 × CPU cores of the DB server per application node as a start, then measure. Total connections across all instances must stay below max_connections with headroom. Configure connectionTimeout, maxLifetime below MySQL wait_timeout, and leak detection."],
  ['t', "How do you batch inserts efficiently with MySQL Connector/J?", "Use one PreparedStatement, call setXxx and addBatch() per row, and executeBatch() every few thousand rows, inside a transaction with auto-commit off. Add rewriteBatchedStatements=true to the JDBC URL so the driver rewrites the batch into multi-row INSERT statements, reducing round trips dramatically.\nCommit per chunk for very large loads; for millions of rows consider LOAD DATA LOCAL INFILE."],
  ['t', "How should you handle SQL NULL in JDBC?", "Primitive getters (getInt, getLong, getDouble, getBoolean) return 0/false for NULL, so check rs.wasNull() immediately after, or use rs.getObject(\"col\", Integer.class) which returns null. For parameters, use ps.setNull(i, Types.INTEGER) or setObject(i, null, Types.INTEGER).\nMap nullable columns to wrapper types (Integer, Long, BigDecimal) in your Java models."],
  ['t', "Which MySQL error codes should Java code handle specifically?", "1062 duplicate key (SQLIntegrityConstraintViolationException): translate to a business error (‘email already used’). 1452/1451 foreign key violations: invalid reference or in-use parent. 1213 deadlock and 1205 lock wait timeout: roll back and retry the transaction. Communication failures (SQLState 08xxx): the pool should evict the connection; retry idempotent operations.\nSpring translates these into DuplicateKeyException, DataIntegrityViolationException, CannotAcquireLockException, etc."],
  ['t', "How do you stream a large result set from MySQL in JDBC without loading it all into memory?", "Connector/J buffers the full result by default. To stream row by row: create a forward-only, read-only statement and set fetchSize to Integer.MIN_VALUE; or set useCursorFetch=true in the URL and use a positive fetch size (server-side cursor fetching in batches).\nWhile streaming, the connection cannot run other statements, so finish reading or close the ResultSet first; keep the transaction short to avoid holding a long snapshot."],
  ['t', "Explain the java.time mappings for MySQL date/time types and time zone pitfalls.", "DATE ↔ LocalDate, TIME ↔ LocalTime, DATETIME ↔ LocalDateTime, TIMESTAMP ↔ Instant/OffsetDateTime (via setObject/getObject with JDBC 4.2). DATETIME has no zone; TIMESTAMP is converted using the session time zone.\nPitfalls: JVM default time zone differing from the server or connection (connectionTimeZone / forceConnectionTimeZoneToSession in Connector/J 8), and implicit conversions shifting values. Store UTC, set the connection time zone explicitly, and use Instant for instants."],
  ['t', "What is the difference between Statement, PreparedStatement and CallableStatement?", "Statement executes SQL text as given; concatenating user input makes it vulnerable to injection, and each execution is parsed again. PreparedStatement has ? placeholders bound with typed setters; it prevents injection, can be reused with different parameters and supports batching (server-side preparation optional with useServerPrepStmts).\nCallableStatement calls stored procedures ({call proc(?, ?)}) and registers OUT parameters."],
  ['t', "How do you implement keyset pagination in JDBC?", "SELECT id, name, created_at FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ? with parameters from the last row of the previous page; the first page omits the WHERE. Index (created_at, id).\nReturn the last row’s keys to the client as an opaque cursor. Unlike LIMIT/OFFSET, cost stays constant for deep pages and rows do not shift when new data is inserted."],
  ['c', "Prepared lookup", "Write what `prepareStatement(\"SELECT id, status FROM orders WHERE customer_id = ? ORDER BY id\")` runs with **customer_id = 2**.", `SELECT id, status FROM orders ORDER BY id;`, '', `SELECT id, status FROM orders WHERE customer_id = 2 ORDER BY id;`, true],
  ['c', "Transaction with rollback", "Simulate a JDBC transfer where the second step fails: inside a transaction lower product 1’s price by 50, then **roll back**, and return product 1’s `price`.", `UPDATE products SET price = price - 50 WHERE id = 1;
SELECT price FROM products WHERE id = 1;`, '', `START TRANSACTION;
UPDATE products SET price = price - 50 WHERE id = 1;
ROLLBACK;
SELECT price FROM products WHERE id = 1;`],
  ['c', "Keyset page", "Return the next page of 3 products by `id` after **id 4**: `id, name`.", `SELECT id, name FROM products ORDER BY id LIMIT 3;`, '', `SELECT id, name FROM products WHERE id > 4 ORDER BY id LIMIT 3;`, true],
],

'jpa-hibernate': [
  ['m', "JPA is…", ["A database", "The Jakarta Persistence specification for object-relational mapping in Java", "A JDBC driver", "A Spring module"], 1, "Hibernate is its most common implementation."],
  ['m', "An @Entity class maps to…", ["A view", "A table, with fields mapped to columns", "A stored procedure", "An index"], 1, "@Id marks the primary key."],
  ['m', "The persistence context is…", ["A database", "The set of managed entity instances (first-level cache) for an EntityManager/session", "A connection pool", "A transaction log"], 1, "Ensures one instance per row and tracks changes."],
  ['m', "Dirty checking means…", ["Validating input", "At flush, Hibernate compares managed entities with their snapshots and issues UPDATEs for changed ones", "Cleaning caches", "Deleting unused rows"], 1, "No explicit save needed for managed entities."],
  ['m', "Default fetch type for @ManyToOne in JPA is…", ["LAZY", "EAGER", "NONE", "BATCH"], 1, "Set it to LAZY explicitly in most designs."],
  ['m', "Default fetch type for @OneToMany is…", ["EAGER", "LAZY", "JOIN", "SELECT"], 1, "Collections are lazy by default."],
  ['m', "The N+1 problem in Hibernate appears when…", ["Using JOIN FETCH", "Loading N entities and then triggering a lazy association load for each", "Using batch size", "Using DTOs"], 1, "1 + N queries."],
  ['m', "Fixes for N+1 include…", ["More lazy loading", "JOIN FETCH queries, @EntityGraph, @BatchSize / default_batch_fetch_size, DTO projections", "EAGER everywhere", "Disabling the cache"], 1, "Choose per use case."],
  ['m', "Why is FetchType.EAGER on everything a bad idea?", ["It is fine", "It loads large object graphs you do not need on every query and can still cause N+1 for queries", "It disables caching", "It breaks transactions"], 1, "Fetch per use case."],
  ['m', "LazyInitializationException occurs when…", ["The DB is down", "A lazy association is accessed after the persistence context/session is closed", "A query is slow", "An entity is new"], 1, "Fetch what you need inside the transaction (or use DTOs)."],
  ['m', "Which ID generation strategy disables JDBC insert batching in Hibernate with MySQL?", ["SEQUENCE", "IDENTITY (AUTO_INCREMENT): Hibernate must insert immediately to get the id", "UUID", "TABLE"], 1, "A known trade-off with MySQL."],
  ['m', "The owning side of a bidirectional @OneToMany/@ManyToOne is…", ["The @OneToMany side", "The @ManyToOne side (holding the foreign key); mappedBy marks the inverse side", "Both", "Neither"], 1, "Only the owning side’s changes are persisted."],
  ['m', "cascade = CascadeType.ALL on a relationship…", ["Adds foreign keys", "Propagates persist/merge/remove etc. from parent to children in the ORM", "Creates indexes", "Adds ON DELETE CASCADE in the DB"], 1, "ORM-level; not the same as DB cascades."],
  ['m', "orphanRemoval = true…", ["Deletes parents", "Deletes child rows removed from the parent’s collection", "Nulls foreign keys", "Does nothing"], 1, "For owned compositions."],
  ['m', "JPQL differs from SQL because it…", ["Is the same", "Queries entities and their fields, not tables and columns", "Has no joins", "Cannot aggregate"], 1, "SELECT o FROM Order o JOIN FETCH o.customer."],
  ['m', "@Version on an entity provides…", ["Auditing", "Optimistic locking: UPDATE … WHERE version = ?, throwing OptimisticLockException on conflict", "History tables", "Caching"], 1, "Handles concurrent edits."],
  ['m', "Pessimistic locking in JPA is requested with…", ["@Lock(LockModeType.PESSIMISTIC_WRITE) or em.find(…, LockModeType.PESSIMISTIC_WRITE)", "@Version", "@Transactional only", "Not possible"], 0, "Emits SELECT … FOR UPDATE."],
  ['m', "hibernate.hbm2ddl.auto=update in production is…", ["Recommended", "Risky: unreviewed schema changes; use migrations (Flyway/Liquibase) and validate", "Required", "Faster"], 1, "Use validate in production."],
  ['m', "Second-level cache in Hibernate caches…", ["Queries only", "Entity data across sessions (optional, with providers like Ehcache/Caffeine)", "Connections", "Transactions"], 1, "First-level cache is the persistence context."],
  ['m', "Reading data for a read-only report is best done with…", ["Loading full entities", "DTO projections (SELECT new …Dto(…), interface projections) or native SQL", "EAGER fetching", "Second-level cache only"], 1, "Avoids dirty checking and extra columns."],
  ['o', `-- N+1: load 8 orders, then each order's customer lazily (no batching, no cache hits assumed)
SELECT 1 + COUNT(*) FROM orders;`, ["9", "2", "8", "14"], 0, "1 query for orders + 8 for customers."],
  ['o', `-- With the persistence context, each customer is loaded once: distinct customers
SELECT 1 + COUNT(DISTINCT customer_id) FROM orders;`, ["6", "9", "5", "2"], 0, "The first-level cache avoids reloading Ada for her 3 orders: 1 + 5 queries."],
  ['o', `-- JOIN FETCH: one query with the join
SELECT COUNT(*) FROM orders o JOIN customers c ON c.id = o.customer_id;`, ["8", "9", "6", "1"], 0, "SELECT o FROM Order o JOIN FETCH o.customer: 8 rows in a single query."],
  ['o', `-- @BatchSize(size = 3) on Customer: lazy loads grouped by IN lists of up to 3 ids
SELECT CEIL(COUNT(DISTINCT customer_id) / 3.0) FROM orders;`, ["2", "5", "1", "3"], 0, "5 distinct customers → 2 batched queries (3 + 2 ids)."],
  ['o', `-- JOIN FETCH of a collection: parent rows repeat per child
SELECT COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.id = 1;`, ["3", "1", "5", "0"], 0, "3 rows for one customer; Hibernate de-duplicates parents in memory, but pagination with collection fetches is applied in memory (HHH000104 warning)."],
  ['o', `-- @Version optimistic locking: UPDATE … WHERE id = ? AND version = ?
CREATE TABLE products_v (id INT PRIMARY KEY, price DECIMAL(10,2), version INT);
INSERT INTO products_v VALUES (1, 499.00, 7);
UPDATE products_v SET price = 450.00, version = 8 WHERE id = 1 AND version = 7;
UPDATE products_v SET price = 400.00, version = 8 WHERE id = 1 AND version = 7;
SELECT price, version FROM products_v;`, ["450, 8", "400, 8", "499, 7", "400, 9"], 0, "The second (stale) update matched 0 rows → OptimisticLockException."],
  ['o', `-- Dirty checking: a managed entity changed in a transaction is flushed at commit
START TRANSACTION;
UPDATE customers SET city = 'Cambridge' WHERE id = 3;
COMMIT;
SELECT city FROM customers WHERE id = 3;`, ["Cambridge", "London", "NULL", "(no rows)"], 0, "No explicit save() call needed for managed entities."],
  ['o', `-- orphanRemoval: removing a line from order.getItems() deletes the row
DELETE FROM order_items WHERE order_id = 106 AND product_id = 3;
SELECT COUNT(*) FROM order_items WHERE order_id = 106;`, ["2", "3", "1", "0"], 0, "The orphaned line is deleted at flush."],
  ['o', `-- DTO projection: select new OrderSummary(o.id, c.name) …
SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'pending';`, ["105, Grace Hopper", "105, Ada Lovelace", "(no rows)", "104, Alan Turing"], 0, "Only the needed columns, no entity tracking."],
  ['o', `-- JPQL aggregate: select c.city, count(o) from Order o join o.customer c group by c.city
SELECT c.city, COUNT(o.id) FROM orders o JOIN customers c ON c.id = o.customer_id
GROUP BY c.city ORDER BY COUNT(o.id) DESC, c.city LIMIT 2;`, ["London, 4 | New York, 2", "London, 3 | New York, 2", "New York, 2 | London, 4", "Hampton, 1 | London, 4"], 0, "JPQL compiles to SQL like this."],
  ['o', `-- PESSIMISTIC_WRITE lock: SELECT … FOR UPDATE then modify
START TRANSACTION;
SELECT price FROM products WHERE id = 5 FOR UPDATE;
UPDATE products SET price = 109.00 WHERE id = 5;
COMMIT;
SELECT price FROM products WHERE id = 5;`, ["109", "119", "NULL", "Error"], 0, "Locked, changed and committed."],
  ['o', `-- IDENTITY generation: each persist() triggers an immediate INSERT to obtain the id
CREATE TABLE ev (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(10));
INSERT INTO ev (name) VALUES ('a');
INSERT INTO ev (name) VALUES ('b');
INSERT INTO ev (name) VALUES ('c');
SELECT MAX(id) FROM ev;`, ["3", "1", "0", "NULL"], 0, "Three separate INSERTs: IDENTITY prevents Hibernate from batching them."],
  ['t', "Explain the persistence context, dirty checking and flushing in Hibernate.", "Each EntityManager/Session has a persistence context: a map of managed entities by id (the first-level cache), with snapshots of their loaded state. Loading the same id twice returns the same instance.\nAt flush time (before commit, before queries that might be affected, or on explicit flush), Hibernate compares each managed entity with its snapshot (dirty checking) and issues INSERT/UPDATE/DELETE statements in a safe order. So modifying a managed entity inside a transaction is enough to persist it."],
  ['t', "What is the N+1 select problem in JPA and how do you diagnose and fix it?", "Loading N parent entities (1 query) and then accessing a lazy association on each triggers one query per parent (N queries). Diagnose with SQL logging (spring.jpa.show-sql / hibernate.SQL logger), Hibernate statistics, or query-count assertions in tests.\nFix per use case: JPQL JOIN FETCH for the needed associations, @EntityGraph on repository methods, batch fetching (@BatchSize or hibernate.default_batch_fetch_size) to load lazies with IN lists, or DTO projections that select exactly the columns needed."],
  ['t', "Why should most associations be LAZY, and how do you avoid LazyInitializationException?", "EAGER associations load related data on every load of the entity, recursively, causing large queries or N+1 problems for queries, and you cannot turn EAGER off per query. LAZY gives control: you fetch what each use case needs.\nAvoid LazyInitializationException by fetching required associations inside the transaction (JOIN FETCH, entity graphs), mapping to DTOs before the transaction ends, and not relying on Open Session In View (which hides the problem and keeps connections open during rendering)."],
  ['t', "Why does GenerationType.IDENTITY hurt batch inserts with MySQL, and what are the alternatives?", "With IDENTITY, the id is generated by the database on INSERT (AUTO_INCREMENT), so Hibernate must execute each INSERT immediately at persist() to learn the id, which disables JDBC batching for inserts.\nAlternatives: use a TABLE/sequence-like generator with pooled optimizers (hi/lo) implemented via a sequence table, application-generated ids (UUIDv7 stored as BINARY(16) or TSID/Snowflake longs), or bulk inserts with plain JDBC/jOOQ for large loads."],
  ['t', "Explain owning vs inverse sides of a bidirectional relationship.", "In Order (@ManyToOne Customer customer) and Customer (@OneToMany(mappedBy = \"customer\") List<Order> orders), the foreign key column orders.customer_id belongs to Order, so Order.customer is the owning side; mappedBy marks Customer.orders as the inverse side.\nOnly changes to the owning side are written to the database. Keep both sides in sync with helper methods (customer.addOrder(o) sets o.setCustomer(this) and adds to the list) to avoid confusing in-memory state."],
  ['t', "How do optimistic and pessimistic locking work in JPA?", "Optimistic: a @Version field is included in UPDATE … WHERE id = ? AND version = ? and incremented; if no row matches, Hibernate throws OptimisticLockException. Suitable for user edits with low contention, no locks held.\nPessimistic: LockModeType.PESSIMISTIC_WRITE (SELECT … FOR UPDATE) or PESSIMISTIC_READ (FOR SHARE) locks rows in the database until the transaction ends; suitable for short high-contention operations like inventory decrements. Set lock timeouts and lock in a consistent order."],
  ['t', "What is the difference between JPA cascades and database ON DELETE CASCADE?", "JPA cascade (CascadeType.PERSIST, MERGE, REMOVE…) is ORM behaviour: operations on the parent entity are applied to associated entities in memory, issuing individual SQL statements (REMOVE loads children and deletes them one by one). Database ON DELETE CASCADE is enforced by InnoDB when the parent row is deleted, without loading children.\nThey can be combined, but mixing them carelessly causes surprises (entities in memory not knowing rows were deleted by the database)."],
  ['t', "Why use DTO projections for read-heavy endpoints?", "Entities carry tracking overhead (snapshots for dirty checking), load all mapped columns, and may trigger lazy loads during serialization. DTO projections (JPQL SELECT new com.x.OrderRow(o.id, c.name, o.status) FROM Order o JOIN o.customer c, Spring Data interface projections, or native queries) fetch exactly the needed columns in one query and return plain objects.\nThey are faster, use less memory and avoid LazyInitializationException; use entities when you need to modify data."],
  ['t', "Why should hbm2ddl.auto not manage the production schema?", "update/create generate DDL from entities without review, cannot express data migrations, renames or online changes, may silently skip changes (it never drops columns) and behave differently across versions. A deploy could lock or alter big tables unexpectedly.\nUse versioned migrations (Flyway/Liquibase) reviewed in code review, run in CI, and set hbm2ddl.auto=validate (or none) in production so Hibernate only checks that mappings match the schema."],
  ['t', "How do you see and tune the SQL Hibernate generates?", "Enable SQL logging (org.hibernate.SQL at DEBUG, and org.hibernate.orm.jdbc.bind at TRACE for parameters, or a datasource proxy like p6spy), and Hibernate statistics (hibernate.generate_statistics) for query counts. Run EXPLAIN on slow statements in MySQL.\nTune by choosing fetch strategies per query (JOIN FETCH, entity graphs, batch size), using projections, enabling JDBC batching (hibernate.jdbc.batch_size, order_inserts/updates) and adding indexes on foreign keys and filter columns."],
  ['c', "JOIN FETCH result", "Write the single SQL query a `JOIN FETCH o.customer` JPQL would produce for **paid** orders: order `id`, `status` and customer `name`, ordered by order id.", `SELECT id, status, customer_id FROM orders WHERE status = 'paid' ORDER BY id;`, '', `SELECT o.id, o.status, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid'
ORDER BY o.id;`, true],
  ['c', "Batch fetch query", "Write the batched lazy-load query `@BatchSize` would run for customers **1, 2 and 5**: their `id` and `name`, ordered by id.", `SELECT id, name FROM customers WHERE id = 1;`, '', `SELECT id, name FROM customers WHERE id IN (1, 2, 5) ORDER BY id;`, true],
  ['c', "Versioned update", "The extra table `docs(id, title, version)` has doc 1 at version 2. Perform the JPA-style optimistic update to title **'Final'** expecting version 2, then return `title, version`.", `UPDATE docs SET title = 'Final' WHERE id = 1;
SELECT title, version FROM docs WHERE id = 1;`, `CREATE TABLE docs (id INT PRIMARY KEY, title VARCHAR(20), version INT);
INSERT INTO docs VALUES (1, 'Draft', 2);`, `UPDATE docs SET title = 'Final', version = version + 1 WHERE id = 1 AND version = 2;
SELECT title, version FROM docs WHERE id = 1;`],
],

'spring-data-jpa': [
  ['m', "A Spring Data JPA repository is declared as…", ["A class implementing every method", "An interface extending JpaRepository<Entity, ID>; Spring generates the implementation", "An XML file", "A stored procedure"], 1, "CRUD methods come for free."],
  ['m', "`List<Order> findByStatusAndCustomerId(String s, Long id)` is…", ["Invalid", "A derived query: Spring parses the method name into WHERE status = ? AND customer_id = ?", "Native SQL", "A stored procedure"], 1, "Query derivation."],
  ['m', "`@Query(\"select o from Order o where o.total > :min\")` uses…", ["SQL", "JPQL with a named parameter", "Criteria API", "Native SQL"], 1, "nativeQuery = true for SQL."],
  ['m', "Paging with Spring Data uses…", ["LIMIT strings", "Pageable parameters (PageRequest.of(page, size, Sort.by(…))) returning Page or Slice", "Manual OFFSET", "Streams only"], 1, "Page also runs a count query."],
  ['m', "Page vs Slice?", ["Same", "Page runs an extra COUNT query to know the total; Slice only knows whether there is a next page", "Slice counts", "Page is deprecated"], 1, "Slice is cheaper for infinite scroll."],
  ['m', "@Transactional on a service method…", ["Creates a table", "Starts a transaction before and commits/rolls back after the method via a proxy", "Locks the table", "Caches results"], 1, "Rollback by default on unchecked exceptions."],
  ['m', "By default @Transactional rolls back on…", ["Every exception", "RuntimeException and Error, not checked exceptions (unless rollbackFor is set)", "Nothing", "Only SQLException"], 1, "A classic surprise."],
  ['m', "Calling a @Transactional method from another method of the same class…", ["Starts a transaction", "Bypasses the proxy, so no new transaction behaviour applies (self-invocation)", "Throws", "Commits twice"], 1, "Move it to another bean or use a TransactionTemplate."],
  ['m', "`@Transactional(readOnly = true)` …", ["Prevents all writes at DB level always", "Hints read-only: Hibernate skips dirty checking/flush, drivers may route to replicas", "Disables transactions", "Locks rows"], 1, "Good default for query services."],
  ['m', "Propagation.REQUIRES_NEW…", ["Joins the current transaction", "Suspends the current transaction and runs in a new, independent one", "Fails if none exists", "Disables transactions"], 1, "e.g. audit logs that must persist even if the outer fails."],
  ['m', "@EntityGraph(attributePaths = {\"customer\"}) on a repository method…", ["Adds an index", "Fetches the customer association in the same query (avoids N+1)", "Creates a view", "Enables caching"], 1, "Declarative fetch plan."],
  ['m', "@Modifying with @Query(\"update …\") is needed because…", ["It is optional", "Spring must execute it with executeUpdate (bulk DML) instead of a select", "It locks rows", "It enables paging"], 1, "Bulk updates bypass the persistence context; clear it afterwards."],
  ['m', "Interface-based projections (`interface OrderView { Long getId(); String getStatus(); }`) …", ["Load full entities", "Select only the needed properties", "Are invalid", "Require native SQL"], 1, "Lighter reads."],
  ['m', "Deep page requests like page 10,000 with Pageable are slow because…", ["Spring is slow", "They translate to LIMIT/OFFSET, and the database scans and discards all earlier rows (plus a COUNT)", "Of caching", "Of indexes"], 1, "Use keyset (Spring Data’s ScrollPosition/KeysetScrollPosition or custom)."],
  ['m', "Spring translates MySQL error 1062 into…", ["SQLException", "DataIntegrityViolationException (DuplicateKeyException)", "NullPointerException", "OptimisticLockingFailureException"], 1, "Unified exception hierarchy."],
  ['m', "Which isolation setting is used by default with @Transactional on MySQL?", ["SERIALIZABLE", "The database default (REPEATABLE READ for InnoDB) unless isolation is specified", "READ COMMITTED always", "None"], 1, "Isolation.DEFAULT."],
  ['m', "`spring.jpa.open-in-view=true` (default) means…", ["Better performance", "A session stays open during web rendering, allowing lazy loads (and N+1) outside services", "No transactions", "Read replicas"], 1, "Many teams disable it."],
  ['m', "Derived delete `deleteByStatus(\"cancelled\")` executes…", ["One DELETE", "A SELECT of matching entities then one DELETE per entity (to apply cascades/callbacks)", "TRUNCATE", "Nothing"], 1, "Use @Modifying @Query(\"delete …\") for bulk deletes."],
  ['m', "@Lock(LockModeType.PESSIMISTIC_WRITE) on a repository method emits…", ["LOCK TABLES", "SELECT … FOR UPDATE", "UPDATE", "Nothing"], 1, "Must run inside a transaction."],
  ['m', "Specifications / Querydsl are used for…", ["DDL", "Dynamic queries built from optional filters", "Migrations", "Caching"], 1, "Type-safe composition of predicates."],
  ['o', `-- findByStatusOrderByOrderedAtDesc("shipped")
SELECT id FROM orders WHERE status = 'shipped' ORDER BY ordered_at DESC;`, ["107 | 103 | 101", "101 | 103 | 107", "107", "(no rows)"], 0, "Derived query: WHERE + ORDER BY from the method name."],
  ['o', `-- findAll(PageRequest.of(1, 3, Sort.by("id"))): page index 1 = second page
SELECT id FROM products ORDER BY id LIMIT 3 OFFSET 3;`, ["4 | 5 | 6", "1 | 2 | 3", "2 | 3 | 4", "7"], 0, "Pages are 0-based in Spring Data."],
  ['o', `-- The extra COUNT query a Page<Product> runs
SELECT COUNT(*) FROM products;`, ["7", "3", "1", "0"], 0, "totalElements = 7, so totalPages = 3 for size 3."],
  ['o', `-- countByCustomerId(1)
SELECT COUNT(*) FROM orders WHERE customer_id = 1;`, ["3", "1", "8", "0"], 0, "Derived count query."],
  ['o', `-- existsByEmail("grace@example.com")
SELECT EXISTS (SELECT 1 FROM customers WHERE email = 'grace@example.com');`, ["1", "0", "NULL", "2"], 0, "exists… compiles to an existence check."],
  ['o', `-- @Modifying @Query("update Product p set p.price = p.price * 0.9 where p.category = :c")
UPDATE products SET price = ROUND(price * 0.9, 2) WHERE category = 'furniture';
SELECT SUM(price) FROM products WHERE category = 'furniture';`, ["673.2", "748", "449.1", "224.1"], 0, "One bulk statement; remember to clear the persistence context afterwards."],
  ['o', `-- @EntityGraph("customer") on findByStatus("paid"): one query with a join
SELECT COUNT(*) FROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid';`, ["3", "1", "8", "6"], 0, "No per-order customer queries."],
  ['o', `-- @Transactional method throws a RuntimeException after two writes: rollback
START TRANSACTION;
UPDATE orders SET status = 'shipped' WHERE id = 105;
INSERT INTO orders VALUES (109, 2, '2025-09-01 10:00:00', 'pending');
ROLLBACK;
SELECT COUNT(*) FROM orders WHERE customer_id = 2 AND status = 'pending';`, ["1", "2", "0", "3"], 0, "Both writes were rolled back; order 105 is still pending."],
  ['o', `-- Keyset scroll instead of deep OFFSET: after id 5
SELECT id FROM products WHERE id > 5 ORDER BY id LIMIT 3;`, ["6 | 7", "5 | 6 | 7", "6 | 7 | 8", "(no rows)"], 0, "Only two products remain."],
  ['o', `-- Interface projection OrderView(id, status) for customer 2
SELECT id, status FROM orders WHERE customer_id = 2 ORDER BY id;`, ["103, shipped | 105, pending", "103, shipped", "105, pending | 103, shipped", "(no rows)"], 0, "Only the projected columns are selected."],
  ['o', `-- Native query: @Query(value = "SELECT category, COUNT(*) …", nativeQuery = true)
SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 1 ORDER BY category;`, ["electronics, 3 | furniture, 2", "furniture, 2", "electronics, 3", "decor, 1 | lighting, 1"], 0, "Native SQL for reports that JPQL expresses poorly."],
  ['o', `-- REQUIRES_NEW audit log survives the outer rollback
CREATE TABLE audit (msg VARCHAR(20));
INSERT INTO audit VALUES ('attempted');
START TRANSACTION;
UPDATE products SET price = 1 WHERE id = 1;
ROLLBACK;
SELECT (SELECT COUNT(*) FROM audit), (SELECT price FROM products WHERE id = 1);`, ["1, 499", "0, 499", "1, 1", "0, 1"], 0, "The audit row was committed in its own transaction; the outer change was rolled back."],
  ['t', "How does Spring Data derive a query from a method name? Give examples and limits.", "Spring parses names like findByStatusAndCustomerIdOrderByOrderedAtDesc into criteria: property names joined by And/Or, operators (GreaterThan, Between, In, Like, IsNull, Containing), ordering (OrderBy…Desc), limiting (findFirst5By…), and returns entities, projections, Optional, Page or Slice.\nLimits: long names become unreadable, joins and aggregates are hard to express, and only simple predicates are possible. Use @Query (JPQL or native), Specifications or Querydsl for complex queries."],
  ['t', "Explain how @Transactional works in Spring and three common pitfalls.", "Spring wraps beans in proxies; calling an annotated public method through the proxy begins a transaction (via the PlatformTransactionManager), binds the connection/EntityManager to the thread, and commits or rolls back when the method returns or throws.\nPitfalls: self-invocation (calling another @Transactional method on this) bypasses the proxy; checked exceptions do not trigger rollback unless rollbackFor is set; annotations on private methods are ignored. Also: long transactions doing remote calls, and exceptions swallowed inside the method so nothing rolls back."],
  ['t', "Compare Page, Slice and keyset scrolling in Spring Data.", "Page<T> runs the content query with LIMIT/OFFSET plus a COUNT query to provide total elements and pages: convenient for numbered pagination but costs a count and deep offsets. Slice<T> fetches size + 1 rows to know if there is a next page, without counting: cheaper for ‘load more’.\nKeyset scrolling (Spring Data 3.1 WindowIterator/ScrollPosition.keyset, or custom queries with WHERE (sort_key, id) > (?, ?)) keeps constant cost for deep pages and stable results under inserts."],
  ['t', "What are the propagation settings REQUIRED, REQUIRES_NEW and NESTED?", "REQUIRED (default): join the current transaction if one exists, otherwise start one. REQUIRES_NEW: suspend the current transaction and run in a new, independent one that commits or rolls back on its own (useful for audit logs or outbox entries that must persist even if the caller fails; beware it needs a second connection). NESTED: run within the current transaction using a savepoint, so the inner part can roll back alone (supported with JDBC DataSourceTransactionManager; not with JPA’s default manager).\nOthers: SUPPORTS, MANDATORY, NOT_SUPPORTED, NEVER."],
  ['t', "Why can Open Session In View (spring.jpa.open-in-view) hurt performance?", "With OSIV the persistence context stays open until the web response is rendered, so lazy associations can load during JSON serialization or templates, outside the service layer’s control. This hides N+1 problems, keeps a database connection checked out longer (reducing pool availability), and mixes data access with presentation.\nDisable it (open-in-view=false), fetch needed data in transactional services (entity graphs, DTOs), and let failures surface as LazyInitializationException during development."],
  ['t', "How do bulk @Modifying queries interact with the persistence context?", "A JPQL UPDATE/DELETE executes directly in the database and does not update managed entities already loaded in the persistence context, so they become stale. Subsequent dirty checking could even overwrite the bulk changes.\nUse @Modifying(clearAutomatically = true, flushAutomatically = true) to flush pending changes before and clear the context after, or run bulk operations in their own transaction before loading entities. Bulk operations also skip entity callbacks and cascades."],
  ['t', "How would you prevent duplicate registrations (same email) in a Spring Boot app?", "Add a UNIQUE index on users.email (with the right collation, e.g. case-insensitive) so the database rejects duplicates atomically. In the service, attempt the insert and translate DataIntegrityViolationException (MySQL 1062) into a business error (‘email already registered’). An existsByEmail check beforehand improves UX but is not sufficient under concurrency.\nFor idempotent APIs, also use idempotency keys."],
  ['t', "How do you write a dynamic search with optional filters in Spring Data JPA?", "Use Specifications: Specification<Order> spec = Specification.where(statusEquals(status)).and(customerIs(customerId)).and(placedAfter(from)), where each helper returns null when its filter is absent; repository.findAll(spec, pageable). Or use Querydsl predicates, or Query by Example for simple equality filters.\nEnsure the generated SQL is sargable and supported by indexes for common filter combinations; check with SQL logs and EXPLAIN."],
  ['t', "What should you consider for pagination performance with MySQL in Spring Data?", "OFFSET grows linearly with page depth, and Page adds a COUNT query that can scan large ranges. Index the sort columns (plus filter columns) so the database can read rows in order and stop early. Prefer Slice when totals are not needed, cap maximum page numbers, cache counts, or switch to keyset scrolling for infinite scroll and APIs.\nAlways include a unique tie-breaker (id) in the sort to keep pages deterministic."],
  ['t', "How do you route read-only transactions to MySQL replicas in Spring?", "Use a routing DataSource (AbstractRoutingDataSource or LazyConnectionDataSourceProxy) that chooses the replica pool when TransactionSynchronizationManager.isCurrentTransactionReadOnly() is true, i.e. for @Transactional(readOnly = true) methods, and the primary otherwise.\nConsider replication lag: read-your-writes flows should stay on the primary; monitor lag and fall back to the primary when replicas are behind."],
  ['c', "Derived query", "Write the SQL for `findByCustomerIdAndStatusNot(2, \"pending\")`: `id, status` ordered by id.", `SELECT id, status FROM orders WHERE customer_id = 2;`, '', `SELECT id, status FROM orders WHERE customer_id = 2 AND status <> 'pending' ORDER BY id;`, true],
  ['c', "Page content", "Return the content of `findAll(PageRequest.of(2, 2, Sort.by(\"price\").descending()))` on products: `name, price` for the **third** page of size 2.", `SELECT name, price FROM products ORDER BY price DESC LIMIT 2;`, '', `SELECT name, price FROM products ORDER BY price DESC LIMIT 2 OFFSET 4;`, true],
  ['c', "Report via native query", "Write the native query for a dashboard: each customer `name` with `orders` count and `spend` (sum of line amounts) for customers with at least one order, ordered by spend descending.", `SELECT name FROM customers;`, '', `SELECT c.name, COUNT(DISTINCT o.id) AS orders, SUM(oi.qty * oi.unit_price) AS spend
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name
ORDER BY spend DESC;`, true],
],

'liquibase-flyway': [
  ['m', "Flyway identifies migrations by…", ["Random ids", "Versioned file names like V3__add_email.sql, applied in version order", "Timestamps in the DB only", "Git commits"], 1, "Repeatable migrations start with R__."],
  ['m', "Flyway records applied migrations in…", ["A file", "The flyway_schema_history table (with checksums)", "Git", "The binlog"], 1, "Liquibase uses DATABASECHANGELOG."],
  ['m', "Why does Flyway store checksums?", ["Speed", "To detect that an already-applied migration file was edited", "Security", "Compression"], 1, "Never edit applied migrations; add new ones."],
  ['m', "Liquibase organizes changes as…", ["Scripts only", "A changelog containing changesets (id + author), in XML/YAML/JSON/SQL", "Classes", "Triggers"], 1, "Database-agnostic change types available."],
  ['m', "Liquibase’s DATABASECHANGELOGLOCK table prevents…", ["Deadlocks", "Two processes from applying migrations at the same time", "Rollbacks", "Reads"], 1, "Flyway uses locking too."],
  ['m', "Liquibase rollback support…", ["Is automatic for everything", "Is automatic for some change types (createTable, addColumn); others need explicit <rollback> blocks", "Does not exist", "Only in Pro"], 1, "Raw SQL needs manual rollback."],
  ['m', "Flyway undo migrations (U__) are…", ["Free and default", "A paid feature; most teams roll forward with new migrations", "Mandatory", "Generated"], 1, "Roll-forward is common practice."],
  ['m', "Running migrations in Spring Boot happens…", ["Never", "Automatically at startup when flyway-core or liquibase-core is on the classpath (configurable)", "Only in tests", "Via cron"], 1, "spring.flyway.enabled / spring.liquibase.enabled."],
  ['m', "Why separate the migration database user from the application user?", ["Required", "DDL privileges are needed only during migration; the runtime account should not ALTER or DROP", "Performance", "Licensing"], 1, "Least privilege."],
  ['m', "A migration that fails half-way in MySQL…", ["Is rolled back entirely", "May leave earlier DDL applied (implicit commits); Flyway marks it failed and needs repair/manual fix", "Is retried automatically", "Is ignored"], 1, "Keep one DDL change per migration."],
  ['m', "`flyway repair` is used to…", ["Fix data", "Remove failed migration entries and realign checksums in the history table", "Rollback", "Optimize tables"], 1, "After fixing the root cause."],
  ['m', "Repeatable migrations (R__) are re-applied when…", ["Every startup", "Their checksum changes; useful for views, procedures, triggers", "Never", "On rollback"], 1, "Always applied after versioned ones."],
  ['m', "Liquibase contexts and labels allow…", ["Encryption", "Running changesets only in certain environments or for certain features (e.g. test data)", "Parallel runs", "Rollbacks"], 1, "Seed data only in dev."],
  ['m', "Liquibase preconditions…", ["Format SQL", "Check conditions (table exists, column missing) before running a changeset", "Lock tables", "Roll back"], 1, "Make migrations safer."],
  ['m', "Out-of-order migrations in Flyway (outOfOrder=true)…", ["Are default", "Allow applying a lower version that was added after higher ones were applied (from merged branches)", "Break everything", "Reverse order"], 1, "Use with care."],
  ['m', "Baseline (flyway baseline / Liquibase changelogSync) is used to…", ["Delete history", "Start managing an existing database by marking its current state as already migrated", "Create backups", "Seed data"], 1, "Adopting migrations on a legacy schema."],
  ['m', "Large table changes on MySQL during deployment are best done with…", ["Plain ALTER at peak time", "Online schema change tools or INSTANT/INPLACE algorithms, possibly outside the migration tool with a marker migration", "LOCK TABLES", "Dropping the table"], 1, "Avoid long metadata locks."],
  ['m', "Which is a backward-compatible migration?", ["Dropping a column still read by the running app", "Adding a new table", "Renaming a column used by the app", "Changing a type incompatibly"], 1, "Expand first, contract later."],
  ['m', "Why should migrations be tested in CI against real MySQL?", ["They should not", "SQL dialect, implicit commits, collations and DDL behaviour differ from H2/other engines", "Speed", "Licensing"], 1, "Testcontainers MySQL."],
  ['m', "Editing an already-applied Flyway migration causes…", ["Nothing", "A checksum mismatch error on validate/migrate", "Automatic reapply", "Data loss"], 1, "Add a new versioned migration instead."],
  ['o', `-- flyway_schema_history after V1, V2, V3
CREATE TABLE flyway_schema_history (installed_rank INT, version VARCHAR(10), description VARCHAR(50), success INT);
INSERT INTO flyway_schema_history VALUES (1, '1', 'init', 1), (2, '2', 'add email', 1), (3, '3', 'add index', 1);
SELECT version FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 1;`, ["3", "1", "2", "(no rows)"], 0, "The current schema version."],
  ['o', `-- A failed migration is recorded with success = 0
CREATE TABLE flyway_schema_history (installed_rank INT, version VARCHAR(10), success INT);
INSERT INTO flyway_schema_history VALUES (1, '1', 1), (2, '2', 1), (3, '3', 0);
SELECT COUNT(*) FROM flyway_schema_history WHERE success = 0;`, ["1", "0", "3", "2"], 0, "Flyway refuses to continue until you fix the schema and run repair."],
  ['o', `-- V4__add_phone.sql
ALTER TABLE customers ADD COLUMN phone VARCHAR(20);
SELECT COUNT(*) FROM customers WHERE phone IS NULL;`, ["6", "0", "1", "Error"], 0, "Existing rows get NULL in the new column."],
  ['o', `-- Liquibase changeset with rollback: addColumn then rollback dropColumn
ALTER TABLE products ADD COLUMN weight DECIMAL(6,2);
ALTER TABLE products DROP COLUMN weight;
SELECT COUNT(*) FROM products;`, ["7", "0", "14", "Error"], 0, "The rollback removes the column, not the rows."],
  ['o', `-- R__customer_summary_view.sql (repeatable): recreated whenever it changes
CREATE VIEW customer_summary AS SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id;
DROP VIEW customer_summary;
CREATE VIEW customer_summary AS SELECT customer_id, COUNT(*) AS n FROM orders WHERE status <> 'cancelled' GROUP BY customer_id;
SELECT COUNT(*) FROM customer_summary;`, ["4", "5", "8", "6"], 0, "Alan’s only order was cancelled, so 4 customers remain."],
  ['o', `-- Expand: V5 adds the new column; V6 backfills; app switches; V7 drops the old one later
ALTER TABLE customers ADD COLUMN full_name VARCHAR(100);
UPDATE customers SET full_name = name;
SELECT COUNT(*) FROM customers WHERE full_name = name;`, ["6", "0", "5", "1"], 0, "Both columns coexist during the transition."],
  ['o', `-- Precondition: run only if the column does not exist yet (checked against the catalogue)
CREATE TABLE cols (tbl VARCHAR(20), col VARCHAR(20));
INSERT INTO cols VALUES ('customers', 'id'), ('customers', 'email');
SELECT COUNT(*) = 0 FROM cols WHERE tbl = 'customers' AND col = 'phone';`, ["1", "0", "NULL", "2"], 0, "The precondition holds, so the changeset would run."],
  ['o', `-- Seed reference data in a migration (context: all)
CREATE TABLE countries (code CHAR(2) PRIMARY KEY, name VARCHAR(30));
INSERT INTO countries VALUES ('GB', 'United Kingdom'), ('US', 'United States');
SELECT COUNT(*) FROM countries;`, ["2", "0", "1", "3"], 0, "Reference data belongs in versioned migrations."],
  ['o', `-- Context 'dev' seeds test customers only in development
CREATE TABLE changes (id VARCHAR(10), context VARCHAR(10));
INSERT INTO changes VALUES ('c1', 'all'), ('c2', 'dev'), ('c3', 'all'), ('c4', 'test');
SELECT COUNT(*) FROM changes WHERE context IN ('all', 'prod');`, ["2", "4", "3", "1"], 0, "Running with contexts=prod applies only c1 and c3."],
  ['o', `-- Out-of-order: V2.1 merged after V3 was applied
CREATE TABLE hist (version DECIMAL(4,1));
INSERT INTO hist VALUES (1), (2), (3);
SELECT COUNT(*) FROM hist WHERE version > 2.1;`, ["1", "2", "3", "0"], 0, "V3 is already applied above 2.1; Flyway rejects 2.1 unless outOfOrder is enabled."],
  ['o', `-- Contract step: drop the old column once nothing reads it
ALTER TABLE customers ADD COLUMN legacy_city VARCHAR(50);
UPDATE customers SET legacy_city = city;
ALTER TABLE customers DROP COLUMN legacy_city;
SELECT COUNT(DISTINCT city) FROM customers;`, ["5", "6", "0", "Error"], 0, "Data in the remaining columns is untouched."],
  ['o', `-- Checksum mismatch detection (simulated)
CREATE TABLE hist (version VARCHAR(5), checksum INT);
CREATE TABLE files (version VARCHAR(5), checksum INT);
INSERT INTO hist VALUES ('1', 111), ('2', 222);
INSERT INTO files VALUES ('1', 111), ('2', 999);
SELECT h.version FROM hist h JOIN files f ON f.version = h.version WHERE h.checksum <> f.checksum;`, ["2", "1", "(no rows)", "1 | 2"], 0, "Someone edited V2 after it was applied: validate fails."],
  ['t', "Compare Flyway and Liquibase.", "Flyway: migrations are mostly plain SQL files named by version (V1__…, R__ for repeatables), applied in order and tracked in flyway_schema_history with checksums; simple, SQL-first, roll-forward mindset (undo is a paid feature).\nLiquibase: a changelog of changesets (id/author) in XML/YAML/JSON or SQL, with database-agnostic change types, preconditions, contexts/labels and built-in rollback generation for many change types; tracked in DATABASECHANGELOG with a lock table. Both integrate with Spring Boot, Maven/Gradle and CI."],
  ['t', "Why must applied migrations never be edited, and what do you do instead?", "Environments that already ran the migration will not run it again, so editing it creates divergence between databases (dev has the new version, production the old). Flyway and Liquibase detect edits through checksums and fail validation.\nInstead, add a new migration that applies the correction. Only for migrations never applied anywhere shared may you edit freely (or squash before release)."],
  ['t', "How do you perform a zero-downtime column rename with Flyway or Liquibase?", "Expand–contract across several deploys: V10 add the new column (nullable); deploy code writing both columns; V11 backfill new from old in batches; deploy code reading the new column (still writing both); V12 (later release) drop the old column once no running version uses it.\nEach step is backward compatible with the previous app version, so rolling deployments and rollbacks work."],
  ['t', "What are the consequences of MySQL’s non-transactional DDL for migration tools?", "If a migration contains several DDL statements and fails midway, the earlier statements are already committed and cannot be rolled back; the history table marks the migration failed. You must fix the database manually (or make the migration re-runnable) and then repair the history.\nPractices: one DDL change per migration, idempotent SQL where possible (IF NOT EXISTS), separate data changes from DDL, test on production-like data, and rehearse on staging."],
  ['t', "How should migrations be run in a containerized deployment pipeline?", "Run them as a dedicated step or job (Kubernetes Job, init task, pipeline stage) using a migration account with DDL privileges, before deploying application pods (for expand-type changes) or after (for contract changes). Use the tool’s lock to prevent concurrent runs, fail the pipeline on errors and log the applied versions.\nAvoid every app instance running migrations at startup in production; if used, ensure only one instance migrates and others wait."],
  ['t', "How do you handle migrations that would lock a large MySQL table for a long time?", "Check whether MySQL 8 can do it INSTANT (add column, some renames) or INPLACE with LOCK=NONE; specify ALGORITHM and LOCK in the statement so it fails rather than silently copying. For heavy changes (type change, adding a primary key), use gh-ost or pt-online-schema-change, which copy the table in the background and swap atomically.\nRun such changes outside peak hours, monitor replication lag, and record them in the migration tool (a marker migration or Liquibase changeset with a precondition)."],
  ['t', "What is a repeatable migration and what is it good for?", "In Flyway, R__name.sql files have no version; they are applied after all versioned migrations whenever their checksum changes. In Liquibase, runOnChange changesets behave similarly.\nThey suit objects defined entirely by their current source: views, stored procedures, functions, triggers, and reference data refreshes. Write them idempotently (DROP … IF EXISTS + CREATE, or CREATE OR REPLACE where supported)."],
  ['t', "How do you introduce migrations to a legacy database that has never used them?", "Generate a baseline of the current schema (mysqldump --no-data or Liquibase generateChangeLog) and store it as the initial version. On existing environments, mark it as applied without running it (flyway baseline with baselineVersion, or liquibase changelogSync). New environments run the baseline from scratch.\nVerify that all environments really match the baseline first (schema diff tools), and fix drift before adopting migrations."],
  ['t', "How should test or seed data be handled in migrations?", "Reference data required by the application (country codes, statuses) belongs in versioned migrations for every environment. Development and test fixtures should not reach production: use Liquibase contexts/labels (context=dev), Flyway locations per environment (db/migration plus db/testdata), or seed them in tests.\nKeep seed scripts idempotent (INSERT … ON DUPLICATE KEY UPDATE or checks) so re-running is safe."],
  ['t', "What checks would you put in CI for database migrations?", "Spin up MySQL in the production version (Testcontainers), run all migrations from scratch, then run integration tests; run flyway validate / liquibase validate to catch checksum and ordering problems; detect multiple heads or duplicate versions; optionally apply migrations to a snapshot of production-like data to measure duration and locking; and lint migrations for dangerous operations (DROP COLUMN, NOT NULL without default on large tables) requiring explicit approval."],
  ['c', "Migration history", "The extra table `flyway_schema_history(installed_rank, version, success)` holds history. Return the **latest successful** version as `version`.", `SELECT version FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 1;`, `CREATE TABLE flyway_schema_history (installed_rank INT PRIMARY KEY, version VARCHAR(10), success INT);
INSERT INTO flyway_schema_history VALUES (1, '1', 1), (2, '2', 1), (3, '3', 1), (4, '4', 0);`, `SELECT version FROM flyway_schema_history WHERE success = 1 ORDER BY installed_rank DESC LIMIT 1;`],
  ['c', "Write V5", "Implement `V5__add_status_index_and_flag.sql`: add a column `is_gift TINYINT NOT NULL DEFAULT 0` to orders, mark order **106** as a gift, then return `id, is_gift` for orders 105–107 ordered by id.", `SELECT id FROM orders WHERE id BETWEEN 105 AND 107 ORDER BY id;`, '', `ALTER TABLE orders ADD COLUMN is_gift TINYINT NOT NULL DEFAULT 0;
UPDATE orders SET is_gift = 1 WHERE id = 106;
SELECT id, is_gift FROM orders WHERE id BETWEEN 105 AND 107 ORDER BY id;`, true],
  ['c', "Detect edited migrations", "Compare the extra tables `hist(version, checksum)` and `files(version, checksum)`: return the versions whose checksum **changed** or that are **missing** from files, ordered.", `SELECT version FROM hist ORDER BY version;`, `CREATE TABLE hist (version VARCHAR(5) PRIMARY KEY, checksum INT);
CREATE TABLE files (version VARCHAR(5) PRIMARY KEY, checksum INT);
INSERT INTO hist VALUES ('1', 11), ('2', 22), ('3', 33), ('4', 44);
INSERT INTO files VALUES ('1', 11), ('2', 20), ('4', 44), ('5', 55);`, `SELECT h.version
FROM hist h LEFT JOIN files f ON f.version = h.version
WHERE f.version IS NULL OR f.checksum <> h.checksum
ORDER BY h.version;`, true],
],
};
