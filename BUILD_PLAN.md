# Build plan & resume notes: Joinery (SQL course)

Static site, no build step, no backend. GitHub Pages from `main` (root).
Live: https://pranav-sri-vasthav-tenali-gnana.github.io/learn-sql/
Preview locally: `node tools/serve.mjs 5183` → http://localhost:5183 · Validate: `node tools/check.mjs`

Same engine and lesson schema as learn-fastapi (C:\Users\tgpra\Documents\learn-fastapi). localStorage prefix: `joinery:`.
- `js/course.js`: syllabus (61 lessons, 14 modules). `js/lessons/mXX.js`: `export default { '<lessonId>': {...} }`.
- `js/app.js` `hl(src, title)`: code highlighting picks SQL (`--` comments), Java (`//`) or Python (`#`) from the code tab title.
- Playground SQL engine: sql.js 1.12.0 (SQLite WASM) loaded at runtime from cdnjs; MySQL syntax translated in `translate()`, MySQL-like functions registered in `addMysqlFunctions()`.

## User requirements
- SQL in lessons is **MySQL 8** syntax (user asked for MySQL, not PostgreSQL). Other dialects only where compared explicitly.
- Include kinds of SQL (sublanguages + dialects) and a SQL vs NoSQL module; deep joins with proper animations; normalization in depth; SQL from Python and from Java (JDBC, Hibernate/JPA, Spring Data, Liquibase).
- Lessons DETAILED: 8-11 steps, 2-3 substantial paragraphs per step, callout, "What changed", metrics with '!'/'+', node diagram with per-step overrides and flows, recap table, "Build it" code, 3 quiz questions.
Beware: lesson text is in single-quoted JS strings (use ’ instead of raw apostrophes; no raw single quotes in text). Code tabs are template strings: escape backticks and ${.

## Status
- [x] Engine copied and rebranded (Joinery, `joinery:`), SQL/Java highlighting
- [x] js/course.js syllabus (61 lessons, 14 modules)
- [x] Playground: SQL editor (sql.js + MySQL translation) and join visualizer
- [x] Normalization Lab
- [x] m01 Databases & SQL Basics (detailed)
- [x] m02 Tables, Types & Changing Data (detailed)
- [x] m03 Aggregation & Functions (detailed)
- [x] m04 Joins, Row by Row (detailed)
- [x] m05 Subqueries, Sets & CTEs (detailed)
- [x] m06 Window Functions (detailed)
- [x] m07 Database Design & Normalization (detailed)
- [x] m08 Indexes & Query Performance (detailed)
- [x] m09 Transactions & Concurrency (detailed)
- [x] m10 Views, Procedures & Security (detailed)
- [x] m11 SQL vs NoSQL (detailed)
- [x] m12 SQL from Python (detailed)
- [x] m13 SQL from Java (detailed)
- [x] m14 Capstone Projects (detailed)
- [x] GitHub Pages enabled (main, root)
- [ ] Live URL checked
