// Module 14 · Capstone Projects (detailed, MySQL 8)
export default {
'capstone-ecommerce-schema': {
  min: 22,
  learn: ['Turn requirements into entities, relationships and rules', 'Normalize to 3NF/BCNF while keeping historical snapshots', 'Choose MySQL types, keys and constraints', 'Design indexes from the expected queries', 'Plan for money, stock and order history correctly', 'Review the design against common failure modes'],
  met: ['Tables', 'Constraints', 'Indexes', 'Anomalies'],
  nodes: {
    cust: { k: 'db', x: 140, y: 90, l: 'customers', i: 'user', sub: 'id, email UNIQUE', w: 170 },
    addr: { k: 'db', x: 140, y: 250, l: 'addresses', i: 'globe', sub: 'customer_id FK', w: 170 },
    prod: { k: 'db', x: 780, y: 90, l: 'products', i: 'layers', sub: 'sku UNIQUE, price, stock', w: 220 },
    cat: { k: 'db', x: 990, y: 250, l: 'categories', i: 'graph', sub: 'parent_id (tree)', w: 190 },
    ord: { k: 'db', x: 460, y: 90, l: 'orders', i: 'doc', sub: 'status, ship_* snapshot', w: 210 },
    items: { k: 'db', x: 620, y: 250, l: 'order_items', i: 'grid', sub: 'PK (order_id, product_id), unit_price', w: 300 },
    pay: { k: 'db', x: 460, y: 400, l: 'payments', i: 'dollar', sub: 'order_id, provider_ref UNIQUE', w: 250 },
    note: { k: 'text', x: 860, y: 430, w: 380, l: 'DESIGN', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Requirements', h: 'Brief: a shop’s core schema',
      p: ['Requirements: customers with several addresses; products in a category tree, with SKU, price and stock; orders with lines, a status lifecycle (pending → paid → shipped, or cancelled), a shipping address as it was at order time, and payments (possibly several per order, refunds included). Reports need revenue by day and category; the storefront needs fast product lists and order history per customer.', 'Design it end to end with everything from the course: ER model, normal forms, types, constraints and indexes.'],
      c: ['key', 'Start from entities, rules and the queries you must serve.'],
      show: ['note'], o: { note: { t: 'entities: customer, address, product, category, order, order line, payment' } }, m: ['0', '0', '0', '?'] },
    { tag: 'SOLUTION', n: 'Entities', h: 'Entities and relationships',
      p: ['customers 1–* addresses; categories 1–* products and categories 1–* categories (self-referencing `parent_id` for the tree); customers 1–* orders; orders *–* products through **order_items** (junction with qty and price); orders 1–* payments. Each entity gets `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`; natural identifiers (email, SKU, provider reference) get UNIQUE constraints.', 'This is BCNF: every non-key fact depends only on its table’s key.'],
      c: ['tip', 'Surrogate PK + UNIQUE natural key on every core entity.'],
      add: ['cust', 'addr', 'prod', 'cat', 'ord', 'items', 'pay'], o: { note: { t: 'customers · addresses · categories(parent_id) · products · orders · order_items · payments' } }, f: [['addr', 'cust', 'good', ''], ['ord', 'cust', 'good', ''], ['items', 'ord', 'good', ''], ['items', 'prod', 'good', ''], ['prod', 'cat', 'good', ''], ['pay', 'ord', 'good', '']], m: ['+7', '?', '?', '+0'] },
    { tag: 'THEORY', n: 'Design process', h: 'Theory: the design process, from requirements to DDL',
      p: ['Database design is usually taught in three phases. **Conceptual design**: capture the domain in an ER model with entities, relationships, cardinalities and business rules, independent of any database product. **Logical design**: map the model to relations (tables, keys, foreign keys) and normalise them to 3NF/BCNF, so every fact has one home. **Physical design**: choose MySQL types, indexes, storage options and any deliberate denormalization, based on the expected queries and volumes.',
        'Each phase answers different questions, and mixing them causes classic mistakes. Thinking about indexes during conceptual design leads to tables shaped around today’s screens. Skipping logical design leads to spreadsheets in disguise. Skipping physical design leads to correct schemas that are slow on day one: a missing index on order_items.product_id, or VARCHAR(255) everywhere.',
        'For the shop: the conceptual model has Customer, Address, Product, Category, Order, OrderItem and Payment with their relationships; the logical model turns them into seven tables with surrogate keys, a junction-like order_items with a composite key, and snapshot columns for prices and addresses; the physical model picks DECIMAL for money, DATETIME(3) in UTC for timestamps, and indexes derived from the listed queries. The rest of this capstone walks through those decisions.'],
      c: ['key', 'Conceptual (ER, rules) → logical (tables, keys, normal forms) → physical (types, indexes, tuning).'],
      table: [['Phase', 'Output', 'Questions'], ['Conceptual', 'ER model + rules', 'what exists, how it relates'], ['Logical', 'normalized tables, keys', 'where each fact lives'], ['Physical', 'MySQL DDL, indexes', 'how it performs and scales']],
      o: { note: { t: 'requirements → ER model → 3NF tables → MySQL DDL + indexes → review against queries' } } },
    { tag: 'CONCEPT', n: 'Snapshots', h: 'Snapshots vs references',
      p: ['Two facts look redundant but are **history**: `order_items.unit_price` (the price charged, which may differ from today’s `products.price`) and the shipping address on the order (`ship_name, ship_line1, ship_city, ship_postcode, ship_country`), copied at checkout so that editing or deleting an address later does not rewrite past orders.', 'Everything else is referenced by key, not copied: the order points to the customer, lines point to products.'],
      c: ['key', 'Copy facts that must stay as they were at the time; reference everything else.'],
      o: { ord: { s: 'good', sub: 'ship_* snapshot' }, items: { s: 'good', sub: 'unit_price = price paid' }, note: { t: 'snapshot: price paid, shipping address · reference: customer, product, category' } } },
    { tag: 'SOLUTION', n: 'Types & rules', h: 'Types and constraints',
      p: ['Money: `DECIMAL(10,2)` with `CHECK (price >= 0)`; stock: `INT UNSIGNED`; status: `ENUM(‘pending’,‘paid’,‘shipped’,‘cancelled’)` (or a lookup table); timestamps `DATETIME(3)` in UTC; emails `VARCHAR(254)` with utf8mb4. `order_items` has `PRIMARY KEY (order_id, product_id)`, `CHECK (qty > 0)`, FK to orders `ON DELETE CASCADE` and to products `ON DELETE RESTRICT` (products with history are deactivated, not deleted). `payments.provider_ref` is UNIQUE so a webhook processed twice cannot create two payments.', 'Every rule the database can enforce, it should.'],
      c: ['tip', 'Products with orders: add is_active and never hard-delete them.'],
      o: { prod: { sub: 'price DECIMAL CHECK ≥ 0, stock UNSIGNED, is_active' }, pay: { s: 'good', sub: 'provider_ref UNIQUE' }, note: { t: 'CHECK qty > 0 · FK CASCADE items→orders · RESTRICT items→products · UNIQUE provider_ref' } }, m: ['7', '+12', '?', '0'] },
    { tag: 'SOLUTION', n: 'Indexes', h: 'Indexes from the queries',
      p: ['Order history: `orders (customer_id, ordered_at)` → covering for “latest 20 orders of a customer” with keyset pagination. Category pages: `products (category_id, is_active, price)`. Admin lists: `orders (status, ordered_at)`. Reporting by day: `orders (ordered_at)`. Join columns: `order_items (product_id)` for “who bought product X” (the PK already starts with order_id). Payments by order: `payments (order_id)`.', 'Each index maps to a named query; nothing is indexed “just in case”.'],
      c: ['key', 'List the top queries, then design the smallest set of indexes that serves them.'],
      o: { note: { t: 'orders(customer_id, ordered_at) · orders(status, ordered_at) · products(category_id, is_active, price) · order_items(product_id)' } }, m: ['7', '12', '+6', '0'] },
    { tag: 'CASE', n: 'Stock & concurrency', h: 'Case: checkout under load',
      p: ['Checkout in one transaction: for each line (sorted by product id to avoid deadlocks), `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?` and check rows affected; insert the order with the address snapshot and the lines with current prices; commit. An idempotency key on orders (`UNIQUE (customer_id, idempotency_key)`) makes retries safe.', 'No read-then-write races, no oversells, and no duplicate orders from double clicks.'],
      c: ['tip', 'Sorted conditional UPDATEs + idempotency key = safe checkout.'],
      o: { prod: { s: 'good', sub: 'stock decremented atomically' }, ord: { sub: 'UNIQUE (customer_id, idempotency_key)' }, note: { t: 'UPDATE … SET stock = stock - ? WHERE id = ? AND stock >= ?  (ids sorted)' } } },
    { tag: 'SOLUTION', n: 'Review', h: 'Design review checklist',
      p: ['Walk the checklist: every table has a PK; natural keys are UNIQUE; every reference has a FK with a deliberate ON DELETE; money is DECIMAL; times are UTC; NULLs only where “unknown” is real; history is snapshotted; enumerations are constrained; indexes match named queries; no comma lists or repeating columns; charset utf8mb4; migrations created with Alembic/Liquibase/Flyway rather than by hand.', 'Run the Normalization Lab against a spreadsheet version of these orders to see the anomalies this design avoids.'],
      c: ['key', 'A short checklist catches most schema mistakes before they reach production.'],
      o: { cust: { s: 'good' }, addr: { s: 'good' }, prod: { s: 'good' }, cat: { s: 'good' }, ord: { s: 'good' }, items: { s: 'good' }, pay: { s: 'good' }, note: { t: 'PKs ✓ UNIQUE ✓ FKs ✓ DECIMAL ✓ UTC ✓ snapshots ✓ indexes ✓ utf8mb4 ✓ migrations ✓' } } },
    { tag: 'CONCEPT', n: 'Evolving the schema', h: 'Planning for change: the schema will evolve',
      p: ['No schema survives contact with the business unchanged. Within months the shop will want product variants (size, colour), multiple currencies, partial refunds, gift cards, and marketplace sellers. Good designs are not the ones that predict every feature; they are the ones that make **likely changes cheap** and **unlikely changes possible**.',
        'Some choices age well. Surrogate keys mean a product’s SKU can change without rewriting foreign keys. Snapshot columns on orders (prices, addresses) mean product and customer changes never rewrite history. Status columns with a CHECK or lookup table mean new statuses are a small migration. A `currency CHAR(3)` next to every amount from day one costs nothing and saves a painful migration if the shop ever sells abroad.',
        'Others age badly: overloaded columns (“type” meaning three things), JSON blobs for data you will query and join, and premature denormalization that must be kept in sync forever. When a change does come, apply it with expand–contract migrations (module 13) so the running system never breaks. Write the reasons behind key decisions in the repository (a short ADR, architecture decision record) so future developers know which constraints are deliberate.'],
      c: ['tip', 'Cheap insurance: surrogate keys, snapshots of prices/addresses, a currency column next to every amount.'],
      o: { note: { t: 'likely changes: variants, currencies, refunds, sellers → surrogate keys + snapshots + currency CHAR(3)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: e-commerce schema',
      table: [['Decision', 'Choice'], ['Keys', 'BIGINT AUTO_INCREMENT PK + UNIQUE natural keys'], ['Many-to-many', 'order_items junction, PK (order_id, product_id)'], ['Tree', 'categories.parent_id + recursive CTE'], ['History', 'unit_price and ship_* snapshots'], ['Money / time', 'DECIMAL(10,2) / DATETIME(3) UTC'], ['Integrity', 'CHECK, FK actions, UNIQUE provider_ref'], ['Indexes', 'From named queries'], ['Checkout', 'Atomic stock UPDATEs, idempotency key']],
      c: ['tip', 'Next capstone: analytics queries on this schema.'],
      o: { note: { t: 'Normalized for truth, snapshotted for history, indexed for its queries.' } }, m: ['7', '12', '6', '0'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE customers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL, name VARCHAR(100) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
  CONSTRAINT uq_customers_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE addresses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  line1 VARCHAR(200) NOT NULL, city VARCHAR(80) NOT NULL, postcode VARCHAR(20) NOT NULL, country CHAR(2) NOT NULL,
  CONSTRAINT fk_addr_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL, parent_id INT UNSIGNED NULL,
  CONSTRAINT fk_cat_parent FOREIGN KEY (parent_id) REFERENCES categories(id)
) ENGINE=InnoDB;

CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(20) NOT NULL, name VARCHAR(200) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  price DECIMAL(10,2) NOT NULL, stock INT UNSIGNED NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_products_sku UNIQUE (sku),
  CONSTRAINT ck_products_price CHECK (price >= 0),
  CONSTRAINT fk_products_cat FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX ix_products_cat_active_price (category_id, is_active, price)
) ENGINE=InnoDB;

CREATE TABLE orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  idempotency_key CHAR(36) NOT NULL,
  status ENUM('pending','paid','shipped','cancelled') NOT NULL DEFAULT 'pending',
  ordered_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
  ship_name VARCHAR(100) NOT NULL, ship_line1 VARCHAR(200) NOT NULL, ship_city VARCHAR(80) NOT NULL,
  ship_postcode VARCHAR(20) NOT NULL, ship_country CHAR(2) NOT NULL,          -- snapshot
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
  CONSTRAINT uq_orders_idem UNIQUE (customer_id, idempotency_key),
  INDEX ix_orders_customer_date (customer_id, ordered_at),
  INDEX ix_orders_status_date (status, ordered_at),
  INDEX ix_orders_date (ordered_at)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  order_id BIGINT UNSIGNED NOT NULL, product_id BIGINT UNSIGNED NOT NULL,
  qty INT NOT NULL, unit_price DECIMAL(10,2) NOT NULL,                        -- price paid
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT ck_items_qty CHECK (qty > 0),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX ix_items_product (product_id)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  provider_ref VARCHAR(64) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,              -- negative for refunds
  created_at DATETIME(3) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
  CONSTRAINT uq_payments_ref UNIQUE (provider_ref),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX ix_payments_order (order_id)
) ENGINE=InnoDB;` },
  quiz: [
    ['Why store unit_price on order_items when products has price?', ['Redundancy for speed', 'It records the price charged at order time, which can differ later', 'MySQL requires it'], 1, 'A snapshot, not a duplicate.'],
    ['How do you stop a payment webhook processed twice from creating two payments?', ['Hope', 'UNIQUE constraint on the provider reference', 'A trigger that sleeps'], 1, 'The second insert fails with a duplicate key.'],
    ['Products that appear in past orders should be…', ['Deleted with CASCADE', 'Deactivated (is_active = 0) with FK RESTRICT', 'Moved to JSON'], 1, 'History must keep pointing at them.'],
  ],
},

'capstone-analytics': {
  min: 22,
  learn: ['Answer typical analytics interview questions in MySQL 8', 'Compute revenue, AOV and growth with correct grain', 'Find top-N per group and repeat customers', 'Build a funnel and a cohort retention table', 'Compute a median without a built-in function', 'Check answers for fan-out and NULL traps'],
  met: ['Questions answered', 'Window functions used', 'CTEs used', 'Traps avoided'],
  nodes: {
    q: { k: 'chips', x: 240, y: 110, w: 440, l: 'QUESTIONS', c: ['revenue & MoM growth', 'top 3 products / category', 'repeat customers', 'funnel', 'cohort retention', 'median order'] },
    cte: { x: 660, y: 110, l: 'CTEs (one grain each)', i: 'layers', sub: 'readable steps', w: 240 },
    win: { x: 660, y: 260, l: 'window functions', i: 'grid', sub: 'LAG, ROW_NUMBER, SUM OVER', w: 250 },
    out: { k: 'chips', x: 980, y: 190, w: 200, l: 'ANSWERS', c: [] },
    note: { k: 'text', x: 470, y: 430, w: 720, l: 'SQL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The questions', h: 'Six questions every analyst gets',
      p: ['A product manager sends six questions: monthly revenue and month-over-month growth; top 3 products per category; share of customers who ordered more than once; the funnel from product view to purchase; monthly cohort retention; and the median order value. These are also the most common SQL interview questions for data and backend roles.', 'Each answer combines CTEs (to fix the grain), aggregates, and window functions.'],
      c: ['key', 'Most analytics SQL = right grain (CTE) + aggregate + window function.'],
      show: ['q', 'note'], o: { note: { t: 'revenue & growth · top-N · repeat rate · funnel · cohorts · median' } }, m: ['0/6', '0', '0', '?'] },
    { tag: 'THEORY', n: 'OLTP vs OLAP', h: 'Theory: transactional vs analytical queries',
      p: ['The shop’s application runs **OLTP** queries (online transaction processing): many small reads and writes touching a few rows each by key (“load order 101”, “insert a payment”), needing low latency and strict consistency. The questions in this capstone are **OLAP** queries (online analytical processing): few but large reads scanning and aggregating many rows (“revenue per month for two years”), where throughput matters more than milliseconds.',
        'The two workloads stress a database differently. OLTP benefits from row-oriented storage (InnoDB reads a whole row from one page) and narrow indexes. OLAP benefits from **columnar** storage (reading only the 3 columns a report needs out of 40), compression and parallel scans, which is why analytical systems (ClickHouse, BigQuery, Snowflake, DuckDB) are column stores. Running heavy OLAP on the OLTP primary competes for the same buffer pool, CPU and I/O as customer traffic.',
        'For moderate data volumes MySQL handles both, especially if reports run on a **read replica**. As volumes grow, analytics moves to a warehouse loaded by CDC or nightly exports, and the SQL you learn here (CTEs, window functions, conditional aggregation) carries over almost unchanged. The patterns matter more than the engine.'],
      c: ['key', 'OLTP: many small keyed reads/writes. OLAP: few big scans and aggregates. Run heavy analytics on a replica or warehouse.'],
      table: [['', 'OLTP', 'OLAP'], ['Queries', 'many, small, by key', 'few, large scans'], ['Optimised for', 'latency, consistency', 'throughput'], ['Storage', 'row-oriented (InnoDB)', 'column-oriented'], ['Where', 'primary', 'replica / warehouse']],
      o: { note: { t: 'OLTP: SELECT … WHERE id = 101 · OLAP: SELECT month, SUM(…) … GROUP BY month over 2 years' } } },
    { tag: 'SOLUTION', n: 'Growth', h: 'Monthly revenue and growth',
      p: ['`WITH monthly AS (SELECT DATE_FORMAT(o.ordered_at, ‘%Y-%m’) AS month, SUM(oi.qty * oi.unit_price) AS revenue FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE o.status <> ‘cancelled’ GROUP BY month) SELECT month, revenue, ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS mom_pct FROM monthly;`', 'Grain check: revenue is summed at the order-line level, then grouped by month: no fan-out because only one child table is joined.'],
      c: ['tip', 'Growth = (x − LAG(x)) / LAG(x); guard division with NULLIF.'],
      add: ['cte', 'win', 'out'], o: { q: { hl: [0] }, out: { c: ['2025-06: 1812 (–)', '2025-07: 1029 (−43%)', '2025-08: 553 (−46%)'] }, note: { t: 'LAG(revenue) OVER (ORDER BY month)' } }, f: [['q', 'cte', 'good', ''], ['cte', 'win', 'good', ''], ['win', 'out', 'good', '']], m: ['+1/6', '+1', '+1', 'fan-out ✓'] },
    { tag: 'SOLUTION', n: 'Top-N', h: 'Top 3 products per category',
      p: ['`WITH sales AS (SELECT p.category, p.name, SUM(oi.qty * oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.category, p.name), ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, name) AS rn FROM sales) SELECT * FROM ranked WHERE rn <= 3;`', 'Say in the interview whether ties should be included (RANK) or exactly 3 rows (ROW_NUMBER with a tie-breaker).'],
      c: ['tip', 'State your tie policy: RANK for “ties included”, ROW_NUMBER for “exactly N”.'],
      o: { q: { hl: [1] }, out: { c: ['electronics: monitor, keyboard, cable', 'furniture: desk, chair'] }, note: { t: 'ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, name) ≤ 3' } }, m: ['+2/6', '2', '2', 'ties ✓'] },
    { tag: 'SOLUTION', n: 'Repeat rate', h: 'Repeat customers',
      p: ['`WITH per_customer AS (SELECT customer_id, COUNT(*) AS orders FROM orders WHERE status <> ‘cancelled’ GROUP BY customer_id) SELECT ROUND(100 * SUM(orders >= 2) / COUNT(*), 1) AS repeat_pct FROM per_customer;` (MySQL: a boolean sums as 1/0).', 'Denominator choice matters: customers who ordered at least once, not all registered customers. Ask which one the PM means.'],
      c: ['warn', 'Define the denominator explicitly; “all customers” and “customers who ordered” give different rates.'],
      o: { q: { hl: [2] }, out: { c: ['repeat: 40.0%'] }, note: { t: 'SUM(orders >= 2) / COUNT(*) over customers who ordered' } }, m: ['+3/6', '2', '3', 'denominator ✓'] },
    { tag: 'SOLUTION', n: 'Funnel', h: 'A conversion funnel',
      p: ['From an `events(user_id, type, ts)` table with types view → add_to_cart → checkout → purchase: `SELECT COUNT(DISTINCT CASE WHEN type = ‘view’ THEN user_id END) AS viewed, COUNT(DISTINCT CASE WHEN type = ‘add_to_cart’ THEN user_id END) AS carted, COUNT(DISTINCT CASE WHEN type = ‘checkout’ THEN user_id END) AS checked_out, COUNT(DISTINCT CASE WHEN type = ‘purchase’ THEN user_id END) AS purchased FROM events WHERE ts >= ...;`', 'This counts users who reached each step at all. A strict funnel (steps in order) needs per-user first timestamps per step (a CTE with MIN(ts) per type) and conditions like `cart_ts > view_ts`.'],
      c: ['tip', 'COUNT(DISTINCT CASE WHEN … THEN user_id END) builds funnel columns in one pass.'],
      o: { q: { hl: [3] }, out: { c: ['view 1000', 'cart 240', 'checkout 120', 'purchase 85'] }, note: { t: 'conditional COUNT(DISTINCT user_id) per step' } }, m: ['+4/6', '2', '3', 'order ✓'] },
    { tag: 'SOLUTION', n: 'Cohorts', h: 'Cohort retention',
      p: ['Cohort = month of first order. `WITH firsts AS (SELECT customer_id, DATE_FORMAT(MIN(ordered_at), ‘%Y-%m-01’) AS cohort FROM orders GROUP BY customer_id), activity AS (SELECT DISTINCT o.customer_id, f.cohort, TIMESTAMPDIFF(MONTH, f.cohort, DATE_FORMAT(o.ordered_at, ‘%Y-%m-01’)) AS month_n FROM orders o JOIN firsts f USING (customer_id)) SELECT cohort, month_n, COUNT(*) AS active, ROUND(100 * COUNT(*) / FIRST_VALUE(COUNT(*)) OVER (PARTITION BY cohort ORDER BY month_n), 1) AS pct FROM activity GROUP BY cohort, month_n;`', 'The result pivots naturally into the classic triangle chart (cohorts as rows, months since first order as columns).'],
      c: ['key', 'Cohort analysis = first-event month per user + months since first + count per (cohort, month).'],
      o: { q: { hl: [4] }, out: { c: ['2025-06 m0 100%', '2025-06 m1 50%', '2025-07 m0 100%'] }, note: { t: 'TIMESTAMPDIFF(MONTH, cohort, order_month) · FIRST_VALUE(COUNT(*)) OVER (PARTITION BY cohort …)' } }, m: ['+5/6', '3', '+4', 'grain ✓'] },
    { tag: 'SOLUTION', n: 'Median', h: 'Median without a MEDIAN function',
      p: ['MySQL has no MEDIAN/PERCENTILE_CONT. Number the order totals and take the middle: `WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id), r AS (SELECT total, ROW_NUMBER() OVER (ORDER BY total) AS rn, COUNT(*) OVER () AS n FROM t) SELECT AVG(total) AS median FROM r WHERE rn IN (FLOOR((n + 1) / 2), CEIL((n + 1) / 2));`. For odd n both positions are the same row; for even n it averages the two middle values.', 'Medians resist outliers: one huge B2B order distorts the average order value but not the median.'],
      c: ['tip', 'Median in MySQL: ROW_NUMBER + COUNT(*) OVER (), average the middle one or two rows.'],
      o: { q: { hl: [5] }, out: { c: ['median order 368.00', 'mean order 432.55'] }, note: { t: 'rn IN (FLOOR((n+1)/2), CEIL((n+1)/2))' } }, m: ['+6/6', '+4', '5', 'outliers ✓'] },
    { tag: 'SOLUTION', n: 'Checking results', h: 'Trusting the numbers: reconciling analytical queries',
      p: ['An analytical query that runs without errors can still be wrong by a factor of two (fan-out), silently drop data (an INNER JOIN where a LEFT JOIN was needed), or count cancelled orders. Before a number goes into a dashboard, **reconcile** it against an independent calculation.',
        'Practical checks: totals must add up across breakdowns (the sum of monthly revenue equals total revenue for the period, computed by a separate simple query). Row counts at each CTE step must match their grain (one row per order, per customer, per month: `GROUP BY key HAVING COUNT(*) > 1` returns nothing). Known values must appear (last month’s revenue matches finance’s figure). Edge cases must behave: months with no sales show 0, not missing rows; customers with no orders are counted where they should be.',
        'Encode the important checks as tests that run against a fixed sample dataset, exactly like the Playground’s practice tasks compare your result with an expected one. Data teams call these **data quality tests** (dbt tests, Great Expectations); the idea is the same as unit tests for code: known input, expected output, run on every change.'],
      c: ['tip', 'Reconcile every report: totals add up across breakdowns, each step has the expected grain, known values match.'],
      o: { note: { t: 'SUM(monthly revenue) = total revenue · each CTE: GROUP BY key HAVING COUNT(*) > 1 → empty' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: analytics patterns',
      table: [['Question', 'Pattern'], ['Growth', 'Monthly CTE + LAG'], ['Top-N per group', 'ROW_NUMBER / RANK in a CTE'], ['Repeat rate', 'Per-customer counts + SUM(cond)/COUNT'], ['Funnel', 'COUNT(DISTINCT CASE … user_id)'], ['Cohorts', 'First month + TIMESTAMPDIFF + group'], ['Median', 'ROW_NUMBER + COUNT OVER'], ['Always check', 'Grain/fan-out, NULLs, denominators, ties']],
      c: ['tip', 'Practise these in the Playground on the sample shop data.'],
      o: { note: { t: 'Grain first, then aggregate, then window.' } }, m: ['6/6', '4', '5', 'all ✓'] },
  ],
  code: { title: 'SQL', src: `-- 1. Monthly revenue and MoM growth
WITH monthly AS (
  SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY month
)
SELECT month, revenue,
       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS mom_pct
FROM monthly ORDER BY month;

-- 2. Top 3 products per category
WITH sales AS (
  SELECT p.category, p.name, SUM(oi.qty * oi.unit_price) AS revenue
  FROM order_items oi JOIN products p ON p.id = oi.product_id
  GROUP BY p.category, p.name
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, name) AS rn FROM sales
)
SELECT category, name, revenue FROM ranked WHERE rn <= 3 ORDER BY category, rn;

-- 3. Repeat customer rate (among customers who ordered)
WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS orders FROM orders WHERE status <> 'cancelled' GROUP BY customer_id
)
SELECT ROUND(100 * SUM(orders >= 2) / COUNT(*), 1) AS repeat_pct FROM per_customer;

-- 5. Cohort retention
WITH firsts AS (
  SELECT customer_id, DATE_FORMAT(MIN(ordered_at), '%Y-%m-01') AS cohort FROM orders GROUP BY customer_id
), activity AS (
  SELECT DISTINCT o.customer_id, f.cohort,
         TIMESTAMPDIFF(MONTH, f.cohort, DATE_FORMAT(o.ordered_at, '%Y-%m-01')) AS month_n
  FROM orders o JOIN firsts f USING (customer_id)
)
SELECT cohort, month_n, COUNT(*) AS active,
       ROUND(100 * COUNT(*) / FIRST_VALUE(COUNT(*)) OVER (PARTITION BY cohort ORDER BY month_n), 1) AS pct
FROM activity GROUP BY cohort, month_n ORDER BY cohort, month_n;

-- 6. Median order value
WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id),
     r AS (SELECT total, ROW_NUMBER() OVER (ORDER BY total) AS rn, COUNT(*) OVER () AS n FROM t)
SELECT AVG(total) AS median_order FROM r WHERE rn IN (FLOOR((n + 1) / 2), CEIL((n + 1) / 2));` },
  quiz: [
    ['How do you compute month-over-month growth?', ['GROUP BY twice', '(revenue - LAG(revenue)) / LAG(revenue) over a monthly CTE', 'AVG(revenue)'], 1, 'Guard the division with NULLIF.'],
    ['How do you get a median in MySQL 8?', ['MEDIAN()', 'ROW_NUMBER and COUNT(*) OVER (), then the middle row(s)', 'AVG()'], 1, 'There is no built-in median.'],
    ['A cohort is usually defined by…', ['The last order date', 'The month of the first event (first order)', 'The customer’s city'], 1, 'Then track activity in months since.'],
  ],
},

'capstone-sql-injection': {
  min: 18,
  learn: ['Explain how SQL injection works', 'Recognise vulnerable code in Python and Java', 'Fix it with parameterised queries everywhere', 'Handle identifiers (columns, sort order) with allow-lists', 'Limit damage with least privilege and error handling', 'Test for injection'],
  met: ['Vulnerable queries', 'Data exposed', 'DB privileges of app', 'Tests'],
  nodes: {
    att: { k: 'user', x: 110, y: 120, n: 1, l: 'Attacker', sub: 'types into search box' },
    app: { x: 420, y: 120, l: 'Search endpoint', i: 'code', sub: 'builds SQL by concatenation', w: 260 },
    db: { k: 'db', x: 780, y: 120, l: 'MySQL', i: 'db', sub: 'customers, users', w: 170 },
    fix: { x: 420, y: 300, l: 'Parameterised query', i: 'shield', sub: '%s / ? placeholders', w: 230 },
    note: { k: 'text', x: 520, y: 440, w: 720, l: 'PAYLOAD', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The search box', h: 'A search box that builds SQL',
      p: ['A product search endpoint does (Python) `cur.execute("SELECT id, name FROM products WHERE name LIKE ‘%" + q + "%’")`. Normal searches work. An attacker types `x%’ UNION SELECT id, CONCAT(email, ‘:’, password_hash) FROM users -- ` and the page lists every user’s email and password hash as “products”.', '**SQL injection** happens whenever input is concatenated into SQL text: the input becomes part of the code.'],
      c: ['key', 'Injection = user data interpreted as SQL code because it was spliced into the query string.'],
      show: ['att', 'app', 'db', 'note'], o: { app: { s: 'bad' }, db: { s: 'bad', sub: 'users dumped' }, note: { t: 'q = x%’ UNION SELECT id, CONCAT(email,‘:’,password_hash) FROM users -- ' } }, f: [['att', 'app', 'bad', 'payload'], ['app', 'db', 'bad', 'injected SQL']], m: ['!1', '!all users', '!root', '0'] },
    { tag: 'CONCEPT', n: 'How it works', h: 'How the payload rewrites the query',
      p: ['The final SQL becomes `... WHERE name LIKE ‘%x%’ UNION SELECT id, CONCAT(email, ‘:’, password_hash) FROM users -- %’`. The quote closes the string, `UNION SELECT` appends a query of the attacker’s choice with the same number of columns, and `-- ` comments out the rest. Variants: `’ OR ‘1’=‘1` to bypass a login check, time-based blind payloads (`AND SLEEP(5)`) to extract data bit by bit when nothing is displayed, and stacked queries (`; DROP TABLE ...`) when the driver allows multiple statements.', 'Escaping quotes by hand is fragile (encodings, numeric contexts without quotes, LIKE wildcards). The real fix is structural.'],
      c: ['warn', 'Manual escaping is not a defence. Separate code from data.'],
      o: { note: { t: '… LIKE ‘%x%’ UNION SELECT id, CONCAT(email,‘:’,password_hash) FROM users -- %’' } } },
    { tag: 'THEORY', n: 'Why it happens', h: 'Theory: code and data in the same channel',
      p: ['SQL injection is one instance of a general security flaw: **mixing code and data in one channel**. When an application builds `"SELECT … WHERE name = ‘" + input + "’"`, the database receives a single string and has no way to tell which characters the developer wrote (code) and which came from the user (data). Input containing a quote ends the data part early, and whatever follows is parsed as SQL. The same flaw underlies cross-site scripting (data interpreted as HTML/JS) and shell command injection.',
        'Parameterised queries fix it by **separating the channels**. With server-side prepared statements, the SQL text with `?` placeholders is sent and parsed first; the values are sent afterwards in a separate message, as typed data. By then the query structure is fixed, so no value can change it: `’ OR ‘1’=’1` is just an odd name. With client-side emulation (the default in Connector/J and most Python MySQL drivers), the driver itself escapes each value correctly for the connection’s character set, which is safe as long as the driver does the escaping, never your code.',
        'This is why escaping by hand (replacing quotes) is not an adequate defence: it is easy to miss a context (numbers without quotes, LIKE wildcards, identifiers, character-set tricks), and every developer must remember it every time. Parameters make the safe path the default path. OWASP ranks injection among the top web application risks year after year for exactly this reason.'],
      c: ['key', 'Injection = data interpreted as code. Parameters send the query structure and the values separately.'],
      o: { note: { t: '"… WHERE name = ‘" + input + "’" (one channel ✗) · "… WHERE name = ?" + [input] (two channels ✓)' } } },
    { tag: 'SOLUTION', n: 'Parameters', h: 'Parameterised queries in Python and Java',
      p: ['**Python** (mysql-connector / PyMySQL): `cur.execute("SELECT id, name FROM products WHERE name LIKE %s", (f"%{q}%",))`. **SQLAlchemy**: `text("... WHERE name LIKE :pat")` with `{"pat": f"%{q}%"}` or `Product.name.like(f"%{q}%")`. **Java JDBC**: `PreparedStatement ps = c.prepareStatement("... WHERE name LIKE ?"); ps.setString(1, "%" + q + "%");`. **JPA**: `query.setParameter("pat", "%" + q + "%")`.', 'The SQL text is fixed; the value travels separately and is always treated as a value. The UNION payload becomes a strange product name that matches nothing.'],
      c: ['key', 'Placeholders (%s, :name, ?) for every value, in every language and layer.'],
      add: ['fix'], o: { fix: { s: 'good' }, app: { s: 'good', sub: 'fixed SQL + params' }, db: { s: 'good', sub: '0 rows for payload' }, note: { t: 'WHERE name LIKE %s  params = ("%x%’ UNION SELECT …%",) → just a weird string' } }, f: [['att', 'app', 'acc2', 'payload'], ['app', 'fix', 'good', 'bind'], ['fix', 'db', 'good', 'safe']], d: ['+ Values can never become SQL'], m: ['+0', '+none', 'root', '0'] },
    { tag: 'PROBLEM', n: 'Identifiers', h: 'What placeholders cannot do: identifiers',
      p: ['Sorting by a user-chosen column: `ORDER BY ?` does not work (it binds a constant string, so every row sorts the same), so developers concatenate `ORDER BY " + sort + " " + dir`, and injection is back (`sort = (SELECT IF(SUBSTR(password_hash,1,1)=‘a’, name, price) FROM users LIMIT 1)`).', 'Placeholders are for **values** only: not for table names, column names, sort directions or keywords.'],
      c: ['warn', 'Never concatenate column names or ASC/DESC from input.'],
      o: { app: { s: 'bad', sub: 'ORDER BY + sort' }, note: { t: 'ORDER BY " + sort  ← injectable even with placeholders elsewhere' } }, m: ['!1', 'some', 'root', '0'] },
    { tag: 'SOLUTION', n: 'Allow-lists', h: 'Allow-lists for identifiers',
      p: ['Map input to known-safe SQL fragments: `SORTS = {"price": "price", "newest": "created_at", "name": "name"}` and `DIRS = {"asc": "ASC", "desc": "DESC"}`; reject anything else with a 400. In SQLAlchemy, map to column objects (`{"price": Product.price}`); in JPA, use Sort with whitelisted property names.', 'The same goes for dynamic table names (rarely needed: redesign instead) and LIMIT values (cast to int and cap).'],
      c: ['key', 'Identifiers come from your code’s allow-list, never from the request.'],
      o: { app: { s: 'good', sub: 'allow-listed ORDER BY' }, note: { t: 'ORDER BY {SORTS[sort]} {DIRS[dir]}  · unknown → 400' } }, m: ['+0', 'none', 'root', '0'] },
    { tag: 'SOLUTION', n: 'Defence in depth', h: 'Limit the blast radius',
      p: ['Assume a bug will slip through somewhere. The application account should have only DML on its schema (module 10): no FILE (which enables `SELECT ... INTO OUTFILE`), no access to other schemas, no DDL. Do not enable `allowMultiQueries` (JDBC) / multi-statement mode unless needed. Show generic error messages to users (SQL error text helps attackers) and log details server-side. Store passwords as Argon2/bcrypt hashes so a dump is not directly usable.', 'Use views and least-privilege roles so even a successful injection sees as little as possible.'],
      c: ['tip', 'Least privilege + no multi-statements + generic errors turn a breach into a contained incident.'],
      o: { db: { sub: 'app: DML only, no FILE' }, note: { t: 'GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* · allowMultiQueries=false · generic 500 messages' } }, m: ['0', 'none', '+DML only', '0'] },
    { tag: 'SOLUTION', n: 'Test', h: 'Test for injection',
      p: ['Add tests that send classic payloads (`’`, `’ OR ‘1’=‘1`, `" UNION SELECT`, `; DROP TABLE`, `SLEEP(5)`) to every endpoint parameter and assert normal behaviour (400 or empty results, never 500 with SQL errors, never slow responses). Static analysis (Bandit for Python, SpotBugs/Find Security Bugs or Semgrep for Java) flags string-built SQL. Tools like sqlmap belong in authorised security testing.', 'Code review rule: any SQL string containing `+`, f-strings or `.format()` with variables gets a second look.'],
      c: ['tip', 'Semgrep/Bandit rules for string-built SQL catch most regressions in CI.'],
      o: { note: { t: 'pytest/JUnit: payloads → 4xx or empty, never SQL errors · Semgrep in CI' } }, m: ['0', 'none', 'DML only', '+CI'] },
    { tag: 'CASE', n: 'Second-order', h: 'Case: second-order injection and other variants',
      p: ['**Second-order injection**: an attacker registers with the username `admin’--`. The sign-up code uses parameters, so the value is stored safely. Later, a password-reset job reads the username from the database and builds `"UPDATE users SET password = ? WHERE username = ‘" + username + "’"`, trusting data that came from its own database. The stored payload now executes and resets the admin’s password. Lesson: data from your database is still user input; parameterise every query, not just the ones fed by HTTP requests.',
        '**Blind injection**: the page shows no SQL errors or data, but the attacker can still ask yes/no questions through behaviour (“if the first letter of the admin hash is ‘a’, sleep 5 seconds”: time-based) or through different page content (boolean-based), and extract data one bit at a time with automated tools such as sqlmap. Hiding error messages is good hygiene but not a defence.',
        '**ORM and dynamic SQL injection**: ORMs are safe when you use their parameter binding, and unsafe when you concatenate strings into raw queries (`createNativeQuery("… " + sort)`, `text(f"… {col}")`), into ORDER BY clauses, or into stored procedures that build SQL with CONCAT and PREPARE. The defences are the ones from this capstone: parameters for values, allow-lists for identifiers, least privilege for damage control.'],
      c: ['warn', 'Values read from your own database are still untrusted. Parameterise every query.'],
      o: { note: { t: 'stored: username = “admin’--” → later: "… WHERE username = ‘" + username + "’" → injected' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: SQL injection',
      table: [['Defence', 'How'], ['Values', 'Placeholders: %s / :name / ? everywhere'], ['ORMs', 'Bind parameters; avoid string-built JPQL/text()'], ['Identifiers', 'Allow-lists mapped to safe SQL'], ['Privileges', 'App DML only, no FILE/DDL'], ['Driver', 'No multi-statements'], ['Errors', 'Generic to users, detailed in logs'], ['Tests', 'Payload tests, Semgrep/Bandit/SpotBugs']],
      c: ['tip', 'Last capstone: running MySQL in production.'],
      o: { note: { t: 'Code stays code, data stays data.' } }, m: ['0', 'none', 'DML only', 'CI'] },
  ],
  code: { title: 'PYTHON + JAVA + SQL', src: `# ---------- Python (mysql-connector / PyMySQL) ----------
SORTS = {"price": "price", "newest": "created_at", "name": "name"}
DIRS = {"asc": "ASC", "desc": "DESC"}

def search_products(cur, q: str, sort: str = "name", direction: str = "asc", limit: int = 20):
    if sort not in SORTS or direction not in DIRS:
        raise ValueError("bad sort")                         # → HTTP 400
    limit = max(1, min(int(limit), 100))
    sql = (f"SELECT id, name, price FROM products "
           f"WHERE name LIKE %s ORDER BY {SORTS[sort]} {DIRS[direction]} LIMIT %s")   # identifiers from allow-list
    cur.execute(sql, (f"%{q}%", limit))                      # values as parameters
    return cur.fetchall()

# ✗ never:  cur.execute("SELECT … WHERE name LIKE '%" + q + "%'")

# ---------- SQLAlchemy ----------
# stmt = select(Product).where(Product.name.like(f"%{q}%")).order_by(SORT_COLS[sort]).limit(limit)

# ---------- Java (JDBC) ----------
# private static final Map<String, String> SORTS = Map.of("price", "price", "newest", "created_at", "name", "name");
# String col = SORTS.get(sort); if (col == null) throw new IllegalArgumentException("bad sort");
# String sql = "SELECT id, name, price FROM products WHERE name LIKE ? ORDER BY " + col + " LIMIT ?";
# try (PreparedStatement ps = conn.prepareStatement(sql)) {
#     ps.setString(1, "%" + q + "%");
#     ps.setInt(2, Math.min(limit, 100));
#     try (ResultSet rs = ps.executeQuery()) { … }
# }
# JDBC URL: keep allowMultiQueries=false (default)

# ---------- MySQL: least privilege for the app account ----------
# CREATE USER 'app'@'10.0.%' IDENTIFIED BY '…' REQUIRE SSL;
# GRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO 'app'@'10.0.%';   -- no FILE, no DDL, no other schemas

# ---------- Test (pytest) ----------
PAYLOADS = ["'", "' OR '1'='1", "x%' UNION SELECT id, email FROM users -- ", "1; DROP TABLE products"]
def test_search_rejects_injection(client):
    for p in PAYLOADS:
        r = client.get("/products", params={"q": p})
        assert r.status_code in (200, 400)
        assert "users" not in r.text and "SQL" not in r.text` },
  quiz: [
    ['What actually prevents SQL injection?', ['Escaping quotes by hand', 'Parameterised queries (placeholders) for all values', 'Input length limits'], 1, 'Values travel separately from the SQL text.'],
    ['How should a user-chosen sort column be handled?', ['Bind it with ?', 'Map it through an allow-list of known column names', 'Escape it'], 1, 'Placeholders work only for values.'],
    ['Which privilege should the app account NOT have?', ['SELECT', 'FILE', 'UPDATE'], 1, 'FILE enables reading/writing server files (INTO OUTFILE).'],
  ],
},

'capstone-mysql-production': {
  min: 20,
  learn: ['Plan backups (logical and physical) and point-in-time recovery', 'Set up replication and understand lag', 'Plan high availability and failover', 'Monitor the metrics that matter', 'Change schemas on large live tables safely', 'Write a production readiness checklist for MySQL'],
  met: ['RPO', 'RTO', 'Replica lag', 'Readiness'],
  nodes: {
    primary: { k: 'db', x: 430, y: 120, l: 'Primary', i: 'db', sub: 'writes, binlog (GTID)', w: 210 },
    r1: { k: 'db', x: 800, y: 70, l: 'Replica 1', i: 'db', sub: 'reads, failover candidate', w: 230 },
    r2: { k: 'db', x: 800, y: 200, l: 'Replica 2', i: 'db', sub: 'reports, backups', w: 200 },
    backup: { k: 'doc', x: 800, y: 340, l: 'Backups + binlogs', i: 'doc', sub: 'object storage', w: 220 },
    app: { k: 'user', x: 110, y: 120, n: 3, l: 'Application', sub: 'via proxy / router' },
    mon: { x: 430, y: 330, l: 'Monitoring', i: 'chart', sub: 'lag, QPS, connections, slow log', w: 260 },
    note: { k: 'text', x: 430, y: 460, w: 640, l: 'OPS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'One server', h: 'One MySQL server and no plan',
      p: ['The shop runs on a single MySQL server with a nightly `mysqldump` to the same disk. The disk fails on a Tuesday afternoon: the database and the backup are gone. Even if the dump had survived, it would lose everything since midnight, and restoring 200 GB from a logical dump would take most of a day.', 'Running MySQL in production means deciding, in advance, how much data you may lose (**RPO**) and how long you may be down (**RTO**), then building to meet those numbers.'],
      c: ['key', 'RPO = acceptable data loss. RTO = acceptable downtime. Design backups and HA to meet them.'],
      show: ['app', 'primary', 'note'], o: { primary: { s: 'bad', sub: 'single disk, backup on same disk' }, note: { t: 'disk failure → database and backup lost · RPO ∞ · RTO days' } }, f: [['app', 'primary', 'good', 'all traffic']], m: ['!∞', '!days', '–', '!no'] },
    { tag: 'SOLUTION', n: 'Backups', h: 'Backups and point-in-time recovery',
      p: ['Combine **physical** backups (Percona XtraBackup or MySQL Enterprise Backup, or MySQL Shell `util.dumpInstance()` for fast logical dumps; managed services take snapshots) with continuous **binary log** archiving. To recover to 14:32:10 yesterday: restore the last full backup, then replay binlogs up to just before the bad statement (`mysqlbinlog --stop-datetime=...` or by GTID).', 'Store backups off the server (object storage, another region), encrypt them, and **test restores regularly**; a backup that has never been restored is unproven.'],
      c: ['key', 'Full backups + archived binlogs = point-in-time recovery. Test restores.'],
      add: ['backup'], o: { backup: { s: 'good', sub: 'nightly full + binlogs every 5 min' }, note: { t: 'restore full backup → mysqlbinlog --stop-datetime="2026-11-27 14:32:09" | mysql' } }, f: [['primary', 'backup', 'good', 'binlogs']], m: ['+≤5 min', '!hours', '–', 'no'] },
    { tag: 'THEORY', n: 'RPO & RTO', h: 'Theory: RPO, RTO and the binary log',
      p: ['Recovery planning starts with two numbers agreed with the business. **RPO** (recovery point objective): how much data may be lost in a disaster, measured in time (“at most 5 minutes of orders”). **RTO** (recovery time objective): how long the service may be down while recovering (“back within 1 hour”). Every backup and replication choice should be justified by these targets, and tested against them.',
        'MySQL’s key tool for a small RPO is the **binary log**: an ordered record of every committed change (in ROW format, the changed rows). A full backup (taken with mysqldump, MySQL Shell’s dump utilities, Percona XtraBackup or storage snapshots) gives a consistent starting point; replaying the binlog from that backup’s position up to a moment just before the disaster gives **point-in-time recovery** (PITR). With binlogs copied off the server continuously, RPO can be seconds.',
        'RTO depends on how long restore and replay take, which grows with data size: restoring a 2 TB logical dump can take many hours, a physical backup or snapshot much less, and promoting an up-to-date replica takes seconds to minutes. That is why serious setups combine **replicas** (fast failover, small RTO) with **backups plus binlogs** (protection against mistakes that replicas faithfully copy, such as an accidental DROP TABLE).'],
      c: ['key', 'RPO = how much data you may lose; RTO = how long you may be down. Backups + binlogs give PITR; replicas give fast failover.'],
      table: [['Tool', 'Helps with', 'Does not help with'], ['Replica', 'server failure (RTO)', 'DROP TABLE (replicated too)'], ['Full backup', 'disasters, mistakes', 'changes after the backup'], ['Backup + binlog (PITR)', 'mistakes, small RPO', 'slow restore if data is huge']],
      o: { note: { t: 'full backup (Sunday) + binlog replay to 14:31:59 → state just before the 14:32 DROP TABLE' } } },
    { tag: 'CONCEPT', n: 'Replication', h: 'Replication: copies that follow the primary',
      p: ['The primary writes every change to its **binary log**; replicas fetch it (I/O thread), store it in a relay log, and apply it (SQL threads, parallel in MySQL 8). Use **GTIDs** (global transaction identifiers) so failover and re-pointing replicas are simple. Default replication is **asynchronous**: a replica may lag behind; **semi-synchronous** replication makes the primary wait until at least one replica has received each transaction, reducing data loss on failover.', 'Replicas serve read traffic and reports, host backups (taking load off the primary), and are failover candidates.'],
      c: ['warn', 'Async replicas can lag: reading your own write from a replica may return old data.'],
      add: ['r1', 'r2'], o: { r1: { s: 'good', sub: 'lag 0.2 s' }, r2: { s: 'good', sub: 'reports + backups' }, note: { t: 'GTID-based replication · semi-sync to Replica 1 · replica_parallel_workers = 8' } }, f: [['primary', 'r1', 'good', 'binlog'], ['primary', 'r2', 'good', 'binlog']], m: ['≤5 min', 'hours', '+0.2 s', 'no'] },
    { tag: 'SOLUTION', n: 'Failover', h: 'High availability and failover',
      p: ['When the primary fails, promote the most up-to-date replica and redirect the application. Options: **MySQL InnoDB Cluster** (Group Replication + MySQL Router, automatic failover), Orchestrator or MHA with a proxy, or a **managed service** (Amazon RDS/Aurora Multi-AZ, Cloud SQL HA, Azure Flexible Server) that does it for you in about a minute.', 'Applications connect through a router/proxy or a DNS endpoint, retry on connection errors, and must tolerate a brief write outage.'],
      c: ['tip', 'Managed MySQL HA is often the most reliable choice unless you have a DBA team.'],
      o: { app: { sub: 'via MySQL Router / endpoint' }, r1: { sub: 'promoted on failure' }, note: { t: 'primary down → promote Replica 1 (GTID) → router redirects → ~30–60 s write outage' } }, f: [['app', 'primary', 'good', 'writes'], ['app', 'r2', 'good', 'reads']], m: ['≤5 min', '+~1 min', '0.2 s', 'no'] },
    { tag: 'SOLUTION', n: 'Monitoring', h: 'What to monitor',
      p: ['Watch: queries per second and latency (from performance_schema / slow log), **connections** vs `max_connections`, **replication lag** (`SHOW REPLICA STATUS`: Seconds_Behind_Source, or better, heartbeat tables), **InnoDB buffer pool hit rate** and size, **history list length** (long transactions), deadlocks, disk space and IOPS, and errors in the error log. Tools: Percona Monitoring and Management, Prometheus mysqld_exporter + Grafana, cloud provider metrics.', 'Alert on symptoms users feel (latency, errors, lag beyond what reads tolerate) and on capacity trends (disk 80%).'],
      c: ['key', 'Lag, connections, latency, buffer pool, history list, disk: the core MySQL dashboard.'],
      add: ['mon'], o: { mon: { s: 'good' }, note: { t: 'alerts: lag > 5 s · connections > 80% · p95 > 200 ms · disk > 80% · history list > 1M' } }, f: [['mon', 'primary', 'good', 'metrics'], ['mon', 'r1', 'good', 'lag']], m: ['≤5 min', '~1 min', '0.2 s', '+partial'] },
    { tag: 'SOLUTION', n: 'Schema changes', h: 'Changing large tables while live',
      p: ['`ALTER TABLE orders ADD COLUMN ...` on a 500 GB table: use `ALGORITHM=INSTANT` when possible (adding columns, MySQL 8.0.29+ in any position), otherwise `INPLACE, LOCK=NONE`; for changes that rebuild the table, online schema change tools (**gh-ost** or **pt-online-schema-change**) copy the table in the background and swap it in, throttling on replica lag.', 'Always run migrations through your migration tool (Alembic/Liquibase/Flyway), test on a production-sized copy, and follow expand/contract so old and new application versions both work.'],
      c: ['warn', 'Test big ALTERs on a production-sized copy; replica lag during rebuilds can break read-your-writes.'],
      o: { note: { t: 'gh-ost --alter="ADD INDEX ix_status_date (status, ordered_at)" --max-lag-millis=1500 --execute' } } },
    { tag: 'SOLUTION', n: 'Checklist', h: 'Production readiness checklist',
      p: ['**Data safety**: backups off-host + binlog archiving, restore tested, RPO/RTO documented. **Availability**: replicas, automated or rehearsed failover, apps retry. **Durability settings**: `innodb_flush_log_at_trx_commit=1`, `sync_binlog=1`, InnoDB everywhere. **Security**: least-privilege accounts, TLS, no root from apps, patched version. **Performance**: buffer pool ≈ 50–75% of RAM on dedicated servers, slow query log, indexes reviewed. **Operations**: monitoring and alerts, runbooks, schema changes via migrations.', 'Walk it before launch and after every major change.'],
      c: ['key', 'A written checklist, reviewed regularly, is what “production-ready” means.'],
      o: { primary: { s: 'good', sub: 'durable, monitored' }, note: { t: 'backups ✓ restore tested ✓ replicas ✓ failover ✓ durability ✓ least privilege ✓ monitoring ✓ migrations ✓' } }, m: ['≤5 min', '~1 min', '0.2 s', '+yes'] },
    { tag: 'CONCEPT', n: 'Upgrades & versions', h: 'Versions, upgrades and the MySQL release model',
      p: ['Since 2023 MySQL publishes two kinds of releases. **LTS (long-term support)** versions, starting with **8.4**, receive bug and security fixes for years without behaviour changes; **Innovation** releases (9.x) ship new features every quarter and are supported only until the next one. Production systems normally run an LTS version and upgrade from one LTS to the next. MySQL 8.0 reached end of life in April 2026, so 8.0 servers should move to 8.4.',
        'Upgrades need the same care as schema changes. Read the release notes for removed features and changed defaults (8.4, for example, disables mysql_native_password by default and changes some InnoDB defaults). Run `util.checkForServerUpgrade()` from MySQL Shell, which reports incompatibilities. Upgrade a **replica first**, let it run with real replicated traffic, compare query plans and performance, then fail over to it, keeping the old primary as a rollback path.',
        'Managed services (Amazon RDS/Aurora, Google Cloud SQL, Azure Database for MySQL) automate backups, replicas, failover and minor upgrades, which removes much of this checklist; you still own schema design, indexes, query performance, major-version testing and access control. Either way, write the runbook before you need it.'],
      c: ['tip', 'Run an LTS version (8.4) in production; upgrade a replica first and fail over to it.'],
      o: { note: { t: 'LTS 8.4 (years of fixes) · Innovation 9.x (quarterly) · upgrade: checkForServerUpgrade → replica → failover' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: MySQL in production',
      table: [['Area', 'Practice'], ['Targets', 'RPO and RTO written down'], ['Backups', 'Physical/Shell dumps + binlog archive, off-host, restore-tested'], ['Replication', 'GTID, semi-sync where needed, watch lag'], ['HA', 'InnoDB Cluster / Orchestrator / managed Multi-AZ'], ['Monitoring', 'Lag, connections, latency, buffer pool, history list, disk'], ['Schema changes', 'INSTANT/INPLACE, gh-ost, migrations, expand/contract'], ['Durability', 'flush_log_at_trx_commit=1, sync_binlog=1'], ['Security', 'Least privilege, TLS, patching']],
      c: ['key', 'Congratulations: you have covered SQL from SELECT to running MySQL in production.'],
      o: { note: { t: 'Plan for failure: backups, replicas, monitoring, careful change.' } }, m: ['≤5 min', '~1 min', '0.2 s', 'yes'] },
  ],
  code: { title: 'SQL + SHELL', src: `-- my.cnf essentials (primary)
-- [mysqld]
-- server_id = 1
-- log_bin = mysql-bin
-- binlog_format = ROW
-- gtid_mode = ON
-- enforce_gtid_consistency = ON
-- innodb_flush_log_at_trx_commit = 1
-- sync_binlog = 1
-- innodb_buffer_pool_size = 24G          # ~60-75% of RAM on a dedicated 32 GB server
-- slow_query_log = ON
-- long_query_time = 0.2

-- Replication user and replica setup (MySQL 8.0.23+ syntax)
CREATE USER 'repl'@'10.0.%' IDENTIFIED BY '…' REQUIRE SSL;
GRANT REPLICATION SLAVE ON *.* TO 'repl'@'10.0.%';
-- on the replica:
CHANGE REPLICATION SOURCE TO SOURCE_HOST = '10.0.0.10', SOURCE_USER = 'repl', SOURCE_PASSWORD = '…',
  SOURCE_AUTO_POSITION = 1, SOURCE_SSL = 1;
START REPLICA;
SHOW REPLICA STATUS\\G          -- Replica_IO_Running, Replica_SQL_Running, Seconds_Behind_Source

-- Backups (shell)
-- mysqlsh root@primary -- util dumpInstance /backups/2026-11-28 --threads=8
-- xtrabackup --backup --target-dir=/backups/full-2026-11-28
-- Point-in-time recovery after restoring the full backup:
-- mysqlbinlog --start-position=… --stop-datetime="2026-11-27 14:32:09" mysql-bin.000123 | mysql -u root -p

-- Health queries
SHOW GLOBAL STATUS LIKE 'Threads_connected';
SHOW VARIABLES LIKE 'max_connections';
SELECT ROUND(100 * (1 - (SELECT VARIABLE_VALUE FROM performance_schema.global_status WHERE VARIABLE_NAME = 'Innodb_buffer_pool_reads')
                    / (SELECT VARIABLE_VALUE FROM performance_schema.global_status WHERE VARIABLE_NAME = 'Innodb_buffer_pool_read_requests')), 2)
       AS buffer_pool_hit_pct;

-- Online schema change on a large table
ALTER TABLE orders ADD COLUMN gift_note VARCHAR(200) NULL, ALGORITHM=INSTANT;
-- gh-ost --host=replica --database=shop --table=orders \\
--   --alter="ADD INDEX ix_orders_status_date (status, ordered_at)" --max-lag-millis=1500 --execute` },
  quiz: [
    ['What enables point-in-time recovery in MySQL?', ['Nightly dumps alone', 'A full backup plus archived binary logs replayed to a timestamp/GTID', 'Replicas alone'], 1, 'Replicas copy mistakes too; binlogs let you stop before them.'],
    ['What does semi-synchronous replication add?', ['Faster writes', 'The primary waits for at least one replica to receive each transaction', 'Automatic sharding'], 1, 'Less data loss on failover, slightly higher latency.'],
    ['How do you add an index to a 500 GB live table safely?', ['Plain ALTER at peak time', 'INPLACE/LOCK=NONE or an online tool like gh-ost, tested on a copy', 'Drop and recreate the table'], 1, 'Throttle on replica lag.'],
  ],
},
};
