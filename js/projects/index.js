// Guided projects catalogue. kind = the track a project is listed under (GROUPS order); ready = content is written.
// Each project's steps live in js/projects/<id>.js. Spec and coverage table: BUILD_PLAN.md → "Projects & Visualizer".
export const GROUPS = [
  ['Design', 'DESIGN · FROM REQUIREMENTS TO A SCHEMA'],
  ['Querying', 'QUERYING · ANSWERING REAL QUESTIONS'],
  ['Performance & Concurrency', 'PERFORMANCE & CONCURRENCY · FAST AND CORRECT UNDER LOAD'],
  ['Production', 'PRODUCTION · SECURITY, CODE AND MIGRATIONS'],
];
export const PROJECTS = [
  { id: 'online-store', kind: 'Design', t: 'An Online Store from Zero', lv: 'Beginner', c: '#34d399', ready: false,
    d: 'Turn a shop’s messy order spreadsheet into a real MySQL database: requirements, an ER model, tables with the right types, keys and constraints, normalization to BCNF, safe changes and first reports.',
    covers: 'ER model · types · keys & constraints · 1NF → BCNF · INSERT/UPDATE/DELETE · NULL logic · first reports' },
  { id: 'sales-analytics', kind: 'Querying', t: 'A Sales Analytics Warehouse', lv: 'Intermediate', c: '#60a5fa', ready: false,
    d: 'Management has questions; answer each one with SQL: aggregates, every join type, subqueries, sets, CTEs, a recursive category tree and window functions up to cohort retention.',
    covers: 'GROUP BY · CASE · joins & fan-out · semi/anti joins · subqueries · CTEs · recursion · windows · cohorts' },
  { id: 'slow-app-rescue', kind: 'Performance & Concurrency', t: 'Rescue a Slow App', lv: 'Advanced', c: '#fb923c', ready: false,
    d: 'A marketplace slows to a crawl as its tables grow. Read the plans, design B-tree, composite and covering indexes, rewrite queries, kill N+1 and fix pagination.',
    covers: 'EXPLAIN · B-trees · composite & covering · leftmost prefix · sargable · N+1 · keyset pagination · summary tables' },
  { id: 'payments-ledger', kind: 'Performance & Concurrency', t: 'A Payments Ledger', lv: 'Advanced', c: '#f87171', ready: false,
    d: 'Move money without losing a cent: a double-entry ledger, transfers in transactions, isolation anomalies, row locks, deadlock-free ordering, MVCC, idempotency keys and reconciliation.',
    covers: 'ACID · isolation levels · FOR UPDATE · lock ordering · deadlocks · MVCC · idempotency · reconciliation' },
  { id: 'saas-backend', kind: 'Production', t: 'A Secure Multi-tenant SaaS Backend', lv: 'Advanced', c: '#c084fc', ready: false,
    d: 'Many customers, one database: tenant-isolating views, stored procedures, audit triggers, JSON settings, least-privilege users, an SQL injection found and fixed, and a production checklist.',
    covers: 'views · procedures · triggers · JSON · GRANT/roles · SQL injection · backups · hardening' },
  { id: 'app-data-layer', kind: 'Production', t: 'The App’s Data Layer: Python, Java & Choosing Storage', lv: 'Intermediate', c: '#4ade80', ready: false,
    d: 'Build the same feature with a Python driver, SQLAlchemy and pandas, then JDBC, JPA/Hibernate and Spring Data; pools and transactions in code; then decide what stays in MySQL and what goes to NoSQL.',
    covers: 'DB-API · SQLAlchemy · pandas · JDBC · JPA & N+1 · Spring Data · pools · migrations · SQL vs NoSQL' },
  { id: 'db-migration', kind: 'Production', t: 'Database Migration, End to End', lv: 'Advanced', c: '#f59e0b', ready: false,
    d: 'Move a legacy MySQL 5.7-style database (denormalized, latin1, no FKs, bad dates) to a clean MySQL 8 schema on a new server with no downtime: assess, map, expand, backfill, sync, verify, cut over, contract.',
    covers: 'profiling · mapping · expand/contract · CDC · Flyway/Liquibase/Alembic · batched backfill · checksums · cutover' },
];
