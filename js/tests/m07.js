export default {
'er-modeling': [
  ['m', "In an ER diagram, an **entity** is…", ["A column", "A thing the business tracks, becoming a table (Customer, Order)", "A foreign key", "An index"], 1, "Attributes become columns."],
  ['m', "How is a **one-to-many** relationship implemented?", ["A junction table", "A foreign key on the ‘many’ side referencing the ‘one’ side", "A foreign key on both sides", "A shared primary key always"], 1, "orders.customer_id → customers.id."],
  ['m', "How is a **many-to-many** relationship implemented?", ["Two foreign keys in one of the tables", "A junction (associative) table with foreign keys to both sides", "A comma-separated list column", "A JSON array"], 1, "e.g. order_items between orders and products."],
  ['m', "A **one-to-one** relationship is usually implemented with…", ["A junction table", "A foreign key that is also UNIQUE (or a shared primary key)", "Two tables without keys", "A view"], 1, "e.g. users and user_profiles."],
  ['m', "Cardinality notation ‘crow’s foot’ marks…", ["The one side", "The many side", "Optional relationships only", "Primary keys"], 1, "The three-pronged end."],
  ['m', "Optionality (0 vs 1 at the end of a relationship) maps to…", ["Indexes", "Whether the foreign key column is NULL-able (optional) or NOT NULL (mandatory)", "Data types", "Collations"], 1, "An order must have a customer: NOT NULL."],
  ['m', "A junction table’s primary key is commonly…", ["A random UUID only", "The composite of both foreign keys (or a surrogate id plus a UNIQUE on the pair)", "No key", "The first foreign key"], 1, "Prevents the same pair twice."],
  ['m', "Where does an attribute of the relationship itself (e.g. quantity of a product in an order) belong?", ["In products", "In orders", "In the junction table (order_items)", "In a separate table"], 2, "It describes the pair."],
  ['m', "A **weak entity** is one that…", ["Has no attributes", "Cannot be identified without its owner (e.g. order line within an order)", "Is optional", "Has no relationships"], 1, "Its key includes the owner’s key."],
  ['m', "Which is a sign that you need another entity?", ["A column with numbers", "Repeated groups of columns (phone1, phone2, phone3) or a list in one column", "A long name", "A date column"], 1, "Model phones as a child table."],
  ['m', "A **recursive (unary)** relationship is…", ["A loop in code", "An entity related to itself, e.g. employee manages employee", "A many-to-many", "A trigger"], 1, "Self-referencing foreign key."],
  ['m', "Conceptual vs logical vs physical model?", ["Same thing", "Conceptual: entities and relationships; logical: tables, keys, normal forms; physical: types, indexes, engine specifics", "Physical comes first", "Logical has no keys"], 1, "Progressive refinement."],
  ['m', "Modelling an order’s address that must not change when the customer moves: you should…", ["Reference customers.address", "Copy the address onto the order (a snapshot)", "Use a view", "Use a trigger"], 1, "Historical facts are snapshots."],
  ['m', "Price on order_items (unit_price) duplicates products.price. Why is that correct?", ["It is a mistake", "It records the price at the time of sale; product prices change later", "Speed only", "MySQL requires it"], 1, "Not redundancy: a different fact."],
  ['m', "Supertype/subtype (e.g. Payment → CardPayment, BankTransfer) can be implemented as…", ["Only one table", "Single table with a type column, table per subtype, or a shared base table plus subtype tables", "Only views", "JSON only"], 1, "Each has trade-offs."],
  ['m', "Many-to-many between students and courses with an enrolment date. The date goes…", ["In students", "In courses", "In the enrolments junction table", "Nowhere"], 2, "Relationship attribute."],
  ['m', "Which relationship do customers and orders have?", ["Many-to-many", "One-to-many", "One-to-one", "None"], 1, "A customer has many orders."],
  ['m', "Which relationship do orders and products have?", ["One-to-many", "Many-to-many, through order_items", "One-to-one", "None"], 1, "An order has many products and a product appears in many orders."],
  ['m', "Polymorphic associations (comment.target_type + target_id) are problematic because…", ["They are slow only", "The database cannot enforce a foreign key on target_id", "They use too many columns", "MySQL forbids them"], 1, "Prefer separate FK columns or tables."],
  ['m', "Naming convention for a junction table between `orders` and `products`?", ["Any name", "A business name like order_items, or orders_products", "Must be products_orders", "Must start with jt_"], 1, "Business names read better."],
  ['o', `SELECT COUNT(*) FROM order_items;`, ["8", "14", "7", "56"], 1, "Each row is one (order, product) pair: the junction table of a many-to-many."],
  ['o', `SELECT COUNT(DISTINCT order_id), COUNT(DISTINCT product_id) FROM order_items;`, ["8, 7", "14, 14", "7, 8", "8, 8"], 0, "Every order and every product participates."],
  ['o', `SELECT product_id, COUNT(*) AS orders FROM order_items
GROUP BY product_id HAVING COUNT(*) > 1
ORDER BY product_id;`, ["1, 2 | 2, 2 | 3, 2 | 4, 2 | 5, 2 | 6, 3", "6, 3", "1, 2 | 6, 3", "1, 1 | 2, 1"], 0, "Products appear in many orders: the ‘many’ end on the product side."],
  ['o', `SELECT o.id, COUNT(*) AS products FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id HAVING COUNT(*) > 2;`, ["106, 3", "101, 2", "(no rows)", "106, 3 | 101, 2"], 0, "Orders contain many products: the ‘many’ end on the order side."],
  ['o', `SELECT COUNT(*) FROM order_items oi JOIN products p ON p.id = oi.product_id
WHERE oi.unit_price <> p.price;`, ["0", "2", "14", "1"], 1, "Two lines were sold at a price different from today’s list price: why order lines keep their own price."],
  ['o', `SELECT MAX(c) FROM (SELECT customer_id, COUNT(*) AS c FROM orders GROUP BY customer_id) t;`, ["1", "3", "8", "5"], 1, "A customer can have many orders (here up to 3)."],
  ['o', `SELECT COUNT(*) FROM (SELECT id FROM orders GROUP BY id HAVING COUNT(DISTINCT customer_id) > 1) t;`, ["0", "1", "8", "5"], 0, "Each order has exactly one customer: the ‘one’ end."],
  ['o', `CREATE TABLE users (id INT PRIMARY KEY, email VARCHAR(50) NOT NULL);
CREATE TABLE profiles (user_id INT PRIMARY KEY, bio VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id));
INSERT INTO users VALUES (1, 'a@x.io'), (2, 'b@x.io');
INSERT INTO profiles VALUES (1, 'Hi');
SELECT u.email, p.bio FROM users u LEFT JOIN profiles p ON p.user_id = u.id ORDER BY u.id;`, ["a@x.io, Hi | b@x.io, NULL", "a@x.io, Hi", "a@x.io, Hi | b@x.io, Hi", "b@x.io, NULL"], 0, "One-to-one with a shared primary key; the profile is optional."],
  ['o', `CREATE TABLE students (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE courses (id INT PRIMARY KEY, title VARCHAR(20));
CREATE TABLE enrolments (student_id INT, course_id INT, PRIMARY KEY (student_id, course_id));
INSERT INTO students VALUES (1, 'Ann'), (2, 'Ben');
INSERT INTO courses VALUES (10, 'SQL'), (20, 'Java');
INSERT INTO enrolments VALUES (1, 10), (1, 20), (2, 10);
SELECT c.title, COUNT(*) FROM courses c JOIN enrolments e ON e.course_id = c.id
GROUP BY c.title ORDER BY c.title;`, ["Java, 1 | SQL, 2", "Java, 2 | SQL, 1", "SQL, 3", "Java, 1 | SQL, 1"], 0, "Many-to-many through a junction table."],
  ['o', `SELECT COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id
WHERE m.manager_id IS NULL;`, ["2", "1", "8", "0"], 0, "A recursive relationship: Maya’s direct reports (Omar and Lena)."],
  ['o', `CREATE TABLE phones (customer_id INT, kind VARCHAR(10), number VARCHAR(20),
  PRIMARY KEY (customer_id, kind));
INSERT INTO phones VALUES (1, 'home', '111'), (1, 'mobile', '222'), (2, 'mobile', '333');
SELECT customer_id, COUNT(*) FROM phones GROUP BY customer_id ORDER BY customer_id;`, ["1, 2 | 2, 1", "1, 1 | 2, 1", "1, 3", "2, 1"], 0, "A child table instead of phone1/phone2 columns: any number of phones."],
  ['o', `SELECT COUNT(*) FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`, ["0", "1", "5", "6"], 1, "Optional participation: a customer may have zero orders."],
  ['t', "Walk through modelling ‘customers place orders containing products’ from ER diagram to tables.", "Entities: Customer, Order, Product. Customer–Order is one-to-many (a customer places many orders; an order has exactly one customer). Order–Product is many-to-many (an order has many products; a product is in many orders), with attributes quantity and unit price on the relationship.\nTables: customers(id PK, …); orders(id PK, customer_id FK NOT NULL → customers, ordered_at, status); products(id PK, sku UNIQUE, …); order_items(order_id FK, product_id FK, qty, unit_price, PK(order_id, product_id)). Indexes on FKs, CHECK constraints for qty > 0."],
  ['t', "Explain how each relationship cardinality is implemented in a relational schema.", "One-to-many: a foreign key on the many side (orders.customer_id). Optional vs mandatory participation becomes NULL vs NOT NULL on that column.\nMany-to-many: a junction table with two foreign keys and a composite primary key (or a surrogate id plus UNIQUE on the pair); relationship attributes live there. One-to-one: a foreign key with a UNIQUE constraint, or the child’s primary key also being the foreign key (shared PK). Self-relationships use a foreign key to the same table."],
  ['t', "Why should order lines store unit_price even though products have a price?", "products.price is the current list price and changes over time; order_items.unit_price is the price agreed at the moment of sale, a historical fact that must never change when the catalogue changes. It also captures discounts per line.\nIt is not redundant data (normalization is about the same fact stored twice); it is a different fact. The same applies to shipping addresses, tax rates and exchange rates on invoices."],
  ['t', "Compare three ways to implement a supertype/subtype hierarchy (e.g. payment types).", "Single table: one payments table with a type column and nullable subtype columns; simple queries, but many NULLs and constraints become conditional (CHECKs per type).\nTable per subtype (concrete): card_payments, bank_transfers, each with all columns; no NULLs, but queries across all payments need UNION and shared FKs are hard. Base + subtype tables: payments(id, amount, type) plus card_payments(payment_id PK/FK, card_last4) etc.; normalized and FK-friendly, at the cost of joins. ORMs call these single-table, table-per-class and joined inheritance."],
  ['t', "What are polymorphic associations and why are they a problem in relational databases?", "A polymorphic association lets one column point to rows in different tables, with a discriminator: comments(target_type, target_id) for posts or photos. The database cannot declare a foreign key on target_id because the referenced table varies, so orphans and wrong types are possible and joins require CASE or UNION.\nAlternatives: separate nullable FK columns with a CHECK that exactly one is set, separate junction tables (post_comments, photo_comments), or a common supertype table that all targets reference."],
  ['t', "What is the difference between conceptual, logical and physical data models?", "Conceptual: business entities, relationships and key attributes, independent of technology, used to agree with stakeholders. Logical: tables, columns, primary and foreign keys, cardinalities and normal forms, still largely DBMS-independent.\nPhysical: the implementation in a specific DBMS: data types (DECIMAL(10,2), utf8mb4), indexes, partitioning, storage engine, constraints syntax, denormalizations for performance."],
  ['t', "How do you decide whether something should be an attribute or its own entity?", "Make it an entity if it has its own attributes or identity (an address with street, city, validity dates), if it can occur multiple times per parent (several phones), if other entities refer to it, or if its values are a controlled list that changes (statuses, countries).\nKeep it an attribute when it is a single atomic fact about the parent with no further structure (a customer’s birth date)."],
  ['t', "Why are lists stored in one column (comma-separated ids) a modelling mistake?", "They violate first normal form: the database cannot index, join, constrain or validate individual elements. Queries need string functions (FIND_IN_SET, LIKE '%,5,%'), which are slow and error-prone; updates require rewriting the string; foreign keys cannot protect the ids; counting or aggregating elements is awkward.\nModel the list as a child or junction table with one row per element."],
  ['t', "What is a weak entity, and how are its keys designed?", "A weak entity has no independent identity; it is identified through its owner, like an order line within an order or a room within a building. Its primary key includes the owner’s key plus a partial key: order_items(order_id, line_no) or (order_id, product_id).\nIt usually has a mandatory foreign key to the owner with ON DELETE CASCADE, because it cannot exist without it."],
  ['t', "How would you model ‘employees can belong to several projects with a role on each’?", "employees and projects are entities; the relationship is many-to-many with attributes, so a junction table: project_members(employee_id FK, project_id FK, role, joined_at, PRIMARY KEY (employee_id, project_id)).\nIf the same employee can have several roles in one project, add role to the primary key or use a surrogate id. If roles are a controlled list, reference a roles table. Index (project_id) for ‘members of a project’ queries, since the PK covers lookups by employee."],
  ['c', "Model a many-to-many", "Create `tags(id INT PRIMARY KEY, name VARCHAR(20) UNIQUE)` and a junction `product_tags(product_id, tag_id)` with a composite primary key and foreign keys to `products` and `tags`. Tag product 1 and 2 as 'office', product 3 as 'office' and 'light'. Return each tag `name` with its product count `n`, ordered by name.", `CREATE TABLE tags (id INT PRIMARY KEY, name VARCHAR(20) UNIQUE);
SELECT name, 0 AS n FROM tags ORDER BY name;`, '', `CREATE TABLE tags (id INT PRIMARY KEY, name VARCHAR(20) UNIQUE);
CREATE TABLE product_tags (
  product_id INT NOT NULL, tag_id INT NOT NULL,
  PRIMARY KEY (product_id, tag_id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (tag_id) REFERENCES tags(id)
);
INSERT INTO tags VALUES (1, 'office'), (2, 'light');
INSERT INTO product_tags VALUES (1, 1), (2, 1), (3, 1), (3, 2);
SELECT t.name, COUNT(*) AS n FROM tags t JOIN product_tags pt ON pt.tag_id = t.id
GROUP BY t.id, t.name ORDER BY t.name;`, true],
  ['c', "Replace repeating columns", "The extra table `contacts(customer_id, phone1, phone2)` has repeating columns. Return one row per **non-NULL** phone as `customer_id, phone`, ordered by customer_id then phone.", `SELECT customer_id, phone1 AS phone FROM contacts ORDER BY customer_id;`, `CREATE TABLE contacts (customer_id INT PRIMARY KEY, phone1 VARCHAR(20), phone2 VARCHAR(20));
INSERT INTO contacts VALUES (1, '111', '222'), (2, '333', NULL), (3, NULL, '444');`, `SELECT customer_id, phone FROM (
  SELECT customer_id, phone1 AS phone FROM contacts
  UNION ALL
  SELECT customer_id, phone2 FROM contacts
) t WHERE phone IS NOT NULL
ORDER BY customer_id, phone;`, true],
  ['c', "Optional participation", "Return the names of products that are in **no** order placed by a customer from **London**.", `SELECT name FROM products;`, '', `SELECT p.name FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  JOIN customers c ON c.id = o.customer_id
  WHERE oi.product_id = p.id AND c.city = 'London'
);`],
],

'functional-dependencies': [
  ['m', "A functional dependency X → Y means…", ["X and Y are equal", "Any two rows that agree on X also agree on Y", "Y is a foreign key", "X is indexed"], 1, "X determines Y."],
  ['m', "In customers, which FD holds?", ["city → id", "id → name, email, city", "name → id always", "city → email"], 1, "The key determines every attribute."],
  ['m', "A **superkey** is…", ["A key with an index", "Any set of attributes that determines all attributes (uniquely identifies rows)", "The largest key", "A foreign key"], 1, "Not necessarily minimal."],
  ['m', "A **candidate key** is…", ["Any superkey", "A minimal superkey: remove any attribute and it no longer identifies rows", "A primary key only", "A unique index"], 1, "One candidate key becomes the primary key."],
  ['m', "A **prime attribute** is…", ["An integer attribute", "An attribute that is part of some candidate key", "The first column", "An indexed attribute"], 1, "Used in 2NF/3NF definitions."],
  ['m', "A **trivial** FD is…", ["Any FD", "X → Y where Y ⊆ X (e.g. {a, b} → a)", "A wrong FD", "A key FD"], 1, "Always true; carries no information."],
  ['m', "Armstrong’s axioms are…", ["Indexing rules", "Reflexivity, augmentation and transitivity: rules to derive all implied FDs", "Join algorithms", "Normal forms"], 1, "Sound and complete."],
  ['m', "If A → B and B → C, then…", ["C → A", "A → C (transitivity)", "B → A", "Nothing"], 1, "The basis of transitive dependencies."],
  ['m', "The **closure** X⁺ of an attribute set X is…", ["X’s index", "All attributes functionally determined by X", "X’s foreign keys", "X’s superkeys"], 1, "If X⁺ contains all attributes, X is a superkey."],
  ['m', "Can data prove that an FD holds?", ["Yes, always", "No: data can only disprove it (a counterexample); FDs come from business rules", "Only with indexes", "Only for keys"], 1, "Today’s data may satisfy an FD by accident."],
  ['m', "How do you test in SQL whether data violates X → Y?", ["SELECT DISTINCT", "GROUP BY X HAVING COUNT(DISTINCT Y) > 1", "ORDER BY X", "JOIN on Y"], 1, "Any group with two Y values is a counterexample."],
  ['m', "In order_items (order_id, product_id, qty, unit_price, product_name), which FD causes redundancy?", ["(order_id, product_id) → qty", "product_id → product_name", "order_id → order_id", "qty → unit_price"], 1, "product_name depends on part of the key."],
  ['m', "Union rule: if A → B and A → C then…", ["B → C", "A → BC", "C → A", "Nothing"], 1, "Derived from the axioms."],
  ['m', "Decomposition rule: if A → BC then…", ["A → B and A → C", "B → C", "BC → A", "Nothing"], 0, "Split the right side."],
  ['m', "Which attribute set is a candidate key of order_items?", ["order_id", "product_id", "(order_id, product_id)", "qty"], 2, "Neither part alone identifies a line."],
  ['m', "A **minimal cover** of a set of FDs…", ["Has every FD", "Is an equivalent set with single-attribute right sides, no redundant FDs and no extraneous left attributes", "Is the closure", "Is the set of keys"], 1, "Used by synthesis algorithms for 3NF."],
  ['m', "zip_code → city (in some countries). Storing city next to zip in customers causes…", ["Nothing", "Possible inconsistency: the same zip with different city spellings", "Faster queries", "A key violation"], 1, "A transitive dependency through zip."],
  ['m', "Why do FDs matter for normalization?", ["They define indexes", "Normal forms are defined by which FDs are allowed (on keys only, no partial, no transitive)", "They define types", "They do not"], 1, "FDs drive decomposition."],
  ['m', "Which is a multivalued dependency rather than an FD?", ["employee → salary", "employee →→ skill (an employee has a set of skills independent of languages)", "id → name", "zip → city"], 1, "Relevant for 4NF."],
  ['m', "If {email}⁺ = all attributes of users, then email is…", ["A foreign key", "A superkey (and a candidate key if minimal)", "Nullable", "Prime only"], 1, "Declare it UNIQUE."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT category FROM products GROUP BY category HAVING COUNT(DISTINCT price) > 1
) t;`, ["0", "2", "4", "1"], 1, "category → price does NOT hold: furniture and electronics have several prices."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT sku FROM products GROUP BY sku HAVING COUNT(DISTINCT name) > 1
) t;`, ["0", "1", "7", "2"], 0, "No counterexample to sku → name (it is a key)."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(DISTINCT status) > 1
) t;`, ["0", "1", "2", "5"], 2, "customer_id → status does not hold: Ada and Grace have orders in several statuses."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT city FROM customers GROUP BY city HAVING COUNT(DISTINCT id) > 1
) t;`, ["0", "1", "5", "6"], 1, "city is not a key: London has two customers."],
  ['o', `SELECT COUNT(*) = COUNT(DISTINCT email) FROM customers WHERE email IS NOT NULL;`, ["0", "1", "NULL", "5"], 1, "No duplicate emails: consistent with email being a candidate key (with UNIQUE allowing NULLs)."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT order_id, product_id FROM order_items GROUP BY order_id, product_id HAVING COUNT(*) > 1
) t;`, ["0", "1", "14", "8"], 0, "(order_id, product_id) identifies lines: it is the primary key."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT order_id FROM order_items GROUP BY order_id HAVING COUNT(*) > 1
) t;`, ["0", "5", "8", "4"], 1, "order_id alone is not a key: five orders have several lines."],
  ['o', `CREATE TABLE addr (customer_id INT PRIMARY KEY, zip VARCHAR(10), city VARCHAR(20));
INSERT INTO addr VALUES (1, 'E1', 'London'), (2, 'E1', 'Londn'), (3, 'M1', 'Manchester');
SELECT zip FROM addr GROUP BY zip HAVING COUNT(DISTINCT city) > 1;`, ["E1", "M1", "(no rows)", "E1 | M1"], 0, "The transitive dependency zip → city is violated by a typo: redundancy invites inconsistency."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT product_id FROM order_items GROUP BY product_id HAVING COUNT(DISTINCT unit_price) > 1
) t;`, ["0", "2", "7", "1"], 1, "product_id → unit_price does not hold (desk and monitor sold at two prices), which is why unit_price belongs to the line."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT manager_id FROM employees WHERE manager_id IS NOT NULL
  GROUP BY manager_id HAVING COUNT(DISTINCT dept) > 1
) t;`, ["0", "1", "2", "4"], 1, "Maya manages people in two departments, so manager_id → dept does not hold."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT dept, salary FROM employees GROUP BY dept, salary HAVING COUNT(*) > 1
) t;`, ["0", "1", "2", "3"], 2, "(dept, salary) is not a key: Sales 98000 and Engineering 120000 repeat."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT o.id FROM orders o JOIN customers c ON c.id = o.customer_id
  GROUP BY o.id HAVING COUNT(DISTINCT c.city) > 1
) t;`, ["0", "1", "8", "2"], 0, "order id → customer_id → city: transitively each order has one city."],
  ['t', "Define functional dependency, superkey and candidate key, with examples from the shop schema.", "X → Y means that whenever two rows agree on X they agree on Y: in customers, id → name, email, city; sku → name in products.\nA superkey is a set of attributes whose closure is the whole relation, so it identifies rows: {id}, {id, name}, {email} (if unique). A candidate key is a minimal superkey: {id} and {email}, but not {id, name}. One candidate key is chosen as the primary key; others get UNIQUE constraints."],
  ['t', "Explain Armstrong’s axioms and derive A → C from A → B and B → C.", "Reflexivity: if Y ⊆ X then X → Y. Augmentation: if X → Y then XZ → YZ. Transitivity: if X → Y and Y → Z then X → Z. They are sound (derive only valid FDs) and complete (derive all implied FDs). Derived rules: union, decomposition, pseudotransitivity.\nA → B and B → C give A → C directly by transitivity, the pattern behind transitive dependencies in 3NF."],
  ['t', "How do you compute the closure of an attribute set, and what do you use it for?", "Start with X⁺ = X. Repeatedly, for each FD L → R with L ⊆ X⁺, add R to X⁺, until nothing changes.\nUses: test whether X is a superkey (X⁺ contains all attributes), find candidate keys (minimal X with full closure), test whether an FD X → Y is implied (Y ⊆ X⁺), and check normal forms (e.g. whether a determinant is a superkey for BCNF)."],
  ['t', "Why can data never prove that a functional dependency holds?", "An FD is a constraint on all valid states of the relation, determined by business rules (each sku has one name). The current data may satisfy a dependency by coincidence (all London customers have ids below 4), and future inserts can break it.\nData can only disprove an FD: a group with two different Y values for the same X is a counterexample. So derive FDs from requirements and use SQL checks (GROUP BY X HAVING COUNT(DISTINCT Y) > 1) to find violations in legacy data."],
  ['t', "How do functional dependencies explain update, insert and delete anomalies?", "If a non-key FD such as product_id → product_name is stored in order_items, the name is repeated on every line: changing it requires updating many rows (update anomaly), you cannot record a product’s name before it is ordered (insert anomaly), and deleting the last order line loses the name (delete anomaly).\nNormalization moves each FD into a table where its determinant is a key, so each fact is stored once."],
  ['t', "What is a prime attribute and why does the definition of 3NF mention it?", "A prime attribute belongs to at least one candidate key. 3NF allows X → A when X is a superkey or A is prime. The prime exception avoids decompositions that would lose dependencies, for example when two overlapping candidate keys exist.\nBCNF removes the exception (every determinant must be a superkey), which is stricter but may not be dependency-preserving."],
  ['t', "How would you find candidate keys of R(A, B, C, D) with FDs A → B, B → C, CD → A?", "Attributes never on a right side must be in every key: D. D⁺ = D, not a key. Try pairs with D: AD⁺ = A, D, B (A → B), C (B → C) = all → key. BD⁺ = B, D, C, then CD → A → all → key. CD⁺ = C, D, A, B → all → key.\nCandidate keys: AD, BD, CD. All attributes are prime, so R is in 3NF; but B → C has determinant B, which is not a superkey, so R is not in BCNF."],
  ['t', "What is the difference between a functional dependency and a multivalued dependency?", "An FD X → Y says X determines a single value of Y. A multivalued dependency X →→ Y says X determines a set of Y values independently of other attributes: an employee has a set of skills and a set of languages, and in a table (employee, skill, language) every skill must appear with every language.\nMVDs cause the redundancy addressed by 4NF; every FD is also an MVD, but not vice versa."],
  ['t', "How would you check an existing table for hidden dependencies before normalizing it?", "List candidate dependencies from domain knowledge (product_id → product_name, zip → city). For each X → Y run SELECT X FROM t GROUP BY X HAVING COUNT(DISTINCT Y) > 1 to find violations; inspect them: data errors (typos) or the rule is wrong.\nAlso compare COUNT(DISTINCT X) with COUNT(DISTINCT X, Y). Clean violations, then decompose: create a table keyed by X containing Y, and replace Y in the original with a foreign key."],
  ['t', "Why do keys and FDs matter for query writing, not just design (e.g. GROUP BY)?", "MySQL’s ONLY_FULL_GROUP_BY uses functional dependence: GROUP BY c.id allows selecting c.name because id → name (id is the primary key). Knowing keys tells you a join is many-to-one (no fan-out) and that DISTINCT is unnecessary.\nThe optimizer also uses unique keys for eq_ref joins and to remove redundant work. Declaring keys therefore improves both correctness checks and performance."],
  ['c', "Find FD violations", "The extra table `staff_raw(emp_id, dept_code, dept_name)` should satisfy `dept_code → dept_name`. Return each `dept_code` that **violates** it, with the number of different names as `names`.", `SELECT dept_code, dept_name FROM staff_raw;`, `CREATE TABLE staff_raw (emp_id INT PRIMARY KEY, dept_code VARCHAR(5), dept_name VARCHAR(30));
INSERT INTO staff_raw VALUES (1, 'ENG', 'Engineering'), (2, 'ENG', 'Engineering'), (3, 'ENG', 'Enginering'),
 (4, 'SAL', 'Sales'), (5, 'SAL', 'Sales'), (6, 'HR', 'People'), (7, 'HR', 'Human Resources');`, `SELECT dept_code, COUNT(DISTINCT dept_name) AS names
FROM staff_raw
GROUP BY dept_code
HAVING COUNT(DISTINCT dept_name) > 1;`],
  ['c', "Is it a key?", "Return one row with `rows_total` = number of order_items rows and `distinct_pairs` = number of distinct `(order_id, product_id)` pairs.", `SELECT COUNT(*) AS rows_total FROM order_items;`, '', `SELECT COUNT(*) AS rows_total,
       (SELECT COUNT(*) FROM (SELECT DISTINCT order_id, product_id FROM order_items) t) AS distinct_pairs
FROM order_items;`],
  ['c', "Does category determine price?", "Return each `category` with `prices` = number of distinct prices in it, only for categories where `category → price` is **violated**.", `SELECT category, price FROM products;`, '', `SELECT category, COUNT(DISTINCT price) AS prices
FROM products
GROUP BY category
HAVING COUNT(DISTINCT price) > 1;`],
],

'first-normal-form': [
  ['m', "First Normal Form (1NF) requires…", ["No NULLs", "Atomic values in each column and no repeating groups; each row identified by a key", "No foreign keys", "Only integers"], 1, "One value per cell."],
  ['m', "Which column violates 1NF?", ["email VARCHAR", "tags = 'red,blue,green'", "price DECIMAL", "created_at DATETIME"], 1, "A list in one column."],
  ['m', "Columns phone1, phone2, phone3 are…", ["Fine", "A repeating group: a 1NF smell", "A key", "Required by MySQL"], 1, "Use a child table."],
  ['m', "Why is `WHERE FIND_IN_SET('5', product_ids)` a sign of bad design?", ["FIND_IN_SET is slow only", "The column stores a list: no index, no FK, no validation", "It is not MySQL", "It is fine"], 1, "Normalize into a junction table."],
  ['m', "What does ‘atomic’ mean in practice?", ["Indivisible in physics", "Not decomposed further for the queries and constraints the application needs", "One character", "Encrypted"], 1, "A full name may be atomic for one system and not for another."],
  ['m', "Is a JSON column automatically a 1NF violation?", ["Yes, always", "Not necessarily: it is fine for opaque documents, but if you query, join or constrain its elements, model them as rows", "Never", "Only in MySQL"], 1, "Judgement based on usage."],
  ['m', "Converting `orders(id, items='1x2;3x1')` to 1NF produces…", ["One table with more columns", "order_items(order_id, product_id, qty) with one row per item", "A view", "A JSON column"], 1, "One row per element."],
  ['m', "Does 1NF forbid duplicate rows?", ["No", "Yes: relations are sets; a key must identify each row", "Only in MySQL", "Only with NULLs"], 1, "Declare a primary key."],
  ['m', "Which MySQL type is a built-in 1NF trap?", ["INT", "SET('a','b','c')", "DATE", "DECIMAL"], 1, "SET stores several values in one column."],
  ['m', "Main benefit of 1NF?", ["Less storage always", "Every value is individually addressable by SQL: filter, index, join, constrain", "Faster inserts always", "Fewer tables"], 1, "SQL works on rows and columns."],
  ['m', "Splitting `address` into street, city, zip is needed when…", ["Always", "The application queries or validates the parts (search by city, tax by zip)", "Never", "Only for indexes"], 1, "Atomicity is relative to use."],
  ['m', "A table with no primary key and duplicate rows…", ["Is in 1NF", "Is not a proper relation (not in 1NF)", "Is in 3NF", "Is a view"], 1, "Rows must be distinguishable."],
  ['m', "Splitting a comma list into rows in MySQL 8 can be done with…", ["SPLIT()", "JSON_TABLE over a JSON array, or a recursive CTE with SUBSTRING_INDEX", "EXPLODE()", "UNNEST() in MySQL"], 1, "MySQL has no UNNEST."],
  ['m', "After moving phones into a child table, ‘customers with at least 2 phones’ is…", ["Impossible", "GROUP BY customer_id HAVING COUNT(*) >= 2", "LIKE '%,%'", "FIND_IN_SET"], 1, "Plain SQL again."],
  ['m', "Repeating groups make which query painful?", ["SELECT *", "‘Find the customer with phone 555’ (must check every phoneN column)", "COUNT(*)", "ORDER BY id"], 1, "WHERE phone1 = ? OR phone2 = ? OR …"],
  ['m', "What happens when a customer needs a 4th phone with phone1..phone3 columns?", ["Nothing", "Schema change (ALTER TABLE) or data loss", "MySQL adds a column", "It is stored in phone3"], 1, "Child tables scale."],
  ['m', "Order of columns or rows matters in 1NF?", ["Yes", "No: relations have no inherent order", "Only rows", "Only columns"], 1, "Meaning must not depend on position."],
  ['m', "Which design is 1NF for product sizes?", ["sizes = 'S,M,L'", "product_sizes(product_id, size) with one row per size", "size1, size2, size3", "sizes JSON queried with LIKE"], 1, "Child table."],
  ['m', "Encoding several facts in one code ('LON-2025-001' = city + year + number) is…", ["Good practice", "A hidden non-atomic value if you query parts of it", "Required", "3NF"], 1, "Store parts separately; build the code for display."],
  ['m', "1NF is a prerequisite for…", ["Nothing", "2NF, 3NF and higher normal forms", "Indexes", "Transactions"], 1, "Each higher form assumes the lower."],
  ['o', `CREATE TABLE bad_orders (id INT PRIMARY KEY, product_ids VARCHAR(50));
INSERT INTO bad_orders VALUES (1, '1,3'), (2, '4,6'), (3, '3');
SELECT COUNT(*) FROM bad_orders WHERE product_ids LIKE '%3%';`, ["1", "2", "3", "0"], 1, "Orders 1 and 3. String matching works here by luck: '13' or '30' would also match."],
  ['o', `CREATE TABLE bad_orders (id INT PRIMARY KEY, product_ids VARCHAR(50));
INSERT INTO bad_orders VALUES (1, '1,13'), (2, '30'), (3, '3');
SELECT COUNT(*) FROM bad_orders WHERE product_ids LIKE '%3%';`, ["1", "2", "3", "0"], 2, "LIKE '%3%' also matches 13 and 30: lists in strings give wrong answers."],
  ['o', `CREATE TABLE good_items (order_id INT, product_id INT, PRIMARY KEY (order_id, product_id));
INSERT INTO good_items VALUES (1, 1), (1, 13), (2, 30), (3, 3);
SELECT COUNT(*) FROM good_items WHERE product_id = 3;`, ["1", "2", "3", "0"], 0, "One value per cell: exact matching, indexable."],
  ['o', `CREATE TABLE c (id INT PRIMARY KEY, phone1 VARCHAR(10), phone2 VARCHAR(10), phone3 VARCHAR(10));
INSERT INTO c VALUES (1, '111', '222', NULL), (2, '333', NULL, NULL);
SELECT id FROM c WHERE phone1 = '222' OR phone2 = '222' OR phone3 = '222';`, ["1", "2", "(no rows)", "1 | 2"], 0, "Repeating groups force checking every column."],
  ['o', `WITH RECURSIVE split AS (
  SELECT 1 AS order_id, CAST('1,3,5' AS CHAR(50)) AS rest, CAST(NULL AS CHAR(10)) AS item
  UNION ALL
  SELECT order_id,
         CASE WHEN INSTR(rest, ',') > 0 THEN SUBSTR(rest, INSTR(rest, ',') + 1) ELSE '' END,
         CASE WHEN INSTR(rest, ',') > 0 THEN SUBSTR(rest, 1, INSTR(rest, ',') - 1) ELSE rest END
  FROM split WHERE rest <> ''
)
SELECT GROUP_CONCAT(item ORDER BY item SEPARATOR '|') FROM split WHERE item IS NOT NULL;`, ["1|3|5", "1,3,5", "135", "1|3"], 0, "Splitting a list into rows with a recursive CTE: the first step of a 1NF migration."],
  ['o', `SELECT COUNT(*) FROM order_items WHERE product_id = 6;`, ["2", "3", "1", "0"], 1, "In 1NF each (order, product) is a row, so counting is trivial."],
  ['o', `CREATE TABLE sizes (product_id INT, size CHAR(2), PRIMARY KEY (product_id, size));
INSERT INTO sizes VALUES (1, 'S'), (1, 'M'), (2, 'M'), (2, 'L'), (3, 'L');
SELECT size, COUNT(*) FROM sizes GROUP BY size ORDER BY size;`, ["L, 2 | M, 2 | S, 1", "S, 1 | M, 2 | L, 2", "L, 1 | M, 2 | S, 2", "M, 4"], 0, "Aggregating per element is simple in 1NF."],
  ['o', `CREATE TABLE people (id INT PRIMARY KEY, full_name VARCHAR(50));
INSERT INTO people VALUES (1, 'Ada Lovelace'), (2, 'Grace Brewster Hopper');
SELECT SUBSTRING_INDEX(full_name, ' ', -1) FROM people ORDER BY id;`, ["Lovelace | Hopper", "Ada | Grace", "Lovelace | Brewster Hopper", "Ada Lovelace | Grace Brewster Hopper"], 0, "Parsing a non-atomic name works until it does not (middle names, particles)."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, tags VARCHAR(50));
INSERT INTO t VALUES (1, 'red,blue'), (2, 'blue'), (3, 'green,red');
SELECT COUNT(*) FROM t WHERE CONCAT(',', tags, ',') LIKE '%,red,%';`, ["2", "1", "3", "0"], 0, "Wrapping the list in delimiters makes matching exact (like FIND_IN_SET), but it is still unindexable."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, a INT);
INSERT INTO t VALUES (1, 5), (2, 5);
SELECT COUNT(*), COUNT(DISTINCT a) FROM t;`, ["2, 1", "1, 1", "2, 2", "1, 2"], 0, "The key keeps rows distinct even when other values repeat."],
  ['o', `CREATE TABLE codes (code VARCHAR(20) PRIMARY KEY);
INSERT INTO codes VALUES ('LON-2025-001'), ('NYC-2025-002'), ('LON-2024-003');
SELECT COUNT(*) FROM codes WHERE code LIKE 'LON-%';`, ["1", "2", "3", "0"], 1, "Encoded parts can be queried by prefix, but the year needs string surgery: store parts as columns."],
  ['o', `CREATE TABLE codes (code VARCHAR(20) PRIMARY KEY);
INSERT INTO codes VALUES ('LON-2025-001'), ('NYC-2025-002'), ('LON-2024-003');
SELECT COUNT(*) FROM codes WHERE SUBSTRING(code, 5, 4) = '2025';`, ["1", "2", "3", "0"], 1, "Querying an embedded part requires parsing every row (not sargable)."],
  ['t', "Define 1NF precisely and give three common violations.", "A table is in 1NF when every column holds a single atomic value from its domain, there are no repeating groups, and each row is uniquely identifiable (a key exists, so no duplicate rows).\nViolations: lists in a column (tags = 'a,b,c', MySQL SET type), repeating column groups (phone1, phone2, phone3; item1_qty, item2_qty), and composite values queried by parts (an address or code whose pieces are filtered with string functions). Tables without a key that allow duplicate rows also fail."],
  ['t', "Why is storing a comma-separated list of ids in one column harmful? List concrete problems.", "No index can find rows containing an id, so lookups scan with LIKE/FIND_IN_SET; LIKE '%3%' matches 13 and 30. No foreign key protects the ids, so deleted products linger. Adding/removing an element rewrites the string, racing with concurrent updates. Counting, joining and aggregating elements needs string parsing, and length limits truncate silently.\nA junction table with one row per element fixes all of these."],
  ['t', "How would you migrate a column `tags = 'red,blue'` to 1NF in MySQL 8 with minimal downtime?", "1. Create tags(id, name UNIQUE) and product_tags(product_id, tag_id, PK). 2. Backfill: split strings into rows (JSON_TABLE on CONCAT('[\"', REPLACE(tags, ',', '\",\"'), '\"]') or a recursive CTE with SUBSTRING_INDEX), insert distinct names into tags and pairs into product_tags. 3. Dual-write from the application to both old and new structures, verify counts. 4. Switch reads to the new tables. 5. Drop the old column later.\nBatch the backfill and check for whitespace and case variants."],
  ['t', "Is a JSON column a violation of 1NF? Discuss.", "Formally, a JSON document is a structured value, so storing it is not atomic in the classical sense. Practically, it is acceptable when the database treats the document as opaque (stored and returned whole) or for sparse, schemaless attributes that are rarely queried.\nWhen you filter, join, aggregate, or constrain elements of the JSON, you lose foreign keys, types and simple indexes; then model those elements as columns or child rows. MySQL offers generated columns and multi-valued indexes as a middle ground."],
  ['t', "What does ‘atomic’ mean, and why is it relative to the application?", "Atomic means the database does not need to look inside the value. A full name is atomic for a system that only displays it, but not for one that sorts by surname or personalizes by first name. A date is atomic even though it has parts, because SQL date functions handle it natively.\nSo decide atomicity by the queries and constraints you need: if you would split a value with string functions in WHERE or JOIN, it should be separate columns or rows."],
  ['t', "Why are repeating groups like item1, item2, item3 a problem even though each cell is atomic?", "The number of items is limited by the schema; queries must mention every column (WHERE item1 = ? OR item2 = ? …); aggregates over items require UNIONs; most rows waste space with NULLs; indexes would be needed on each column.\nThe group represents a one-to-many relationship that belongs in a child table with a line number or key, which handles any count and keeps queries simple."],
  ['t', "Explain why 1NF requires a key and what goes wrong without one.", "Without a key, duplicate rows are possible and indistinguishable: you cannot update or delete exactly one of them, counts and sums are inflated, and other tables cannot reference a specific row. In InnoDB a table without a primary key also gets a hidden 6-byte row id, which replication and tooling handle poorly.\nAlways declare a primary key (natural or surrogate) and UNIQUE constraints for other candidate keys."],
  ['t', "How does MySQL’s SET data type relate to 1NF?", "SET('a','b','c') stores any combination of up to 64 predefined members in one column as a bitmap. It is compact and supports FIND_IN_SET, but it stores multiple values per cell (not 1NF), changing members requires ALTER TABLE, and you cannot index individual members or attach attributes.\nA junction table to a lookup table is the normalized alternative; SET may be acceptable for small fixed flag sets that are never queried individually at scale."],
  ['t', "What queries become simpler once a list column is normalized? Give two examples with SQL.", "‘Products with tag red’: SELECT p.* FROM products p JOIN product_tags pt ON pt.product_id = p.id JOIN tags t ON t.id = pt.tag_id WHERE t.name = 'red', using indexes on both keys.\n‘Number of products per tag’: SELECT t.name, COUNT(*) FROM tags t JOIN product_tags pt ON pt.tag_id = t.id GROUP BY t.name. With a list column both would require string parsing for every row."],
  ['t', "When might you deliberately store a non-atomic value?", "When the value is truly opaque to the database: a signed token, an encrypted blob, a serialized UI configuration, an audit snapshot of a document, or an external payload kept for reference. Also for display-only denormalizations (a cached ‘tags as text’ string for search pages) maintained from normalized data.\nThe rule: the authoritative facts live in normalized form; the non-atomic copy is derived and never edited independently."],
  ['c', "Normalize a list column", "The extra table `bad_orders(id, product_ids)` stores lists like `'1,3'`. Using the products table, return one row per `(order_id, product_id)` contained in each list, ordered by order_id then product_id. (Hint: match `CONCAT(',', product_ids, ',')` with `LIKE CONCAT('%,', p.id, ',%')`.)", `SELECT id AS order_id, product_ids FROM bad_orders ORDER BY id;`, `CREATE TABLE bad_orders (id INT PRIMARY KEY, product_ids VARCHAR(50));
INSERT INTO bad_orders VALUES (1, '1,3'), (2, '4,6,7'), (3, '3');`, `SELECT b.id AS order_id, p.id AS product_id
FROM bad_orders b
JOIN products p ON CONCAT(',', b.product_ids, ',') LIKE CONCAT('%,', p.id, ',%')
ORDER BY b.id, p.id;`, true],
  ['c', "Unpivot repeating columns", "The extra table `scores(student, q1, q2, q3)` has repeating groups. Return one row per answered question: `student`, `question` ('q1', 'q2', 'q3') and `score`, skipping NULL scores, ordered by student then question.", `SELECT student, q1 AS score FROM scores;`, `CREATE TABLE scores (student VARCHAR(10) PRIMARY KEY, q1 INT, q2 INT, q3 INT);
INSERT INTO scores VALUES ('ann', 5, 7, NULL), ('ben', 6, NULL, 9);`, `SELECT student, question, score FROM (
  SELECT student, 'q1' AS question, q1 AS score FROM scores
  UNION ALL SELECT student, 'q2', q2 FROM scores
  UNION ALL SELECT student, 'q3', q3 FROM scores
) t WHERE score IS NOT NULL
ORDER BY student, question;`, true],
  ['c', "Count per element", "Using the normalized `order_items`, return each `product_id` with the number of orders containing it as `orders`, most popular first (ties by product_id).", `SELECT product_id FROM order_items;`, '', `SELECT product_id, COUNT(*) AS orders
FROM order_items
GROUP BY product_id
ORDER BY orders DESC, product_id;`, true],
],

'second-normal-form': [
  ['m', "2NF requires 1NF and…", ["No transitive dependencies", "No non-prime attribute depends on only part of a candidate key", "Single-column keys", "No NULLs"], 1, "No partial dependencies."],
  ['m', "Partial dependencies can only exist when…", ["The key has one column", "A candidate key is composite (several columns)", "There are foreign keys", "There is an index"], 1, "With single-column keys, 1NF tables are automatically in 2NF."],
  ['m', "order_items(order_id, product_id, qty, product_name): which attribute breaks 2NF?", ["qty", "product_name (depends on product_id only)", "order_id", "product_id"], 1, "Move it to products."],
  ['m', "order_items(order_id, product_id, qty, ordered_at): which breaks 2NF?", ["qty", "ordered_at (depends on order_id only)", "product_id", "None"], 1, "Belongs to orders."],
  ['m', "The fix for a partial dependency is…", ["Add an index", "Move the dependent attributes into a table keyed by the part of the key they depend on", "Delete the column", "Add a trigger"], 1, "Decomposition."],
  ['m', "Which anomaly does a partial dependency cause?", ["None", "Update: changing a product name means updating every line that mentions it", "Deadlocks", "Slow inserts only"], 1, "And insert/delete anomalies."],
  ['m', "Is a table with a surrogate single-column primary key automatically free of 2NF problems?", ["Yes, completely", "Only formally: if another composite candidate key exists (e.g. UNIQUE(order_id, product_id)), partial dependencies on it still cause redundancy", "No, never", "Only with foreign keys"], 1, "Normal forms consider all candidate keys."],
  ['m', "A decomposition is **lossless** when…", ["It loses columns", "Joining the parts reproduces exactly the original rows", "It has no keys", "It removes NULLs"], 1, "Guaranteed if the common attributes are a key of one part."],
  ['m', "Splitting order_items into lines(order_id, product_id, qty) and products(product_id, name) is lossless because…", ["Always", "product_id (the shared column) is the key of products", "Of the index", "Of the order"], 1, "Join on product_id restores rows."],
  ['m', "Enrolment(student_id, course_id, grade, course_title): which part breaks 2NF?", ["grade", "course_title", "student_id", "course_id"], 1, "course_id → course_title."],
  ['m', "After 2NF decomposition, you query the original shape with…", ["A trigger", "A join (possibly wrapped in a view)", "UNION", "A cursor"], 1, "Views can preserve old interfaces."],
  ['m', "Insert anomaly example for order_items(order_id, product_id, qty, product_name)?", ["Cannot insert a line", "Cannot record a new product’s name until it appears in an order", "Cannot insert duplicates", "None"], 1, "The product fact has no home."],
  ['m', "Delete anomaly example in the same table?", ["None", "Deleting the last order line for a product loses the product’s name", "Deleting orders fails", "Deleting is slow"], 1, "Fact lost with unrelated data."],
  ['m', "Which attributes are allowed in a 2NF table with key (A, B)?", ["Anything", "Attributes depending on the whole key (A, B) (or on other non-key attributes: a 3NF issue)", "Only A", "Only B"], 1, "‘The whole key’."],
  ['m', "Is 2NF about non-prime attributes only?", ["Yes: prime attributes may depend on part of a key (handled by BCNF)", "No, about all attributes", "Only prime attributes", "Neither"], 0, "Definitions talk about non-prime attributes."],
  ['m', "A table (flight_no, date, pilot, aircraft_type) with key (flight_no, date) and flight_no → aircraft_type is…", ["In 2NF", "Not in 2NF: aircraft_type depends on part of the key", "In BCNF", "Not in 1NF"], 1, "Move aircraft_type to flights."],
  ['m', "Which SQL check reveals a partial dependency of name on product_id in order_lines_raw?", ["COUNT(*)", "GROUP BY product_id HAVING COUNT(DISTINCT name) > 1 finds violations; consistent data suggests the dependency is redundant storage", "ORDER BY name", "DISTINCT product_id"], 1, "Check both inconsistency and redundancy."],
  ['m', "Why is the denormalized product name on lines sometimes kept on purpose?", ["Laziness", "As a historical snapshot (name at time of sale) for invoices", "MySQL needs it", "Never acceptable"], 1, "Then it is a different fact."],
  ['m', "Decomposing for 2NF typically increases…", ["Redundancy", "The number of tables and joins, while removing redundancy", "Anomalies", "Storage always"], 1, "Usually storage decreases."],
  ['m', "Which is in 2NF?", ["lines(order_id, product_id, qty)", "lines(order_id, product_id, qty, customer_name)", "lines(order_id, product_id, product_price_now)", "lines(order_id, product_id, order_date)"], 0, "qty depends on the whole key."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Lamp'), (3, 10, 5, 'Lamp'), (3, 20, 1, 'Desk');
UPDATE raw_lines SET product_name = 'Desk lamp' WHERE order_id = 1 AND product_id = 10;
SELECT COUNT(DISTINCT product_name) FROM raw_lines WHERE product_id = 10;`, ["1", "2", "3", "0"], 1, "Update anomaly: one copy changed, the others not."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (3, 20, 1, 'Desk');
DELETE FROM raw_lines WHERE order_id = 3;
SELECT COUNT(*) FROM raw_lines WHERE product_name = 'Desk';`, ["1", "0", "2", "NULL"], 1, "Delete anomaly: the only record of the desk’s name is gone."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Lamp'), (3, 20, 1, 'Desk');
CREATE TABLE prod AS SELECT DISTINCT product_id, product_name FROM raw_lines;
CREATE TABLE lines2 AS SELECT order_id, product_id, qty FROM raw_lines;
SELECT COUNT(*) FROM prod;`, ["3", "2", "1", "0"], 1, "Decomposition: each product fact stored once."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Lamp'), (3, 20, 1, 'Desk');
CREATE TABLE prod AS SELECT DISTINCT product_id, product_name FROM raw_lines;
CREATE TABLE lines2 AS SELECT order_id, product_id, qty FROM raw_lines;
SELECT COUNT(*) FROM lines2 l JOIN prod p ON p.product_id = l.product_id;`, ["3", "2", "6", "4"], 0, "Lossless: the join gives back exactly the 3 original rows."],
  ['o', `CREATE TABLE enrol (student INT, course VARCHAR(5), grade CHAR(1), title VARCHAR(30),
  PRIMARY KEY (student, course));
INSERT INTO enrol VALUES (1, 'DB', 'A', 'Databases'), (2, 'DB', 'B', 'Databases'), (2, 'OS', 'A', 'Systems');
SELECT course, COUNT(*) AS copies FROM enrol GROUP BY course ORDER BY course;`, ["DB, 2 | OS, 1", "DB, 1 | OS, 1", "DB, 3", "OS, 2 | DB, 1"], 0, "The title of DB is stored twice: redundancy from the partial dependency course → title."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT oi.order_id, oi.product_id, p.name
  FROM order_items oi JOIN products p ON p.id = oi.product_id
) t;`, ["14", "7", "8", "98"], 0, "The normalized schema recreates the ‘wide’ view with a join: one row per line."],
  ['o', `SELECT COUNT(DISTINCT p.name) FROM order_items oi JOIN products p ON p.id = oi.product_id;`, ["7", "14", "8", "6"], 0, "Each product name is stored once in products, however many lines use it."],
  ['o', `CREATE TABLE flights (flight_no VARCHAR(6), day DATE, pilot VARCHAR(10), aircraft VARCHAR(10),
  PRIMARY KEY (flight_no, day));
INSERT INTO flights VALUES ('BA1', '2025-01-01', 'Kim', 'A320'), ('BA1', '2025-01-02', 'Lee', 'A320'),
  ('BA2', '2025-01-01', 'Kim', 'B737');
SELECT flight_no FROM flights GROUP BY flight_no HAVING COUNT(DISTINCT aircraft) = 1 AND COUNT(*) > 1;`, ["BA1", "BA2", "(no rows)", "BA1 | BA2"], 0, "flight_no → aircraft (part of the key) and BA1 stores it twice."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Lamp');
SELECT SUM(LENGTH(product_name)) FROM raw_lines;`, ["4", "8", "2", "12"], 1, "Redundant storage: the same 4-character name twice."],
  ['o', `SELECT COUNT(*) FROM order_items oi JOIN orders o ON o.id = oi.order_id
WHERE o.ordered_at < '2025-07-01';`, ["6", "5", "8", "14"], 0, "ordered_at lives on orders (depends on order_id only); lines reach it via a join."],
  ['o', `CREATE TABLE v_src (order_id INT, product_id INT, qty INT, PRIMARY KEY (order_id, product_id));
INSERT INTO v_src VALUES (1, 1, 2), (1, 3, 1);
CREATE VIEW v_lines AS SELECT s.order_id, s.product_id, s.qty, p.name
  FROM v_src s JOIN products p ON p.id = s.product_id;
SELECT name FROM v_lines ORDER BY product_id;`, ["Standing desk | Desk lamp", "Desk lamp | Standing desk", "1 | 3", "(no rows)"], 0, "A view can present the old wide shape over normalized tables."],
  ['o', `CREATE TABLE raw_lines (order_id INT, product_id INT, product_name VARCHAR(30),
  PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 'Lamp'), (2, 10, 'Lamp '), (3, 10, 'lamp');
SELECT COUNT(DISTINCT product_name) FROM raw_lines;`, ["1", "2", "3", "0"], 2, "Redundant copies drift apart (here SQLite compares case- and space-sensitively; MySQL’s default collation would treat 'Lamp' and 'lamp' as equal)."],
  ['t', "Define 2NF and explain why it only matters for composite keys.", "A table is in 2NF if it is in 1NF and every non-prime attribute depends on the whole of every candidate key, not on a proper subset of it.\nA partial dependency needs a key with more than one column, so a part exists that could determine something. If every candidate key is a single column, there is no proper non-empty subset, and a 1NF table is automatically in 2NF (though surrogate keys can hide composite candidate keys)."],
  ['t', "Normalize order_lines(order_id, product_id, qty, product_name, product_price, ordered_at, customer_id) to 2NF.", "Key: (order_id, product_id). Dependencies: product_id → product_name, product_price; order_id → ordered_at, customer_id; (order_id, product_id) → qty.\nDecompose: products(product_id PK, name, price), orders(order_id PK, ordered_at, customer_id FK), order_items(order_id FK, product_id FK, qty, PK(order_id, product_id)). If the line must remember the price paid, add unit_price to order_items as a separate fact."],
  ['t', "Explain update, insert and delete anomalies caused by partial dependencies.", "Update: product_name repeated on every line must be updated everywhere; missing one leaves inconsistent names. Insert: a product cannot be recorded until it is ordered, because the key needs an order_id. Delete: deleting the last line of a product removes the only record of its name.\nDecomposing so that product_name lives in a table keyed by product_id fixes all three."],
  ['t', "What is a lossless-join decomposition and how do you guarantee it?", "Splitting R into R1 and R2 is lossless if R1 ⋈ R2 = R exactly, with no missing and no spurious rows. A sufficient condition: the common attributes R1 ∩ R2 form a superkey of R1 or of R2.\nFor 2NF decomposition, the shared column (product_id) is the key of the new products table, so the natural join reproduces the original rows. A bad split, such as by non-key columns, creates spurious combinations."],
  ['t', "How would you migrate a production table with a partial dependency to 2NF safely?", "Create the new table (products) from SELECT DISTINCT of the dependent columns, after detecting and resolving conflicting values (GROUP BY product_id HAVING COUNT(DISTINCT name) > 1). Add the foreign key from the original table to the new one.\nCreate a view with the old shape for consumers that are not yet updated, switch writes to the new structure, then drop the redundant columns. Do it in steps with backfills in batches and verify row counts and joins."],
  ['t', "Why might a surrogate key hide 2NF problems?", "If order_items gets id AUTO_INCREMENT as primary key, (order_id, product_id) may still be a candidate key (often enforced by UNIQUE). Formally the table is in 2NF with respect to id, but product_name depends on part of the other candidate key, causing exactly the same redundancy and anomalies.\nNormal forms must be checked against all candidate keys, not just the declared primary key."],
  ['t', "Give an example outside e-commerce of a 2NF violation and its fix.", "Course enrolment: enrolments(student_id, course_id, grade, course_title, credits) with key (student_id, course_id). course_title and credits depend only on course_id, so they repeat for every enrolled student.\nFix: courses(course_id PK, title, credits) and enrolments(student_id, course_id, grade, PK(student_id, course_id), FK to courses)."],
  ['t', "Does normalization to 2NF hurt read performance, and how do you mitigate it?", "Reads that need the wide shape now require a join. With indexed foreign keys and primary keys, these joins are cheap (eq_ref lookups), and smaller tables fit better in the buffer pool, often making the overall system faster.\nFor hot read paths you can use covering indexes, views for convenience, caching, or carefully controlled denormalization (with triggers or application logic maintaining it) when measurements show a need."],
  ['t', "How do you recognize partial dependencies when reviewing a schema?", "Look at tables with composite keys (junction and detail tables). For each non-key column ask: is it a fact about the whole combination (quantity of this product in this order) or about one part alone (product name, order date)? Columns named after one parent entity (product_*, order_*) are suspects.\nVerify with data: GROUP BY that part HAVING COUNT(DISTINCT column) = 1 for every group suggests the column is determined by the part."],
  ['t', "Is a historical snapshot of a product name on an order line a 2NF violation?", "Not if it represents a different fact: ‘the name shown on the invoice at the time of sale’ depends on the whole line (it was captured at that order’s time), not on product_id alone, because the current product name can change independently.\nDocument it as a snapshot, never update it when the product changes, and keep the current name in products. Problems arise only when such a column is meant to mirror the current value."],
  ['c', "Decompose for 2NF", "The extra table `raw_lines(order_id, product_id, qty, product_name)` repeats names. Return the **distinct** `product_id, product_name` pairs (the new products table) ordered by product_id.", `SELECT product_id, product_name FROM raw_lines ORDER BY product_id;`, `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30), PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Lamp'), (2, 20, 1, 'Desk'), (3, 10, 4, 'Lamp'), (3, 30, 2, 'Chair');`, `SELECT DISTINCT product_id, product_name FROM raw_lines ORDER BY product_id;`, true],
  ['c', "Detect inconsistent copies", "In the extra table, the same product sometimes has different names. Return each `product_id` whose name is **inconsistent**, with the list of names (`GROUP_CONCAT(DISTINCT product_name)`) as `names`.", `SELECT product_id, product_name FROM raw_lines;`, `CREATE TABLE raw_lines (order_id INT, product_id INT, qty INT, product_name VARCHAR(30), PRIMARY KEY (order_id, product_id));
INSERT INTO raw_lines VALUES (1, 10, 2, 'Lamp'), (2, 10, 1, 'Desk lamp'), (2, 20, 1, 'Desk'), (3, 20, 4, 'Desk');`, `SELECT product_id, GROUP_CONCAT(DISTINCT product_name) AS names
FROM raw_lines
GROUP BY product_id
HAVING COUNT(DISTINCT product_name) > 1;`],
  ['c', "Rebuild the wide view", "Return `order_id`, `product_name` and `qty` for every order line using the normalized `order_items` and `products` tables, ordered by order_id then product name.", `SELECT order_id, product_id, qty FROM order_items ORDER BY order_id;`, '', `SELECT oi.order_id, p.name AS product_name, oi.qty
FROM order_items oi JOIN products p ON p.id = oi.product_id
ORDER BY oi.order_id, p.name;`, true],
],

'third-normal-form': [
  ['m', "3NF requires 2NF and…", ["No composite keys", "No transitive dependency of a non-prime attribute on a key (non-key → non-key)", "No NULLs", "One table per entity"], 1, "‘The key, the whole key, and nothing but the key’."],
  ['m', "customers(id, zip, city) with zip → city violates 3NF because…", ["zip is not unique", "city depends on zip, a non-key attribute (id → zip → city)", "city is NULL", "zip is a string"], 1, "Transitive dependency."],
  ['m', "Fix for the zip → city transitive dependency?", ["Index city", "Create zips(zip PK, city) and keep zip in customers as a foreign key", "Delete city", "Add a trigger"], 1, "Each fact in its own table."],
  ['m', "employees(id, dept_id, dept_name): which violates 3NF?", ["dept_id", "dept_name (depends on dept_id)", "id", "None"], 1, "Move dept_name to departments."],
  ['m', "The classic summary of 3NF is: every non-key attribute depends on…", ["Any column", "The key, the whole key, and nothing but the key", "The first column", "An index"], 1, "So help me Codd."],
  ['m', "Formal 3NF condition for every non-trivial FD X → A:", ["X is any column", "X is a superkey, or A is a prime attribute", "A is a key", "X is a foreign key"], 1, "The prime-attribute exception differs from BCNF."],
  ['m', "A derived column (order_total = SUM of lines) stored on orders is…", ["3NF", "A redundant, derived value: a denormalization that must be kept in sync", "1NF violation", "Required"], 1, "Valid only with a maintenance strategy."],
  ['m', "Is `age` next to `birth_date` a 3NF concern?", ["No", "Yes: age is derivable and goes stale; compute it", "Only in MySQL", "Only for indexes"], 1, "Derived and time-dependent."],
  ['m', "Is a 3NF schema always dependency-preserving and lossless when built by synthesis?", ["No", "Yes: the 3NF synthesis algorithm guarantees both", "Only lossless", "Only dependency-preserving"], 1, "BCNF cannot always preserve dependencies."],
  ['m', "Update anomaly in employees(id, dept_id, dept_name)?", ["None", "Renaming a department means updating every employee row in it", "Cannot hire", "Slow queries"], 1, "Redundancy."],
  ['m', "Insert anomaly in the same table?", ["None", "Cannot record a new department until someone is hired into it", "Duplicate ids", "NULL ids"], 1, "No home for department facts."],
  ['m', "Delete anomaly?", ["None", "Deleting the last employee of a department loses the department name", "Cannot delete", "Cascades"], 1, "Fact lost."],
  ['m', "Which table is in 3NF?", ["orders(id, customer_id, customer_email)", "orders(id, customer_id, ordered_at, status)", "employees(id, dept_id, dept_budget)", "products(id, category_id, category_name)"], 1, "All attributes describe the order."],
  ['m', "Are lookup tables (statuses, countries) a result of 3NF?", ["No", "Often yes: attributes of a code move into a table keyed by the code", "Only BCNF", "Only 1NF"], 1, "e.g. country_code → country_name."],
  ['m', "Most OLTP schemas aim for…", ["1NF", "3NF/BCNF, then denormalize selectively where measured", "5NF everywhere", "No normalization"], 1, "Good default."],
  ['m', "Transitive dependency is detected by asking…", ["Is it indexed?", "Does this non-key column describe another non-key column rather than the row’s key?", "Is it nullable?", "Is it numeric?"], 1, "e.g. city describes zip."],
  ['m', "A view joining normalized tables can…", ["Break 3NF", "Give consumers a convenient wide shape without storing redundancy", "Store data", "Replace keys"], 1, "Virtual denormalization."],
  ['m', "Which is NOT a transitive dependency?", ["id → zip → city", "id → dept_id → dept_name", "(order_id, product_id) → qty", "id → category_id → category_name"], 2, "qty depends directly on the key."],
  ['m', "Data warehouses often store dimension tables…", ["In 5NF", "Denormalized (star schema) on purpose for simple, fast analytical queries", "In 1NF only", "Without keys"], 1, "Different workload, different trade-off."],
  ['m', "Which is a correct reason to keep a redundant column despite 3NF?", ["It is easier", "A measured performance need, with a clear rule and mechanism to keep it consistent", "Habit", "Fewer tables look nicer"], 1, "Deliberate denormalization."],
  ['o', `CREATE TABLE emp (id INT PRIMARY KEY, dept_id INT, dept_name VARCHAR(20));
INSERT INTO emp VALUES (1, 10, 'Eng'), (2, 10, 'Eng'), (3, 20, 'Sales');
UPDATE emp SET dept_name = 'Engineering' WHERE id = 1;
SELECT COUNT(DISTINCT dept_name) FROM emp WHERE dept_id = 10;`, ["1", "2", "3", "0"], 1, "Update anomaly from the transitive dependency dept_id → dept_name."],
  ['o', `CREATE TABLE emp (id INT PRIMARY KEY, dept_id INT, dept_name VARCHAR(20));
INSERT INTO emp VALUES (1, 10, 'Eng'), (3, 20, 'Sales');
DELETE FROM emp WHERE id = 3;
SELECT COUNT(*) FROM emp WHERE dept_name = 'Sales';`, ["1", "0", "2", "NULL"], 1, "Delete anomaly: the Sales department vanished with its last employee."],
  ['o', `CREATE TABLE depts (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE emp (id INT PRIMARY KEY, dept_id INT REFERENCES depts(id));
INSERT INTO depts VALUES (10, 'Eng'), (20, 'Sales'), (30, 'Legal');
INSERT INTO emp VALUES (1, 10), (2, 10), (3, 20);
UPDATE depts SET name = 'Engineering' WHERE id = 10;
SELECT d.name, COUNT(e.id) FROM depts d LEFT JOIN emp e ON e.dept_id = d.id
GROUP BY d.id, d.name ORDER BY d.id;`, ["Engineering, 2 | Sales, 1 | Legal, 0", "Eng, 2 | Sales, 1", "Engineering, 2 | Sales, 1", "Engineering, 3 | Legal, 0"], 0, "3NF: one update renames the department everywhere, and Legal exists without employees."],
  ['o', `CREATE TABLE cust (id INT PRIMARY KEY, zip VARCHAR(5), city VARCHAR(20));
INSERT INTO cust VALUES (1, '10001', 'New York'), (2, '10001', 'NYC'), (3, '94105', 'San Francisco');
SELECT zip, COUNT(DISTINCT city) FROM cust GROUP BY zip ORDER BY zip;`, ["10001, 2 | 94105, 1", "10001, 1 | 94105, 1", "10001, 2", "94105, 1 | 10001, 2"], 0, "Redundant city values for the same zip drifted apart."],
  ['o', `SELECT COUNT(*) FROM (SELECT DISTINCT dept FROM employees) d;`, ["3", "9", "1", "4"], 0, "employees stores dept names directly: 9 rows, 3 values. A departments table would store each once."],
  ['o', `CREATE TABLE ord (id INT PRIMARY KEY, total DECIMAL(10,2));
INSERT INTO ord SELECT order_id, SUM(qty * unit_price) FROM order_items GROUP BY order_id;
UPDATE order_items SET qty = 10 WHERE order_id = 105;
SELECT o.total, (SELECT SUM(qty * unit_price) FROM order_items WHERE order_id = 105)
FROM ord o WHERE o.id = 105;`, ["72, 180", "180, 180", "72, 72", "180, 72"], 0, "A stored derived total goes stale when lines change."],
  ['o', `SELECT COUNT(*) FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.city = 'London';`, ["4", "3", "2", "6"], 0, "City is reached through the customer, not stored on orders: id → customer_id → city stays out of the orders table."],
  ['o', `CREATE TABLE cat (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE prod (id INT PRIMARY KEY, name VARCHAR(30), cat_id INT REFERENCES cat(id));
INSERT INTO cat SELECT ROW_NUMBER() OVER (ORDER BY category), category FROM (SELECT DISTINCT category FROM products) t;
INSERT INTO prod SELECT p.id, p.name, c.id FROM products p JOIN cat c ON c.name = p.category;
SELECT COUNT(*), (SELECT COUNT(*) FROM cat) FROM prod;`, ["7, 4", "7, 7", "4, 4", "7, 1"], 0, "Categories extracted into a lookup table: 4 rows instead of 7 copies."],
  ['o', `CREATE TABLE person (id INT PRIMARY KEY, birth_date DATE, age INT);
INSERT INTO person VALUES (1, '2000-06-15', 25);
SELECT TIMESTAMPDIFF(YEAR, birth_date, '2026-07-01') = age FROM person;`, ["1", "0", "NULL", "Error"], 1, "A stored age goes stale: derive it from birth_date when needed."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT customer_id FROM orders GROUP BY customer_id
) t;`, ["5", "8", "6", "1"], 0, "Customer facts (name, city) are stored once per customer, not once per order."],
  ['o', `CREATE TABLE zips (zip VARCHAR(5) PRIMARY KEY, city VARCHAR(20));
CREATE TABLE cust (id INT PRIMARY KEY, zip VARCHAR(5) REFERENCES zips(zip));
INSERT INTO zips VALUES ('10001', 'New York'), ('94105', 'San Francisco');
INSERT INTO cust VALUES (1, '10001'), (2, '10001'), (3, '94105');
SELECT z.city, COUNT(*) FROM cust c JOIN zips z ON z.zip = c.zip GROUP BY z.city ORDER BY z.city;`, ["New York, 2 | San Francisco, 1", "New York, 1 | San Francisco, 1", "10001, 2 | 94105, 1", "New York, 3"], 0, "In 3NF the city is stored once per zip."],
  ['o', `CREATE TABLE emp (id INT PRIMARY KEY, dept_id INT, dept_name VARCHAR(20));
INSERT INTO emp VALUES (1, 10, 'Eng'), (2, 10, 'Eng'), (3, 10, 'Eng'), (4, 20, 'Sales');
SELECT COUNT(*) - COUNT(DISTINCT dept_id) AS redundant_copies FROM emp;`, ["2", "1", "3", "0"], 0, "Two extra copies of 'Eng' beyond the one needed."],
  ['t', "Define 3NF formally and informally, and give an example of a violation.", "Formally: for every non-trivial FD X → A in R, either X is a superkey or A is a prime attribute (part of some candidate key). Informally: every non-key attribute depends on the key, the whole key and nothing but the key, with no transitive dependencies through other non-key attributes.\nViolation: employees(id, dept_id, dept_name) where id → dept_id → dept_name. Fix: departments(dept_id PK, dept_name) and employees(id, dept_id FK)."],
  ['t', "Explain transitive dependency using the zip → city example and describe the anomalies.", "In customers(id, name, zip, city), id → zip and zip → city, so city depends on the key only through zip. Every customer with the same zip stores the city again.\nAnomalies: changing a city name for a zip requires updating many customer rows (and missing some creates inconsistency, such as 'New York' vs 'NYC'); you cannot store a zip’s city without a customer; deleting the last customer of a zip loses the mapping. In practice zip → city is not always true worldwide, so validate the dependency before normalizing."],
  ['t', "Is storing order totals on the orders table a 3NF violation? How would you handle it?", "A total computed from order_items is derived data: it is determined by other stored facts, so it is redundant and can go stale. Strictly it is a denormalization.\nOptions: compute it at query time (with an index on order_items.order_id it is cheap); store it as an immutable snapshot when the order is finalized (lines can no longer change); or maintain it transactionally (application code in the same transaction, or triggers), plus a periodic reconciliation job that compares stored and computed totals."],
  ['t', "What is the difference between 3NF and BCNF?", "3NF allows X → A when X is not a superkey if A is a prime attribute. BCNF removes that exception: every non-trivial FD must have a superkey as determinant.\nThe difference appears only with overlapping composite candidate keys. Example: (student, subject) → teacher and teacher → subject; teacher is not a superkey but subject is prime, so the table is 3NF but not BCNF. BCNF decomposition may lose the ability to enforce (student, subject) → teacher with a simple key."],
  ['t', "Normalize this table to 3NF: invoices(invoice_no, customer_id, customer_name, customer_country, country_vat_rate, amount).", "FDs: invoice_no → customer_id, amount; customer_id → customer_name, customer_country; customer_country → country_vat_rate.\n3NF: countries(country PK, vat_rate), customers(customer_id PK, name, country FK), invoices(invoice_no PK, customer_id FK, amount). If an invoice must keep the VAT rate applied at issue time, store vat_rate on the invoice as a historical snapshot, a separate fact from the country’s current rate."],
  ['t', "Why is ‘derived data’ such as age or totals discouraged in a normalized schema?", "It duplicates information already implied by other columns: age from birth_date and today, total from line items. It must be updated whenever its inputs change, including passively over time (age), and any missed update makes the database contradict itself.\nCompute it when reading (generated columns can do this for deterministic, non-time-dependent expressions), and only store it when a measured performance need justifies a maintenance mechanism."],
  ['t', "How does MySQL help when you do keep a derived column?", "Generated columns (GENERATED ALWAYS AS (expr) VIRTUAL or STORED) are computed by the server from other columns of the same row, so they cannot drift and can be indexed. Example: full_name AS (CONCAT(first, ' ', last)), or a JSON extract.\nThey cannot reference other tables or non-deterministic functions (NOW()), so cross-table derivations like order totals still need triggers, application logic in the same transaction, or recomputation."],
  ['t', "What are the benefits of 3NF for an OLTP application?", "Each fact is stored once, so updates touch one row, no anomalies arise, and constraints (keys, foreign keys) can enforce integrity. Rows are narrower, so more fit in memory and indexes; write transactions lock fewer rows.\nThe schema is easier to evolve, because a new attribute has an obvious home. The cost is more joins in reads, which indexed foreign keys make cheap for typical OLTP access patterns."],
  ['t', "Why do analytics warehouses often violate 3NF on purpose?", "Analytical queries scan and aggregate large volumes, read mostly and are written by analysts. Star schemas denormalize dimensions (product with category and brand names in one table) so queries need fewer joins, are easier to write, and columnar engines compress repeated values well.\nData is loaded in batches by ETL that guarantees consistency, so update anomalies are controlled. OLTP and OLAP optimize for different workloads."],
  ['t', "How would you spot transitive dependencies in an existing table?", "Look for groups of columns that describe something other than the table’s entity, often sharing a prefix (dept_*, customer_*, country_*), or codes accompanied by their descriptions. For each candidate X → A among non-key columns, check data: SELECT X FROM t GROUP BY X HAVING COUNT(DISTINCT A) > 1 for violations, and COUNT(*) vs COUNT(DISTINCT X) for redundancy.\nConfirm the dependency with the business, then extract a table keyed by X."],
  ['c', "Extract a lookup table", "From the extra table `emp_raw(id, dept_code, dept_name)`, return the new `departments` content: distinct `dept_code` and `dept_name`, ordered by dept_code.", `SELECT dept_code, dept_name FROM emp_raw ORDER BY dept_code;`, `CREATE TABLE emp_raw (id INT PRIMARY KEY, dept_code VARCHAR(5), dept_name VARCHAR(20));
INSERT INTO emp_raw VALUES (1, 'ENG', 'Engineering'), (2, 'ENG', 'Engineering'), (3, 'SAL', 'Sales'), (4, 'ENG', 'Engineering'), (5, 'HR', 'People');`, `SELECT DISTINCT dept_code, dept_name FROM emp_raw ORDER BY dept_code;`, true],
  ['c', "Stale derived totals", "The extra table `ord_totals(order_id, total)` stores order totals. Return the `order_id`s whose stored total **differs** from the total computed from `order_items`.", `SELECT order_id FROM ord_totals;`, `CREATE TABLE ord_totals (order_id INT PRIMARY KEY, total DECIMAL(10,2));
INSERT INTO ord_totals VALUES (101, 558.80), (102, 156.50), (103, 600.00), (104, 249.00), (105, 70.00), (106, 787.90), (107, 315.00), (108, 250.50);`, `SELECT t.order_id
FROM ord_totals t
JOIN (SELECT order_id, SUM(qty * unit_price) AS total FROM order_items GROUP BY order_id) c
  ON c.order_id = t.order_id
WHERE ROUND(c.total, 2) <> t.total;`],
  ['c', "Normalized department report", "Using the extra tables `departments(id, name)` and `staff(id, dept_id)`, return every department `name` with its headcount `n` (0 if empty), ordered by name.", `SELECT d.name, COUNT(*) AS n FROM departments d JOIN staff s ON s.dept_id = d.id GROUP BY d.name ORDER BY d.name;`, `CREATE TABLE departments (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE staff (id INT PRIMARY KEY, dept_id INT REFERENCES departments(id));
INSERT INTO departments VALUES (1, 'Engineering'), (2, 'Sales'), (3, 'Legal');
INSERT INTO staff VALUES (1, 1), (2, 1), (3, 2);`, `SELECT d.name, COUNT(s.id) AS n
FROM departments d LEFT JOIN staff s ON s.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`, true],
],

'bcnf-4nf-5nf': [
  ['m', "BCNF requires that for every non-trivial FD X → Y…", ["Y is prime", "X is a superkey", "X is a foreign key", "Y is a key"], 1, "No exceptions."],
  ['m', "A table can be in 3NF but not BCNF when…", ["It has one key", "It has overlapping composite candidate keys and a determinant that is not a superkey", "It has NULLs", "It has no key"], 1, "Rare in practice."],
  ['m', "Classic 3NF-not-BCNF example: (student, course, teacher) with teacher → course and (student, course) → teacher. The violating FD is…", ["(student, course) → teacher", "teacher → course (teacher is not a superkey)", "student → course", "None"], 1, "course is prime, so 3NF allows it."],
  ['m', "Downside of BCNF decomposition?", ["Loses data", "May not preserve all dependencies: some FDs can then only be enforced across tables", "Always slower", "Requires NULLs"], 1, "Trade-off between BCNF and dependency preservation."],
  ['m', "4NF deals with…", ["Transitive FDs", "Multivalued dependencies: independent multi-valued facts in one table", "Join dependencies", "NULLs"], 1, "e.g. employee skills and languages."],
  ['m', "Table (employee, skill, language) where skills and languages are independent violates…", ["1NF", "4NF: it must store every skill × language combination", "BCNF", "2NF"], 1, "Split into (employee, skill) and (employee, language)."],
  ['m', "5NF (PJNF) deals with…", ["Partial dependencies", "Join dependencies: a table that can be losslessly decomposed into 3+ projections but not 2", "Keys", "Indexes"], 1, "Supplier-part-project style rules."],
  ['m', "How common are 4NF/5NF problems in practice?", ["Very common", "Rare; mostly arise when independent many-to-many relationships are crammed into one table", "Never", "Only in MySQL"], 1, "But worth recognizing."],
  ['m', "X →→ Y (multivalued dependency) means…", ["X determines one Y", "For each X, the set of Y values is independent of the other attributes", "Y determines X", "X is a key"], 1, "Every FD is an MVD."],
  ['m', "The fix for a 4NF violation is…", ["Add a column", "Decompose into separate tables, one per independent multi-valued fact", "Add an index", "Use JSON"], 1, "Each relationship in its own table."],
  ['m', "Is every BCNF table also in 3NF?", ["No", "Yes", "Only with single keys", "Only in 4NF"], 1, "Normal forms are nested: 5NF ⊂ 4NF ⊂ BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF."],
  ['m', "A table whose only candidate key is all its columns and has no MVDs is…", ["Not in 1NF", "In BCNF and 4NF (if no non-trivial MVDs)", "Not in 2NF", "Invalid"], 1, "All-key tables have no non-trivial FDs."],
  ['m', "Under BCNF, the student–course–teacher table decomposes into…", ["One table", "(teacher, course) and (student, teacher)", "(student, course) only", "Three tables always"], 1, "Lossless, but (student, course) → teacher is no longer enforceable by a key."],
  ['m', "Insert anomaly in (employee, skill, language) without 4NF?", ["None", "Adding a new language requires one row per existing skill", "Cannot insert employees", "Duplicate keys"], 1, "Combinatorial redundancy."],
  ['m', "Which is a join dependency situation (5NF)?", ["A supplier supplies a part; a part is used in a project; a supplier works on a project ⇒ the supplier supplies that part to that project (a business rule)", "zip → city", "id → name", "order → lines"], 0, "Only then the 3-way table can be split into three binary tables."],
  ['m', "Why do designers usually stop at 3NF/BCNF?", ["Higher forms are invalid", "Higher-form problems are rare, and 3NF/BCNF already remove most redundancy", "MySQL forbids 4NF", "4NF is slower"], 1, "But check junction tables with 3+ columns."],
  ['m', "Domain-key normal form (DKNF) states…", ["Only keys", "All constraints follow from domain and key constraints", "No domains", "No keys"], 1, "Theoretical ideal."],
  ['m', "6NF is mostly relevant for…", ["OLTP", "Temporal data/anchor modelling: one non-key attribute per table", "Indexes", "Caching"], 1, "Each attribute versioned independently."],
  ['m', "How to enforce teacher → course after a BCNF split?", ["Primary key on teacher in (teacher, course)", "It cannot be enforced", "Trigger only", "CHECK"], 0, "teacher becomes the key of the new table."],
  ['m', "Which question detects a 4NF problem?", ["Is the key composite?", "Does this table record two independent lists about the same thing?", "Are there NULLs?", "Is there an index?"], 1, "Independent multi-valued facts."],
  ['o', `CREATE TABLE esl (emp VARCHAR(5), skill VARCHAR(10), lang VARCHAR(10), PRIMARY KEY (emp, skill, lang));
INSERT INTO esl VALUES ('ann', 'sql', 'en'), ('ann', 'sql', 'fr'), ('ann', 'java', 'en'), ('ann', 'java', 'fr');
SELECT COUNT(*) FROM esl;`, ["2", "4", "3", "1"], 1, "Two skills × two languages: the product is stored."],
  ['o', `CREATE TABLE esl (emp VARCHAR(5), skill VARCHAR(10), lang VARCHAR(10), PRIMARY KEY (emp, skill, lang));
INSERT INTO esl VALUES ('ann', 'sql', 'en'), ('ann', 'sql', 'fr'), ('ann', 'java', 'en'), ('ann', 'java', 'fr');
INSERT INTO esl SELECT 'ann', 'python', lang FROM esl WHERE emp = 'ann' GROUP BY lang;
SELECT COUNT(*) FROM esl;`, ["5", "6", "8", "4"], 1, "Adding one skill required one row per language: a 4NF insert anomaly."],
  ['o', `CREATE TABLE skills (emp VARCHAR(5), skill VARCHAR(10), PRIMARY KEY (emp, skill));
CREATE TABLE langs (emp VARCHAR(5), lang VARCHAR(10), PRIMARY KEY (emp, lang));
INSERT INTO skills VALUES ('ann', 'sql'), ('ann', 'java'), ('ann', 'python');
INSERT INTO langs VALUES ('ann', 'en'), ('ann', 'fr');
SELECT (SELECT COUNT(*) FROM skills) + (SELECT COUNT(*) FROM langs);`, ["5", "6", "3", "2"], 0, "4NF: 3 + 2 facts instead of 3 × 2 rows."],
  ['o', `CREATE TABLE skills (emp VARCHAR(5), skill VARCHAR(10), PRIMARY KEY (emp, skill));
CREATE TABLE langs (emp VARCHAR(5), lang VARCHAR(10), PRIMARY KEY (emp, lang));
INSERT INTO skills VALUES ('ann', 'sql'), ('ann', 'java');
INSERT INTO langs VALUES ('ann', 'en'), ('ann', 'fr');
SELECT COUNT(*) FROM skills s JOIN langs l ON l.emp = s.emp;`, ["2", "4", "3", "1"], 1, "The join reconstructs all combinations when you need them."],
  ['o', `CREATE TABLE sct (student VARCHAR(5), course VARCHAR(5), teacher VARCHAR(5), PRIMARY KEY (student, course));
INSERT INTO sct VALUES ('s1', 'DB', 'kim'), ('s2', 'DB', 'kim'), ('s3', 'DB', 'lee'), ('s1', 'OS', 'ray');
SELECT teacher FROM sct GROUP BY teacher HAVING COUNT(DISTINCT course) > 1;`, ["(no rows)", "kim", "kim | lee", "ray"], 0, "teacher → course holds in the data: each teacher teaches one course."],
  ['o', `CREATE TABLE sct (student VARCHAR(5), course VARCHAR(5), teacher VARCHAR(5), PRIMARY KEY (student, course));
INSERT INTO sct VALUES ('s1', 'DB', 'kim'), ('s2', 'DB', 'kim'), ('s3', 'DB', 'lee'), ('s1', 'OS', 'ray');
SELECT COUNT(*) FROM sct WHERE teacher = 'kim';`, ["1", "2", "3", "0"], 1, "kim’s course (DB) is stored twice: redundancy from the non-key determinant teacher (BCNF violation)."],
  ['o', `CREATE TABLE tc (teacher VARCHAR(5) PRIMARY KEY, course VARCHAR(5));
CREATE TABLE st (student VARCHAR(5), teacher VARCHAR(5), PRIMARY KEY (student, teacher));
INSERT INTO tc VALUES ('kim', 'DB'), ('lee', 'DB'), ('ray', 'OS');
INSERT INTO st VALUES ('s1', 'kim'), ('s2', 'kim'), ('s3', 'lee'), ('s1', 'ray');
SELECT st.student, tc.course, st.teacher FROM st JOIN tc ON tc.teacher = st.teacher
ORDER BY st.student, tc.course;`, ["s1, DB, kim | s1, OS, ray | s2, DB, kim | s3, DB, lee", "s1, DB, kim | s2, DB, kim", "s1, OS, ray", "(no rows)"], 0, "The BCNF decomposition is lossless: the join gives back the original rows."],
  ['o', `CREATE TABLE tc (teacher VARCHAR(5) PRIMARY KEY, course VARCHAR(5));
CREATE TABLE st (student VARCHAR(5), teacher VARCHAR(5), PRIMARY KEY (student, teacher));
INSERT INTO tc VALUES ('kim', 'DB'), ('lee', 'DB');
INSERT INTO st VALUES ('s1', 'kim'), ('s1', 'lee');
SELECT COUNT(*) FROM st JOIN tc ON tc.teacher = st.teacher WHERE st.student = 's1' AND tc.course = 'DB';`, ["1", "2", "0", "4"], 1, "The lost dependency: s1 now has two DB teachers, which (student, course) → teacher forbade. No key prevents it after the split."],
  ['o', `CREATE TABLE spj (supplier VARCHAR(3), part VARCHAR(3), project VARCHAR(3), PRIMARY KEY (supplier, part, project));
INSERT INTO spj VALUES ('s1', 'p1', 'j2'), ('s1', 'p2', 'j1'), ('s2', 'p1', 'j1'), ('s1', 'p1', 'j1');
SELECT COUNT(*) FROM (SELECT DISTINCT supplier, part FROM spj) a;`, ["3", "4", "2", "1"], 0, "One of the three binary projections of a 5NF example."],
  ['o', `CREATE TABLE spj (supplier VARCHAR(3), part VARCHAR(3), project VARCHAR(3), PRIMARY KEY (supplier, part, project));
INSERT INTO spj VALUES ('s1', 'p1', 'j2'), ('s1', 'p2', 'j1'), ('s2', 'p1', 'j1'), ('s1', 'p1', 'j1');
WITH sp AS (SELECT DISTINCT supplier, part FROM spj),
     pj AS (SELECT DISTINCT part, project FROM spj),
     js AS (SELECT DISTINCT project, supplier FROM spj)
SELECT COUNT(*) FROM sp JOIN pj ON pj.part = sp.part JOIN js ON js.project = pj.project AND js.supplier = sp.supplier;`, ["4", "5", "3", "6"], 0, "The three-way join of the projections gives back exactly the 4 rows: a join dependency holds."],
  ['o', `CREATE TABLE spj (supplier VARCHAR(3), part VARCHAR(3), project VARCHAR(3), PRIMARY KEY (supplier, part, project));
INSERT INTO spj VALUES ('s1', 'p1', 'j2'), ('s1', 'p2', 'j1'), ('s2', 'p1', 'j1'), ('s1', 'p1', 'j1');
WITH sp AS (SELECT DISTINCT supplier, part FROM spj),
     pj AS (SELECT DISTINCT part, project FROM spj)
SELECT COUNT(*) FROM sp JOIN pj ON pj.part = sp.part;`, ["4", "5", "6", "3"], 1, "Joining only two projections creates a spurious row (s2, p1, j2): two tables are not enough."],
  ['o', `CREATE TABLE esl (emp VARCHAR(5), skill VARCHAR(10), lang VARCHAR(10), PRIMARY KEY (emp, skill, lang));
INSERT INTO esl VALUES ('ann', 'sql', 'en'), ('ann', 'sql', 'fr'), ('ann', 'java', 'en');
SELECT COUNT(*) FROM (SELECT DISTINCT skill FROM esl) s, (SELECT DISTINCT lang FROM esl) l;`, ["3", "4", "2", "6"], 1, "The data is missing (java, fr): if skills and languages are independent (an MVD), this table is inconsistent."],
  ['t', "Define BCNF and show a table that is in 3NF but not in BCNF.", "BCNF: for every non-trivial FD X → Y, X is a superkey. Example: enrolment(student, course, teacher) with FDs (student, course) → teacher and teacher → course (each teacher teaches one course). Candidate keys: (student, course) and (student, teacher). teacher → course has a determinant that is not a superkey, but course is prime, so 3NF allows it while BCNF does not.\nRedundancy: a teacher’s course is repeated for every student. BCNF decomposition: (teacher, course) with key teacher, and (student, teacher)."],
  ['t', "Why can BCNF decomposition lose dependencies, and what does that mean in practice?", "After splitting enrolment into (teacher, course) and (student, teacher), the FD (student, course) → teacher spans both tables; no single table contains all its attributes, so no key or unique constraint can enforce it. A student could be registered with two teachers of the same course.\nIn practice you either accept 3NF (keeping the dependency enforceable), or go to BCNF and enforce the cross-table rule with triggers, application logic or a redundant unique column."],
  ['t', "Explain multivalued dependencies and 4NF with the employee–skill–language example.", "If an employee’s skills and languages are independent facts, table (emp, skill, language) must contain every combination of the employee’s skills and languages: emp →→ skill and emp →→ language. Adding a skill requires one row per language; removing a language requires deleting a row per skill.\n4NF says every non-trivial MVD must have a superkey determinant. Decompose into emp_skills(emp, skill) and emp_languages(emp, language), each a pure many-to-many."],
  ['t', "What is a join dependency and when is 5NF relevant?", "A join dependency says a table equals the join of several of its projections. 5NF requires every join dependency to be implied by candidate keys.\nIt is relevant when a business rule makes a three-way relationship derivable from three pairwise ones: if supplier s supplies part p, part p is used in project j, and s supplies project j, then s supplies p to j. Then storing three binary tables is lossless; joining only two creates spurious rows. Without such a rule the three-way table is already in 5NF."],
  ['t', "Order the normal forms from weakest to strongest and summarize what each adds.", "1NF: atomic values, no repeating groups, a key. 2NF: no partial dependencies of non-prime attributes on a candidate key. 3NF: no transitive dependencies (for every FD, the left side is a superkey or the right side is prime). BCNF: every determinant is a superkey. 4NF: no non-trivial multivalued dependencies except on superkeys. 5NF: no join dependencies except those implied by keys.\nEach form implies all weaker ones. DKNF and 6NF are mostly theoretical or for temporal modelling."],
  ['t', "How do 4NF problems typically sneak into real schemas?", "When a single junction-like table records two independent many-to-many relationships of the same entity, e.g. product_options(product_id, color, size) used to mean ‘available colors’ and ‘available sizes’ independently. The table then needs all combinations, and partial data creates ambiguity (is red unavailable in L, or just not recorded?).\nIf combinations are genuinely meaningful (stock per color and size), the three-column table is correct; if not, split it."],
  ['t', "Is it ever right to stop at 3NF instead of BCNF?", "Yes, when the only BCNF violation involves overlapping candidate keys and the decomposition would lose a dependency you need enforced cheaply. Keeping 3NF lets a composite unique key enforce the rule, at the cost of some redundancy that is itself protected by constraints.\nMost practical schemas with single surrogate keys and simple FDs are in BCNF automatically once in 3NF."],
  ['t', "How can you check whether a decomposition is lossless for two and for three projections?", "For two projections R1, R2: lossless if (R1 ∩ R2) → R1 or (R1 ∩ R2) → R2, i.e. the common attributes are a key of one side.\nFor three or more, use the chase/tableau test, or empirically for given data: join the projections and compare with the original (COUNT(*) and EXCEPT in both directions). Spurious rows mean information was lost, as in joining only two projections of a 5NF table."],
  ['t', "What is 6NF and where is it used?", "6NF decomposes a relation so that every table has the key plus at most one non-key attribute, often with time validity columns. Each attribute’s history can then change independently without repeating others.\nIt is used in temporal databases, data vaults and anchor modelling, where full history per attribute matters. For OLTP it produces too many tables and joins."],
  ['t', "Give practical advice for normalizing a schema in an interview setting.", "Identify entities and their keys; list functional dependencies from the requirements; check each table: atomic values (1NF), no attribute depending on part of a composite key (2NF), no attribute depending on a non-key (3NF), every determinant a key (BCNF), and no independent multi-valued facts sharing a table (4NF).\nThen discuss trade-offs: dependency preservation, historical snapshots that look like redundancy, and where you would denormalize for measured read performance, and how you would keep it consistent."],
  ['c', "Split independent facts (4NF)", "The extra table `esl(emp, skill, lang)` mixes skills and languages. Return the 4NF table of **skills**: distinct `emp, skill`, ordered by emp then skill.", `SELECT emp, skill, lang FROM esl ORDER BY emp, skill;`, `CREATE TABLE esl (emp VARCHAR(5), skill VARCHAR(10), lang VARCHAR(10), PRIMARY KEY (emp, skill, lang));
INSERT INTO esl VALUES ('ann', 'sql', 'en'), ('ann', 'sql', 'fr'), ('ann', 'java', 'en'), ('ann', 'java', 'fr'), ('bob', 'go', 'de');`, `SELECT DISTINCT emp, skill FROM esl ORDER BY emp, skill;`, true],
  ['c', "Find missing combinations", "If skills and languages are independent, every employee needs every (skill, language) combination. Return the **missing** combinations `emp, skill, lang`, ordered by emp, skill, lang.", `SELECT emp, skill, lang FROM esl;`, `CREATE TABLE esl (emp VARCHAR(5), skill VARCHAR(10), lang VARCHAR(10), PRIMARY KEY (emp, skill, lang));
INSERT INTO esl VALUES ('ann', 'sql', 'en'), ('ann', 'sql', 'fr'), ('ann', 'java', 'en'), ('bob', 'go', 'de'), ('bob', 'rust', 'en');`, `SELECT s.emp, s.skill, l.lang
FROM (SELECT DISTINCT emp, skill FROM esl) s
JOIN (SELECT DISTINCT emp, lang FROM esl) l ON l.emp = s.emp
WHERE NOT EXISTS (SELECT 1 FROM esl e WHERE e.emp = s.emp AND e.skill = s.skill AND e.lang = l.lang)
ORDER BY s.emp, s.skill, l.lang;`, true],
  ['c', "BCNF check", "In the extra table `sct(student, course, teacher)`, the rule is `teacher → course`. Return each `teacher` that **violates** it (teaches more than one course).", `SELECT teacher, course FROM sct;`, `CREATE TABLE sct (student VARCHAR(5), course VARCHAR(5), teacher VARCHAR(5), PRIMARY KEY (student, course));
INSERT INTO sct VALUES ('s1', 'DB', 'kim'), ('s2', 'DB', 'kim'), ('s3', 'OS', 'kim'), ('s1', 'OS', 'ray'), ('s2', 'OS', 'ray');`, `SELECT teacher FROM sct GROUP BY teacher HAVING COUNT(DISTINCT course) > 1;`],
],

'denormalization': [
  ['m', "Denormalization means…", ["Removing keys", "Deliberately adding redundancy to speed up reads, accepting extra write work and consistency risk", "Using NoSQL", "Dropping tables"], 1, "A conscious trade-off."],
  ['m', "When should you denormalize?", ["Always", "After measuring a real read bottleneck that indexes and query tuning cannot fix", "Before designing", "Never"], 1, "Normalize first, denormalize with evidence."],
  ['m', "Which is a classic denormalization?", ["Adding an index", "Storing orders.total or customers.order_count", "Adding a foreign key", "Using a view"], 1, "Precomputed aggregates."],
  ['m', "Main risk of denormalized data?", ["Disk usage only", "Copies drifting out of sync (inconsistency)", "Slower reads", "Deadlocks only"], 1, "Every write path must maintain it."],
  ['m', "Ways to keep a denormalized column consistent?", ["Hope", "Same-transaction application updates, triggers, or periodic recomputation/reconciliation jobs", "Indexes", "Views"], 1, "Plus monitoring for drift."],
  ['m', "A materialized summary table (daily_sales) is refreshed…", ["Automatically by MySQL", "By jobs or events you write (MySQL has no native materialized views)", "Never", "By indexes"], 1, "PostgreSQL has REFRESH MATERIALIZED VIEW."],
  ['m', "Counter columns (posts.like_count) under high concurrency…", ["Are free", "Create row-lock hotspots; consider sharded counters or async aggregation", "Need no indexes", "Cannot be updated"], 1, "Many writers on one row serialize."],
  ['m', "Which is NOT denormalization?", ["Copying customer_name into orders", "Snapshotting the shipping address at order time", "Storing comment_count on posts", "Storing city in a zips lookup table"], 3, "That is normalization; a snapshot is a different fact (historical)."],
  ['m', "A covering index is sometimes called ‘denormalization inside the index’ because…", ["It is a table", "It duplicates column values in the index so queries avoid the base table; the engine keeps it consistent", "It is a view", "It stores JSON"], 1, "Consistency is automatic."],
  ['m', "Read replicas vs denormalization:", ["Same thing", "Replicas scale read throughput without changing the schema; denormalization reduces work per query", "Replicas remove joins", "Neither helps reads"], 1, "Different tools."],
  ['m', "Caching (Redis) instead of denormalizing in the database…", ["Never works", "Keeps the schema normalized while serving hot reads; needs invalidation", "Is always better", "Is the same"], 1, "Trade-offs again."],
  ['m', "Star schemas in warehouses are…", ["Fully normalized", "Denormalized dimensions around fact tables for analytics", "4NF", "Key-value"], 1, "OLAP workload."],
  ['m', "A trigger maintaining orders.total on each order_items change…", ["Has no cost", "Adds work and locking to every line write, and is invisible to application developers", "Runs once a day", "Replaces indexes"], 1, "Document triggers well."],
  ['m', "Which signals over-denormalization?", ["Few tables", "Frequent data fixes, reconciliation scripts and bugs where values disagree", "Fast reads", "Small indexes"], 1, "Costs exceed benefits."],
  ['m', "Storing JSON blobs of related data on the parent row is…", ["Normalization", "A form of denormalization (embedding), fast to read whole, hard to query and update partially", "Always wrong", "Required"], 1, "Document-model trade-off."],
  ['m', "Generated (computed) columns differ from manual denormalization because…", ["They are slower", "The server computes them from the same row, so they cannot drift", "They store other tables’ data", "They need triggers"], 1, "Same-row expressions only."],
  ['m', "Before denormalizing a slow join, try…", ["Removing foreign keys", "EXPLAIN, proper indexes on join/filter columns, covering indexes, query rewrite", "Bigger server only", "NoSQL"], 1, "Cheaper fixes first."],
  ['m', "A reconciliation job typically…", ["Deletes data", "Recomputes the derived value and reports/fixes differences", "Adds indexes", "Locks tables forever"], 1, "Safety net for drift."],
  ['m', "Copying `product_name` into order_items as an invoice snapshot is…", ["A bug", "Correct when the business needs the name as sold, even if the product is renamed", "Normalization", "1NF violation"], 1, "Historical facts."],
  ['m', "Which write pattern suits a denormalized aggregate best?", ["Many concurrent writers on one hot row", "Append-only events aggregated asynchronously into summaries", "Random updates", "No writes"], 1, "Avoid contention."],
  ['o', `CREATE TABLE cust_stats (customer_id INT PRIMARY KEY, order_count INT);
INSERT INTO cust_stats SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;
INSERT INTO orders VALUES (109, 1, '2025-09-01 10:00:00', 'pending');
SELECT s.order_count, (SELECT COUNT(*) FROM orders WHERE customer_id = 1)
FROM cust_stats s WHERE customer_id = 1;`, ["3, 4", "4, 4", "3, 3", "4, 3"], 0, "The cached count drifted because the insert did not maintain it."],
  ['o', `CREATE TABLE cust_stats (customer_id INT PRIMARY KEY, order_count INT);
INSERT INTO cust_stats SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;
CREATE TRIGGER trg_ins AFTER INSERT ON orders FOR EACH ROW
  UPDATE cust_stats SET order_count = order_count + 1 WHERE customer_id = NEW.customer_id;
INSERT INTO orders VALUES (109, 1, '2025-09-01 10:00:00', 'pending');
SELECT order_count FROM cust_stats WHERE customer_id = 1;`, ["3", "4", "5", "NULL"], 1, "A trigger keeps the counter in sync with every insert."],
  ['o', `CREATE TABLE daily (day DATE PRIMARY KEY, revenue DECIMAL(12,2));
INSERT INTO daily
SELECT DATE(o.ordered_at), SUM(oi.qty * oi.unit_price)
FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY DATE(o.ordered_at);
SELECT COUNT(*), SUM(revenue) FROM daily;`, ["7, 2823.7", "8, 3072.7", "7, 3072.7", "8, 2823.7"], 0, "A summary table: one row per day, ready for dashboards."],
  ['o', `CREATE TABLE ord2 AS SELECT o.*, c.name AS customer_name FROM orders o JOIN customers c ON c.id = o.customer_id;
UPDATE customers SET name = 'Ada King' WHERE id = 1;
SELECT COUNT(*) FROM ord2 WHERE customer_name = 'Ada Lovelace';`, ["0", "3", "1", "8"], 1, "The copied name did not follow the rename: 3 stale copies."],
  ['o', `CREATE TABLE ord2 AS SELECT o.*, c.name AS customer_name FROM orders o JOIN customers c ON c.id = o.customer_id;
UPDATE customers SET name = 'Ada King' WHERE id = 1;
SELECT COUNT(*) FROM ord2 o JOIN customers c ON c.id = o.customer_id WHERE o.customer_name <> c.name;`, ["0", "3", "8", "1"], 1, "A reconciliation query finds drifted copies."],
  ['o', `CREATE TABLE p2 (id INT PRIMARY KEY, price DECIMAL(10,2), qty INT,
  value DECIMAL(12,2) GENERATED ALWAYS AS (price * qty) STORED);
INSERT INTO p2 (id, price, qty) VALUES (1, 10.00, 3);
UPDATE p2 SET qty = 5 WHERE id = 1;
SELECT value FROM p2;`, ["30", "50", "NULL", "15"], 1, "A generated column is recomputed by the server: it cannot drift."],
  ['o', `SELECT o.id, (SELECT SUM(qty * unit_price) FROM order_items WHERE order_id = o.id) AS total
FROM orders o WHERE o.id = 103;`, ["103, 683", "103, 658", "103, 25", "103, NULL"], 0, "Normalized: compute the total on read (cheap with an index on order_items.order_id)."],
  ['o', `CREATE TABLE ev (post_id INT, liked_at TEXT);
INSERT INTO ev VALUES (1, 'a'), (1, 'b'), (2, 'c'), (1, 'd');
CREATE TABLE like_counts AS SELECT post_id, COUNT(*) AS n FROM ev GROUP BY post_id;
SELECT n FROM like_counts WHERE post_id = 1;`, ["3", "4", "1", "2"], 0, "Append events, aggregate asynchronously: no hot counter row."],
  ['o', `CREATE TABLE ordersnap (order_id INT PRIMARY KEY, ship_city VARCHAR(20));
INSERT INTO ordersnap SELECT o.id, c.city FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.id = 101;
UPDATE customers SET city = 'Cambridge' WHERE id = 1;
SELECT ship_city FROM ordersnap WHERE order_id = 101;`, ["London", "Cambridge", "NULL", "(no rows)"], 0, "A snapshot keeps the historical fact: the order shipped to London."],
  ['o', `CREATE TABLE totals (order_id INT PRIMARY KEY, total DECIMAL(10,2));
INSERT INTO totals SELECT order_id, SUM(qty * unit_price) FROM order_items GROUP BY order_id;
UPDATE order_items SET qty = qty + 1 WHERE order_id = 102 AND product_id = 6;
UPDATE totals SET total = (SELECT SUM(qty * unit_price) FROM order_items WHERE order_id = 102) WHERE order_id = 102;
SELECT total FROM totals WHERE order_id = 102;`, ["156.5", "169", "12.5", "144"], 1, "Maintained in the same unit of work: 156.50 + 12.50."],
  ['o', `SELECT COUNT(*) FROM (
  SELECT p.category, SUM(oi.qty * oi.unit_price) AS rev
  FROM order_items oi JOIN products p ON p.id = oi.product_id
  GROUP BY p.category
) t;`, ["4", "7", "14", "1"], 0, "A small aggregate like this is cheap to compute: no need to denormalize it at this size."],
  ['o', `CREATE TABLE posts (id INT PRIMARY KEY, comments INT DEFAULT 0);
INSERT INTO posts (id) VALUES (1);
UPDATE posts SET comments = comments + 1 WHERE id = 1;
UPDATE posts SET comments = comments + 1 WHERE id = 1;
UPDATE posts SET comments = comments - 1 WHERE id = 1;
SELECT comments FROM posts;`, ["1", "2", "3", "0"], 0, "Atomic relative updates (x = x + 1) keep counters correct under concurrency, unlike read-modify-write in the app."],
  ['t', "What is denormalization and when is it justified?", "Denormalization deliberately stores redundant or derived data (copied columns, precomputed aggregates, embedded documents, summary tables) to make reads faster or simpler, at the cost of extra writes and the risk of inconsistency.\nIt is justified when a measured read path is too slow or expensive after indexes, query rewrites and caching were tried, reads vastly outnumber writes, and you can define and implement a reliable maintenance and reconciliation strategy."],
  ['t', "Describe four techniques for keeping denormalized data consistent, with pros and cons.", "1. Application code updates both copies in the same transaction: explicit, testable; every write path must remember it. 2. Triggers: automatic for all clients; hidden logic, extra locking, harder to debug, not fired by cascades in MySQL. 3. Asynchronous recomputation (events/queues, CDC from the binlog, scheduled jobs): no write-path cost, scales; eventually consistent. 4. Generated columns: server-maintained and exact, but only for same-row deterministic expressions.\nAdd reconciliation queries and alerts for drift in any case."],
  ['t', "Why are hot counter rows (like counts) a concurrency problem, and how do you avoid them?", "UPDATE posts SET likes = likes + 1 takes an exclusive row lock until commit; thousands of concurrent likes on one post serialize on that lock, causing waits and deadlocks with other updates to the row.\nAlternatives: insert like events and aggregate asynchronously; shard the counter into N rows (post_id, slot) and sum them on read; buffer increments in Redis and flush periodically; keep the counter in a separate narrow table so other columns are not locked."],
  ['t', "MySQL has no materialized views. How do you implement one?", "Create a summary table with the needed grain and indexes, fill it with INSERT … SELECT, and refresh it: fully (rebuild into a new table and swap with RENAME TABLE atomically), incrementally (upsert changed groups using a watermark such as updated_at or new ids), or continuously via triggers or CDC.\nTrack the last refresh time so consumers know staleness, and reconcile periodically against the base tables."],
  ['t', "Distinguish a historical snapshot from harmful redundancy.", "A snapshot records a fact as it was at a moment: the price paid, the shipping address used, the tax rate applied. It must not change when the source changes later, so it is not a copy that needs syncing; it is a separate fact (often legally required).\nHarmful redundancy is a copy meant to always equal the source (current customer name on every order). It must be kept in sync, and drift is a bug. Naming helps: ship_to_city vs customer_city."],
  ['t', "What should you try before denormalizing a slow query?", "Read the plan (EXPLAIN ANALYZE): add or fix indexes on filter, join and sort columns; use composite and covering indexes; make predicates sargable; remove N+1 query patterns; paginate with keysets; aggregate before joining; update statistics.\nThen consider caching results, read replicas, or partitioning. Denormalize only when the remaining cost is inherent to the normalized shape and the read path matters enough."],
  ['t', "How do OLTP and OLAP workloads differ in their attitude to normalization?", "OLTP has many small concurrent read/write transactions touching few rows; normalization keeps writes cheap, avoids anomalies and makes constraints enforceable. OLAP has few large read-mostly scans and aggregations; denormalized star schemas reduce joins, and data is loaded by controlled ETL, so update anomalies matter less.\nMany systems keep a normalized OLTP database and feed a denormalized warehouse or summary tables from it."],
  ['t', "What are the risks of using triggers for denormalization in MySQL?", "Triggers run inside the writing transaction, adding latency and locks to every insert/update/delete; they are invisible to application developers and easy to forget during data fixes; bulk operations fire them per row; cascaded foreign-key actions do not fire triggers in MySQL, so counts can drift; and errors inside triggers abort the original statement.\nUse them sparingly, document them, test them, and keep reconciliation jobs."],
  ['t', "How would you design order totals for an e-commerce system?", "While an order is editable (cart), compute totals on read from lines. When the order is placed, compute and store subtotal, discounts, tax and total on the order as an immutable snapshot in the same transaction as the lines; lines also store unit_price and tax.\nAfter placement, lines change only through explicit flows (refund, adjustment) that create new records and recompute in the same transaction. A nightly reconciliation compares stored totals with lines."],
  ['t', "Explain how embedding related data (JSON) is a form of denormalization and when it fits.", "Embedding stores child data inside the parent row (an order with its lines as a JSON array). Reading the whole aggregate is one row fetch with no joins, which suits documents read and written as a unit.\nIt breaks down when children are queried across parents (all lines with product 5), updated individually, referenced by other tables, or need constraints. In MySQL you can combine: normalized tables as the source of truth plus a JSON snapshot for fast display, or JSON with generated columns and indexes for a few query paths."],
  ['c', "Build a summary table", "Return per **category**: `category`, `orders` (number of distinct non-cancelled orders containing it) and `revenue` (sum of qty × unit_price on non-cancelled orders), ordered by revenue descending.", `SELECT p.category, SUM(oi.qty * oi.unit_price) AS revenue
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.category;`, '', `SELECT p.category,
       COUNT(DISTINCT oi.order_id) AS orders,
       SUM(oi.qty * oi.unit_price) AS revenue
FROM order_items oi
JOIN products p ON p.id = oi.product_id
JOIN orders o ON o.id = oi.order_id
WHERE o.status <> 'cancelled'
GROUP BY p.category
ORDER BY revenue DESC;`, true],
  ['c', "Reconcile counters", "The extra table `cust_stats(customer_id, order_count)` caches order counts. Return `customer_id`, `cached` and `actual` for customers whose cached count is **wrong**.", `SELECT customer_id, order_count AS cached FROM cust_stats;`, `CREATE TABLE cust_stats (customer_id INT PRIMARY KEY, order_count INT);
INSERT INTO cust_stats VALUES (1, 3), (2, 1), (3, 1), (4, 2), (5, 1);`, `SELECT s.customer_id, s.order_count AS cached, COUNT(o.id) AS actual
FROM cust_stats s
LEFT JOIN orders o ON o.customer_id = s.customer_id
GROUP BY s.customer_id, s.order_count
HAVING s.order_count <> COUNT(o.id);`],
  ['c', "Snapshot at order time", "Return order `id`, the customer’s `name` and the customer’s **current** `city` as `ship_city` for all **paid** orders, ordered by id (this is what a snapshot table would capture at payment time).", `SELECT id FROM orders WHERE status = 'paid' ORDER BY id;`, '', `SELECT o.id, c.name, c.city AS ship_city
FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid'
ORDER BY o.id;`, true],
],
};
