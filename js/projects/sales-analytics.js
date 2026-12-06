// Guided project: answer management’s questions on a small sales warehouse, from COUNT(*) to a cohort retention table.
const M = 'MySQL 8.4 Reference Manual';
const L = {
  sel: [['f', 'select-basics'], ['f', 'where-filtering']],
  agg: [['f', 'aggregate-functions'], ['x', 'MySQL 8.4: Aggregate functions', 'https://dev.mysql.com/doc/refman/8.4/en/aggregate-functions.html', M]],
  grp: [['f', 'group-by-having'], ['x', 'MySQL 8.4: GROUP BY handling', 'https://dev.mysql.com/doc/refman/8.4/en/group-by-handling.html', M]],
  cas: [['f', 'case-expressions'], ['x', 'MySQL 8.4: CASE and flow control', 'https://dev.mysql.com/doc/refman/8.4/en/flow-control-functions.html', M]],
  dt: [['f', 'string-date-functions'], ['x', 'MySQL 8.4: Date and time functions', 'https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html', M]],
  inn: [['f', 'inner-join'], ['x', 'MySQL 8.4: JOIN clause', 'https://dev.mysql.com/doc/refman/8.4/en/join.html', M]],
  out: [['f', 'outer-joins'], ['x', 'MySQL 8.4: JOIN clause', 'https://dev.mysql.com/doc/refman/8.4/en/join.html', M]],
  slf: [['f', 'self-cross-joins']],
  fan: [['f', 'join-fanout'], ['f', 'group-by-having']],
  semi: [['f', 'semi-anti-joins'], ['f', 'null-logic'], ['x', 'MySQL 8.4: EXISTS and NOT EXISTS', 'https://dev.mysql.com/doc/refman/8.4/en/exists-and-not-exists-subqueries.html', M]],
  sub: [['f', 'subqueries'], ['x', 'MySQL 8.4: Subqueries', 'https://dev.mysql.com/doc/refman/8.4/en/subqueries.html', M]],
  cor: [['f', 'correlated-subqueries']],
  set: [['f', 'set-operations'], ['x', 'MySQL 8.4: INTERSECT and EXCEPT', 'https://dev.mysql.com/doc/refman/8.4/en/intersect.html', M]],
  cte: [['f', 'ctes'], ['x', 'MySQL 8.4: WITH (common table expressions)', 'https://dev.mysql.com/doc/refman/8.4/en/with.html', M]],
  rec: [['f', 'recursive-ctes'], ['x', 'MySQL 8.4: Recursive CTEs', 'https://dev.mysql.com/doc/refman/8.4/en/with.html#common-table-expressions-recursive', M]],
  win: [['f', 'window-basics'], ['x', 'MySQL 8.4: Window functions', 'https://dev.mysql.com/doc/refman/8.4/en/window-functions.html', M]],
  rnk: [['f', 'ranking-functions'], ['f', 'window-basics']],
  frm: [['f', 'running-totals-frames'], ['x', 'MySQL 8.4: Window function frames', 'https://dev.mysql.com/doc/refman/8.4/en/window-functions-frames.html', M]],
  lag: [['f', 'lag-lead-gaps']],
  cap: [['f', 'capstone-analytics']],
};

export default {
  min: 200,
  ref: 'Joinery m03 to m06 and the m14 analytics capstone · MySQL 8.4 Reference Manual (SELECT, JOIN, WITH, window functions) · Kimball & Ross, “The Data Warehouse Toolkit” (grain and fact tables)',
  brief: "An online shop that sells laptops, monitors, headphones, desks and kitchen gear has run for two years. Its **management team** keeps asking questions: *Which customers are our best? Which products never sell? How did revenue move month by month? Of the people who signed up in January, how many came back?* Today someone answers each one by hand in a spreadsheet. You get read access to a small **warehouse** (six tables) and a list of questions. Answer every one with **SQL**, starting from a plain `COUNT(*)` and ending with a cohort retention table, and learn why each technique exists on the way.",
  met: ['Questions', 'Tables', 'Technique', 'Stage'],
  seed: `
CREATE TABLE categories (
  id INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  parent_id INT NULL,
  FOREIGN KEY (parent_id) REFERENCES categories (id)
);
CREATE TABLE products (
  id INT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  category_id INT NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories (id)
);
CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(80) NOT NULL,
  city VARCHAR(40) NULL,
  signup_date DATE NOT NULL,
  referred_by INT NULL,
  FOREIGN KEY (referred_by) REFERENCES customers (id)
);
CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  shipping DECIMAL(6,2) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers (id)
);
CREATE TABLE order_items (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  unit_price DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
);
CREATE TABLE sessions (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  session_date DATE NOT NULL,
  pages INT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers (id)
);
INSERT INTO categories VALUES
  (1,'Electronics',NULL), (2,'Home',NULL),
  (3,'Computers',1), (4,'Audio',1), (5,'Kitchen',2), (6,'Furniture',2),
  (7,'Laptops',3), (8,'Monitors',3), (9,'Headphones',4), (10,'Speakers',4),
  (11,'Cookware',5), (12,'Desks',6), (13,'Lighting',6);
INSERT INTO products VALUES
  (1,'Aero 13 Laptop',7,1200.00), (2,'Titan 15 Laptop',7,1800.00), (3,'ViewPro 27 Monitor',8,350.00), (4,'ViewLite 24 Monitor',8,200.00),
  (5,'BassOne Headphones',9,120.00), (6,'QuietPro Headphones',9,300.00), (7,'Pocket Speaker',10,60.00), (8,'Skillet 28cm',11,45.00),
  (9,'Stockpot 5L',11,70.00), (10,'Standing Desk',12,520.00), (11,'Oak Desk',12,400.00), (12,'Desk Lamp',13,35.00),
  (13,'USB Hub',3,25.00), (14,'Retired Webcam',3,80.00);
INSERT INTO customers VALUES
  (1,'Asha Rao','asha@mail.com','Pune','2023-01-05',NULL), (2,'Ben Ortiz','ben@shop.io','Austin','2023-01-19',1),
  (3,'Chen Wei','chen@corp.net',NULL,'2023-01-27',NULL), (4,'Dina Park','dina@mail.com','Seoul','2023-02-03',1),
  (5,'Eli Cohen','eli@shop.io','Haifa','2023-02-14',2), (6,'Fay Okoro','fay@mail.com','Lagos','2023-02-25',NULL),
  (7,'Gus Berg','gus@corp.net','Oslo','2023-03-02',4), (8,'Hana Ito','hana@mail.com','Tokyo','2023-03-11',NULL),
  (9,'Ivan Petrov','ivan@shop.io',NULL,'2023-03-30',8), (10,'Jo Smith','jo@mail.com','Austin','2023-04-08',2),
  (11,'Kai Lund','kai@corp.net','Oslo','2023-04-17',7), (12,'Lea Moreau','lea@mail.com','Paris','2023-04-29',NULL),
  (13,'Mo Salah','mo@shop.io','Cairo','2023-05-06',6), (14,'Nia Adams','nia@mail.com','Austin','2023-05-21',10),
  (15,'Omar Aziz','omar@corp.net','Cairo','2023-05-30',13), (16,'Pia Rossi','pia@mail.com','Rome','2023-06-09',NULL),
  (17,'Quin Lee','quin@shop.io','Seoul','2023-06-18',4), (18,'Rui Costa','rui@mail.com',NULL,'2023-06-26',NULL);
INSERT INTO sessions VALUES
  (1,1,'2024-11-01',4), (2,1,'2024-11-02',2), (3,1,'2024-11-03',5), (4,1,'2024-11-05',3), (5,1,'2024-11-06',1), (6,1,'2024-11-10',6),
  (7,2,'2024-11-04',2), (8,2,'2024-11-05',3), (9,2,'2024-11-06',7), (10,2,'2024-11-07',2), (11,2,'2024-11-15',4), (12,2,'2024-11-16',1),
  (13,4,'2024-11-02',5), (14,4,'2024-11-03',3), (15,4,'2024-11-20',2),
  (16,5,'2024-12-01',3), (17,5,'2024-12-02',4), (18,5,'2024-12-03',2), (19,5,'2024-12-04',6), (20,5,'2024-12-05',1), (21,5,'2024-12-10',3);
INSERT INTO orders VALUES
  (1,1,'2023-01-12','completed',5.00), (2,2,'2023-01-25','completed',5.00), (3,1,'2023-02-08','completed',5.00), (4,3,'2023-02-02','completed',5.00),
  (5,4,'2023-02-20','completed',0.00), (6,2,'2023-02-27','completed',5.00), (7,5,'2023-03-05','completed',5.00), (8,1,'2023-03-18','completed',5.00),
  (9,6,'2023-03-09','completed',0.00), (10,7,'2023-04-03','completed',5.00), (11,8,'2023-04-14','completed',0.00), (12,3,'2023-04-21','cancelled',0.00),
  (13,4,'2023-05-02','completed',5.00), (14,10,'2023-05-15','completed',0.00), (15,2,'2023-06-10','completed',5.00), (16,9,'2023-06-22','completed',5.00),
  (17,11,'2023-07-07','completed',5.00), (18,1,'2023-08-19','completed',0.00), (19,12,'2023-09-02','completed',5.00), (20,13,'2023-10-11','completed',5.00),
  (21,5,'2023-11-23','completed',0.00), (22,14,'2023-12-05','completed',0.00), (23,8,'2024-01-16','completed',5.00), (24,1,'2024-02-10','completed',0.00),
  (25,2,'2024-03-04','completed',5.00), (26,15,'2024-03-28','completed',5.00), (27,4,'2024-04-15','completed',0.00), (28,6,'2024-05-09','refunded',0.00),
  (29,10,'2024-06-20','completed',5.00), (30,13,'2024-07-01','completed',0.00), (31,7,'2024-08-12','completed',5.00), (32,3,'2024-09-03','completed',5.00),
  (33,1,'2024-10-21','completed',0.00), (34,8,'2024-11-05','completed',5.00), (35,2,'2024-11-30','completed',0.00), (36,12,'2024-12-14','completed',5.00),
  (37,5,'2024-12-02','completed',12.00), (38,14,'2024-12-20','cancelled',0.00), (39,13,'2023-05-28','completed',5.00), (40,15,'2023-06-14','completed',0.00),
  (41,12,'2023-05-30','completed',5.00);
INSERT INTO order_items VALUES
  (1,1,1,1,1200.00), (2,1,13,1,25.00), (3,2,5,1,120.00), (4,3,3,2,350.00),
  (5,4,7,2,60.00), (6,4,8,1,45.00), (7,5,2,1,1800.00), (8,6,8,1,45.00),
  (9,6,9,1,70.00), (10,7,6,1,300.00), (11,7,13,2,25.00), (12,8,4,1,200.00),
  (13,9,10,1,520.00), (14,9,12,2,35.00), (15,10,5,2,120.00), (16,11,1,1,1200.00),
  (17,13,7,1,60.00), (18,14,11,1,400.00), (19,14,12,1,35.00), (20,15,3,1,350.00),
  (21,16,8,2,45.00), (22,17,6,1,300.00), (23,18,2,1,1800.00), (24,19,9,1,70.00),
  (25,19,8,1,45.00), (26,20,5,1,120.00), (27,21,3,1,350.00), (28,21,4,1,200.00),
  (29,22,10,1,520.00), (30,23,13,3,25.00), (31,24,6,1,300.00), (32,24,5,1,120.00),
  (33,25,7,3,60.00), (34,26,4,2,200.00), (35,27,1,1,1200.00), (36,27,3,1,350.00),
  (37,28,2,1,1800.00), (38,29,9,1,70.00), (39,30,11,1,400.00), (40,31,12,4,35.00),
  (41,32,8,1,45.00), (42,33,10,1,520.00), (43,33,12,1,35.00), (44,34,5,1,120.00),
  (45,34,7,1,60.00), (46,35,1,1,1200.00), (47,36,13,2,25.00), (48,37,1,1,1200.00),
  (49,37,3,1,350.00), (50,37,5,1,120.00), (51,37,6,1,300.00), (52,37,9,1,70.00),
  (53,37,10,1,520.00), (54,37,12,1,35.00), (55,37,13,1,25.00), (56,39,7,1,60.00),
  (57,40,13,2,25.00), (58,41,9,1,70.00);
`,
  nodes: {
    note: { k: 'text', x: 500, y: 34, w: 900, l: 'NOTE', t: '—' },
    customers: { k: 'db', x: 100, y: 140, w: 140, l: 'customers', sub: 'city may be NULL' },
    orders: { k: 'db', x: 290, y: 140, w: 140, l: 'orders', sub: 'status · shipping' },
    items: { k: 'db', x: 480, y: 140, w: 140, l: 'order_items', sub: 'qty · unit_price' },
    products: { k: 'db', x: 670, y: 140, w: 140, l: 'products', sub: 'price · category' },
    categories: { k: 'db', x: 860, y: 140, w: 140, l: 'categories', sub: 'parent_id tree' },
    sessions: { k: 'db', x: 100, y: 300, w: 140, l: 'sessions', sub: 'one row per visit day' },
    grp: { x: 290, y: 300, w: 140, l: 'GROUP BY', i: 'filter', sub: 'one row per group' },
    cte: { x: 480, y: 300, w: 140, l: 'CTE', i: 'layers', sub: 'WITH … AS' },
    win: { x: 670, y: 300, w: 140, l: 'Window', i: 'grid', sub: 'OVER (…)' },
    tree: { k: 'chips', x: 860, y: 300, w: 200, l: 'CATEGORY TREE', c: ['Electronics', 'Home', 'Laptops', 'Desks', '…'] },
    res: { k: 'text', x: 500, y: 440, w: 900, l: 'ANSWER FOR MANAGEMENT', t: '—' },
  },
  steps: [
    // ───────────── 1 · The brief
    { ph: '1 · The brief', n: 'The brief', tag: 'SETUP', h: 'Management has questions',
      p: ["Every Monday the management team sends the data analyst the same kind of email: *“How many customers do we have? Who spends the most? Which products never sell? Are we growing? Do people come back?”* Each answer lives in the **warehouse**, a small database copy of the shop’s data that is safe to query because nobody can break production from it.", "You are the analyst this month. You will write about **fifteen real queries** that run on a database in your browser (the same SQL you would run on MySQL 8), and answer about as many “what happens if…?” questions along the way. Every query answers one business question, and each new technique is introduced because the previous one **cannot** answer it."],
      c: ['key', 'Analytics is a loop: a business question → a query → a number someone acts on. SQL is the tool, the question is the point.'],
      learn: [['f', 'capstone-analytics'], ['f', 'select-basics']],
      show: ['note', 'res'],
      o: { note: { t: 'Questions in, SQL out. Nothing on this screen changes the data: every query here only reads.' }, res: { t: 'No answers yet. First we need to see what the warehouse holds.' } }, m: ['0/15', '0', '–', 'brief'] },
    { ph: '1 · The brief', n: 'The warehouse', tag: 'CONCEPT', h: 'Six tables, one story',
      table: [['Table', 'One row is…', 'Notes'], ['`customers`', 'a person who signed up', '18 rows · `city` is NULL for 3 · `referred_by` points at another customer'], ['`orders`', 'one checkout', '41 rows · `status` completed / cancelled / refunded · `shipping` fee per **order**'], ['`order_items`', 'one product line in an order', '58 rows · `qty` × `unit_price` is the line total'], ['`products`', 'something we sell', '14 rows · one was never sold'], ['`categories`', 'a node of the category tree', '13 rows · `parent_id` makes a 3-level tree'], ['`sessions`', 'one day a customer visited the site', '21 rows · used for streaks and gaps']],
      p: ["Two orders have **no items** (cancelled carts) and three customers have **never ordered**. One order has **eight** items. Those oddities are on purpose: they are exactly what makes joins, NULLs and double counting go wrong in real life, and you will meet each of them.", "Read the arrows as foreign keys: `orders.customer_id` points at `customers`, `order_items.order_id` at `orders`, and so on. A relationship you can follow with a `JOIN ... ON`."],
      c: ['tip', 'Dates are stored as `YYYY-MM-DD` text, money as DECIMAL. Everything is MySQL 8 syntax; the browser translates the few MySQL-only bits.'],
      learn: [['f', 'select-basics']],
      show: ['note', 'res', 'customers', 'orders', 'items', 'products', 'categories', 'sessions'],
      f: [['customers', 'orders', 'acc2', 'customer_id'], ['orders', 'items', 'acc2', 'order_id'], ['items', 'products', 'acc2', 'product_id'], ['products', 'categories', 'acc2', 'category_id']],
      o: { note: { t: 'The warehouse: customers place orders, orders contain items, items are products, products live in a category tree. Sessions record site visits.' } }, m: ['0/15', '6', 'SELECT', 'explore'] },
    { ph: '1 · The brief', n: 'Row = what?', h: 'Your turn: what is the grain?',
      p: ["Before any query, ask what **one row** means in each table. That is the table’s **grain**, and almost every wrong analytics number comes from forgetting it. Look at `order_items`: order 37 has eight rows there, order 1 has two."],
      task: { k: 'mcq', q: 'What does one row of `order_items` represent?',
        opts: ['One product line inside one order (an order with 8 products has 8 rows)', 'One order, with its items stored in the `qty` column', 'One product, with the total quantity ever sold', 'One customer’s purchases for the day'],
        ans: 0, learn: [['f', 'select-basics'], ['f', 'join-fanout']],
        why: ['', '`orders` is one row per order. `order_items` holds one row for every product line.', '`products` is one row per product; `order_items` repeats a product once per line it appears on.', 'Nothing in `order_items` is grouped by customer or day.'],
        hint: 'Look at the diagram arrow `order_id`: many rows in `order_items` point at the same `orders` row.',
        answer: "One row = **one product line in one order**. An order is the “one”, its items are the “many”. Whenever you join `orders` to `order_items`, an order is repeated once per line, which is why order-level numbers (like shipping) can be counted several times. We will hit that exactly in phase 4." } },

    // ───────────── 2 · Aggregates and groups
    { ph: '2 · Aggregates and groups', n: 'COUNT, SUM, AVG', tag: 'CONCEPT', h: 'Collapse many rows into one number',
      p: ["An **aggregate function** reads many rows and returns one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. The first management question is the simplest one: *how many customers do we have, how many told us their city, and in how many different cities do they live?*", "The three flavours of counting are not the same. `COUNT(*)` counts **rows**. `COUNT(city)` counts rows where `city` is **not NULL**. `COUNT(DISTINCT city)` counts different non-NULL values. Aggregates silently **ignore NULLs** (except `COUNT(*)`), which is the root of many wrong averages."],
      code: { title: 'SQL · THREE KINDS OF COUNT', src: `SELECT COUNT(*) AS customers,
       COUNT(city) AS with_city,
       COUNT(DISTINCT city) AS cities
FROM customers;
-- returns 18, 15, 10: three customers have no city (NULL)` },
      c: ['key', 'COUNT(*) counts rows; COUNT(col) counts non-NULL values; every other aggregate skips NULLs too.'],
      learn: L.agg,
      show: ['note', 'res', 'customers'], f: [],
      o: { note: { t: 'An aggregate reads many rows and returns one number. NULLs are skipped (except by COUNT(*)).' } }, m: ['0/15', '1', 'aggregates', 'aggregates'] },
    { ph: '2 · Aggregates and groups', n: 'Question 1', h: 'Your turn: customers, with and without a city',
      p: ["**Question 1 from management:** “How many customers do we have, how many have a city on file, and in how many different cities?”"],
      task: { k: 'sql', q: 'Return one row with three columns in this order: `customers` (all customers), `with_city` (customers whose city is known), `cities` (number of different cities).',
        learn: L.agg,
        sql: { starter: `-- Question 1: one row, three numbers\nSELECT COUNT(*) AS customers\nFROM customers;`,
          solution: `SELECT COUNT(*) AS customers,
       COUNT(city) AS with_city,
       COUNT(DISTINCT city) AS cities
FROM customers;` },
        hint: '`COUNT(*)` counts rows. For the other two, give `COUNT` the column `city`: once plain, once with `DISTINCT` inside the parentheses.',
        answer: "`SELECT COUNT(*) AS customers, COUNT(city) AS with_city, COUNT(DISTINCT city) AS cities FROM customers;` gives **18, 15, 10**. If you used `COUNT(*)` for all three you counted the three NULL cities as customers *with* a city.",
        sol: { o: { res: { t: '18 customers · 15 have a city · 10 different cities. Q1 answered.' } }, m: ['1/15', '1', 'COUNT / DISTINCT', 'aggregates'] } } },
    { ph: '2 · Aggregates and groups', n: 'The NULL average', h: 'Your turn: average with a missing value',
      p: ["A survey table stores a rating from 1 to 5 for four customers: `10`, `NULL`, `20` and `NULL` (they skipped the question). A teammate writes `SELECT AVG(rating) FROM survey;`."],
      task: { k: 'num', q: 'What does `AVG(rating)` return for the values 10, NULL, 20, NULL?', unit: '', calc: '(10 + 20) / 2', tol: 0.001, learn: [['f', 'aggregate-functions'], ['f', 'null-logic']],
        hint: '`AVG` is `SUM / COUNT(rating)`, and `COUNT(rating)` does not count NULLs.',
        answer: "**15.** The two NULLs are skipped, so it is (10 + 20) / **2**, not / 4 (which would give 7.5). If you really want “missing counts as zero”, say so: `AVG(COALESCE(rating, 0))`. Decide what a missing value *means* before averaging it.",
        sol: { o: { note: { t: 'AVG skips NULLs: (10 + 20) / 2 = 15, not 7.5. Choose what a missing value means before averaging.' } } } } },
    { ph: '2 · Aggregates and groups', n: 'GROUP BY and HAVING', tag: 'CONCEPT', h: 'One answer per group, then filter the groups',
      p: ["Totals are useful, but management mostly asks “**per** something”: orders per status, revenue per product, spend per customer. `GROUP BY` splits the rows into groups (one per distinct value) and the aggregate runs **inside each group**. The result has one row per group.", "`WHERE` filters **rows before** they are grouped; `HAVING` filters **groups after** the aggregate has been computed. “Customers with at least 3 completed orders” needs both: `WHERE status = 'completed'` to pick the orders, then `HAVING COUNT(*) >= 3` to keep the big groups. You cannot put `COUNT(*) >= 3` in `WHERE`, because at that point no group exists yet."],
      code: [{ title: 'SQL · ORDERS PER STATUS', src: `SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;
-- completed 38 · cancelled 2 · refunded 1` },
        { title: 'SQL · WHERE THEN HAVING', src: `SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE status = 'completed'       -- rows first
GROUP BY customer_id
HAVING COUNT(*) >= 3             -- groups second
ORDER BY orders DESC, customer_id;` }],
      c: ['key', 'WHERE removes rows before grouping. HAVING removes groups after aggregating.'],
      learn: L.grp,
      show: ['note', 'res', 'orders', 'grp'], f: [['orders', 'grp', 'acc2', 'rows']],
      o: { note: { t: 'GROUP BY turns many rows into one row per group. WHERE runs before it, HAVING after it.' } }, m: ['1/15', '1', 'GROUP BY', 'groups'] },
    { ph: '2 · Aggregates and groups', n: 'Question 2', h: 'Your turn: who orders repeatedly?',
      p: ["**Question 2:** “Who are our repeat customers?” We define it as **three or more completed orders**. The `orders` table alone is enough, no join needed."],
      task: { k: 'sql', q: 'Return `customer_id` and `orders` (the number of completed orders) for customers with at least 3 completed orders, most orders first and ties by `customer_id`.',
        learn: L.grp,
        sql: { ordered: true, starter: `-- Question 2: repeat customers (3+ completed orders)\nSELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id;`,
          solution: `SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING COUNT(*) >= 3
ORDER BY orders DESC, customer_id;` },
        hint: 'Three clauses are missing from the starter: `WHERE` to keep only completed orders, `HAVING COUNT(*) >= 3` to keep big groups, and `ORDER BY`.',
        answer: "Customer 1 has 6 completed orders, customer 2 has 5, and customers 4, 5, 8, 12 and 13 have 3 each: **7 repeat customers**. Remember `WHERE` (rows) vs `HAVING` (groups): putting `status = 'completed'` in `HAVING` fails or, worse, silently changes the meaning.",
        sol: { o: { res: { t: '7 repeat customers (3+ completed orders). Q2 answered.' } }, m: ['2/15', '1', 'GROUP BY · HAVING', 'groups'] } } },
    { ph: '2 · Aggregates and groups', n: 'Clause order', h: 'Your turn: in what order does SQL think?',
      p: ["You write `SELECT` first, but the database does **not** run it first. It follows a fixed *logical* order. This order explains why `WHERE` cannot use an alias or an aggregate, and why `HAVING` can."],
      task: { k: 'order', q: 'Put the clauses in the order the database logically evaluates them.',
        items: ['FROM (and JOINs): build the rows to work with', 'WHERE: drop rows that fail the condition', 'GROUP BY: collect rows into groups and aggregate', 'HAVING: drop groups that fail the condition', 'SELECT: compute the output columns and aliases', 'ORDER BY: sort the result', 'LIMIT: cut the result to N rows'],
        learn: [['f', 'group-by-having'], ['f', 'select-basics']],
        hint: 'Rows must exist before they can be filtered, filtered before grouped, grouped before the groups are filtered, and the output is only shaped at the end.',
        answer: "`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`. Consequences: `WHERE` cannot see a `SELECT` alias or an aggregate; `HAVING` can see aggregates; `ORDER BY` *can* use an alias because it runs after `SELECT`." } },
    { ph: '2 · Aggregates and groups', n: 'WHERE or HAVING?', h: 'Your turn: where does the filter go?',
      p: ["Management asks for the number of orders per customer, **only for orders placed in 2024**, and only for customers with **more than 2 such orders**."],
      task: { k: 'mcq', q: 'Which statement is correct?',
        opts: ['Filter the year in `WHERE`, group, then filter the count in `HAVING`', 'Put both conditions in `WHERE`', 'Put both conditions in `HAVING`', 'Use `HAVING` for the year and `WHERE` for the count'],
        ans: 0, learn: L.grp,
        why: ['', '`COUNT(*)` does not exist yet in `WHERE`: the groups have not been formed. This is an error.', 'Filtering the year in `HAVING` only works if the year is also a grouping column. It is slower and usually not what you mean.', 'It is exactly backwards: the count can only be tested after grouping.'],
        hint: 'Which condition is about a single row, and which is about a whole group?',
        answer: "`WHERE YEAR(order_date) = 2024` is about **one row**, so it runs first. `HAVING COUNT(*) > 2` is about **a group**, so it runs after `GROUP BY`. Filtering early (in `WHERE`) also means less data to group." } },

    // ───────────── 3 · CASE, dates and strings
    { ph: '3 · CASE, dates and strings', n: 'CASE', tag: 'CONCEPT', h: 'CASE: if/else inside a query',
      p: ["`CASE WHEN condition THEN value ... ELSE value END` is SQL’s if/else. It can **label** rows (turn a price into “budget”, “standard” or “premium”) and, inside an aggregate, it can **count only some rows**. The second trick is called **conditional aggregation** and it builds pivot tables: `SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)` counts completed orders while the same query counts other statuses in the next column.", "A `CASE` is checked **top to bottom and stops at the first match**, so the order of the `WHEN`s matters. Without an `ELSE`, no match gives NULL."],
      code: [{ title: 'SQL · BUCKETS WITH CASE', src: `SELECT name, price,
       CASE WHEN price < 100 THEN 'budget'
            WHEN price < 500 THEN 'standard'
            ELSE 'premium' END AS tier
FROM products
ORDER BY price;
-- 6 budget, 5 standard, 3 premium products` },
        { title: 'SQL · PIVOT BY CONDITIONAL SUM', src: `SELECT YEAR(order_date) AS yr,
       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,
       SUM(CASE WHEN status <> 'completed' THEN 1 ELSE 0 END) AS not_completed
FROM orders
GROUP BY YEAR(order_date)
ORDER BY yr;` }],
      c: ['key', 'CASE labels rows; CASE inside SUM or COUNT counts only some rows. That is how you pivot in SQL.'],
      learn: L.cas,
      show: ['note', 'res', 'orders', 'products'], f: [],
      o: { note: { t: 'CASE = if / else. First matching WHEN wins. Inside SUM it turns one column into several.' } }, m: ['2/15', '2', 'CASE · pivot', 'CASE'] },
    { ph: '3 · CASE, dates and strings', n: 'Tier edge', h: 'Your turn: which tier is exactly 100?',
      p: ["The tiers are `price < 100` budget, `price < 500` standard, otherwise premium. A new product costs **exactly 100.00**."],
      task: { k: 'mcq', q: 'Which tier does a 100.00 product get?',
        opts: ['standard: 100 is not below 100, so the first WHEN fails and the second one (< 500) matches', 'budget: the boundary value always goes in the lower bucket', 'premium: it is not strictly below 500', 'NULL: it matches no WHEN exactly'],
        ans: 0, learn: L.cas,
        why: ['', 'Nothing says boundaries go low: it depends only on `<` versus `<=`.', '100 < 500 is true, so the second WHEN matches before ELSE is reached.', 'There is an ELSE anyway, and 100 matches the second WHEN.'],
        hint: 'Evaluate the conditions in order: is 100 < 100? is 100 < 500?',
        answer: "`100 < 100` is false, `100 < 500` is true: **standard**. Whenever you bucket numbers, write down who owns the boundary (`<` vs `<=`) so that every value lands in exactly one bucket." } },
    { ph: '3 · CASE, dates and strings', n: 'Question 3', h: 'Your turn: a year-by-year pivot',
      p: ["**Question 3:** “For each year, how many orders did we complete and how many did not?” Two numbers per year in one row: a pivot."],
      task: { k: 'sql', q: 'Return `yr`, `completed` and `not_completed` (cancelled or refunded), one row per year of `order_date`, oldest year first.',
        learn: L.cas,
        sql: { ordered: true, starter: `-- Question 3: orders per year, completed vs not\nSELECT YEAR(order_date) AS yr, COUNT(*) AS orders\nFROM orders\nGROUP BY YEAR(order_date);`,
          solution: `SELECT YEAR(order_date) AS yr,
       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,
       SUM(CASE WHEN status <> 'completed' THEN 1 ELSE 0 END) AS not_completed
FROM orders
GROUP BY YEAR(order_date)
ORDER BY yr;` },
        hint: 'Use `SUM(CASE WHEN … THEN 1 ELSE 0 END)` twice: once for `status = \'completed\'`, once for `status <> \'completed\'`.',
        answer: "2023: **24** completed and **1** not (one cancelled cart); 2024: **14** completed and **2** not (one cancelled, one refunded). The pattern `SUM(CASE WHEN cond THEN 1 ELSE 0 END)` is the portable way to pivot: `COUNT(CASE WHEN cond THEN 1 END)` works too, because COUNT skips the NULLs the missing ELSE produces.",
        sol: { o: { res: { t: 'Completed vs not completed per year, in one row each. Q3 answered with a pivot.' } }, m: ['3/15', '2', 'CASE pivot', 'CASE'] } } },
    { ph: '3 · CASE, dates and strings', n: 'Dates and strings', tag: 'CONCEPT', h: 'Pull a year, a month or a domain out of a column',
      p: ["Real columns hold more than one fact: a date holds a year, a month and a day; an email holds a name and a domain. MySQL has functions to take them apart. `YEAR(d)`, `MONTH(d)`, `DATE_FORMAT(d, '%Y-%m')` for dates; `SUBSTRING_INDEX(email, '@', -1)`, `UPPER`, `LENGTH`, `CONCAT` for strings. They are what lets you `GROUP BY` month or by email domain.", "One rule of thumb: **do not wrap the column in a function inside `WHERE` if an index could help**. `WHERE YEAR(order_date) = 2024` has to compute `YEAR` for every row, while `WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'` can use an index on `order_date`. For this small warehouse either is fine; on a billion-row table only the second one is."],
      code: [{ title: 'SQL · MONTH AND DOMAIN', src: `SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, COUNT(*) AS orders
FROM orders
WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY month;` },
        { title: 'SQL · EMAIL DOMAINS', src: `SELECT SUBSTRING_INDEX(email, '@', -1) AS domain, COUNT(*) AS customers
FROM customers
GROUP BY SUBSTRING_INDEX(email, '@', -1)
ORDER BY customers DESC, domain;
-- mail.com 9 · shop.io 5 · corp.net 4` }],
      c: ['tip', 'Half-open ranges (`>= start AND < next_start`) are safe for DATE and DATETIME alike and keep the column bare, so an index still works.'],
      learn: L.dt,
      show: ['note', 'res', 'orders', 'customers'], f: [],
      o: { note: { t: 'Functions take a date or a string apart so you can group by month, year or email domain.' } }, m: ['3/15', '2', 'dates · strings', 'dates'] },
    { ph: '3 · CASE, dates and strings', n: 'Function on a column', h: 'Your turn: the slow date filter',
      p: ["`orders.order_date` has an index. Two queries return the same rows for 2024:"],
      task: { k: 'mcq', q: 'Why can `WHERE order_date >= \'2024-01-01\' AND order_date < \'2025-01-01\'` use the index but `WHERE YEAR(order_date) = 2024` cannot?',
        opts: ['The index stores `order_date` values, not `YEAR(order_date)`, so the function hides the column and forces a scan', 'MySQL cannot call functions inside `WHERE`', 'Range conditions are always faster than equality', 'The first query returns fewer rows'],
        ans: 0, learn: [['f', 'string-date-functions'], ['f', 'query-tuning']],
        why: ['', 'Functions in `WHERE` work, they just cannot use a plain index on the bare column.', 'It is about whether the indexed column is left bare, not range versus equality.', 'Both return exactly the same rows.'],
        hint: 'An index is a sorted list of the stored column values. Is `YEAR(order_date)` in that list?',
        answer: "A B-tree index is sorted by the **stored value**. A bare `order_date >= …` can jump to the start of the range. `YEAR(order_date) = 2024` makes the engine compute `YEAR` row by row. That is called making a condition **non-sargable**; the m08 lessons cover it in depth." } },

    // ───────────── 4 · Joins
    { ph: '4 · Joins', n: 'INNER JOIN', tag: 'CONCEPT', h: 'Put two tables side by side',
      p: ["“Revenue per **product name**” cannot be answered from one table: the money (`qty`, `unit_price`) is in `order_items`, the names are in `products`. A **join** pairs rows of two tables where a condition holds. An **INNER JOIN** keeps only the pairs that match: an item whose product exists, an order whose customer exists.", "Think of it as nested loops with a test: for every row on the left, find the rows on the right where `ON left.key = right.key` is true, and output the combined row. Rows without a partner disappear (that is the *inner* part). Then `GROUP BY` works on the combined rows as usual."],
      code: { title: 'SQL · REVENUE PER PRODUCT', src: `SELECT p.name, SUM(i.qty * i.unit_price) AS revenue
FROM order_items i
JOIN products p ON p.id = i.product_id
GROUP BY p.id, p.name
ORDER BY revenue DESC;
-- Aero 13 Laptop 6000 · Titan 15 Laptop 5400 · ViewPro 27 Monitor 2100 …` },
      c: ['key', 'INNER JOIN = pairs that match. A row with no partner on the other side vanishes from the result.'],
      learn: L.inn,
      show: ['note', 'res', 'items', 'products', 'grp'], f: [['items', 'products', 'good', 'product_id'], ['products', 'grp', 'acc2', 'name + qty × price']],
      o: { note: { t: 'JOIN pairs each order_items row with its product; GROUP BY then sums per product.' } }, m: ['3/15', '3', 'INNER JOIN', 'joins'] },
    { ph: '4 · Joins', n: 'Question 4', h: 'Your turn: revenue per product',
      p: ["**Question 4:** “Which products make the most money?” Revenue of a line is `qty * unit_price`. Count every line in `order_items` (the question does not exclude cancelled orders; those have no items anyway)."],
      task: { k: 'sql', q: 'Return `name` and `revenue` (the sum of `qty * unit_price`) for every product that has been sold, highest revenue first.',
        learn: L.inn,
        sql: { ordered: true, starter: `-- Question 4: revenue per product\nSELECT p.name\nFROM products p;`,
          solution: `SELECT p.name, SUM(i.qty * i.unit_price) AS revenue
FROM order_items i
JOIN products p ON p.id = i.product_id
GROUP BY p.id, p.name
ORDER BY revenue DESC;` },
        hint: 'Join `order_items i` to `products p` on `p.id = i.product_id`, group by the product, and `SUM(i.qty * i.unit_price)`.',
        answer: "13 rows: the two laptops lead (6000 and 5400), the webcam is missing because an INNER JOIN drops products with no items. **Retired Webcam** never sold. Hold that thought: finding “things with no matches” is what outer and anti joins are for.",
        sol: { o: { res: { t: 'Top earners: Aero 13 Laptop (6000), Titan 15 Laptop (5400), ViewPro 27 Monitor (2100). The Retired Webcam never appears. Q4 answered.' } }, m: ['4/15', '3', 'INNER JOIN', 'joins'] } } },
    { ph: '4 · Joins', n: 'LEFT JOIN', tag: 'CONCEPT', h: 'Keep the rows that have no match',
      p: ["Management’s next question: “list **every** customer with their number of orders, including the ones who never ordered.” An INNER JOIN would drop those three. A **LEFT JOIN** keeps every row of the left table; where the right side has no match, its columns come back as **NULL**.", "Two classic traps. First, `COUNT(*)` counts the NULL-padded row as 1, so a customer with no orders would show **1**; count a column of the right table instead, `COUNT(o.id)`, which is 0 for NULL. Second, a condition on the right table in `WHERE` (like `o.status = 'completed'`) removes the NULL rows again and turns your LEFT JOIN back into an inner join: put such conditions in the `ON` clause."],
      code: [{ title: 'SQL · LEFT JOIN WITH COUNT', src: `SELECT c.id, c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.id;
-- ends with Pia Rossi 0 · Quin Lee 0 · Rui Costa 0` },
        { title: 'SQL · THE FILTER TRAP', src: `-- Looks like "customers and their completed orders", but is an INNER JOIN in disguise:
SELECT c.name, COUNT(o.id)
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'completed'          -- NULL rows fail this test and vanish
GROUP BY c.id, c.name;

-- Right: the condition lives in ON, so unmatched customers are kept
SELECT c.name, COUNT(o.id)
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'
GROUP BY c.id, c.name;` }],
      c: ['warn', 'LEFT JOIN + COUNT(*) overcounts by one for unmatched rows. Count a right-table column, and put right-table filters in ON.'],
      learn: L.out,
      show: ['note', 'res', 'customers', 'orders', 'grp'], f: [['customers', 'orders', 'good', 'keep all customers'], ['orders', 'grp', 'acc2', 'COUNT(o.id)']],
      o: { note: { t: 'LEFT JOIN keeps every customer; the right side is NULL where there is no order.' } }, m: ['4/15', '3', 'LEFT JOIN', 'joins'] },
    { ph: '4 · Joins', n: 'Question 5', h: 'Your turn: every customer, even without orders',
      p: ["**Question 5:** “Give me every customer with the number of orders they placed (any status), including zero.”"],
      task: { k: 'sql', q: 'Return `id`, `name` and `orders` for all 18 customers, most orders first and ties by `id`.',
        learn: L.out,
        sql: { ordered: true, starter: `-- Question 5: all customers, with order counts (0 allowed)\nSELECT c.id, c.name, COUNT(*) AS orders\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name;`,
          solution: `SELECT c.id, c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.id;` },
        hint: 'The starter uses an inner JOIN (drops customers without orders). Switch to `LEFT JOIN` and count `o.id`, not `*`.',
        answer: "18 rows. Asha has 6 orders, Ben 5, then 3-order customers; **Pia, Quin and Rui have 0**. `COUNT(o.id)` skips the NULL that the LEFT JOIN produced, `COUNT(*)` would have reported 1 for them.",
        sol: { o: { res: { t: '18 customers listed; 3 have never ordered (Pia, Quin, Rui). Q5 answered with a LEFT JOIN.' } }, m: ['5/15', '3', 'LEFT JOIN', 'joins'] } } },
    { ph: '4 · Joins', n: 'ON or WHERE?', h: 'Your turn: where does the filter go?',
      p: ["You want **every customer**, with how many **completed** orders they have (0 if none). A colleague writes:"],
      code: { title: 'SQL · COLLEAGUE’S QUERY', src: `SELECT c.name, COUNT(o.id) AS completed_orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'completed'
GROUP BY c.id, c.name;` },
      task: { k: 'mcq', q: 'What is wrong with it?',
        opts: ['The `WHERE` on `o.status` deletes customers with no orders (their `o.status` is NULL), so it behaves like an INNER JOIN; the condition belongs in `ON`', 'Nothing, it lists all 18 customers', 'LEFT JOIN cannot be combined with `GROUP BY`', '`COUNT(o.id)` must be `COUNT(*)` here'],
        ans: 0, learn: L.out,
        why: ['', 'Customers without orders have `o.status` = NULL, and `NULL = \'completed\'` is not true, so they are removed.', 'It combines fine; the problem is the filter.', '`COUNT(*)` would count the NULL-padded row as 1.'],
        hint: 'What is `o.status` for a customer with no orders, and is `NULL = \'completed\'` true?',
        answer: "For unmatched customers every `o` column is NULL; `NULL = 'completed'` is **unknown**, and `WHERE` keeps only true rows, so they disappear. Move it: `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'`. Rule: **filters on the optional side go in ON; filters on the preserved side go in WHERE.**" } },
    { ph: '4 · Joins', n: 'Self and cross joins', tag: 'CONCEPT', h: 'A table joined to itself, and every pairing',
      p: ["`customers.referred_by` holds the id of **another customer**: the table points at itself. To print “Ben was referred by Asha” you join the table to **itself** with two aliases, one playing the customer (`c`) and one playing the referrer (`r`). Use a LEFT JOIN so customers nobody referred (NULL `referred_by`) stay in the list. This **self join** is how you walk any hierarchy one level at a time (managers, parent categories).", "A **CROSS JOIN** has no `ON`: it pairs **every** row of one table with **every** row of the other (rows × rows). That is rarely what you want by accident (a missing `ON` silently produces it), but it is the right tool for building a grid: every customer in Cairo × every product under 100 for a mailing list, or every month × every category to fill in zeros later."],
      code: [{ title: 'SQL · SELF JOIN', src: `SELECT c.name AS customer, r.name AS referrer
FROM customers c
LEFT JOIN customers r ON r.id = c.referred_by
ORDER BY c.id;` },
        { title: 'SQL · CROSS JOIN', src: `SELECT c.name, p.name AS product
FROM customers c
CROSS JOIN products p
WHERE c.city = 'Cairo' AND p.price < 100
ORDER BY c.id, p.id;
-- 2 Cairo customers × 6 cheap products = 12 rows` }],
      c: ['key', 'Self join: same table, two aliases, two roles. Cross join: every row paired with every row, so row counts multiply.'],
      learn: L.slf,
      show: ['note', 'res', 'customers'], f: [['customers', 'customers', 'dim']],
      o: { note: { t: 'Self join: customers appears twice under two aliases, customer c and referrer r.' }, customers: { sub: 'referred_by → customers.id' } }, m: ['5/15', '3', 'self · cross', 'joins'] },
    { ph: '4 · Joins', n: 'Question 6', h: 'Your turn: who referred whom?',
      p: ["**Question 6:** marketing wants to thank referrers. “List every customer with the name of the customer who referred them, blank if nobody did.”"],
      task: { k: 'sql', q: 'Return `customer` and `referrer` (the referrer’s name, NULL if none) for all 18 customers, ordered by customer `id`.',
        learn: L.slf,
        sql: { ordered: true, starter: `-- Question 6: customer and referrer names\nSELECT c.name AS customer\nFROM customers c\nORDER BY c.id;`,
          solution: `SELECT c.name AS customer, r.name AS referrer
FROM customers c
LEFT JOIN customers r ON r.id = c.referred_by
ORDER BY c.id;` },
        hint: 'Join `customers` to itself: `LEFT JOIN customers r ON r.id = c.referred_by`. LEFT keeps customers whose `referred_by` is NULL.',
        answer: "18 rows; Asha, Chen, Fay, Hana, Lea, Pia and Rui have a NULL referrer. With an INNER JOIN you would lose exactly those 7 rows. Asha referred two people (Ben and Dina), so she appears in the `referrer` column twice: a self join can repeat a row on the right side, just like any join.",
        sol: { o: { res: { t: 'Referral chain: Asha → Ben, Dina → Gus → Kai … Seven customers came in without a referral. Q6 answered with a self join.' } }, m: ['6/15', '3', 'self join', 'joins'] } } },
    { ph: '4 · Joins', n: 'Join fan-out', tag: 'CONCEPT', h: 'The sum that quietly doubles',
      p: ["Finance asks for total **shipping collected** per customer. `shipping` is a property of the **order** (one fee per order). A natural first draft joins `orders` to `order_items` and sums: but an order with 8 items becomes **8 rows** in the join, so its fee is added **8 times**. That is **join fan-out**: joining across a one-to-many relationship repeats the “one” side, and any aggregate of a “one”-side column is multiplied.", "The fix is to make the join **one-to-one before you aggregate**: first collapse `order_items` to one row per order in a subquery (or CTE), then join that to `orders`. Rule of thumb: **aggregate at the lowest grain first, join afterwards**. Either aggregate each side separately or sum only columns that live at the grain you joined on."],
      code: [{ title: 'SQL · THE WRONG SUM', src: `SELECT o.customer_id, SUM(o.shipping) AS shipping
FROM orders o
JOIN order_items i ON i.order_id = o.id
GROUP BY o.customer_id
ORDER BY o.customer_id;
-- customer 5: 106, but the real shipping is 17` },
        { title: 'SQL · AGGREGATE BEFORE JOINING', src: `SELECT o.customer_id,
       SUM(t.goods) AS goods,
       SUM(o.shipping) AS shipping
FROM orders o
JOIN (SELECT order_id, SUM(qty * unit_price) AS goods
      FROM order_items
      GROUP BY order_id) t ON t.order_id = o.id
GROUP BY o.customer_id
ORDER BY o.customer_id;
-- customer 5: goods 3520, shipping 17` }],
      c: ['warn', 'A JOIN across a one-to-many link repeats the one-side. SUM or COUNT of a one-side column then over-counts. Aggregate first, join second.'],
      learn: L.fan,
      show: ['note', 'res', 'orders', 'items', 'grp'], f: [['orders', 'items', 'bad', '1 order → 8 rows'], ['items', 'grp', 'bad', 'shipping × 8']],
      o: { note: { t: 'Order 37 has 8 items. Join it to its items and its 12.00 shipping fee exists 8 times.' }, orders: { sub: 'shipping per ORDER' } }, m: ['6/15', '3', 'fan-out', 'joins'] },
    { ph: '4 · Joins', n: 'Count the damage', h: 'Your turn: how much is order 37’s shipping inflated?',
      p: ["Order 37 has 8 lines and a shipping fee of **12.00**. Someone sums `o.shipping` over `orders JOIN order_items`."],
      task: { k: 'num', q: 'What shipping amount does order 37 contribute to that wrong SUM?', unit: '', calc: '8 * 12', tol: 0.001, learn: L.fan,
        hint: 'The join emits one row per item line, and each row carries the order’s shipping value.',
        answer: "**96**, not 12: 8 rows × 12.00. Customer 5 shows 106 instead of 17 (orders 7, 21 and 37). The defence is to ask “what is the grain of my result, and does every join keep it?” before you trust a total.",
        sol: { o: { res: { t: 'Order 37 contributes 8 × 12 = 96 instead of 12 to a naive SUM(shipping) over the join.' } } } } },
    { ph: '4 · Joins', n: 'Question 7', h: 'Your turn: goods and shipping per customer, correctly',
      p: ["**Question 7 (finance):** per customer, how much did they spend on **goods** and how much **shipping** did they pay? Count every order that has items."],
      task: { k: 'sql', q: 'Return `customer_id`, `goods` (sum of `qty * unit_price`) and `shipping` (sum of the orders’ fees) for each customer with at least one order that has items, ordered by `customer_id`. Shipping must not be inflated.',
        learn: L.fan,
        sql: { ordered: true, starter: `-- Question 7: goods and shipping per customer (no fan-out!)\nSELECT o.customer_id,\n       SUM(i.qty * i.unit_price) AS goods,\n       SUM(o.shipping) AS shipping\nFROM orders o\nJOIN order_items i ON i.order_id = o.id\nGROUP BY o.customer_id\nORDER BY o.customer_id;`,
          solution: `SELECT o.customer_id,
       SUM(t.goods) AS goods,
       SUM(o.shipping) AS shipping
FROM orders o
JOIN (SELECT order_id, SUM(qty * unit_price) AS goods
      FROM order_items
      GROUP BY order_id) t ON t.order_id = o.id
GROUP BY o.customer_id
ORDER BY o.customer_id;` },
        hint: 'The starter sums shipping after joining to items. Collapse `order_items` to one row per order in a derived table first, then join that to `orders`.',
        answer: "15 rows. Customer 5: **3520** goods and **17** shipping. In the starter the goods are right (an item-level column) but shipping is inflated: **mixing grains in one query** is the bug. Orders 12 and 38 (no items) drop out because the inner join to the derived table finds no partner.",
        sol: { o: { res: { t: 'Goods and shipping per customer, no double counting: customer 5 = 3520 goods, 17 shipping. Q7 answered.' } }, m: ['7/15', '3', 'aggregate first', 'joins'] } } },
    { ph: '4 · Joins', n: 'Semi and anti joins', tag: 'CONCEPT', h: '“Has at least one” and “has none”',
      p: ["Sometimes you do not want the other table’s columns, only a **yes/no**: “customers who bought a laptop” (a **semi join**) or “customers who never referred anyone” (an **anti join**). A normal join would repeat the customer once per match; `EXISTS` simply asks *is there at least one matching row?* and stops at the first. `NOT EXISTS` asks the opposite.", "`IN (subquery)` works as a semi join, but **`NOT IN` has a trap**: if the subquery returns even one NULL, `x NOT IN (…, NULL)` is never true (it is *unknown*), so the whole query returns **no rows**. `referred_by` contains NULLs, so `WHERE id NOT IN (SELECT referred_by FROM customers)` silently returns nothing. `NOT EXISTS` has no such problem, so make it your default for “has none”."],
      code: [{ title: 'SQL · EXISTS (SEMI JOIN)', src: `SELECT c.id, c.name
FROM customers c
WHERE EXISTS (SELECT 1
              FROM orders o
              JOIN order_items i ON i.order_id = o.id
              JOIN products p ON p.id = i.product_id
              WHERE o.customer_id = c.id AND p.category_id = 7)   -- 7 = Laptops
ORDER BY c.id;
-- 6 customers have ordered a laptop` },
        { title: 'SQL · THE NOT IN TRAP', src: `-- Returns 0 rows: the subquery contains NULLs (customers nobody referred)
SELECT name FROM customers
WHERE id NOT IN (SELECT referred_by FROM customers);

-- Correct: NOT EXISTS ignores NULLs
SELECT name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM customers x WHERE x.referred_by = c.id);` },
        { title: 'SQL · PRODUCTS NEVER SOLD', src: `SELECT p.id, p.name
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.product_id = p.id);
-- Retired Webcam` }],
      c: ['warn', 'NOT IN (subquery with a NULL) returns no rows at all. Use NOT EXISTS, or filter the NULLs out of the subquery.'],
      learn: L.semi,
      show: ['note', 'res', 'customers', 'orders'], f: [['customers', 'orders', 'acc2', 'EXISTS?']],
      o: { note: { t: 'EXISTS / NOT EXISTS ask “is there a matching row?” and never repeat the outer row.' } }, m: ['7/15', '3', 'semi · anti joins', 'joins'] },
    { ph: '4 · Joins', n: 'NOT IN and NULL', h: 'Your turn: predict the NOT IN',
      p: ["`customers.referred_by` is NULL for the 7 customers nobody referred. Consider:"],
      code: { title: 'SQL · THE QUERY TO PREDICT', src: `SELECT name FROM customers
WHERE id NOT IN (SELECT referred_by FROM customers);` },
      task: { k: 'num', q: 'How many rows does this query return?', unit: 'rows', calc: '0', tol: 0, learn: L.semi,
        hint: 'What is `5 NOT IN (1, 2, NULL)`? Expand it: `5 <> 1 AND 5 <> 2 AND 5 <> NULL`.',
        answer: "**0 rows.** `5 <> NULL` is *unknown*, and `true AND true AND unknown` is unknown, which `WHERE` treats as not true. One NULL in the list poisons every comparison. Fix it with `NOT EXISTS`, or add `WHERE referred_by IS NOT NULL` to the subquery.",
        sol: { o: { res: { t: 'NOT IN against a column that contains NULL returns zero rows. Use NOT EXISTS.' } } } } },
    { ph: '4 · Joins', n: 'Question 8', h: 'Your turn: customers who never referred anyone',
      p: ["**Question 8 (marketing):** “Which customers have never referred anyone?” (they are the audience for the new *refer a friend* campaign)."],
      task: { k: 'sql', q: 'Return `id` and `name` of every customer who is not the `referred_by` of any customer, ordered by `id`. Use `NOT EXISTS`.',
        learn: L.semi,
        sql: { ordered: true, starter: `-- Question 8: customers who never referred anyone\nSELECT id, name\nFROM customers\nWHERE id NOT IN (SELECT referred_by FROM customers)\nORDER BY id;`,
          solution: `SELECT c.id, c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM customers x WHERE x.referred_by = c.id)
ORDER BY c.id;` },
        hint: 'The starter returns nothing because of the NULLs. Rewrite it with `NOT EXISTS (SELECT 1 FROM customers x WHERE x.referred_by = c.id)`.',
        answer: "**10 customers**: 3, 5, 9, 11, 12, 14, 15, 16, 17, 18. The starter’s NOT IN returned 0 rows because of the NULLs in `referred_by`. `NOT EXISTS` checks row by row for a real match and never compares anything to NULL.",
        sol: { o: { res: { t: '10 customers have never referred anyone (ids 3, 5, 9, 11, 12, 14, 15, 16, 17, 18). Q8 answered with an anti join.' } }, m: ['8/15', '3', 'NOT EXISTS', 'joins'] } } },

    // ───────────── 5 · Subqueries, sets and CTEs
    { ph: '5 · Subqueries, sets and CTEs', n: 'Subqueries', tag: 'CONCEPT', h: 'A query inside a query',
      p: ["Some questions need an answer to another question first: “products priced **above the average price**” needs the average. A **scalar subquery** returns one value and can sit anywhere a value can: `WHERE price > (SELECT AVG(price) FROM products)`. A **table subquery** returns rows and acts like a temporary table in `FROM` (a derived table), as in the fan-out fix you already wrote.", "A subquery in `WHERE ... = (SELECT ...)` must return **at most one row and one column**; if it returns two rows MySQL raises *“Subquery returns more than 1 row”* (SQLite quietly takes the first, so test your own queries). For “is it one of these?” use `IN (SELECT ...)`."],
      code: { title: 'SQL · ABOVE THE AVERAGE PRICE', src: `SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)   -- the average is 371.79
ORDER BY price DESC;
-- Titan 15 Laptop 1800 · Aero 13 Laptop 1200 · Standing Desk 520 · Oak Desk 400` },
      c: ['key', 'A scalar subquery is one value; a derived table is a temporary table in FROM; IN (subquery) tests membership.'],
      learn: L.sub,
      show: ['note', 'res', 'products', 'cte'], f: [['products', 'cte', 'acc2', 'AVG(price)'], ['cte', 'products', 'good', 'price > 371.79']],
      o: { note: { t: 'The inner query runs once (the average), then the outer query uses that one value as a filter.' } }, m: ['8/15', '2', 'subqueries', 'subqueries'] },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Which subquery?', h: 'Your turn: pick the right shape',
      p: ["Three questions, three subquery shapes. The one that asks for products whose price equals “the maximum price” is a classic."],
      task: { k: 'mcq', q: 'What does `SELECT name FROM products WHERE price = (SELECT price FROM products WHERE category_id = 7)` do on MySQL?',
        opts: ['It raises an error: the subquery returns 2 rows (both laptops) but `=` needs a single value', 'It returns the products priced like the cheaper laptop', 'It returns both laptops', 'It returns every product'],
        ans: 0, learn: L.sub,
        why: ['', 'MySQL does not pick a row for you.', 'That would need `IN (...)`.', 'The comparison still filters rows.'],
        hint: 'How many rows does the inner query return? What does `=` require on its right side?',
        answer: "Two laptops → two prices → `price = (…)` is invalid: MySQL stops with *Subquery returns more than 1 row*. Fixes: `IN (SELECT …)` for “any of them”, or an aggregate like `(SELECT MAX(price) …)` to make it scalar." } },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Correlated subqueries', tag: 'CONCEPT', h: 'A subquery that depends on the outer row',
      p: ["In a **correlated subquery** the inner query mentions a column of the outer query, so it is conceptually re-run **for every outer row**. “Each customer’s most recent order”: for order `o`, ask *what is the latest order date of **this** customer* (`WHERE o2.customer_id = o.customer_id`), and keep `o` only if its date equals that.", "It reads like a loop, and the engine may well execute it as one. It is flexible and clear, but for big tables you will often rewrite it as a join to an aggregate or a window function (phase 6), which touches the data once. Correlated subqueries are also what `EXISTS` is built on."],
      code: { title: 'SQL · LATEST ORDER PER CUSTOMER', src: `SELECT o.id, o.customer_id, o.order_date
FROM orders o
WHERE o.order_date = (SELECT MAX(o2.order_date)
                      FROM orders o2
                      WHERE o2.customer_id = o.customer_id)
ORDER BY o.customer_id;
-- one row for each of the 15 customers who ever ordered` },
      c: ['key', 'Correlated = the inner query uses the outer row. Think “for each outer row, run the inner one”.'],
      learn: L.cor,
      show: ['note', 'res', 'orders', 'cte'], f: [['orders', 'cte', 'acc2', 'this customer'], ['cte', 'orders', 'good', 'MAX(order_date)']],
      o: { note: { t: 'For each order row the inner query asks: what is the latest date among THIS customer’s orders?' } }, m: ['8/15', '2', 'correlated', 'subqueries'] },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Question 9', h: 'Your turn: each customer’s latest order',
      p: ["**Question 9 (support):** “For every customer who has ever ordered, show their most recent order.” Order dates of one customer never repeat in this data, so “most recent” is unambiguous."],
      task: { k: 'sql', q: 'Return `id`, `customer_id` and `order_date` of each customer’s most recent order (any status), ordered by `customer_id`. Use a correlated subquery.',
        learn: L.cor,
        sql: { ordered: true, starter: `-- Question 9: latest order per customer\nSELECT o.id, o.customer_id, o.order_date\nFROM orders o\nWHERE o.order_date = (SELECT MAX(order_date) FROM orders)\nORDER BY o.customer_id;`,
          solution: `SELECT o.id, o.customer_id, o.order_date
FROM orders o
WHERE o.order_date = (SELECT MAX(o2.order_date)
                      FROM orders o2
                      WHERE o2.customer_id = o.customer_id)
ORDER BY o.customer_id;` },
        hint: 'The starter compares to the **global** maximum date. Make the subquery depend on the outer row: `FROM orders o2 WHERE o2.customer_id = o.customer_id`.',
        answer: "15 rows, one per customer who ordered (customer 5’s latest is order 37 on 2024-12-02, customer 14’s is the cancelled order 38). The starter returns only the single newest order overall, because its subquery ignores *which* customer it is looking at.",
        sol: { o: { res: { t: 'One latest order per customer who ever ordered (15 customers). Q9 answered with a correlated subquery.' } }, m: ['9/15', '3', 'correlated', 'subqueries'] } } },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Set operations', tag: 'CONCEPT', h: 'UNION, INTERSECT, EXCEPT',
      p: ["Joins combine tables *sideways* (more columns). **Set operations** combine query results *vertically* (more rows) using set logic: `UNION` (rows in either), `INTERSECT` (rows in both), `EXCEPT` (rows in the first but not the second). Both queries must return the same number of columns with compatible types.", "`UNION` removes duplicates (it sorts or hashes to do so); `UNION ALL` just appends and is faster, so prefer it when duplicates are impossible or wanted. `INTERSECT` and `EXCEPT` arrived in MySQL **8.0.31**; before that people used `IN` / `NOT EXISTS`. They also treat NULLs as equal, unlike `=`."],
      code: [{ title: 'SQL · LOYAL CUSTOMERS (INTERSECT)', src: `SELECT customer_id FROM orders WHERE YEAR(order_date) = 2023
INTERSECT
SELECT customer_id FROM orders WHERE YEAR(order_date) = 2024
ORDER BY customer_id;
-- ordered in both years: 13 customers` },
        { title: 'SQL · LOST CUSTOMERS (EXCEPT)', src: `SELECT customer_id FROM orders WHERE YEAR(order_date) = 2023
EXCEPT
SELECT customer_id FROM orders WHERE YEAR(order_date) = 2024
ORDER BY customer_id;
-- ordered in 2023 but not in 2024: customers 9 and 11` }],
      c: ['tip', 'UNION ALL is cheaper than UNION. INTERSECT and EXCEPT need MySQL 8.0.31 or newer.'],
      learn: L.set,
      show: ['note', 'res', 'orders', 'cte'], f: [['orders', 'cte', 'acc2', '2023'], ['orders', 'cte', 'acc2', '2024']],
      o: { note: { t: 'UNION = in either, INTERSECT = in both, EXCEPT = in the first only. Stack results, do not widen them.' } }, m: ['9/15', '2', 'set operations', 'sets'] },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Set operators', h: 'Your turn: which operators drop duplicates?',
      p: ["You stack two result sets that share some identical rows. Which statements are true? (Select all that apply.)"],
      task: { k: 'multi', q: 'Select every true statement.',
        opts: ['`UNION` removes duplicate rows from the combined result', '`UNION ALL` keeps duplicate rows and is usually faster than `UNION`', '`EXCEPT` returns rows of the first query that do not appear in the second', '`INTERSECT` returns every row of the first query, plus the matches of the second', 'The two queries may return a different number of columns'],
        ans: [0, 1, 2], learn: L.set,
        hint: 'Think in set terms: union = either, intersection = both, difference = first minus second.',
        answer: "True: **UNION dedupes**, **UNION ALL keeps duplicates** (and skips the dedupe work), **EXCEPT = first minus second**. `INTERSECT` returns only rows present in **both**. And both queries must return the same number of columns, or MySQL reports an error." } },
    { ph: '5 · Subqueries, sets and CTEs', n: 'CTEs', tag: 'CONCEPT', h: 'Name a step with WITH',
      p: ["A **common table expression** (CTE) gives a query a name: `WITH spend AS (SELECT ...) SELECT ... FROM spend`. It is a temporary, named result that lives for **one statement**. Compared with nesting subqueries it reads top to bottom like a recipe: step 1, step 2, step 3, and you can reuse one name several times.", "“Customers who spent more than the average customer” needs two layers: first total spend per customer, then the average of those totals, then a comparison. With CTEs each layer gets a name. Chain them with commas after a single `WITH`; a later CTE can read an earlier one."],
      code: { title: 'SQL · TWO CHAINED CTEs', src: `WITH spend AS (
  SELECT o.customer_id, SUM(i.qty * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY o.customer_id
), avg_spend AS (
  SELECT AVG(total) AS avg_total FROM spend
)
SELECT c.name, s.total
FROM spend s
JOIN customers c ON c.id = s.customer_id
CROSS JOIN avg_spend a
WHERE s.total > a.avg_total
ORDER BY s.total DESC;` },
      c: ['key', 'A CTE is a named temporary result for one statement: it makes layered logic readable.'],
      learn: L.cte,
      show: ['note', 'res', 'orders', 'items', 'cte'], f: [['orders', 'cte', 'acc2', 'spend per customer'], ['items', 'cte', 'acc2', 'qty × price']],
      o: { note: { t: 'Step 1: spend per customer. Step 2: the average of those totals. Step 3: compare. Each step has a name.' } }, m: ['9/15', '3', 'CTEs', 'CTEs'] },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Question 10', h: 'Your turn: above-average spenders',
      p: ["**Question 10 (VIP programme):** “Which customers spent more than the average spender?” Count **completed** orders only; the average is taken over the customers who have a completed order."],
      task: { k: 'sql', q: 'Return `name` and `total` (sum of `qty * unit_price` over completed orders) for customers whose total is **above the average total**, highest first.',
        learn: L.cte,
        sql: { ordered: true, starter: `-- Question 10: customers whose spend is above the average spend\nWITH spend AS (\n  SELECT o.customer_id, SUM(i.qty * i.unit_price) AS total\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.id\n  WHERE o.status = 'completed'\n  GROUP BY o.customer_id\n)\nSELECT customer_id, total FROM spend;`,
          solution: `WITH spend AS (
  SELECT o.customer_id, SUM(i.qty * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY o.customer_id
), avg_spend AS (
  SELECT AVG(total) AS avg_total FROM spend
)
SELECT c.name, s.total
FROM spend s
JOIN customers c ON c.id = s.customer_id
CROSS JOIN avg_spend a
WHERE s.total > a.avg_total
ORDER BY s.total DESC;` },
        hint: 'Add a second CTE `avg_spend` with `SELECT AVG(total) FROM spend`, then join `customers` for the name and keep `total > avg_total`. (Or use a scalar subquery `(SELECT AVG(total) FROM spend)`.)',
        answer: "The average spend is **1274**; five customers beat it: Asha Rao 4900, Eli Cohen 3520, Dina Park 3410, Ben Ortiz 1965 and Hana Ito 1455. The starter stops at step 1 (spend per customer). Naming that layer makes the next one a one-liner.",
        sol: { o: { res: { t: 'Average spend is 1274. Above it: Asha Rao, Eli Cohen, Dina Park, Ben Ortiz and Hana Ito. Q10 answered with chained CTEs.' } }, m: ['10/15', '4', 'CTEs', 'CTEs'] } } },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Recursive CTEs', tag: 'CONCEPT', h: 'Walk a tree of any depth',
      p: ["`categories` is a **tree**: Electronics → Computers → Laptops. A product sits under a leaf, but management wants revenue per **top-level** category. How many levels? You do not want to hard-code three self joins. A **recursive CTE** repeats a query until nothing new appears: an **anchor** part (the roots: `parent_id IS NULL`), `UNION ALL`, and a **recursive** part that joins the table to the CTE itself to find the children of what was found last round.", "Each round feeds the next: round 1 returns the 2 roots, round 2 their 4 children, round 3 their 7 grandchildren, round 4 finds nothing and stops. Carry values down the tree by selecting them in the recursive part: a `depth` that grows by 1, a `path` string, or the `root_id` of the top ancestor. MySQL stops runaway recursion at `cte_max_recursion_depth` (1000 by default), a safety net against cycles."],
      code: [{ title: 'SQL · THE TREE WITH PATHS', src: `WITH RECURSIVE tree AS (
  SELECT id, name, parent_id, 1 AS depth, name AS path
  FROM categories
  WHERE parent_id IS NULL                       -- anchor: the roots
  UNION ALL
  SELECT c.id, c.name, c.parent_id, t.depth + 1, CONCAT(t.path, ' > ', c.name)
  FROM categories c
  JOIN tree t ON c.parent_id = t.id             -- recursive: children of the last round
)
SELECT id, depth, path FROM tree ORDER BY path;
-- Electronics · Electronics > Audio · Electronics > Audio > Headphones · …` },
        { title: 'SQL · EVERY CATEGORY → ITS ROOT', src: `WITH RECURSIVE tree AS (
  SELECT id, id AS root_id FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, t.root_id
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)
SELECT id, root_id FROM tree ORDER BY id;` }],
      c: ['key', 'Recursive CTE = anchor + UNION ALL + a part that refers to the CTE itself. It stops when a round adds no rows.'],
      learn: L.rec,
      show: ['note', 'res', 'categories', 'tree', 'cte'], f: [['categories', 'cte', 'acc2', 'anchor: roots'], ['cte', 'tree', 'good', 'level by level']],
      o: { note: { t: 'Round 1: the roots. Round 2: their children. Round 3: grandchildren. Round 4: nothing new, so it stops.' }, tree: { c: ['Electronics', 'Home', '› Computers', '› Audio', '› Kitchen', '› Furniture', '››› Laptops', '››› Desks'] } }, m: ['10/15', '4', 'recursion', 'trees'] },
    { ph: '5 · Subqueries, sets and CTEs', n: 'Question 11', h: 'Your turn: revenue per top-level category',
      p: ["**Question 11 (merchandising):** “How much did **Electronics** and **Home** each earn?” Products sit on leaf categories (and sometimes a middle one, like the USB hub), so you must map every category to its root first, then join to products and items."],
      task: { k: 'sql', q: 'Return `top_category` and `revenue` (sum of `qty * unit_price` over all items) for each top-level category, highest revenue first.',
        learn: L.rec,
        sql: { ordered: true, starter: `-- Question 11: revenue per top-level category\nWITH RECURSIVE tree AS (\n  SELECT id, id AS root_id FROM categories WHERE parent_id IS NULL\n  -- add UNION ALL and the recursive part here\n)\nSELECT root_id, COUNT(*) FROM tree GROUP BY root_id;`,
          solution: `WITH RECURSIVE tree AS (
  SELECT id, id AS root_id FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, t.root_id
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)
SELECT r.name AS top_category, SUM(i.qty * i.unit_price) AS revenue
FROM tree t
JOIN categories r ON r.id = t.root_id
JOIN products p ON p.category_id = t.id
JOIN order_items i ON i.product_id = p.id
GROUP BY r.id, r.name
ORDER BY revenue DESC;` },
        hint: 'Complete the CTE with `UNION ALL SELECT c.id, t.root_id FROM categories c JOIN tree t ON c.parent_id = t.id`, then join `tree` → `products` (on `category_id = t.id`) → `order_items`, and join `categories r` on `r.id = t.root_id` for the name.',
        answer: "**Electronics 16985**, **Home 3745**. The recursive part carries `root_id` down unchanged, so every descendant knows its top ancestor, however deep the tree. Adding a 4th level tomorrow would need **no change** to this query.",
        sol: { o: { res: { t: 'Electronics earned 16985, Home 3745. Every category carries its root through the recursion. Q11 answered.' } }, m: ['11/15', '5', 'recursive CTE', 'trees'] } } },

    // ───────────── 6 · Window functions
    { ph: '6 · Window functions', n: 'Window functions', tag: 'CONCEPT', h: 'Aggregate without collapsing the rows',
      p: ["`GROUP BY` squeezes a group into one row, and you lose the detail. Management often wants **both**: each product *and* how it compares with its category’s average, or each customer *and* their rank. A **window function** computes over a set of related rows (its *window*) but **keeps every row**. The syntax is `function(...) OVER (PARTITION BY ... ORDER BY ...)`: `PARTITION BY` splits the rows into independent groups (like GROUP BY, but without collapsing), `ORDER BY` sets the order inside each one.", "The family you need first is **ranking**: `ROW_NUMBER()` numbers rows 1, 2, 3 with no ties; `RANK()` gives tied rows the same number and then **skips** (1, 2, 2, 4); `DENSE_RANK()` gives ties the same number and does **not skip** (1, 2, 2, 3). “Top 2 per group” is always: rank inside a partition, then filter `rn <= 2` in an outer query, because window functions cannot be used in `WHERE` directly."],
      code: [{ title: 'SQL · PRICE VS CATEGORY AVERAGE', src: `SELECT name, price,
       ROUND(price - AVG(price) OVER (PARTITION BY category_id), 2) AS vs_category
FROM products
ORDER BY category_id, price;
-- every row stays; the average is computed per category` },
        { title: 'SQL · RANK VS DENSE_RANK', src: `SELECT customer_id, orders,
       RANK() OVER (ORDER BY orders DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY orders DESC) AS drnk
FROM (SELECT customer_id, COUNT(*) AS orders
      FROM orders WHERE status = 'completed'
      GROUP BY customer_id) t
ORDER BY orders DESC, customer_id;
-- 6 → 1,1 · 5 → 2,2 · five customers with 3 → 3,3 · then 2 → 8,4` },
        { title: 'SQL · TOP-N PER GROUP', src: `WITH ranked AS (
  SELECT id, customer_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn
  FROM orders
)
SELECT customer_id, id, order_date
FROM ranked
WHERE rn <= 2
ORDER BY customer_id, order_date DESC;` }],
      c: ['key', 'OVER (PARTITION BY … ORDER BY …) = a window per group that keeps all rows. Top-N per group = rank, then filter in an outer query.'],
      learn: L.win,
      show: ['note', 'res', 'orders', 'win'], f: [['orders', 'win', 'acc2', 'all rows kept']],
      o: { note: { t: 'A window function adds a column computed over the rows around each row. No row disappears.' } }, m: ['11/15', '3', 'window functions', 'windows'] },
    { ph: '6 · Window functions', n: 'RANK with ties', h: 'Your turn: what does RANK say after a tie?',
      p: ["Customers by completed orders: 6, 5, then **five** customers with 3 orders each, then customers 3, 7, 10 and 15 with 2 orders each."],
      task: { k: 'num', q: 'What `RANK()` (ordered by orders descending) does a customer with 2 orders get?', unit: '', calc: '2 + 5 + 1', tol: 0, learn: L.rnk,
        hint: 'Two customers are ahead of the 3-order group, five are in it. `RANK` = 1 + the number of rows strictly ahead.',
        answer: "**8**: 7 customers (1 + 1 + 5) have more orders, so the next rank is 8. `RANK` leaves a **gap** after a tie. `DENSE_RANK` would give **4**, because it counts distinct values (6, 5, 3, then 2). Choose `DENSE_RANK` for “third highest price”, `RANK` for sports-style positions, `ROW_NUMBER` when you need exactly N rows.",
        sol: { o: { res: { t: 'Ranking ties: five customers share rank 3, so the next customer is rank 8 with RANK, but rank 4 with DENSE_RANK.' } } } } },
    { ph: '6 · Window functions', n: 'Question 12', h: 'Your turn: the last two orders of every customer',
      p: ["**Question 12 (CRM):** “For each customer I want their **two most recent orders**, so the support team can see what they bought lately.”"],
      task: { k: 'sql', q: 'Return `customer_id`, `id` and `order_date` of each customer’s two most recent orders (customers with one order show one row), ordered by `customer_id`, then newest first. Use `ROW_NUMBER()`.',
        learn: L.rnk,
        sql: { ordered: true, starter: `-- Question 12: two most recent orders per customer\nSELECT customer_id, id, order_date,\n       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn\nFROM orders;`,
          solution: `WITH ranked AS (
  SELECT id, customer_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn
  FROM orders
)
SELECT customer_id, id, order_date
FROM ranked
WHERE rn <= 2
ORDER BY customer_id, order_date DESC;` },
        hint: 'The starter numbers the rows but still returns all of them. Wrap it in a CTE (`WITH ranked AS (…)`) and filter `WHERE rn <= 2` outside, returning just the three columns.',
        answer: "28 rows (the two customers with a single order give one row each). A window function **cannot** appear in `WHERE`, because `WHERE` runs before windows are computed, so you compute `rn` in a CTE or derived table and filter in the next layer. Compare with Q9: that correlated subquery could only find the *single* newest.",
        sol: { o: { res: { t: 'Each customer’s two newest orders (28 rows). Top-N per group: ROW_NUMBER in a CTE, then filter. Q12 answered.' } }, m: ['12/15', '3', 'ROW_NUMBER', 'windows'] } } },
    { ph: '6 · Window functions', n: 'Running totals and frames', tag: 'CONCEPT', h: 'A moving window of rows',
      p: ["“Are we growing?” needs **monthly revenue** with a **running total** (year to date) and a **3-month moving average** to smooth the noise. Both are window aggregates, and the difference between them is the **frame**: which rows around the current one the function looks at.", "`SUM(x) OVER (ORDER BY month)` uses the default frame `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: everything from the start up to now, **including peer rows that tie** on the sort key. For a moving average say it explicitly: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` means the current row and the two before it. Note it counts **rows, not calendar months**: there is no 2024-05 revenue (the only May order was refunded), so the average on the June row looks back at March, April and June, never at May."],
      code: { title: 'SQL · RUNNING TOTAL AND MOVING AVERAGE', src: `WITH m AS (
  SELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month,
         SUM(i.qty * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'completed' AND YEAR(o.order_date) = 2024
  GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS running_total,
       ROUND(AVG(revenue) OVER (ORDER BY month
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3m
FROM m
ORDER BY month;` },
      c: ['tip', 'ROWS counts physical rows, RANGE groups equal sort values. State the frame yourself; do not rely on the default for anything but a simple running total.'],
      learn: L.frm,
      show: ['note', 'res', 'orders', 'items', 'cte', 'win'], f: [['orders', 'cte', 'acc2', 'revenue per month'], ['items', 'cte', 'acc2', 'qty × price'], ['cte', 'win', 'good', 'ORDER BY month']],
      o: { note: { t: 'First collapse to one row per month in a CTE, then let a window add a running total and a moving average.' } }, m: ['12/15', '4', 'frames', 'windows'] },
    { ph: '6 · Window functions', n: 'Default frame', h: 'Your turn: two rows tie',
      p: ["You compute `SUM(amount) OVER (ORDER BY day)` on a table where **two rows share the same day** and amounts 10 and 5, after a running total of 100."],
      task: { k: 'mcq', q: 'What running total do the two tied rows show with the default frame?',
        opts: ['115 on both rows, because the default RANGE frame includes all peers with the same `day`', '110 on the first and 115 on the second', '100 on both, because ties are ignored', 'An error: ties are not allowed in `ORDER BY`'],
        ans: 0, learn: L.frm,
        why: ['', 'That would be `ROWS UNBOUNDED PRECEDING`, which orders tied rows arbitrarily. The default is RANGE.', 'Tied rows are included, not ignored.', 'Ties in `ORDER BY` are perfectly fine.'],
        hint: 'The default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. What does CURRENT ROW mean for RANGE when other rows tie with it?',
        answer: "**115 on both.** In RANGE mode “current row” means *all rows with the same sort value*. For a strictly row-by-row running total, break the tie with a unique column and/or write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`." } },
    { ph: '6 · Window functions', n: 'Question 13', h: 'Your turn: monthly revenue, running total, moving average',
      p: ["**Question 13 (the board):** “Show 2024 revenue by month with a running total and a 3-month moving average.” Use **completed** orders; months without revenue simply have no row."],
      task: { k: 'sql', q: 'Return `month` (like `2024-03`), `revenue`, `running_total` and `avg_3m` (average of this and the two previous rows, rounded to 2 decimals) for 2024, ordered by month.',
        learn: L.frm,
        sql: { ordered: true, starter: `-- Question 13: 2024 revenue by month, with running total and 3-row moving average\nSELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month,\n       SUM(i.qty * i.unit_price) AS revenue\nFROM orders o\nJOIN order_items i ON i.order_id = o.id\nWHERE o.status = 'completed' AND YEAR(o.order_date) = 2024\nGROUP BY DATE_FORMAT(o.order_date, '%Y-%m')\nORDER BY month;`,
          solution: `WITH m AS (
  SELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month,
         SUM(i.qty * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'completed' AND YEAR(o.order_date) = 2024
  GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS running_total,
       ROUND(AVG(revenue) OVER (ORDER BY month
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3m
FROM m
ORDER BY month;` },
        hint: 'Put the grouped query in a CTE, then add `SUM(revenue) OVER (ORDER BY month)` and `AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` (wrapped in `ROUND(…, 2)`).',
        answer: "11 months: 2024-12 is the biggest (2670) because of the 8-item order 37; the running total ends at **7885**; there is no 2024-05 row. The CTE separates two jobs: *aggregate to one row per month* first, then *run a window over those monthly rows*.",
        sol: { o: { res: { t: '2024: 11 months with revenue, running total 7885 by December, December alone 2670. Q13 answered with frames.' } }, m: ['13/15', '4', 'window frames', 'windows'] } } },
    { ph: '6 · Window functions', n: 'LAG, LEAD and islands', tag: 'CONCEPT', h: 'Look at the previous row, find streaks',
      p: ["`LAG(col)` returns the value from the **previous** row in the window, `LEAD(col)` from the **next** one (NULL at the edges). They give you month-over-month change (`revenue - LAG(revenue) OVER (ORDER BY month)`) and, on dates, the **gap** since the last event: `DATEDIFF(session_date, LAG(session_date) OVER (PARTITION BY customer_id ORDER BY session_date))`.", "**Gaps and islands** turns that into streaks. The `sessions` table has one row per day a customer visited. An *island* is a run of consecutive days. Step 1: with `LAG`, mark a row `1` if it starts a new island (no previous day, or the gap is more than 1 day) and `0` otherwise. Step 2: a **running SUM** of those flags gives every row an island number. Step 3: `GROUP BY customer_id, island` and take `MIN`, `MAX`, `COUNT` of the dates."],
      code: [{ title: 'SQL · GAP SINCE LAST VISIT', src: `SELECT customer_id, session_date,
       DATEDIFF(session_date,
                LAG(session_date) OVER (PARTITION BY customer_id ORDER BY session_date)) AS gap_days
FROM sessions
ORDER BY customer_id, session_date;
-- customer 1: NULL, 1, 1, 2, 1, 4` },
        { title: 'SQL · ISLANDS (STREAKS)', src: `WITH flagged AS (
  SELECT customer_id, session_date,
         CASE WHEN DATEDIFF(session_date,
                LAG(session_date) OVER (PARTITION BY customer_id ORDER BY session_date)) = 1
              THEN 0 ELSE 1 END AS new_run
  FROM sessions
), numbered AS (
  SELECT customer_id, session_date,
         SUM(new_run) OVER (PARTITION BY customer_id ORDER BY session_date) AS run_id
  FROM flagged
)
SELECT customer_id, MIN(session_date) AS first_day, MAX(session_date) AS last_day, COUNT(*) AS days
FROM numbered
GROUP BY customer_id, run_id
ORDER BY customer_id, first_day;` }],
      c: ['key', 'LAG/LEAD read neighbouring rows. Islands = flag the starts with LAG, number them with a running SUM, then GROUP BY the number.'],
      learn: L.lag,
      show: ['note', 'res', 'sessions', 'win', 'cte'], f: [['sessions', 'win', 'acc2', 'LAG(date)'], ['win', 'cte', 'good', 'new_run flag'], ['cte', 'win', 'good', 'running SUM']],
      o: { note: { t: 'A gap bigger than one day starts a new island. Running SUM of the starts numbers the islands.' }, sessions: { sub: 'streaks and gaps' } }, m: ['13/15', '4', 'LAG · islands', 'windows'] },
    { ph: '6 · Window functions', n: 'Question 14', h: 'Your turn: visit streaks',
      p: ["**Question 14 (growth team):** “Find each customer’s **streaks** of consecutive visit days, so we can reward the longest one.” `sessions` has one row per customer per day."],
      task: { k: 'sql', q: 'Return `customer_id`, `first_day`, `last_day` and `days` (number of days) for every run of consecutive visit days, ordered by `customer_id` then `first_day`.',
        learn: L.lag,
        sql: { ordered: true, starter: `-- Question 14: streaks of consecutive visit days\nSELECT customer_id, session_date,\n       DATEDIFF(session_date,\n                LAG(session_date) OVER (PARTITION BY customer_id ORDER BY session_date)) AS gap_days\nFROM sessions\nORDER BY customer_id, session_date;`,
          solution: `WITH flagged AS (
  SELECT customer_id, session_date,
         CASE WHEN DATEDIFF(session_date,
                LAG(session_date) OVER (PARTITION BY customer_id ORDER BY session_date)) = 1
              THEN 0 ELSE 1 END AS new_run
  FROM sessions
), numbered AS (
  SELECT customer_id, session_date,
         SUM(new_run) OVER (PARTITION BY customer_id ORDER BY session_date) AS run_id
  FROM flagged
)
SELECT customer_id, MIN(session_date) AS first_day, MAX(session_date) AS last_day, COUNT(*) AS days
FROM numbered
GROUP BY customer_id, run_id
ORDER BY customer_id, first_day;` },
        hint: 'Three layers: (1) `new_run` = 0 when the gap to the previous day is 1, else 1 (the first row has a NULL gap, so it falls into the ELSE); (2) `SUM(new_run) OVER (PARTITION BY customer_id ORDER BY session_date)` numbers the islands; (3) group by customer and island.',
        answer: "9 islands. Customer 5 has the longest streak: **5 days** (2024-12-01 to 12-05). Customer 2 has 4 days (11-04 to 11-07). A `NULL` gap on the first row is not equal to 1, so the CASE sends it to `ELSE 1` and the first day of every customer starts island 1.",
        sol: { o: { res: { t: '9 streaks. Longest: customer 5 with 5 consecutive days (Dec 1 to 5), then customer 2 with 4. Q14 answered with gaps and islands.' } }, m: ['14/15', '4', 'gaps & islands', 'windows'] } } },
    { ph: '6 · Window functions', n: 'Cohorts', tag: 'CONCEPT', h: 'Retention: do people come back?',
      p: ["The last, hardest question: “Of the customers who signed up in a given month, how many **ordered in the signup month, one month later, two months later**?” That table is a **cohort retention** table. A **cohort** is a group defined by *when they started* (here the signup month); the columns are *months since signup*.", "Build it in pieces you already know. (1) `LEFT JOIN` customers to their **completed** orders with the filter in `ON`, so never-ordered customers stay in the cohort size. (2) Compute the **offset** in months: `(YEAR(o.order_date) - YEAR(c.signup_date)) * 12 + MONTH(o.order_date) - MONTH(c.signup_date)`. (3) Pivot with conditional aggregation: `COUNT(DISTINCT CASE WHEN offset = 1 THEN c.id END)`. `DISTINCT` matters: a customer with two orders in the same month still counts once, and joins fan out."],
      code: { title: 'SQL · COHORT RETENTION TABLE', src: `SELECT DATE_FORMAT(c.signup_date, '%Y-%m') AS cohort,
       COUNT(DISTINCT c.id) AS size,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 0 THEN c.id END) AS m0,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 1 THEN c.id END) AS m1,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 2 THEN c.id END) AS m2
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'
GROUP BY DATE_FORMAT(c.signup_date, '%Y-%m')
ORDER BY cohort;` },
      c: ['key', 'Cohort table = group by signup month × months-since-signup, counting DISTINCT customers. LEFT JOIN keeps the cohort size honest.'],
      learn: L.cap,
      show: ['note', 'res', 'customers', 'orders', 'grp'], f: [['customers', 'orders', 'good', 'LEFT JOIN … ON …'], ['orders', 'grp', 'acc2', 'month offset']],
      o: { note: { t: 'Cohort = signup month. Column = months since signup. Count distinct customers who ordered then.' } }, m: ['14/15', '3', 'cohort', 'cohorts'] },
    { ph: '6 · Window functions', n: 'Question 15', h: 'Your turn: the retention table',
      p: ["**Question 15:** build the retention table for the **first three months** (offsets 0, 1 and 2). One row per signup month, with the cohort size and how many distinct customers placed a **completed** order in each offset month."],
      task: { k: 'sql', q: 'Return `cohort` (signup month like `2023-01`), `size`, `m0`, `m1`, `m2` (distinct customers with a completed order 0, 1 and 2 months after the signup month), ordered by `cohort`.',
        learn: L.cap,
        sql: { ordered: true, starter: `-- Question 15: cohort retention for months 0, 1 and 2\nSELECT DATE_FORMAT(c.signup_date, '%Y-%m') AS cohort,\n       COUNT(DISTINCT c.id) AS size\nFROM customers c\nGROUP BY DATE_FORMAT(c.signup_date, '%Y-%m')\nORDER BY cohort;`,
          solution: `SELECT DATE_FORMAT(c.signup_date, '%Y-%m') AS cohort,
       COUNT(DISTINCT c.id) AS size,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 0 THEN c.id END) AS m0,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 1 THEN c.id END) AS m1,
       COUNT(DISTINCT CASE WHEN (YEAR(o.order_date) - YEAR(c.signup_date)) * 12
                                + MONTH(o.order_date) - MONTH(c.signup_date) = 2 THEN c.id END) AS m2
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'
GROUP BY DATE_FORMAT(c.signup_date, '%Y-%m')
ORDER BY cohort;` },
        hint: 'LEFT JOIN `orders o ON o.customer_id = c.id AND o.status = \'completed\'`, then three columns of `COUNT(DISTINCT CASE WHEN <month offset> = N THEN c.id END)`. The offset is `(YEAR(o.order_date) - YEAR(c.signup_date)) * 12 + MONTH(o.order_date) - MONTH(c.signup_date)`.',
        answer: "Six cohorts of three customers each (2023-01 … 2023-06). January: 2 customers ordered in month 0, **3** in month 1, 1 in month 2. The June cohort never ordered at all (all three customers are the ones with zero orders). Retention is `m1 / size`: January **100%**, February 67%. Small numbers, but the **shape** of the query is exactly what a real analytics team runs on millions of rows.",
        sol: { o: { res: { t: 'Cohort table done: January’s three customers all ordered in month 1; the June cohort never ordered. Q15 answered, all 15 queries written.' } }, m: ['15/15', '6', 'cohort retention', 'done'] } } },

    // ───────────── 7 · Wrap-up
    { ph: '7 · Wrap-up', n: 'Report back', h: 'Your turn: tell management what you found',
      p: ["Numbers nobody reads change nothing. You have fifteen results; management wants **five lines** they can act on. Look at what the queries showed: three customers never ordered, one product never sold, December carried the year because of one 8-item order, the repeat-customer group is small, and the June cohort never converted."],
      task: { k: 'text', q: 'Write a 4–6 line summary for management: three findings, each with the number that proves it, and one recommended action.',
        learn: [['f', 'capstone-analytics'], ['f', 'group-by-having']],
        hint: 'Pick the numbers that surprised you (3 never-ordered customers, 1 never-sold product, 7 repeat customers, December = 2670 of 2024’s 7885, the June cohort at 0) and tie each to an action: a win-back email, retire the webcam, a loyalty offer.',
        answer: "A good report states the **claim, the number and the so-what**: *“Seven customers have 3+ completed orders and the top two (Asha, Ben) account for 11 of 38 completed orders: start a loyalty tier. Three customers (Pia, Quin, Rui) signed up in June 2023 and never ordered: send a first-order discount. December 2024 revenue (2670) is a third of the year because order 37 alone had 8 items; do not extrapolate from it. The Retired Webcam never sold: delist it.”* Notice that every sentence came from a query you wrote." } },
    { ph: '7 · Wrap-up', n: 'Recap', tag: 'RECAP', h: 'What you built',
      table: [['Question', 'Technique', 'Gotcha it taught'], ['Q1 customers, cities', '`COUNT(*)` vs `COUNT(col)` vs `COUNT(DISTINCT col)`', 'aggregates skip NULLs'], ['Q2 repeat customers', '`WHERE` + `GROUP BY` + `HAVING`', 'rows before groups'], ['Q3 completed vs not', '`SUM(CASE WHEN …)` pivot', 'CASE stops at the first match'], ['Q4 revenue per product', 'INNER JOIN + aggregate', 'unmatched rows vanish'], ['Q5 orders per customer', 'LEFT JOIN + `COUNT(o.id)`', 'COUNT(*) overcounts; filter in ON'], ['Q6 who referred whom', 'self join', 'two aliases, two roles'], ['Q7 goods and shipping', 'aggregate before joining', 'fan-out repeats the one side'], ['Q8 never referred', '`NOT EXISTS`', 'NOT IN + NULL = no rows'], ['Q9 latest order', 'correlated subquery', 'inner query uses the outer row'], ['Q10 above-average spenders', 'chained CTEs', 'name each layer'], ['Q11 revenue by top category', 'recursive CTE', 'anchor + recursive part'], ['Q12 last two orders', '`ROW_NUMBER() OVER (PARTITION BY …)`', 'windows cannot be in WHERE'], ['Q13 monthly revenue', 'running SUM, `ROWS` frame', 'RANGE vs ROWS; rows ≠ months'], ['Q14 visit streaks', '`LAG` + running SUM (islands)', 'first row has a NULL gap'], ['Q15 retention', 'LEFT JOIN + conditional `COUNT(DISTINCT …)`', 'cohort size must include non-buyers']],
      p: ["Fifteen questions, one habit: **decide the grain of the result first**, then pick the technique that keeps that grain honest (group, join, aggregate-before-join, window). Everything else is syntax."],
      c: ['tip', 'Run `EXPLAIN` on your slowest query next (module m08) and check that dates are filtered with bare columns. Same SQL, faster.'],
      learn: [['f', 'capstone-analytics'], ['f', 'ranking-functions'], ['f', 'ctes']],
      show: ['note', 'res', 'customers', 'orders', 'items', 'products', 'categories', 'sessions', 'grp', 'cte', 'win'], f: [['customers', 'orders', 'good', ''], ['orders', 'items', 'good', ''], ['items', 'products', 'good', ''], ['products', 'categories', 'good', ''], ['sessions', 'win', 'good', '']],
      o: { note: { t: 'Fifteen questions answered: aggregates, every join kind, subqueries, sets, CTEs, recursion and windows.' }, res: { t: 'Done: you can turn a business question into the right SQL and say which pitfall each one hides.' } }, m: ['15/15', '6', 'all', 'done'] },
    { ph: '7 · Wrap-up', n: 'What interviewers ask', tag: 'INTERVIEW', h: 'Questions this project prepares you for',
      table: [['Interview question', 'What a strong answer says'], ['“Difference between WHERE and HAVING?”', 'WHERE filters rows before grouping, HAVING filters groups after aggregation; WHERE cannot use aggregates.'], ['“COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)?”', 'rows / non-NULL values / distinct non-NULL values; aggregates ignore NULLs.'], ['“Explain LEFT JOIN vs INNER JOIN. Where does a filter go?”', 'LEFT keeps unmatched left rows (NULL on the right); filters on the right table go in ON, otherwise it turns into an inner join.'], ['“Why did my SUM double after a join?”', 'Fan-out across a one-to-many join; aggregate at the lowest grain first, then join.'], ['“NOT IN vs NOT EXISTS?”', 'NOT IN returns nothing if the subquery has a NULL; NOT EXISTS is NULL-safe and usually as fast.'], ['“IN vs EXISTS vs JOIN for ‘has at least one’?”', 'EXISTS/IN as semi joins do not duplicate rows; a JOIN does (needs DISTINCT).'], ['“What is a CTE? When recursive?”', 'A named temporary result for one statement; recursive = anchor + UNION ALL + self-reference, for hierarchies and sequences, with a depth limit.'], ['“RANK vs DENSE_RANK vs ROW_NUMBER; top-N per group?”', 'ties handling: gaps / no gaps / unique; rank in a CTE with PARTITION BY, then filter rn <= N.'], ['“What does the default window frame do?”', 'With ORDER BY it is RANGE UNBOUNDED PRECEDING to CURRENT ROW and includes tied peers; use ROWS for a moving window.'], ['“Find consecutive days / gaps in a sequence.”', 'LAG to flag starts, running SUM to number islands, GROUP BY the island number.'], ['“Build a retention table.”', 'Cohort by first month, months-since offset, conditional COUNT(DISTINCT), LEFT JOIN so the cohort size stays right.'], ['“UNION vs UNION ALL; INTERSECT/EXCEPT?”', 'UNION dedupes (slower), UNION ALL appends; INTERSECT/EXCEPT are set intersection/difference (MySQL 8.0.31+).']],
      p: ["Practise saying the answers **out loud with a tiny example**: the warehouse here is small enough to draw on a whiteboard. Interviewers care less about syntax than about whether you ask “what is one row?” before you aggregate."],
      learn: [['f', 'capstone-analytics'], ['f', 'join-fanout'], ['f', 'semi-anti-joins']],
      o: { note: { t: 'Grain, joins that keep the grain, NULLs, windows and frames: the five things analytics interviews probe.' } } },
  ],
};
