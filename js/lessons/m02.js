// Module 02 · Tables, Types & Changing Data (detailed, MySQL 8)
export default {
'create-tables-types': {
  min: 15,
  learn: ['Write CREATE TABLE statements in MySQL', 'Choose integer, decimal, string, date/time, boolean, ENUM and JSON types', 'Know why money must be DECIMAL, never FLOAT', 'Choose DATETIME vs TIMESTAMP and handle time zones', 'Use utf8mb4 and understand collations', 'Change tables safely with ALTER TABLE'],
  met: ['Rounding errors', 'Broken emojis', 'Wasted bytes / row', 'Time zone bugs'],
  nodes: {
    req: { k: 'doc', x: 130, y: 100, l: 'Requirements', i: 'doc', sub: 'products, prices, reviews', w: 200 },
    ints: { x: 440, y: 60, l: 'Integers', i: 'grid', sub: 'TINYINT … BIGINT, UNSIGNED', w: 230 },
    dec: { x: 440, y: 160, l: 'DECIMAL(10,2)', i: 'dollar', sub: 'exact money', w: 200 },
    str: { x: 440, y: 260, l: 'VARCHAR / TEXT', i: 'doc', sub: 'utf8mb4', w: 190 },
    time: { x: 440, y: 360, l: 'DATE / DATETIME / TIMESTAMP', i: 'clock', sub: 'time zones', w: 280 },
    tbl: { k: 'db', x: 800, y: 200, l: 'products', i: 'db', sub: 'InnoDB · utf8mb4', w: 190 },
    note: { k: 'text', x: 780, y: 410, w: 380, l: 'DDL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Lazy types', h: 'A table where everything is VARCHAR(255)',
      p: ['The first version of the shop’s `products` table stored everything as `VARCHAR(255)`: price, stock, created date, even the “is active” flag. Sorting prices gives `"1000" < "99"` because strings sort character by character. A typo `"12,50"` is accepted as a price. Totals computed with `FLOAT` drift: 0.1 + 0.2 shows as 0.30000000000000004. A review containing an emoji fails to insert because the table uses the old 3-byte `utf8` charset.', 'Types are the first line of data quality: they decide what can be stored, how it sorts, how it compares and how much space it takes.'],
      c: ['key', 'Pick the most specific type that fits the data; the database then rejects nonsense for you.'],
      show: ['req', 'tbl', 'note'], o: { tbl: { s: 'bad', sub: 'all VARCHAR(255)' }, note: { t: 'ORDER BY price → "1000", "119", "99" · "12,50" accepted · 😀 → Incorrect string value' } }, m: ['!yes', '!yes', '!~400 B', '?'] },
    { tag: 'THEORY', n: 'Domains & storage', h: 'Theory: a type is a domain, and a storage decision',
      p: ['In the relational model every attribute has a **domain**: the set of values it may hold. A column type is SQL’s way to declare that domain. `TINYINT UNSIGNED` says “a whole number from 0 to 255”; `DATE` says “a calendar day between 1000-01-01 and 9999-12-31”; `DECIMAL(10,2)` says “up to 8 digits before the point and exactly 2 after”. Choosing the type is the first and cheapest constraint you get: the database refuses (in strict mode) anything outside the domain.',
        'A type is also a **storage decision**. InnoDB stores rows in 16 KB pages, and the smaller each row, the more rows fit in a page, the more of the table fits in the buffer pool (memory), and the fewer disk reads every query needs. INT takes 4 bytes, BIGINT 8, DATE 3, DATETIME 5, DECIMAL(10,2) 5. The primary key is copied into every secondary index, so a BIGINT key on a table with five indexes costs 20 extra bytes per row compared with INT.',
        'Since MySQL 5.7 the default **sql_mode** includes STRICT_TRANS_TABLES: inserting “abc” into an INT column or 300 into a TINYINT is an error. In older non-strict mode MySQL silently converted the value (to 0, or to 255) and issued a warning nobody read. Keep strict mode on; a refused insert is far cheaper than a corrupted fact discovered months later.'],
      c: ['key', 'Pick the narrowest type that fits the real domain: it is both a validation rule and a performance win.'],
      table: [['Type', 'Bytes', 'Range / meaning'], ['TINYINT UNSIGNED', '1', '0 to 255'], ['INT', '4', '±2.1 billion'], ['BIGINT', '8', '±9.2 × 10¹⁸'], ['DECIMAL(10,2)', '5', 'exact, 2 decimals'], ['DATE / DATETIME', '3 / 5', 'day / day + time']],
      o: { note: { t: 'type = domain (what values are allowed) + storage (bytes per row, rows per 16 KB page)' } } },
    { tag: 'CONCEPT', n: 'Integers', h: 'Integer types and UNSIGNED',
      p: ['`TINYINT` (1 byte, −128..127), `SMALLINT` (2), `MEDIUMINT` (3), `INT` (4 bytes, ±2.1 billion), `BIGINT` (8 bytes, ±9.2 × 10¹⁸). `UNSIGNED` doubles the positive range (INT UNSIGNED up to ~4.29 billion). Choose by the realistic maximum: quantities fit `INT`, ids of busy tables often need `BIGINT UNSIGNED` (running out of INT ids has caused real outages).', 'The number in `INT(11)` is only a display width, deprecated in MySQL 8; it does not limit the value. `BOOLEAN` in MySQL is an alias for `TINYINT(1)`: `TRUE` is 1 and `FALSE` is 0.'],
      c: ['warn', 'Primary keys on high-volume tables: use BIGINT UNSIGNED from the start. Altering later locks big tables.'],
      add: ['ints'], o: { ints: { s: 'good' }, note: { t: 'id BIGINT UNSIGNED AUTO_INCREMENT · stock INT UNSIGNED · is_active BOOLEAN (= TINYINT(1))' } }, f: [['req', 'ints', 'good', 'counts, ids']] },
    { tag: 'SOLUTION', n: 'DECIMAL', h: 'Money is DECIMAL, never FLOAT',
      p: ['`FLOAT` and `DOUBLE` are binary floating point: fast and fine for measurements, but they cannot represent most decimal fractions exactly. Summing a million prices accumulates errors, and `WHERE price = 19.99` may not match. `DECIMAL(10,2)` stores exact decimal numbers: 10 digits total, 2 after the point (max 99,999,999.99). Arithmetic on DECIMAL is exact.', 'Alternative: store integer cents (`price_cents INT`). Either way, never FLOAT for money.'],
      c: ['key', 'DECIMAL(p,s) for money and anything that must add up exactly.'],
      add: ['dec'], o: { dec: { s: 'good' }, tbl: { s: 'hot', sub: 'improving' }, note: { t: 'price DECIMAL(10,2) NOT NULL · SUM over 1M rows → exact to the cent' } }, f: [['req', 'dec', 'good', 'prices']], d: ['+ Exact money arithmetic', '- FLOAT rounding drift'], m: ['+no', 'yes', '~400 B', '?'] },
    { tag: 'SOLUTION', n: 'Strings', h: 'VARCHAR, TEXT, utf8mb4 and collations',
      p: ['`VARCHAR(n)` stores up to n **characters** with a 1–2 byte length prefix; use realistic limits (`email VARCHAR(254)`, `sku VARCHAR(20)`). `CHAR(n)` is fixed-length (country codes `CHAR(2)`). `TEXT`/`MEDIUMTEXT` hold long text stored off-page; they cannot have defaults in older versions and need prefix lengths to be indexed.', 'Always use **utf8mb4** (real UTF-8, 4 bytes per character, emojis included); MySQL’s legacy `utf8` is actually 3-byte utf8mb3. The **collation** (e.g. `utf8mb4_0900_ai_ci`: accent- and case-insensitive) decides how strings compare and sort; use `utf8mb4_bin` or `_as_cs` where case matters (tokens, codes).'],
      c: ['warn', 'Never use MySQL’s `utf8` charset; it cannot store emojis or some CJK characters. Use utf8mb4.'],
      add: ['str'], o: { str: { s: 'good' }, note: { t: 'name VARCHAR(200) · description TEXT · CHARSET utf8mb4 COLLATE utf8mb4_0900_ai_ci → 😀 stored' } }, f: [['req', 'str', 'good', 'names, text']], m: ['no', '+no', '~400 B', '?'] },
    { tag: 'PROBLEM', n: 'Time zones', h: 'The order that happened tomorrow',
      p: ['Orders are stored in `DATETIME` using each app server’s local time. One server runs in UTC, another in London time. During summer time, an order placed at 23:30 London time is stored as `22:30` by one server and `23:30` by the other; daily revenue reports double-count or miss orders around midnight.', '`DATETIME` stores exactly what you give it, with no time zone. `TIMESTAMP` converts from the session time zone to UTC on write and back on read, but it only covers 1970–2038.'],
      c: ['warn', 'DATETIME has no time zone. Decide one (UTC) and always write it.'],
      add: ['time'], o: { time: { s: 'bad', sub: 'mixed local times' }, note: { t: 'server A writes 22:30 (UTC) · server B writes 23:30 (BST) · same moment' } }, m: ['no', 'no', '~400 B', '!yes'] },
    { tag: 'SOLUTION', n: 'UTC', h: 'Store UTC, convert at the edges',
      p: ['Rule: store instants in **UTC** using `DATETIME` (or `DATETIME(3)` for milliseconds), set the connection time zone to `+00:00` in the application, and convert to the user’s time zone only for display (`CONVERT_TZ(ordered_at, ‘+00:00’, ‘Europe/London’)` once time zone tables are loaded, or in application code). Use `DATE` for calendar dates without time (birthdays, report days).', '`TIMESTAMP` is fine for “last modified” columns with `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`, but remember its 2038 limit.'],
      c: ['tip', 'One time zone in the database (UTC). Time zones are a presentation concern.'],
      o: { time: { s: 'good', sub: 'UTC everywhere' }, note: { t: 'ordered_at DATETIME(3) NOT NULL  -- UTC · updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' } }, m: ['no', 'no', '~400 B', '+no'] },
    { tag: 'SOLUTION', n: 'ENUM & JSON', h: 'ENUM, JSON and generated columns',
      p: ['`ENUM(‘pending’,‘paid’,‘shipped’,‘cancelled’)` stores one of a fixed list compactly and rejects others (in strict mode). Adding a value later needs `ALTER TABLE`; a small lookup table with a foreign key is more flexible for lists that change. `JSON` stores validated JSON documents for genuinely variable attributes; module 10 covers querying it.', 'A **generated column** computes a value from others: `price_with_vat DECIMAL(10,2) AS (ROUND(price * 1.2, 2)) STORED`, which can then be indexed.'],
      c: ['tip', 'ENUM for small, stable sets; a lookup table for lists that business people change.'],
      o: { tbl: { s: 'good', sub: 'typed, utf8mb4, InnoDB' }, note: { t: 'status ENUM(…) NOT NULL DEFAULT ‘pending’ · attrs JSON · price_with_vat … AS (…) STORED' } }, f: [['ints', 'tbl', 'good', ''], ['dec', 'tbl', 'good', ''], ['str', 'tbl', 'good', ''], ['time', 'tbl', 'good', '']], m: ['no', 'no', '+~90 B', 'no'] },
    { tag: 'CASE', n: 'ALTER TABLE', h: 'Case: changing a table that already has data',
      p: ['`ALTER TABLE products ADD COLUMN weight_g INT UNSIGNED NULL;` In MySQL 8, many changes are **online/instant** (`ALGORITHM=INSTANT` for adding a column at the end), but others rebuild the whole table (changing a column type, some index changes), which can take hours on large tables and block writes. Specify `ALGORITHM=INSTANT` or `ALGORITHM=INPLACE, LOCK=NONE` so MySQL errors instead of silently choosing a blocking copy.', 'For big production tables, teams use tools like gh-ost or pt-online-schema-change, and Liquibase/Flyway or Alembic to version changes (modules 12 and 13).'],
      c: ['warn', 'Test ALTERs on production-sized data. Ask for ALGORITHM=INSTANT/INPLACE so a blocking rebuild fails fast.'],
      o: { note: { t: 'ALTER TABLE products ADD COLUMN weight_g INT UNSIGNED NULL, ALGORITHM=INSTANT;' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: types and CREATE TABLE',
      table: [['Data', 'MySQL type'], ['Ids (busy tables)', 'BIGINT UNSIGNED AUTO_INCREMENT'], ['Counts', 'INT / INT UNSIGNED'], ['Money', 'DECIMAL(10,2) or integer cents'], ['Short text', 'VARCHAR(n), utf8mb4'], ['Long text', 'TEXT / MEDIUMTEXT'], ['Instants', 'DATETIME(3) in UTC'], ['Calendar dates', 'DATE'], ['Flags', 'BOOLEAN (= TINYINT(1))'], ['Fixed small sets', 'ENUM or lookup table'], ['Variable attributes', 'JSON']],
      c: ['tip', 'Next: keys and constraints, the rules that keep data correct.'],
      o: { note: { t: 'Specific types = cheaper storage + fewer bad rows.' } }, m: ['no', 'no', '~90 B', 'no'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE products (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sku             VARCHAR(20)  NOT NULL,
  name            VARCHAR(200) NOT NULL,
  description     TEXT NULL,
  category        ENUM('furniture','lighting','electronics','decor') NOT NULL,
  price           DECIMAL(10,2) NOT NULL,
  stock           INT UNSIGNED NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  attrs           JSON NULL,
  price_with_vat  DECIMAL(10,2) AS (ROUND(price * 1.20, 2)) STORED,
  created_at      DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- FLOAT vs DECIMAL
SELECT CAST(0.1 AS DOUBLE) + CAST(0.2 AS DOUBLE)  AS float_sum,     -- 0.30000000000000004
       CAST(0.1 AS DECIMAL(10,2)) + CAST(0.2 AS DECIMAL(10,2)) AS dec_sum;   -- 0.30

-- Emoji needs utf8mb4
INSERT INTO products (sku, name, category, price) VALUES ('MUG-0008', 'Mug 😀', 'decor', 9.50);

-- Session in UTC for consistent DATETIME values
SET time_zone = '+00:00';

-- Online-friendly change (fails instead of silently copying the table)
ALTER TABLE products ADD COLUMN weight_g INT UNSIGNED NULL, ALGORITHM=INSTANT;

SHOW CREATE TABLE products\\G` },
  quiz: [
    ['Which type should store prices?', ['FLOAT', 'DECIMAL(10,2) (or integer cents)', 'VARCHAR(20)'], 1, 'Binary floats cannot represent most decimal fractions exactly.'],
    ['Why use utf8mb4 instead of utf8 in MySQL?', ['Faster', 'MySQL’s utf8 is 3-byte and cannot store emojis and some characters', 'utf8 is deprecated syntax only'], 1, 'utf8mb4 is real UTF-8.'],
    ['What does INT(11) limit in MySQL?', ['Values to 11 digits', 'Nothing; it is a deprecated display width', 'Storage to 11 bytes'], 1, 'INT is always 4 bytes.'],
  ],
},

'constraints-keys': {
  min: 15,
  learn: ['Choose primary keys: surrogate AUTO_INCREMENT vs natural keys', 'Enforce uniqueness, NOT NULL and CHECK constraints', 'Create foreign keys and choose ON DELETE / ON UPDATE actions', 'Understand how InnoDB uses the primary key to store rows', 'Name constraints so errors are readable', 'Know when constraints are worth their cost'],
  met: ['Orphan rows', 'Duplicate emails', 'Invalid values', 'Bugs caught by DB'],
  nodes: {
    cust: { k: 'db', x: 160, y: 120, l: 'customers', i: 'db', sub: 'PK id · UNIQUE email', w: 200 },
    ord: { k: 'db', x: 500, y: 120, l: 'orders', i: 'db', sub: 'FK customer_id', w: 180 },
    items: { k: 'db', x: 840, y: 120, l: 'order_items', i: 'db', sub: 'PK (order_id, product_id)', w: 230 },
    rules: { k: 'chips', x: 500, y: 300, w: 420, l: 'CONSTRAINTS', c: ['PRIMARY KEY', 'UNIQUE', 'NOT NULL', 'CHECK', 'FOREIGN KEY'] },
    app: { x: 160, y: 330, l: 'Three apps', i: 'code', sub: 'web, admin, import job', w: 200 },
    note: { k: 'text', x: 500, y: 450, w: 620, l: 'ERROR', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Checks in code', h: 'Rules enforced only in application code',
      p: ['The web shop checks that emails are unique and that orders reference real customers, in Python. But an admin tool and a nightly CSV import also write to the database, and they skip those checks. A year later there are 312 duplicate customer emails, 48 orders pointing at deleted customers (“orphans”), and some order items with quantity −3.', 'Every application, script and person with write access is a chance to break a rule that only lives in one codebase.'],
      c: ['key', 'Rules that must always hold belong in the database, where no writer can skip them.'],
      show: ['cust', 'ord', 'items', 'app', 'note'], o: { ord: { s: 'bad', sub: '48 orphans' }, cust: { s: 'bad', sub: '312 duplicate emails' }, items: { s: 'bad', sub: 'qty = -3' }, note: { t: 'Checks lived only in the web app; the import job bypassed them' } }, f: [['app', 'cust', 'bad', 'unchecked writes'], ['app', 'ord', 'bad', '']], m: ['!48', '!312', '!yes', '!0'] },
    { tag: 'CONCEPT', n: 'Primary key', h: 'Primary keys and how InnoDB stores rows',
      p: ['A **primary key** uniquely identifies each row, is never NULL, and should never change. In InnoDB the table **is** a B-tree ordered by the primary key (a clustered index): rows are physically stored in PK order, and every secondary index stores the PK to find the row.', 'So keep PKs small and increasing: `BIGINT UNSIGNED AUTO_INCREMENT` inserts at the end of the tree. Random UUIDv4 strings as PKs cause page splits and bloated secondary indexes; if you need UUIDs, store them as `BINARY(16)` and prefer time-ordered variants (UUIDv7).'],
      c: ['tip', 'Small, immutable, increasing primary keys keep InnoDB fast.'],
      add: ['rules'], o: { rules: { hl: [0] }, cust: { s: '' }, note: { t: 'id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY  -- rows clustered by id' } } },
    { tag: 'CONCEPT', n: 'Surrogate vs natural', h: 'Surrogate keys vs natural keys',
      p: ['A **natural key** comes from the data (email, ISBN, country code). A **surrogate key** is a meaningless generated id. Natural keys change in real life (people change emails), can be long, and may leak data in URLs; surrogate keys never change. The usual design: a surrogate PK (`id`) **plus** a UNIQUE constraint on the natural key (`email`), so you get stable references and enforced uniqueness.', 'Join tables often use a **composite** PK: `order_items PRIMARY KEY (order_id, product_id)`, which also prevents the same product appearing twice in one order.'],
      c: ['key', 'Surrogate id as PK + UNIQUE on the natural identifier is the common, robust pattern.'],
      o: { items: { s: 'good', sub: 'PK (order_id, product_id)' }, note: { t: 'customers: id PK + UNIQUE(email) · order_items: PRIMARY KEY (order_id, product_id)' } } },
    { tag: 'THEORY', n: 'Integrity theory', h: 'Theory: entity, referential and domain integrity',
      p: ['Relational theory names three kinds of integrity rules that a database should enforce itself. **Entity integrity**: every row is identifiable, so the primary key is unique and never NULL. **Referential integrity**: every foreign key value either matches an existing primary key in the referenced table or is NULL; no order may point at customer 99 if customer 99 does not exist. **Domain integrity**: every value belongs to its column’s domain, enforced by types, NOT NULL, CHECK and ENUM.',
        'A fourth category, sometimes called **business rules** or semantic integrity, covers everything else: “an order cannot ship before it is paid”, “a discount is at most 30%”. Simple ones fit in CHECK constraints (enforced since MySQL 8.0.16; earlier versions parsed and ignored them!). Rules that span rows or tables need triggers, transactions in application code, or careful design.',
        'Why push rules into the database instead of the application? Because the database is the only place every writer passes through: the web app, the admin script, the data import, the hotfix someone runs by hand at 2 a.m. A rule in one application protects only that application. A constraint protects the data from all of them, and it documents the rule in the schema where the next developer will find it.'],
      c: ['key', 'Entity integrity (PK), referential integrity (FK), domain integrity (types, NOT NULL, CHECK).'],
      table: [['Integrity', 'Rule', 'Enforced by'], ['Entity', 'every row identifiable', 'PRIMARY KEY'], ['Referential', 'no orphans', 'FOREIGN KEY'], ['Domain', 'values in range', 'types, NOT NULL, CHECK'], ['Business', 'app-specific rules', 'CHECK, triggers, code']],
      o: { note: { t: 'PK → entity integrity · FK → referential integrity · types/CHECK → domain integrity' } } },
    { tag: 'SOLUTION', n: 'UNIQUE/NOT NULL/CHECK', h: 'UNIQUE, NOT NULL and CHECK',
      p: ['`UNIQUE KEY uq_customers_email (email)` rejects a second identical email with error 1062. Note that UNIQUE allows multiple NULLs. `NOT NULL` makes a value mandatory; default to NOT NULL and allow NULL only when “unknown” is a real state. `CHECK (qty > 0)` and `CHECK (price >= 0)` are **enforced** since MySQL 8.0.16 (older versions parsed and ignored them).', 'Also enable strict SQL mode (`STRICT_TRANS_TABLES`, the default in 8.0) so MySQL rejects out-of-range values and invalid dates instead of silently truncating them.'],
      c: ['warn', 'CHECK constraints are only enforced in MySQL 8.0.16+. On older servers they are silently ignored.'],
      o: { rules: { hl: [0, 1, 2, 3] }, cust: { s: 'good', sub: 'UNIQUE email' }, items: { s: 'good', sub: 'CHECK qty > 0' }, note: { t: 'ERROR 3819 (HY000): Check constraint ‘ck_items_qty’ is violated.' } }, f: [['app', 'cust', 'good', 'rejected dup'], ['app', 'items', 'good', 'rejected -3']], d: ['+ Duplicates and invalid values rejected for every writer'], m: ['48', '+0', '+no', '+2'] },
    { tag: 'SOLUTION', n: 'Foreign keys', h: 'Foreign keys: no more orphans',
      p: ['`CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id)` makes InnoDB reject an order for a non-existent customer (error 1452) and reject deleting a customer who still has orders (error 1451). InnoDB requires an index on the referencing column and creates one automatically if missing.', 'Foreign keys document relationships too: tools draw ER diagrams from them, and new developers see how tables connect.'],
      c: ['key', 'A foreign key guarantees every reference points at a real row.'],
      o: { ord: { s: 'good', sub: 'FK → customers(id)' }, rules: { hl: [0, 1, 2, 3, 4] }, note: { t: 'ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails' } }, f: [['ord', 'cust', 'good', 'customer_id → id'], ['items', 'ord', 'good', 'order_id → id']], m: ['+0', '0', 'no', '+3'] },
    { tag: 'CONCEPT', n: 'FK actions', h: 'ON DELETE and ON UPDATE actions',
      p: ['What should happen to children when a parent is deleted? `RESTRICT`/`NO ACTION` (default): refuse while children exist. `CASCADE`: delete the children too, right for `order_items` when an order is deleted. `SET NULL`: keep the child, clear the reference (the column must be nullable), e.g. `products.supplier_id` when a supplier is removed.', 'Choose per relationship. CASCADE on `customers → orders` would wipe order history when a customer is deleted, which accounting will not appreciate; usually you soft-delete customers instead.'],
      c: ['warn', 'ON DELETE CASCADE is powerful and silent. Use it only where children truly have no life without the parent.'],
      o: { items: { sub: 'ON DELETE CASCADE from orders' }, ord: { sub: 'ON DELETE RESTRICT from customers' }, note: { t: 'order_items → orders: CASCADE · orders → customers: RESTRICT · products → suppliers: SET NULL' } } },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Trade-off: what constraints cost',
      p: ['Each UNIQUE constraint and foreign key needs an index and a check on every write: a little slower inserts, and locks on parent rows during child inserts. Some very large or sharded systems drop foreign keys for write throughput or because data spans databases (Vitess/PlanetScale historically), and enforce relationships in application code and background checks.', 'For almost every application, the safety is worth far more than the cost. Start with constraints; remove one only with a measured reason.'],
      c: ['tip', 'Default to full constraints. Removing them is an optimisation that needs evidence.'],
      o: { note: { t: 'constraint check per insert: microseconds · cleaning 312 duplicates: weeks' } } },
    { tag: 'CONCEPT', n: 'Indexes behind keys', h: 'Every key is also an index',
      p: ['In InnoDB, declaring a key always creates an index. The **PRIMARY KEY** is the clustered index: the table’s rows are physically stored in primary key order inside a B-tree. Each **UNIQUE** constraint creates a unique secondary index, which is how MySQL checks uniqueness quickly on every insert. A **FOREIGN KEY** requires an index on the referencing column, and MySQL creates one automatically if none exists, because every delete of a parent must quickly find its children.',
        'This has consequences. Constraints speed up the lookups they imply (finding a customer’s orders uses the FK index), but every index must be updated on every INSERT, UPDATE of the indexed columns and DELETE. A table with a primary key, two unique keys and three foreign keys maintains six B-trees per insert.',
        'Two practical rules follow. First, keep primary keys short and ever-increasing (an AUTO_INCREMENT INT or BIGINT): new rows append at the end of the clustered index instead of splitting pages in the middle, which random UUIDv4 keys do. Second, when you load millions of rows, it can be faster to load first and add secondary indexes afterwards, but never skip the constraints in production for speed; validate them as part of the load.'],
      c: ['tip', 'PRIMARY KEY = clustered index, UNIQUE = unique index, FOREIGN KEY needs an index on the child column.'],
      o: { note: { t: 'PK (clustered B-tree) + UNIQUE(email) index + FK index on orders.customer_id' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: keys and constraints',
      table: [['Constraint', 'Guarantees'], ['PRIMARY KEY', 'Unique, not null, clusters rows in InnoDB'], ['AUTO_INCREMENT', 'Generated increasing ids'], ['UNIQUE', 'No duplicates (NULLs allowed)'], ['NOT NULL', 'Value required'], ['CHECK (8.0.16+)', 'Row-level rule'], ['FOREIGN KEY', 'References exist'], ['ON DELETE', 'RESTRICT / CASCADE / SET NULL']],
      c: ['tip', 'Next: INSERT, UPDATE and DELETE.'],
      o: { cust: { s: 'good' }, ord: { s: 'good' }, items: { s: 'good' }, note: { t: 'Name constraints: ck_, uq_, fk_ make errors self-explanatory.' } }, m: ['0', '0', 'no', '3'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE customers (
  id     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email  VARCHAR(254) NOT NULL,
  name   VARCHAR(100) NOT NULL,
  CONSTRAINT uq_customers_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE orders (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id  BIGINT UNSIGNED NOT NULL,
  ordered_at   DATETIME(3) NOT NULL,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
    REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE order_items (
  order_id    BIGINT UNSIGNED NOT NULL,
  product_id  BIGINT UNSIGNED NOT NULL,
  qty         INT NOT NULL,
  unit_price  DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT ck_items_qty   CHECK (qty > 0),
  CONSTRAINT ck_items_price CHECK (unit_price >= 0),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO customers (email, name) VALUES ('ada@example.com', 'Ada');
INSERT INTO customers (email, name) VALUES ('ada@example.com', 'Ada again');
-- ERROR 1062 (23000): Duplicate entry 'ada@example.com' for key 'customers.uq_customers_email'

INSERT INTO orders (customer_id, ordered_at) VALUES (999, UTC_TIMESTAMP(3));
-- ERROR 1452 (23000): ... a foreign key constraint fails (fk_orders_customer)

INSERT INTO orders (customer_id, ordered_at) VALUES (1, UTC_TIMESTAMP(3));
INSERT INTO order_items VALUES (1, 7, -3, 10.00);
-- ERROR 3819 (HY000): Check constraint 'ck_items_qty' is violated.

DELETE FROM customers WHERE id = 1;
-- ERROR 1451 (23000): Cannot delete or update a parent row (orders still reference it)
DELETE FROM orders WHERE id = 1;          -- its order_items are deleted by CASCADE

SELECT @@sql_mode;                        -- should include STRICT_TRANS_TABLES` },
  quiz: [
    ['Why add constraints in the database rather than only in application code?', ['Faster queries', 'Every writer (apps, scripts, admins) is checked', 'They are required by SQL'], 1, 'Code-only rules are bypassed by other writers.'],
    ['What does ON DELETE CASCADE on order_items(order_id) do when an order is deleted?', ['Refuses the delete', 'Deletes its order items too', 'Sets order_id to NULL'], 1, 'Children are deleted with the parent.'],
    ['Why prefer small increasing primary keys in InnoDB?', ['Easier to read', 'Rows are clustered by PK; increasing keys append without page splits and keep secondary indexes small', 'MySQL requires it'], 1, 'Random keys fragment the clustered index.'],
  ],
},

'insert-update-delete': {
  min: 15,
  learn: ['Insert one, many, and selected rows', 'Get generated ids with LAST_INSERT_ID()', 'Upsert with INSERT … ON DUPLICATE KEY UPDATE (and know REPLACE’s danger)', 'Update and delete safely with WHERE, LIMIT and preview SELECTs', 'Use multi-table UPDATE and DELETE with joins', 'Protect yourself with transactions and safe-updates mode'],
  met: ['Rows affected', 'Round trips', 'Accidental full-table changes', 'Reversible'],
  nodes: {
    dev: { k: 'user', x: 100, y: 120, n: 1, l: 'Developer', sub: 'mysql> …' },
    ins: { x: 380, y: 60, l: 'INSERT', i: 'code', sub: 'add rows', w: 160 },
    upd: { x: 380, y: 180, l: 'UPDATE', i: 'gear', sub: 'change rows', w: 160 },
    del: { x: 380, y: 300, l: 'DELETE', i: 'x', sub: 'remove rows', w: 160 },
    tbl: { k: 'db', x: 720, y: 180, l: 'products', i: 'db', sub: '50,000 rows', w: 200 },
    note: { k: 'text', x: 470, y: 440, w: 620, l: 'STATEMENT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Monday morning', h: 'The UPDATE without a WHERE',
      p: ['A developer wants to fix one product’s price and types `UPDATE products SET price = 9.99;` into a production console, then presses Enter before adding the WHERE clause. With autocommit on, all 50,000 products now cost 9.99, instantly and permanently. Orders start flowing in at the wrong price.', 'Changing data is easy in SQL, which is exactly why it needs habits: preview, scope, transaction, verify.'],
      c: ['warn', 'An UPDATE or DELETE without WHERE changes every row. With autocommit, it is committed immediately.'],
      show: ['dev', 'upd', 'tbl', 'note'], o: { tbl: { s: 'bad', sub: '50,000 rows → 9.99' }, upd: { s: 'bad' }, note: { t: 'UPDATE products SET price = 9.99;  -- Query OK, 50000 rows affected' } }, f: [['dev', 'upd', 'bad', 'no WHERE'], ['upd', 'tbl', 'bad', 'all rows']], m: ['!50,000', '1', '!1', '!no'] },
    { tag: 'SOLUTION', n: 'INSERT', h: 'INSERT: one row, many rows, selected rows',
      p: ['`INSERT INTO products (sku, name, category, price) VALUES (‘MUG-8’, ‘Mug’, ‘decor’, 9.50);` Always list columns: the statement keeps working when columns are added. Insert many rows in **one** statement with multiple VALUES tuples: one round trip and one transaction instead of hundreds.', '`INSERT INTO archive_orders SELECT * FROM orders WHERE ordered_at < ‘2024-01-01’;` copies rows from a query. After inserting into a table with AUTO_INCREMENT, `SELECT LAST_INSERT_ID();` returns the generated id for **your** connection (for a multi-row insert, the id of the first row).'],
      c: ['tip', 'Batch inserts: 1 statement with 500 rows is far faster than 500 statements.'],
      add: ['ins'], o: { ins: { s: 'good' }, upd: { s: '' }, tbl: { s: '' }, note: { t: 'INSERT INTO products (sku, name, category, price) VALUES (…), (…), (…);  SELECT LAST_INSERT_ID();' } }, f: [['dev', 'ins', 'acc2', ''], ['ins', 'tbl', 'good', '3 rows, 1 trip']], m: ['3', '+1', '1', 'no'] },
    { tag: 'SOLUTION', n: 'Upsert', h: 'Upserts: ON DUPLICATE KEY UPDATE',
      p: ['Syncing a supplier catalogue: insert new SKUs, update existing ones. `INSERT INTO products (sku, name, price) VALUES (...) ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price);` (MySQL 8.0.20+ prefers a row alias: `VALUES (...) AS new ON DUPLICATE KEY UPDATE price = new.price`). It triggers on any PRIMARY or UNIQUE key conflict.', '`INSERT IGNORE` skips conflicting rows (and downgrades some errors to warnings, so use it carefully). Avoid `REPLACE`: on conflict it **deletes** the old row and inserts a new one, which fires delete triggers, can cascade-delete children, and resets columns you did not provide.'],
      c: ['warn', 'REPLACE = DELETE + INSERT. With ON DELETE CASCADE it can silently delete child rows.'],
      o: { ins: { sub: 'ON DUPLICATE KEY UPDATE' }, note: { t: 'INSERT … VALUES (‘DSK-1’, ‘Desk’, 479) AS new ON DUPLICATE KEY UPDATE price = new.price;' } } },
    { tag: 'THEORY', n: 'What a write does', h: 'Theory: what one UPDATE does inside InnoDB',
      p: ['An UPDATE looks like one line, but InnoDB does a lot of work to make it safe. It first **finds** the rows (using an index if the WHERE allows, otherwise scanning), then takes an **exclusive row lock** on each row it changes so no other transaction can change them at the same time. Before modifying a row it writes the old version to the **undo log**, so the change can be rolled back and so other transactions can still read the old version (MVCC, module 09).',
        'The change itself is made to the page in memory (the buffer pool) and described in the **redo log**. At COMMIT, InnoDB makes sure the redo log is flushed to disk (with the default `innodb_flush_log_at_trx_commit = 1`). The modified data page is written to the data file later, in the background. If the server crashes after COMMIT but before that page write, recovery replays the redo log. This **write-ahead logging** is what makes COMMIT both durable and fast.',
        'Two consequences matter for you. First, a huge UPDATE or DELETE produces huge undo and redo logs, holds many locks for a long time and makes replicas lag, which is why large changes are done in batches of a few thousand rows. Second, an UPDATE whose WHERE cannot use an index may lock far more rows than it changes, because InnoDB locks the rows it scans.'],
      c: ['key', 'Each write: find rows → lock them → save old version (undo) → change page → log change (redo) → COMMIT flushes the log.'],
      o: { note: { t: 'UPDATE → row locks → undo log (old version) → buffer pool page → redo log → COMMIT (fsync)' } } },
    { tag: 'SOLUTION', n: 'Safe UPDATE', h: 'UPDATE safely: preview, scope, verify',
      p: ['Habit: first run a `SELECT` with the exact WHERE clause to see which rows will change (`SELECT id, price FROM products WHERE sku = ‘DSK-1’;`), then run the UPDATE with the same WHERE, then check “rows affected” matches what you expected. Expressions can use the old value: `SET stock = stock - 1`, `SET price = ROUND(price * 0.9, 2)`.', 'MySQL’s `--safe-updates` mode (`SET SQL_SAFE_UPDATES = 1`, default in MySQL Workbench) refuses UPDATE/DELETE without a key-based WHERE or LIMIT; enable it in interactive sessions.'],
      c: ['tip', 'Write the WHERE first. Preview with SELECT. Compare the rows-affected count.'],
      o: { upd: { s: 'good', sub: 'WHERE sku = ‘DSK-1’' }, tbl: { s: 'good', sub: '1 row changed' }, note: { t: 'SET SQL_SAFE_UPDATES = 1;  UPDATE products SET price = 449 WHERE sku = ‘DSK-1’;  -- 1 row affected' } }, f: [['dev', 'upd', 'acc2', 'scoped'], ['upd', 'tbl', 'good', '1 row']], d: ['+ Preview before changing', '+ Safe-updates guard in consoles'], m: ['+1', '1', '+0', 'no'] },
    { tag: 'SOLUTION', n: 'Transactions', h: 'Wrap risky changes in a transaction',
      p: ['`START TRANSACTION; UPDATE ...; SELECT ... (check); COMMIT;` or `ROLLBACK;` if the check looks wrong. Until COMMIT, other sessions do not see your change (under InnoDB’s default isolation), and ROLLBACK restores everything. Had the Monday developer done this, the mistake would have cost one ROLLBACK.', 'Keep such transactions short: InnoDB holds row locks on changed rows until commit, blocking other writers.'],
      c: ['key', 'For manual data fixes: START TRANSACTION → change → verify → COMMIT or ROLLBACK.'],
      o: { upd: { sub: 'inside a transaction' }, note: { t: 'START TRANSACTION; UPDATE products SET price = 9.99; -- 50000 rows?!  ROLLBACK;' } }, m: ['1', '1', '0', '+yes'] },
    { tag: 'SOLUTION', n: 'DELETE', h: 'DELETE, multi-table changes and batches',
      p: ['`DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP();` removes rows (and fires ON DELETE actions). MySQL supports **multi-table** statements: `UPDATE products p JOIN price_updates u ON u.sku = p.sku SET p.price = u.price;` and `DELETE oi FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = ‘cancelled’;`.', 'Deleting millions of rows in one statement creates a huge transaction, long locks and replication lag. Delete in batches: `DELETE FROM logs WHERE created_at < ... LIMIT 10000;` repeated until 0 rows. `TRUNCATE TABLE` empties a table instantly but is DDL: no WHERE, no rollback.'],
      c: ['tip', 'Large deletes: batches of thousands with LIMIT, not one giant statement.'],
      add: ['del'], o: { del: { s: 'good', sub: 'LIMIT 10000 batches' }, note: { t: 'DELETE FROM logs WHERE created_at < ‘2025-01-01’ LIMIT 10000;  -- repeat until 0 rows' } }, f: [['dev', 'del', 'acc2', 'batches'], ['del', 'tbl', 'good', '']] },
    { tag: 'TRADE-OFF', n: 'Soft delete', h: 'Trade-off: delete or soft-delete?',
      p: ['Physically deleting rows is simple and keeps tables small. **Soft delete** (`deleted_at DATETIME NULL`, set instead of deleting) keeps history, allows undo and preserves references from old orders, but every query must filter `WHERE deleted_at IS NULL`, and unique constraints must account for deleted rows (MySQL has no partial indexes; a common trick is a generated column used in the unique key).', 'Privacy laws can require real deletion of personal data, so soft delete is not always an option.'],
      c: ['warn', 'Soft delete means every query, view and report must remember the filter.'],
      o: { note: { t: 'UPDATE customers SET deleted_at = UTC_TIMESTAMP() WHERE id = 42;  -- vs DELETE' } } },
    { tag: 'CONCEPT', n: 'Sets, not loops', h: 'Think in sets: one statement instead of a loop',
      p: ['A common beginner pattern is a loop in application code: read all products, and for each one send `UPDATE products SET price = … WHERE id = ?`. With 10,000 products that is 10,000 network round trips, 10,000 statements to parse and 10,000 small transactions. SQL is a **set-based** language: one statement can describe the change for every row at once, `UPDATE products SET price = ROUND(price * 1.05, 2) WHERE category = ‘electronics’;`.',
        'Set-based statements also handle derived changes. Copy data with `INSERT INTO archive_orders SELECT * FROM orders WHERE ordered_at < ‘2024-01-01’;`. Update from another table with a join: `UPDATE order_items oi JOIN products p ON p.id = oi.product_id SET oi.unit_price = p.price WHERE oi.unit_price IS NULL;`. Delete with a join or a semi-join: `DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE disabled = 1);`.',
        'The database can optimise one set statement as a whole (choose an index once, sort once, log efficiently) in a way it never can for thousands of independent statements. Loop only when each row truly needs outside logic, and then batch: multi-row INSERT … VALUES (…), (…), and prepared statements executed in a transaction.'],
      c: ['tip', 'If you are writing a loop that sends one UPDATE per row, look for the single set-based statement.'],
      o: { note: { t: 'loop: 10,000 × UPDATE … WHERE id = ? → set: 1 × UPDATE … WHERE category = ‘electronics’' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: changing data',
      table: [['Task', 'MySQL'], ['Insert many', 'One INSERT with multiple VALUES'], ['Generated id', 'LAST_INSERT_ID()'], ['Upsert', 'ON DUPLICATE KEY UPDATE (avoid REPLACE)'], ['Update safely', 'Preview SELECT, same WHERE, check count'], ['Guard', 'SQL_SAFE_UPDATES = 1, transactions'], ['Join updates', 'UPDATE a JOIN b … SET'], ['Big deletes', 'Batches with LIMIT'], ['Empty table', 'TRUNCATE (DDL, no rollback)']],
      c: ['tip', 'Next: NULL and three-valued logic.'],
      o: { tbl: { s: 'good' }, note: { t: 'Preview → scope → transaction → verify.' } }, m: ['1', '1', '0', 'yes'] },
  ],
  code: { title: 'SQL', src: `-- Multi-row insert, listing columns
INSERT INTO products (sku, name, category, price) VALUES
  ('MUG-0008', 'Mug', 'decor', 9.50),
  ('PEN-0009', 'Pen', 'decor', 2.00);
SELECT LAST_INSERT_ID();                       -- id of the first inserted row

-- Upsert (MySQL 8.0.20+ row alias syntax)
INSERT INTO products (sku, name, category, price)
VALUES ('DSK-0001', 'Standing desk', 'furniture', 479.00) AS new
ON DUPLICATE KEY UPDATE name = new.name, price = new.price;

-- Safe update routine
SET SQL_SAFE_UPDATES = 1;
START TRANSACTION;
SELECT id, sku, price FROM products WHERE category = 'electronics';      -- preview
UPDATE products SET price = ROUND(price * 0.9, 2) WHERE category = 'electronics';
SELECT ROW_COUNT();                                                      -- rows changed
SELECT id, sku, price FROM products WHERE category = 'electronics';      -- verify
COMMIT;   -- or ROLLBACK;

-- Multi-table update from a staging table
UPDATE products AS p
JOIN price_updates AS u ON u.sku = p.sku
SET p.price = u.new_price;

-- Multi-table delete: items of cancelled orders
DELETE oi
FROM order_items AS oi
JOIN orders AS o ON o.id = oi.order_id
WHERE o.status = 'cancelled';

-- Large purge in batches (repeat until 0 rows affected)
DELETE FROM audit_log WHERE created_at < '2024-01-01' ORDER BY id LIMIT 10000;` },
  quiz: [
    ['Why avoid REPLACE INTO for upserts?', ['It is slow', 'On conflict it deletes the old row and inserts a new one, firing deletes/cascades and losing unspecified columns', 'It is not MySQL syntax'], 1, 'Use INSERT … ON DUPLICATE KEY UPDATE.'],
    ['What does SQL_SAFE_UPDATES = 1 prevent?', ['All updates', 'UPDATE/DELETE without a key-based WHERE or LIMIT', 'Transactions'], 1, 'It guards against accidental full-table changes.'],
    ['How should you delete 20 million old rows?', ['One DELETE statement', 'Repeated DELETE … LIMIT batches', 'DROP DATABASE'], 1, 'Small transactions avoid long locks and replication lag.'],
  ],
},

'null-logic': {
  min: 14,
  learn: ['Explain what NULL means: unknown or not applicable', 'Use three-valued logic: TRUE, FALSE, UNKNOWN', 'Test NULL with IS NULL, IS NOT NULL and <=>', 'Replace NULLs with COALESCE and IFNULL', 'Avoid the NOT IN with NULL trap', 'Know how NULL behaves in aggregates, sorting and UNIQUE'],
  met: ['Rows silently lost', 'Wrong counts', 'NOT IN bugs', 'NULL-safe queries'],
  nodes: {
    cust: { k: 'chips', x: 220, y: 120, w: 360, l: 'customers.email', c: ['ada@…', 'grace@…', 'NULL', 'kj@…', 'NULL'] },
    logic: { x: 640, y: 120, l: 'Three-valued logic', i: 'scale', sub: 'TRUE · FALSE · UNKNOWN', w: 240 },
    where: { x: 640, y: 280, l: 'WHERE', i: 'filter', sub: 'keeps TRUE only', w: 170 },
    out: { k: 'chips', x: 220, y: 300, w: 320, l: 'RESULT', c: [] },
    note: { k: 'text', x: 460, y: 440, w: 620, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Missing values', h: 'Two customers have no email',
      p: ['Some customers signed up by phone, so `customers.email` is `NULL` for them. NULL is not an empty string and not zero: it means “unknown” or “does not apply”. A marketing query `SELECT name FROM customers WHERE email <> ‘ada@example.com’` is supposed to return everyone except Ada, but the two phone customers are missing from the result.', 'Nothing errored. Rows simply vanished. That is the typical NULL bug.'],
      c: ['key', 'NULL means unknown. Comparing anything with unknown gives unknown, not true or false.'],
      show: ['cust', 'note'], o: { cust: { bad: [2, 4] }, note: { t: 'WHERE email <> ‘ada@example.com’ → 2 rows, expected 4' } }, m: ['!2', '?', '?', '!no'] },
    { tag: 'CONCEPT', n: 'Three values', h: 'TRUE, FALSE and UNKNOWN',
      p: ['SQL uses **three-valued logic**. Any comparison with NULL (`NULL = 1`, `NULL <> ‘x’`, even `NULL = NULL`) yields **UNKNOWN**. `AND`/`OR` extend naturally: `FALSE AND UNKNOWN` = FALSE, `TRUE AND UNKNOWN` = UNKNOWN, `TRUE OR UNKNOWN` = TRUE, `NOT UNKNOWN` = UNKNOWN.', '**WHERE keeps only rows where the condition is TRUE.** Rows where it is UNKNOWN are discarded exactly like FALSE. That is why the phone customers disappeared: “is unknown different from ada@…?” → unknown → dropped.'],
      c: ['key', 'WHERE, ON and HAVING keep TRUE only. UNKNOWN is silently filtered out.'],
      add: ['logic', 'where'], o: { logic: { s: 'good' }, note: { t: 'NULL = NULL → UNKNOWN · TRUE AND UNKNOWN → UNKNOWN · TRUE OR UNKNOWN → TRUE' } }, f: [['cust', 'logic', 'good', 'compare'], ['logic', 'where', 'good', 'TRUE only']] },
    { tag: 'THEORY', n: 'Truth tables', h: 'Theory: the three-valued truth tables',
      p: ['SQL uses **three-valued logic** because NULL means “unknown or missing”, and a comparison with an unknown value has an unknown result. `NULL = 5` is UNKNOWN; so is `NULL = NULL` (two unknown values are not known to be equal) and `NULL <> 5`. Arithmetic with NULL gives NULL: `price + NULL` is NULL.',
        'AND and OR follow the rule “if the known parts already decide the answer, use it; otherwise the result is unknown”. `FALSE AND UNKNOWN` is FALSE (one false makes AND false whatever the unknown is). `TRUE OR UNKNOWN` is TRUE. But `TRUE AND UNKNOWN` and `FALSE OR UNKNOWN` stay UNKNOWN. `NOT UNKNOWN` is UNKNOWN, which is why negating a condition does not give you the rows it rejected: rows with NULL were rejected by both.',
        'The practical consequence: for any condition c, the rows WHERE c returns plus the rows WHERE NOT c returns do **not** always add up to the whole table. The missing rows are those where c is UNKNOWN. When you need complete partitions, handle NULL explicitly: `WHERE c OR c IS NULL`, or use the NULL-safe equality `<=>` that MySQL offers (`NULL <=> NULL` is TRUE; standard SQL spells it `IS NOT DISTINCT FROM`).'],
      c: ['warn', 'WHERE c and WHERE NOT c together can miss rows: the ones where c is UNKNOWN.'],
      table: [['a', 'b', 'a AND b', 'a OR b'], ['TRUE', 'UNKNOWN', 'UNKNOWN', 'TRUE'], ['FALSE', 'UNKNOWN', 'FALSE', 'UNKNOWN'], ['UNKNOWN', 'UNKNOWN', 'UNKNOWN', 'UNKNOWN']],
      o: { note: { t: 'NULL = NULL → UNKNOWN · NULL <=> NULL → TRUE (MySQL) · IS NOT DISTINCT FROM (standard)' } } },
    { tag: 'SOLUTION', n: 'IS NULL', h: 'Testing for NULL',
      p: ['`IS NULL` and `IS NOT NULL` return TRUE/FALSE, never UNKNOWN: `WHERE email IS NULL` finds the phone customers. To include them in the earlier query: `WHERE email <> ‘ada@example.com’ OR email IS NULL`.', 'MySQL also has the **NULL-safe equality** operator `<=>`: `NULL <=> NULL` is TRUE (1), `NULL <=> ‘x’` is FALSE (0). The standard spelling is `IS NOT DISTINCT FROM` (MySQL does not support it; PostgreSQL does). `NOT (email <=> ‘ada@example.com’)` keeps everyone but Ada, NULLs included.'],
      c: ['tip', 'In MySQL, `a <=> b` compares safely when either side may be NULL.'],
      add: ['out'], o: { out: { c: ['Grace', 'Katherine', 'Margaret (NULL)', 'Linus (NULL)'], hl: [2, 3] }, cust: { bad: [], hl: [2, 4] }, note: { t: 'WHERE NOT (email <=> ‘ada@example.com’)  → 4 rows' } }, f: [['where', 'out', 'good', '4 rows']], m: ['+0', '?', '?', '+yes'] },
    { tag: 'SOLUTION', n: 'COALESCE', h: 'Replacing NULLs: COALESCE and IFNULL',
      p: ['`COALESCE(a, b, c)` returns the first non-NULL argument (standard SQL); `IFNULL(a, b)` is MySQL’s two-argument version. Use them for display and arithmetic: `COALESCE(email, ‘(no email)’)`, `price * COALESCE(discount, 0)`. Any arithmetic with NULL is NULL: `10 + NULL` = NULL, so a missing discount would otherwise erase the whole total.', '`NULLIF(a, b)` does the reverse, returning NULL when a = b, handy to avoid division by zero: `revenue / NULLIF(orders, 0)`.'],
      c: ['warn', 'NULL propagates through arithmetic and CONCAT(): one NULL makes the whole result NULL. (CONCAT_WS skips NULLs.)'],
      o: { note: { t: 'COALESCE(email, ‘(no email)’) · total * (1 - COALESCE(discount, 0)) · revenue / NULLIF(orders, 0)' } } },
    { tag: 'PROBLEM', n: 'NOT IN trap', h: 'The NOT IN trap',
      p: ['“Products never ordered”: `SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM wishlist_items)`. If **any** `wishlist_items.product_id` is NULL, the query returns **zero rows**. `x NOT IN (1, 2, NULL)` means `x <> 1 AND x <> 2 AND x <> NULL`; the last part is UNKNOWN, so the whole condition is never TRUE.', 'This bug appears months after deployment, the day the first NULL sneaks into the subquery’s column.'],
      c: ['warn', 'NOT IN against a subquery that can return NULL returns nothing. Use NOT EXISTS.'],
      o: { out: { c: [], hl: [] }, note: { t: '3 NOT IN (1, 2, NULL) → 3<>1 AND 3<>2 AND 3<>NULL → TRUE AND TRUE AND UNKNOWN → UNKNOWN' } }, m: ['0', '?', '!1', 'yes'] },
    { tag: 'SOLUTION', n: 'NOT EXISTS', h: 'NOT EXISTS is NULL-proof',
      p: ['`SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM wishlist_items w WHERE w.product_id = p.id)` returns the right answer whether or not NULLs exist, because EXISTS only asks “is there at least one matching row?”, which is always TRUE or FALSE. Alternatively, a LEFT JOIN with `WHERE w.product_id IS NULL` (module 04).', 'If you keep NOT IN, filter NULLs explicitly in the subquery (`WHERE product_id IS NOT NULL`), or better, make the column NOT NULL.'],
      c: ['key', 'Prefer NOT EXISTS for “has no match” queries.'],
      o: { out: { c: ['Plant pot', 'USB-C cable'], hl: [0, 1] }, note: { t: 'WHERE NOT EXISTS (SELECT 1 FROM wishlist_items w WHERE w.product_id = p.id)' } }, m: ['0', '?', '+0', 'yes'] },
    { tag: 'CONCEPT', n: 'Elsewhere', h: 'NULL in aggregates, sorting and UNIQUE',
      p: ['**Aggregates ignore NULLs**: `COUNT(email)` counts non-NULL emails, `COUNT(*)` counts rows, `AVG(discount)` averages only rows with a discount (so a NULL is not treated as 0). **Sorting**: MySQL puts NULLs first in ascending order. **GROUP BY** puts all NULLs in one group. **UNIQUE** allows many NULLs, since NULL is not equal to NULL.', 'These rules are consistent with “unknown”, but they change numbers: `AVG(discount)` and `SUM(discount)/COUNT(*)` give different answers when some discounts are NULL.'],
      c: ['tip', 'COUNT(*) vs COUNT(col) is a NULL question: rows vs known values.'],
      o: { note: { t: 'COUNT(*) = 6 · COUNT(email) = 4 · AVG(discount) ignores NULL rows' } }, m: ['0', '+correct', '0', 'yes'] },
    { tag: 'CONCEPT', n: 'Design for NULL', h: 'Designing columns: when to allow NULL at all',
      p: ['Most NULL bugs start at CREATE TABLE. A column should be nullable only when “no value” is a real, meaningful state: a customer who has not given a phone number, an order not yet shipped (`shipped_at` NULL). Everything that must always exist (name, price, status, created_at) should be `NOT NULL`, so the question of three-valued logic never arises for it.',
        'Be careful with NULL meaning several things at once. Does `discount IS NULL` mean “no discount” (which is really 0), “discount not decided yet”, or “unknown because the import failed”? If those cases need different handling, model them explicitly: a NOT NULL default of 0 for “no discount”, a status column for “pending”. Codd himself later proposed two different kinds of NULL for “missing but applicable” and “not applicable”, which shows how overloaded a single NULL is.',
        'When NULL is right, write queries that expect it: COALESCE for display, COUNT(column) when you want to skip missing values, NOT EXISTS instead of NOT IN, and `IS NULL` instead of `= NULL`. And remember that UNIQUE allows many NULLs in MySQL, so a nullable unique email column allows any number of customers without email.'],
      c: ['tip', 'Default to NOT NULL. Allow NULL only where “no value” is a real state with one clear meaning.'],
      o: { note: { t: 'name NOT NULL · price NOT NULL · shipped_at NULL (= not shipped yet) · discount NOT NULL DEFAULT 0' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: NULL',
      table: [['Rule', 'Detail'], ['Meaning', 'Unknown / not applicable'], ['Comparisons', 'Anything vs NULL → UNKNOWN'], ['WHERE / ON / HAVING', 'Keep TRUE only'], ['Test', 'IS NULL, IS NOT NULL, <=> (MySQL)'], ['Replace', 'COALESCE, IFNULL, NULLIF'], ['NOT IN', 'Breaks with NULLs → NOT EXISTS'], ['Aggregates', 'Ignore NULLs; COUNT(*) counts rows'], ['Design', 'Prefer NOT NULL unless unknown is real']],
      c: ['tip', 'Next module: aggregation.'],
      o: { note: { t: 'Unknown stays unknown; ask for it explicitly.' } }, m: ['0', 'correct', '0', 'yes'] },
  ],
  code: { title: 'SQL', src: `SELECT NULL = NULL, NULL <> 1, NULL <=> NULL, 1 <=> NULL;   -- NULL, NULL, 1, 0

-- Lost rows vs correct versions
SELECT name FROM customers WHERE email <> 'ada@example.com';                    -- drops NULL emails
SELECT name FROM customers WHERE email <> 'ada@example.com' OR email IS NULL;   -- keeps them
SELECT name FROM customers WHERE NOT (email <=> 'ada@example.com');            -- MySQL NULL-safe

-- Replacing NULLs
SELECT name, COALESCE(email, '(no email)') AS email FROM customers;
SELECT 10 + NULL, CONCAT('a', NULL, 'b'), CONCAT_WS('-', 'a', NULL, 'b');      -- NULL, NULL, 'a-b'
SELECT SUM(qty * unit_price) / NULLIF(COUNT(DISTINCT order_id), 0) AS avg_order FROM order_items;

-- The NOT IN trap
CREATE TABLE wishlist_items (customer_id INT, product_id INT NULL);
INSERT INTO wishlist_items VALUES (1, 3), (2, NULL);
SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM wishlist_items);   -- 0 rows!
SELECT p.name FROM products p
WHERE NOT EXISTS (SELECT 1 FROM wishlist_items w WHERE w.product_id = p.id);       -- correct

-- Aggregates ignore NULLs
SELECT COUNT(*) AS customers, COUNT(email) AS with_email FROM customers;` },
  quiz: [
    ['What is the result of NULL = NULL?', ['TRUE', 'FALSE', 'UNKNOWN (NULL)'], 2, 'Use IS NULL or <=> instead.'],
    ['`x NOT IN (SELECT col …)` where col contains a NULL returns…', ['The correct rows', 'No rows', 'An error'], 1, 'The comparison with NULL makes the condition UNKNOWN.'],
    ['What does COUNT(email) count?', ['All rows', 'Rows where email is not NULL', 'Distinct emails'], 1, 'Aggregates ignore NULL.'],
  ],
},
};
