// Visualizer presets. Script presets run on the sample shop database (js/sqlcore.js SEED) plus optional setup SQL;
// mode 'sessions' and 'index' presets are scripted (see js/vizmodes.js) and still checked against sql.js by
// tools/checkviz.mjs. Two-database presets ATTACH a second in-memory database named target.
export const PRESETS = [
  { t: 'WHERE & NULL', sql: `-- Which customers are in London, or have no email?
SELECT name, city, email
FROM customers
WHERE city = 'London' OR email = NULL;   -- = NULL is never TRUE

SELECT name, email
FROM customers
WHERE email IS NULL;` },
  { t: 'Inner vs left join', sql: `-- INNER JOIN drops customers with no orders...
SELECT c.name, o.id AS order_id
FROM customers c
JOIN orders o ON o.customer_id = c.id;

-- ...LEFT JOIN keeps them, padded with NULLs
SELECT c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;` },
  { t: 'Self & cross join', sql: `-- Self join: each employee next to their manager
SELECT e.name, m.name AS manager
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.dept = 'Sales' OR m.dept = 'Exec';

-- Cross join: every pair
SELECT p.name, c.city
FROM products p
CROSS JOIN (SELECT DISTINCT city FROM customers WHERE city LIKE 'B%' OR city LIKE 'H%') c
WHERE p.category = 'furniture';` },
  { t: 'Join fan-out', sql: `-- One order, many items: the order row repeats per item,
-- so a per-order column summed after the join is counted several times.
SELECT o.id, o.customer_id, oi.product_id, oi.qty
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.customer_id = 1;

-- Count orders per customer: COUNT(*) is inflated, COUNT(DISTINCT) is right
SELECT o.customer_id, COUNT(*) AS rows_after_join, COUNT(DISTINCT o.id) AS orders
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.customer_id
ORDER BY o.customer_id;` },
  { t: 'Semi & anti join', sql: `-- Semi join: customers who HAVE an order (each listed once)
SELECT c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

-- Anti join: customers with NO order
SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` },
  { t: 'GROUP BY buckets', sql: `SELECT category, COUNT(*) AS products, ROUND(AVG(price), 2) AS avg_price
FROM products
WHERE price < 400
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY avg_price DESC;` },
  { t: 'CASE, DISTINCT & LIMIT', sql: `SELECT DISTINCT CASE
         WHEN price >= 300 THEN 'premium'
         WHEN price >= 50  THEN 'mid'
         ELSE 'budget'
       END AS band, category
FROM products
ORDER BY band, category
LIMIT 4 OFFSET 1;` },
  { t: 'Correlated subquery', sql: `-- Products priced above the average of THEIR OWN category:
-- the subquery re-runs for every outer row.
SELECT p.name, p.category, p.price
FROM products p
WHERE p.price > (SELECT AVG(p2.price) FROM products p2
                 WHERE p2.category = p.category)
ORDER BY p.price DESC;` },
  { t: 'CTE as a temp table', sql: `WITH order_totals AS (
  SELECT order_id, SUM(qty * unit_price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT o.id, o.status, t.total
FROM orders o
JOIN order_totals t ON t.order_id = o.id
WHERE t.total > 300
ORDER BY t.total DESC;` },
  { t: 'Recursive org chart', sql: `-- Start at the top (no manager), then repeatedly add direct reports.
WITH RECURSIVE chart AS (
  SELECT id, name, manager_id, 0 AS depth
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.depth + 1
  FROM employees e
  JOIN chart c ON e.manager_id = c.id
)
SELECT name, depth FROM chart ORDER BY depth, name;` },
  { t: 'UNION, INTERSECT, EXCEPT', sql: `SELECT city FROM customers WHERE city LIKE '%o%'
UNION ALL
SELECT city FROM customers WHERE city LIKE 'L%';

SELECT city FROM customers WHERE city LIKE '%o%'
UNION
SELECT city FROM customers WHERE city LIKE 'L%';

SELECT customer_id FROM orders WHERE status = 'shipped'
INTERSECT
SELECT customer_id FROM orders WHERE status = 'paid';

SELECT id FROM customers
EXCEPT
SELECT customer_id FROM orders;` },
  { t: 'Ranking ties', sql: `SELECT name, dept, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC, name) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense
FROM employees
WHERE dept <> 'Exec'
ORDER BY salary DESC, name;` },
  { t: 'Running total frame', sql: `SELECT id, ordered_at, customer_id,
       SUM(customer_id) OVER (ORDER BY ordered_at
                              ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_sum,
       COUNT(*) OVER (ORDER BY ordered_at) AS orders_so_far
FROM orders
ORDER BY ordered_at;` },
  { t: 'LAG / LEAD gaps', sql: `-- Days since the same customer's previous order
SELECT customer_id, id, ordered_at,
       LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at) AS prev_order,
       DATEDIFF(ordered_at, LAG(ordered_at) OVER (PARTITION BY customer_id ORDER BY ordered_at)) AS gap_days
FROM orders
ORDER BY customer_id, ordered_at;` },
  { t: 'INSERT … SELECT', sql: `CREATE TABLE vip_customers (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  orders INT NOT NULL
);

-- Rows fly from one table into another
INSERT INTO vip_customers (id, name, orders)
SELECT c.id, c.name, COUNT(*)
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
HAVING COUNT(*) >= 2;

INSERT INTO vip_customers VALUES (5, 'Linus Torvalds', 1);` },
  { t: 'UPDATE, DELETE & constraints', sql: `-- Cells change: old → new
UPDATE products SET price = price * 0.9 WHERE category = 'electronics';

-- Rows leave
DELETE FROM order_items WHERE qty >= 3;

-- A constraint stops the whole statement (nothing changes)
UPDATE products SET price = 0 WHERE id IN (6, 7);

INSERT INTO customers (id, name, email, city, joined_at)
VALUES (7, 'Edsger Dijkstra', 'ada@example.com', 'Austin', '2025-09-01');` },
  { t: 'Cascade delete & trigger', setup: `CREATE TABLE authors (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL);
CREATE TABLE posts (id INT PRIMARY KEY, author_id INT REFERENCES authors(id) ON DELETE CASCADE, title VARCHAR(80));
CREATE TABLE comments (id INT PRIMARY KEY, post_id INT REFERENCES posts(id) ON DELETE SET NULL, body VARCHAR(80));
CREATE TABLE audit_log (id INTEGER PRIMARY KEY, action VARCHAR(20), detail VARCHAR(80));
INSERT INTO authors VALUES (1,'Ada'),(2,'Grace');
INSERT INTO posts VALUES (10,1,'Engines'),(11,1,'Notes'),(12,2,'Compilers');
INSERT INTO comments VALUES (100,10,'Brilliant'),(101,11,'More please'),(102,12,'Classic');`, focus: ['authors', 'posts', 'comments', 'audit_log'], sql: `CREATE TRIGGER log_author_delete AFTER DELETE ON authors
FOR EACH ROW
INSERT INTO audit_log (action, detail) VALUES ('delete author', OLD.name);

-- Deleting an author cascades to their posts;
-- the posts' comments keep existing with post_id set to NULL;
-- the trigger writes an audit row.
DELETE FROM authors WHERE id = 1;` },
  { t: 'Transaction: commit & rollback', focus: ['customers', 'orders'], sql: `START TRANSACTION;
UPDATE orders SET status = 'shipped' WHERE status = 'paid';
INSERT INTO customers (id, name, email, city, joined_at) VALUES (7, 'Barbara Liskov', 'bl@example.com', 'Boston', '2025-09-02');
ROLLBACK;

START TRANSACTION;
UPDATE orders SET status = 'cancelled' WHERE id = 105;
COMMIT;` },
  { t: 'Isolation anomalies', mode: 'sessions', anomaly: 'dirty' },
  { t: 'Lock wait & deadlock', mode: 'sessions', anomaly: 'deadlock' },
  { t: 'Index seek vs scan', mode: 'index' },
  { t: 'Copy to a new database', focus: ['customers', 'target.customers_v2'], setup: `ATTACH DATABASE ':memory:' AS target;
CREATE TABLE target.customers_v2 (
  id INTEGER PRIMARY KEY, full_name TEXT NOT NULL, email TEXT, city TEXT, joined_on TEXT NOT NULL, migrated_at TEXT
);`, sql: `-- Backfill in batches of 2, keyset style: each batch starts after the
-- highest id already copied, so it is idempotent and can resume.
INSERT INTO target.customers_v2 (id, full_name, email, city, joined_on, migrated_at)
SELECT id, name, LOWER(email), UPPER(city), joined_at, 'batch 1'
FROM customers WHERE id > (SELECT COALESCE(MAX(id), 0) FROM target.customers_v2)
ORDER BY id LIMIT 2;

INSERT INTO target.customers_v2 (id, full_name, email, city, joined_on, migrated_at)
SELECT id, name, LOWER(email), UPPER(city), joined_at, 'batch 2'
FROM customers WHERE id > (SELECT COALESCE(MAX(id), 0) FROM target.customers_v2)
ORDER BY id LIMIT 2;

INSERT INTO target.customers_v2 (id, full_name, email, city, joined_on, migrated_at)
SELECT id, name, LOWER(email), UPPER(city), joined_at, 'batch 3'
FROM customers WHERE id > (SELECT COALESCE(MAX(id), 0) FROM target.customers_v2)
ORDER BY id LIMIT 2;

-- Verify: row counts and a checksum on both sides
SELECT 'source' AS side, COUNT(*) AS n_rows, SUM(LENGTH(name) + id) AS checksum FROM customers
UNION ALL
SELECT 'target', COUNT(*), SUM(LENGTH(full_name) + id) FROM target.customers_v2;`, progress: ['customers', 'target.customers_v2'] },
];
