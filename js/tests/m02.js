export default {
'create-tables-types': [
  ['m', "Which MySQL type should store money such as 19.99?", ["FLOAT", "DOUBLE", "DECIMAL(10,2)", "VARCHAR(10)"], 2, "DECIMAL is exact; FLOAT/DOUBLE are binary approximations (0.1 + 0.2 ≠ 0.3)."],
  ['m', "What does `DECIMAL(10,2)` mean?", ["10 digits before and 2 after the point", "10 digits in total, 2 of them after the point (max 99999999.99)", "10 bytes, 2 decimals", "Up to 10.2"], 1, "Precision 10, scale 2."],
  ['m', "Difference between `CHAR(10)` and `VARCHAR(10)`?", ["None", "CHAR is fixed length (padded); VARCHAR stores only the actual length plus a length prefix", "VARCHAR is faster for everything", "CHAR stores Unicode only"], 1, "CHAR suits fixed codes like country codes."],
  ['m', "In `VARCHAR(50)` with utf8mb4, the 50 counts…", ["Bytes", "Characters (up to 4 bytes each)", "Words", "Kilobytes"], 1, "Index key length limits are in bytes, so 4× matters."],
  ['m', "Why use `utf8mb4` instead of MySQL’s old `utf8` (utf8mb3)?", ["It is smaller", "utf8mb3 stores at most 3 bytes per char and cannot store emoji and some CJK characters", "It is faster", "No reason"], 1, "utf8mb4 is the MySQL 8 default."],
  ['m', "Key difference between `DATETIME` and `TIMESTAMP` in MySQL?", ["None", "TIMESTAMP is stored in UTC and converted using the session time zone; DATETIME stores the literal value without time zone conversion", "DATETIME has no time part", "TIMESTAMP is a string"], 1, "TIMESTAMP also has a 2038 limit."],
  ['m', "What is the range limit of MySQL TIMESTAMP?", ["Year 9999", "1970 to 2038-01-19 (UTC)", "No limit", "1900 to 2100"], 1, "It is a 32-bit Unix time; DATETIME goes to 9999."],
  ['m', "Which integer type would you choose for a primary key of a table that may exceed 2 billion rows?", ["INT", "BIGINT", "SMALLINT", "TINYINT"], 1, "INT signed max ≈ 2.1 billion (4.29 billion unsigned)."],
  ['m', "What does `INT(11)` display width mean in MySQL 8?", ["Max 11 digits stored", "Nothing for storage; display width is deprecated", "11 bytes", "11 decimals"], 1, "INT is always 4 bytes."],
  ['m', "How does MySQL represent BOOLEAN?", ["A real boolean type", "TINYINT(1): TRUE is 1, FALSE is 0", "BIT(8)", "CHAR(1)"], 1, "BOOL/BOOLEAN are aliases."],
  ['m', "Which type for a long article body?", ["VARCHAR(255)", "TEXT / MEDIUMTEXT", "CHAR(65535)", "BLOB"], 1, "TEXT for character data; BLOB for binary."],
  ['m', "What is the default storage engine for CREATE TABLE in MySQL 8?", ["MyISAM", "InnoDB", "MEMORY", "CSV"], 1, "ENGINE=InnoDB is implied."],
  ['m', "Why choose the smallest type that safely fits the data?", ["Style", "Smaller rows and indexes mean more rows per page, better cache use and faster scans", "It is required", "Bigger types lose precision"], 1, "But do not under-size ids."],
  ['m', "What does `ENUM('pending','paid','shipped')` store internally?", ["The string", "A small integer index into the list", "A JSON array", "A bitmask"], 1, "Changing the list needs ALTER TABLE; many teams prefer a lookup table or CHECK."],
  ['m', "What happens in MySQL strict mode when you insert a 300-character string into VARCHAR(100)?", ["It is truncated silently", "Error: data too long", "Stored as NULL", "The column grows"], 1, "Non-strict mode truncates with a warning; strict mode is the MySQL 8 default."],
  ['m', "`CREATE TABLE IF NOT EXISTS t (...)` when t exists…", ["Errors", "Does nothing (a note/warning), even if the definition differs", "Replaces t", "Adds missing columns"], 1, "It does not compare definitions."],
  ['m', "Which type best stores an IPv4 or IPv6 address compactly?", ["VARCHAR(255)", "VARBINARY(16) with INET6_ATON()", "INT only", "TEXT"], 1, "INT UNSIGNED fits IPv4 only."],
  ['m', "What does `CREATE TABLE t2 LIKE t1` copy?", ["Data", "Structure including indexes, but no data", "Only column names", "Data and triggers"], 1, "CREATE TABLE … AS SELECT copies data but not indexes."],
  ['m', "Which is the safest type for a UUID primary key in InnoDB?", ["VARCHAR(36)", "BINARY(16), ideally time-ordered (UUIDv7 or UUID_TO_BIN(…, 1))", "TEXT", "DOUBLE"], 1, "Random 36-char strings bloat every secondary index and fragment the clustered index."],
  ['m', "A column defined `price DECIMAL(10,2) NOT NULL DEFAULT 0.00` receives no value in INSERT. What is stored?", ["NULL", "0.00", "Error", "Empty string"], 1, "DEFAULT applies when the column is omitted."],
  ['o', `CREATE TABLE items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO items (name) VALUES ('a'), ('b'), ('c');
SELECT MAX(id) FROM items;`, ["0", "2", "3", "NULL"], 2, "AUTO_INCREMENT assigns 1, 2, 3."],
  ['o', `CREATE TABLE p (id INT PRIMARY KEY, qty INT NOT NULL DEFAULT 1);
INSERT INTO p (id) VALUES (1);
SELECT qty FROM p;`, ["NULL", "0", "1", "Error"], 2, "The DEFAULT is used when the column is omitted."],
  ['o', `CREATE TABLE p (id INT PRIMARY KEY, note VARCHAR(20));
INSERT INTO p (id) VALUES (1);
SELECT note IS NULL FROM p;`, ["0", "1", "NULL", "Error"], 1, "A nullable column without DEFAULT gets NULL."],
  ['o', `CREATE TABLE money (amount DECIMAL(10,2));
INSERT INTO money VALUES (10.25), (20.50);
SELECT SUM(amount) FROM money;`, ["30.75", "30.8", "31", "30.7"], 0, "Exact decimal arithmetic."],
  ['o', `SELECT LENGTH('hello'), CHAR_LENGTH('hello');`, ["5, 5", "10, 5", "5, 10", "6, 5"], 0, "For ASCII bytes = characters. With multi-byte UTF-8, LENGTH counts bytes in MySQL."],
  ['o', `CREATE TABLE t (a INT, b VARCHAR(10), c DATE);
INSERT INTO t VALUES (1, 'x', '2025-01-31');
SELECT COUNT(*) FROM t WHERE c = '2025-01-31';`, ["0", "1", "NULL", "Error"], 1, "Dates are written as 'YYYY-MM-DD' literals."],
  ['o', `CREATE TABLE copy_of_products AS SELECT * FROM products WHERE category = 'furniture';
SELECT COUNT(*) FROM copy_of_products;`, ["0", "2", "3", "7"], 1, "CREATE TABLE … AS SELECT copies the matching rows (but not indexes or keys)."],
  ['o', `CREATE TABLE empty_copy AS SELECT * FROM products WHERE 1 = 0;
SELECT COUNT(*) FROM empty_copy;`, ["0", "7", "NULL", "Error"], 0, "A false condition copies only the structure."],
  ['o', `CREATE TABLE flags (id INT PRIMARY KEY, active BOOLEAN);
INSERT INTO flags VALUES (1, TRUE), (2, FALSE), (3, TRUE);
SELECT SUM(active) FROM flags;`, ["2", "3", "1", "TRUE"], 0, "BOOLEAN is stored as 1/0, so SUM counts the TRUEs."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, created_at DATETIME);
INSERT INTO t VALUES (1, '2025-03-01 10:00:00');
SELECT DATE_FORMAT(created_at, '%Y/%m') FROM t;`, ["2025/03", "2025-03", "03/2025", "2025/3"], 0, "%Y year, %m two-digit month."],
  ['o', `CREATE TABLE t (a INT, b INT);
ALTER TABLE t ADD COLUMN c INT DEFAULT 7;
INSERT INTO t (a, b) VALUES (1, 2);
SELECT a + b + c FROM t;`, ["3", "10", "NULL", "7"], 1, "The new column uses its default: 1 + 2 + 7."],
  ['o', `CREATE TABLE t (n DECIMAL(5,2));
INSERT INTO t VALUES (1.10), (2.20);
SELECT SUM(n) * 10 FROM t;`, ["33", "33.3", "33.0000000001", "32.99"], 0, "3.30 × 10 = 33; exact decimal avoids float noise."],
  ['t', "Why should money never be stored in FLOAT or DOUBLE? What should you use and why?", "FLOAT and DOUBLE are binary floating point: many decimal fractions (0.1, 0.2) have no exact binary representation, so sums drift (0.1 + 0.2 = 0.30000000000000004) and comparisons for equality fail. Errors accumulate over millions of rows and break reconciliation.\nUse DECIMAL(p, s), which stores exact base-10 digits, e.g. DECIMAL(12,2) for currency, or store integer minor units (cents) in BIGINT. Round explicitly when computing tax or discounts."],
  ['t', "Compare DATETIME and TIMESTAMP in MySQL and give a rule of thumb for which to use.", "TIMESTAMP stores a UTC instant (4 bytes + fractional seconds) and converts to and from the session time_zone on read and write; range 1970 to 2038. DATETIME stores the wall-clock value you give it, without conversion; range 1000 to 9999.\nRule of thumb: store event instants in UTC. Either use TIMESTAMP with sessions consistently set, or use DATETIME and make the application always write UTC (safer beyond 2038 and immune to session time zone mistakes). Use DATE for calendar dates like birthdays."],
  ['t', "What is utf8mb4, why does it matter, and how does it affect index sizes?", "utf8mb4 is real UTF-8 in MySQL, using up to 4 bytes per character, so it can store all Unicode including emoji. The legacy utf8 (utf8mb3) stops at 3 bytes and rejects or mangles such characters.\nBecause VARCHAR(n) counts characters, the maximum byte length is 4n; InnoDB’s index key prefix limit (3072 bytes with DYNAMIC rows) therefore allows VARCHAR(768) fully indexed. Choose sensible lengths and collations (utf8mb4_0900_ai_ci default, _bin for case-sensitive codes)."],
  ['t', "How do you choose a primary key type for an InnoDB table, and why does the choice matter more than in some other engines?", "In InnoDB the primary key is the clustered index: rows are stored in PK order and every secondary index stores the PK as its row pointer. So the PK should be short, immutable and ideally increasing.\nINT/BIGINT AUTO_INCREMENT is compact and appends at the end of the B+tree (no page splits). Random UUID strings (36 bytes) bloat every secondary index and cause random inserts and fragmentation; if you need UUIDs, store BINARY(16) with a time-ordered variant (UUIDv7 or UUID_TO_BIN(uuid, 1))."],
  ['t', "What does strict SQL mode do and why should it stay on?", "With STRICT_TRANS_TABLES (default in MySQL 8), invalid data is rejected with an error: strings too long, out-of-range numbers, invalid dates such as '2025-02-30', missing values for NOT NULL columns without defaults.\nWithout it, MySQL silently truncates, clamps or converts values and only issues warnings that applications ignore, so bad data lands in the table. Strict mode makes the database a reliable guard of data quality."],
  ['t', "When would you use ENUM, a CHECK constraint, or a lookup table for a status column?", "ENUM is compact and self-documenting but changing the allowed list needs ALTER TABLE, sorting follows the declaration order, and it is MySQL-specific.\nA CHECK (status IN (…)) on a VARCHAR is portable and simple but also needs DDL to change. A lookup table (statuses(id, name)) with a foreign key lets you add values with an INSERT, attach metadata (label, sort order, is_final) and keeps referential integrity; it costs a join. Use a lookup table when values change or carry attributes."],
  ['t', "Explain VARCHAR vs TEXT in MySQL InnoDB.", "Both store variable-length strings. VARCHAR(n) has a declared maximum, can have a default value, can be fully indexed (within the key length limit) and is usually stored inline in the row.\nTEXT types have fixed maximums (64 KB, 16 MB, 4 GB), cannot be indexed without a prefix length, had no DEFAULT before 8.0.13, and long values may be stored off-page, and temporary tables using them may spill to disk. Use VARCHAR for bounded fields like names and emails, TEXT for documents."],
  ['t', "What are the consequences of choosing a type that is too small or too large?", "Too small: inserts fail in strict mode (or truncate in non-strict), and fixing it later requires an ALTER that may rebuild a large table; INT ids overflowing at 2.1 billion is a classic outage.\nToo large: wider rows and indexes mean fewer rows per 16 KB page, more I/O and memory, larger backups and slower sorts, and VARCHAR(255) everywhere hides real constraints. Size for realistic growth with a margin."],
  ['t', "Describe what happens when you run `ALTER TABLE orders ADD COLUMN note VARCHAR(100)` on a large MySQL 8 table.", "MySQL 8 supports ALGORITHM=INSTANT for adding a column (at the end in 8.0.12+, anywhere in 8.0.29+): only metadata changes, so it is immediate and does not rebuild the table.\nOther changes, such as changing a column type or adding a primary key, need ALGORITHM=INPLACE or COPY, which rebuild the table, use disk and I/O and can block writes or lag replicas. For big tables use online tools (gh-ost, pt-online-schema-change) and specify ALGORITHM/LOCK so MySQL errors instead of silently choosing a blocking method."],
  ['t', "What does CREATE TABLE … AS SELECT copy and not copy, compared with CREATE TABLE … LIKE?", "CREATE TABLE new AS SELECT … creates columns from the SELECT result types and copies the rows, but no primary key, indexes (other than none), foreign keys, AUTO_INCREMENT attributes or triggers.\nCREATE TABLE new LIKE old copies the full definition including indexes and AUTO_INCREMENT, but no rows (you can then INSERT INTO new SELECT * FROM old). Neither copies foreign keys from LIKE in MySQL, nor triggers or grants."],
  ['c', "Design a small table", "Create `reviews` with `id` (auto-increment primary key), `product_id INT NOT NULL`, `stars TINYINT NOT NULL`, `body TEXT`. Insert two reviews for product 1 with 5 and 3 stars, then return the **average stars** for product 1 as `avg_stars`.", `CREATE TABLE reviews (id INT AUTO_INCREMENT PRIMARY KEY);
SELECT 0 AS avg_stars;`, '', `CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  stars TINYINT NOT NULL,
  body TEXT
);
INSERT INTO reviews (product_id, stars, body) VALUES (1, 5, 'Great'), (1, 3, 'OK');
SELECT AVG(stars) AS avg_stars FROM reviews WHERE product_id = 1;`],
  ['c', "Defaults at work", "Create `tickets(id INT PRIMARY KEY, status VARCHAR(10) NOT NULL DEFAULT 'open')`, insert ids **1 and 2 without a status**, then return `id, status` ordered by id.", `CREATE TABLE tickets (id INT PRIMARY KEY, status VARCHAR(10));
INSERT INTO tickets (id) VALUES (1), (2);
SELECT id, status FROM tickets ORDER BY id;`, '', `CREATE TABLE tickets (id INT PRIMARY KEY, status VARCHAR(10) NOT NULL DEFAULT 'open');
INSERT INTO tickets (id) VALUES (1), (2);
SELECT id, status FROM tickets ORDER BY id;`, true],
  ['c', "Copy a subset", "Create a table `cheap_products` containing the **id, name and price** of products under **50**, then select everything from it.", `SELECT id, name, price FROM products;`, '', `CREATE TABLE cheap_products AS
SELECT id, name, price FROM products WHERE price < 50;
SELECT * FROM cheap_products;`],
],

'constraints-keys': [
  ['m', "How many PRIMARY KEYs can a table have?", ["Any number", "One (which may span several columns)", "Two", "One per index"], 1, "A composite PK like (order_id, product_id) is still one key."],
  ['m', "How many UNIQUE constraints can a table have?", ["One", "Many", "Two", "None if it has a PK"], 1, "Each enforces uniqueness on its own column set."],
  ['m', "Can a UNIQUE column in MySQL contain several NULLs?", ["No", "Yes: NULLs are not considered equal to each other", "Only one NULL", "Only in MyISAM"], 1, "SQL Server allows only one NULL in a unique index by default."],
  ['m', "Since which MySQL version are CHECK constraints actually enforced?", ["5.5", "5.7", "8.0.16", "They never are"], 2, "Earlier versions parsed and ignored them."],
  ['m', "`ON DELETE CASCADE` on orders.customer_id means…", ["Deleting an order deletes the customer", "Deleting a customer deletes their orders", "Deleting is forbidden", "customer_id becomes NULL"], 1, "Children follow the parent."],
  ['m', "`ON DELETE SET NULL` requires the child column to be…", ["Indexed", "Nullable", "Unique", "Primary key"], 1, "Otherwise the definition fails."],
  ['m', "What is the default foreign key action in MySQL if you specify none?", ["CASCADE", "SET NULL", "RESTRICT / NO ACTION (reject the parent change)", "SET DEFAULT"], 2, "In InnoDB NO ACTION behaves like RESTRICT."],
  ['m', "Why does InnoDB require an index on a foreign key column?", ["For sorting", "So checks and cascades can find child rows quickly instead of scanning", "It does not", "To make it unique"], 1, "InnoDB creates one automatically if missing."],
  ['m', "What does AUTO_INCREMENT do on a gap after a rolled-back insert?", ["Reuses the value", "Leaves a gap: values are not reused", "Errors", "Resets to 1"], 1, "Never rely on ids being gap-free."],
  ['m', "Which constraint prevents an order line with qty = 0?", ["UNIQUE", "CHECK (qty > 0)", "NOT NULL", "FOREIGN KEY"], 1, "Domain rules belong in CHECK constraints."],
  ['m', "A composite PRIMARY KEY (order_id, product_id) guarantees…", ["Each order_id is unique", "Each (order_id, product_id) pair is unique", "Each product_id is unique", "Nothing"], 1, "The same product cannot appear twice in one order."],
  ['m', "A self-referencing foreign key is used for…", ["Many-to-many", "Hierarchies such as employees.manager_id → employees.id", "Lookups", "Logging"], 1, "The top of the tree has NULL."],
  ['m', "What does `NOT NULL` add on top of a column type?", ["Uniqueness", "The value must always be present", "An index", "A default"], 1, "Make columns NOT NULL unless missing is meaningful."],
  ['m', "Which is true of the primary key in InnoDB?", ["It is optional and has no effect on storage", "It is the clustered index that orders the table; if none is defined InnoDB uses a UNIQUE NOT NULL index or a hidden row id", "It must be AUTO_INCREMENT", "It must be a single column"], 1, "Always define an explicit PK."],
  ['m', "What happens when you insert a duplicate value into a UNIQUE column?", ["It is ignored", "Error 1062 Duplicate entry (unless INSERT IGNORE or ON DUPLICATE KEY UPDATE)", "The old row is replaced", "The value is incremented"], 1, "REPLACE deletes and reinserts."],
  ['m', "Why name constraints (`CONSTRAINT fk_orders_customer FOREIGN KEY …`)?", ["Required", "Readable error messages and easier ALTER TABLE … DROP FOREIGN KEY in migrations", "Faster checks", "To make it unique"], 1, "Generated names differ across environments."],
  ['m', "Can a CHECK constraint reference another table?", ["Yes", "No: it may only use columns of the same row (no subqueries)", "Only with triggers", "Only in InnoDB"], 1, "Cross-table rules need foreign keys or triggers."],
  ['m', "What does `ON UPDATE CASCADE` do?", ["Updates child rows when the parent key value changes", "Updates the parent when a child changes", "Logs updates", "Blocks updates"], 0, "Rarely needed with immutable surrogate keys."],
  ['m', "Disabling `foreign_key_checks` during a bulk load…", ["Is free", "Speeds loading but does not re-validate existing rows when re-enabled, so orphans can slip in", "Is impossible", "Deletes orphans"], 1, "Verify data afterwards."],
  ['m', "Which is a reason to prefer an enforced foreign key over checking in application code?", ["Speed of inserts", "Every client, script and race condition is covered by the database itself", "It hides errors", "Smaller tables"], 1, "Application checks race under concurrency."],
  ['o', `CREATE TABLE parent (id INT PRIMARY KEY);
CREATE TABLE child (id INT PRIMARY KEY, parent_id INT,
  FOREIGN KEY (parent_id) REFERENCES parent(id) ON DELETE CASCADE);
INSERT INTO parent VALUES (1), (2);
INSERT INTO child VALUES (10, 1), (11, 1), (12, 2);
DELETE FROM parent WHERE id = 1;
SELECT COUNT(*) FROM child;`, ["3", "1", "0", "2"], 1, "Both children of parent 1 were cascaded away."],
  ['o', `CREATE TABLE parent (id INT PRIMARY KEY);
CREATE TABLE child (id INT PRIMARY KEY, parent_id INT,
  FOREIGN KEY (parent_id) REFERENCES parent(id) ON DELETE SET NULL);
INSERT INTO parent VALUES (1);
INSERT INTO child VALUES (10, 1), (11, 1);
DELETE FROM parent WHERE id = 1;
SELECT COUNT(*) FROM child WHERE parent_id IS NULL;`, ["0", "1", "2", "Error"], 2, "Children stay but lose their parent reference."],
  ['o', `CREATE TABLE u (id INT PRIMARY KEY, email VARCHAR(50) UNIQUE);
INSERT INTO u VALUES (1, NULL), (2, NULL), (3, 'a@x.io');
SELECT COUNT(*) FROM u;`, ["1", "2", "3", "Error"], 2, "Multiple NULLs are allowed in a UNIQUE column."],
  ['o', `CREATE TABLE line (order_id INT, product_id INT, qty INT,
  PRIMARY KEY (order_id, product_id));
INSERT INTO line VALUES (1, 1, 2), (1, 2, 1), (2, 1, 5);
SELECT COUNT(DISTINCT order_id), COUNT(DISTINCT product_id) FROM line;`, ["2, 2", "3, 3", "2, 3", "1, 2"], 0, "Only the pair must be unique; each column may repeat."],
  ['o', `SELECT COUNT(*) FROM order_items oi
LEFT JOIN products p ON p.id = oi.product_id
WHERE p.id IS NULL;`, ["0", "1", "14", "7"], 0, "The foreign key guarantees every line points to an existing product: no orphans."],
  ['o', `CREATE TABLE seq (id INT AUTO_INCREMENT PRIMARY KEY, v VARCHAR(5));
INSERT INTO seq (v) VALUES ('a'), ('b');
INSERT INTO seq (id, v) VALUES (10, 'c');
INSERT INTO seq (v) VALUES ('d');
SELECT id FROM seq WHERE v = 'd';`, ["3", "11", "10", "4"], 1, "After an explicit 10, the next generated value is 11."],
  ['o', `SELECT e.name FROM employees e
WHERE e.manager_id = (SELECT id FROM employees WHERE name = 'Lena')
ORDER BY e.name;`, ["Ines | Kofi", "Lena", "Omar | Ravi", "(no rows)"], 0, "The self-referencing key points Ines and Kofi to Lena."],
  ['o', `CREATE TABLE parent (id INT PRIMARY KEY);
CREATE TABLE child (id INT PRIMARY KEY, parent_id INT NOT NULL,
  FOREIGN KEY (parent_id) REFERENCES parent(id) ON DELETE CASCADE);
CREATE TABLE grandchild (id INT PRIMARY KEY, child_id INT NOT NULL,
  FOREIGN KEY (child_id) REFERENCES child(id) ON DELETE CASCADE);
INSERT INTO parent VALUES (1);
INSERT INTO child VALUES (1, 1), (2, 1);
INSERT INTO grandchild VALUES (1, 1), (2, 1), (3, 2);
DELETE FROM parent WHERE id = 1;
SELECT COUNT(*) FROM grandchild;`, ["3", "1", "0", "2"], 2, "Cascades chain: parent → child → grandchild."],
  ['o', `SELECT COUNT(*), COUNT(DISTINCT order_id) FROM order_items;`, ["14, 8", "14, 14", "8, 8", "14, 7"], 0, "14 lines across 8 orders: the composite key allows many lines per order."],
  ['o', `SELECT COUNT(*) FROM products WHERE price <= 0;`, ["0", "1", "7", "NULL"], 0, "The CHECK (price > 0) constraint guarantees none."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, code CHAR(3) NOT NULL UNIQUE);
INSERT INTO t VALUES (1, 'GBP'), (2, 'USD');
REPLACE INTO t VALUES (3, 'GBP');
SELECT id FROM t ORDER BY id;`, ["1 | 2 | 3", "2 | 3", "1 | 2", "3"], 1, "REPLACE deletes the row that conflicts on the unique key (id 1), then inserts."],
  ['o', `SELECT COUNT(*) FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
WHERE e.manager_id IS NOT NULL AND m.id IS NULL;`, ["0", "1", "8", "9"], 0, "Every manager_id refers to an existing employee."],
  ['t', "Explain the difference between PRIMARY KEY, UNIQUE and NOT NULL.", "NOT NULL only says a value must be present. UNIQUE says no two rows share the same (non-NULL) value set, enforced through a unique index; NULLs may repeat in MySQL, and a table may have many UNIQUE constraints.\nPRIMARY KEY is UNIQUE + NOT NULL, there is exactly one, it identifies the row and is what foreign keys usually reference. In InnoDB it is also the clustered index, so it defines physical order and is embedded in every secondary index."],
  ['t', "Describe the foreign key actions RESTRICT, CASCADE, SET NULL and NO ACTION, and when each fits.", "RESTRICT/NO ACTION (MySQL default; identical in InnoDB) reject deleting or updating a parent that still has children: right for orders → customers, where losing history is a bug.\nCASCADE propagates the delete/update: right for pure composition, such as order_items of an order or tags of a post. SET NULL keeps the child but clears the reference: right for optional links like ‘assigned_to’ when a user is removed. Prefer RESTRICT by default; cascades can delete far more than intended, and they run inside the same transaction, so they can be slow and lock many rows."],
  ['t', "Why is relying on the application alone to enforce uniqueness or references unsafe?", "Check-then-insert in the application races: two requests both check ‘email not taken’, both see no row, both insert. Only a unique index makes the second insert fail atomically.\nSimilarly, other clients (scripts, admin tools, other services, manual SQL) bypass application code. Constraints in the database are the last line of defence, declarative, tested by the engine and cheap compared with cleaning corrupted data later. The application should still validate for good error messages."],
  ['t', "What is a composite primary key and when is it better than a surrogate id?", "A composite PK uses several columns together, e.g. order_items(order_id, product_id). It is natural for junction and detail tables: it enforces the real uniqueness rule (a product once per order), avoids an extra column and index, and in InnoDB clusters lines of the same order together, so reading an order’s lines is a single range scan.\nA surrogate id is better when other tables must reference the row (a composite FK is clumsy), or when the natural combination can change."],
  ['t', "How do CHECK constraints work in MySQL 8 and what are their limits?", "Since 8.0.16, CHECK (expr) is evaluated on every INSERT and UPDATE; if the result is FALSE the statement fails (UNKNOWN passes, so NULLs pass unless the column is NOT NULL). They can be named, and NOT ENFORCED disables one.\nLimits: they can only use the current row’s columns and deterministic built-ins; no subqueries, stored functions, user variables or other tables, and they cannot reference AUTO_INCREMENT columns. Cross-row or cross-table rules need foreign keys, unique keys, triggers or application logic."],
  ['t', "Why do AUTO_INCREMENT ids have gaps, and why must you never depend on them being consecutive?", "Values are allocated when an insert starts; if the transaction rolls back, the statement fails, or INSERT … ON DUPLICATE KEY UPDATE updates instead of inserting, the value is consumed. Bulk inserts with innodb_autoinc_lock_mode=2 reserve ranges, and replication or restores can skip values too.\nIds are for identity only. Counting, ordering by business time, or generating invoice numbers that must be gap-free needs a separate mechanism (a sequence table updated in the same transaction)."],
  ['t', "What indexes does a foreign key need on each side, and what happens if the child side lacks one?", "The parent side must have a PRIMARY KEY or UNIQUE index on the referenced columns. The child side needs an index whose leading columns are the FK columns; InnoDB creates one automatically if none exists.\nWithout it, every parent delete or key update would have to scan the whole child table to check or cascade, and would lock many rows. The index also speeds the common join from parent to children."],
  ['t', "What can go wrong with ON DELETE CASCADE in a large system?", "A single DELETE can silently remove huge numbers of rows across several levels of tables, including data someone wanted (audit trails, invoices). Cascades run inside one transaction, so they hold many row locks, generate large undo and can cause replication lag or lock waits.\nCascaded deletes in InnoDB also do not fire triggers on the child tables, so audit triggers miss them. Prefer soft deletes or RESTRICT for business entities, and explicit, batched deletes for cleanup."],
  ['t', "How would you add a NOT NULL constraint to an existing column that already contains NULLs?", "First backfill: UPDATE t SET col = <default> WHERE col IS NULL (in batches for big tables), and make the application stop writing NULLs. Then ALTER TABLE t MODIFY col TYPE NOT NULL DEFAULT …; in strict mode the ALTER fails if NULLs remain.\nOn large tables MODIFY may rebuild the table, so use an online schema change tool and deploy in steps: write path first, backfill, constraint last."],
  ['t', "Explain how a self-referencing foreign key models a hierarchy and the constraints you should add.", "employees.manager_id REFERENCES employees(id) lets each row point to its parent; the root has NULL. Queries traverse it with self joins (one level) or recursive CTEs (any depth).\nAdd an index on manager_id, ON DELETE RESTRICT (or SET NULL) so removing a manager does not orphan or cascade-delete their team, and CHECK (manager_id <> id) to block self-loops. Longer cycles cannot be prevented with constraints; validate in application code or a trigger."],
  ['c', "Constraints that cascade", "Create `authors(id INT PRIMARY KEY, name VARCHAR(40) NOT NULL)` and `books(id INT PRIMARY KEY, author_id INT NOT NULL, title VARCHAR(80) NOT NULL, FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE)`. Insert authors 1 and 2, books (1,1,'A'), (2,1,'B'), (3,2,'C'). Delete author 1 and return the **remaining book titles**.", `CREATE TABLE authors (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE books (id INT PRIMARY KEY, author_id INT NOT NULL, title VARCHAR(80) NOT NULL);
SELECT title FROM books;`, '', `CREATE TABLE authors (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE books (id INT PRIMARY KEY, author_id INT NOT NULL, title VARCHAR(80) NOT NULL,
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE);
INSERT INTO authors VALUES (1, 'Ann'), (2, 'Bob');
INSERT INTO books VALUES (1, 1, 'A'), (2, 1, 'B'), (3, 2, 'C');
DELETE FROM authors WHERE id = 1;
SELECT title FROM books;`],
  ['c', "Find orphans", "The extra table `payments` has a `order_id` column but **no foreign key**. Return the `id` of payments whose order does **not exist** in `orders`.", `SELECT id FROM payments;`, `CREATE TABLE payments (id INT PRIMARY KEY, order_id INT, amount DECIMAL(10,2));
INSERT INTO payments VALUES (1, 101, 558.80), (2, 999, 10.00), (3, 106, 787.90), (4, 555, 5.00);`, `SELECT p.id
FROM payments p
LEFT JOIN orders o ON o.id = p.order_id
WHERE o.id IS NULL;`],
  ['c', "Managers and their teams", "Using the self-referencing key, return each manager’s `name` and their number of **direct reports** as `reports`, only for employees who manage someone.", `SELECT name, manager_id FROM employees;`, '', `SELECT m.name, COUNT(*) AS reports
FROM employees e
JOIN employees m ON m.id = e.manager_id
GROUP BY m.id, m.name;`],
],

'insert-update-delete': [
  ['m', "Why should INSERT always list the target columns (`INSERT INTO t (a, b) VALUES …`)?", ["It is required", "So the statement keeps working and stays correct when columns are added or reordered", "It is faster", "To enable defaults only"], 1, "Positional inserts break silently."],
  ['m', "What is the effect of a multi-row INSERT (`VALUES (…), (…), (…)`) compared with separate statements?", ["Same speed", "Much faster: one round trip, one parse, fewer log flushes", "Slower", "Not allowed in MySQL"], 1, "Batch inserts in chunks of hundreds or thousands."],
  ['m', "`INSERT … ON DUPLICATE KEY UPDATE qty = qty + VALUES(qty)` does what when the key exists?", ["Fails", "Updates the existing row instead of inserting", "Inserts a duplicate", "Deletes the row"], 1, "In 8.0.19+ use an alias: VALUES (…) AS new ON DUPLICATE KEY UPDATE qty = qty + new.qty."],
  ['m', "How does `REPLACE INTO` differ from ON DUPLICATE KEY UPDATE?", ["Identical", "REPLACE deletes the conflicting row and inserts a new one (new values for omitted columns, cascades and delete triggers fire)", "REPLACE never deletes", "REPLACE only works without keys"], 1, "Usually ON DUPLICATE KEY UPDATE is what you want."],
  ['m', "What does `INSERT IGNORE` do on a duplicate key?", ["Errors", "Skips the row with a warning (and also downgrades other errors to warnings)", "Updates", "Deletes"], 1, "It can hide data problems: use carefully."],
  ['m', "Most dangerous mistake with UPDATE?", ["Using SET", "Forgetting the WHERE clause, updating every row", "Using LIMIT", "Updating one column"], 1, "MySQL’s --safe-updates mode blocks UPDATE/DELETE without a key in WHERE."],
  ['m', "Safe workflow before a risky UPDATE in production?", ["Just run it", "Run the WHERE as a SELECT first, wrap in a transaction, check affected rows, then COMMIT", "Disable constraints", "Use DELETE instead"], 1, "Count what will change before changing it."],
  ['m', "`UPDATE t SET a = b, b = a` in MySQL…", ["Swaps a and b", "Assignments are evaluated left to right: a gets b, then b gets the new a (both equal b)", "Errors", "Does nothing"], 1, "MySQL differs from standard SQL (and PostgreSQL), which uses the old values."],
  ['m', "How do you delete a large number of old rows without locking the table for minutes?", ["One big DELETE", "Delete in batches (DELETE … WHERE … LIMIT 5000) in a loop, committing each batch", "TRUNCATE", "DROP TABLE"], 1, "Small transactions keep locks short and replicas in sync."],
  ['m', "`INSERT INTO archive SELECT * FROM orders WHERE ordered_at < '2024-01-01'` is called…", ["A subquery insert / INSERT … SELECT", "A view", "A trigger", "Invalid"], 0, "Copies rows set-based in one statement."],
  ['m', "In MySQL, can UPDATE join to another table?", ["No", "Yes: UPDATE a JOIN b ON … SET a.x = b.y", "Only with triggers", "Only in procedures"], 1, "Multi-table UPDATE syntax is MySQL-specific."],
  ['m', "Which function returns the AUTO_INCREMENT id generated by the last INSERT on this connection?", ["MAX(id)", "LAST_INSERT_ID()", "@@identity only", "ROW_COUNT()"], 1, "Per-connection, so safe under concurrency, unlike MAX(id)."],
  ['m', "What does `ROW_COUNT()` (or the affected rows count) report after an UPDATE that sets a value to what it already was?", ["1 per matched row", "0 for that row by default (changed rows, not matched rows)", "-1", "NULL"], 1, "Clients can request ‘found rows’ instead."],
  ['m', "Soft delete means…", ["DELETE with LIMIT", "Marking rows deleted (deleted_at) instead of removing them", "Deleting into the trash table automatically", "Using TRUNCATE"], 1, "Keeps history; every query must filter it."],
  ['m', "Why is `DELETE FROM t WHERE id IN (SELECT id FROM t WHERE …)` a problem in MySQL?", ["It is fine", "Error 1093: you cannot select from the same table you modify in a subquery (wrap it in a derived table)", "It deletes everything", "It is slow only"], 1, "Workaround: … IN (SELECT id FROM (SELECT id FROM t WHERE …) x)."],
  ['m', "An UPDATE with ORDER BY and LIMIT in MySQL…", ["Is not allowed", "Updates only the first N rows in that order (single-table UPDATE)", "Ignores LIMIT", "Updates in random order"], 1, "Handy for batching."],
  ['m', "Which is true for `DELETE` vs `TRUNCATE` on a table referenced by foreign keys?", ["Both work", "DELETE checks/cascades per row; TRUNCATE fails if other tables reference it", "TRUNCATE cascades", "DELETE is forbidden"], 1, "TRUNCATE is DDL."],
  ['m', "How do you insert a row and use defaults for every column?", ["INSERT INTO t VALUES ()", "INSERT INTO t DEFAULT", "INSERT t", "Not possible"], 0, "MySQL also accepts INSERT INTO t () VALUES ()."],
  ['m', "Upsert in PostgreSQL and SQLite is written…", ["ON DUPLICATE KEY UPDATE", "INSERT … ON CONFLICT (key) DO UPDATE SET …", "MERGE only", "UPSERT"], 1, "Dialect difference worth knowing."],
  ['m', "An UPDATE inside a transaction holds row locks…", ["Until the statement ends", "Until COMMIT or ROLLBACK", "For one second", "Never"], 1, "Keep write transactions short."],
  ['o', `CREATE TABLE stock (sku VARCHAR(10) PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES ('A', 5), ('B', 3), ('C', 0);
UPDATE stock SET qty = qty + 10 WHERE qty < 4;
SELECT SUM(qty) FROM stock;`, ["8", "18", "28", "38"], 2, "B and C get +10: 5 + 13 + 10 = 28."],
  ['o', `CREATE TABLE stock (sku VARCHAR(10) PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES ('A', 5), ('B', 3), ('C', 0);
DELETE FROM stock WHERE qty = 0;
SELECT COUNT(*) FROM stock;`, ["1", "2", "3", "0"], 1, "Only C is deleted."],
  ['o', `UPDATE products SET price = price * 2;
SELECT price FROM products WHERE id = 6;`, ["12.5", "25", "6.25", "24"], 1, "No WHERE: every product doubled, including the cable."],
  ['o', `INSERT INTO customers (id, name, email, city, joined_at)
VALUES (7, 'Barbara Liskov', 'barbara@example.com', 'Boston', '2025-09-01'),
       (8, 'Edsger Dijkstra', 'edsger@example.com', 'Austin', '2025-09-02');
SELECT COUNT(*) FROM customers WHERE city = 'Boston';`, ["1", "2", "3", "8"], 1, "Margaret plus Barbara."],
  ['o', `CREATE TABLE cart (user_id INT, product_id INT, qty INT, PRIMARY KEY (user_id, product_id));
INSERT INTO cart VALUES (1, 5, 1);
REPLACE INTO cart VALUES (1, 5, 3);
SELECT COUNT(*), SUM(qty) FROM cart;`, ["2, 4", "1, 3", "1, 4", "1, 1"], 1, "REPLACE removed the old row and inserted the new one."],
  ['o', `CREATE TABLE archive AS SELECT * FROM orders WHERE 1 = 0;
INSERT INTO archive SELECT * FROM orders WHERE status = 'cancelled';
DELETE FROM order_items WHERE order_id IN (SELECT id FROM archive);
DELETE FROM orders WHERE id IN (SELECT id FROM archive);
SELECT (SELECT COUNT(*) FROM orders), (SELECT COUNT(*) FROM archive);`, ["7, 1", "8, 1", "7, 0", "8, 0"], 0, "INSERT … SELECT copied order 104; its lines had to be deleted first because the foreign key (no cascade) protects them."],
  ['o', `START TRANSACTION;
UPDATE employees SET salary = salary + 1000 WHERE dept = 'Sales';
SELECT SUM(salary) FROM employees WHERE dept = 'Sales';`, ["346000", "349000", "347000", "Error"], 1, "Inside the transaction you see your own change: 150000 + 98000 + 98000 + 3 × 1000."],
  ['o', `UPDATE orders SET status = 'shipped'
WHERE status = 'paid' AND ordered_at < '2025-07-01';
SELECT COUNT(*) FROM orders WHERE status = 'shipped';`, ["3", "4", "5", "6"], 1, "Only order 102 qualifies; 3 shipped become 4."],
  ['o', `DELETE FROM order_items WHERE order_id = 108;
SELECT COUNT(*) FROM order_items;`, ["14", "12", "13", "11"], 1, "Order 108 had two lines."],
  ['o', `CREATE TABLE t (id INT AUTO_INCREMENT PRIMARY KEY, v VARCHAR(5));
INSERT INTO t (v) VALUES ('x');
INSERT INTO t (v) VALUES ('y');
SELECT LAST_INSERT_ID();`, ["1", "2", "0", "NULL"], 1, "The id generated by this connection’s most recent INSERT."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, v INT);
INSERT INTO t VALUES (1, 10), (2, 20), (3, 30);
UPDATE t SET v = v + (SELECT MAX(id) FROM products) WHERE id >= 2;
SELECT SUM(v) FROM t;`, ["60", "74", "67", "81"], 1, "MAX(products.id) = 7 is added to rows 2 and 3: 10 + 27 + 37."],
  ['o', `UPDATE products SET price = 45 WHERE name = 'Desk lamp';
UPDATE products SET category = 'decor' WHERE price < 50;
SELECT COUNT(*) FROM products WHERE category = 'decor';`, ["1", "2", "3", "4"], 2, "Lamp 45, cable 12.50 and pot 18 are all under 50."],
  ['t', "Explain INSERT … ON DUPLICATE KEY UPDATE, REPLACE and INSERT IGNORE, and when to use each.", "ON DUPLICATE KEY UPDATE tries to insert; if a PRIMARY or UNIQUE key collides it updates the existing row with the expressions you give (use the row alias in 8.0.19+). It is the normal upsert: counters, ‘last seen’ timestamps, idempotent loads.\nREPLACE deletes the conflicting row(s) and inserts a fresh one: omitted columns revert to defaults, a new AUTO_INCREMENT may be used, ON DELETE cascades and delete triggers fire. Rarely what you want.\nINSERT IGNORE skips rows that would fail and turns many errors into warnings, hiding bad data; use it only for ‘insert if absent’ where that is truly fine."],
  ['t', "How would you safely run an UPDATE that should change about 200 rows on a production database?", "1. Write the WHERE first as a SELECT COUNT(*) and inspect a sample of rows. 2. Back up the affected rows (INSERT INTO backup_… SELECT … or note their keys). 3. START TRANSACTION; run the UPDATE; check the affected row count matches; SELECT a few rows to confirm. 4. COMMIT, or ROLLBACK if anything is off.\nUse a key in the WHERE so --safe-updates is satisfied, keep the transaction short to avoid holding locks, and for large changes batch it."],
  ['t', "Why is deleting millions of rows with a single DELETE a problem, and how should you do it?", "One huge DELETE is one transaction: it writes undo for every row (huge undo and redo), holds row and gap locks until it ends, can block other writers, takes as long to roll back if killed, and is replicated as one big event that stalls replicas.\nDelete in batches: DELETE FROM t WHERE created_at < ? ORDER BY id LIMIT 5000, repeat until 0 rows, with short pauses. Index the filter column. For whole time ranges, partition the table and DROP PARTITION, which is near-instant."],
  ['t', "Why should you get a generated id from LAST_INSERT_ID() rather than SELECT MAX(id)?", "MAX(id) reads the table and can return another session’s newer row under concurrency, so you attach children to the wrong parent. LAST_INSERT_ID() is per connection: it returns the first value generated by this connection’s most recent INSERT, unaffected by others.\nDrivers expose it directly (cursor.lastrowid in Python, getGeneratedKeys() in JDBC). For multi-row inserts it returns the first id of the batch."],
  ['t', "What are soft deletes, and what problems do they bring?", "Instead of DELETE you set deleted_at (or is_deleted) so data can be restored and audited.\nProblems: every query, join and report must filter deleted rows (views or ORM global filters help); UNIQUE constraints still see deleted rows, so re-registering an email fails unless the key includes a deletion marker; tables keep growing and indexes need the flag; foreign keys do not cascade a soft delete. GDPR erasure may still require a hard delete."],
  ['t', "How does INSERT … SELECT work, and what are typical uses?", "INSERT INTO target (cols) SELECT … FROM source WHERE … inserts every row of the query result in one set-based statement, inside one transaction, without the data leaving the server.\nUses: archiving old rows, populating a new table during a migration, building summary tables, copying test data. With InnoDB it takes shared locks on the source rows it reads (in REPEATABLE READ), so large ones should be batched by key range."],
  ['t', "Explain the MySQL error 1093 (‘You can’t specify target table for update in FROM clause’) and a workaround.", "MySQL does not allow an UPDATE or DELETE to read the same table in a subquery, because the subquery could see rows being modified. Example: DELETE FROM t WHERE id IN (SELECT id FROM t WHERE …).\nWorkarounds: wrap the subquery in a derived table so it is materialized first (… IN (SELECT id FROM (SELECT id FROM t WHERE …) AS x)), use a multi-table DELETE/UPDATE with a self join, or compute the ids first in a temporary table."],
  ['t', "What locks does an UPDATE … WHERE take in InnoDB, and why do missing indexes make it worse?", "InnoDB locks the index records it scans, not just the rows it changes, and in REPEATABLE READ it adds gap (next-key) locks to prevent phantoms. Locks are held until the transaction ends.\nWith an index on the WHERE columns, only the matching ranges are locked. Without one, InnoDB scans the whole clustered index and locks every row it examines, effectively locking the table and blocking other writers."],
  ['t', "What does an upsert look like in MySQL vs PostgreSQL, and what is a subtle difference?", "MySQL: INSERT INTO t (k, v) VALUES (1, 2) AS new ON DUPLICATE KEY UPDATE v = new.v. PostgreSQL/SQLite: INSERT … ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v.\nSubtle differences: MySQL reacts to a conflict on any unique key (with several unique keys it may update an unexpected row), while ON CONFLICT names the target; MySQL reports 2 affected rows for an update and 0 if unchanged; AUTO_INCREMENT values are consumed even when the upsert updates."],
  ['t', "Why should data changes and their checks happen in one transaction?", "If you SELECT stock, then later UPDATE it in separate autocommit statements, another session can change the row in between (lost update). In one transaction with SELECT … FOR UPDATE, or with a single atomic statement (UPDATE stock SET qty = qty - 1 WHERE sku = ? AND qty > 0 and check affected rows), the check and change cannot interleave.\nAlso, multi-statement changes (order + order lines + stock) must succeed or fail together; a crash half-way would otherwise leave inconsistent data."],
  ['c', "Upsert-style update", "The extra table `stock` holds quantities. **Add 5** to the quantity of SKU `'B'`, **insert** SKU `'D'` with quantity 2, then return all rows ordered by sku.", `SELECT sku, qty FROM stock ORDER BY sku;`, `CREATE TABLE stock (sku VARCHAR(10) PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES ('A', 5), ('B', 3), ('C', 0);`, `UPDATE stock SET qty = qty + 5 WHERE sku = 'B';
INSERT INTO stock (sku, qty) VALUES ('D', 2);
SELECT sku, qty FROM stock ORDER BY sku;`, true],
  ['c', "Archive, then delete", "Create `orders_archive` with the same columns as `orders`, copy **cancelled** orders into it, delete their **order_items** and then the orders themselves, and finally return `(SELECT COUNT(*) FROM orders)` as `live` and `(SELECT COUNT(*) FROM orders_archive)` as `archived`.", `SELECT (SELECT COUNT(*) FROM orders) AS live, 0 AS archived;`, '', `CREATE TABLE orders_archive AS SELECT * FROM orders WHERE 1 = 0;
INSERT INTO orders_archive SELECT * FROM orders WHERE status = 'cancelled';
DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders_archive);
DELETE FROM orders WHERE id IN (SELECT id FROM orders_archive);
SELECT (SELECT COUNT(*) FROM orders) AS live, (SELECT COUNT(*) FROM orders_archive) AS archived;`],
  ['c', "Targeted price change", "Give every **electronics** product priced **over 100** a 10% discount (round to 2 decimals), then return `name, price` of electronics ordered by price.", `SELECT name, price FROM products WHERE category = 'electronics' ORDER BY price;`, '', `UPDATE products SET price = ROUND(price * 0.9, 2)
WHERE category = 'electronics' AND price > 100;
SELECT name, price FROM products WHERE category = 'electronics' ORDER BY price;`, true],
],

'null-logic': [
  ['m', "What is the result of `NULL = NULL`?", ["TRUE", "FALSE", "NULL (UNKNOWN)", "Error"], 2, "Unknown compared with unknown is unknown."],
  ['m', "What is `NULL + 5`?", ["5", "0", "NULL", "Error"], 2, "Arithmetic with NULL yields NULL."],
  ['m', "What is `TRUE OR NULL`?", ["TRUE", "NULL", "FALSE", "Error"], 0, "TRUE OR anything is TRUE."],
  ['m', "What is `FALSE AND NULL`?", ["FALSE", "NULL", "TRUE", "Error"], 0, "FALSE AND anything is FALSE."],
  ['m', "What is `NOT NULL` (the boolean expression)?", ["TRUE", "FALSE", "NULL", "Error"], 2, "NOT UNKNOWN is UNKNOWN."],
  ['m', "`COUNT(*)` vs `COUNT(email)` on a table where some emails are NULL?", ["Same", "COUNT(*) counts rows; COUNT(email) counts non-NULL emails", "COUNT(email) is an error", "COUNT(*) skips NULL rows"], 1, "All aggregates except COUNT(*) skip NULLs."],
  ['m', "Why can `WHERE id NOT IN (SELECT customer_id FROM orders)` return no rows at all?", ["Indexes", "If the subquery returns any NULL, every NOT IN comparison is UNKNOWN", "NOT IN is not supported", "Because of duplicates"], 1, "Use NOT EXISTS or filter NULLs."],
  ['m', "What does `COALESCE(a, b, c)` return?", ["The largest", "The first non-NULL argument", "NULL if any is NULL", "The concatenation"], 1, "Standard SQL; MySQL also has IFNULL(a, b)."],
  ['m', "What does `NULLIF(a, b)` return?", ["a if a = b", "NULL if a = b, otherwise a", "b", "TRUE/FALSE"], 1, "Classic use: x / NULLIF(y, 0) avoids division by zero."],
  ['m', "In MySQL, `CONCAT('a', NULL)` returns…", ["'a'", "NULL", "'aNULL'", "Error"], 1, "CONCAT_WS skips NULLs instead."],
  ['m', "What does AVG(score) return when some scores are NULL?", ["Treats NULL as 0", "Average of non-NULL scores only", "NULL", "Error"], 1, "Use AVG(COALESCE(score, 0)) if NULL should count as 0."],
  ['m', "SUM over a column where every value is NULL returns…", ["0", "NULL", "Error", "Empty string"], 1, "COALESCE(SUM(x), 0) for reports."],
  ['m', "How does GROUP BY treat NULLs?", ["Each NULL is its own group", "All NULLs form one group", "NULL rows are dropped", "Error"], 1, "For grouping, NULLs are treated as equal."],
  ['m', "How does DISTINCT treat NULLs?", ["Keeps every NULL", "Keeps one NULL", "Removes NULLs", "Error"], 1, "Same as GROUP BY."],
  ['m', "Which MySQL operator is NULL-safe equality?", ["==", "<=>", "IS", "==="], 1, "NULL <=> NULL is 1. Standard: IS NOT DISTINCT FROM."],
  ['m', "`WHERE status <> 'cancelled'` with some NULL statuses…", ["Keeps NULL statuses", "Drops NULL statuses too", "Errors", "Only returns NULLs"], 1, "Add OR status IS NULL if they should be kept."],
  ['m', "What does a CHECK constraint do when its expression is UNKNOWN (because of NULL)?", ["Rejects the row", "Accepts the row", "Converts NULL to 0", "Errors"], 1, "CHECK fails only on FALSE; WHERE passes only on TRUE."],
  ['m', "What is `CASE WHEN NULL THEN 'yes' ELSE 'no' END`?", ["yes", "no", "NULL", "Error"], 1, "A WHEN that is UNKNOWN is not taken."],
  ['m', "In a LEFT JOIN, the right-side columns of unmatched rows are…", ["0", "Empty strings", "NULL", "Copied from the left"], 2, "That is how anti-joins find missing matches: WHERE right.id IS NULL."],
  ['m', "Which is the recommended rewrite of `NOT IN (subquery)` that may contain NULLs?", ["IN", "NOT EXISTS (correlated subquery)", "<> ALL", "LIKE"], 1, "NOT EXISTS is NULL-safe and usually optimizes as an anti-join."],
  ['o', `SELECT COUNT(*), COUNT(email) FROM customers;`, ["6, 6", "6, 5", "5, 5", "5, 6"], 1, "COUNT(column) skips Margaret’s NULL email."],
  ['o', `SELECT NULL = NULL;`, ["1", "0", "NULL", "Error"], 2, "Comparing unknowns gives unknown."],
  ['o', `SELECT NULL IS NULL;`, ["1", "0", "NULL", "Error"], 0, "IS NULL is the right test."],
  ['o', `SELECT 5 + NULL, COALESCE(NULL, NULL, 7);`, ["5, 7", "NULL, 7", "NULL, NULL", "5, NULL"], 1, "Arithmetic propagates NULL; COALESCE returns the first non-NULL."],
  ['o', `SELECT name FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders)
ORDER BY name;`, ["Margaret Hamilton", "(no rows)", "Margaret Hamilton | Linus Torvalds", "NULL"], 0, "Works because orders.customer_id has no NULLs (yet)."],
  ['o', `INSERT INTO orders VALUES (109, NULL, '2025-09-01 10:00:00', 'pending');
SELECT name FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders);`, ["Margaret Hamilton", "(no rows)", "NULL", "Ada Lovelace"], 1, "One NULL in the subquery makes NOT IN UNKNOWN for every customer."],
  ['o', `INSERT INTO orders VALUES (109, NULL, '2025-09-01 10:00:00', 'pending');
SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`, ["Margaret Hamilton", "(no rows)", "NULL", "Margaret Hamilton | NULL"], 0, "NOT EXISTS is not affected by the NULL."],
  ['o', `SELECT COALESCE(email, 'no email') FROM customers WHERE id = 6;`, ["NULL", "no email", "margaret", "(no rows)"], 1, "Default for display."],
  ['o', `SELECT NULLIF(5, 5), NULLIF(5, 3);`, ["NULL, 5", "5, NULL", "0, 5", "5, 5"], 0, "Equal → NULL, otherwise the first argument."],
  ['o', `CREATE TABLE s (v INT);
INSERT INTO s VALUES (10), (NULL), (20);
SELECT AVG(v), COUNT(*), COUNT(v) FROM s;`, ["15, 3, 2", "10, 3, 3", "15, 3, 3", "10, 3, 2"], 0, "AVG ignores the NULL: (10 + 20) / 2."],
  ['o', `CREATE TABLE s (g VARCHAR(5), v INT);
INSERT INTO s VALUES ('a', 1), (NULL, 2), (NULL, 3), ('a', 4);
SELECT g, SUM(v) FROM s GROUP BY g ORDER BY g;`, ["NULL, 5 | a, 5", "NULL, 2 | NULL, 3 | a, 5", "a, 5", "a, 10"], 0, "All NULLs form a single group (sorted first)."],
  ['o', `SELECT CASE WHEN NULL = NULL THEN 'equal' ELSE 'not known' END;`, ["equal", "not known", "NULL", "Error"], 1, "The WHEN condition is UNKNOWN, so ELSE runs."],
  ['t', "Explain three-valued logic and fill in the truth table for AND, OR and NOT with UNKNOWN.", "SQL booleans are TRUE, FALSE or UNKNOWN; any comparison with NULL is UNKNOWN.\nAND: TRUE AND UNKNOWN = UNKNOWN, FALSE AND UNKNOWN = FALSE, UNKNOWN AND UNKNOWN = UNKNOWN. OR: TRUE OR UNKNOWN = TRUE, FALSE OR UNKNOWN = UNKNOWN. NOT UNKNOWN = UNKNOWN.\nWHERE, ON and HAVING keep only TRUE rows; CHECK constraints reject only FALSE. This asymmetry explains most NULL surprises."],
  ['t', "Explain exactly why `NOT IN` with a NULL in the subquery returns no rows, and give two fixes.", "`x NOT IN (1, 2, NULL)` expands to `x <> 1 AND x <> 2 AND x <> NULL`. The last term is UNKNOWN, so the whole AND is at best UNKNOWN and never TRUE; WHERE drops every row.\nFixes: use NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id), which compares row by row and ignores NULL rows; or exclude NULLs in the subquery (WHERE customer_id IS NOT NULL); or use a LEFT JOIN … WHERE o.id IS NULL anti-join."],
  ['t', "How do aggregate functions treat NULL, and how can that skew reports?", "COUNT(*) counts rows; COUNT(col), SUM, AVG, MIN, MAX ignore NULLs. SUM/AVG/MIN/MAX of no non-NULL values return NULL, not 0.\nSkews: AVG(rating) averages only rated items, which may be right (no rating ≠ 0) or wrong (missing should count as 0); SUM over an empty group shows NULL in a report; COUNT(col) understates totals. Decide the meaning of missing and write it explicitly: COALESCE(SUM(x), 0), AVG(COALESCE(x, 0))."],
  ['t', "When is NULL the right choice for a column, and when should you use NOT NULL with a default instead?", "Use NULL when the value is genuinely unknown or not applicable: an end date of an ongoing contract, a middle name, a manager for the CEO. It keeps ‘unknown’ distinct from real values.\nUse NOT NULL (with a default where sensible) when a value always exists: created_at, status, quantity. Fewer NULLs mean simpler queries, no three-valued surprises, and better optimizer estimates. Do not encode ‘unknown’ as magic values like 0 or '1900-01-01'."],
  ['t', "How does a LEFT JOIN create NULLs, and how do you tell a NULL from the join apart from a NULL stored in the table?", "For a left row with no match, LEFT JOIN emits it with every right-side column set to NULL. A right-side column that is nullable could also hold a real NULL.\nTo distinguish them, test a right-side column that can never be NULL in matched rows, normally its primary key: `WHERE o.id IS NULL` means ‘no match’. Testing a nullable column (o.shipped_at IS NULL) mixes ‘no order’ with ‘order not shipped’."],
  ['t', "Compare COALESCE, IFNULL and NULLIF in MySQL.", "COALESCE(a, b, …) is standard SQL and returns the first non-NULL of any number of arguments; arguments are evaluated lazily.\nIFNULL(a, b) is MySQL’s two-argument version (ISNULL in SQL Server, NVL in Oracle). NULLIF(a, b) goes the other way: it returns NULL when a = b, otherwise a; typical uses are `total / NULLIF(count, 0)` to avoid division by zero and turning sentinel values like '' into NULL."],
  ['t', "Why does `WHERE col <> 'x'` lose rows with NULL, and how do you write a NULL-safe ‘is different from’?", "`NULL <> 'x'` is UNKNOWN, and WHERE keeps only TRUE, so rows with NULL vanish, even though logically ‘unknown’ is not ‘x’.\nNULL-safe versions: `col <> 'x' OR col IS NULL`; in MySQL `NOT (col <=> 'x')`; standard SQL `col IS DISTINCT FROM 'x'` (PostgreSQL, MySQL lacks it). Decide whether unknown should be included and make it explicit."],
  ['t', "How do UNIQUE constraints and indexes treat NULLs in MySQL, and what problem can this cause?", "In MySQL (and PostgreSQL by default) NULLs are not equal to each other, so a UNIQUE index allows any number of rows with NULL in the key.\nProblem: a ‘unique’ rule like one active subscription per user (UNIQUE(user_id, cancelled_at)) does not work, because cancelled_at is NULL for active rows and NULLs never collide. Fixes: a generated column that is non-NULL only for active rows, or NOT NULL with a sentinel, or a separate table. SQL Server by default allows only one NULL."],
  ['t', "What is the difference between how WHERE and CHECK treat UNKNOWN, and why does it matter?", "WHERE (and ON, HAVING) keep a row only if the condition is TRUE, so UNKNOWN acts like FALSE. CHECK rejects a row only if the condition is FALSE, so UNKNOWN passes.\nSo CHECK (price > 0) accepts a NULL price. If NULL must be forbidden, also declare the column NOT NULL, or write CHECK (price IS NOT NULL AND price > 0)."],
  ['t', "How are NULLs sorted and grouped in MySQL, and how would you show ‘unknown’ instead of NULL in a report?", "GROUP BY and DISTINCT treat all NULLs as one group. ORDER BY treats NULL as the smallest value: first in ASC, last in DESC (PostgreSQL defaults are the opposite and it supports NULLS FIRST/LAST).\nFor reports, label the group: SELECT COALESCE(city, 'unknown') AS city, COUNT(*) … GROUP BY city, and to force NULLs last in ascending order use ORDER BY city IS NULL, city."],
  ['c', "Report with defaults", "Return every customer’s `name` and their `email`, showing **'(none)'** when the email is missing.", `SELECT name, email FROM customers;`, '', `SELECT name, COALESCE(email, '(none)') AS email FROM customers;`],
  ['c', "Fix the NOT IN trap", "The extra row makes the starter return nothing. Return the names of customers who have **no orders**, correctly.", `SELECT name FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders);`, `INSERT INTO orders VALUES (109, NULL, '2025-09-01 10:00:00', 'pending');`, `SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`],
  ['c', "Count what is missing", "Return in one row: total customers as `total`, customers **with** an email as `with_email`, and customers **without** one as `without_email`.", `SELECT COUNT(*) AS total FROM customers;`, '', `SELECT COUNT(*) AS total,
       COUNT(email) AS with_email,
       COUNT(*) - COUNT(email) AS without_email
FROM customers;`],
],
};
