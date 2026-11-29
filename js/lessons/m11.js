// Module 11 · SQL vs NoSQL (detailed)
export default {
'sql-vs-nosql': {
  min: 17,
  learn: ['Explain what “NoSQL” actually means (and does not mean)', 'Compare schema-on-write with schema-on-read', 'Compare joins with embedding / denormalized documents', 'Compare transactions and consistency guarantees', 'Compare vertical and horizontal scaling approaches', 'Avoid the common myths in both directions'],
  met: ['Schema flexibility', 'Ad-hoc query power', 'Multi-record transactions', 'Horizontal scale built in'],
  nodes: {
    sql: { k: 'db', x: 200, y: 110, l: 'Relational (MySQL)', i: 'grid', sub: 'tables · joins · ACID', w: 240 },
    nosql: { k: 'db', x: 760, y: 110, l: 'NoSQL (e.g. MongoDB)', i: 'layers', sub: 'documents · key-value · …', w: 250 },
    schema: { x: 480, y: 230, l: 'Schema', i: 'doc', sub: 'on write vs on read', w: 200 },
    joins: { x: 480, y: 330, l: 'Relationships', i: 'link', sub: 'joins vs embedding', w: 220 },
    scale: { x: 480, y: 430, l: 'Scaling', i: 'scale', sub: 'up/replicas vs sharding', w: 220 },
    note: { k: 'text', x: 860, y: 340, w: 330, l: 'VERDICT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The debate', h: '“Should we use SQL or NoSQL?”',
      p: ['A team starting a new product argues: one engineer wants MySQL “because it is reliable”, another wants MongoDB “because it scales and has no schema”. Both are repeating slogans. The useful question is narrower: **what are our data’s shape and access patterns, what consistency do we need, and at what scale?**', '“NoSQL” is not one technology. It is an umbrella for databases that are **not relational**: document stores, key-value stores, wide-column stores and graph databases, each built for different access patterns. Many of them now support SQL-like query languages and transactions; the name says more about history than about features.'],
      c: ['key', '“NoSQL” means “non-relational” (often read as “not only SQL”), covering several very different families.'],
      show: ['sql', 'nosql', 'note'], o: { note: { t: 'Slogans: “SQL doesn’t scale” · “NoSQL has no schema” → both misleading' } }, m: ['?', '?', '?', '?'] },
    { tag: 'THEORY', n: 'History', h: 'Theory: where NoSQL came from',
      p: ['From the 1980s to the mid-2000s, relational databases were the default for almost everything. Then web companies hit workloads that one server could not handle: Google’s **Bigtable** paper (2006) and Amazon’s **Dynamo** paper (2007) described systems that gave up joins, flexible queries and multi-row transactions in exchange for spreading data across thousands of commodity machines and staying available when some failed. Open-source descendants followed: Cassandra, HBase, Riak, and document stores such as MongoDB and CouchDB.',
        'The name “NoSQL” came from a 2009 meetup hashtag and was never a precise category. It covers very different data models (document, key-value, wide-column, graph) united mainly by not being relational. It was later softened to “Not only SQL”, which describes the reality better: most organisations use a relational database as the system of record plus specialised stores for specific workloads.',
        'Since then the two worlds have converged. Relational databases added JSON types, horizontal scaling options (MySQL Group Replication, Vitess; “NewSQL” systems such as Google Spanner, CockroachDB and TiDB offer SQL with distributed transactions), and NoSQL databases added secondary indexes, query languages and multi-document transactions (MongoDB since 4.0). The useful question today is not “SQL or NoSQL?” but “which data model and which guarantees fit this workload?”.'],
      c: ['key', 'NoSQL traded joins and transactions for scale-out and availability; since then both sides converged.'],
      table: [['Year', 'Milestone'], ['1970s', 'relational model, System R, SQL'], ['2006–07', 'Bigtable and Dynamo papers'], ['2009', '“NoSQL” name; MongoDB, Cassandra'], ['2012+', 'Spanner and NewSQL: SQL + distribution'], ['2018+', 'JSON in SQL, transactions in NoSQL']],
      o: { note: { t: 'relational (1970s) → Bigtable/Dynamo (2006–07) → NoSQL (2009) → NewSQL + convergence' } } },
    { tag: 'CONCEPT', n: 'Schema', h: 'Schema-on-write vs schema-on-read',
      p: ['**Relational**: the schema is enforced when you write (schema-on-write). Every row of `orders` has the declared columns and types; constraints reject bad data. Changing structure means a migration (`ALTER TABLE`).', '**Document stores** typically accept any JSON-like document per collection (schema-on-read): two documents can have different fields, and the **application** interprets them when reading. That makes early iteration easy, but the schema did not disappear: it moved into code, and old documents in old shapes stay around until migrated. MongoDB and others now offer optional schema validation for exactly this reason.'],
      c: ['tip', 'There is always a schema. The question is whether the database enforces it or your code does.'],
      add: ['schema'], o: { schema: { s: 'good' }, sql: { sub: 'schema enforced on write' }, nosql: { sub: 'schema interpreted on read' }, note: { t: 'MySQL: ALTER TABLE migrations · Mongo: documents of many vintages, handled in code' } }, f: [['schema', 'sql', 'good', 'strict'], ['schema', 'nosql', 'good', 'flexible']], m: ['+NoSQL', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Relationships', h: 'Joins vs embedding',
      p: ['**Relational** design normalizes: customers, orders and order items are separate tables, joined at query time. Any new question (“revenue by city by month”) is one more query, without changing storage. This makes SQL excellent for **ad-hoc querying** and for data with many relationships.', '**Document** design embeds what is read together: an order document contains its items and a copy of the shipping address. Reading one order is one fetch, very fast, but questions that cut across documents (all orders containing product X, revenue by city) need aggregation pipelines or extra indexes, and data copied into many documents must be updated in many places: the denormalization trade-off from module 07, made by default.'],
      c: ['key', 'Relational: model the data, query any way. Document: model for known access patterns, read them very fast.'],
      add: ['joins'], o: { joins: { s: 'good' }, note: { t: 'SQL: orders ⋈ items ⋈ products on demand · Mongo: { order, items: [...], address: {...} } in one document' } }, f: [['joins', 'sql', 'good', 'join'], ['joins', 'nosql', 'good', 'embed']], m: ['NoSQL', '+SQL', '?', '?'] },
    { tag: 'CONCEPT', n: 'Transactions', h: 'Transactions and consistency',
      p: ['Relational databases offer **ACID** transactions across any number of rows and tables: transferring money, reserving stock and creating an order commit together or not at all. Many NoSQL systems were originally designed around single-record atomicity and **eventual consistency** across replicas, trading consistency for availability and partition tolerance (BASE: basically available, soft state, eventually consistent).', 'The picture has converged: MongoDB supports multi-document ACID transactions (with performance costs), DynamoDB has transactional APIs, and distributed SQL databases (CockroachDB, TiDB, Spanner, Vitess for MySQL) scale out while keeping SQL and transactions. Still, if your core workflow needs multi-entity invariants (money, inventory, bookings), relational databases make them simplest to get right.'],
      c: ['tip', 'Money, stock and bookings: start relational unless you have a strong reason not to.'],
      o: { sql: { s: 'good', sub: 'multi-table ACID by default' }, nosql: { sub: 'single-document atomic; multi-doc optional' }, note: { t: 'ACID (relational default) vs BASE (many NoSQL defaults) — gap has narrowed' } }, m: ['NoSQL', 'SQL', '+SQL', '?'] },
    { tag: 'THEORY', n: 'ACID vs BASE', h: 'Theory: ACID vs BASE consistency models',
      p: ['Relational databases promise **ACID** transactions (module 09). Many early NoSQL systems described themselves with the backronym **BASE**: **Basically Available** (the system answers even during partial failures), **Soft state** (state may change over time without input, as replicas converge), **Eventually consistent** (if writes stop, all replicas eventually return the same value).',
        'Eventual consistency means a read right after a write may return the **old** value from a replica that has not received the write yet. Systems offer intermediate guarantees that matter in practice: **read-your-writes** (you always see your own updates), **monotonic reads** (you never see data go back in time), and tunable **quorums** (Cassandra and Dynamo-style systems: with N replicas, writing to W and reading from R with R + W > N guarantees you read the latest write).',
        'ACID vs BASE is a spectrum, not a binary. MySQL with asynchronous replicas is eventually consistent **for reads from replicas** (replica lag), even though each server is ACID. DynamoDB and MongoDB offer strongly consistent reads and transactions as options at a higher cost. Ask of any system, relational or not: what exactly do I see after a write, and what happens to my write during a failure?'],
      c: ['key', 'ACID: correctness first. BASE: availability first, convergence later. Most real systems mix both.'],
      table: [['', 'ACID', 'BASE'], ['Priority', 'consistency', 'availability'], ['After a write', 'everyone sees it (or nothing)', 'replicas converge eventually'], ['Typical', 'MySQL, PostgreSQL primary', 'Cassandra, Dynamo-style stores']],
      o: { note: { t: 'quorum: N = 3 replicas, W = 2, R = 2 → R + W > N → reads see the latest write' } } },
    { tag: 'CONCEPT', n: 'Scaling', h: 'Scaling: up, out, and sharding',
      p: ['A single MySQL server scales **vertically** (bigger machine) and handles a lot: tens of thousands of queries per second on good hardware. Reads scale **horizontally** with replicas. Scaling **writes** beyond one primary requires sharding (splitting data across servers by a key), which in MySQL means tools like Vitess or application-level sharding, and makes cross-shard joins and transactions hard.', 'Many NoSQL systems (Cassandra, DynamoDB, MongoDB sharded clusters) have partitioning **built in**: you choose a partition key and the system spreads data and load across nodes automatically. The price is that queries must usually include the partition key to stay efficient.'],
      c: ['warn', 'Most applications never outgrow one well-tuned MySQL primary plus replicas. Do not pay for sharding you do not need.'],
      add: ['scale'], o: { scale: { s: 'good' }, nosql: { sub: 'partitioning built in' }, note: { t: 'MySQL: scale up + read replicas → Vitess/sharding · Cassandra/DynamoDB: partition key from day one' } }, f: [['scale', 'sql', 'good', 'up + replicas'], ['scale', 'nosql', 'good', 'out by key']], m: ['NoSQL', 'SQL', 'SQL', '+NoSQL'] },
    { tag: 'CASE', n: 'Same feature', h: 'Case: one feature, two designs',
      p: ['“Show a user’s last 20 orders with items.” **MySQL**: `orders` and `order_items` tables, index `(customer_id, ordered_at)`, one join, paginated with keyset. **MongoDB**: an `orders` collection with items embedded, index `{customerId: 1, orderedAt: -1}`, one find. Both are fast.', '“Revenue by product category per month across all users, and which categories are bought together.” **MySQL**: a GROUP BY over joins, or a self-join on order items; straightforward. **MongoDB**: an aggregation pipeline with `$unwind` and `$group`, workable but more complex, and categories copied into embedded items may be stale.'],
      c: ['key', 'Known, narrow access patterns favour either; unknown, cross-cutting questions favour relational.'],
      o: { note: { t: 'last 20 orders: both easy · revenue by category, basket analysis: SQL simpler' } } },
    { tag: 'TRADE-OFF', n: 'Myths', h: 'Myths in both directions',
      p: ['“SQL does not scale”: large companies run enormous MySQL fleets (with sharding layers such as Vitess). “NoSQL has no schema”: the schema moves into code. “NoSQL is faster”: a key lookup is fast in both; speed comes from modelling for your access pattern. “Relational is old-fashioned”: SQL is the most widely used data language, and new distributed databases keep adopting it.', 'The honest summary: relational databases are the safest default for business data with relationships and invariants; specialised NoSQL stores shine for specific patterns (caching, huge write volumes keyed by id, flexible documents, graph traversals).'],
      c: ['key', 'Default to relational; choose NoSQL for a specific pattern you can name.'],
      o: { note: { t: 'Default: relational. Add a NoSQL store when a named access pattern demands it.' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: SQL vs NoSQL',
      table: [['Aspect', 'Relational (MySQL)', 'NoSQL (varies)'], ['Data model', 'Tables, rows, keys', 'Documents, key-value, columns, graphs'], ['Schema', 'Enforced on write', 'Often on read (in code)'], ['Relationships', 'Joins at query time', 'Embedding / denormalization'], ['Ad-hoc queries', 'Excellent (SQL)', 'Depends on access pattern'], ['Transactions', 'Multi-table ACID', 'Single-record; some multi-doc'], ['Scaling writes', 'Up; sharding via Vitess etc.', 'Often partitioned by design'], ['Best for', 'Business data, invariants, reporting', 'Specific high-volume/flexible patterns']],
      c: ['tip', 'Next: the four main NoSQL families with examples.'],
      o: { sql: { s: 'good' }, nosql: { s: 'good' }, note: { t: 'Choose by access patterns and invariants, not by slogans.' } }, m: ['NoSQL', 'SQL', 'SQL', 'NoSQL'] },
  ],
  code: { title: 'SQL + JSON', src: `-- Relational: normalized, joined at query time (MySQL)
SELECT o.id, o.ordered_at, p.name, oi.qty, oi.unit_price
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE o.customer_id = 42
ORDER BY o.ordered_at DESC
LIMIT 20;

-- Ad-hoc question, no storage change needed
SELECT p.category, DATE_FORMAT(o.ordered_at, '%Y-%m') AS month, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id
GROUP BY p.category, month;

-- Document model of the same order (MongoDB), items embedded:
-- {
--   "_id": 101, "customerId": 42, "orderedAt": "2025-06-01T10:15:00Z",
--   "shipTo": { "city": "London", "postcode": "N1 9GU" },
--   "items": [
--     { "sku": "DSK-0001", "name": "Standing desk", "category": "furniture", "qty": 1, "price": 479.00 },
--     { "sku": "LMP-0003", "name": "Desk lamp",     "category": "lighting",  "qty": 2, "price": 39.90 }
--   ]
-- }
-- db.orders.find({ customerId: 42 }).sort({ orderedAt: -1 }).limit(20)
-- db.orders.aggregate([
--   { $unwind: "$items" },
--   { $group: { _id: { cat: "$items.category", m: { $dateToString: { format: "%Y-%m", date: "$orderedAt" } } },
--               revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } }
-- ])

-- MySQL can also store documents when a part of the model is genuinely flexible:
CREATE TABLE product_specs (product_id BIGINT UNSIGNED PRIMARY KEY, specs JSON NOT NULL);
SELECT product_id FROM product_specs WHERE specs->>'$.screen.size_in' >= '27';` },
  quiz: [
    ['What does “NoSQL” refer to?', ['Databases that forbid SQL', 'Non-relational database families (document, key-value, wide-column, graph)', 'A MySQL setting'], 1, 'Many NoSQL stores even support SQL-like languages.'],
    ['In a schemaless document store, where does the schema live?', ['Nowhere', 'In application code (schema-on-read), unless validation is configured', 'In the indexes'], 1, 'The structure still has to be handled somewhere.'],
    ['Which workload most favours a relational database?', ['Session cache by id', 'Multi-entity invariants and ad-hoc reporting', 'Huge append-only sensor writes by device id'], 1, 'ACID across tables and flexible queries are relational strengths.'],
  ],
},

'nosql-types': {
  min: 16,
  learn: ['Describe document stores and their sweet spot', 'Describe key-value stores (Redis, DynamoDB)', 'Describe wide-column stores (Cassandra, Bigtable)', 'Describe graph databases (Neo4j)', 'Know search engines and time-series databases as related specialised stores', 'Match each family to concrete use cases'],
  met: ['Families covered', 'Use cases matched', 'Query model', 'Typical partition key'],
  nodes: {
    doc: { k: 'db', x: 180, y: 100, l: 'Document', i: 'doc', sub: 'MongoDB, Couchbase, Firestore', w: 260 },
    kv: { k: 'db', x: 760, y: 100, l: 'Key-value', i: 'key', sub: 'Redis, DynamoDB, etcd', w: 230 },
    wide: { k: 'db', x: 180, y: 330, l: 'Wide-column', i: 'grid', sub: 'Cassandra, ScyllaDB, Bigtable', w: 260 },
    graph: { k: 'db', x: 760, y: 330, l: 'Graph', i: 'graph', sub: 'Neo4j, Neptune', w: 210 },
    center: { x: 470, y: 215, l: 'Access pattern', i: 'route', sub: 'decides the family', w: 200 },
    note: { k: 'text', x: 470, y: 450, w: 700, l: 'EXAMPLE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Four families', h: 'Four families, four shapes of data',
      p: ['NoSQL databases group into four main families, each optimised for a shape of data and a style of access: **documents** (nested JSON records), **key-value** (look up a value by a key, very fast), **wide-column** (huge volumes of rows partitioned by key, sorted within a partition) and **graph** (entities and relationships traversed hop by hop).', 'Each family makes some queries trivial and others hard. Choosing well means starting from the queries you must serve.'],
      c: ['key', 'Each NoSQL family is a bet on one access pattern.'],
      show: ['doc', 'kv', 'wide', 'graph', 'center', 'note'], o: { note: { t: 'documents · key-value · wide-column · graph' } }, f: [['center', 'doc', 'dim', ''], ['center', 'kv', 'dim', ''], ['center', 'wide', 'dim', ''], ['center', 'graph', 'dim', '']], m: ['4', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Aggregates', h: 'Theory: aggregate-oriented data models',
      p: ['Martin Fowler and Pramod Sadalage describe document, key-value and wide-column stores as **aggregate-oriented**. An **aggregate** (term from Domain-Driven Design) is a cluster of related objects treated as one unit for reads, writes and consistency: an order with its lines, shipping address and payment details. The database stores and retrieves the whole aggregate by its key.',
        'This is the opposite trade-off from normalisation. A relational schema splits the order into orders, order_items, addresses and payments, and reassembles it with joins, which makes **any** query possible (orders by product, revenue by city). An aggregate-oriented store keeps the order together, which makes reading or writing **that** unit very fast and easy to distribute (one key, one server), but makes queries that cut across aggregates (“total sold per product across all orders”) expensive or impossible without extra indexes or pipelines.',
        'So the key design question in aggregate-oriented stores is: **what is the unit my application reads and writes together?** If you choose aggregates that match your access patterns, these stores shine. If your access patterns cut across many aggregates, or are not known in advance, the relational model’s flexibility is worth its joins. Graph databases are the exception: they are about the relationships between items rather than aggregates.'],
      c: ['key', 'Aggregate stores keep a unit (an order with its lines) together: fast for that unit, slow across units.'],
      o: { note: { t: 'aggregate: order {lines[], address, payment} by key · relational: 4 tables joined on demand' } } },
    { tag: 'CONCEPT', n: 'Document', h: 'Document stores',
      p: ['A **document store** keeps JSON-like documents (BSON in MongoDB) in collections. Documents can nest objects and arrays and differ in shape. You can index any field, including fields inside arrays, and query with rich filters and aggregation pipelines. Updates to one document are atomic.', 'Sweet spot: content and catalogues with varied attributes (products with category-specific specs), user profiles and settings, event payloads, apps whose screens map to one aggregate (an order with its lines). Weak spot: many-to-many relationships and cross-aggregate reporting.'],
      c: ['tip', 'Document stores fit “aggregates” read and written as a whole.'],
      o: { doc: { s: 'good' }, note: { t: 'db.products.find({ category: "laptop", "specs.ram_gb": { $gte: 16 } })' } }, f: [['center', 'doc', 'good', 'whole aggregates']], m: ['4', '+1', 'rich filters', 'doc id / shard key'] },
    { tag: 'CONCEPT', n: 'Key-value', h: 'Key-value stores',
      p: ['A **key-value store** maps a key to a value and is extremely fast at `GET key` / `SET key value`. **Redis** keeps data in memory with rich types (strings, hashes, lists, sets, sorted sets, streams), expirations and atomic operations: ideal for caches, sessions, rate-limit counters, leaderboards and queues. **DynamoDB** is a managed, persistent key-value/document store that scales to huge throughput when every query uses the partition key (and optionally a sort key).', 'Weak spot: anything not looked up by key. “Find all sessions of users in London” is not a key-value query.'],
      c: ['tip', 'Redis is the most common companion to MySQL: cache, sessions, counters, queues.'],
      o: { kv: { s: 'good' }, note: { t: 'SET session:9f2c "{…}" EX 1800 · ZINCRBY leaderboard 10 user:42 · DynamoDB: PK=USER#42, SK=ORDER#2025-06-01' } }, f: [['center', 'kv', 'good', 'lookup by key']], m: ['4', '+2', 'by key', 'key'] },
    { tag: 'CONCEPT', n: 'Wide-column', h: 'Wide-column stores',
      p: ['**Wide-column** stores (Apache Cassandra, ScyllaDB, Google Bigtable, HBase) store rows grouped by a **partition key** and sorted by **clustering columns** within the partition, spread across many nodes with tunable replication. They handle enormous write volumes with linear scaling and no single primary.', 'You design one table per query: “readings of sensor X between t1 and t2” → partition by `(sensor_id, day)`, cluster by `ts`. Queries without the partition key are expensive or not allowed. Sweet spot: time series, IoT, event logs, messaging inboxes, activity feeds at massive scale.'],
      c: ['warn', 'In Cassandra you model tables per query; ad-hoc queries are not the point.'],
      o: { wide: { s: 'good' }, note: { t: 'PRIMARY KEY ((sensor_id, day), ts) → SELECT … WHERE sensor_id=? AND day=? AND ts > ?' } }, f: [['center', 'wide', 'good', 'partition + range']], m: ['4', '+3', 'by partition', 'partition key'] },
    { tag: 'CONCEPT', n: 'Access-pattern design', h: 'Designing for access patterns: the single-table idea',
      p: ['In key-value and wide-column stores (DynamoDB, Cassandra), you design tables from the **queries**, not the entities. First list every access pattern (“get a customer’s orders, newest first”, “get an order with its lines”), then choose partition keys and sort keys so each pattern is a single key lookup or a single range read on one partition. Data is **duplicated** freely so each pattern has its own ready-made layout.',
        'DynamoDB practitioners push this to **single-table design**: customers, orders and order lines all live in one table, distinguished by key prefixes (`PK = CUSTOMER#1`, `SK = ORDER#2025-06-01#101`), so that one query on `PK = CUSTOMER#1` returns the customer and all their orders in one round trip, a pre-joined result. Cassandra modelling similarly creates one table per query (`orders_by_customer`, `orders_by_product`).',
        'The cost appears when requirements change: a new access pattern may need a new index or a new duplicated table and a backfill of existing data, and the application must keep every copy consistent. Relational design starts from the data and lets the optimizer handle new queries; access-pattern design starts from the queries and makes the known ones extremely cheap at scale.'],
      c: ['tip', 'Key-value and wide-column design starts from the query list; relational design starts from the data.'],
      o: { note: { t: 'PK = CUSTOMER#1 · SK = PROFILE | ORDER#2025-06-01#101 | ORDER#2025-06-20#102 → one query, pre-joined' } } },
    { tag: 'CONCEPT', n: 'Graph', h: 'Graph databases',
      p: ['A **graph database** stores nodes (people, products, accounts) and relationships (FOLLOWS, BOUGHT, TRANSFERRED_TO) as first-class data, and traverses them efficiently: “friends of friends who bought this”, “shortest path between two accounts”, “all devices linked to a fraud ring within 4 hops”. Neo4j uses the Cypher query language; Amazon Neptune supports Gremlin and openCypher. SQL:2023 even adds property-graph queries.', 'In SQL, such questions need recursive CTEs or many self-joins, which get slow and awkward as depth grows. Sweet spot: recommendations, fraud detection, network and dependency analysis, knowledge graphs.'],
      c: ['tip', 'Variable-depth relationship questions are where graph databases beat joins.'],
      o: { graph: { s: 'good' }, note: { t: 'MATCH (me:User {id: 42})-[:FOLLOWS*2]->(fof)-[:BOUGHT]->(p) RETURN p, count(*)' } }, f: [['center', 'graph', 'good', 'traverse']], m: ['4', '+4', 'traversal', 'n/a'] },
    { tag: 'CASE', n: 'Specialists', h: 'Case: other specialised stores',
      p: ['**Search engines** (Elasticsearch, OpenSearch) index text for relevance-ranked full-text search, facets and fuzzy matching, usually fed from the primary database. **Time-series databases** (InfluxDB, TimescaleDB, Prometheus) store metrics with compression and time-window functions. **Vector databases** (Pinecone, Qdrant, pgvector, MySQL HeatWave vector features) find similar embeddings for AI search and RAG.', 'These are typically **secondary** stores: MySQL remains the system of record, and data flows to the specialist via change data capture or jobs.'],
      c: ['key', 'Specialised stores usually complement a relational system of record rather than replace it.'],
      o: { note: { t: 'MySQL (truth) → CDC → Elasticsearch (search) · Redis (cache) · vector index (AI search)' } } },
    { tag: 'CONCEPT', n: 'Polyglot example', h: 'Putting the families side by side',
      p: ['The same online shop shows where each family fits. The **product catalogue**, with very different attributes per category, maps naturally to documents (or to MySQL JSON columns). **Sessions and shopping carts**, read and written by key thousands of times per second and safe to lose occasionally, fit a key-value store such as Redis. **Click events** at massive write volume, always queried by user and time, fit a wide-column store or a time-series database. **Recommendations** (“customers who bought this also bought”, friends of friends) fit a graph database.',
        'Orders, payments and inventory, where money is involved and rules span several entities, stay in the relational database, because they need transactions, constraints and ad hoc reporting. That is the system of record; other stores are often fed from it (change data capture, module topic in the next lesson).',
        'Each extra store adds operational work: backups, monitoring, upgrades, security reviews and expertise. A small team should add one only when a workload clearly does not fit the relational database, which in practice happens later than marketing suggests: MySQL with JSON, good indexes, read replicas and a cache covers a very large range of applications.'],
      c: ['key', 'Money, rules and reporting → relational. Flexible documents, hot keys, huge event streams, deep relationships → specialised stores.'],
      table: [['Workload', 'Good fit'], ['orders, payments, stock', 'relational (MySQL)'], ['catalogue with varied attributes', 'document store or JSON columns'], ['sessions, carts, cache', 'key-value (Redis)'], ['click events at scale', 'wide-column / time-series'], ['recommendations', 'graph database']],
      o: { note: { t: 'MySQL (system of record) → CDC → Redis cache · search index · warehouse · graph for recommendations' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: NoSQL families',
      table: [['Family', 'Examples', 'Best for'], ['Document', 'MongoDB, Couchbase, Firestore', 'Aggregates with varied shape'], ['Key-value', 'Redis, DynamoDB', 'Caches, sessions, counters, lookups by key'], ['Wide-column', 'Cassandra, ScyllaDB, Bigtable', 'Massive writes, time series by partition'], ['Graph', 'Neo4j, Neptune', 'Multi-hop relationships'], ['Search', 'Elasticsearch, OpenSearch', 'Full-text relevance'], ['Vector', 'Qdrant, Pinecone, pgvector', 'Similarity search']],
      c: ['tip', 'Next: choosing a database for a real system.'],
      o: { doc: { s: 'good' }, kv: { s: 'good' }, wide: { s: 'good' }, graph: { s: 'good' }, note: { t: 'Name the access pattern, then pick the family.' } }, m: ['4', '4', 'varies', 'varies'] },
  ],
  code: { title: 'SQL + OTHER', src: `-- Same idea, four families, next to the MySQL version

-- MySQL
SELECT * FROM sessions WHERE id = '9f2c';

-- Redis (key-value, in memory, with expiry)
-- SET session:9f2c '{"user":42,"cart":[1,7]}' EX 1800
-- GET session:9f2c
-- INCR rate:user:42:2025-06-01T10:15   ;  EXPIRE rate:user:42:2025-06-01T10:15 60

-- MongoDB (documents)
-- db.products.insertOne({ sku: "LAP-1", category: "laptop", specs: { ram_gb: 32, cpu: "M3" } })
-- db.products.createIndex({ category: 1, "specs.ram_gb": -1 })
-- db.products.find({ category: "laptop", "specs.ram_gb": { $gte: 16 } })

-- Cassandra (wide-column, CQL looks like SQL but is query-driven)
-- CREATE TABLE readings (sensor_id text, day date, ts timestamp, value double,
--                        PRIMARY KEY ((sensor_id, day), ts)) WITH CLUSTERING ORDER BY (ts DESC);
-- SELECT ts, value FROM readings WHERE sensor_id = 's-17' AND day = '2025-06-01' LIMIT 100;

-- Neo4j (graph, Cypher)
-- MATCH (me:User {id: 42})-[:FOLLOWS]->(:User)-[:FOLLOWS]->(fof:User)
-- WHERE NOT (me)-[:FOLLOWS]->(fof) AND fof <> me
-- RETURN fof.name, count(*) AS mutuals ORDER BY mutuals DESC LIMIT 10;

-- The same friends-of-friends in MySQL: a self-join (gets heavy as depth grows)
SELECT f2.followee_id AS suggestion, COUNT(*) AS mutuals
FROM follows f1
JOIN follows f2 ON f2.follower_id = f1.followee_id
WHERE f1.follower_id = 42
  AND f2.followee_id <> 42
  AND NOT EXISTS (SELECT 1 FROM follows x WHERE x.follower_id = 42 AND x.followee_id = f2.followee_id)
GROUP BY f2.followee_id
ORDER BY mutuals DESC
LIMIT 10;` },
  quiz: [
    ['Which store best fits session data with expiry and counters?', ['Graph database', 'Key-value store such as Redis', 'Wide-column store'], 1, 'Lookups by key with TTLs are its sweet spot.'],
    ['In Cassandra, what must efficient queries usually include?', ['A JOIN', 'The partition key', 'ORDER BY RAND()'], 1, 'Tables are modelled per query around the partition key.'],
    ['“Friends of friends who bought X” is a natural fit for…', ['Key-value', 'Graph database', 'Time-series database'], 1, 'Multi-hop traversal is what graphs are built for.'],
  ],
},

'choosing-database': {
  min: 15,
  learn: ['Choose a database from access patterns, consistency needs and scale', 'Understand the CAP theorem and PACELC in practical terms', 'Recognise polyglot persistence and its operational cost', 'Use MySQL plus Redis as a common, strong default', 'Plan how data flows between stores (CDC, outbox)', 'Write down the decision and the reasons'],
  met: ['Stores in the system', 'Consistency needs met', 'Ops burden', 'Decision documented'],
  nodes: {
    req: { k: 'doc', x: 140, y: 110, l: 'Workloads', i: 'doc', sub: 'orders, search, sessions, analytics', w: 240 },
    mysql: { k: 'db', x: 480, y: 110, l: 'MySQL', i: 'db', sub: 'system of record', w: 170 },
    redis: { k: 'db', x: 800, y: 60, l: 'Redis', i: 'bolt', sub: 'cache, sessions, limits', w: 200 },
    search: { k: 'db', x: 800, y: 200, l: 'Search index', i: 'search', sub: 'product search', w: 190 },
    wh: { k: 'db', x: 800, y: 340, l: 'Warehouse', i: 'chart', sub: 'analytics', w: 180 },
    cdc: { x: 480, y: 300, l: 'CDC / outbox', i: 'route', sub: 'binlog → consumers', w: 200 },
    note: { k: 'text', x: 300, y: 440, w: 520, l: 'DECISION', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'A real system', h: 'A shop with four kinds of workload',
      p: ['Our shop needs: **orders and payments** (money, stock, strict correctness), **product search** with typo tolerance and facets, **sessions and carts** read on every page, and **analytics** for management over years of data. One database cannot be best at all four.', 'The goal is the simplest set of stores that meets each workload’s needs, with a clear system of record and well-defined data flows.'],
      c: ['key', 'Start from workloads and their requirements, not from favourite technologies.'],
      show: ['req', 'note'], o: { note: { t: 'orders (ACID) · search (relevance) · sessions (fast by key) · analytics (big scans)' } }, m: ['?', '?', '?', '!no'] },
    { tag: 'CONCEPT', n: 'Questions', h: 'The questions that decide',
      p: ['For each workload ask: **Access pattern**: lookups by key, range scans, ad-hoc filters, full-text, graph traversals, big aggregations? **Consistency**: must readers see writes immediately, and must several records change atomically? **Scale**: data size and peak reads/writes per second, now and in two years? **Durability**: can you lose the last second of data? **Team and operations**: what can you run, back up, monitor and debug at 3 a.m.?', 'Orders: key and range access, strict multi-row consistency, moderate scale → relational. Sessions: key lookups, losable on rare failures → in-memory key-value. Search: full-text relevance → search engine. Analytics: big scans → columnar warehouse.'],
      c: ['tip', 'Operations matter: a database nobody on the team can operate is a liability.'],
      o: { note: { t: 'access pattern · consistency · scale · durability · operability' } } },
    { tag: 'THEORY', n: 'Replication models', h: 'Theory: single-leader, multi-leader and leaderless replication',
      p: ['How a database replicates data determines much of its behaviour during failures. **Single-leader** (MySQL primary with replicas, PostgreSQL streaming replication): all writes go to one leader, which ships its log to followers. Simple, consistent writes; reads from followers may lag; if the leader fails, a follower must be promoted (failover), and asynchronous replication can lose the last few transactions.',
        '**Multi-leader** (MySQL Group Replication in multi-primary mode, multi-region setups): several nodes accept writes and exchange them. Writes are local and fast in every region, but two leaders can modify the same row concurrently, and the system needs **conflict resolution** (last write wins, merge functions, or certification that aborts one side, as Group Replication does).',
        '**Leaderless** (Dynamo, Cassandra, Riak): clients write to several replicas directly and read from several, using quorums (W + R > N) and background repair to converge. No failover is needed and availability is high, but consistency is eventual or tuned per request, and conflicting writes must be reconciled. Knowing which model a product uses predicts its answers to the CAP/PACELC questions in the previous step.'],
      c: ['key', 'Single leader: simple, failover needed. Multi-leader: local writes, conflicts. Leaderless: high availability, quorums.'],
      table: [['Model', 'Writes go to', 'Main risk'], ['Single-leader', 'one primary', 'failover, replica lag'], ['Multi-leader', 'any leader', 'write conflicts'], ['Leaderless', 'several replicas (quorum)', 'eventual consistency, repair']],
      o: { note: { t: 'single-leader (MySQL async) · multi-leader (Group Replication multi-primary) · leaderless (Cassandra)' } } },
    { tag: 'CONCEPT', n: 'CAP', h: 'CAP and PACELC, practically',
      p: ['The **CAP theorem**: when a network **partition** splits a distributed database, it must choose between **consistency** (refuse some requests so no one reads stale data) and **availability** (answer everyone, possibly with stale data). It is not a choice you make without partitions. **PACELC** adds the everyday trade-off: **else**, when the network is fine, you trade **latency** against **consistency** (synchronous replication is slower but consistent).', 'MySQL with asynchronous replicas: the primary is consistent; replicas may lag (stale reads). Group Replication / InnoDB Cluster can trade latency for stronger consistency. Cassandra and DynamoDB let you tune consistency per request.'],
      c: ['warn', 'Reading from a MySQL replica right after writing to the primary may return old data (replication lag).'],
      o: { note: { t: 'Partition → choose C or A · Else → choose Latency or Consistency (PACELC)' } } },
    { tag: 'SOLUTION', n: 'Default stack', h: 'A strong default: MySQL + Redis',
      p: ['For most products: **MySQL** as the system of record for everything with relationships and invariants (users, orders, payments, inventory), and **Redis** for caching hot reads, sessions, rate limits and short-lived queues. This pair covers a remarkable range of applications with mature tooling and well-understood operations.', 'Add other stores only when a workload clearly needs them: a search engine once SQL `LIKE` and MySQL full-text no longer satisfy users, a warehouse once analytics slows down production.'],
      c: ['key', 'MySQL for truth, Redis for speed; add specialists only for named needs.'],
      add: ['mysql', 'redis'], o: { mysql: { s: 'good' }, redis: { s: 'good' }, note: { t: 'orders, users, stock → MySQL · sessions, cache, limits → Redis' } }, f: [['req', 'mysql', 'good', 'core data'], ['mysql', 'redis', 'good', 'cache-aside']], m: ['+2', '+yes', '+low', 'no'] },
    { tag: 'CONCEPT', n: 'Polyglot', h: 'Polyglot persistence and its cost',
      p: ['Using several databases, each for what it does best, is **polyglot persistence**. Product search moves to OpenSearch; analytics to a columnar warehouse (BigQuery, Snowflake, ClickHouse, Redshift). Each new store adds operations work (backups, upgrades, monitoring, security), another failure mode, and the question “which one is right?” when they disagree.', 'The rule that keeps it sane: **one system of record per piece of data**, and every other store is a derived, rebuildable copy.'],
      c: ['warn', 'Every extra database is another thing to back up, secure, upgrade and page someone about.'],
      add: ['search', 'wh'], o: { search: { s: 'good', sub: 'derived from MySQL' }, wh: { s: 'good', sub: 'derived from MySQL' }, note: { t: 'MySQL = truth · search index + warehouse = rebuildable copies' } }, m: ['+4', 'yes', '!medium', 'no'] },
    { tag: 'SOLUTION', n: 'Data flow', h: 'Moving data between stores reliably',
      p: ['Do not dual-write from the application (“write MySQL, then write the search index”): if the second write fails, the stores diverge. Instead, use **change data capture**: tools such as Debezium read MySQL’s **binary log** (row-based) and stream every change to Kafka, from which the search indexer and warehouse loaders consume. Or use the **transactional outbox**: write an event row in the same MySQL transaction, and a relay publishes it.', 'Either way, derived stores can be rebuilt from scratch by replaying from the source.'],
      c: ['key', 'Derive secondary stores from the source of truth (CDC or outbox), never by dual writes.'],
      add: ['cdc'], o: { cdc: { s: 'good', sub: 'Debezium reads binlog' }, note: { t: 'MySQL binlog (ROW) → Debezium → Kafka → search indexer, warehouse loader' } }, f: [['mysql', 'cdc', 'good', 'binlog'], ['cdc', 'search', 'good', 'index'], ['cdc', 'wh', 'good', 'load']], m: ['4', 'yes', 'medium', 'no'] },
    { tag: 'SOLUTION', n: 'Document it', h: 'Write the decision down',
      p: ['Record each choice as a short **architecture decision record**: context (workload, numbers), options considered, decision, consequences (what gets harder), and when to revisit (for example, “if write volume exceeds 20k/s, evaluate sharding with Vitess”). Future teammates then understand why Redis holds sessions and why search is eventually consistent.', 'Revisit decisions with real metrics, not because a new database became fashionable.'],
      c: ['tip', 'An ADR per database choice saves months of re-arguing the same debate.'],
      o: { note: { t: 'ADR-007: Product search in OpenSearch via Debezium CDC · revisit if lag > 30 s p99' } }, m: ['4', 'yes', 'medium', '+yes'] },
    { tag: 'CASE', n: 'Scaling MySQL', h: 'Case: how far one MySQL can go, and what comes next',
      p: ['Before choosing a different database “for scale”, know the usual growth path of a MySQL-based system. **Stage 1**: one well-indexed primary handles a surprising load: tens of thousands of simple queries per second on modern hardware. **Stage 2**: add **read replicas** and send reporting and read-heavy traffic to them (accepting replica lag), plus a **cache** (Redis) for the hottest reads. **Stage 3**: move analytics to a **warehouse** fed by CDC, so heavy reports never touch the primary.',
        '**Stage 4**: when writes or data size outgrow one primary, **shard**: split data by a key (customer_id, tenant_id) across several MySQL clusters. Doing this by hand is complex (routing, cross-shard queries, resharding), so large users adopt middleware such as **Vitess** (originally built at YouTube, now used by Slack, GitHub and others), which presents many MySQL shards as one logical database. Alternatively, distributed SQL databases (TiDB, which speaks the MySQL protocol; CockroachDB; Spanner) shard automatically.',
        'Most applications never pass stage 2 or 3. The lesson for choosing: start with the simplest system that meets today’s requirements with a clear next step, and measure before adding complexity. A database you know well, operated carefully, usually beats an exotic one chosen for a scale you do not have.'],
      c: ['tip', 'Typical path: one primary → replicas + cache → warehouse via CDC → sharding (Vitess) or distributed SQL.'],
      o: { note: { t: 'primary → + read replicas + Redis → + warehouse (CDC) → shards (Vitess / TiDB)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing a database',
      table: [['Step', 'Guideline'], ['Workloads', 'List them with access patterns and numbers'], ['Consistency', 'Money/stock → relational ACID'], ['Default', 'MySQL + Redis'], ['Specialists', 'Search, warehouse, graph, vector: when named needs appear'], ['Truth', 'One system of record per data item'], ['Flow', 'CDC (binlog) or outbox, never dual writes'], ['CAP/PACELC', 'Know when you trade consistency for availability/latency'], ['Record', 'ADR with revisit triggers']],
      c: ['tip', 'Next module: using MySQL from Python.'],
      o: { note: { t: 'Fewest stores that meet named needs, one source of truth.' } }, m: ['4', 'yes', 'medium', 'yes'] },
  ],
  code: { title: 'SQL + CONFIG', src: `-- MySQL settings that make change data capture possible (my.cnf)
-- [mysqld]
-- server_id         = 1
-- log_bin           = mysql-bin
-- binlog_format     = ROW
-- binlog_row_image  = FULL
-- gtid_mode         = ON
-- enforce_gtid_consistency = ON

-- A least-privilege user for the CDC connector (Debezium)
CREATE USER 'cdc'@'%' IDENTIFIED BY 'change-me';
GRANT SELECT, RELOAD, SHOW DATABASES, REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'cdc'@'%';

-- Transactional outbox alternative: the event commits with the business change
CREATE TABLE outbox (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  aggregate    VARCHAR(50)  NOT NULL,
  aggregate_id BIGINT UNSIGNED NOT NULL,
  type         VARCHAR(100) NOT NULL,
  payload      JSON NOT NULL,
  created_at   DATETIME(3)  NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
  sent_at      DATETIME(3)  NULL,
  INDEX ix_outbox_unsent (sent_at, id)
) ENGINE=InnoDB;

START TRANSACTION;
UPDATE products SET price = 449.00 WHERE id = 1;
INSERT INTO outbox (aggregate, aggregate_id, type, payload)
VALUES ('product', 1, 'product.price_changed', JSON_OBJECT('id', 1, 'price', 449.00));
COMMIT;

-- Relay (worker): publish unsent events in order, then mark them
SELECT id, type, payload FROM outbox WHERE sent_at IS NULL ORDER BY id LIMIT 100 FOR UPDATE SKIP LOCKED;
-- … publish to Kafka / search indexer …
UPDATE outbox SET sent_at = UTC_TIMESTAMP(3) WHERE id IN (/* published ids */ 1);` },
  quiz: [
    ['What is a safe way to keep a search index in sync with MySQL?', ['Write both from the app', 'Change data capture from the binlog, or a transactional outbox', 'Nightly manual export only'], 1, 'Dual writes diverge on partial failure.'],
    ['During a network partition, CAP says a distributed database must choose between…', ['Speed and cost', 'Consistency and availability', 'SQL and NoSQL'], 1, 'PACELC adds latency vs consistency without partitions.'],
    ['What is the common strong default for a new product?', ['Five specialised databases', 'MySQL as system of record + Redis for cache/sessions', 'Only Redis'], 1, 'Add specialists for named needs.'],
  ],
},
};
