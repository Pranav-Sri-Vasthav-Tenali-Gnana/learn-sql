// Module 10 · Views, Procedures & Security (detailed, MySQL 8)
export default {
'views': {
  min: 14,
  learn: ['Create views as named, saved queries', 'Use views to simplify and to restrict what users see', 'Know when MySQL merges a view vs uses a temp table', 'Understand updatable views and WITH CHECK OPTION', 'Know that MySQL has no materialized views and how to emulate them', 'Know the security context of views (DEFINER / INVOKER)'],
  met: ['Copies of report SQL', 'Columns exposed', 'Query time', 'Freshness'],
  nodes: {
    users: { k: 'user', x: 110, y: 120, n: 3, l: 'Analysts & apps', sub: 'query the view' },
    view: { x: 420, y: 120, l: 'VIEW order_report', i: 'eye', sub: 'saved SELECT', w: 220 },
    base: { k: 'chips', x: 760, y: 120, w: 330, l: 'BASE TABLES', c: ['orders', 'order_items', 'customers', 'products'] },
    mv: { k: 'db', x: 420, y: 300, l: 'daily_sales (summary table)', i: 'layers', sub: 'refreshed by event', w: 260 },
    note: { k: 'text', x: 760, y: 330, w: 380, l: 'VIEW', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Copied SQL', h: 'The same 30-line join everywhere',
      p: ['Five dashboards and two services each contain a copy of the same 30-line join of orders, items, customers and products with the “not cancelled” filter. One copy forgot the filter; another computes revenue differently. Analysts also have direct access to `customers.email` and `phone`, which they do not need.', 'A **view** is a named, stored SELECT: write the logic once, query it like a table, and grant access to it instead of the base tables.'],
      c: ['key', 'A view is a saved query that behaves like a virtual table.'],
      show: ['users', 'base', 'note'], o: { base: { bad: [2] }, note: { t: '7 copies of the report SQL · 1 missing the cancelled filter · PII visible to analysts' } }, f: [['users', 'base', 'bad', 'raw access']], m: ['!7', '!all', '?', 'live'] },
    { tag: 'SOLUTION', n: 'CREATE VIEW', h: 'Define it once',
      p: ['`CREATE VIEW order_report AS SELECT o.id AS order_id, o.ordered_at, c.city, p.category, oi.qty * oi.unit_price AS amount FROM orders o JOIN customers c ... WHERE o.status <> ‘cancelled’;` Now `SELECT category, SUM(amount) FROM order_report WHERE ordered_at >= ... GROUP BY category` works everywhere, with the same filter and the same revenue definition. Change the logic once with `CREATE OR REPLACE VIEW`.', 'A view stores no data: every query against it runs the underlying SELECT on current data.'],
      c: ['tip', 'Use views to give business definitions (revenue, active customer) one home.'],
      add: ['view'], o: { view: { s: 'good' }, note: { t: 'CREATE VIEW order_report AS SELECT … WHERE o.status <> ‘cancelled’' } }, f: [['users', 'view', 'good', 'SELECT'], ['view', 'base', 'good', 'expands to join']], m: ['+1', 'all', '?', 'live'] },
    { tag: 'SOLUTION', n: 'Security', h: 'Views as a security layer',
      p: ['Grant analysts `SELECT` on the view only, not on base tables: `GRANT SELECT ON shop.order_report TO analyst;`. The view exposes city but not email or phone, so analysts can never read personal data they do not need. A view can also filter rows (for example, only one region for a regional team).', 'By default a view runs with the privileges of its **DEFINER** (`SQL SECURITY DEFINER`), which is what makes this work; `SQL SECURITY INVOKER` checks the caller’s own privileges instead.'],
      c: ['key', 'Grant on views, not tables, to expose exactly the columns and rows a role needs.'],
      o: { base: { bad: [], hl: [0, 1, 3] }, note: { t: 'GRANT SELECT ON shop.order_report TO ‘analyst’@‘%’;  -- no email, no phone' } }, m: ['1', '+5 cols', '?', 'live'] },
    { tag: 'CONCEPT', n: 'Merge vs temptable', h: 'How MySQL executes a view',
      p: ['With `ALGORITHM=MERGE` (the default when possible), MySQL substitutes the view’s definition into your query, so your WHERE conditions combine with the view’s and indexes on base tables are used. Views containing GROUP BY, DISTINCT, aggregates, LIMIT or UNION use `TEMPTABLE`: MySQL materializes the whole view result first, then applies your filter, which can be slow on big data.', 'A view does not make a query faster by itself; it is the same query with a name.'],
      c: ['warn', 'Aggregating views are materialized per query (TEMPTABLE): filtering them afterwards does not use base indexes.'],
      o: { note: { t: 'MERGE: your WHERE pushed into base tables · TEMPTABLE (GROUP BY view): full result built first' } } },
    { tag: 'CONCEPT', n: 'Updatable', h: 'Updatable views and WITH CHECK OPTION',
      p: ['Simple views (one table or a join without aggregates, DISTINCT, GROUP BY, UNION) are **updatable**: `UPDATE active_products SET price = 9 WHERE id = 7` updates the base table. `WITH CHECK OPTION` rejects inserts/updates through the view that would produce rows the view cannot see (for example, setting `is_active = 0` through a view of active products).', 'Updatable views are occasionally useful for gradual schema refactors (keep the old shape as a view over new tables).'],
      c: ['tip', 'WITH CHECK OPTION keeps writes through a view inside the view’s own WHERE.'],
      o: { note: { t: 'CREATE VIEW active_products AS SELECT … WHERE is_active = 1 WITH CHECK OPTION;' } } },
    { tag: 'PROBLEM', n: 'No materialized', h: 'MySQL has no materialized views',
      p: ['PostgreSQL and Oracle offer **materialized views** (stored results, refreshed on demand). MySQL does not. A dashboard querying an aggregating view recomputes millions of rows on every load.', 'Emulate it with a **summary table** refreshed on a schedule: a MySQL EVENT (`CREATE EVENT ... ON SCHEDULE EVERY 1 HOUR DO ...`), a cron job, or incremental updates via triggers. Readers then query a small, indexed table.'],
      c: ['key', 'MySQL “materialized view” = a summary table + a scheduled or incremental refresh.'],
      add: ['mv'], o: { mv: { s: 'good', sub: 'hourly refresh' }, note: { t: 'CREATE EVENT refresh_daily_sales ON SCHEDULE EVERY 1 HOUR DO REPLACE INTO daily_sales SELECT …' } }, f: [['base', 'mv', 'good', 'refresh'], ['users', 'mv', 'good', 'fast reads']], m: ['1', '5 cols', '+fast', '+≤1 h old'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: views',
      table: [['Feature', 'Detail'], ['CREATE VIEW', 'Named SELECT, no stored data'], ['Reuse', 'One definition of business logic'], ['Security', 'Grant on views; DEFINER context'], ['MERGE / TEMPTABLE', 'Inlined vs materialized per query'], ['Updatable', 'Simple views; WITH CHECK OPTION'], ['Materialized', 'Not in MySQL: summary table + EVENT']],
      c: ['tip', 'Next: stored procedures and functions.'],
      o: { note: { t: 'Name the logic, restrict the columns, materialize by hand when needed.' } }, m: ['1', '5 cols', 'fast', '≤1 h old'] },
  ],
  code: { title: 'SQL', src: `CREATE OR REPLACE VIEW order_report AS
SELECT o.id AS order_id, o.ordered_at, c.city, p.category,
       oi.qty, oi.unit_price, oi.qty * oi.unit_price AS amount
FROM orders o
JOIN customers c    ON c.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE o.status <> 'cancelled';

SELECT category, SUM(amount) AS revenue
FROM order_report
WHERE ordered_at >= '2025-06-01' AND ordered_at < '2025-07-01'
GROUP BY category;

-- Security: analysts see the view, not the base tables
CREATE ROLE analyst_role;
GRANT SELECT ON shop.order_report TO analyst_role;

-- Updatable view with CHECK OPTION
CREATE VIEW active_products AS
SELECT id, sku, name, price, is_active FROM products WHERE is_active = 1
WITH CHECK OPTION;
UPDATE active_products SET price = 449 WHERE id = 1;          -- ok
UPDATE active_products SET is_active = 0 WHERE id = 1;        -- ERROR 1369: CHECK OPTION failed

-- "Materialized view" in MySQL: summary table + scheduled refresh
CREATE TABLE daily_sales (day DATE, category VARCHAR(40), revenue DECIMAL(12,2),
                          PRIMARY KEY (day, category));
SET GLOBAL event_scheduler = ON;
CREATE EVENT refresh_daily_sales ON SCHEDULE EVERY 1 HOUR DO
  REPLACE INTO daily_sales
  SELECT DATE(ordered_at), category, SUM(amount)
  FROM order_report
  WHERE ordered_at >= CURDATE() - INTERVAL 2 DAY
  GROUP BY DATE(ordered_at), category;` },
  quiz: [
    ['Does a MySQL view store data?', ['Yes', 'No, it runs its SELECT each time', 'Only for 1 hour'], 1, 'MySQL has no materialized views.'],
    ['How do you let analysts see revenue but not customer emails?', ['Trust them', 'Grant SELECT on a view without those columns, not on base tables', 'Encrypt the table'], 1, 'Views are a column/row security layer.'],
    ['How do you emulate a materialized view in MySQL?', ['CREATE MATERIALIZED VIEW', 'A summary table refreshed by an EVENT or job', 'It is impossible'], 1, 'Readers then query the small table.'],
  ],
},

'stored-procedures': {
  min: 16,
  learn: ['Write stored procedures and functions in MySQL', 'Use DELIMITER, parameters (IN/OUT/INOUT) and variables', 'Use control flow: IF, CASE, loops and cursors', 'Handle errors with DECLARE … HANDLER and SIGNAL', 'Run transactions inside procedures safely', 'Decide when logic belongs in the database vs the application'],
  met: ['Round trips', 'Logic location', 'Error handling', 'Testability'],
  nodes: {
    app: { x: 140, y: 120, l: 'Application', i: 'code', sub: 'CALL place_order(…)', w: 210 },
    proc: { x: 460, y: 120, l: 'PROCEDURE place_order', i: 'gear', sub: 'runs inside MySQL', w: 260 },
    tbls: { k: 'chips', x: 800, y: 120, w: 300, l: 'TABLES', c: ['products (stock)', 'orders', 'order_items'] },
    err: { x: 460, y: 300, l: 'SIGNAL / HANDLER', i: 'shield', sub: 'errors & rollback', w: 220 },
    note: { k: 'text', x: 470, y: 440, w: 720, l: 'PROC', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Logic in the DB', h: 'Code that runs inside MySQL',
      p: ['A legacy reporting tool and two services all need to “place an order”: check stock, decrement it, insert the order and its lines, in one transaction. Instead of reimplementing it three times, the DBA proposes a **stored procedure**: a named program stored in the database and executed by the server with `CALL place_order(42, 7, 1)`.', 'MySQL stored programs use a procedural SQL dialect (MySQL’s own; PostgreSQL has PL/pgSQL, Oracle PL/SQL, SQL Server T-SQL).'],
      c: ['key', 'Stored procedures are server-side programs called with CALL; functions return a value usable in SQL.'],
      show: ['app', 'tbls', 'note'], o: { note: { t: 'CALL place_order(customer_id => 42, product_id => 7, qty => 1)' } }, f: [['app', 'tbls', 'bad', '3 implementations']], m: ['!many', '!3 copies', '?', '?'] },
    { tag: 'SOLUTION', n: 'Syntax', h: 'CREATE PROCEDURE, DELIMITER and parameters',
      p: ['In the mysql client, change the statement delimiter so semicolons inside the body do not end the CREATE: `DELIMITER //` … `END //` `DELIMITER ;` (GUI tools and drivers usually do not need this). Parameters are `IN` (input), `OUT` (returned through a session variable) or `INOUT`. Local variables use `DECLARE v_stock INT;` and `SET`/`SELECT ... INTO v_stock`.', '`CREATE FUNCTION price_with_vat(p DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC RETURN ROUND(p * 1.2, 2);` defines a function usable inside queries.'],
      c: ['tip', 'DELIMITER is a mysql-client command, not SQL. Drivers send the CREATE as one statement.'],
      add: ['proc'], o: { proc: { s: 'good' }, note: { t: 'DELIMITER // CREATE PROCEDURE place_order(IN p_customer INT, IN p_product INT, IN p_qty INT, OUT p_order BIGINT) BEGIN … END //' } }, f: [['app', 'proc', 'good', 'CALL'], ['proc', 'tbls', 'good', 'SQL']], m: ['+1', '+1 copy', '?', '?'] },
    { tag: 'CONCEPT', n: 'Control flow', h: 'Control flow: IF, CASE, loops, cursors',
      p: ['Procedures support `IF ... THEN ... ELSEIF ... ELSE ... END IF`, `CASE`, `WHILE ... DO ... END WHILE`, `REPEAT ... UNTIL`, and `LOOP` with `LEAVE`/`ITERATE`. A **cursor** iterates over a query result row by row (`DECLARE c CURSOR FOR SELECT ...; OPEN c; FETCH c INTO ...;` with a `NOT FOUND` handler to exit).', 'Row-by-row cursor loops are slow compared to one set-based statement. Prefer `UPDATE ... JOIN` or `INSERT ... SELECT` and use cursors only when each row truly needs procedural logic.'],
      c: ['warn', 'Cursor loops process one row at a time; a single set-based statement is usually far faster.'],
      o: { note: { t: 'IF v_stock < p_qty THEN SIGNAL … END IF; · WHILE … DO … END WHILE; · cursors: last resort' } } },
    { tag: 'SOLUTION', n: 'Errors', h: 'Error handling: HANDLER and SIGNAL',
      p: ['`DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;` rolls back the transaction and re-raises the error to the caller whenever any statement fails. `SIGNAL SQLSTATE ‘45000’ SET MESSAGE_TEXT = ‘Out of stock’;` raises your own error, which the application receives like any SQL error (code 1644).', 'Inside the procedure: `START TRANSACTION; ... COMMIT;`. Use an atomic `UPDATE ... WHERE stock >= p_qty` and check `ROW_COUNT()` to avoid race conditions, exactly as in application code.'],
      c: ['key', 'EXIT HANDLER → ROLLBACK + RESIGNAL; SIGNAL 45000 for business errors.'],
      add: ['err'], o: { err: { s: 'good' }, note: { t: 'DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END; · SIGNAL SQLSTATE ‘45000’ …' } }, f: [['proc', 'err', 'good', 'on error']], m: ['1', '1 copy', '+yes', '?'] },
    { tag: 'SOLUTION', n: 'Calling', h: 'Calling procedures from code',
      p: ['From the mysql client: `CALL place_order(42, 7, 1, @order_id); SELECT @order_id;`. From Python: `cursor.callproc("place_order", (42, 7, 1, 0))` (mysql-connector returns OUT values). From Java: `CallableStatement cs = conn.prepareCall("{call place_order(?, ?, ?, ?)}"); cs.registerOutParameter(4, Types.BIGINT);`. Procedures can also return result sets with a final SELECT.', 'Grant `EXECUTE` on the procedure without granting direct table access, so callers can only change data through the procedure’s rules.'],
      c: ['tip', 'GRANT EXECUTE ON PROCEDURE … lets callers act only through vetted logic.'],
      o: { note: { t: 'CALL place_order(42, 7, 1, @id); SELECT @id; · Python callproc · Java CallableStatement' } } },
    { tag: 'TRADE-OFF', n: 'DB or app', h: 'Trade-off: logic in the database or the application?',
      p: ['**For procedures**: one implementation for many callers, fewer round trips for multi-step logic, permission boundaries (EXECUTE only), data-heavy batch work close to the data. **Against**: harder to version, test, debug and deploy than application code; MySQL’s procedural language is limited; logic splits between two places; scaling the database is harder than scaling app servers; vendor lock-in.', 'Common modern practice: keep business logic in application services, use constraints and transactions in the database, and use procedures for specific cases (batch maintenance, legacy multi-client access, permission boundaries). If you use them, keep them in migrations and test them in CI.'],
      c: ['key', 'Constraints in the DB always; procedures selectively, versioned and tested like code.'],
      o: { note: { t: 'DB: constraints, transactions, batch jobs · App: business rules, integrations, most logic' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: stored procedures',
      table: [['Feature', 'MySQL syntax'], ['Create', 'CREATE PROCEDURE / FUNCTION … BEGIN … END'], ['Client delimiter', 'DELIMITER // … //'], ['Params', 'IN, OUT, INOUT'], ['Variables', 'DECLARE, SET, SELECT … INTO'], ['Flow', 'IF, CASE, WHILE, LOOP, cursors'], ['Errors', 'DECLARE HANDLER, SIGNAL, RESIGNAL'], ['Call', 'CALL; callproc; CallableStatement'], ['Security', 'GRANT EXECUTE']],
      c: ['tip', 'Next: triggers.'],
      o: { note: { t: 'Server-side logic: powerful, but version and test it like code.' } }, m: ['1', '1 copy', 'yes', 'in CI'] },
  ],
  code: { title: 'SQL', src: `DELIMITER //

CREATE FUNCTION price_with_vat(p DECIMAL(10,2)) RETURNS DECIMAL(10,2)
DETERMINISTIC NO SQL
BEGIN
  RETURN ROUND(p * 1.20, 2);
END //

CREATE PROCEDURE place_order(
  IN  p_customer BIGINT,
  IN  p_product  BIGINT,
  IN  p_qty      INT,
  OUT p_order_id BIGINT
)
BEGIN
  DECLARE v_price DECIMAL(10,2);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;                         -- pass the original error to the caller
  END;

  IF p_qty <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be positive';
  END IF;

  START TRANSACTION;

  UPDATE products SET stock = stock - p_qty
  WHERE id = p_product AND stock >= p_qty;          -- atomic check-and-decrement
  IF ROW_COUNT() = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Out of stock';
  END IF;

  SELECT price INTO v_price FROM products WHERE id = p_product;

  INSERT INTO orders (customer_id, ordered_at, status) VALUES (p_customer, UTC_TIMESTAMP(), 'pending');
  SET p_order_id = LAST_INSERT_ID();
  INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (p_order_id, p_product, p_qty, v_price);

  COMMIT;
END //

DELIMITER ;

CALL place_order(1, 3, 2, @new_order);
SELECT @new_order, price_with_vat(39.90);

-- Callers can only act through the procedure
GRANT EXECUTE ON PROCEDURE shop.place_order TO 'storefront'@'%';

-- Python: cur.callproc("place_order", (1, 3, 2, 0))
-- Java:   CallableStatement cs = conn.prepareCall("{call place_order(?, ?, ?, ?)}");
--         cs.registerOutParameter(4, java.sql.Types.BIGINT); cs.execute(); cs.getLong(4);` },
  quiz: [
    ['Why change DELIMITER in the mysql client before CREATE PROCEDURE?', ['Required by SQL', 'So semicolons inside the body do not end the CREATE statement', 'For speed'], 1, 'It is a client command; drivers do not need it.'],
    ['How do you raise a business error from a procedure?', ['RAISE ERROR', 'SIGNAL SQLSTATE ‘45000’ SET MESSAGE_TEXT = …', 'THROW'], 1, 'The caller receives error 1644.'],
    ['Common modern stance on stored procedures?', ['Put all logic in them', 'Use them selectively; keep them versioned and tested', 'Never use constraints'], 1, 'Most business logic lives in application code.'],
  ],
},

'triggers': {
  min: 14,
  learn: ['Create BEFORE and AFTER triggers for INSERT, UPDATE and DELETE', 'Use NEW and OLD row values', 'Write audit logs with triggers', 'Validate or normalise data in BEFORE triggers', 'Know the hidden costs and pitfalls of triggers', 'Know MySQL trigger limitations'],
  met: ['Changes audited', 'Hidden work per write', 'Write latency', 'Surprises'],
  nodes: {
    w: { x: 140, y: 120, l: 'UPDATE products SET price …', i: 'code', sub: 'any client', w: 250 },
    before: { x: 480, y: 60, l: 'BEFORE UPDATE', i: 'filter', sub: 'validate / normalise NEW', w: 220 },
    row: { k: 'db', x: 480, y: 200, l: 'products row', i: 'db', sub: 'written', w: 170 },
    after: { x: 480, y: 340, l: 'AFTER UPDATE', i: 'gear', sub: 'write audit row', w: 200 },
    audit: { k: 'db', x: 840, y: 340, l: 'price_audit', i: 'doc', sub: 'old → new, who, when', w: 220 },
    note: { k: 'text', x: 840, y: 150, w: 330, l: 'TRIGGER', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Audit need', h: 'Who changed this price, and when?',
      p: ['A product’s price dropped from 499 to 49 overnight, and orders flooded in. Nobody knows whether it was the admin UI, an import script or a manual console session. Compliance now requires an audit trail of every price change, from **every** writer.', 'A **trigger** is code that MySQL runs automatically before or after each INSERT, UPDATE or DELETE on a table, whoever performs it.'],
      c: ['key', 'Triggers run automatically on row changes, for every client, without application changes.'],
      show: ['w', 'row', 'note'], o: { row: { s: 'bad', sub: '499 → 49, by whom?' }, note: { t: 'no record of who changed the price' } }, f: [['w', 'row', 'bad', 'unaudited']], m: ['!0', '0', '?', '?'] },
    { tag: 'CONCEPT', n: 'NEW & OLD', h: 'BEFORE/AFTER, NEW and OLD',
      p: ['`CREATE TRIGGER name {BEFORE|AFTER} {INSERT|UPDATE|DELETE} ON table FOR EACH ROW body`. MySQL triggers are **row-level**: the body runs once per affected row. `NEW.col` is the row being written (INSERT/UPDATE; writable in BEFORE triggers), `OLD.col` the previous values (UPDATE/DELETE).', 'BEFORE triggers can modify `NEW` (normalise an email to lower case) or reject the change with SIGNAL. AFTER triggers see the final row and typically write to other tables.'],
      c: ['tip', 'BEFORE: change or reject NEW. AFTER: react, e.g. write audit rows.'],
      add: ['before', 'after'], o: { before: { s: 'good' }, after: { s: 'good' }, note: { t: 'NEW.price = 49 · OLD.price = 499 · FOR EACH ROW' } }, f: [['w', 'before', 'good', 'NEW'], ['before', 'row', 'good', 'write'], ['row', 'after', 'good', 'OLD, NEW']] },
    { tag: 'SOLUTION', n: 'Audit', h: 'An audit trigger',
      p: ['`CREATE TRIGGER products_price_audit AFTER UPDATE ON products FOR EACH ROW BEGIN IF NOT (OLD.price <=> NEW.price) THEN INSERT INTO price_audit (product_id, old_price, new_price, changed_by, changed_at) VALUES (NEW.id, OLD.price, NEW.price, CURRENT_USER(), UTC_TIMESTAMP(6)); END IF; END`. Every price change by any client is recorded in the same transaction as the change itself.', '`CURRENT_USER()` gives the MySQL account; to record the application’s end user, the app can set a session variable (`SET @app_user = ‘mei@shop’`) that the trigger reads.'],
      c: ['key', 'Audit triggers record OLD and NEW in the same transaction as the change.'],
      add: ['audit'], o: { audit: { s: 'good', sub: '499 → 49 · import_job · 02:13' }, row: { s: 'good' }, note: { t: 'INSERT INTO price_audit … VALUES (NEW.id, OLD.price, NEW.price, CURRENT_USER(), UTC_TIMESTAMP(6))' } }, f: [['after', 'audit', 'good', 'audit row']], d: ['+ Every price change recorded', '+ Works for all writers'], m: ['+all', '+1 insert', '?', '?'] },
    { tag: 'SOLUTION', n: 'Normalise', h: 'BEFORE triggers for normalisation',
      p: ['`BEFORE INSERT ON customers FOR EACH ROW SET NEW.email = LOWER(TRIM(NEW.email));` guarantees consistent emails from every writer, so the UNIQUE constraint works as intended. A BEFORE trigger can also enforce rules CHECK cannot express (cross-row checks), raising `SIGNAL SQLSTATE ‘45000’`.', 'Prefer CHECK constraints and generated columns when they can do the job: they are declarative and visible in the table definition.'],
      c: ['tip', 'Use CHECK/generated columns first; BEFORE triggers for what they cannot express.'],
      o: { before: { sub: 'NEW.email = LOWER(TRIM(NEW.email))' }, note: { t: 'BEFORE INSERT: ‘ Ada@Example.COM ’ → ‘ada@example.com’' } } },
    { tag: 'TRADE-OFF', n: 'Hidden costs', h: 'Trade-off: the costs of triggers',
      p: ['Triggers are **invisible** to developers reading application code: an innocent UPDATE also writes three other tables. They add latency to every write, run for each row of bulk statements (a 1-million-row UPDATE fires 1 million times), can cascade into other triggers, and make debugging and migrations harder.', 'MySQL specifics: at most one trigger per table, timing and event combination order is controlled with `FOLLOWS`/`PRECEDES`; triggers are **not fired by foreign-key cascades**; and they cannot use transactions statements (COMMIT) themselves.'],
      c: ['warn', 'MySQL triggers do not fire for ON DELETE CASCADE changes made by foreign keys.'],
      o: { after: { s: 'hot', sub: 'fires per row' }, note: { t: 'bulk UPDATE of 1M rows → 1M trigger executions · FK cascades do NOT fire triggers' } }, m: ['all', '!1M inserts', '!+latency', '!hidden'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: triggers',
      table: [['Feature', 'Detail'], ['Timing', 'BEFORE / AFTER'], ['Events', 'INSERT / UPDATE / DELETE'], ['Granularity', 'FOR EACH ROW'], ['Values', 'NEW (writable in BEFORE), OLD'], ['Good for', 'Audit trails, normalisation, derived counters'], ['Prefer instead', 'CHECK, generated columns, app logic'], ['Pitfalls', 'Hidden work, per-row cost, FK cascades do not fire them']],
      c: ['tip', 'Next: JSON in MySQL.'],
      o: { note: { t: 'Automatic, universal, invisible: use with care.' } }, m: ['all', '1 insert', 'small', 'documented'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE price_audit (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id  BIGINT UNSIGNED NOT NULL,
  old_price   DECIMAL(10,2),
  new_price   DECIMAL(10,2),
  changed_by  VARCHAR(100) NOT NULL,
  app_user    VARCHAR(100) NULL,
  changed_at  DATETIME(6) NOT NULL
) ENGINE=InnoDB;

DELIMITER //
CREATE TRIGGER products_price_audit
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
  IF NOT (OLD.price <=> NEW.price) THEN
    INSERT INTO price_audit (product_id, old_price, new_price, changed_by, app_user, changed_at)
    VALUES (NEW.id, OLD.price, NEW.price, CURRENT_USER(), @app_user, UTC_TIMESTAMP(6));
  END IF;
END //

CREATE TRIGGER customers_normalise_email
BEFORE INSERT ON customers
FOR EACH ROW
BEGIN
  SET NEW.email = LOWER(TRIM(NEW.email));
  IF NEW.email NOT LIKE '%_@_%._%' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid email';
  END IF;
END //
DELIMITER ;

SET @app_user = 'mei@shop';                 -- set by the application per request
UPDATE products SET price = 449.00 WHERE id = 1;
SELECT * FROM price_audit ORDER BY id DESC LIMIT 5;

SHOW TRIGGERS FROM shop;` },
  quiz: [
    ['In an UPDATE trigger, what are OLD.price and NEW.price?', ['Both the new value', 'The value before and after the update', 'Session variables'], 1, 'OLD is the previous row, NEW the new one.'],
    ['Which trigger can modify the row being written?', ['AFTER INSERT', 'BEFORE INSERT/UPDATE (via SET NEW.col)', 'Neither'], 1, 'AFTER triggers see the final row.'],
    ['Do MySQL triggers fire for rows deleted by ON DELETE CASCADE?', ['Yes', 'No', 'Only AFTER triggers'], 1, 'A known MySQL limitation.'],
  ],
},

'json-in-mysql': {
  min: 15,
  learn: ['Store JSON documents in a validated JSON column', 'Extract values with ->, ->> and JSON functions', 'Filter and index JSON with generated columns and multi-valued indexes', 'Turn JSON arrays into rows with JSON_TABLE', 'Update JSON documents partially', 'Decide when JSON fits and when columns are better'],
  met: ['Schema changes for attributes', 'Query speed', 'Validation', 'Joinability'],
  nodes: {
    prod: { k: 'db', x: 180, y: 120, l: 'products.specs (JSON)', i: 'doc', sub: '{"screen":{"size_in":27},"ports":["usb-c","hdmi"]}', w: 360 },
    ext: { x: 620, y: 80, l: 'specs->>’$.screen.size_in’', i: 'search', sub: 'extract', w: 260 },
    gen: { x: 620, y: 220, l: 'generated column + index', i: 'layers', sub: 'screen_in INT AS (…)', w: 260 },
    jt: { x: 620, y: 360, l: 'JSON_TABLE', i: 'grid', sub: 'array → rows', w: 200 },
    note: { k: 'text', x: 250, y: 380, w: 380, l: 'JSON', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Varied attributes', h: 'Products with different attributes',
      p: ['Monitors have screen size and ports, desks have dimensions and load capacity, lamps have bulb type and lumens. Adding a column for every attribute of every category creates a sparse, ever-changing table; an entity-attribute-value table loses types. For genuinely variable, mostly-read attributes, MySQL’s **JSON** type is a pragmatic middle ground.', 'Core, queried, constrained data (price, SKU, category) stays in normal columns.'],
      c: ['key', 'JSON for variable attributes read with the row; normal columns for core, constrained, joined data.'],
      show: ['prod', 'note'], o: { note: { t: 'monitor: {screen:{size_in:27}, ports:[…]} · desk: {width_cm:160, load_kg:80}' } }, m: ['!many', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'JSON type', h: 'The JSON column type',
      p: ['`specs JSON` validates documents on write (invalid JSON is rejected) and stores them in an optimized binary format, so reading a nested key does not reparse text. Build values with `JSON_OBJECT(‘size_in’, 27)` and `JSON_ARRAY(...)` or insert JSON strings directly.', 'MySQL 8 can also validate structure against a JSON Schema in a CHECK constraint: `CHECK (JSON_SCHEMA_VALID(‘{"type":"object","required":["screen"]}’, specs))`.'],
      c: ['tip', 'JSON_SCHEMA_VALID in a CHECK constraint adds structural validation.'],
      o: { prod: { s: 'good' }, note: { t: 'INSERT … VALUES (JSON_OBJECT(‘screen’, JSON_OBJECT(‘size_in’, 27), ‘ports’, JSON_ARRAY(‘usb-c’, ‘hdmi’)))' } }, m: ['+0', '?', '+yes', '?'] },
    { tag: 'SOLUTION', n: 'Extract', h: 'Extracting values: -> and ->>',
      p: ['`specs->’$.screen.size_in’` returns a JSON value; `specs->>’$.screen.size_in’` returns it **unquoted** as text (short for `JSON_UNQUOTE(JSON_EXTRACT(...))`). Paths use `$` for the document root, `.key` for members and `[0]` for array elements. `JSON_CONTAINS(specs->’$.ports’, ‘"hdmi"’)` and `‘hdmi’ MEMBER OF (specs->’$.ports’)` test arrays.', 'Remember `->>` returns text: cast it for numeric comparison (`CAST(specs->>’$.screen.size_in’ AS UNSIGNED) >= 27`).'],
      c: ['warn', '->> returns a string. CAST before comparing numbers.'],
      add: ['ext'], o: { ext: { s: 'good' }, note: { t: 'WHERE CAST(specs->>’$.screen.size_in’ AS UNSIGNED) >= 27 AND ‘hdmi’ MEMBER OF (specs->’$.ports’)' } }, f: [['prod', 'ext', 'good', 'path']], m: ['0', '!full scan', 'yes', '?'] },
    { tag: 'SOLUTION', n: 'Index', h: 'Indexing JSON: generated columns',
      p: ['Filtering by a JSON path scans every row. Add a **generated column** extracting the value and index it: `ALTER TABLE products ADD COLUMN screen_in INT AS (CAST(specs->>’$.screen.size_in’ AS UNSIGNED)) VIRTUAL, ADD INDEX ix_screen (screen_in);`. Queries filtering `screen_in >= 27` (or the identical expression) use the index.', 'For arrays, MySQL 8.0.17+ supports **multi-valued indexes**: `INDEX ix_ports ((CAST(specs->’$.ports’ AS CHAR(20) ARRAY)))`, used by MEMBER OF, JSON_CONTAINS and JSON_OVERLAPS.'],
      c: ['key', 'Index JSON through generated columns or multi-valued indexes.'],
      add: ['gen'], o: { gen: { s: 'good' }, note: { t: 'screen_in INT AS (CAST(specs->>’$.screen.size_in’ AS UNSIGNED)) VIRTUAL + INDEX' } }, f: [['prod', 'gen', 'good', 'generated'], ['gen', 'ext', 'good', 'indexed lookup']], m: ['0', '+indexed', 'yes', '?'] },
    { tag: 'SOLUTION', n: 'JSON_TABLE', h: 'JSON_TABLE: from documents to rows',
      p: ['`JSON_TABLE` turns JSON into a relational row set you can join and aggregate: `SELECT p.sku, j.port FROM products p, JSON_TABLE(p.specs, ‘$.ports[*]’ COLUMNS (port VARCHAR(20) PATH ‘$’)) AS j;` gives one row per port. It is also the standard way to ingest JSON API payloads into proper tables.', '`JSON_ARRAYAGG` and `JSON_OBJECTAGG` go the other way: build JSON from rows, handy for API responses.'],
      c: ['tip', 'JSON_TABLE in; JSON_ARRAYAGG / JSON_OBJECTAGG out.'],
      add: ['jt'], o: { jt: { s: 'good' }, note: { t: 'JSON_TABLE(p.specs, ‘$.ports[*]’ COLUMNS (port VARCHAR(20) PATH ‘$’)) → usb-c, hdmi' } }, f: [['prod', 'jt', 'good', 'rows']], m: ['0', 'indexed', 'yes', '+joinable'] },
    { tag: 'TRADE-OFF', n: 'When JSON', h: 'Trade-off: JSON vs columns',
      p: ['Partial updates are possible (`JSON_SET`, `JSON_REMOVE`, `JSON_ARRAY_APPEND`; MySQL can update in place and log only the change with `binlog_row_value_options=PARTIAL_JSON`). But JSON cannot have foreign keys into its contents, per-field constraints are clumsier, and every new query pattern needs a new generated column to be fast.', 'Rule: if you filter, join, aggregate or constrain on an attribute regularly, promote it to a real column. JSON is for the long tail.'],
      c: ['key', 'Promote frequently queried JSON fields to real columns.'],
      o: { note: { t: 'UPDATE products SET specs = JSON_SET(specs, ‘$.screen.hz’, 144) WHERE id = 4;' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: JSON in MySQL',
      table: [['Feature', 'Syntax'], ['Type', 'JSON (validated, binary)'], ['Extract', '-> (JSON), ->> (text), JSON_EXTRACT'], ['Arrays', 'MEMBER OF, JSON_CONTAINS, JSON_OVERLAPS'], ['Index', 'Generated column + index; multi-valued index'], ['To rows', 'JSON_TABLE'], ['From rows', 'JSON_ARRAYAGG, JSON_OBJECTAGG'], ['Update', 'JSON_SET, JSON_REMOVE'], ['Validate', 'JSON_SCHEMA_VALID in CHECK']],
      c: ['tip', 'Next: users, roles and privileges.'],
      o: { note: { t: 'Flexible where needed, relational where it matters.' } }, m: ['0', 'indexed', 'yes', 'joinable'] },
  ],
  code: { title: 'SQL', src: `ALTER TABLE products ADD COLUMN specs JSON NULL,
  ADD CONSTRAINT ck_specs_obj CHECK (specs IS NULL OR JSON_TYPE(specs) = 'OBJECT');

UPDATE products SET specs = JSON_OBJECT('screen', JSON_OBJECT('size_in', 27, 'hz', 75),
                                        'ports', JSON_ARRAY('usb-c', 'hdmi'))
WHERE sku = 'MON-0004';

-- Extract
SELECT sku, specs->'$.screen' AS screen_json, specs->>'$.screen.size_in' AS size_text
FROM products WHERE specs IS NOT NULL;

-- Filter (cast text to number) and array membership
SELECT sku FROM products
WHERE CAST(specs->>'$.screen.size_in' AS UNSIGNED) >= 27
  AND 'hdmi' MEMBER OF (specs->'$.ports');

-- Index a JSON path via a generated column; multi-valued index for the array
ALTER TABLE products
  ADD COLUMN screen_in INT UNSIGNED AS (CAST(specs->>'$.screen.size_in' AS UNSIGNED)) VIRTUAL,
  ADD INDEX ix_products_screen (screen_in),
  ADD INDEX ix_products_ports ((CAST(specs->'$.ports' AS CHAR(20) ARRAY)));

EXPLAIN SELECT sku FROM products WHERE screen_in >= 27;                 -- uses ix_products_screen
EXPLAIN SELECT sku FROM products WHERE 'hdmi' MEMBER OF (specs->'$.ports');  -- uses ix_products_ports

-- JSON → rows
SELECT p.sku, j.port
FROM products p,
     JSON_TABLE(p.specs, '$.ports[*]' COLUMNS (port VARCHAR(20) PATH '$')) AS j;

-- rows → JSON
SELECT category, JSON_ARRAYAGG(JSON_OBJECT('sku', sku, 'price', price)) AS items
FROM products GROUP BY category;

-- Partial update
UPDATE products SET specs = JSON_SET(specs, '$.screen.hz', 144) WHERE sku = 'MON-0004';` },
  quiz: [
    ['Difference between specs->’$.a’ and specs->>’$.a’?', ['None', '-> returns JSON, ->> returns unquoted text', '->> is faster only'], 1, 'Cast ->> results before numeric comparison.'],
    ['How do you make WHERE on a JSON path use an index?', ['You cannot', 'Generated column on the path + index (or a multi-valued index for arrays)', 'FULLTEXT'], 1, 'MySQL indexes JSON through generated columns.'],
    ['When should a JSON attribute become a real column?', ['Never', 'When you regularly filter, join, aggregate or constrain on it', 'When it is a string'], 1, 'JSON is for the long tail.'],
  ],
},

'users-privileges': {
  min: 15,
  learn: ['Create MySQL accounts as user@host', 'Grant and revoke privileges at global, database, table and column level', 'Use roles to manage permissions (MySQL 8)', 'Apply least privilege for apps, migrations, analysts and replication', 'Secure accounts: authentication plugins, TLS, password policies', 'Audit who has what'],
  met: ['Accounts with root-like rights', 'Blast radius of a leak', 'Shared passwords', 'Auditable'],
  nodes: {
    app: { k: 'user', x: 110, y: 90, n: 1, l: 'app service', sub: 'app_rw@10.0.%' },
    mig: { k: 'user', x: 110, y: 230, n: 1, l: 'migrations', sub: 'migrator@ci' },
    ana: { k: 'user', x: 110, y: 370, n: 2, l: 'analysts', sub: 'analyst_role' },
    roles: { k: 'chips', x: 520, y: 230, w: 360, l: 'ROLES', c: ['app_rw: SELECT/INSERT/UPDATE/DELETE', 'migrator: DDL on shop', 'analyst: SELECT on views'] },
    db: { k: 'db', x: 900, y: 230, l: 'shop', i: 'db', sub: 'tables, views, procs', w: 160 },
    note: { k: 'text', x: 520, y: 450, w: 720, l: 'DCL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Root everywhere', h: 'Every client uses root',
      p: ['The web app, the migration job, the BI tool and three developers all connect as `root` with the same password, stored in several config files. When the BI tool’s server is compromised, the attacker can drop every table, read every customer record and create backdoor accounts. Nobody can tell which client ran a destructive statement.', 'MySQL’s **Data Control Language** (CREATE USER, GRANT, REVOKE, roles) exists to give each client only what it needs.'],
      c: ['key', 'Least privilege: each client gets its own account with the minimum rights it needs.'],
      show: ['app', 'mig', 'ana', 'db', 'note'], o: { db: { s: 'bad', sub: 'everyone is root' }, note: { t: 'root@% used by app, CI, BI, 3 developers · one leak = total compromise' } }, f: [['app', 'db', 'bad', 'root'], ['mig', 'db', 'bad', 'root'], ['ana', 'db', 'bad', 'root']], m: ['!6', '!everything', '!yes', '!no'] },
    { tag: 'CONCEPT', n: 'user@host', h: 'Accounts are user@host',
      p: ['A MySQL account is a **user name plus a host pattern**: `‘app’@‘10.0.%’` (from the app subnet), `‘analyst’@‘%’` (anywhere), `‘root’@‘localhost’`. The same name from different hosts can be different accounts with different passwords and privileges. `CREATE USER ‘app’@‘10.0.%’ IDENTIFIED BY ‘...’;`.', 'MySQL 8 uses the `caching_sha2_password` authentication plugin by default; require TLS for remote accounts with `REQUIRE SSL`, and set password policies (`PASSWORD EXPIRE`, `FAILED_LOGIN_ATTEMPTS 5 PASSWORD_LOCK_TIME 1`).'],
      c: ['tip', 'Restrict host patterns: app accounts only from app subnets, never ‘%’ unless needed.'],
      o: { app: { sub: 'app@10.0.% REQUIRE SSL' }, note: { t: 'CREATE USER ‘app’@‘10.0.%’ IDENTIFIED BY ‘…’ REQUIRE SSL FAILED_LOGIN_ATTEMPTS 5 PASSWORD_LOCK_TIME 1;' } } },
    { tag: 'CONCEPT', n: 'GRANT levels', h: 'Privilege levels: global, database, table, column',
      p: ['`GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO app` (database level), `GRANT SELECT ON shop.order_report TO analyst` (one view), `GRANT SELECT (id, name, city) ON shop.customers TO support` (columns), `GRANT EXECUTE ON PROCEDURE shop.place_order TO storefront` (routine). `ON *.*` is global: avoid it except for administrators and special tools.', 'Dangerous privileges to keep away from applications: `SUPER`/dynamic admin privileges, `FILE` (read/write server files), `PROCESS`, `GRANT OPTION`, `DROP` on production schemas, and `ALL PRIVILEGES`.'],
      c: ['warn', 'Never grant ALL, FILE, SUPER or GRANT OPTION to application accounts.'],
      o: { note: { t: 'GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO ‘app’@‘10.0.%’;' } } },
    { tag: 'SOLUTION', n: 'Roles', h: 'Roles: manage privileges as bundles',
      p: ['MySQL 8 roles group privileges: `CREATE ROLE app_rw, migrator, analyst_role; GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO app_rw; GRANT ALTER, CREATE, DROP, INDEX, REFERENCES, SELECT, INSERT, UPDATE, DELETE ON shop.* TO migrator; GRANT SELECT ON shop.order_report TO analyst_role;` then assign roles to users and set them as default: `GRANT analyst_role TO ‘lin’@‘%’; SET DEFAULT ROLE ALL TO ‘lin’@‘%’;`.', 'Adding a new analyst is one GRANT; changing what analysts can see is one change to the role.'],
      c: ['key', 'Grant privileges to roles, roles to users; remember SET DEFAULT ROLE.'],
      add: ['roles'], o: { roles: { hl: [0, 1, 2] }, db: { s: 'good', sub: 'scoped access' }, app: { sub: 'app_rw' }, mig: { sub: 'migrator' }, ana: { sub: 'analyst_role' }, note: { t: 'app → app_rw · CI → migrator · analysts → analyst_role (views only)' } }, f: [['app', 'roles', 'good', ''], ['mig', 'roles', 'good', ''], ['ana', 'roles', 'good', ''], ['roles', 'db', 'good', 'scoped']], d: ['+ Each client limited to its job', '+ Leak of BI credentials exposes views only'], m: ['+1 admin', '+scoped', '+no', 'no'] },
    { tag: 'SOLUTION', n: 'Separation', h: 'Separate runtime and migration accounts',
      p: ['The application account needs DML only; schema changes run with a separate **migrator** account used by CI/CD (Alembic, Liquibase, Flyway) during deploys. If the app is compromised (SQL injection, leaked config), the attacker cannot DROP or ALTER tables. Replication and backup tools get their own accounts with exactly `REPLICATION SLAVE, REPLICATION CLIENT` or backup privileges.', 'Humans should use personal accounts (ideally via SSO/LDAP authentication plugins in enterprise setups), not shared ones, so actions are attributable.'],
      c: ['tip', 'App accounts: DML only. DDL only from the migration pipeline.'],
      o: { note: { t: 'app_rw: no ALTER/DROP · migrator: DDL, used only by CI · repl: REPLICATION SLAVE only' } } },
    { tag: 'SOLUTION', n: 'Audit', h: 'Review and revoke',
      p: ['`SHOW GRANTS FOR ‘app’@‘10.0.%’;` lists what an account can do (add `USING role` to include role privileges). `SELECT user, host FROM mysql.user;` lists accounts; remove unused ones with `DROP USER`. `REVOKE DELETE ON shop.* FROM app_rw;` removes privileges.', 'Review grants regularly (quarterly), alert on new accounts with global privileges, and enable an audit log plugin (Enterprise Audit, Percona or MariaDB audit plugins) where compliance requires statement-level auditing.'],
      c: ['key', 'SHOW GRANTS and periodic reviews keep privileges from creeping.'],
      o: { note: { t: 'SHOW GRANTS FOR ‘lin’@‘%’ USING analyst_role; · REVOKE … ; DROP USER ‘old_bi’@‘%’;' } }, m: ['1 admin', 'scoped', 'no', '+yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: users and privileges',
      table: [['Concept', 'MySQL'], ['Account', 'user@host, CREATE USER … IDENTIFIED BY'], ['Security', 'caching_sha2_password, REQUIRE SSL, lockout policies'], ['Grant levels', '*.*, db.*, db.table, columns, routines'], ['Roles', 'CREATE ROLE, GRANT role TO user, SET DEFAULT ROLE'], ['App', 'DML only'], ['Migrations', 'Separate DDL account'], ['Review', 'SHOW GRANTS, REVOKE, DROP USER']],
      c: ['tip', 'Next module: SQL vs NoSQL.'],
      o: { note: { t: 'Each client, its own account, the least privilege.' } }, m: ['1 admin', 'scoped', 'no', 'yes'] },
  ],
  code: { title: 'SQL', src: `-- Roles
CREATE ROLE app_rw, migrator, analyst_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO app_rw;
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES,
      CREATE VIEW, SHOW VIEW, TRIGGER, CREATE ROUTINE, ALTER ROUTINE ON shop.* TO migrator;
GRANT SELECT ON shop.order_report TO analyst_role;

-- Accounts (host-restricted, TLS, lockout)
CREATE USER 'app'@'10.0.%' IDENTIFIED BY 'use-a-secret-manager'
  REQUIRE SSL FAILED_LOGIN_ATTEMPTS 5 PASSWORD_LOCK_TIME 1;
GRANT app_rw TO 'app'@'10.0.%';
SET DEFAULT ROLE ALL TO 'app'@'10.0.%';

CREATE USER 'migrator'@'10.1.%' IDENTIFIED BY 'from-ci-secrets' REQUIRE SSL;
GRANT migrator TO 'migrator'@'10.1.%';
SET DEFAULT ROLE ALL TO 'migrator'@'10.1.%';

CREATE USER 'lin'@'%' IDENTIFIED BY 'temporary' PASSWORD EXPIRE;
GRANT analyst_role TO 'lin'@'%';
SET DEFAULT ROLE ALL TO 'lin'@'%';

-- Column-level and routine-level grants
GRANT SELECT (id, name, city) ON shop.customers TO 'support'@'%';
GRANT EXECUTE ON PROCEDURE shop.place_order TO app_rw;

-- Review
SHOW GRANTS FOR 'app'@'10.0.%' USING app_rw;
SELECT user, host, account_locked, password_last_changed FROM mysql.user ORDER BY user;

-- Tighten
REVOKE DELETE ON shop.* FROM app_rw;      -- if the app should only soft-delete
DROP USER IF EXISTS 'old_bi'@'%';` },
  quiz: [
    ['What identifies a MySQL account?', ['User name only', 'User name plus host pattern (user@host)', 'Email'], 1, 'Same name, different hosts = different accounts.'],
    ['Which privileges should an application account usually have?', ['ALL PRIVILEGES', 'SELECT, INSERT, UPDATE, DELETE on its schema', 'SUPER and FILE'], 1, 'DDL belongs to a separate migration account.'],
    ['After granting a role to a user in MySQL 8, what else is often needed?', ['Nothing', 'SET DEFAULT ROLE so it is active at login', 'Restart MySQL'], 1, 'Otherwise the role must be activated per session.'],
  ],
},
};
