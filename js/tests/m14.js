export default {
'capstone-ecommerce-schema': [
  ['m', "First step when designing an e-commerce schema?", ["Create indexes", "Gather requirements: entities, relationships, business rules and the main queries", "Pick column types", "Write triggers"], 1, "Requirements drive the model."],
  ['m', "How should order lines reference products and keep historical prices?", ["Only product_id", "product_id FK plus unit_price (and often a name/SKU snapshot) captured at purchase time", "Only the product name", "A JSON copy of the catalogue"], 1, "Prices change; invoices must not."],
  ['m', "Money columns should be…", ["FLOAT", "DECIMAL(12,2) (or integer cents) with an explicit currency", "VARCHAR", "DOUBLE"], 1, "Exact arithmetic."],
  ['m', "Order status is best modelled as…", ["Free text", "A constrained value (CHECK/ENUM or a lookup table) plus a status history table for auditing", "A boolean", "A JSON field"], 1, "Valid values and traceability."],
  ['m', "Addresses on orders should be…", ["References to the customer’s current address only", "Snapshots copied at order time (shipping/billing), optionally also referencing the address book", "Omitted", "In the products table"], 1, "Customers move; past shipments do not."],
  ['m', "Inventory decrement at checkout must be…", ["Done in the browser", "Atomic and guarded: UPDATE stock SET qty = qty - ? WHERE product_id = ? AND qty >= ? inside the order transaction", "Done nightly", "Unchecked"], 1, "Prevents overselling."],
  ['m', "Product variants (size/color) are usually modelled as…", ["Columns size1, size2", "A product table plus a variants/SKU table with attributes and their own stock", "JSON only", "Separate databases"], 1, "Each sellable unit is a SKU."],
  ['m', "A many-to-many between products and categories needs…", ["A list column", "A junction table product_categories(product_id, category_id)", "Two FKs in products", "A view"], 1, "Composite primary key."],
  ['m', "Which index supports ‘a customer’s orders, newest first’?", ["(status)", "(customer_id, ordered_at)", "(ordered_at)", "(id)"], 1, "Equality then sort."],
  ['m', "Payments should be stored…", ["As a column on orders only", "In a payments table (many per order: attempts, partial payments, refunds) with provider references and statuses", "In logs", "In JSON on customers"], 1, "Money flows need history."],
  ['m', "Why use surrogate BIGINT keys for orders while exposing a separate order number?", ["No reason", "Internal keys stay compact and stable; public numbers can be formatted, non-guessable and gap-tolerant", "MySQL requires it", "For sharding only"], 1, "Avoid exposing sequential ids if enumeration matters."],
  ['m', "Soft-deleting products that appear in past orders is preferable because…", ["It is faster", "Historical order lines must keep valid references; mark products inactive instead of deleting", "MySQL forbids deletes", "It saves space"], 1, "RESTRICT FKs protect history."],
  ['m', "Carts are often stored…", ["Only in cookies", "In tables (carts, cart_items) or a fast store (Redis) with expiry, converted to orders at checkout", "In orders with status 'cart' only", "Nowhere"], 1, "Different lifecycle from orders."],
  ['m', "A unique constraint that prevents double-charging on retries is…", ["UNIQUE(order_id)", "UNIQUE(provider, provider_payment_id) / an idempotency key", "PRIMARY KEY(amount)", "None"], 1, "Idempotent payment recording."],
  ['m', "Which data belongs in JSON in a shop schema?", ["Prices", "Flexible product specifications that vary by category", "Order totals", "Foreign keys"], 1, "Structured data stays relational."],
  ['m', "Reviews table key design?", ["No key", "id PK plus UNIQUE(product_id, customer_id) if one review per customer per product", "PK(product_id)", "PK(rating)"], 1, "Business rule as a constraint."],
  ['m', "Coupons that apply once per customer are enforced with…", ["Application checks only", "A redemptions table with UNIQUE(coupon_id, customer_id)", "A trigger only", "A view"], 1, "Concurrency-safe."],
  ['m', "Order totals stored on orders are acceptable when…", ["Never", "They are snapshots computed at placement (subtotal, tax, discount, total) and reconciled with lines", "Always mutable", "Computed by triggers only"], 1, "Invoices are immutable records."],
  ['m', "Which FK action fits orders.customer_id?", ["CASCADE", "RESTRICT (never delete customers with orders; anonymize instead)", "SET NULL always", "No FK"], 1, "Protect history."],
  ['m', "Time zones for order timestamps:", ["Store local time", "Store UTC (DATETIME/TIMESTAMP) and convert for display", "Store strings", "Store epoch strings"], 1, "Consistency across regions."],
  ['o', `-- Junction table for product categories
CREATE TABLE categories (id INT PRIMARY KEY, name VARCHAR(30));
CREATE TABLE product_categories (product_id INT, category_id INT, PRIMARY KEY (product_id, category_id));
INSERT INTO categories VALUES (1, 'Office'), (2, 'Ergonomic');
INSERT INTO product_categories VALUES (1, 1), (1, 2), (2, 1), (2, 2), (5, 1);
SELECT c.name, COUNT(*) FROM categories c JOIN product_categories pc ON pc.category_id = c.id
GROUP BY c.name ORDER BY c.name;`, ["Ergonomic, 2 | Office, 3", "Office, 3", "Ergonomic, 3 | Office, 2", "Office, 5"], 0, "A product can be in several categories."],
  ['o', `-- Guarded stock decrement prevents overselling
CREATE TABLE stock (product_id INT PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES (4, 1);
UPDATE stock SET qty = qty - 1 WHERE product_id = 4 AND qty >= 1;
UPDATE stock SET qty = qty - 1 WHERE product_id = 4 AND qty >= 1;
SELECT qty FROM stock;`, ["0", "-1", "1", "NULL"], 0, "The second buyer’s update matches no row; the app reports ‘out of stock’."],
  ['o', `-- Price snapshot: list price changed after the sale
UPDATE products SET price = 459.00 WHERE id = 1;
SELECT oi.unit_price FROM order_items oi WHERE oi.order_id = 106 AND oi.product_id = 1;`, ["499", "459", "479", "NULL"], 0, "The order keeps the price at the time of sale."],
  ['o', `-- One review per customer per product
CREATE TABLE reviews (id INT PRIMARY KEY, product_id INT, customer_id INT, stars INT,
  UNIQUE (product_id, customer_id));
INSERT INTO reviews VALUES (1, 4, 2, 5), (2, 4, 1, 4), (3, 5, 2, 3);
SELECT product_id, ROUND(AVG(stars), 1) FROM reviews GROUP BY product_id ORDER BY product_id;`, ["4, 4.5 | 5, 3", "4, 9 | 5, 3", "4, 4.5", "5, 3"], 0, "Average rating per product."],
  ['o', `-- Coupon redemptions: UNIQUE (coupon_id, customer_id)
CREATE TABLE redemptions (coupon_id INT, customer_id INT, PRIMARY KEY (coupon_id, customer_id));
INSERT INTO redemptions VALUES (1, 1), (1, 2), (2, 1);
SELECT COUNT(*) FROM redemptions WHERE coupon_id = 1;`, ["2", "3", "1", "0"], 0, "Each customer can redeem coupon 1 once."],
  ['o', `-- Order totals from lines (subtotal) and a 20% tax
SELECT ROUND(SUM(qty * unit_price), 2), ROUND(SUM(qty * unit_price) * 1.2, 2)
FROM order_items WHERE order_id = 102;`, ["156.5, 187.8", "156.5, 156.5", "187.8, 156.5", "119, 142.8"], 0, "Snapshot subtotal and total at placement."],
  ['o', `-- Payments: several per order (attempts, partial)
CREATE TABLE payments (id INT PRIMARY KEY, order_id INT, amount DECIMAL(10,2), status VARCHAR(10));
INSERT INTO payments VALUES (1, 106, 787.90, 'failed'), (2, 106, 787.90, 'captured'), (3, 103, 683.00, 'captured');
SELECT order_id, SUM(amount) FROM payments WHERE status = 'captured' GROUP BY order_id ORDER BY order_id;`, ["103, 683 | 106, 787.9", "106, 1575.8", "103, 683", "103, 683 | 106, 1575.8"], 0, "Only captured payments count."],
  ['o', `-- Idempotent payment recording: duplicate provider ids are rejected; check for existing first
CREATE TABLE payments (provider_ref VARCHAR(20) PRIMARY KEY, order_id INT);
INSERT INTO payments VALUES ('pi_123', 106);
SELECT COUNT(*) FROM payments WHERE provider_ref = 'pi_123';`, ["1", "2", "0", "NULL"], 0, "A retried webhook with the same reference would violate the key instead of double-recording."],
  ['o', `-- Status history
CREATE TABLE order_status_history (order_id INT, status VARCHAR(10), at DATETIME);
INSERT INTO order_status_history VALUES (101, 'pending', '2025-06-01 10:15:00'), (101, 'paid', '2025-06-01 10:16:00'), (101, 'shipped', '2025-06-02 09:00:00');
SELECT status FROM order_status_history WHERE order_id = 101 ORDER BY at DESC LIMIT 1;`, ["shipped", "pending", "paid", "(no rows)"], 0, "Current status = latest history entry (also stored on orders for speed)."],
  ['o', `-- Inactive instead of deleted products
ALTER TABLE products ADD COLUMN active TINYINT NOT NULL DEFAULT 1;
UPDATE products SET active = 0 WHERE id = 7;
SELECT COUNT(*) FROM products WHERE active = 1;`, ["6", "7", "1", "0"], 0, "Order 105 still references product 7 safely."],
  ['o', `-- Customer lifetime value for a dashboard
SELECT c.name, SUM(oi.qty * oi.unit_price) AS ltv
FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY c.id, c.name ORDER BY ltv DESC LIMIT 2;`, ["Ada Lovelace, 1030.3 | Katherine Johnson, 787.9", "Ada Lovelace, 1030.3 | Grace Hopper, 755", "Katherine Johnson, 787.9 | Ada Lovelace, 1030.3", "Ada Lovelace, 558.8 | Grace Hopper, 683"], 0, "Top customers by revenue."],
  ['o', `-- Variants: each SKU has its own stock
CREATE TABLE variants (sku VARCHAR(20) PRIMARY KEY, product_id INT, size CHAR(1), stock INT);
INSERT INTO variants VALUES ('CHR-S', 2, 'S', 3), ('CHR-M', 2, 'M', 0), ('CHR-L', 2, 'L', 5);
SELECT GROUP_CONCAT(size ORDER BY size SEPARATOR ',') FROM variants WHERE product_id = 2 AND stock > 0;`, ["L,S", "S,M,L", "M", "S,L"], 0, "Sizes in stock (sorted alphabetically: L before S)."],
  ['t', "Design the core tables of an online shop and justify the keys and constraints.", "customers(id BIGINT PK, email VARCHAR UNIQUE, name, created_at); addresses(id PK, customer_id FK, …); products(id PK, sku UNIQUE, name, active, …) with variants/skus(id PK, product_id FK, attributes, price DECIMAL, stock); categories and product_categories(product_id, category_id, PK both); orders(id PK, public_number UNIQUE, customer_id FK RESTRICT, status CHECK, placed_at, shipping address snapshot columns, subtotal/tax/total DECIMAL snapshot); order_items(order_id FK, line_no, sku_id FK, qty CHECK > 0, unit_price, PK(order_id, line_no)); payments(id PK, order_id FK, provider_ref UNIQUE, amount, status).\nKeys give identity, uniques encode business rules, FKs protect references, CHECKs protect domains, snapshots preserve history."],
  ['t', "How do you prevent overselling under concurrent checkouts?", "Within the checkout transaction, decrement stock with a guarded atomic update for each line: UPDATE skus SET stock = stock - ? WHERE id = ? AND stock >= ?, and check the affected row count; if 0, roll back and report out of stock. Process lines in a consistent order (by sku id) to avoid deadlocks.\nAlternatives: SELECT … FOR UPDATE on the SKU rows, then update; reservations with expiry for carts; or a queue for extremely hot items. Never read stock, compute in the app and write back."],
  ['t', "Which facts should be snapshotted on an order and why?", "Unit prices, discounts, tax rates and amounts, currency, product name/SKU, shipping and billing addresses, and computed totals at the moment of placement. These describe a completed business transaction and legal document; later changes to products, prices, tax rules or customer addresses must not alter past orders.\nKeep references (product_id, customer_id) for joins and analytics alongside the snapshots."],
  ['t', "What indexes would you create for the main shop queries?", "orders(customer_id, placed_at) for order history; orders(status, placed_at) for operations dashboards; order_items(sku_id) for product sales; UNIQUE customers(email); products(category…) or product_categories(category_id, product_id) for browsing; payments(order_id) and UNIQUE(provider_ref); FULLTEXT on product name/description for search (or an external engine).\nFKs need indexes anyway. Validate with EXPLAIN on real queries and avoid redundant indexes."],
  ['t', "How would you model payments, refunds and partial payments?", "A payments table with one row per attempt/transaction: order_id, provider, provider_ref (UNIQUE), type (authorization, capture, refund), amount, currency, status, timestamps, raw response JSON for audits. Refunds are separate rows (negative or typed), never updates to the original payment.\nThe order’s paid amount is the sum of captured minus refunded rows; state transitions are recorded, and webhooks are idempotent via the unique provider reference."],
  ['t', "How would you handle product variants and attributes?", "products hold shared information (name, description, brand); skus/variants hold each sellable combination with its own SKU code, price, stock and attributes (size, colour). Attributes common to all products can be columns; variable attributes per category can be JSON (with generated columns for filterable ones) or attribute tables.\nOrder lines reference the SKU. Constraints: UNIQUE sku code, UNIQUE (product_id, size, colour) to prevent duplicates."],
  ['t', "What are the trade-offs of storing order totals on the orders table?", "Pros: fast listing and reporting without aggregating lines; a legal snapshot of what was charged; stable even if line data were later corrected. Cons: redundancy that can drift if lines change after placement.\nMitigate: compute and store totals in the same transaction that creates the lines, make orders immutable after placement (changes via adjustments/refunds), and reconcile periodically with a query comparing stored totals with line sums."],
  ['t', "How should deletions and GDPR erasure be handled in a shop database?", "Business records (orders, invoices) usually must be retained for legal reasons, so customers are not hard-deleted when they have orders (FK RESTRICT). Instead, anonymize personal data (name, email, addresses → placeholders), keep financial data, and record the erasure request. Products are deactivated rather than deleted.\nDesign PII in identifiable columns/tables to make anonymization straightforward, and make sure backups and replicas follow retention policies."],
  ['t', "How would you make the checkout endpoint idempotent?", "The client sends an idempotency key (UUID) with the request. The server stores it in a table with UNIQUE(key) inside the checkout transaction, together with the created order id. A retry with the same key finds the existing record and returns the same order instead of creating another.\nPayment provider webhooks use the provider’s event/payment id as a unique key for the same purpose."],
  ['t', "Which parts of a shop are good candidates for other stores besides MySQL?", "Carts and sessions (Redis with TTL), product search and facets (Elasticsearch/OpenSearch fed by CDC), recommendations (graph or ML feature stores), analytics (warehouse fed by CDC), images (object storage with URLs in MySQL), and caching hot product pages (CDN/Redis).\nOrders, payments, inventory and customers stay in MySQL as the system of record because they need transactions and integrity."],
  ['c', "Guarded checkout", "The extra table `stock(product_id, qty)` has product 4 with qty 2. Simulate three buyers each taking **1** unit with guarded updates, then return the final `qty`.", `UPDATE stock SET qty = qty - 1 WHERE product_id = 4;
UPDATE stock SET qty = qty - 1 WHERE product_id = 4;
UPDATE stock SET qty = qty - 1 WHERE product_id = 4;
SELECT qty FROM stock WHERE product_id = 4;`, `CREATE TABLE stock (product_id INT PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES (4, 2);`, `UPDATE stock SET qty = qty - 1 WHERE product_id = 4 AND qty >= 1;
UPDATE stock SET qty = qty - 1 WHERE product_id = 4 AND qty >= 1;
UPDATE stock SET qty = qty - 1 WHERE product_id = 4 AND qty >= 1;
SELECT qty FROM stock WHERE product_id = 4;`],
  ['c', "Order totals report", "Return each **non-cancelled** order’s `id`, `subtotal` (sum of lines) and `total` = subtotal × 1.2 rounded to 2 decimals, ordered by id.", `SELECT id FROM orders ORDER BY id;`, '', `SELECT o.id, SUM(oi.qty * oi.unit_price) AS subtotal, ROUND(SUM(oi.qty * oi.unit_price) * 1.2, 2) AS total
FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY o.id
ORDER BY o.id;`, true],
  ['c', "Best sellers", "Return the top 3 products by **units sold** in non-cancelled orders: `name, units`, ordered by units descending then name.", `SELECT name FROM products LIMIT 3;`, '', `SELECT p.name, SUM(oi.qty) AS units
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.status <> 'cancelled'
GROUP BY p.id, p.name
ORDER BY units DESC, p.name
LIMIT 3;`, true],
],

'capstone-analytics': [
  ['m', "A **cohort** in retention analysis is…", ["A table", "A group of users sharing a start event period (e.g. first order month)", "A query plan", "An index"], 1, "Then measure their activity in later periods."],
  ['m', "Month-1 retention of a cohort is…", ["New users in month 1", "The share of the cohort active again in the month after their first month", "Total revenue", "Churned users"], 1, "Active in M+1 / cohort size."],
  ['m', "A conversion funnel counts…", ["Revenue", "Users reaching each successive step (view → cart → checkout → purchase)", "Errors", "Pages"], 1, "Often requiring steps in order."],
  ['m', "Top-N per group is best done with…", ["GROUP BY LIMIT", "ROW_NUMBER()/RANK() OVER (PARTITION BY … ORDER BY …) filtered in an outer query", "HAVING", "DISTINCT"], 1, "Classic interview pattern."],
  ['m', "How do you compute a median in MySQL 8 (no MEDIAN function)?", ["AVG", "Number rows with ROW_NUMBER and COUNT over the set, then average the middle one or two values", "MAX/2", "PERCENTILE_CONT exists"], 1, "Or PERCENT_RANK/CUME_DIST approaches."],
  ['m', "Running totals per day require…", ["GROUP BY only", "Daily aggregation, then SUM(…) OVER (ORDER BY day)", "A self join only", "A trigger"], 1, "Aggregate, then window."],
  ['m', "Month-over-month growth uses…", ["NTILE", "LAG over the monthly series", "RANK", "DISTINCT"], 1, "(this − previous) / previous."],
  ['m', "Daily active users (DAU) counts…", ["Events", "Distinct users with at least one event per day", "New users", "Sessions"], 1, "COUNT(DISTINCT user_id) per day."],
  ['m', "Why use a calendar/date series in analytics queries?", ["Style", "To include periods with zero activity", "Speed", "Indexes"], 1, "LEFT JOIN facts to dates."],
  ['m', "Average order value (AOV) is…", ["Revenue / customers", "Revenue / number of orders", "Max order", "Average line"], 1, "Compute order totals first."],
  ['m', "Repeat purchase rate is…", ["Orders / days", "Share of customers with 2+ orders", "Average lines", "Refund rate"], 1, "Customers with COUNT(*) ≥ 2 / customers with ≥ 1."],
  ['m', "When ranking with ties in a leaderboard you should decide between…", ["SUM and AVG", "ROW_NUMBER, RANK and DENSE_RANK semantics", "LAG and LEAD", "UNION and JOIN"], 1, "Ties matter."],
  ['m', "Which filter belongs in HAVING?", ["status <> 'cancelled'", "COUNT(*) >= 2 per customer", "ordered_at >= …", "city = 'London'"], 1, "Aggregate conditions."],
  ['m', "A sessionization query relies on…", ["GROUP BY user", "LAG of timestamps and a running sum of ‘new session’ flags", "NTILE", "UNION"], 1, "Gaps and islands."],
  ['m', "Why aggregate orders before joining to customers for AOV per city?", ["Style", "To avoid fan-out from lines distorting counts and averages", "Indexes", "Locks"], 1, "Grain discipline."],
  ['m', "PERCENT_RANK is useful to…", ["Count rows", "Place each value within the distribution (0 to 1), e.g. percentiles", "Sum values", "Join tables"], 1, "Approximate percentiles."],
  ['m', "Churn in month M is…", ["New users", "Users active in M−1 but not in M", "All users", "Refunds"], 1, "An anti-join between months."],
  ['m', "Interviewers often ask for ‘second highest salary’. A robust answer uses…", ["LIMIT 1 OFFSET 1 only", "DENSE_RANK() = 2 (or MAX below MAX) and handles ‘no second value’ with NULL", "MAX only", "COUNT"], 1, "Ties and empty results."],
  ['m', "Event timestamps for daily metrics should be converted…", ["Never", "To the business time zone before truncating to dates", "To strings", "To epoch only"], 1, "Day boundaries depend on zone."],
  ['m', "Analytics on a production primary should be…", ["Encouraged", "Avoided for heavy queries: use replicas or a warehouse", "Done at peak", "Done with SERIALIZABLE"], 1, "Protect OLTP latency."],
  ['o', `-- Cohort = month of first order; how many customers per cohort?
SELECT m, COUNT(*) FROM (
  SELECT customer_id, DATE_FORMAT(MIN(ordered_at), '%Y-%m') AS m FROM orders GROUP BY customer_id
) f GROUP BY m ORDER BY m;`, ["2025-06, 2 | 2025-07, 2 | 2025-08, 1", "2025-06, 3 | 2025-07, 3 | 2025-08, 2", "2025-06, 2 | 2025-07, 3", "2025-06, 5"], 0, "Ada and Grace started in June, Alan and Katherine in July, Linus in August."],
  ['o', `-- Of the June cohort, who ordered again in a later month?
WITH first AS (SELECT customer_id, MIN(ordered_at) AS f FROM orders GROUP BY customer_id)
SELECT COUNT(DISTINCT o.customer_id) FROM orders o JOIN first ON first.customer_id = o.customer_id
WHERE DATE_FORMAT(first.f, '%Y-%m') = '2025-06' AND DATE_FORMAT(o.ordered_at, '%Y-%m') > '2025-06';`, ["2", "1", "0", "5"], 0, "Ada (August) and Grace (July) both came back."],
  ['o', `-- Median order total (8 orders: average of the 4th and 5th values)
WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id),
r AS (SELECT total, ROW_NUMBER() OVER (ORDER BY total) AS rn, COUNT(*) OVER () AS n FROM t)
SELECT AVG(total) FROM r WHERE rn IN (FLOOR((n + 1) / 2.0), CEIL((n + 1) / 2.0));`, ["282.75", "315", "384.09", "250.5"], 0, "Sorted totals: 72, 156.5, 249, 250.5, 315, 558.8, 683, 787.9; median = (250.5 + 315) / 2."],
  ['o', `-- Average order value
WITH t AS (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id)
SELECT ROUND(AVG(total), 2) FROM t;`, ["384.09", "219.48", "282.75", "3072.7"], 0, "Order-level average, not line-level."],
  ['o', `-- Repeat purchase rate (%)
SELECT ROUND(100.0 * SUM(n >= 2) / COUNT(*), 1) FROM (
  SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id
) c;`, ["40", "20", "60", "33.3"], 0, "2 of 5 ordering customers ordered more than once."],
  ['o', `-- Top product per category by revenue
SELECT category, name FROM (
  SELECT p.category, p.name, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(oi.qty * oi.unit_price) DESC, p.id) AS rn
  FROM order_items oi JOIN products p ON p.id = oi.product_id
  GROUP BY p.category, p.name, p.id
) t WHERE rn = 1 ORDER BY category;`, ["decor, Plant pot | electronics, 27\" monitor | furniture, Standing desk | lighting, Desk lamp", "decor, Plant pot | electronics, Mechanical keyboard | furniture, Office chair | lighting, Desk lamp", "electronics, 27\" monitor | furniture, Standing desk", "decor, Plant pot"], 0, "Monitor revenue 973 beats keyboard 357; desk 978 beats chair 498."],
  ['o', `-- Funnel: customers who ordered, who had a paid or shipped order, who had a shipped order
SELECT COUNT(DISTINCT customer_id),
       COUNT(DISTINCT CASE WHEN status IN ('paid', 'shipped') THEN customer_id END),
       COUNT(DISTINCT CASE WHEN status = 'shipped' THEN customer_id END)
FROM orders;`, ["5, 4, 2", "5, 5, 3", "8, 6, 3", "5, 3, 2"], 0, "Each step narrows the set of customers."],
  ['o', `-- Monthly revenue with month-over-month change (%)
WITH m AS (
  SELECT DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS rev
  FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY month
)
SELECT month, ROUND(100.0 * (rev - LAG(rev) OVER (ORDER BY month)) / LAG(rev) OVER (ORDER BY month), 1)
FROM m ORDER BY month;`, ["2025-06, NULL | 2025-07, -20.7 | 2025-08, -49", "2025-06, 0 | 2025-07, -20.7 | 2025-08, -49", "2025-06, NULL | 2025-07, 20.7 | 2025-08, 49", "2025-07, -20.7 | 2025-08, -49"], 0, "Growth relative to the previous month."],
  ['o', `-- Running revenue by day
WITH d AS (
  SELECT DATE(o.ordered_at) AS day, SUM(oi.qty * oi.unit_price) AS rev
  FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY day
)
SELECT day, SUM(rev) OVER (ORDER BY day) AS running FROM d ORDER BY day LIMIT 3;`, ["2025-06-01, 558.8 | 2025-06-20, 715.3 | 2025-06-21, 1398.3", "2025-06-01, 558.8 | 2025-06-20, 156.5 | 2025-06-21, 683", "2025-06-01, 3072.7 | 2025-06-20, 3072.7 | 2025-06-21, 3072.7", "2025-06-01, 558.8"], 0, "Aggregate per day, then accumulate."],
  ['o', `-- Second-highest distinct salary (NULL if none)
SELECT (SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1) AS second;`, ["180000", "250000", "150000", "NULL"], 0, "Wrapping in a scalar subquery yields NULL when no second value exists."],
  ['o', `-- Churn: customers who ordered in July but not in August
SELECT COUNT(*) FROM (SELECT DISTINCT customer_id FROM orders WHERE ordered_at >= '2025-07-01' AND ordered_at < '2025-08-01') j
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = j.customer_id AND o.ordered_at >= '2025-08-01' AND o.ordered_at < '2025-09-01');`, ["3", "2", "1", "0"], 0, "Grace, Alan and Katherine ordered in July but not in August."],
  ['o', `-- Customers above the 75th percentile of spend
WITH s AS (SELECT o.customer_id, SUM(oi.qty * oi.unit_price) AS spend FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id)
SELECT customer_id FROM (SELECT customer_id, PERCENT_RANK() OVER (ORDER BY spend) AS pr FROM s) t
WHERE pr >= 0.75
ORDER BY customer_id;`, ["1", "4", "1 | 4", "2"], 2, "Percent ranks for 5 customers are 0, 0.25, 0.5, 0.75 and 1: Katherine (4) and Ada (1) qualify."],
  ['t', "Write a monthly retention (cohort) query in MySQL 8 and explain it.", "WITH first AS (SELECT customer_id, DATE_FORMAT(MIN(ordered_at), '%Y-%m-01') AS cohort FROM orders GROUP BY customer_id), activity AS (SELECT DISTINCT customer_id, DATE_FORMAT(ordered_at, '%Y-%m-01') AS month FROM orders) SELECT f.cohort, TIMESTAMPDIFF(MONTH, f.cohort, a.month) AS month_n, COUNT(DISTINCT a.customer_id) AS active, COUNT(DISTINCT a.customer_id) / MAX(c.size) AS rate FROM first f JOIN activity a ON a.customer_id = f.customer_id JOIN (SELECT cohort, COUNT(*) AS size FROM first GROUP BY cohort) c ON c.cohort = f.cohort GROUP BY f.cohort, month_n.\nIt assigns each customer to the month of their first order, lists the months they were active, and counts active customers per cohort and month offset, divided by cohort size."],
  ['t', "How do you compute a median in MySQL 8?", "Number the sorted values and count them: WITH r AS (SELECT x, ROW_NUMBER() OVER (ORDER BY x) AS rn, COUNT(*) OVER () AS n FROM t) SELECT AVG(x) FROM r WHERE rn IN (FLOOR((n + 1) / 2), CEIL((n + 1) / 2)). For odd n both are the middle row; for even n it averages the two middle values.\nAdd PARTITION BY for medians per group. Other percentiles: pick rn = CEIL(p × n), or use PERCENT_RANK/CUME_DIST thresholds."],
  ['t', "How would you build a conversion funnel that requires steps in order?", "With an events table (user_id, event, ts): compute for each user the first time of each step, MIN(CASE WHEN event = 'view' THEN ts END) AS t_view, … per user; then count users with t_view NOT NULL, t_cart > t_view, t_checkout > t_cart, t_purchase > t_checkout.\nConversion rates are ratios between consecutive steps. Add a time window (purchase within 7 days of view) with conditions on differences, and group by cohort or channel to compare funnels."],
  ['t', "What are common mistakes in analytics SQL?", "Fan-out from joining several one-to-many tables before aggregating; averaging at the wrong grain (line vs order); filtering in WHERE after a LEFT JOIN, losing zero rows; missing periods without a calendar; time zone errors when truncating to dates; COUNT(*) vs COUNT(DISTINCT user); integer division in some databases; ties in ranking; and running heavy queries on the OLTP primary.\nValidate with small known datasets and cross-check totals."],
  ['t', "Explain how to compute DAU, WAU and MAU and the stickiness ratio.", "DAU: COUNT(DISTINCT user_id) per day; WAU/MAU: distinct users in the 7/30 days ending on each day. With a daily activity table (user_id, day), compute rolling windows via a calendar join: for each day d, count distinct users with day BETWEEN d − 6 and d (or d − 29).\nStickiness = DAU / MAU. Precompute daily distinct user sets in a summary table for performance."],
  ['t', "How do you calculate month-over-month growth correctly?", "Aggregate revenue per month (from non-cancelled orders, at order grain), fill missing months with a calendar so LAG compares adjacent months, then growth = (rev − LAG(rev) OVER (ORDER BY month)) / NULLIF(LAG(rev) OVER (ORDER BY month), 0).\nUse decimal arithmetic, define the month in the business time zone, and present percentages rounded only at the end."],
  ['t', "How would you answer ‘top 3 products per category by revenue’ in an interview?", "Aggregate revenue per product, rank within categories, filter: WITH r AS (SELECT p.category, p.name, SUM(oi.qty * oi.unit_price) AS revenue, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(oi.qty * oi.unit_price) DESC, p.id) AS rn FROM order_items oi JOIN products p ON p.id = oi.product_id JOIN orders o ON o.id = oi.order_id WHERE o.status <> 'cancelled' GROUP BY p.category, p.id, p.name) SELECT * FROM r WHERE rn <= 3.\nMention tie handling (RANK to include ties), excluding cancelled orders, and indexes on order_items(product_id)."],
  ['t', "What is the difference between average order value and average line value, and why does it matter?", "AOV = total revenue / number of orders; it requires computing each order’s total first. Averaging line amounts (AVG(qty × unit_price) over lines) measures something else and is biased towards orders with many lines.\nMixing grains is a common source of wrong dashboards; state the grain explicitly in CTE names (order_totals) and aggregate stepwise."],
  ['t', "How would you identify customers at risk of churning with SQL?", "Compute recency, frequency and monetary value per customer (RFM): days since last order (DATEDIFF(CURDATE(), MAX(ordered_at))), number of orders, total spend. Compare recency with each customer’s typical gap (average days between orders using LAG); flag customers whose current gap exceeds, say, twice their usual gap, or bucket with NTILE(5) on each metric.\nValidate against historical churn and feed results to marketing."],
  ['t', "How do you keep analytics queries from hurting the production database?", "Run them on a read replica or, better, a warehouse fed by CDC/ETL; schedule heavy jobs off-peak; precompute summary tables; set MAX_EXECUTION_TIME and resource limits for reporting accounts; avoid long transactions that hold old snapshots; and index or partition for common report filters.\nFor dashboards, cache results and refresh incrementally rather than recomputing everything on each page view."],
  ['c', "Cohort sizes", "Return each cohort `cohort` (YYYY-MM of a customer’s **first** order) with `customers` = number of customers in it, ordered by cohort.", `SELECT customer_id, ordered_at FROM orders;`, '', `SELECT cohort, COUNT(*) AS customers FROM (
  SELECT customer_id, DATE_FORMAT(MIN(ordered_at), '%Y-%m') AS cohort
  FROM orders GROUP BY customer_id
) f
GROUP BY cohort
ORDER BY cohort;`, true],
  ['c', "Median salary per department", "Return each `dept` with its **median** salary as `median_salary`, ordered by dept.", `SELECT dept, AVG(salary) AS median_salary FROM employees GROUP BY dept ORDER BY dept;`, '', `WITH r AS (
  SELECT dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary) AS rn,
         COUNT(*) OVER (PARTITION BY dept) AS n
  FROM employees
)
SELECT dept, AVG(salary) AS median_salary
FROM r
WHERE rn IN (FLOOR((n + 1) / 2.0), CEIL((n + 1) / 2.0))
GROUP BY dept
ORDER BY dept;`, true],
  ['c', "Repeat customers", "Return the `name` of customers with **2 or more** non-cancelled orders and their `orders` count, ordered by orders descending then name.", `SELECT c.name, COUNT(*) AS orders FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name;`, '', `SELECT c.name, COUNT(*) AS orders
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.status <> 'cancelled'
GROUP BY c.id, c.name
HAVING COUNT(*) >= 2
ORDER BY orders DESC, c.name;`, true],
],

'capstone-sql-injection': [
  ['m', "SQL injection happens when…", ["The database is slow", "Untrusted input is concatenated into SQL text and changes the statement’s structure", "Indexes are missing", "Passwords are weak"], 1, "Data becomes code."],
  ['m', "The primary defence against SQL injection is…", ["Escaping quotes by hand", "Parameterized queries / prepared statements with bound values", "Input length limits", "Web application firewalls only"], 1, "Defence in depth adds more layers."],
  ['m', "Input `' OR '1'='1` in a concatenated login query…", ["Is harmless", "Turns the WHERE into a tautology, potentially logging in without a password", "Causes a syntax error always", "Is blocked by MySQL"], 1, "Classic authentication bypass."],
  ['m', "UNION-based injection lets attackers…", ["Delete tables only", "Append their own SELECT to read other tables’ data through the original query’s output", "Slow the server", "Change passwords only"], 1, "Column counts must match, so they probe."],
  ['m', "Blind SQL injection is…", ["Injection without a keyboard", "Inferring data through true/false behaviour or timing (e.g. SLEEP) when results are not shown", "Injection in comments", "Harmless"], 1, "Still exploitable."],
  ['m', "Can identifiers (ORDER BY column names) be parameterized?", ["Yes", "No: use an allow-list mapping user choices to known columns", "Only in MySQL", "Only with JDBC"], 1, "Common injection hole."],
  ['m', "Least privilege limits injection impact by…", ["Preventing injection", "Ensuring the app account cannot DROP tables, read files (FILE) or access other schemas", "Hiding errors", "Encrypting data"], 1, "Damage control."],
  ['m', "Why are detailed SQL error messages to users risky?", ["They are slow", "They reveal schema and query structure that help attackers craft injections", "They break UX only", "They log passwords"], 1, "Log details server-side."],
  ['m', "Stored procedures prevent injection…", ["Always", "Only if they do not build dynamic SQL from inputs (use PREPARE … USING with placeholders)", "Never", "Only with DEFINER"], 1, "Dynamic SQL inside procedures is injectable too."],
  ['m', "ORMs prevent injection…", ["Always, whatever you do", "When you use their parameterized APIs; raw string queries and string-built JPQL/HQL are still injectable", "Never", "Only Hibernate"], 1, "HQL injection exists."],
  ['m', "Second-order SQL injection is…", ["Injection twice", "Malicious data stored safely first, then later concatenated unsafely into another query", "A syntax error", "A timing attack"], 1, "Treat database data as untrusted when building SQL."],
  ['m', "Escaping functions like mysql_real_escape_string…", ["Are the best defence", "Are error-prone (charset issues, forgotten calls, numeric contexts); prefer parameters", "Are required with parameters", "Prevent all attacks"], 1, "Parameters avoid the problem entirely."],
  ['m', "A numeric parameter concatenated without quotes (`WHERE id = \" + id`) …", ["Is safe", "Is injectable: id = '1 OR 1=1' changes the query", "Is converted automatically", "Errors always"], 1, "Validate type and bind."],
  ['m', "Which LIKE pattern handling is correct?", ["Concatenate % into SQL", "Bind the whole pattern as a parameter ('%' + escaped term + '%') and escape % and _ in the term", "Use REGEXP with input", "No handling needed"], 1, "Wildcards in input can widen searches."],
  ['m', "`allowMultiQueries=true` / multi-statements increase risk because…", ["They are slow", "Injected input can append entirely new statements (; DROP TABLE …)", "They break transactions", "They disable TLS"], 1, "Keep disabled."],
  ['m', "Which is NOT an effective injection defence on its own?", ["Prepared statements", "Allow-listing identifiers", "Client-side JavaScript validation", "Least privilege"], 2, "Attackers bypass the client."],
  ['m', "Time-based blind injection uses functions like…", ["NOW()", "SLEEP() / BENCHMARK()", "COUNT()", "LENGTH()"], 1, "Response delays leak bits of information."],
  ['m', "How should passwords be stored?", ["Plain text", "Hashed with a slow, salted algorithm (bcrypt, Argon2) in the application, never reversible", "MD5", "AES with a shared key"], 1, "Limits damage if data leaks."],
  ['m', "Detecting injection attempts can use…", ["Nothing", "WAF rules, query logging and anomaly detection, monitoring error spikes", "Indexes", "Triggers on SELECT"], 1, "Defence in depth."],
  ['m', "In a code review, which line is the red flag?", ["ps.setString(1, name)", "\"SELECT … WHERE name = '\" + name + \"'\"", "cursor.execute(sql, (name,))", "text('… :name')"], 1, "String concatenation with input."],
  ['o', `-- Concatenated login with username = admin' -- (comment out the password check)
CREATE TABLE users (username VARCHAR(20), password_hash VARCHAR(64));
INSERT INTO users VALUES ('admin', 'x9f…'), ('ann', 'k2b…');
SELECT COUNT(*) FROM users WHERE username = 'admin' -- ' AND password_hash = '...'
;`, ["1", "0", "2", "Error"], 0, "Everything after -- is a comment: the password check vanished."],
  ['o', `-- Parameterized: the whole input is the username value
CREATE TABLE users (username VARCHAR(20), password_hash VARCHAR(64));
INSERT INTO users VALUES ('admin', 'x9f…'), ('ann', 'k2b…');
SELECT COUNT(*) FROM users WHERE username = 'admin'' -- ' AND password_hash = 'wrong';`, ["1", "0", "2", "Error"], 1, "Bound as one string, it matches no user."],
  ['o', `-- Tautology injection: search term = x' OR 'a'='a
SELECT COUNT(*) FROM products WHERE name = 'x' OR 'a'='a';`, ["7", "0", "1", "Error"], 0, "The query now returns every product."],
  ['o', `-- UNION injection reading another table through a product search
SELECT name FROM products WHERE name = 'none'
UNION SELECT email FROM customers WHERE id = 1;`, ["ada@example.com", "(no rows)", "none", "Error"], 0, "Data from another table leaks through the product list."],
  ['o', `-- Numeric context: id = "1 OR 1=1" concatenated without quotes
SELECT COUNT(*) FROM orders WHERE id = 1 OR 1=1;`, ["8", "1", "0", "Error"], 0, "No quotes needed to inject into numbers."],
  ['o', `-- Same input validated as an integer first: parsing "1 OR 1=1" fails, request rejected
SELECT COUNT(*) FROM orders WHERE id = 1;`, ["0", "1", "8", "Error"], 0, "Type validation plus binding: order 1 does not exist."],
  ['o', `-- ORDER BY from an allow-list: user asks for "price"
SELECT name FROM products ORDER BY price DESC LIMIT 1;`, ["Standing desk", "USB-C cable", "27\" monitor", "(no rows)"], 0, "The user’s choice maps to a known column; anything else falls back to a default."],
  ['o', `-- LIKE with an unescaped % from the user: searching for "%"
SELECT COUNT(*) FROM products WHERE name LIKE '%%%';`, ["7", "0", "1", "Error"], 0, "A raw % matches everything; escape wildcards in user search terms."],
  ['o', `-- Escaped wildcard: searching literally for "%" in names
SELECT COUNT(*) FROM products WHERE name LIKE '%!%%' ESCAPE '!';`, ["0", "7", "1", "Error"], 0, "No product name contains a literal %."],
  ['o', `-- Second-order: a stored name later concatenated into SQL
CREATE TABLE profiles (id INT PRIMARY KEY, nickname VARCHAR(50));
INSERT INTO profiles VALUES (1, 'bob'' OR ''1''=''1');
SELECT nickname FROM profiles WHERE id = 1;`, ["bob' OR '1'='1", "bob", "(no rows)", "Error"], 0, "Stored safely, but dangerous if a later query builds SQL from it without binding."],
  ['o', `-- Boolean-blind probing: does the first letter of the admin hash equal 'x'?
CREATE TABLE users (username VARCHAR(20), password_hash VARCHAR(64));
INSERT INTO users VALUES ('admin', 'x9f');
SELECT COUNT(*) FROM products WHERE id = 1 AND (SELECT SUBSTRING(password_hash, 1, 1) FROM users WHERE username = 'admin') = 'x';`, ["1", "0", "7", "Error"], 0, "A true/false page difference leaks one character at a time."],
  ['o', `-- Least privilege audit: does the app account hold dangerous privileges?
CREATE TABLE privs (acct VARCHAR(10), priv VARCHAR(20));
INSERT INTO privs VALUES ('app', 'SELECT'), ('app', 'INSERT'), ('app', 'UPDATE'), ('app', 'DELETE');
SELECT COUNT(*) FROM privs WHERE acct = 'app' AND priv IN ('FILE', 'SUPER', 'DROP', 'ALTER');`, ["0", "4", "1", "2"], 0, "Even if injected, this account cannot drop tables or read files."],
  ['t', "Explain how SQL injection works with a concrete example and the correct fix in Python and Java.", "Vulnerable: sql = \"SELECT * FROM users WHERE email = '\" + email + \"'\". With email = x' OR '1'='1 the statement becomes WHERE email = 'x' OR '1'='1', returning all users; with '; DROP TABLE users; -- (if multi-statements are allowed) it can destroy data.\nFix with parameters. Python: cur.execute(\"SELECT * FROM users WHERE email = %s\", (email,)). Java: PreparedStatement ps = c.prepareStatement(\"SELECT * FROM users WHERE email = ?\"); ps.setString(1, email). Values are sent separately from SQL text, so they can never change the statement’s structure."],
  ['t', "Which parts of a SQL statement cannot be parameterized, and how do you handle them safely?", "Identifiers (table and column names), keywords (ASC/DESC), and structural parts (number of IN items, LIMIT in some drivers) cannot be bound as values. Handle them with allow-lists: map user input to known fragments (sort=price → 'p.price', dir=desc → 'DESC'), reject anything else, and build IN lists with one placeholder per element.\nNever interpolate raw input, even after ‘sanitizing’."],
  ['t', "Describe defence in depth against SQL injection beyond parameterized queries.", "Least-privilege database accounts (no DDL, FILE, SUPER; only needed schemas), separate read-only accounts for read paths; input validation (types, lengths, formats) as a first filter; disabling multi-statement queries; generic error messages to users with detailed server-side logs; WAF rules and monitoring for injection patterns; security testing (SAST rules for concatenated SQL, DAST/sqlmap in staging); and patching frameworks and drivers.\nThese limit impact and detect attempts, but parameterization remains the essential fix."],
  ['t', "What is blind SQL injection and why is it still dangerous?", "When the application does not show query results or errors, attackers infer data from behaviour: boolean-based (page differs when an injected condition is true, e.g. AND SUBSTRING(password_hash,1,1)='a') or time-based (AND IF(cond, SLEEP(5), 0) delays the response). By asking many yes/no questions, they extract whole tables.\nIt is slower but fully automatable (sqlmap), so any injectable parameter is critical even if nothing is displayed."],
  ['t', "What is second-order SQL injection and how do you prevent it?", "The attacker submits malicious text that is stored safely (bound correctly on insert), e.g. a username containing a quote. Later, another feature reads that value from the database and concatenates it into a new SQL statement, where it executes as code.\nPrevent it by treating all data, including values from your own database, as untrusted when building SQL: always bind parameters, never build dynamic SQL from stored values, and review background jobs and admin tools, which are common culprits."],
  ['t', "Do ORMs and stored procedures make you immune to SQL injection?", "No. ORMs bind parameters for their query APIs, but raw SQL methods (text(), createNativeQuery, @Query with string concatenation, HQL built with +) are injectable if you concatenate input. Stored procedures are safe when they use parameters directly, but dynamic SQL inside them (CONCAT into PREPARE without USING placeholders) is injectable, possibly with elevated DEFINER privileges.\nThe rule is the same everywhere: SQL text constant, data bound."],
  ['t', "How should LIKE searches with user input be implemented safely?", "Bind the pattern as a parameter: WHERE name LIKE ? with value '%' + escapeLike(term) + '%', where escapeLike escapes the escape character, % and _ (e.g. using ESCAPE '!' or the default backslash). Binding prevents injection; escaping wildcards prevents users from widening searches unintentionally (a single % matching everything) or causing expensive scans.\nFor real text search, prefer FULLTEXT indexes with bound MATCH … AGAINST parameters."],
  ['t', "How do you find SQL injection vulnerabilities in an existing codebase?", "Search for string-built SQL: concatenation or formatting near execute/query calls (f-strings, +, String.format, ${} in MyBatis), raw query APIs, dynamic ORDER BY handling, and stored procedures with PREPARE. Use SAST tools (Semgrep, CodeQL, SonarQube rules), dependency scanning, and dynamic testing (sqlmap, Burp) against staging. Review logs for SQL errors triggered by quotes.\nFix by converting to bound parameters and allow-lists, and add tests with malicious inputs."],
  ['t', "Why should database error details not be shown to end users?", "Errors like ‘You have an error in your SQL syntax near …’ confirm that input reaches SQL unsafely and reveal table names, columns and query shapes, speeding up exploitation (error-based injection can even leak data through error messages).\nReturn generic errors with a correlation id, log the full exception server-side with restricted access, and monitor spikes of SQL errors as an attack signal."],
  ['t', "What would you include in a secure database access checklist for a new service?", "All queries parameterized; identifiers only from allow-lists; ORM raw queries reviewed; least-privilege accounts per service and per purpose (runtime vs migrations vs reporting); TLS to the database; secrets in a secret manager with rotation; no multi-statements; generic user-facing errors; query logging/auditing for sensitive tables; password hashing with Argon2/bcrypt; PII encrypted or minimized; regular dependency updates; SAST/DAST in CI; and backups tested for restore."],
  ['c', "Safe search query", "A search box value is `Desk`. Write the query a parameterized `LIKE ?` with `'%' + term + '%'` would run: product `name`s containing the term, ordered by name.", `SELECT name FROM products ORDER BY name;`, '', `SELECT name FROM products WHERE name LIKE '%Desk%' ORDER BY name;`, true],
  ['c', "Neutralize the injection", "The login form received username `admin' -- ` and password `pw`. Write the query **as parameter binding would execute it** (the input is one string value, so quotes are doubled), returning the number of matching users as `n`.", `SELECT COUNT(*) AS n FROM users WHERE username = 'admin' -- ' AND password_hash = 'pw'
;`, `CREATE TABLE users (username VARCHAR(20) PRIMARY KEY, password_hash VARCHAR(64));
INSERT INTO users VALUES ('admin', 'h1'), ('ann', 'h2');`, `SELECT COUNT(*) AS n FROM users WHERE username = 'admin'' -- ' AND password_hash = 'pw';`],
  ['c', "Allow-listed sorting", "A user requested `sort=newest`, which the allow-list maps to `ordered_at DESC`. Return order `id`s in that order, limited to 3.", `SELECT id FROM orders LIMIT 3;`, '', `SELECT id FROM orders ORDER BY ordered_at DESC LIMIT 3;`, true],
],

'capstone-mysql-production': [
  ['m', "Logical vs physical backups?", ["Same", "Logical (mysqldump/mysqlpump/mydumper) exports SQL; physical (XtraBackup, MySQL Enterprise Backup, snapshots) copies data files: faster for large databases", "Physical is SQL", "Logical is faster always"], 1, "Choose by size and restore time."],
  ['m', "Point-in-time recovery (PITR) needs…", ["Only daily backups", "A full backup plus binary logs replayed up to the desired moment", "Replicas only", "Snapshots only"], 1, "Keep binlogs long enough."],
  ['m', "A backup is not real until…", ["It is compressed", "You have regularly tested restoring it", "It is encrypted", "It is on the same server"], 1, "Restore drills."],
  ['m', "Asynchronous replication means…", ["Replicas confirm each commit", "The source commits without waiting for replicas, so a failover can lose recent transactions", "No binlog", "Multi-primary"], 1, "Semi-sync waits for at least one replica to receive the event."],
  ['m', "GTIDs (global transaction identifiers) help by…", ["Compressing data", "Identifying each transaction uniquely, simplifying failover and replica repositioning", "Encrypting", "Indexing"], 1, "gtid_mode = ON."],
  ['m', "Replication lag is measured with…", ["SHOW TABLES", "SHOW REPLICA STATUS (Seconds_Behind_Source) or heartbeat tables (pt-heartbeat)", "EXPLAIN", "information_schema.COLUMNS"], 1, "Heartbeats are more accurate."],
  ['m', "Row-based binary logging (binlog_format=ROW) is preferred because…", ["Smaller always", "It replicates exact row changes, avoiding non-deterministic statement issues", "It is required for backups", "It disables triggers"], 1, "Default in MySQL 8."],
  ['m', "InnoDB Cluster / Group Replication provides…", ["Sharding", "Consensus-based replication with automatic failover (single- or multi-primary)", "Backups", "Caching"], 1, "With MySQL Router."],
  ['m', "The most important memory setting for InnoDB is…", ["sort_buffer_size", "innodb_buffer_pool_size", "max_connections", "tmp_table_size"], 1, "Often 50–75% of RAM on a dedicated server."],
  ['m', "Which metrics should you monitor?", ["Only CPU", "Query latency/throughput, slow queries, connections, buffer pool hit rate, replication lag, disk, lock waits, deadlocks, history list length", "Only disk", "Only errors"], 1, "Plus backups and certificate expiry."],
  ['m', "Online schema changes on big tables use…", ["Plain ALTER at peak", "ALGORITHM=INSTANT/INPLACE when possible, or gh-ost / pt-online-schema-change", "DROP TABLE", "LOCK TABLES"], 1, "Avoid blocking writes."],
  ['m', "Why can an ALTER TABLE hang and block everyone?", ["It is slow", "It waits for an exclusive metadata lock while a long transaction holds the table; queued queries pile up behind it", "Disk full", "Replication"], 1, "Kill idle transactions; set lock_wait_timeout."],
  ['m', "Partitioning a huge time-series table by range of dates allows…", ["Faster joins always", "Partition pruning and dropping old data instantly with DROP PARTITION", "Smaller indexes always", "Foreign keys"], 1, "InnoDB partitioned tables cannot have FKs."],
  ['m', "max_connections too high can…", ["Never hurt", "Let a traffic spike exhaust memory and thrash the server; use pools", "Speed queries", "Fix lag"], 1, "Connections cost memory."],
  ['m', "RPO and RTO stand for…", ["Rows per operation / reads per transaction", "Recovery point objective (data loss) and recovery time objective (downtime)", "Replica primary order", "None"], 1, "They drive backup and HA design."],
  ['m', "What is a ‘runbook’?", ["A query log", "Documented step-by-step procedures for operations like failover and restore", "A backup", "A migration"], 1, "Practise them."],
  ['m', "Read replicas are used for…", ["Writes", "Scaling reads, backups and analytics without loading the primary", "Locks", "DDL only"], 1, "Mind replication lag."],
  ['m', "Major version upgrades should be…", ["Done in place on production first", "Tested on a replica/staging (upgrade checker), then rolled via replicas and controlled failover", "Avoided forever", "Done without backups"], 1, "Minimize risk."],
  ['m', "Encryption options for MySQL data include…", ["None", "TLS in transit, InnoDB tablespace/redo/undo encryption at rest, encrypted backups", "Only hashing", "Only views"], 1, "Plus key management."],
  ['m', "A disk filling up on a MySQL server is commonly caused by…", ["Indexes only", "Binary logs not purged, large temp tables, undo growth, or data growth", "SELECTs", "Users"], 1, "Monitor and set binlog_expire_logs_seconds."],
  ['o', `-- PITR: which binlog events to replay after restoring the 02:00 full backup, stopping before the 14:05 bad DELETE?
CREATE TABLE binlog_events (pos INT, at DATETIME, stmt VARCHAR(40));
INSERT INTO binlog_events VALUES (1, '2025-09-01 03:00:00', 'INSERT order 201'), (2, '2025-09-01 09:30:00', 'UPDATE stock'),
  (3, '2025-09-01 14:05:00', 'DELETE FROM orders'), (4, '2025-09-01 14:10:00', 'INSERT order 202');
SELECT COUNT(*) FROM binlog_events WHERE at > '2025-09-01 02:00:00' AND at < '2025-09-01 14:05:00';`, ["2", "3", "4", "1"], 0, "Replay up to just before the bad event; event 4 needs separate handling."],
  ['o', `-- Replication lag check from a heartbeat table
CREATE TABLE heartbeat (server VARCHAR(10), ts DATETIME);
INSERT INTO heartbeat VALUES ('primary', '2025-09-01 12:00:10'), ('replica1', '2025-09-01 12:00:08'), ('replica2', '2025-09-01 11:59:30');
SELECT r.server, TIMESTAMPDIFF(SECOND, r.ts, p.ts) AS lag
FROM heartbeat r, heartbeat p WHERE p.server = 'primary' AND r.server <> 'primary' ORDER BY r.server;`, ["replica1, 2 | replica2, 40", "replica1, 0 | replica2, 0", "replica2, 40", "replica1, -2 | replica2, -40"], 0, "replica2 is 40 s behind: do not route read-your-writes traffic there."],
  ['o', `-- Range partition pruning: which partition holds July 2025?
CREATE TABLE parts (name VARCHAR(10), upper_bound DATE);
INSERT INTO parts VALUES ('p2025_06', '2025-07-01'), ('p2025_07', '2025-08-01'), ('p2025_08', '2025-09-01');
SELECT name FROM parts WHERE upper_bound > '2025-07-15' ORDER BY upper_bound LIMIT 1;`, ["p2025_07", "p2025_06", "p2025_08", "(no rows)"], 0, "VALUES LESS THAN boundaries: the first partition whose bound exceeds the date."],
  ['o', `-- Retention: dropping old partitions instead of DELETE
CREATE TABLE parts (name VARCHAR(10), upper_bound DATE);
INSERT INTO parts VALUES ('p2025_01', '2025-02-01'), ('p2025_02', '2025-03-01'), ('p2025_06', '2025-07-01'), ('p2025_07', '2025-08-01');
SELECT COUNT(*) FROM parts WHERE upper_bound <= '2025-06-01';`, ["2", "1", "3", "4"], 0, "Two partitions are fully older than the retention cut-off: DROP PARTITION removes them instantly."],
  ['o', `-- Batched purge instead of one huge DELETE: how many batches of 3 for 8 rows?
SELECT CEIL(COUNT(*) / 3.0) FROM orders;`, ["3", "2", "8", "1"], 0, "Small transactions keep locks and replication lag low."],
  ['o', `-- Long-running transactions that block DDL or purge
CREATE TABLE trx (id INT, started DATETIME, state VARCHAR(10));
INSERT INTO trx VALUES (1, '2025-09-01 08:00:00', 'idle'), (2, '2025-09-01 11:59:50', 'running'), (3, '2025-09-01 10:00:00', 'running');
SELECT id FROM trx WHERE TIMESTAMPDIFF(MINUTE, started, '2025-09-01 12:00:00') > 60 ORDER BY started;`, ["1 | 3", "2", "1", "3"], 0, "Transactions open for hours (even idle ones) hold metadata locks and old read views."],
  ['o', `-- Buffer pool hit rate from counters
CREATE TABLE bp (reads_from_disk BIGINT, read_requests BIGINT);
INSERT INTO bp VALUES (2000, 1000000);
SELECT ROUND(100.0 * (1 - reads_from_disk / (read_requests * 1.0)), 1) FROM bp;`, ["99.8", "98", "0.2", "100"], 0, "Most reads come from memory; a falling rate suggests the working set no longer fits."],
  ['o', `-- Connection budget: 6 app instances × pool size 20 vs max_connections 151
SELECT 6 * 20 <= 151 - 10;`, ["1", "0", "NULL", "120"], 0, "120 connections fit, leaving headroom for admin and replication."],
  ['o', `-- Slow query log digest: top statements by total time
CREATE TABLE digest (query VARCHAR(40), calls INT, avg_ms DECIMAL(8,2));
INSERT INTO digest VALUES ('SELECT product by id', 100000, 0.5), ('orders report', 20, 4000), ('search LIKE', 5000, 120);
SELECT query FROM digest ORDER BY calls * avg_ms DESC LIMIT 1;`, ["search LIKE", "orders report", "SELECT product by id", "(no rows)"], 0, "600 s total beats 80 s and 50 s: frequency × latency decides priority."],
  ['o', `-- Restore test log: which backups have never been restored successfully?
CREATE TABLE backups (id INT, taken DATE, restore_tested INT);
INSERT INTO backups VALUES (1, '2025-08-01', 1), (2, '2025-08-08', 0), (3, '2025-08-15', 1), (4, '2025-08-22', 0);
SELECT COUNT(*) FROM backups WHERE restore_tested = 0;`, ["2", "1", "4", "0"], 0, "Untested backups are hopes, not backups."],
  ['o', `-- Binlog retention: is 7 days enough for PITR from weekly full backups?
SELECT 7 * 24 >= 7 * 24;`, ["1", "0", "NULL", "168"], 0, "Retention must cover at least the interval between full backups (plus margin)."],
  ['o', `-- Disk growth forecast: 2 GB per week, 60 GB free
SELECT FLOOR(60 / 2.0) AS weeks_left;`, ["30", "60", "2", "120"], 0, "Alert long before the disk fills."],
  ['t', "Describe a backup and recovery strategy for a production MySQL database.", "Take regular full physical backups (Percona XtraBackup / MySQL Enterprise Backup, or cloud snapshots) from a replica, plus continuous binary log archiving to remote, encrypted storage, retained longer than the full-backup interval. Optionally logical dumps for portability.\nThis enables point-in-time recovery: restore the latest full backup, then replay binlogs up to just before the incident (mysqlbinlog --stop-datetime/--stop-position or GTID sets). Test restores regularly and measure RTO; monitor backup success and size; protect backups from deletion (immutability)."],
  ['t', "Compare asynchronous, semi-synchronous and group replication in MySQL.", "Asynchronous: the source commits and writes the binlog; replicas pull later. Fast, but a crash of the source can lose transactions not yet copied, and failover needs care. Semi-synchronous: the source waits until at least one replica acknowledges receiving the event before acknowledging the commit, reducing data loss at a latency cost (falls back to async on timeout).\nGroup Replication (InnoDB Cluster): a group of servers agrees on transactions via a Paxos-based protocol, with automatic failover and conflict detection; single-primary mode is common. Higher write latency, strong consistency guarantees within the group."],
  ['t', "How do you perform a schema change on a 500 GB table without downtime?", "First check if MySQL 8 can do it INSTANT (adding columns, some renames) or INPLACE with LOCK=NONE; specify ALGORITHM and LOCK explicitly so it fails instead of copying. Otherwise use gh-ost or pt-online-schema-change: they create a shadow table with the new schema, copy rows in chunks while capturing ongoing changes (binlog or triggers), then swap tables atomically with a brief lock.\nRun during low traffic, throttle on replication lag, ensure disk space for a full copy, test on staging and keep the expand–contract approach for application compatibility."],
  ['t', "What should you monitor on a production MySQL server and why?", "Availability (up, connections, errors), latency and throughput (queries per second, p95/p99 latency per statement digest), slow queries, InnoDB health (buffer pool hit rate, dirty pages, redo usage, history list length, row lock waits, deadlocks), replication (lag, IO/SQL thread status, GTID gaps), resources (CPU, memory, disk space and IOPS, network), and operations (backup success, binlog retention, certificate expiry).\nAlert on symptoms that affect users and on capacity trends before they become incidents."],
  ['t', "What causes replication lag and how can you reduce it?", "Large transactions (bulk deletes/updates), single-threaded apply of a busy source, DDL on big tables, missing primary keys (row-based apply does table scans), slower replica hardware or heavy read queries on the replica, and network limits.\nReduce it by batching large changes, enabling multi-threaded replication (replica_parallel_workers with LOGICAL_CLOCK and writeset dependency tracking), ensuring every table has a primary key, provisioning replicas like the source, and moving analytics to dedicated replicas."],
  ['t', "How would you handle a failover from a failed primary?", "Detect failure (orchestrator, InnoDB Cluster, managed service health checks), choose the most up-to-date replica (GTID-based), ensure the old primary is fenced (cannot accept writes: STONITH, read_only, network isolation), promote the replica (stop replication, set read_only=OFF), repoint other replicas and applications (DNS, proxy like ProxySQL/MySQL Router), then rebuild the old primary as a replica.\nWith async replication, accept possible loss of the last transactions or reconcile them from the old primary’s binlogs. Practise failovers regularly."],
  ['t', "When and how would you partition a large MySQL table?", "Partitioning helps when queries filter on the partition key (pruning) and when you need to drop old data cheaply (time-based retention: DROP PARTITION instead of DELETE). Example: PARTITION BY RANGE (TO_DAYS(created_at)) with monthly partitions, managed by a scheduled job that adds new and drops old partitions.\nLimitations: every unique key (including the PK) must include the partition column; foreign keys are not supported with partitioned InnoDB tables; queries without the key scan all partitions. It is not a substitute for indexing or sharding."],
  ['t', "How do you size and protect max_connections and connection pools?", "Each connection uses memory (thread stack, buffers) and too many active queries cause contention. Size application pools small (often 10–30 per instance) and make the total across instances stay below max_connections with headroom for admin, replication and monitoring. Use a proxy (ProxySQL) for multiplexing when there are many clients.\nSet wait_timeout and pool maxLifetime consistently, and alert on ‘Too many connections’ and connection spikes."],
  ['t', "What is a safe procedure for upgrading MySQL to a new major version?", "Read release notes and run the upgrade checker (util.checkForServerUpgrade in MySQL Shell) for removed features, reserved words, SQL mode and authentication changes. Test the application against the new version in staging. Upgrade a replica first and let it replicate production traffic (and test read traffic), then upgrade remaining replicas, and finally perform a controlled failover so the upgraded replica becomes primary.\nKeep backups and a rollback plan (an old-version replica) until confidence is high."],
  ['t', "How do you investigate a sudden production slowdown in MySQL?", "Check what changed (deploys, traffic, data growth, configuration). Look at current activity: SHOW PROCESSLIST / performance_schema threads for long-running queries, lock waits (sys.innodb_lock_waits), metadata locks, long transactions (INNODB_TRX), and replication status. Review statement digests for new top consumers and plan changes (EXPLAIN). Check resources: CPU, I/O saturation, buffer pool hit rate, disk space.\nMitigate (kill runaway queries, roll back a deploy, add an index online), then find the root cause and add monitoring for it."],
  ['c', "PITR window", "The extra table `binlog_events(pos, at, stmt)` lists events. Return the `pos` values to replay after restoring a backup taken at **2025-09-01 02:00:00**, stopping **before** the first event whose `stmt` starts with `DROP`, ordered by pos.", `SELECT pos FROM binlog_events ORDER BY pos;`, `CREATE TABLE binlog_events (pos INT PRIMARY KEY, at DATETIME, stmt VARCHAR(40));
INSERT INTO binlog_events VALUES (10, '2025-09-01 01:30:00', 'INSERT a'), (11, '2025-09-01 03:00:00', 'INSERT b'),
  (12, '2025-09-01 09:00:00', 'UPDATE c'), (13, '2025-09-01 13:00:00', 'DROP TABLE orders'), (14, '2025-09-01 13:05:00', 'INSERT d');`, `SELECT pos FROM binlog_events
WHERE at > '2025-09-01 02:00:00'
  AND pos < (SELECT MIN(pos) FROM binlog_events WHERE stmt LIKE 'DROP%')
ORDER BY pos;`, true],
  ['c', "Prioritize slow queries", "The extra table `digest(query, calls, avg_ms)` holds statement statistics. Return `query` and `total_s` = calls × avg_ms / 1000 (rounded to 1 decimal) for the **top 2** by total time.", `SELECT query, avg_ms FROM digest ORDER BY avg_ms DESC LIMIT 2;`, `CREATE TABLE digest (query VARCHAR(40), calls INT, avg_ms DECIMAL(10,2));
INSERT INTO digest VALUES ('lookup', 200000, 0.4), ('report', 12, 9000), ('search', 8000, 110), ('checkout', 30000, 6);`, `SELECT query, ROUND(calls * avg_ms / 1000.0, 1) AS total_s
FROM digest
ORDER BY calls * avg_ms DESC
LIMIT 2;`, true],
  ['c', "Lagging replicas", "The extra table `heartbeat(server, ts)` holds the latest heartbeat seen on each server. Return each replica `server` whose lag behind `'primary'` exceeds **5 seconds**, with `lag_s`, ordered by lag descending.", `SELECT server FROM heartbeat;`, `CREATE TABLE heartbeat (server VARCHAR(10) PRIMARY KEY, ts DATETIME);
INSERT INTO heartbeat VALUES ('primary', '2025-09-01 12:00:30'), ('r1', '2025-09-01 12:00:29'), ('r2', '2025-09-01 12:00:10'), ('r3', '2025-09-01 11:58:30');`, `SELECT r.server, TIMESTAMPDIFF(SECOND, r.ts, p.ts) AS lag_s
FROM heartbeat r JOIN heartbeat p ON p.server = 'primary'
WHERE r.server <> 'primary' AND TIMESTAMPDIFF(SECOND, r.ts, p.ts) > 5
ORDER BY lag_s DESC;`, true],
],
};
