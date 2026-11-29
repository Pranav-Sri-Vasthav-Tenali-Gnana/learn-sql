// Module 13 · SQL from Java (detailed, MySQL 8)
export default {
'jdbc': {
  min: 17,
  learn: ['Explain what JDBC is and how the MySQL Connector/J driver fits', 'Open connections with DataSource (HikariCP) instead of DriverManager', 'Use PreparedStatement with parameters, never string concatenation', 'Read ResultSets and map rows to records', 'Control transactions with setAutoCommit(false), commit and rollback', 'Batch inserts and close resources with try-with-resources'],
  met: ['Injection risk', 'Connection setup per request', 'Leaked connections', 'Insert round trips'],
  nodes: {
    app: { x: 140, y: 110, l: 'Java service', i: 'code', sub: 'OrderRepository', w: 190 },
    pool: { x: 440, y: 110, l: 'HikariCP DataSource', i: 'layers', sub: 'pooled connections', w: 240 },
    drv: { x: 440, y: 260, l: 'MySQL Connector/J', i: 'chip', sub: 'jdbc:mysql://…', w: 230 },
    ps: { x: 140, y: 290, l: 'PreparedStatement', i: 'filter', sub: '? placeholders', w: 210 },
    db: { k: 'db', x: 800, y: 180, l: 'MySQL 8', i: 'db', sub: 'shop', w: 150 },
    note: { k: 'text', x: 520, y: 430, w: 700, l: 'JAVA', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'JDBC', h: 'Java’s standard database API',
      p: ['**JDBC** (Java Database Connectivity, `java.sql` / `javax.sql`) is the standard interface every Java database library builds on: Hibernate, Spring’s JdbcTemplate, jOOQ, MyBatis all call JDBC underneath. A vendor **driver** implements it; for MySQL that is **MySQL Connector/J** (`com.mysql:mysql-connector-j`), addressed by URLs like `jdbc:mysql://db:3306/shop?useSSL=true&serverTimezone=UTC`.', 'Understanding raw JDBC explains what the higher layers do for you, and what goes wrong when they are misused.'],
      c: ['key', 'JDBC = the Java interface; Connector/J = the MySQL implementation of it.'],
      show: ['app', 'db', 'note'], o: { note: { t: '<dependency> com.mysql:mysql-connector-j:9.x </dependency>' } }, m: ['?', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Architecture', h: 'Theory: JDBC’s architecture and driver model',
      p: ['**JDBC** (Java Database Connectivity, since JDK 1.1 in 1997) is a set of interfaces in `java.sql` and `javax.sql`: Connection, Statement, PreparedStatement, CallableStatement, ResultSet, DataSource. The JDK contains no database code; each vendor ships a **driver** that implements those interfaces. For MySQL that is **MySQL Connector/J** (`com.mysql:mysql-connector-j`), a “type 4” driver: pure Java, speaking the MySQL protocol directly over a socket.',
        'Since JDBC 4.0, drivers register themselves through the Java ServiceLoader mechanism, so the old `Class.forName("com.mysql.cj.jdbc.Driver")` line is no longer needed. The connection URL selects the driver and carries options: `jdbc:mysql://db:3306/shop?sslMode=REQUIRED&serverTimezone=UTC&rewriteBatchedStatements=true`.',
        'Every higher-level Java persistence tool sits on top of JDBC: JPA/Hibernate generate SQL and execute it through PreparedStatements; Spring’s JdbcTemplate and Spring Data wrap it; jOOQ, MyBatis and Liquibase use it too. So JDBC concepts (connections, statements, transactions, result sets, batches) are the foundation for debugging every one of them: when Hibernate is slow, you end up reading the JDBC statements it sent.'],
      c: ['key', 'JDBC = standard interfaces; Connector/J = MySQL’s implementation. Hibernate, Spring and Liquibase all run on JDBC.'],
      o: { note: { t: 'app → JPA / Spring Data → Hibernate → JDBC (java.sql) → Connector/J → MySQL protocol → mysqld' } } },
    { tag: 'CONCEPT', n: 'Connections', h: 'DriverManager vs DataSource and pools',
      p: ['`DriverManager.getConnection(url, user, pw)` opens a brand-new TCP connection, TLS handshake and MySQL authentication every time: fine for a one-off tool, far too slow per web request. Applications use a **DataSource** backed by a connection pool, almost always **HikariCP** (Spring Boot’s default): `HikariConfig` with `jdbcUrl`, credentials, `maximumPoolSize`, `connectionTimeout`, `maxLifetime` (keep it below MySQL’s `wait_timeout`).', '`dataSource.getConnection()` borrows a pooled connection; `close()` returns it to the pool rather than closing the socket.'],
      c: ['tip', 'Set Hikari maxLifetime a bit shorter than MySQL wait_timeout to avoid “communications link failure”.'],
      add: ['pool', 'drv'], o: { pool: { s: 'good' }, drv: { s: 'good' }, note: { t: 'HikariDataSource ds = new HikariDataSource(cfg); try (Connection c = ds.getConnection()) { … }  // returns to pool' } }, f: [['app', 'pool', 'good', 'borrow'], ['pool', 'drv', 'good', ''], ['drv', 'db', 'good', 'TCP 3306']], m: ['?', '+pooled', '?', '?'] },
    { tag: 'PROBLEM', n: 'Concatenation', h: 'String concatenation = SQL injection',
      p: ['`stmt.executeQuery("SELECT * FROM customers WHERE email = ‘" + email + "’")` with a `Statement` turns user input into SQL. The input `x’ OR ‘1’=‘1` returns every customer; worse inputs can modify data if the driver allows multiple statements. It is the same vulnerability as in Python, with the same cause: data spliced into code.', 'Never use `Statement` with values built from input.'],
      c: ['warn', 'Statement + string concatenation with user input = SQL injection.'],
      o: { db: { s: 'bad', sub: 'all customers returned' }, note: { t: '"… WHERE email = ‘" + email + "’"  with email = x’ OR ‘1’=‘1' } }, f: [['app', 'db', 'bad', 'concatenated SQL']], m: ['!yes', 'pooled', '?', '?'] },
    { tag: 'SOLUTION', n: 'PreparedStatement', h: 'PreparedStatement and ? placeholders',
      p: ['`PreparedStatement ps = conn.prepareStatement("SELECT id, name FROM customers WHERE email = ?"); ps.setString(1, email);` The SQL text and the values travel separately (with `useServerPrepStmts=true`, as a true server-side prepared statement), so the value can never change the query structure. Typed setters (`setLong`, `setBigDecimal`, `setObject` with `java.time` types) handle quoting and conversion.', 'Placeholders work for values only; table/column names and sort directions must come from allow-lists in code.'],
      c: ['key', 'PreparedStatement with ? and typed setters for every value.'],
      add: ['ps'], o: { ps: { s: 'good' }, db: { s: 'good', sub: '0 rows for the attack' }, note: { t: 'ps = c.prepareStatement("… WHERE email = ?"); ps.setString(1, email); ps.executeQuery()' } }, f: [['ps', 'pool', 'good', 'SQL + params']], d: ['+ Injection impossible through values', '+ Typed conversions'], m: ['+no', 'pooled', '?', '?'] },
    { tag: 'SOLUTION', n: 'ResultSet', h: 'Reading results into records',
      p: ['`try (ResultSet rs = ps.executeQuery()) { while (rs.next()) { list.add(new Customer(rs.getLong("id"), rs.getString("name"))); } }`. Read by column label, not index. For nullable numbers, `getLong` returns 0 for NULL, so check `rs.wasNull()` or use `rs.getObject("col", Long.class)`. Map DATETIME to `LocalDateTime` (`rs.getObject("ordered_at", LocalDateTime.class)`) and DECIMAL to `BigDecimal`.', 'Java records make tidy row types: `record Customer(long id, String name) {}`.'],
      c: ['warn', 'rs.getInt/getLong return 0 for SQL NULL. Use getObject(..., Long.class) or wasNull().'],
      o: { note: { t: 'new Customer(rs.getLong("id"), rs.getString("name"), rs.getObject("joined_at", LocalDate.class))' } } },
    { tag: 'CONCEPT', n: 'Transactions', h: 'Transactions in JDBC',
      p: ['JDBC connections start with **autocommit on**: each statement commits immediately. For multi-statement work: `conn.setAutoCommit(false); ... conn.commit();` and `conn.rollback()` in the catch block. Set the isolation level with `conn.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED)` if you need something other than InnoDB’s default REPEATABLE READ.', 'Before returning a connection to the pool, restore autocommit (HikariCP resets it, but explicit is safer). Frameworks like Spring wrap this pattern in `@Transactional`.'],
      c: ['key', 'setAutoCommit(false) → work → commit(); rollback() on any exception.'],
      o: { pool: { sub: 'connection in a transaction' }, note: { t: 'c.setAutoCommit(false); reserveStock(); insertOrder(); c.commit();  catch → c.rollback()' } }, m: ['no', 'pooled', '?', '?'] },
    { tag: 'SOLUTION', n: 'Batches & cleanup', h: 'Batching and try-with-resources',
      p: ['For many inserts: `ps.addBatch()` per row, `ps.executeBatch()` every 1,000 rows, inside one transaction. Add `rewriteBatchedStatements=true` to the MySQL JDBC URL so Connector/J rewrites the batch into multi-row INSERT statements: often 10–50× faster.', 'Every `Connection`, `PreparedStatement` and `ResultSet` must be closed, even on exceptions; **try-with-resources** does it automatically. A leaked connection never returns to the pool, and after `maximumPoolSize` leaks the application hangs waiting for connections.'],
      c: ['tip', 'rewriteBatchedStatements=true is the single biggest win for bulk inserts into MySQL.'],
      o: { pool: { s: 'good', sub: 'all returned (try-with-resources)' }, note: { t: 'jdbc:mysql://db/shop?rewriteBatchedStatements=true · ps.addBatch() ×1000 → executeBatch()' } }, m: ['no', 'pooled', '+0', '+few'] },
    { tag: 'CONCEPT', n: 'Useful URL options', h: 'Connector/J options that change behaviour',
      p: ['A few Connector/J URL properties have large effects. `rewriteBatchedStatements=true` turns a JDBC batch of single-row INSERTs into multi-row `INSERT … VALUES (…), (…), …` statements, often making bulk inserts 10× or more faster. `useServerPrepStmts=true` uses server-side prepared statements (by default Connector/J emulates them on the client, which is usually faster for one-off statements); combine with `cachePrepStmts=true` when the same statements repeat.',
        '`sslMode=REQUIRED` (or `VERIFY_IDENTITY` to also check the server certificate) encrypts the connection; production connections should never be in clear text. `connectionTimeZone=UTC` (formerly serverTimezone) and `forceConnectionTimeZoneToSession=true` make java.time ↔ DATETIME/TIMESTAMP conversions predictable instead of depending on the JVM’s default zone.',
        'Timeouts protect the application from a slow or unreachable database: `connectTimeout` and `socketTimeout` (milliseconds) on the driver, plus the pool’s `connectionTimeout` (HikariCP: how long to wait for a free connection). Without them, a network problem can leave request threads hanging for minutes, and the whole service stalls when the pool is exhausted.'],
      c: ['tip', 'For bulk inserts with MySQL, add rewriteBatchedStatements=true to the JDBC URL.'],
      table: [['Property', 'Effect'], ['rewriteBatchedStatements=true', 'batches become multi-row INSERTs'], ['sslMode=VERIFY_IDENTITY', 'TLS + certificate check'], ['connectionTimeZone=UTC', 'predictable time conversions'], ['connectTimeout / socketTimeout', 'fail fast instead of hanging']],
      o: { note: { t: 'jdbc:mysql://db:3306/shop?sslMode=REQUIRED&connectionTimeZone=UTC&rewriteBatchedStatements=true' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: JDBC with MySQL',
      table: [['Topic', 'Rule'], ['Driver', 'mysql-connector-j, jdbc:mysql:// URL'], ['Connections', 'HikariCP DataSource, maxLifetime < wait_timeout'], ['Values', 'PreparedStatement + ? + typed setters'], ['NULLs', 'getObject(col, Type.class) or wasNull()'], ['Types', 'LocalDateTime, BigDecimal'], ['Transactions', 'setAutoCommit(false), commit, rollback'], ['Bulk', 'addBatch/executeBatch + rewriteBatchedStatements'], ['Cleanup', 'try-with-resources everywhere']],
      c: ['tip', 'Next: JPA and Hibernate, which generate this JDBC for you.'],
      o: { note: { t: 'Pooled connections, prepared statements, explicit transactions, always closed.' } }, m: ['no', 'pooled', '0', 'few'] },
  ],
  code: { title: 'JAVA', src: `// Maven: com.mysql:mysql-connector-j, com.zaxxer:HikariCP
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class OrderRepository {
    record Customer(long id, String name, String email) {}
    record Item(long productId, int qty, BigDecimal unitPrice) {}

    private final HikariDataSource ds;

    public OrderRepository() {
        HikariConfig cfg = new HikariConfig();
        cfg.setJdbcUrl("jdbc:mysql://127.0.0.1:3306/shop?serverTimezone=UTC"
                + "&rewriteBatchedStatements=true&useServerPrepStmts=true");
        cfg.setUsername(System.getenv("MYSQL_USER"));
        cfg.setPassword(System.getenv("MYSQL_PASSWORD"));
        cfg.setMaximumPoolSize(10);
        cfg.setMaxLifetime(25 * 60_000);          // below MySQL wait_timeout
        ds = new HikariDataSource(cfg);
    }

    public List<Customer> findByCity(String city) throws SQLException {
        String sql = "SELECT id, name, email FROM customers WHERE city = ? ORDER BY name";
        try (Connection c = ds.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, city);                 // value travels separately: no injection
            try (ResultSet rs = ps.executeQuery()) {
                List<Customer> out = new ArrayList<>();
                while (rs.next()) {
                    out.add(new Customer(rs.getLong("id"), rs.getString("name"), rs.getString("email")));
                }
                return out;
            }
        }
    }

    /** Reserve stock and create the order atomically. */
    public long placeOrder(long customerId, List<Item> items) throws SQLException {
        try (Connection c = ds.getConnection()) {
            c.setAutoCommit(false);
            try {
                long orderId;
                try (PreparedStatement ps = c.prepareStatement(
                        "INSERT INTO orders (customer_id, ordered_at, status) VALUES (?, ?, 'pending')",
                        Statement.RETURN_GENERATED_KEYS)) {
                    ps.setLong(1, customerId);
                    ps.setObject(2, LocalDateTime.now(java.time.ZoneOffset.UTC));
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) { keys.next(); orderId = keys.getLong(1); }
                }
                try (PreparedStatement stock = c.prepareStatement(
                        "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?");
                     PreparedStatement line = c.prepareStatement(
                        "INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?)")) {
                    for (Item it : items) {
                        stock.setInt(1, it.qty()); stock.setLong(2, it.productId()); stock.setInt(3, it.qty());
                        if (stock.executeUpdate() == 0) throw new SQLException("Out of stock: " + it.productId());
                        line.setLong(1, orderId); line.setLong(2, it.productId());
                        line.setInt(3, it.qty()); line.setBigDecimal(4, it.unitPrice());
                        line.addBatch();
                    }
                    line.executeBatch();               // rewritten into a multi-row INSERT
                }
                c.commit();
                return orderId;
            } catch (SQLException e) {
                c.rollback();
                throw e;
            } finally {
                c.setAutoCommit(true);
            }
        }
    }
}` },
  quiz: [
    ['Why use HikariCP (a DataSource pool) instead of DriverManager per request?', ['Required by MySQL', 'Opening a connection each time costs TCP, TLS and auth; pools reuse connections', 'DriverManager is deprecated'], 1, 'Pools make connections cheap.'],
    ['How do you safely include a user-supplied value in a JDBC query?', ['String concatenation with escaping', 'PreparedStatement with ? and setString()', 'Statement.executeQuery'], 1, 'Values travel separately from SQL text.'],
    ['What does rewriteBatchedStatements=true do for MySQL?', ['Enables transactions', 'Rewrites JDBC batches into multi-row INSERTs, much faster', 'Disables prepared statements'], 1, 'Fewer statements and round trips.'],
  ],
},

'jpa-hibernate': {
  min: 18,
  learn: ['Explain JPA (the specification) vs Hibernate (the implementation)', 'Map entities with @Entity, @Id, @GeneratedValue and @Column', 'Map relationships with @ManyToOne, @OneToMany and @ManyToMany', 'Understand the persistence context, dirty checking and flush', 'Avoid N+1 with fetch joins and entity graphs', 'Know ID generation and batching specifics on MySQL'],
  met: ['Hand-written SQL', 'Queries per page', 'Lazy-load errors', 'Insert batching'],
  nodes: {
    svc: { x: 140, y: 110, l: 'OrderService', i: 'code', sub: 'works with objects', w: 190 },
    em: { x: 440, y: 110, l: 'EntityManager', i: 'layers', sub: 'persistence context', w: 220 },
    hib: { x: 440, y: 260, l: 'Hibernate', i: 'gear', sub: 'generates SQL, dirty checking', w: 240 },
    jdbc: { x: 760, y: 260, l: 'JDBC / Hikari', i: 'link', sub: 'Connector/J', w: 200 },
    db: { k: 'db', x: 760, y: 100, l: 'MySQL', i: 'db', sub: 'orders, customers', w: 160 },
    note: { k: 'text', x: 470, y: 430, w: 700, l: 'JPA', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Objects vs rows', h: 'Objects in Java, rows in MySQL',
      p: ['Java code works with objects: an `Order` has a `Customer` and a list of `OrderItem`s. MySQL stores rows in tables linked by foreign keys. Writing JDBC mapping code by hand for every class is repetitive. **JPA** (Jakarta Persistence, `jakarta.persistence`) is the standard object-relational mapping API; **Hibernate ORM** is its most widely used implementation and the default in Spring Boot.', 'You annotate classes; Hibernate generates the SQL, maps rows to objects and tracks changes.'],
      c: ['key', 'JPA = specification (annotations, EntityManager, JPQL). Hibernate = implementation.'],
      show: ['svc', 'db', 'note'], o: { note: { t: 'jakarta.persistence.* annotations · org.hibernate.orm:hibernate-core' } }, m: ['!many', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Impedance mismatch', h: 'Theory: the object-relational impedance mismatch',
      p: ['Objects and tables model data differently, and the friction between them is called the **object-relational impedance mismatch**. **Identity**: Java objects have identity (==) and equality (equals), rows have primary keys. **Associations**: objects hold references (customer.getOrders()), tables hold foreign keys and need joins. **Direction**: a reference goes one way, a foreign key can be joined both ways. **Inheritance**: Java has class hierarchies, SQL has none. **Granularity**: an Address value object may be several columns of a customer table.',
        'An ORM such as Hibernate resolves each mismatch with a mapping decision: @Id for identity, @ManyToOne/@OneToMany for associations (with one side owning the foreign key), @Embeddable for value objects, and three inheritance strategies (SINGLE_TABLE with a discriminator column, JOINED with one table per class joined on the key, TABLE_PER_CLASS). **JPA** (Jakarta Persistence) is the standard API for these mappings; **Hibernate** is the most used implementation.',
        'The mismatch never disappears completely. Navigating references (`order.getCustomer().getAddress()`) feels free in Java but may trigger queries; set-based operations (update every price by 5%) are natural in SQL but awkward through entities. Good JPA code knows which side of the boundary each operation belongs on.'],
      c: ['key', 'JPA mappings are answers to the object/relational mismatch: identity, associations, inheritance, granularity.'],
      table: [['Mismatch', 'Objects', 'Tables', 'JPA answer'], ['Identity', '== / equals', 'primary key', '@Id'], ['Associations', 'references', 'foreign keys', '@ManyToOne, @OneToMany'], ['Inheritance', 'class hierarchy', 'none', 'SINGLE_TABLE / JOINED'], ['Granularity', 'value objects', 'columns', '@Embeddable']],
      o: { note: { t: 'customer.getOrders() (reference) ↔ orders.customer_id (foreign key) — the ORM translates' } } },
    { tag: 'CONCEPT', n: 'Entities', h: 'Mapping an entity',
      p: ['`@Entity @Table(name = "orders") class Order { @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id; @Column(nullable = false) LocalDateTime orderedAt; @Enumerated(EnumType.STRING) Status status; }`. `IDENTITY` uses MySQL’s AUTO_INCREMENT. Use `EnumType.STRING`, never the default ORDINAL, which stores 0,1,2 and breaks when you reorder the enum.', 'Prefer letting migrations (Liquibase/Flyway) create the schema and set `spring.jpa.hibernate.ddl-auto=validate` so Hibernate only checks that entities match the tables.'],
      c: ['warn', 'Never use EnumType.ORDINAL: reordering enum constants silently corrupts meaning.'],
      add: ['em', 'hib', 'jdbc'], o: { hib: { s: 'good' }, note: { t: '@Id @GeneratedValue(strategy = IDENTITY) Long id;  @Enumerated(EnumType.STRING) Status status;' } }, f: [['svc', 'em', 'good', 'entities'], ['em', 'hib', 'good', ''], ['hib', 'jdbc', 'good', 'SQL'], ['jdbc', 'db', 'good', '']] },
    { tag: 'CONCEPT', n: 'Relationships', h: 'Relationships and their defaults',
      p: ['`@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id") Customer customer;` maps the foreign key. The inverse side: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) List<OrderItem> items;`. Many-to-many uses `@ManyToMany` with a `@JoinTable`, though a dedicated entity for the junction table is better as soon as it has attributes (like enrollment grade).', 'Danger: `@ManyToOne` and `@OneToOne` default to **EAGER** fetching in JPA. Set them LAZY explicitly and load what you need per query.'],
      c: ['key', 'Make every association LAZY; fetch explicitly per use case.'],
      o: { note: { t: '@ManyToOne(fetch = LAZY) Customer customer · @OneToMany(mappedBy = "order", cascade = ALL, orphanRemoval = true)' } } },
    { tag: 'CONCEPT', n: 'Persistence context', h: 'The persistence context and dirty checking',
      p: ['Inside a transaction, the `EntityManager` keeps a **persistence context**: every entity loaded is tracked, one instance per row (identity map). Change a field (`order.setStatus(SHIPPED)`) and you do not call update: at **flush** (before commit or before a query that needs it), Hibernate compares entities with their loaded snapshots (**dirty checking**) and issues the UPDATEs.', '`persist(newOrder)` schedules an INSERT; `remove(order)` a DELETE. With IDENTITY generation, MySQL must insert immediately to return the id, which is why Hibernate **cannot batch inserts** for IDENTITY entities.'],
      c: ['warn', 'GenerationType.IDENTITY (AUTO_INCREMENT) disables JDBC insert batching in Hibernate.'],
      o: { em: { s: 'good', sub: 'tracks loaded entities' }, note: { t: 'order.setStatus(SHIPPED);  // at commit → UPDATE orders SET status=? WHERE id=?' } }, m: ['0', '?', '?', '!off'] },
    { tag: 'PROBLEM', n: 'N+1', h: 'N+1 queries and LazyInitializationException',
      p: ['`List<Order> orders = em.createQuery("select o from Order o", Order.class).setMaxResults(50).getResultList();` then `o.getCustomer().getName()` in a loop: 1 query for orders + 50 for customers. If the loop runs after the transaction closed (in a view or JSON serializer), you get `LazyInitializationException: could not initialize proxy - no Session` instead.', 'Spring Boot’s default `spring.jpa.open-in-view=true` hides the exception by keeping the session open during rendering, which hides N+1 queries too. Many teams set it to false.'],
      c: ['warn', 'open-in-view=true masks lazy-loading problems; prefer false and explicit fetching.'],
      o: { hib: { s: 'bad', sub: '51 queries' }, db: { s: 'hot' }, note: { t: 'select … from orders limit 50; select … from customers where id=? ×50' } }, m: ['0', '!51', '!yes', 'off'] },
    { tag: 'SOLUTION', n: 'Fetch joins', h: 'Fetch joins and entity graphs',
      p: ['Load what the use case needs in the query: JPQL `select o from Order o join fetch o.customer where o.status = :s` loads orders and customers in **one** SQL join. For collections, `join fetch o.items` with pagination is risky (Hibernate paginates in memory with a warning); instead load the page of ids first, then fetch items with `where o.id in :ids`, or enable `@BatchSize(size = 50)` / `hibernate.default_batch_fetch_size` so lazy collections load in IN-batches.', '`@EntityGraph(attributePaths = {"customer", "items"})` declares the same thing on Spring Data repository methods.'],
      c: ['tip', 'join fetch for to-one, batch fetching (default_batch_fetch_size) for collections.'],
      o: { hib: { s: 'good', sub: '2 queries' }, db: { s: 'good' }, note: { t: 'select o from Order o join fetch o.customer … · hibernate.default_batch_fetch_size=50' } }, m: ['0', '+2', '+no', 'off'] },
    { tag: 'SOLUTION', n: 'Batching on MySQL', h: 'Batch inserts with MySQL',
      p: ['To batch inserts, use an ID strategy that does not require an immediate INSERT: `GenerationType.SEQUENCE` is not native in MySQL, but Hibernate can use a **table-based** or pooled optimizer, or you can assign ids in the application (UUIDv7, Snowflake-style). Then set `hibernate.jdbc.batch_size=50`, `hibernate.order_inserts=true`, `hibernate.order_updates=true`, and `rewriteBatchedStatements=true` on the JDBC URL.', 'For truly bulk loads (millions of rows), skip the ORM: use JDBC batches or `LOAD DATA INFILE`.'],
      c: ['tip', 'ORMs are for business transactions; bulk loads belong to JDBC batches or LOAD DATA.'],
      o: { jdbc: { sub: 'batch_size=50, rewriteBatchedStatements' }, note: { t: 'hibernate.jdbc.batch_size=50 · order_inserts=true · ids not IDENTITY' } }, m: ['0', '2', 'no', '+on'] },
    { tag: 'CONCEPT', n: 'Entity states', h: 'The entity lifecycle: transient, managed, detached, removed',
      p: ['Every JPA entity instance is in one of four states relative to a persistence context. **Transient** (new): created with `new`, unknown to JPA, no row yet. **Managed**: associated with the current persistence context, either because you called `persist()` or because it was loaded by a query or find(); changes to it are tracked and flushed automatically (dirty checking). **Detached**: was managed, but the persistence context closed (end of transaction or request); changes are no longer tracked. **Removed**: scheduled for deletion at the next flush.',
        'Most confusing JPA bugs are state bugs. Changing a detached entity and expecting it to be saved (nothing happens). Calling `merge()` and continuing to use the old object instead of the managed copy merge() returns. Accessing a lazy collection on a detached entity (LazyInitializationException). Calling `persist()` on an entity that already has an id from a previous request (EntityExistsException or a duplicate key).',
        'In Spring applications the persistence context usually lives as long as the `@Transactional` method. Inside it, loaded entities are managed and changes are saved on commit; outside it (in the controller, in JSON serialisation), they are detached. Map entities to DTOs or projections at the service boundary, and the detached-state surprises largely disappear.'],
      c: ['warn', 'Changes to a detached entity are not saved. Load it inside the transaction, or use the object merge() returns.'],
      table: [['State', 'Tracked?', 'How it gets there'], ['Transient', 'no', 'new Customer()'], ['Managed', 'yes (dirty checking)', 'persist(), find(), query'], ['Detached', 'no', 'context closed, detach()'], ['Removed', 'until flush', 'remove()']],
      o: { note: { t: 'new → persist() → managed → (transaction ends) → detached → merge() → managed copy' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: JPA and Hibernate',
      table: [['Topic', 'Rule'], ['JPA vs Hibernate', 'Spec vs implementation'], ['IDs', 'IDENTITY = AUTO_INCREMENT (no insert batching)'], ['Enums', 'EnumType.STRING'], ['Associations', 'LAZY everywhere, fetch per query'], ['Updates', 'Dirty checking at flush'], ['N+1', 'join fetch, entity graphs, batch fetch size'], ['open-in-view', 'Prefer false'], ['Schema', 'Migrations + ddl-auto=validate']],
      c: ['tip', 'Next: Spring Data JPA repositories.'],
      o: { note: { t: 'Objects in code, deliberate SQL underneath.' } }, m: ['0', '2', 'no', 'on'] },
  ],
  code: { title: 'JAVA', src: `import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)      // MySQL AUTO_INCREMENT
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(unique = true, length = 254)
    private String email;
    // getters/setters omitted
}

@Entity
@Table(name = "orders")
public class Order {
    public enum Status { PENDING, PAID, SHIPPED, CANCELLED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)          // default would be EAGER
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Column(name = "ordered_at", nullable = false)
    private LocalDateTime orderedAt;

    @Enumerated(EnumType.STRING)                                  // never ORDINAL
    @Column(nullable = false, length = 20)
    private Status status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 50)
    private List<OrderItem> items = new ArrayList<>();

    public void ship() { this.status = Status.SHIPPED; }           // dirty checking → UPDATE at flush
}

@Entity
@Table(name = "order_items")
public class OrderItem {
    @EmbeddedId private OrderItemId id;
    @MapsId("orderId") @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "order_id")
    private Order order;
    private int qty;
    @Column(name = "unit_price", precision = 10, scale = 2)
    private BigDecimal unitPrice;
}

@Embeddable
record OrderItemId(Long orderId, Long productId) implements java.io.Serializable {}

// Querying without N+1
class OrderQueries {
    @PersistenceContext EntityManager em;

    List<Order> paidWithCustomers() {
        return em.createQuery("""
                select o from Order o
                join fetch o.customer
                where o.status = :s
                order by o.orderedAt desc""", Order.class)
            .setParameter("s", Order.Status.PAID)
            .setMaxResults(50)
            .getResultList();      // 1 query; items load in IN-batches of 50 if touched
    }
}

// application.properties
// spring.jpa.hibernate.ddl-auto=validate
// spring.jpa.open-in-view=false
// spring.jpa.properties.hibernate.default_batch_fetch_size=50
// spring.jpa.properties.hibernate.jdbc.batch_size=50
// spring.jpa.properties.hibernate.order_inserts=true` },
  quiz: [
    ['What is the default fetch type of @ManyToOne in JPA?', ['LAZY', 'EAGER', 'NONE'], 1, 'Set it to LAZY explicitly.'],
    ['Why does GenerationType.IDENTITY prevent Hibernate insert batching?', ['MySQL forbids batching', 'The id is only known after each INSERT executes, so inserts run immediately', 'IDENTITY is deprecated'], 1, 'AUTO_INCREMENT values come from the database per row.'],
    ['How do you load 50 orders with their customers in one query?', ['Loop and call getCustomer()', 'JPQL join fetch o.customer', 'Set EAGER on everything'], 1, 'Fetch explicitly per use case.'],
  ],
},

'spring-data-jpa': {
  min: 15,
  learn: ['Create repositories by extending JpaRepository', 'Use derived query methods and @Query (JPQL and native MySQL)', 'Page and sort results with Pageable', 'Use projections (DTOs/interfaces) for read endpoints', 'Manage transactions with @Transactional and know its pitfalls', 'Write modifying queries and understand their effects on the persistence context'],
  met: ['Boilerplate DAO code', 'Columns loaded for lists', 'Transaction bugs', 'Queries per page'],
  nodes: {
    ctrl: { x: 140, y: 110, l: 'OrderController', i: 'route', sub: 'GET /orders?page=2', w: 210 },
    svc: { x: 440, y: 110, l: 'OrderService', i: 'gear', sub: '@Transactional', w: 200 },
    repo: { x: 440, y: 260, l: 'OrderRepository', i: 'layers', sub: 'extends JpaRepository', w: 240 },
    hib: { x: 780, y: 260, l: 'Hibernate', i: 'code', sub: 'generated SQL', w: 180 },
    db: { k: 'db', x: 780, y: 110, l: 'MySQL', i: 'db', sub: 'LIMIT ?, ?', w: 150 },
    note: { k: 'text', x: 470, y: 430, w: 700, l: 'SPRING', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Boilerplate', h: 'DAO classes that all look the same',
      p: ['Every entity in the shop had a hand-written DAO: `findById`, `findAll`, `save`, `delete`, plus a few custom finders, each with EntityManager boilerplate. **Spring Data JPA** generates repository implementations at runtime from interfaces: declare `interface OrderRepository extends JpaRepository<Order, Long> {}` and you get CRUD, paging and sorting.', 'Spring Boot auto-configures the DataSource (HikariCP), Hibernate and transactions from `spring.datasource.url=jdbc:mysql://...`.'],
      c: ['key', 'Spring Data JPA turns repository interfaces into working data access code.'],
      show: ['ctrl', 'db', 'note'], o: { note: { t: 'spring.datasource.url=jdbc:mysql://db:3306/shop · interface OrderRepository extends JpaRepository<Order, Long>' } }, m: ['!12 DAOs', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Repository pattern', h: 'Theory: the repository pattern and how Spring implements it',
      p: ['The **repository** pattern (Domain-Driven Design) presents stored objects as an in-memory-like collection: `customers.findByEmail(…)`, `customers.save(c)`. The rest of the code depends on the interface, not on SQL or on JPA details, which keeps business logic readable and testable.',
        'Spring Data JPA writes the implementation for you. At startup it scans interfaces extending `JpaRepository<Customer, Long>` and creates a runtime **proxy** for each. Calls to inherited methods (save, findById, findAll, delete) are delegated to a generic implementation, `SimpleJpaRepository`, which uses the EntityManager. For other methods it **parses the method name**: `findByCityAndJoinedAtAfter(String city, LocalDate d)` becomes the JPQL `SELECT c FROM Customer c WHERE c.city = ?1 AND c.joinedAt > ?2`, validated at startup so typos fail fast.',
        'Knowing this demystifies its behaviour. `save()` calls `persist()` for new entities (id null) and `merge()` for others. Every repository method is transactional by default (read-only for queries), but those transactions join the surrounding @Transactional one if there is one. And method-name queries are convenient for simple filters; once a name gets long, an explicit @Query is clearer.'],
      c: ['key', 'Spring Data generates repository proxies: CRUD from SimpleJpaRepository, finders parsed from method names.'],
      o: { note: { t: 'findByCityAndJoinedAtAfter(city, d) → SELECT c FROM Customer c WHERE c.city = ?1 AND c.joinedAt > ?2' } } },
    { tag: 'SOLUTION', n: 'Derived queries', h: 'Derived query methods',
      p: ['Method names become queries: `List<Order> findByStatusAndOrderedAtAfter(Status s, LocalDateTime t)` generates `where o.status = ?1 and o.orderedAt > ?2`. `Optional<Customer> findByEmail(String email)`, `long countByStatus(Status s)`, `boolean existsByEmail(String e)`. Parameters are always bound, never concatenated.', 'Keep them short. When a name grows to `findByStatusInAndCustomerCityAndOrderedAtBetweenOrderByOrderedAtDesc`, switch to `@Query`.'],
      c: ['tip', 'Derived queries for simple finders; @Query once the method name becomes a sentence.'],
      add: ['repo', 'hib'], o: { repo: { s: 'good' }, hib: { s: 'good' }, note: { t: 'findByStatusAndOrderedAtAfter(PAID, t) → select … where status=? and ordered_at>?' } }, f: [['repo', 'hib', 'good', 'derived'], ['hib', 'db', 'good', 'SQL']], m: ['+0', '?', '?', '?'] },
    { tag: 'SOLUTION', n: '@Query', h: '@Query: JPQL and native MySQL',
      p: ['`@Query("select o from Order o join fetch o.customer where o.status = :status")` writes JPQL (entity names and fields, portable). `@Query(value = "SELECT ... FROM orders WHERE ... ", nativeQuery = true)` runs MySQL SQL directly, useful for window functions, `JSON_TABLE`, index hints or full-text `MATCH ... AGAINST`. Named parameters bind with `@Param("status")`.', 'Native queries tie you to MySQL and bypass entity mapping unless you return entities or projections explicitly; use them where MySQL features earn it.'],
      c: ['key', 'JPQL for entity queries; nativeQuery = true for MySQL-specific SQL.'],
      o: { repo: { sub: '@Query (JPQL / native)' }, note: { t: '@Query(value = "SELECT … ROW_NUMBER() OVER (…) …", nativeQuery = true)' } } },
    { tag: 'SOLUTION', n: 'Paging', h: 'Paging and sorting',
      p: ['`Page<Order> findByStatus(Status s, Pageable p)` with `PageRequest.of(2, 20, Sort.by("orderedAt").descending())` generates `ORDER BY ordered_at DESC LIMIT 40, 20` plus a `SELECT COUNT(*)` for the total. Use `Slice<Order>` when you do not need the total: it fetches one extra row to know if there is a next page, avoiding the expensive count.', 'Deep pages still pay OFFSET costs; for infinite scroll over big tables, use keyset queries (`where o.id < :lastId order by o.id desc`).'],
      c: ['tip', 'Slice instead of Page avoids COUNT(*) on every request.'],
      add: ['ctrl'], o: { ctrl: { s: 'good' }, db: { sub: 'LIMIT 40, 20' }, note: { t: 'PageRequest.of(2, 20, Sort.by("orderedAt").descending()) → … LIMIT 40, 20 + COUNT(*)' } }, f: [['ctrl', 'svc', 'acc2', 'page 2'], ['svc', 'repo', 'good', 'Pageable']] },
    { tag: 'SOLUTION', n: 'Projections', h: 'Projections: load only what you show',
      p: ['A list screen needs id, date, status and customer name, not whole entity graphs. Interface projections (`interface OrderSummary { Long getId(); LocalDateTime getOrderedAt(); String getCustomerName(); }`) or record DTOs (`select new com.shop.OrderSummary(o.id, o.orderedAt, c.name) from Order o join o.customer c`) make Hibernate select only those columns, with no dirty checking overhead.', 'Read-only methods also benefit from `@Transactional(readOnly = true)`, which lets Hibernate skip flush and snapshot work.'],
      c: ['tip', 'Projections for read endpoints; entities for changing data.'],
      o: { note: { t: 'select new OrderSummary(o.id, o.orderedAt, c.name) from Order o join o.customer c' } }, m: ['0', '+4 cols', '?', '+1'] },
    { tag: 'PROBLEM', n: '@Transactional traps', h: '@Transactional pitfalls',
      p: ['`@Transactional` on a service method opens a transaction, binds a connection, and commits when the method returns (rolls back on unchecked exceptions). Classic traps: calling a `@Transactional` method from **another method of the same class** bypasses the Spring proxy, so no transaction starts; **checked exceptions** do not trigger rollback unless you add `rollbackFor = Exception.class`; and doing slow HTTP calls inside the transaction holds a DB connection and row locks the whole time.', 'Also, `@Modifying @Query("update ...")` runs SQL directly and leaves already-loaded entities stale unless you set `clearAutomatically = true`.'],
      c: ['warn', 'Self-invocation skips @Transactional; checked exceptions do not roll back by default.'],
      o: { svc: { s: 'bad', sub: 'self-invocation: no transaction' }, note: { t: 'this.placeOrder(…)  // same class → proxy bypassed → no transaction' } }, m: ['0', '4 cols', '!yes', '1'] },
    { tag: 'SOLUTION', n: 'Transaction design', h: 'Designing transactions in Spring',
      p: ['Put `@Transactional` on public service methods that represent one business operation (place order, refund), called from controllers or other beans. Keep them short: call external APIs before or after, not during. Use `rollbackFor = Exception.class` if your code throws checked exceptions. For read-heavy endpoints, `@Transactional(readOnly = true)`; Spring can route read-only transactions to MySQL replicas with a routing DataSource.', 'Pair with optimistic locking (`@Version` column) for concurrent edits: Hibernate adds `WHERE version = ?` to updates and throws `OptimisticLockException` on conflicts.'],
      c: ['key', 'One business operation = one public @Transactional service method, short and free of slow I/O.'],
      o: { svc: { s: 'good', sub: '@Transactional, short' }, note: { t: '@Version long version;  → UPDATE … SET …, version = version + 1 WHERE id = ? AND version = ?' } }, f: [['ctrl', 'svc', 'acc2', ''], ['svc', 'repo', 'good', 'one transaction'], ['repo', 'hib', 'good', ''], ['hib', 'db', 'good', '']], m: ['0', '4 cols', '+no', '1'] },
    { tag: 'SOLUTION', n: 'Locking', h: 'Optimistic and pessimistic locking in Spring Data',
      p: ['Two users edit the same product price at the same time; the second save silently overwrites the first. JPA offers two remedies. **Optimistic locking**: add a version column, `@Version private long version;`. Every UPDATE becomes `UPDATE products SET …, version = version + 1 WHERE id = ? AND version = ?`; if another transaction changed the row first, zero rows match and JPA throws `OptimisticLockException` (Spring: ObjectOptimisticLockingFailureException). The application can reload and retry or ask the user.',
        '**Pessimistic locking** takes a database lock when reading: `@Lock(LockModeType.PESSIMISTIC_WRITE) Optional<Product> findWithLockById(Long id);` issues `SELECT … FOR UPDATE`, so a second transaction waits until the first commits. Use it for short, high-contention operations where a conflict is likely and retrying is expensive (decrementing stock during checkout).',
        'Optimistic locking is the better default for user-facing edits: no locks are held while a human thinks, and conflicts are detected rather than prevented. Pessimistic locking belongs inside short transactions only. Both are the JPA face of what module 09 taught: lost updates must be prevented explicitly, the isolation level alone does not do it.'],
      c: ['tip', 'Add @Version to entities users edit: concurrent overwrites become OptimisticLockException instead of lost updates.'],
      o: { note: { t: '@Version → UPDATE … SET version = version + 1 WHERE id = ? AND version = ? · @Lock(PESSIMISTIC_WRITE) → FOR UPDATE' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Spring Data JPA',
      table: [['Feature', 'Use'], ['JpaRepository<T, ID>', 'CRUD, paging, sorting for free'], ['Derived queries', 'Simple finders by method name'], ['@Query', 'JPQL; nativeQuery for MySQL SQL'], ['Pageable / Slice', 'LIMIT/OFFSET; Slice skips COUNT'], ['Projections', 'Load only displayed columns'], ['@Transactional', 'Public service methods; mind self-invocation'], ['@Modifying', 'clearAutomatically = true'], ['@Version', 'Optimistic locking']],
      c: ['tip', 'Next: Liquibase and Flyway for versioned schema changes.'],
      o: { note: { t: 'Interfaces for access, services for transactions, SQL awareness throughout.' } }, m: ['0', '4 cols', 'no', '1'] },
  ],
  code: { title: 'JAVA', src: `// application.properties
// spring.datasource.url=jdbc:mysql://db:3306/shop?serverTimezone=UTC&rewriteBatchedStatements=true
// spring.datasource.username=\${DB_USER}
// spring.datasource.password=\${DB_PASSWORD}
// spring.jpa.hibernate.ddl-auto=validate
// spring.jpa.open-in-view=false

import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStatusAndOrderedAtAfter(Order.Status status, LocalDateTime after);

    Slice<OrderSummary> findByStatus(Order.Status status, Pageable pageable);   // no COUNT(*)

    @EntityGraph(attributePaths = {"customer"})
    Optional<Order> findWithCustomerById(Long id);

    @Query("select o from Order o join fetch o.customer c where c.city = :city")
    List<Order> findByCustomerCity(@Param("city") String city);

    @Query(value = """
            SELECT customer_id, id, ordered_at
            FROM (SELECT customer_id, id, ordered_at,
                         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC) AS rn
                  FROM orders) t
            WHERE rn = 1""", nativeQuery = true)
    List<Object[]> latestOrderPerCustomer();                                    // MySQL 8 window function

    @Modifying(clearAutomatically = true)
    @Query("update Order o set o.status = 'CANCELLED' where o.status = 'PENDING' and o.orderedAt < :cutoff")
    int cancelStale(@Param("cutoff") LocalDateTime cutoff);
}

public interface OrderSummary {           // interface projection: only these columns are selected
    Long getId();
    LocalDateTime getOrderedAt();
    Order.Status getStatus();
}

@Service
public class OrderService {
    private final OrderRepository orders;
    public OrderService(OrderRepository orders) { this.orders = orders; }

    @Transactional(readOnly = true)
    public Slice<OrderSummary> paidOrders(int page) {
        return orders.findByStatus(Order.Status.PAID,
                PageRequest.of(page, 20, Sort.by("orderedAt").descending()));
    }

    @Transactional(rollbackFor = Exception.class)
    public void ship(Long orderId) {
        Order o = orders.findById(orderId).orElseThrow();
        o.ship();                          // dirty checking: UPDATE at commit
    }
}` },
  quiz: [
    ['A @Transactional method is called from another method in the same class. What happens?', ['A transaction starts', 'No transaction: the call bypasses the Spring proxy', 'Two transactions start'], 1, 'Call it from another bean or restructure.'],
    ['Why use Slice instead of Page?', ['Slice is sorted', 'Slice avoids the extra COUNT(*) query', 'Page cannot use MySQL'], 1, 'It fetches one extra row to detect a next page.'],
    ['When is nativeQuery = true appropriate?', ['Always', 'For MySQL-specific SQL such as window functions or JSON_TABLE', 'Never'], 1, 'Use JPQL otherwise for portability and mapping.'],
  ],
},

'liquibase-flyway': {
  min: 16,
  learn: ['Explain why Java teams version schema changes', 'Write Liquibase changelogs with changesets (YAML/XML/SQL)', 'Understand the DATABASECHANGELOG table, checksums and preconditions', 'Write and test rollbacks', 'Compare Liquibase with Flyway', 'Run migrations safely with Spring Boot and in CI on MySQL'],
  met: ['Manual ALTERs', 'Envs in sync', 'Rollback ready', 'Changes reviewed'],
  nodes: {
    git: { k: 'doc', x: 150, y: 100, l: 'db.changelog-master.yaml', i: 'doc', sub: 'in Git', w: 250 },
    lb: { x: 470, y: 100, l: 'Liquibase', i: 'gear', sub: 'update / rollback', w: 180 },
    log: { k: 'chips', x: 470, y: 280, w: 330, l: 'DATABASECHANGELOG', c: ['1 create-customers ✓', '2 create-orders ✓', '3 add-notes (new)'] },
    lock: { x: 160, y: 300, l: 'DATABASECHANGELOGLOCK', i: 'lock', sub: 'one runner at a time', w: 260 },
    db: { k: 'db', x: 800, y: 180, l: 'MySQL', i: 'db', sub: 'dev / staging / prod', w: 190 },
    note: { k: 'text', x: 470, y: 440, w: 700, l: 'LIQUIBASE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Schema drift', h: 'JPA entities changed, tables did not',
      p: ['A developer adds `notes` to the `Order` entity. Locally `ddl-auto=update` added the column, so it works. Production uses `validate` and the app fails to start: “Schema-validation: missing column [notes] in table [orders]”. Someone runs an ALTER by hand on production at night; staging is forgotten.', '`ddl-auto=update` is not a migration tool: it never drops or renames, cannot migrate data, and is not reviewable. Java teams use **Liquibase** or **Flyway**.'],
      c: ['warn', 'Never use hibernate ddl-auto=update/create in shared environments. Use versioned migrations.'],
      show: ['git', 'db', 'note'], o: { db: { s: 'bad', sub: 'prod missing notes' }, note: { t: 'Schema-validation: missing column [notes] in table [orders]' } }, m: ['!yes', '!no', '!no', '!no'] },
    { tag: 'THEORY', n: 'State vs migrations', h: 'Theory: state-based vs migration-based schema management',
      p: ['There are two ways to manage schema changes. **State-based** (declarative): you describe the desired final schema, and a tool compares it with the live database and generates the difference (Hibernate’s `ddl-auto=update`, schema comparison tools, Skeema, Atlas in declarative mode). **Migration-based** (imperative): you write each change as an ordered script, and the tool applies the ones not yet applied (Liquibase, Flyway, Alembic).',
        'State-based tools are convenient but must guess **how** to get from A to B. A renamed column looks like “drop old, add new”, which loses data. A type change may need a data conversion the tool cannot know. That is why `ddl-auto=update` is fine for prototypes and dangerous for production. Migration-based tools make every step explicit, reviewable and identical in every environment, including data migrations between DDL steps.',
        'In Java the standard combination is: JPA entities for the mapping, `spring.jpa.hibernate.ddl-auto=validate` (Hibernate only checks that tables match the entities and refuses to start if not), and Liquibase or Flyway for all changes. The entities and the migrations then document the same schema from two sides, and validation catches drift between them at startup.'],
      c: ['key', 'Production schemas change through reviewed migrations; ddl-auto=validate only checks entities match.'],
      table: [['Approach', 'You write', 'Tools', 'Risk'], ['State-based', 'desired schema', 'ddl-auto=update, Atlas', 'guesses renames, can lose data'], ['Migration-based', 'ordered changes', 'Liquibase, Flyway, Alembic', 'more work, explicit and safe']],
      o: { note: { t: 'ddl-auto=update (guesses) ✗ in prod · Liquibase/Flyway migrations + ddl-auto=validate ✓' } } },
    { tag: 'CONCEPT', n: 'Changesets', h: 'Changelogs and changesets',
      p: ['Liquibase reads a **changelog** (YAML, XML, JSON or formatted SQL) containing ordered **changesets**. Each changeset has an `id` and `author` and one or more changes: `createTable`, `addColumn`, `createIndex`, `addForeignKeyConstraint`, `sql`. A master changelog includes per-release files.', 'Changes are described abstractly (`addColumn` with `type: TEXT`), and Liquibase generates MySQL DDL; or write raw SQL changesets when you need MySQL-specific options such as `ALGORITHM=INSTANT`.'],
      c: ['key', 'A changeset (id + author + file) is the unit of change, applied once per database.'],
      add: ['lb'], o: { lb: { s: 'good' }, note: { t: '- changeSet: { id: 3-add-notes, author: mei, changes: [ { addColumn: { tableName: orders, columns: [ { column: { name: notes, type: TEXT } } ] } } ] }' } }, f: [['git', 'lb', 'good', 'reads']] },
    { tag: 'CONCEPT', n: 'Tracking', h: 'DATABASECHANGELOG, checksums and locks',
      p: ['Liquibase records every applied changeset in **DATABASECHANGELOG** (id, author, filename, MD5 checksum, date). `liquibase update` applies only changesets not yet recorded, in order. If someone **edits** an applied changeset, its checksum changes and Liquibase refuses to run: history must not be rewritten; add a new changeset instead.', '**DATABASECHANGELOGLOCK** ensures only one process migrates at a time, so several app instances starting together do not collide (a stale lock after a crash is released with `liquibase release-locks`).'],
      c: ['warn', 'Never edit an applied changeset; its checksum will fail. Add a new one.'],
      add: ['log', 'lock'], o: { log: { hl: [0, 1] }, lock: { s: 'good' }, note: { t: 'DATABASECHANGELOG: id, author, filename, md5sum · applied in order, once' } }, f: [['lb', 'log', 'good', 'record'], ['lb', 'lock', 'good', 'lock']] },
    { tag: 'SOLUTION', n: 'Apply', h: 'Applying with Spring Boot or the CLI',
      p: ['With `org.liquibase:liquibase-core` on the classpath, Spring Boot runs `spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.yaml` at startup, before Hibernate validates the schema. Alternatively run `liquibase update` (CLI, Maven or Gradle plugin) as a separate deployment step, which many teams prefer for production so app startup never blocks on a long migration.', 'Now dev, staging and production converge: each runs the same changelog and applies what it is missing.'],
      c: ['tip', 'Run migrations as a separate deploy step for production; startup migrations suit small apps and dev.'],
      o: { log: { c: ['1 create-customers ✓', '2 create-orders ✓', '3 add-notes ✓'], hl: [2] }, db: { s: 'good', sub: 'all envs in sync' }, note: { t: 'liquibase update → Running Changeset: db/changelog/003-add-notes.yaml::3-add-notes::mei' } }, f: [['lb', 'db', 'good', 'apply pending']], m: ['+no', '+yes', 'no', '+yes'] },
    { tag: 'SOLUTION', n: 'Rollback & preconditions', h: 'Rollbacks and preconditions',
      p: ['Many change types auto-generate rollbacks (`addColumn` → drop column); for `sql` changesets, write a `rollback` block. `liquibase rollback-count 1` or `rollback --tag=release-42` reverts. Test rollbacks in CI, but remember a rollback cannot restore dropped data; production fixes are usually forward changesets.', '**Preconditions** guard changesets: `preConditions: [ { not: { columnExists: { tableName: orders, columnName: notes } } } ]` with `onFail: MARK_RAN` makes a changeset safe on databases where someone already applied the change by hand. **Contexts/labels** (e.g. `context: test`) restrict seed-data changesets to certain environments.'],
      c: ['tip', 'Tag each release (`liquibase tag`) so you can roll back to a known point if needed.'],
      o: { note: { t: 'rollback: dropColumn notes · preConditions: not columnExists → MARK_RAN · context: test for seed data' } }, m: ['no', 'yes', '+yes', 'yes'] },
    { tag: 'CONCEPT', n: 'Flyway', h: 'Flyway: the SQL-first alternative',
      p: ['**Flyway** uses plain SQL files named by version: `V1__create_customers.sql`, `V2__create_orders.sql`, `V3__add_order_notes.sql`, applied in order and recorded in `flyway_schema_history` with checksums. Repeatable migrations (`R__views.sql`) re-run when changed. Spring Boot auto-runs it with `flyway-core` and `flyway-mysql` on the classpath.', 'Choose **Flyway** for simplicity and full control of MySQL SQL; **Liquibase** for database-agnostic changesets, rich preconditions, contexts and generated rollbacks. Both work well; consistency within a team matters more than the choice.'],
      c: ['key', 'Flyway = versioned SQL files. Liquibase = changesets with preconditions and rollbacks.'],
      o: { note: { t: 'db/migration/V3__add_order_notes.sql: ALTER TABLE orders ADD COLUMN notes TEXT NULL, ALGORITHM=INSTANT;' } } },
    { tag: 'CASE', n: 'MySQL specifics', h: 'Case: MySQL rules for Java migrations',
      p: ['Same rules as for Alembic: MySQL DDL **implicitly commits**, so a changeset with several DDL statements can fail halfway; keep **one DDL per changeset** (Liquibase marks a changeset ran only if all its changes succeed). Big tables need online changes (`ALGORITHM=INSTANT/INPLACE` or gh-ost). Use **expand/contract** so the old and new application versions both work during rolling deploys.', 'In CI: start `mysql:8.4` with Testcontainers, run migrations, then run integration tests with `ddl-auto=validate` so entity/schema mismatches fail the build.'],
      c: ['warn', 'One DDL per changeset on MySQL: a failed multi-DDL changeset leaves a partial schema.'],
      o: { note: { t: 'Testcontainers MySQLContainer("mysql:8.4") → liquibase update → @SpringBootTest with ddl-auto=validate' } }, m: ['no', 'yes', 'yes', 'yes'] },
    { tag: 'SOLUTION', n: 'Zero-downtime', h: 'Zero-downtime changes with rolling deployments',
      p: ['With rolling deployments, old and new versions of the application run **at the same time** against one database for several minutes. A migration that renames a column breaks every old instance the moment it runs. Schema changes must therefore be **backward compatible** with the previous application version, which leads to the expand–contract sequence.',
        'Rename `customers.city` to `town` without downtime: **Release 1 (expand)**: changeset adds `town`, the application writes both columns and reads `city`. A data migration copies city into town for existing rows. **Release 2**: the application reads `town` (still writing both). **Release 3 (contract)**: the application stops using `city`, and a changeset drops it. Each release is safe to run alongside the previous one.',
        'Liquibase and Flyway make this manageable because each step is a reviewed, ordered change, and contexts/labels (Liquibase) or separate migration locations (Flyway) let you keep the contract step for a later release. The rule to remember: never combine a breaking schema change and the code that depends on it in one deployment.'],
      c: ['warn', 'In rolling deploys old code meets the new schema. Expand first, switch the code, contract in a later release.'],
      o: { note: { t: 'R1: add town, write both · R2: read town · R3: drop city — each release compatible with the previous' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Liquibase and Flyway',
      table: [['Concept', 'Detail'], ['Changelog / changeset', 'Ordered, id + author, applied once'], ['DATABASECHANGELOG', 'History with checksums'], ['Lock table', 'One migrator at a time'], ['Rollback', 'Generated or explicit; prefer forward fixes'], ['Preconditions / contexts', 'Guards and environment-specific changes'], ['Flyway', 'V1__…sql files, flyway_schema_history'], ['MySQL', 'One DDL per change, online ALTERs, expand/contract'], ['Never', 'ddl-auto=update in shared environments']],
      c: ['tip', 'Next module: capstone projects.'],
      o: { note: { t: 'Schema changes reviewed in Git, applied identically everywhere.' } }, m: ['no', 'yes', 'yes', 'yes'] },
  ],
  code: { title: 'YAML + SQL', src: `# src/main/resources/db/changelog/db.changelog-master.yaml
databaseChangeLog:
  - include: { file: db/changelog/001-create-customers.yaml }
  - include: { file: db/changelog/002-create-orders.yaml }
  - include: { file: db/changelog/003-add-order-notes.yaml }

# db/changelog/002-create-orders.yaml
databaseChangeLog:
  - changeSet:
      id: 2-create-orders
      author: mei
      changes:
        - createTable:
            tableName: orders
            columns:
              - column: { name: id, type: BIGINT UNSIGNED, autoIncrement: true, constraints: { primaryKey: true } }
              - column: { name: customer_id, type: BIGINT UNSIGNED, constraints: { nullable: false,
                          foreignKeyName: fk_orders_customer, references: customers(id) } }
              - column: { name: ordered_at, type: DATETIME(3), constraints: { nullable: false } }
              - column: { name: status, type: VARCHAR(20), constraints: { nullable: false } }
        - createIndex:
            tableName: orders
            indexName: ix_orders_customer_ordered
            columns: [ { column: { name: customer_id } }, { column: { name: ordered_at } } ]

# db/changelog/003-add-order-notes.yaml
databaseChangeLog:
  - changeSet:
      id: 3-add-order-notes
      author: mei
      preConditions:
        - onFail: MARK_RAN
        - not: { columnExists: { tableName: orders, columnName: notes } }
      changes:
        - sql: { sql: "ALTER TABLE orders ADD COLUMN notes TEXT NULL, ALGORITHM=INSTANT" }
      rollback:
        - sql: { sql: "ALTER TABLE orders DROP COLUMN notes" }

# application.properties (Spring Boot)
# spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.yaml
# spring.jpa.hibernate.ddl-auto=validate

# CLI / CI
# liquibase --url=jdbc:mysql://db:3306/shop --username=$DB_USER --password=$DB_PASSWORD update
# liquibase tag release-42
# liquibase rollback-count 1

# --- Flyway equivalent: src/main/resources/db/migration/V3__add_order_notes.sql ---
# ALTER TABLE orders ADD COLUMN notes TEXT NULL, ALGORITHM=INSTANT;` },
  quiz: [
    ['What happens if you edit a changeset that already ran?', ['It re-runs', 'Liquibase detects the checksum change and refuses to continue', 'Nothing'], 1, 'Add a new changeset instead.'],
    ['Why not rely on hibernate ddl-auto=update in production?', ['It is slow', 'It cannot rename, drop or migrate data and is not reviewable or versioned', 'MySQL forbids it'], 1, 'Use Liquibase or Flyway.'],
    ['How does Flyway name migrations?', ['By date only', 'V<version>__<description>.sql files applied in order', 'Random UUIDs'], 1, 'Recorded in flyway_schema_history.'],
  ],
},
};
