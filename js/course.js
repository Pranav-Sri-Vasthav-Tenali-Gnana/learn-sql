// Syllabus: tracks (g), modules and lesson outlines. Lesson content lives in js/lessons/<id>.js.
// SQL in lessons is MySQL 8 syntax unless a lesson compares dialects explicitly.
export const MODULES = [
  { g: 'Foundations', id: 'm01', t: 'Databases & SQL Basics', c: '#fbbf24', lv: 'Beginner', d: 'What relational databases are, the kinds of SQL, and your first queries.', ls: [
    ['what-is-a-database', 'What a Relational Database Is', 'Tables, rows, keys, the RDBMS, and how MySQL runs your query.'],
    ['sql-types-dialects', 'Kinds of SQL: Sublanguages & Dialects', 'DDL, DML, DQL, DCL, TCL, and MySQL vs PostgreSQL vs SQL Server vs Oracle vs SQLite.'],
    ['select-basics', 'SELECT, Columns & Aliases', 'Reading data, expressions, DISTINCT, ORDER BY and LIMIT.'],
    ['where-filtering', 'Filtering with WHERE', 'Comparisons, AND/OR precedence, IN, BETWEEN, LIKE and the logical order of a query.'] ] },
  { g: 'Foundations', id: 'm02', t: 'Tables, Types & Changing Data', c: '#2dd4bf', lv: 'Beginner', d: 'Creating tables with the right types and constraints, and changing data safely.', ls: [
    ['create-tables-types', 'CREATE TABLE & MySQL Data Types', 'INT, DECIMAL, VARCHAR, DATETIME vs TIMESTAMP, utf8mb4 and InnoDB.'],
    ['constraints-keys', 'Keys & Constraints', 'PRIMARY KEY, AUTO_INCREMENT, UNIQUE, NOT NULL, CHECK and FOREIGN KEY actions.'],
    ['insert-update-delete', 'INSERT, UPDATE, DELETE', 'Multi-row inserts, upserts with ON DUPLICATE KEY, and safe updates.'],
    ['null-logic', 'NULL & Three-Valued Logic', 'Why NULL = NULL is not true, IS NULL, COALESCE and NOT IN traps.'] ] },
  { g: 'Foundations', id: 'm03', t: 'Aggregation & Functions', c: '#60a5fa', lv: 'Beginner', d: 'Summarising data and transforming values.', ls: [
    ['aggregate-functions', 'Aggregate Functions', 'COUNT, SUM, AVG, MIN, MAX and how they treat NULL.'],
    ['group-by-having', 'GROUP BY & HAVING', 'Groups, the ONLY_FULL_GROUP_BY rule, and WHERE vs HAVING.'],
    ['case-expressions', 'CASE Expressions', 'Conditional logic, bucketing and conditional aggregation (pivots).'],
    ['string-date-functions', 'String, Number & Date Functions', 'CONCAT, SUBSTRING, ROUND, DATE_FORMAT, DATEDIFF and time zones.'] ] },

  { g: 'Joins & Queries', id: 'm04', t: 'Joins, Row by Row', c: '#f472b6', lv: 'Intermediate', d: 'How joins really combine rows, animated and explained.', ls: [
    ['inner-join', 'INNER JOIN, Row by Row', 'How the database pairs rows that satisfy ON, and what disappears.'],
    ['outer-joins', 'LEFT, RIGHT & FULL Outer Joins', 'Keeping unmatched rows, NULL padding, ON vs WHERE, FULL JOIN in MySQL.'],
    ['self-cross-joins', 'Self Joins & Cross Joins', 'Employees and managers, comparing rows, and Cartesian products.'],
    ['join-fanout', 'Join Fan-out & Duplicate Rows', 'Why totals double after a join, and how to aggregate before joining.'],
    ['semi-anti-joins', 'Semi-joins & Anti-joins', 'EXISTS, NOT EXISTS, IN and the “find what is missing” pattern.'] ] },
  { g: 'Joins & Queries', id: 'm05', t: 'Subqueries, Sets & CTEs', c: '#38bdf8', lv: 'Intermediate', d: 'Queries inside queries, combining results, and readable multi-step SQL.', ls: [
    ['subqueries', 'Subqueries', 'Scalar, row and table subqueries in SELECT, FROM and WHERE.'],
    ['correlated-subqueries', 'Correlated Subqueries', 'Subqueries that run per row, and when to rewrite them as joins.'],
    ['set-operations', 'UNION, INTERSECT & EXCEPT', 'Combining result sets, UNION vs UNION ALL, and MySQL 8.0.31+ support.'],
    ['ctes', 'Common Table Expressions', 'WITH clauses for readable, step-by-step queries.'],
    ['recursive-ctes', 'Recursive CTEs', 'Org charts, category trees and generating series.'] ] },
  { g: 'Joins & Queries', id: 'm06', t: 'Window Functions', c: '#a78bfa', lv: 'Advanced', d: 'Calculations across related rows without collapsing them.', ls: [
    ['window-basics', 'Window Function Basics', 'OVER, PARTITION BY and how windows differ from GROUP BY.'],
    ['ranking-functions', 'ROW_NUMBER, RANK & DENSE_RANK', 'Top-N per group and de-duplication.'],
    ['running-totals-frames', 'Running Totals & Frames', 'ROWS vs RANGE, moving averages and cumulative sums.'],
    ['lag-lead-gaps', 'LAG, LEAD, Gaps & Islands', 'Comparing with previous rows, streaks and sessions.'] ] },

  { g: 'Design', id: 'm07', t: 'Database Design & Normalization', c: '#34d399', lv: 'Intermediate', d: 'Designing schemas that do not lie, from ER models to normal forms.', ls: [
    ['er-modeling', 'Entities, Relationships & ER Diagrams', 'One-to-one, one-to-many, many-to-many and junction tables.'],
    ['functional-dependencies', 'Functional Dependencies & Keys', 'Candidate keys, superkeys and the dependencies normal forms are built on.'],
    ['first-normal-form', 'First Normal Form (1NF)', 'Atomic values and no repeating groups.'],
    ['second-normal-form', 'Second Normal Form (2NF)', 'Removing partial dependencies on composite keys.'],
    ['third-normal-form', 'Third Normal Form (3NF)', 'Removing transitive dependencies, and the update anomalies they cause.'],
    ['bcnf-4nf-5nf', 'BCNF, 4NF & 5NF', 'When 3NF is not enough: determinants, multi-valued and join dependencies.'],
    ['denormalization', 'Denormalization & Trade-offs', 'When and how to break the rules on purpose.'] ] },
  { g: 'Design', id: 'm08', t: 'Indexes & Query Performance', c: '#fb923c', lv: 'Advanced', d: 'How MySQL finds rows quickly, and how to make slow queries fast.', ls: [
    ['btree-indexes', 'How B-tree Indexes Work', 'InnoDB clustered primary keys, secondary indexes and lookups.'],
    ['composite-covering', 'Composite & Covering Indexes', 'The leftmost-prefix rule, column order and index-only scans.'],
    ['explain-plans', 'Reading EXPLAIN', 'type, key, rows, Extra, and EXPLAIN ANALYZE in MySQL 8.'],
    ['query-tuning', 'Query Tuning Patterns', 'Sargable predicates, pagination, N+1 and the slow query log.'] ] },
  { g: 'Design', id: 'm09', t: 'Transactions & Concurrency', c: '#f87171', lv: 'Advanced', d: 'Correct results when many users change data at once.', ls: [
    ['acid', 'Transactions & ACID', 'START TRANSACTION, COMMIT, ROLLBACK, savepoints and autocommit.'],
    ['isolation-levels', 'Isolation Levels & Anomalies', 'Dirty, non-repeatable and phantom reads, and InnoDB’s REPEATABLE READ default.'],
    ['locking-deadlocks', 'Locks, Gap Locks & Deadlocks', 'SELECT … FOR UPDATE, next-key locks and deadlock handling.'],
    ['mvcc', 'MVCC: How InnoDB Reads Without Blocking', 'Undo logs, read views and consistent snapshots.'] ] },

  { g: 'Server-side SQL', id: 'm10', t: 'Views, Procedures & Security', c: '#c084fc', lv: 'Intermediate', d: 'Logic and permissions inside the database server.', ls: [
    ['views', 'Views', 'Saved queries, updatable views and when materialisation is needed.'],
    ['stored-procedures', 'Stored Procedures & Functions', 'DELIMITER, parameters, variables, loops and error handlers in MySQL.'],
    ['triggers', 'Triggers', 'BEFORE/AFTER triggers, audit tables and their hidden costs.'],
    ['json-in-mysql', 'JSON in MySQL', 'JSON columns, ->>, JSON_TABLE and generated-column indexes.'],
    ['users-privileges', 'Users, Roles & Privileges (DCL)', 'CREATE USER, GRANT, REVOKE, roles and least privilege.'] ] },
  { g: 'Server-side SQL', id: 'm11', t: 'SQL vs NoSQL', c: '#94a3b8', lv: 'Intermediate', d: 'When relational databases fit, and when other models do.', ls: [
    ['sql-vs-nosql', 'SQL vs NoSQL', 'Schemas, joins, transactions and scaling compared honestly.'],
    ['nosql-types', 'Types of NoSQL Databases', 'Document, key-value, wide-column and graph stores with examples.'],
    ['choosing-database', 'Choosing a Database', 'Access patterns, consistency, CAP and polyglot persistence.'] ] },

  { g: 'SQL in Code', id: 'm12', t: 'SQL from Python', c: '#4ade80', lv: 'Intermediate', d: 'Talking to MySQL from Python safely and productively.', ls: [
    ['python-drivers', 'Python Drivers & DB-API', 'mysql-connector-python and PyMySQL, cursors, parameters and transactions.'],
    ['sqlalchemy-core-orm', 'SQLAlchemy Core & ORM', 'Engines, pools, select(), mapped classes and sessions.'],
    ['pandas-sql', 'SQL with pandas', 'read_sql, to_sql, chunking and pushing work to the database.'],
    ['alembic-migrations', 'Schema Migrations with Alembic', 'Versioned schema changes for Python projects.'] ] },
  { g: 'SQL in Code', id: 'm13', t: 'SQL from Java', c: '#e879f9', lv: 'Intermediate', d: 'JDBC, JPA/Hibernate, Spring Data and Liquibase.', ls: [
    ['jdbc', 'JDBC Fundamentals', 'DriverManager vs DataSource, PreparedStatement, ResultSet and HikariCP.'],
    ['jpa-hibernate', 'JPA & Hibernate', 'Entities, the persistence context, relationships, fetching and N+1.'],
    ['spring-data-jpa', 'Spring Data JPA', 'Repositories, derived queries, @Query, paging and @Transactional.'],
    ['liquibase-flyway', 'Liquibase & Flyway Migrations', 'Changelogs, changesets, rollbacks and running migrations safely.'] ] },

  { g: 'Capstone', id: 'm14', t: 'Capstone Projects', c: '#f59e0b', lv: 'Capstone', d: 'Real problems that combine everything.', ls: [
    ['capstone-ecommerce-schema', 'Design an E-commerce Schema', 'From requirements to a normalized, indexed MySQL schema.'],
    ['capstone-analytics', 'Analytics Queries, Interview-Style', 'Retention, funnels, top-N, running totals and medians.'],
    ['capstone-sql-injection', 'SQL Injection & Secure Queries', 'How injection works, and parameterisation in Python and Java.'],
    ['capstone-mysql-production', 'Running MySQL in Production', 'Backups, replication, failover, monitoring and schema changes.'] ] },
];

export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const files = m => m.f || [m.id];
