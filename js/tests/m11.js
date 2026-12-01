export default {
'sql-vs-nosql': [
  ['m', "A defining feature of relational (SQL) databases is…", ["No schema", "Tables with a declared schema, joins and (usually) ACID transactions", "Only key-value access", "No query language"], 1, "Schema-on-write."],
  ['m', "‘Schema-on-read’ (typical of document stores) means…", ["No data types at all", "The database accepts varied documents; the application interprets structure when reading", "Schemas are in indexes", "Reads are faster always"], 1, "Flexibility moves validation to the app."],
  ['m', "Which is a common reason teams pick a NoSQL store?", ["Need for complex joins", "Very high write throughput with simple access patterns, flexible data, or easy horizontal scaling", "Strict referential integrity", "Ad-hoc reporting"], 1, "Fit to workload."],
  ['m', "Horizontal scaling (sharding) means…", ["Bigger server", "Distributing data across many servers by a partition key", "More indexes", "More replicas only"], 1, "Vertical scaling = bigger machine."],
  ['m', "Do relational databases scale horizontally?", ["Never", "Yes, with read replicas, sharding (e.g. Vitess for MySQL) or distributed SQL (CockroachDB, TiDB, Spanner)", "Only PostgreSQL", "Only with NoSQL"], 1, "Harder than in some NoSQL designs, but possible."],
  ['m', "Do NoSQL databases support transactions?", ["Never", "Many do in some form: MongoDB multi-document transactions, DynamoDB TransactWriteItems, but often with limits", "Always fully ACID", "Only Redis"], 1, "Check scope and cost."],
  ['m', "Which workload strongly favours SQL?", ["Session cache", "Complex queries across related data, reporting and strong integrity (finance, orders)", "IoT telemetry ingest only", "Leaderboards only"], 1, "Joins and constraints."],
  ['m', "Denormalization in document databases is…", ["Forbidden", "Common: related data is embedded to serve reads in one lookup", "Automatic", "Only for indexes"], 1, "Model around queries."],
  ['m', "BASE stands for…", ["Basic Availability, Soft state, Eventual consistency", "Binary Atomic Storage Engine", "Balanced Access Scaling Engine", "Backup And Snapshot Engine"], 0, "Contrast with ACID."],
  ['m', "Eventual consistency means…", ["Data is never consistent", "Replicas converge if writes stop; reads may be stale meanwhile", "Strong consistency", "Consistency after restart"], 1, "Trade-off for availability and latency."],
  ['m', "Query flexibility: which is easier for ad-hoc questions you did not plan for?", ["Key-value store", "Relational database with SQL", "Wide-column store", "Cache"], 1, "SQL answers new questions without redesign."],
  ['m', "In DynamoDB-style design, you start by…", ["Normalizing", "Listing access patterns and designing keys/indexes for them", "Writing reports", "Creating foreign keys"], 1, "Query-first modelling."],
  ['m', "Polyglot persistence means…", ["One database for all", "Using different databases for different needs within one system", "Multiple SQL dialects", "Sharding"], 1, "e.g. MySQL + Redis + Elasticsearch."],
  ['m', "A risk of schema-less storage is…", ["Faster development", "Inconsistent document shapes over time and validation scattered across code", "Too many joins", "Rigid schemas"], 1, "Many teams add schema validation."],
  ['m', "Modern relational databases also support…", ["Only tables", "JSON columns and document-style queries (MySQL JSON, PostgreSQL JSONB)", "No indexes", "Only SQL-92"], 1, "Lines are blurring."],
  ['m', "Which is NOT typically a NoSQL category?", ["Document", "Key-value", "Wide-column", "Relational"], 3, "Graph is the fourth common one."],
  ['m', "‘NoSQL’ is best read as…", ["No SQL ever", "Not only SQL: non-relational models, some with SQL-like languages", "A product name", "A MySQL feature"], 1, "Cassandra has CQL, for example."],
  ['m', "Joins in most NoSQL systems are…", ["Faster than SQL", "Limited or absent; the application or pre-joined (embedded) data covers them", "Required", "Automatic"], 1, "MongoDB $lookup exists but is not the main pattern."],
  ['m', "A startup with evolving requirements and relational data should usually start with…", ["Five databases", "A relational database (it handles changing questions well) and add specialized stores when a need appears", "Only a cache", "A graph database"], 1, "Boring technology is a feature."],
  ['m', "Which statement about performance is fair?", ["NoSQL is always faster", "Each model is fast for the access patterns it is designed for; mismatched patterns are slow in any system", "SQL is always faster", "They are identical"], 1, "Model to workload."],
  ['o', `-- Relational: one fact, one place; a join assembles the view
SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id = 1 GROUP BY c.name;`, ["Ada Lovelace, 3", "Ada Lovelace, 1", "Ada Lovelace, 5", "(no rows)"], 0, "The customer is stored once; orders reference it."],
  ['o', `-- Document style: the customer's name is embedded in every order document
CREATE TABLE order_docs (id INT PRIMARY KEY, doc JSON);
INSERT INTO order_docs SELECT o.id, JSON_OBJECT('customer', c.name, 'status', o.status)
FROM orders o JOIN customers c ON c.id = o.customer_id;
SELECT COUNT(*) FROM order_docs WHERE doc->>'$.customer' = 'Ada Lovelace';`, ["1", "3", "8", "0"], 1, "Three documents each carry a copy of Ada’s name."],
  ['o', `CREATE TABLE order_docs (id INT PRIMARY KEY, doc JSON);
INSERT INTO order_docs SELECT o.id, JSON_OBJECT('customer', c.name) FROM orders o JOIN customers c ON c.id = o.customer_id;
UPDATE customers SET name = 'Ada King' WHERE id = 1;
SELECT COUNT(*) FROM order_docs WHERE doc->>'$.customer' = 'Ada King';`, ["0", "3", "1", "8"], 0, "Embedded copies do not follow the rename: the update must touch every document."],
  ['o', `-- Key-value access: get by key
CREATE TABLE kv (k VARCHAR(50) PRIMARY KEY, v TEXT);
INSERT INTO kv VALUES ('session:42', 'user=7'), ('session:43', 'user=9');
SELECT v FROM kv WHERE k = 'session:43';`, ["user=9", "user=7", "(no rows)", "session:43"], 0, "A primary-key lookup: the only query a pure key-value store guarantees to be fast."],
  ['o', `CREATE TABLE kv (k VARCHAR(50) PRIMARY KEY, v TEXT);
INSERT INTO kv VALUES ('session:42', 'user=7'), ('session:43', 'user=9'), ('cart:7', '3 items');
SELECT COUNT(*) FROM kv WHERE v LIKE 'user=%';`, ["2", "3", "1", "0"], 0, "Querying by value means scanning everything: a key-value store is not built for it."],
  ['o', `-- Ad-hoc question nobody planned for: revenue by customer city
SELECT c.city, SUM(oi.qty * oi.unit_price) AS rev
FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.city ORDER BY rev DESC LIMIT 1;`, ["London, 1279.3", "New York, 755", "Hampton, 787.9", "London, 1030.3"], 0, "SQL answers new questions over normalized data: Ada and Alan’s orders in London."],
  ['o', `-- Eventual consistency, simulated: replica lags the primary by one write
CREATE TABLE primary_t (id INT PRIMARY KEY, v INT);
CREATE TABLE replica_t (id INT PRIMARY KEY, v INT);
INSERT INTO primary_t VALUES (1, 1); INSERT INTO replica_t VALUES (1, 1);
UPDATE primary_t SET v = 2 WHERE id = 1;
SELECT (SELECT v FROM primary_t), (SELECT v FROM replica_t);`, ["2, 1", "2, 2", "1, 1", "1, 2"], 0, "A read from the lagging replica returns the stale value until replication catches up."],
  ['o', `-- Schema-on-read: documents with different shapes
CREATE TABLE events (id INT PRIMARY KEY, doc JSON);
INSERT INTO events VALUES (1, '{"type": "click", "x": 10}'), (2, '{"type": "view"}'), (3, '{"kind": "click"}');
SELECT COUNT(*) FROM events WHERE doc->>'$.type' = 'click';`, ["1", "2", "3", "0"], 0, "Event 3 used 'kind' instead of 'type': schema drift silently hides it."],
  ['o', `-- Schema-on-write rejects bad shapes up front
CREATE TABLE events2 (id INT PRIMARY KEY, type VARCHAR(10) NOT NULL);
INSERT INTO events2 VALUES (1, 'click'), (2, 'view');
SELECT COUNT(*) FROM events2 WHERE type = 'click';`, ["1", "2", "0", "3"], 0, "A declared NOT NULL column forces every row to have a type."],
  ['o', `-- Sharding by customer_id: which shard (of 2) holds each customer's orders?
SELECT customer_id % 2 AS shard, COUNT(*) FROM orders GROUP BY shard ORDER BY shard;`, ["0, 3 | 1, 5", "0, 4 | 1, 4", "0, 5 | 1, 3", "1, 8"], 0, "Customers 2 and 4 → shard 0 (3 orders); 1, 3, 5 → shard 1 (5 orders)."],
  ['o', `-- A cross-shard query needs results from every shard
SELECT COUNT(DISTINCT customer_id % 2) FROM orders WHERE status = 'paid';`, ["1", "2", "3", "0"], 1, "Paid orders live on both shards (customers 1, 4, 5), so a scatter-gather query is needed."],
  ['o', `-- One-row-per-aggregate (document) read: an order with its lines in one value
SELECT JSON_LENGTH(JSON_ARRAYAGG(product_id)) FROM order_items WHERE order_id = 106;`, ["3", "1", "14", "2"], 0, "A document store would keep these lines embedded and read them in one lookup."],
  ['t', "Compare relational and NoSQL databases honestly across schema, queries, transactions and scaling.", "Schema: relational enforces structure on write (types, constraints); document stores accept flexible shapes and validate optionally. Queries: SQL handles ad-hoc joins and aggregation; NoSQL systems are optimized for predefined access patterns, with limited joins. Transactions: relational databases offer mature multi-row ACID; NoSQL support ranges from single-item atomicity to limited multi-document transactions.\nScaling: many NoSQL systems partition horizontally by design; relational databases scale up and out with replicas, and sharding requires more effort (Vitess, distributed SQL). Neither is universally better."],
  ['t', "What is the difference between ACID and BASE?", "ACID (atomicity, consistency, isolation, durability) gives each transaction strong guarantees on a single logical database. BASE (basically available, soft state, eventual consistency) describes systems that favour availability and partition tolerance: replicas may temporarily disagree and converge later.\nMost real systems mix them: an ACID primary with eventually consistent read replicas, or a NoSQL store offering tunable consistency (quorum reads) per operation."],
  ['t', "Why do document databases encourage embedding, and what are the trade-offs?", "Embedding related data (an order with its lines, a blog post with its comments) means one read fetches the whole aggregate, with no joins, and atomic updates within one document.\nTrade-offs: duplicated data (customer name in every order) must be updated in many places; documents can grow unbounded; cross-document queries and reporting are harder; and relationships shared by many parents (product catalogue) fit references better. Embed what is read together and owned by the parent; reference what is shared."],
  ['t', "What does ‘model around access patterns’ mean in NoSQL, and how does it differ from relational modelling?", "In key-value and wide-column stores (DynamoDB, Cassandra) you list every query the application will run, then choose partition and sort keys, secondary indexes and denormalized copies so each query hits one partition efficiently. New access patterns may require new tables or backfills.\nRelational modelling starts from the data’s structure and integrity (normal forms); queries, even unforeseen ones, are then expressed with joins and indexes added later. Relational trades some peak performance for flexibility."],
  ['t', "Can relational databases scale to very large workloads? How?", "Yes: vertical scaling goes far (hundreds of cores, terabytes of RAM); read replicas scale reads; caching offloads hot reads; partitioning splits big tables; functional sharding separates domains; horizontal sharding with tools like Vitess (MySQL at YouTube, Slack), or application-level sharding, spreads writes.\nDistributed SQL databases (Spanner, CockroachDB, TiDB, Aurora variants) offer SQL with automatic sharding and replication. The cost is complexity in cross-shard queries and transactions."],
  ['t', "What problems appear when a team picks a NoSQL database for highly relational data?", "Data becomes duplicated across documents to avoid joins, so updates must touch many places and inconsistencies creep in. Integrity rules (unique email, valid references) move into application code and break under concurrency. Ad-hoc reporting needs exports to a warehouse. Access patterns that were not planned need new indexes or data reshaping.\nThe team ends up re-implementing joins and constraints in application code, the features a relational database provides for free."],
  ['t', "How do modern relational databases blur the line with document stores?", "MySQL 8 has a JSON type with path queries, partial updates, JSON_TABLE, generated-column and multi-valued indexes, and the X DevAPI document store. PostgreSQL has JSONB with GIN indexes and rich operators. You can store flexible attributes as JSON while keeping relational integrity for core data.\nConversely, document databases added transactions, schema validation and aggregation pipelines. The choice is now more about operational model, scaling and ecosystem than ‘tables vs documents’."],
  ['t', "What is eventual consistency and how would you design an application to cope with it?", "Writes propagate to replicas asynchronously, so a read may return an older value for a while; if writes stop, all replicas converge. Design techniques: read-your-writes (route a user’s reads to the primary for a short time after they write, or use session tokens), idempotent operations and retries, version numbers or timestamps to detect stale data, conflict resolution rules (last-writer-wins, CRDTs) for multi-primary systems, and UI that tolerates delays (‘processing…’).\nUse strong consistency where correctness demands it (payments, inventory)."],
  ['t', "Why is SQL valuable even in systems that use NoSQL heavily?", "SQL is a widely known declarative language for ad-hoc questions, reporting and analytics; many NoSQL and big-data systems adopted SQL interfaces (Cassandra CQL, Spark SQL, BigQuery, Athena, DynamoDB PartiQL) for that reason. Data from NoSQL operational stores is often exported to SQL warehouses for analysis.\nKnowing SQL well lets engineers inspect data, validate pipelines and answer business questions quickly regardless of the operational database."],
  ['t', "How would you explain to a product manager when to choose a relational database over a NoSQL one?", "Choose relational when data is structured and related (customers, orders, payments), correctness matters (money, inventory), and you will ask new questions you cannot predict; it gives integrity, transactions and flexible queries, and scales further than most products need.\nChoose a NoSQL store when the workload is a narrow, well-known access pattern at huge scale (sessions, feeds, telemetry, caching), data shape varies widely, or you need specialized capabilities (graph traversal, full-text search, very low-latency key access). Often you use both."],
  ['c', "Ad-hoc report", "Answer a question nobody designed the schema for: return each product `category` with the number of **distinct customers** who bought it as `customers`, ordered by customers descending then category.", `SELECT category FROM products;`, '', `SELECT p.category, COUNT(DISTINCT o.customer_id) AS customers
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders o ON o.id = oi.order_id
GROUP BY p.category
ORDER BY customers DESC, p.category;`, true],
  ['c', "Find schema drift", "The extra table `events(id, doc JSON)` holds event documents. Return the `id`s of documents **missing** the `type` key, ordered.", `SELECT id FROM events ORDER BY id;`, `CREATE TABLE events (id INT PRIMARY KEY, doc JSON);
INSERT INTO events VALUES (1, '{"type": "click"}'), (2, '{"kind": "click"}'), (3, '{"type": "view"}'), (4, '{"Type": "view"}');`, `SELECT id FROM events WHERE JSON_EXTRACT(doc, '$.type') IS NULL ORDER BY id;`, true],
  ['c', "Build documents from tables", "Return one row per order with `id` and `items` = the number of lines, and `customer` = the customer name, as a document store would embed them, ordered by id.", `SELECT id FROM orders ORDER BY id;`, '', `SELECT o.id, COUNT(oi.product_id) AS items, c.name AS customer
FROM orders o
JOIN customers c ON c.id = o.customer_id
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, c.name
ORDER BY o.id;`, true],
],

'nosql-types': [
  ['m', "Redis is primarily a…", ["Graph database", "In-memory key-value / data-structure store", "Wide-column store", "Relational database"], 1, "Strings, hashes, lists, sets, sorted sets, streams."],
  ['m', "MongoDB is a…", ["Key-value store", "Document database storing BSON (JSON-like) documents", "Graph database", "Column store"], 1, "Collections of documents."],
  ['m', "Cassandra is a…", ["Document store", "Wide-column (partitioned row) store designed for high write throughput across many nodes", "Graph DB", "Relational DB"], 1, "Partition key + clustering columns."],
  ['m', "Neo4j is a…", ["Key-value store", "Graph database with nodes, relationships and the Cypher query language", "Column store", "Search engine"], 1, "Traversals are first-class."],
  ['m', "Which store fits a session cache with expiry?", ["Neo4j", "Redis (key-value with TTL)", "Cassandra", "A data warehouse"], 1, "SET key value EX 3600."],
  ['m', "Which fits ‘friends of friends who like X’ queries?", ["Key-value", "Graph database", "Wide-column", "Spreadsheet"], 1, "Multi-hop traversals."],
  ['m', "Which fits append-heavy time series per device at massive scale?", ["Graph DB", "Wide-column store (partition by device and time bucket) or a time-series DB", "Key-value only", "Document store only"], 1, "Writes spread across partitions."],
  ['m', "Elasticsearch / OpenSearch are best described as…", ["Primary transactional stores", "Search engines with inverted indexes for full-text search and analytics", "Graph databases", "Caches"], 1, "Usually fed from a primary DB."],
  ['m', "In Cassandra, the **partition key**…", ["Sorts rows", "Decides which nodes store the row; queries should specify it", "Is optional", "Is the same as a foreign key"], 1, "Clustering columns order rows within the partition."],
  ['m', "A Redis sorted set is ideal for…", ["Joins", "Leaderboards (score-ordered members with range queries)", "Full-text search", "Transactions across keys only"], 1, "ZADD, ZRANGE."],
  ['m', "DynamoDB’s data model is…", ["Relational", "Key-value / document with partition key and optional sort key, plus secondary indexes", "Graph", "Columnar warehouse"], 1, "Single-table design is common."],
  ['m', "Which is a column-oriented analytical store (not a wide-column OLTP store)?", ["Cassandra", "ClickHouse / BigQuery / Redshift", "Redis", "MongoDB"], 1, "Columnar storage for scans and aggregates."],
  ['m', "A document database index on a nested field allows…", ["Nothing", "Efficient queries filtering by that field across documents", "Joins", "Transactions"], 1, "Like relational secondary indexes."],
  ['m', "Graph databases store relationships as…", ["Foreign keys only", "First-class edges with direct pointers (index-free adjacency in Neo4j)", "JSON arrays", "Strings"], 1, "Traversal cost depends on neighbourhood, not table size."],
  ['m', "Which is a weakness of key-value stores?", ["Fast lookups", "No queries by value or ranges unless the key design or extra indexes support them", "Simplicity", "Low latency"], 1, "Design keys carefully."],
  ['m', "Wide-column stores typically discourage…", ["Writes", "Queries that do not include the partition key (full cluster scans)", "Denormalization", "Time series"], 1, "Model one table per query."],
  ['m', "MongoDB’s aggregation pipeline is roughly comparable to…", ["SQL DDL", "SQL SELECT with WHERE/GROUP BY/ORDER BY stages ($match, $group, $sort, $lookup)", "Triggers", "Stored procedures"], 1, "Stage-based processing."],
  ['m', "Which can replace a recursive CTE for deep hierarchy/graph queries at scale?", ["Redis strings", "A graph database", "Cassandra", "A CSV file"], 1, "Variable-length path queries are native."],
  ['m', "TTL (time to live) features are common in…", ["Only SQL", "Key-value and wide-column stores (Redis, Cassandra, DynamoDB)", "Graph DBs only", "None"], 1, "Auto-expiring data."],
  ['m', "Which model is a natural fit for product catalogues with varied attributes?", ["Graph", "Document (or relational with JSON attributes)", "Key-value only", "Time-series"], 1, "Each product document can differ."],
  ['o', `-- Key-value: a cache table keyed by string
CREATE TABLE cache (k VARCHAR(40) PRIMARY KEY, v TEXT, expires_at DATETIME);
INSERT INTO cache VALUES ('product:4', 'monitor', '2025-01-01 10:00:00'), ('product:5', 'keyboard', '2025-01-01 12:00:00');
SELECT k FROM cache WHERE expires_at > '2025-01-01 11:00:00';`, ["product:5", "product:4", "product:4 | product:5", "(no rows)"], 0, "A TTL-like expiry check: product:4 has expired."],
  ['o', `-- Leaderboard (like a Redis sorted set)
CREATE TABLE scores (player VARCHAR(10) PRIMARY KEY, score INT);
INSERT INTO scores VALUES ('ann', 50), ('bob', 80), ('cid', 65), ('dee', 80);
SELECT player FROM scores ORDER BY score DESC, player LIMIT 2;`, ["bob | dee", "dee | bob", "bob | cid", "ann | cid"], 0, "ZREVRANGE in SQL: top scores first."],
  ['o', `-- Document: product with nested attributes
CREATE TABLE products_doc (id INT PRIMARY KEY, doc JSON);
INSERT INTO products_doc VALUES (4, '{"name": "monitor", "specs": {"size": 27, "hz": 144}}'), (5, '{"name": "keyboard", "specs": {"layout": "ISO"}}');
SELECT id FROM products_doc WHERE JSON_EXTRACT(doc, '$.specs.hz') > 100;`, ["4", "5", "(no rows)", "4 | 5"], 0, "Querying a nested field; documents without it simply do not match."],
  ['o', `-- Wide-column style: partition key (device) + clustering column (ts)
CREATE TABLE readings (device VARCHAR(5), ts INT, temp DECIMAL(4,1), PRIMARY KEY (device, ts));
INSERT INTO readings VALUES ('d1', 1, 20.5), ('d1', 2, 21.0), ('d1', 3, 21.5), ('d2', 1, 18.0);
SELECT temp FROM readings WHERE device = 'd1' AND ts >= 2 ORDER BY ts;`, ["21 | 21.5", "20.5 | 21", "18", "21.5"], 0, "One partition, a range on the clustering column: the efficient query shape."],
  ['o', `CREATE TABLE readings (device VARCHAR(5), ts INT, temp DECIMAL(4,1), PRIMARY KEY (device, ts));
INSERT INTO readings VALUES ('d1', 1, 20.5), ('d1', 2, 21.0), ('d2', 1, 18.0), ('d3', 1, 25.0);
SELECT COUNT(*) FROM readings WHERE temp > 20;`, ["3", "2", "4", "1"], 0, "Filtering without the partition key touches every partition (Cassandra would demand ALLOW FILTERING)."],
  ['o', `-- Graph: who can Ada reach within 2 hops?
CREATE TABLE follows (src VARCHAR(5), dst VARCHAR(5));
INSERT INTO follows VALUES ('ada', 'bob'), ('bob', 'cid'), ('cid', 'dee'), ('ada', 'eve');
WITH RECURSIVE r AS (SELECT dst, 1 AS hops FROM follows WHERE src = 'ada'
  UNION ALL SELECT f.dst, r.hops + 1 FROM follows f JOIN r ON f.src = r.dst WHERE r.hops < 2)
SELECT GROUP_CONCAT(DISTINCT dst ORDER BY dst SEPARATOR ',') FROM r;`, ["bob,cid,eve", "bob,eve", "bob,cid,dee,eve", "cid"], 0, "Graph traversal as a recursive CTE; a graph database makes this its core operation."],
  ['o', `CREATE TABLE follows (src VARCHAR(5), dst VARCHAR(5));
INSERT INTO follows VALUES ('ada', 'bob'), ('bob', 'ada'), ('ada', 'cid'), ('cid', 'dee');
SELECT COUNT(*) FROM follows a JOIN follows b ON a.src = b.dst AND a.dst = b.src;`, ["2", "1", "0", "4"], 0, "Mutual follows: each direction of the ada–bob pair matches."],
  ['o', `-- Inverted index (search engine idea): term -> documents
CREATE TABLE postings (term VARCHAR(20), doc_id INT);
INSERT INTO postings VALUES ('desk', 1), ('lamp', 3), ('desk', 3), ('chair', 2);
SELECT GROUP_CONCAT(doc_id ORDER BY doc_id SEPARATOR ',') FROM postings WHERE term = 'desk';`, ["1,3", "3", "1", "1,2,3"], 0, "Looking up a term returns its posting list."],
  ['o', `CREATE TABLE postings (term VARCHAR(20), doc_id INT);
INSERT INTO postings VALUES ('desk', 1), ('lamp', 3), ('desk', 3), ('chair', 2), ('lamp', 1);
SELECT doc_id FROM postings WHERE term IN ('desk', 'lamp')
GROUP BY doc_id HAVING COUNT(DISTINCT term) = 2 ORDER BY doc_id;`, ["1 | 3", "3", "1", "1 | 2 | 3"], 0, "An AND query intersects posting lists."],
  ['o', `-- Columnar thinking: aggregates read only the needed column
SELECT ROUND(AVG(unit_price), 2) FROM order_items;`, ["178.09", "180.91", "219.48", "126.64"], 0, "A columnar engine would scan just unit_price, not whole rows."],
  ['o', `-- DynamoDB-style single table: PK/SK patterns
CREATE TABLE app (pk VARCHAR(20), sk VARCHAR(30), data VARCHAR(30), PRIMARY KEY (pk, sk));
INSERT INTO app VALUES ('CUST#1', 'PROFILE', 'Ada'), ('CUST#1', 'ORDER#101', 'shipped'), ('CUST#1', 'ORDER#102', 'paid'), ('CUST#2', 'PROFILE', 'Grace');
SELECT COUNT(*) FROM app WHERE pk = 'CUST#1' AND sk LIKE 'ORDER#%';`, ["2", "3", "1", "4"], 0, "Query one partition with a sort-key prefix: a customer’s orders."],
  ['o', `CREATE TABLE app (pk VARCHAR(20), sk VARCHAR(30), data VARCHAR(30), PRIMARY KEY (pk, sk));
INSERT INTO app VALUES ('CUST#1', 'PROFILE', 'Ada'), ('CUST#1', 'ORDER#101', 'shipped'), ('CUST#2', 'ORDER#103', 'shipped');
SELECT COUNT(*) FROM app WHERE data = 'shipped';`, ["2", "1", "3", "0"], 0, "Querying by a non-key attribute needs a scan or a secondary index (GSI) in DynamoDB."],
  ['t', "Describe the four main NoSQL families with an example product and a typical use for each.", "Key-value (Redis, DynamoDB, Memcached): values looked up by key; sessions, caches, rate limits, feature flags. Document (MongoDB, Couchbase, Firestore): JSON-like documents with nested fields and secondary indexes; catalogues, content, user profiles. Wide-column (Cassandra, ScyllaDB, HBase, Bigtable): rows grouped into partitions by a key and sorted by clustering columns, spread across many nodes; time series, event logs, high write throughput. Graph (Neo4j, Amazon Neptune): nodes and relationships with traversal queries; social networks, recommendations, fraud rings, dependency graphs."],
  ['t', "How does data modelling in Cassandra differ from MySQL?", "In Cassandra you design one table per query: choose a partition key that the query always provides (to hit one partition) and clustering columns for the sort order within it, duplicating data across tables as needed. There are no joins, limited secondary indexes and no ad-hoc filtering without the partition key. Writes are cheap and spread across nodes.\nIn MySQL you normalize data once, then serve many queries via joins and indexes, including unplanned ones. Partition sizes, hot partitions and denormalized copies are Cassandra design concerns, while MySQL worries about join and index design."],
  ['t', "When is a graph database a better fit than recursive SQL?", "When the core questions are multi-hop traversals with variable depth over highly connected data, such as ‘people within 3 hops who bought X’, shortest paths, community detection or fraud rings, and these run frequently with low latency. Graph databases store adjacency directly, so traversal cost depends on the local neighbourhood rather than table sizes, and query languages (Cypher, Gremlin) express patterns concisely.\nFor occasional hierarchy queries (org charts, categories), recursive CTEs in MySQL are fine."],
  ['t', "What are Redis’s main data structures and what problems do they solve?", "Strings (cache values, counters with INCR, locks with SET NX EX), hashes (objects with fields), lists (queues, recent items), sets (unique membership, tags, intersections), sorted sets (leaderboards, priority queues, time-ordered indexes), streams (append-only logs with consumer groups), plus bitmaps, HyperLogLog (approximate unique counts) and geospatial indexes.\nAll operations are atomic and in-memory, giving microsecond latency; persistence (RDB/AOF) and replication exist, but Redis is usually a cache or auxiliary store, not the system of record."],
  ['t', "What is single-table design in DynamoDB, and why does it exist?", "Single-table design stores several entity types in one table, using generic partition and sort keys (PK = CUST#1, SK = PROFILE or ORDER#101) so related items share a partition. One Query on the partition key with a sort-key condition retrieves an entity and its related items, emulating a join without joins. Global secondary indexes provide alternative access paths.\nIt exists because DynamoDB charges and scales per request and has no joins, so pre-arranging items for each access pattern minimizes requests. It is harder to evolve and to understand than relational schemas."],
  ['t', "How do search engines like Elasticsearch complement a relational database?", "They build inverted indexes (term → documents) with analyzers (tokenization, stemming, synonyms), enabling fast full-text search, relevance ranking, fuzzy matching, facets and aggregations over text, which B-tree indexes cannot do well.\nThe relational database remains the source of truth; changes are synchronized to the search index (via CDC from the binlog, outbox events or periodic reindexing), and the application queries the search engine for search pages and MySQL for transactional reads and writes. The index is eventually consistent."],
  ['t', "What is the difference between a wide-column store and a columnar analytical database?", "Wide-column stores (Cassandra, HBase) are row-oriented within partitions; ‘wide’ refers to partitions holding many rows/columns; they target high-volume OLTP-style writes and key-based reads.\nColumnar analytical databases (ClickHouse, BigQuery, Redshift, Snowflake) store each column separately, compress it heavily and scan only the columns a query needs, making large aggregations fast; they target OLAP, with batch or streaming ingestion and slower point updates."],
  ['t', "What are the hidden costs of adding a NoSQL store next to MySQL?", "Another system to operate (backups, upgrades, monitoring, security, capacity), data synchronization and consistency between stores (dual writes are unsafe; use CDC or the outbox pattern), different query languages and failure modes for the team to learn, and harder local development and testing.\nAdd a specialized store when its capability (search, caching, graph traversal, massive write throughput) is clearly needed and the relational database cannot meet it with reasonable effort."],
  ['t', "How can MySQL emulate common NoSQL patterns, and where do the emulations break down?", "Key-value: a table with a primary key column (fast lookups, ACID). Documents: JSON columns with generated-column indexes. Graphs: adjacency tables with recursive CTEs. Queues: tables with SELECT … FOR UPDATE SKIP LOCKED. Search: FULLTEXT indexes.\nThey break down at extreme scale or specialized needs: millions of ops/s with sub-millisecond latency (Redis), deep graph analytics, advanced relevance tuning (search engines), or write volumes beyond one primary (wide-column stores)."],
  ['t', "Describe the outbox pattern and why it matters with multiple data stores.", "Writing to MySQL and then publishing to another store (search, cache, message broker) in two steps can fail half-way, leaving them inconsistent. With the outbox pattern, the application writes the business change and an event row into an outbox table in the same MySQL transaction. A separate relay (polling or CDC such as Debezium) reads the outbox and publishes events, retrying until delivered.\nConsumers must be idempotent, because delivery is at-least-once. This gives reliable propagation without distributed transactions."],
  ['c', "Leaderboard with ranks", "The extra table `scores(player, score)` acts like a sorted set. Return `player`, `score` and `place` (RANK by score descending) for the **top 3 places**, ordered by place then player.", `SELECT player, score FROM scores ORDER BY score DESC LIMIT 3;`, `CREATE TABLE scores (player VARCHAR(10) PRIMARY KEY, score INT);
INSERT INTO scores VALUES ('ann', 50), ('bob', 80), ('cid', 65), ('dee', 80), ('eli', 65), ('fay', 10);`, `SELECT player, score, place FROM (
  SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place FROM scores
) t WHERE place <= 3
ORDER BY place, player;`, true],
  ['c', "Two-hop graph query", "The extra table `follows(src, dst)` is a graph. Return the distinct users **exactly two hops** from 'ada' who are **not** followed by her directly (and are not 'ada'), ordered.", `SELECT dst FROM follows WHERE src = 'ada' ORDER BY dst;`, `CREATE TABLE follows (src VARCHAR(5), dst VARCHAR(5));
INSERT INTO follows VALUES ('ada', 'bob'), ('ada', 'cid'), ('bob', 'dee'), ('cid', 'dee'), ('cid', 'eve'), ('bob', 'cid'), ('eve', 'ada');`, `SELECT DISTINCT f2.dst
FROM follows f1 JOIN follows f2 ON f2.src = f1.dst
WHERE f1.src = 'ada' AND f2.dst <> 'ada'
  AND f2.dst NOT IN (SELECT dst FROM follows WHERE src = 'ada')
ORDER BY f2.dst;`, true],
  ['c', "Partition query", "The extra table `readings(device, ts, temp)` is partitioned by device. Return the **latest** reading’s `ts` and `temp` for device **'d2'**.", `SELECT ts, temp FROM readings ORDER BY ts DESC LIMIT 1;`, `CREATE TABLE readings (device VARCHAR(5), ts INT, temp DECIMAL(4,1), PRIMARY KEY (device, ts));
INSERT INTO readings VALUES ('d1', 1, 20.5), ('d1', 9, 22.0), ('d2', 3, 18.0), ('d2', 5, 18.5), ('d3', 7, 25.0);`, `SELECT ts, temp FROM readings WHERE device = 'd2' ORDER BY ts DESC LIMIT 1;`],
],

'choosing-database': [
  ['m', "The CAP theorem says that during a network partition a distributed system must choose between…", ["Speed and cost", "Consistency and availability", "SQL and NoSQL", "Reads and writes"], 1, "Partition tolerance is not optional in practice."],
  ['m', "PACELC extends CAP by noting that, even without partitions, systems trade…", ["Cost vs features", "Latency vs consistency", "SQL vs NoSQL", "Reads vs writes"], 1, "Else: Latency or Consistency."],
  ['m', "The first step in choosing a database should be…", ["Picking the trendiest", "Understanding access patterns, data relationships, consistency needs, scale and team skills", "Benchmarking random queries", "Choosing a cloud"], 1, "Requirements first."],
  ['m', "Which requirement points strongly to a relational database?", ["Simple key lookups at huge scale", "Multi-entity transactions with strict integrity (money movement)", "Full-text relevance search", "Graph traversals"], 1, "ACID across rows and tables."],
  ['m', "Which requirement points to a search engine?", ["Joins", "Typo-tolerant full-text search with relevance ranking and facets", "Ledgers", "Caching"], 1, "Inverted indexes and analyzers."],
  ['m', "A read-heavy product page with slow-changing data suggests adding…", ["A graph DB", "A cache (Redis/CDN) in front of the primary database", "Another relational DB", "A time-series DB"], 1, "Mind invalidation."],
  ['m', "Operational maturity matters because…", ["It does not", "Backups, monitoring, upgrades, failover and team expertise decide how reliably the database runs", "It affects SQL syntax", "Only for NoSQL"], 1, "Day-2 operations."],
  ['m', "A strongly consistent system (CP) during a partition…", ["Serves stale data", "Refuses some requests to avoid inconsistent answers", "Loses data", "Ignores the partition"], 1, "Availability is sacrificed."],
  ['m', "An AP system during a partition…", ["Refuses all writes", "Keeps serving requests, possibly returning stale data or accepting conflicting writes", "Is always consistent", "Shuts down"], 1, "Reconciles later."],
  ['m', "A single-primary MySQL with async replicas is…", ["Fully AP", "Consistent on the primary; replicas may serve stale reads; failover can lose the last async writes", "Multi-primary", "Eventually consistent on the primary"], 1, "Semi-sync or Group Replication reduce loss."],
  ['m', "Which is a sign you have outgrown a single MySQL primary for writes?", ["Slow reports", "Sustained write load that saturates the primary even after tuning, with no room for vertical scaling", "Many tables", "Many users"], 1, "Then shard, split services or move workloads."],
  ['m', "Polyglot persistence’s main cost is…", ["Licensing only", "Operational complexity and keeping data in sync across stores", "Slower queries", "Fewer features"], 1, "Each store is a system to run."],
  ['m', "Which database is a good default for a new transactional web app?", ["A graph DB", "A mainstream relational database such as MySQL or PostgreSQL", "Redis as primary store", "A data warehouse"], 1, "Proven, flexible, well understood."],
  ['m', "Analytical queries over billions of rows usually belong in…", ["The OLTP primary", "A data warehouse / columnar store fed from operational databases", "Redis", "A graph DB"], 1, "Separate OLTP and OLAP."],
  ['m', "Managed cloud databases (RDS, Cloud SQL, Aurora) mainly save…", ["SQL learning", "Operational work: backups, patching, failover, monitoring", "All costs", "Schema design"], 1, "Still need tuning and design."],
  ['m', "Which question helps decide between MySQL and DynamoDB?", ["Which is cooler?", "Will we need ad-hoc queries and joins, or are access patterns fixed and simple at very large scale?", "Which has more stars?", "Which uses JSON?"], 1, "Flexibility vs predictable scale."],
  ['m', "Linearizability means…", ["Fast linear scans", "Every operation appears to take effect atomically at one point in time, and reads see the latest write", "Linear growth", "Single-threaded"], 1, "The C in CAP."],
  ['m', "Quorum reads/writes (R + W > N) in Dynamo-style stores provide…", ["No consistency", "Overlap between read and write replicas so reads see the latest acknowledged write (absent failures)", "Faster writes", "Transactions"], 1, "Tunable consistency."],
  ['m', "Which is a valid reason to choose PostgreSQL over MySQL (or vice versa)?", ["Random choice", "Specific features/extensions (e.g. PostGIS, advanced indexing) or team/ecosystem expertise and tooling", "Name length", "None"], 1, "Both are excellent general-purpose choices."],
  ['m', "Before introducing a new database to fix performance, you should…", ["Do it immediately", "Measure, tune queries/indexes/caching on the existing database, and confirm the bottleneck", "Delete indexes", "Add more columns"], 1, "Avoid accidental complexity."],
  ['o', `-- Requirements matrix: score each option (higher is better)
CREATE TABLE fit (db VARCHAR(10), integrity INT, adhoc INT, scale INT);
INSERT INTO fit VALUES ('mysql', 5, 5, 3), ('dynamo', 2, 1, 5), ('mongo', 3, 3, 4);
SELECT db FROM fit ORDER BY integrity * 3 + adhoc * 2 + scale DESC LIMIT 1;`, ["mysql", "dynamo", "mongo", "(no rows)"], 0, "Weighted for integrity and ad-hoc queries: 15 + 10 + 3 = 28 for MySQL."],
  ['o', `CREATE TABLE fit (db VARCHAR(10), integrity INT, adhoc INT, scale INT);
INSERT INTO fit VALUES ('mysql', 5, 5, 3), ('dynamo', 2, 1, 5), ('mongo', 3, 3, 4);
SELECT db FROM fit ORDER BY integrity + adhoc + scale * 4 DESC LIMIT 1;`, ["mysql", "dynamo", "mongo", "(no rows)"], 1, "With scale weighted ×4, DynamoDB edges ahead: 2 + 1 + 20 = 23 vs MySQL 5 + 5 + 12 = 22. Weights encode priorities, so agree on them first."],
  ['o', `-- Quorum check: N replicas, W write acks, R read replicas
CREATE TABLE configs (name VARCHAR(10), n INT, w INT, r INT);
INSERT INTO configs VALUES ('strong', 3, 2, 2), ('fast', 3, 1, 1), ('writeall', 3, 3, 1);
SELECT name FROM configs WHERE r + w > n ORDER BY name;`, ["strong | writeall", "fast", "strong", "fast | strong | writeall"], 0, "R + W > N guarantees overlapping replicas."],
  ['o', `-- Replica lag: which replicas may serve stale reads (lag > 1 s)?
CREATE TABLE replicas (name VARCHAR(10), lag_ms INT);
INSERT INTO replicas VALUES ('r1', 20), ('r2', 4500), ('r3', 900);
SELECT name FROM replicas WHERE lag_ms > 1000;`, ["r2", "r2 | r3", "r1", "(no rows)"], 0, "Route read-your-writes traffic to the primary or to replicas below a lag threshold."],
  ['o', `-- Workload profile: read/write ratio
CREATE TABLE stats (op VARCHAR(10), n INT);
INSERT INTO stats VALUES ('read', 95000), ('write', 5000);
SELECT ROUND(100.0 * n / (SELECT SUM(n) FROM stats), 0) FROM stats WHERE op = 'read';`, ["95", "5", "50", "100"], 0, "A 95% read workload: replicas and caching are the first levers."],
  ['o', `-- Capacity: rows per day and growth over a year
SELECT 2000000 * 365;`, ["730000000", "73000000", "7300000000", "2000365"], 0, "730 million rows a year: plan partitioning or archiving early."],
  ['o', `-- Hot partition detection: share of traffic per key
CREATE TABLE traffic (pk VARCHAR(10), reqs INT);
INSERT INTO traffic VALUES ('a', 10), ('b', 15), ('celebrity', 900), ('d', 75);
SELECT pk FROM traffic WHERE reqs > 0.5 * (SELECT SUM(reqs) FROM traffic);`, ["celebrity", "d", "(no rows)", "a | b"], 0, "One key takes 90% of requests: a hot partition limits horizontal scaling."],
  ['o', `-- RPO check: maximum data loss in seconds for each setup
CREATE TABLE setups (name VARCHAR(20), rpo_s INT);
INSERT INTO setups VALUES ('async replica', 5), ('semi-sync', 0), ('nightly backup', 86400);
SELECT name FROM setups WHERE rpo_s = 0;`, ["semi-sync", "async replica", "nightly backup", "(no rows)"], 0, "Durability requirements narrow the replication choice."],
  ['o', `-- Which queries need joins? (a proxy for relational fit)
CREATE TABLE queries (q VARCHAR(20), tables_used INT);
INSERT INTO queries VALUES ('get user', 1), ('order history', 3), ('report', 5), ('session', 1);
SELECT COUNT(*) FROM queries WHERE tables_used > 1;`, ["2", "1", "3", "4"], 0, "Half the important queries combine entities."],
  ['o', `-- Cost estimate: monthly cost = nodes * price
CREATE TABLE options (name VARCHAR(20), nodes INT, price INT);
INSERT INTO options VALUES ('mysql primary+2 replicas', 3, 400), ('cassandra 6 nodes', 6, 300);
SELECT name FROM options ORDER BY nodes * price LIMIT 1;`, ["mysql primary+2 replicas", "cassandra 6 nodes", "(no rows)", "Error"], 0, "1200 vs 1800 per month; include operational cost too."],
  ['o', `-- Latency budget: p99 per store in ms
CREATE TABLE lat (store VARCHAR(10), p99 DECIMAL(6,2));
INSERT INTO lat VALUES ('redis', 0.8), ('mysql', 6.5), ('search', 35);
SELECT store FROM lat WHERE p99 <= 10 ORDER BY p99;`, ["redis | mysql", "redis", "mysql | search", "search"], 0, "Pick stores that fit the latency budget of each call path."],
  ['o', `-- Consistency needs per feature
CREATE TABLE features (f VARCHAR(20), needs_strong INT);
INSERT INTO features VALUES ('payments', 1), ('likes count', 0), ('inventory', 1), ('recommendations', 0);
SELECT GROUP_CONCAT(f ORDER BY f SEPARATOR ',') FROM features WHERE needs_strong = 1;`, ["inventory,payments", "likes count,recommendations", "payments", "inventory"], 0, "Strong consistency where correctness demands it; eventual elsewhere."],
  ['t', "Explain the CAP theorem precisely and its practical meaning.", "In a distributed system that replicates data, if a network partition separates nodes, the system must choose between consistency (every read returns the latest write: linearizability) and availability (every request to a non-failed node gets a response). Partitions happen, so the real choice is CP or AP behaviour during them.\nPractically: a CP system (e.g. a primary-only MySQL setup, Spanner) rejects or delays some operations during partitions; an AP system (Dynamo-style, Cassandra with low consistency levels) keeps accepting them and reconciles later. CAP says nothing about normal operation, hence PACELC."],
  ['t', "What is PACELC and why is it more useful than CAP for everyday decisions?", "PACELC: if there is a Partition, choose Availability or Consistency; Else (normal operation), choose Latency or Consistency. Even without failures, keeping replicas strongly consistent costs latency (waiting for remote acknowledgements), while serving from a nearby replica is fast but possibly stale.\nIt captures the everyday trade-off: e.g. MySQL with async replicas is PC/EL for reads from replicas; synchronous systems are PC/EC; Dynamo-style systems are often PA/EL."],
  ['t', "Walk through how you would choose a database for a new service.", "Gather requirements: entities and relationships, access patterns (reads, writes, queries, reporting), consistency and durability needs (RPO/RTO), latency targets, data volume and growth, availability, compliance, and the team’s experience. Prefer a general-purpose relational database unless a requirement clearly exceeds it.\nPrototype critical access patterns with realistic data, estimate costs (including operations), plan backups, monitoring and scaling paths, and document the decision with alternatives considered."],
  ['t', "What is polyglot persistence and how do you keep multiple stores consistent?", "Using several databases, each for what it does best: MySQL as the system of record, Redis for caching and sessions, Elasticsearch for search, a warehouse for analytics.\nConsistency: designate one source of truth per piece of data; propagate changes asynchronously and reliably (CDC from the binlog, outbox pattern) instead of dual writes; make consumers idempotent; accept and communicate eventual consistency in derived stores; and provide rebuild procedures (reindex from the source)."],
  ['t', "How do RPO and RTO influence database architecture?", "RPO (recovery point objective) is how much data loss is acceptable; RTO (recovery time objective) is how long recovery may take. RPO ≈ 0 needs synchronous or semi-synchronous replication or Group Replication plus durable commit settings; larger RPOs allow async replicas and periodic backups. Low RTO needs automated failover (Orchestrator, InnoDB Cluster, managed services) and tested runbooks; high RTO may accept restoring from backups.\nThey also drive backup frequency, binlog retention for point-in-time recovery, and multi-region designs."],
  ['t', "Why is ‘we might need to scale’ a weak reason to choose a NoSQL database early?", "Most products never exceed what a well-tuned relational database (plus replicas and caching) handles, and early-stage requirements change frequently, which relational models absorb better. Choosing a scale-out NoSQL store early commits you to fixed access patterns, denormalized data and application-side integrity, slowing development.\nScaling paths for relational systems exist (sharding with Vitess, distributed SQL) when needed. Decide based on concrete projected load and patterns, not hypotheticals."],
  ['t', "What are hot partitions and why do they matter for horizontally scaled databases?", "Data is spread by a partition key; if many requests target the same key (a celebrity’s timeline, a popular product, a global counter), one partition or node receives most of the load while others are idle, capping throughput regardless of cluster size.\nMitigations: choose high-cardinality keys, add a random or time-bucket suffix to spread writes (write sharding), cache hot reads, and aggregate counters asynchronously."],
  ['t', "How would you separate OLTP and OLAP workloads in a company using MySQL?", "Keep MySQL for transactional reads/writes with short queries and indexes tuned for them. Offload analytics: replicate to a reporting replica for light reporting, and stream changes (CDC with Debezium/Kafka or managed connectors) or batch ETL into a columnar warehouse (BigQuery, Snowflake, Redshift, ClickHouse) for heavy analytics.\nThis protects production latency from big scans, lets analysts use denormalized models, and allows different retention and access controls."],
  ['t', "What questions would you ask before adding Redis as a cache in front of MySQL?", "Which reads are hot, how stale may they be (TTL), and how will the cache be invalidated or updated on writes (cache-aside with delete-on-write, write-through, versioned keys)? What is the hit ratio expected, and what happens on cache failure or cold start (stampede protection)? How large is the working set (memory cost)? Is the bottleneck really the database, or a slow query that an index would fix?\nCaching adds consistency and operational complexity; use it for measured needs."],
  ['t', "Compare MySQL and PostgreSQL briefly for a new project.", "Both are mature, open-source, ACID relational databases with replication, JSON support, window functions and CTEs. MySQL (InnoDB) is known for simple operations, fast primary-key access with a clustered index, widespread hosting and tooling (Vitess for sharding). PostgreSQL offers richer SQL features (transactional DDL, advanced index types, extensions like PostGIS, strict standards conformance) and a powerful extension ecosystem.\nChoose based on required features, team expertise, ecosystem (ORM, hosting) and operational experience; either is a good default."],
  ['c', "Weighted decision", "The extra table `fit(db, integrity, adhoc, scale)` scores options 1–5. Return each `db` with `score` = integrity × 3 + adhoc × 2 + scale, highest first.", `SELECT db FROM fit;`, `CREATE TABLE fit (db VARCHAR(10), integrity INT, adhoc INT, scale INT);
INSERT INTO fit VALUES ('mysql', 5, 5, 3), ('postgres', 5, 5, 3), ('dynamo', 2, 1, 5), ('mongo', 3, 3, 4), ('redis', 1, 1, 5);`, `SELECT db, integrity * 3 + adhoc * 2 + scale AS score
FROM fit
ORDER BY score DESC, db;`, true],
  ['c', "Quorum configurations", "The extra table `configs(name, n, w, r)` lists replica settings. Return `name` and `consistent` = 1 if `r + w > n` else 0, ordered by name.", `SELECT name FROM configs ORDER BY name;`, `CREATE TABLE configs (name VARCHAR(10), n INT, w INT, r INT);
INSERT INTO configs VALUES ('a', 3, 2, 2), ('b', 3, 1, 1), ('c', 5, 3, 3), ('d', 5, 1, 4), ('e', 5, 2, 2);`, `SELECT name, CASE WHEN r + w > n THEN 1 ELSE 0 END AS consistent
FROM configs
ORDER BY name;`, true],
  ['c', "Find hot keys", "The extra table `traffic(pk, reqs)` holds requests per partition key. Return the keys receiving **more than 25%** of all requests, with their share `pct` rounded to 1 decimal, highest first.", `SELECT pk, reqs FROM traffic ORDER BY reqs DESC;`, `CREATE TABLE traffic (pk VARCHAR(10), reqs INT);
INSERT INTO traffic VALUES ('a', 100), ('b', 150), ('c', 900), ('d', 750), ('e', 100);`, `SELECT pk, ROUND(100.0 * reqs / (SELECT SUM(reqs) FROM traffic), 1) AS pct
FROM traffic
WHERE reqs > 0.25 * (SELECT SUM(reqs) FROM traffic)
ORDER BY pct DESC;`, true],
],
};
