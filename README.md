# Joinery: learn SQL, one row at a time

An interactive, step-by-step SQL course in MySQL 8 syntax: relational foundations, the kinds of SQL (DDL/DML/DQL/DCL/TCL and the MySQL, PostgreSQL, SQL Server, Oracle and SQLite dialects), querying, joins animated row by row, subqueries and CTEs, window functions, database design and normalization (1NF to 5NF), indexes and EXPLAIN, transactions, isolation and locking, views/procedures/triggers/JSON/privileges, SQL vs NoSQL, SQL from Python (DB-API drivers, SQLAlchemy, pandas, Alembic) and from Java (JDBC, JPA/Hibernate, Spring Data JPA, Liquibase/Flyway), and capstones.

**Live site:** https://pranav-sri-vasthav-tenali-gnana.github.io/learn-sql/

## What's inside
- **61 lessons in 14 modules**, grouped into tracks: Foundations · Joins & Queries · Design · Server-side SQL · SQL in Code · Capstone.
- Each lesson is an animated step-by-step story (setup → problem → solution → trade-off → recap) with a diagram, live metrics, "what changed", a recap table, a quiz, and a "Build it" tab with real MySQL, Python or Java code.
- **Playground:**
  - a real SQL editor running SQLite (WebAssembly, via sql.js) in your browser, preloaded with a shop database (customers, products, orders, order_items, employees), example queries, schema view, query plans, transactions, and a MySQL-compatibility layer that translates common MySQL syntax (AUTO_INCREMENT, ENGINE=, SHOW TABLES, DESCRIBE, START TRANSACTION, NOW(), DATE_FORMAT, DATEDIFF…) and tells you what it changed,
  - a join visualizer that animates INNER, LEFT, RIGHT, FULL (with the MySQL UNION emulation), CROSS, semi- and anti-joins row by row.
- **Normalization Lab:** split a wide order spreadsheet step by step and see the normal form reached, remaining anomalies, redundancy, the MySQL DDL, and the join that rebuilds the original view.
- **Cheatsheets:** one page per module, generated from the lessons.
- Progress is saved in your browser. No account, no backend. No database server is needed: the SQL engine runs in the page.

## Run locally
```
node tools/serve.mjs 5183     # then open http://localhost:5183
node tools/check.mjs          # validate lesson data
```
Sister projects: [learn-fastapi](https://github.com/Pranav-Sri-Vasthav-Tenali-Gnana/learn-fastapi) · [learn-rest-api](https://github.com/Pranav-Sri-Vasthav-Tenali-Gnana/learn-rest-api) · [learn-docker-linux](https://github.com/Pranav-Sri-Vasthav-Tenali-Gnana/learn-docker-linux) · [learn-ai-engineering](https://github.com/Pranav-Sri-Vasthav-Tenali-Gnana/learn-ai-engineering).
