# Build plan & resume notes: Joinery (SQL course)

Static site, no build step, no backend. GitHub Pages from `main` (root).
Live: https://pranav-sri-vasthav-tenali-gnana.github.io/learn-sql/
Preview locally: `node tools/serve.mjs 5183` → http://localhost:5183 · Validate: `node tools/check.mjs`

Same engine and lesson schema as learn-fastapi (C:\Users\tgpra\Documents\learn-fastapi). localStorage prefix: `joinery:`.
- `js/course.js`: syllabus (61 lessons, 14 modules). `js/lessons/mXX.js`: `export default { '<lessonId>': {...} }`.
- `js/app.js` `hl(src, title)`: code highlighting picks SQL (`--` comments), Java (`//`) or Python (`#`) from the code tab title.
- SQL engine (shared): `js/sqlcore.js` = sql.js 1.12.0 (SQLite 3.45 WASM) loaded from cdnjs, the sample shop `SEED`, MySQL translation in `translate()`, MySQL-like functions in `addMysqlFunctions()`, `sameResult()`, `flat()`, `runFresh()`. Used by `js/playground.js` and `js/test.js`.

## Test yourself (added 2026-12-01, same design as Dunder’s)
- Route `#/test` (overview) and `#/test/<lessonId>`; tab in index.html; button on the home page. `js/test.js`, styles under “Test yourself” in css/style.css. Answers in localStorage `joinery:test`.
- Banks: `js/tests/m01..m14.js`, 45 per lesson (20 m / 12 o / 10 t / 3 c) = **2745 questions**. Kinds:
  `['m', q, opts, ans, why]` · `['o', sql, opts, ans, why]` (predict the result on the sample DB; options use the flat format `v, v | v, v`) · `['t', q, modelAnswer]` · `['c', title, goal, starterSql, setupSql, solutionSql, ordered?]` (graded by comparing result sets on a fresh DB).
- Options are shuffled per question in the UI (stable seed `lessonId:index`), because the banks mostly list the answer second.
- Verify: `npm i sql.js@1.12.0` in any scratch folder, then `node tools/checktests.mjs <that folder> [m01 …]`. It checks structure, runs every 'o' and 'c' on the same engine/seed/translation as the site (answer must equal the engine’s flat result, multi-row results need a top-level ORDER BY, no integer division, solution returns rows, starter must not already pass). Last run: 2745 questions, 915 run on the engine, 0 problems.
- Snippets must be valid MySQL 8 **and** give the same result in SQLite. Gotchas: no integer division (write 100.0 * a / b); `->`/`->>` only on columns in MySQL (use JSON_EXTRACT/JSON_UNQUOTE on literals); no UPDATE/DELETE reading the same table in a subquery (MySQL error 1093) unless wrapped in a derived table; CONCAT with NULL is NULL (emulated); no ANY/ALL in SQLite (use MIN/MAX); no SELECT without ORDER BY for multi-row answers; avoid case-sensitivity and collation-dependent string comparisons.
- Engine additions for the banks (also benefit the Playground): CHAR_LENGTH, CONCAT (MySQL NULL semantics), MOD/FLOOR/CEIL/POWER/SQRT/TRUNCATE, LEFT/RIGHT/LPAD/RPAD/REVERSE/REPEAT/LOCATE/SUBSTRING_INDEX, IF, DAYNAME/DAYOFWEEK/WEEKDAY/HOUR/MINUTE/QUARTER/LAST_DAY/TIMESTAMPDIFF, JSON_EXTRACT (MySQL quoting)/JSON_UNQUOTE; translations for GROUP_CONCAT … ORDER BY … SEPARATOR, DATE_ADD/DATE_SUB with INTERVAL (any expression), LAST_INSERT_ID, DROP INDEX … ON, ANALYZE TABLE, FOR UPDATE/FOR SHARE/SKIP LOCKED/NOWAIT (removed), SET TRANSACTION (removed), single-statement triggers, CREATE OR REPLACE VIEW, WITH CHECK OPTION, JSON_ARRAYAGG/OBJECTAGG/LENGTH. Fixed a pre-existing bug: GREATEST/LEAST/CONCAT_WS were registered with a fixed arity (sql.js uses func.length), now variadic.
- Bash heredocs collapse backslashes: patch JS containing regexes or `\n` with the Edit tool, not `node -e` or heredocs.

## User requirements
- SQL in lessons is **MySQL 8** syntax (user asked for MySQL, not PostgreSQL). Other dialects only where compared explicitly.
- Include kinds of SQL (sublanguages + dialects) and a SQL vs NoSQL module; deep joins with proper animations; normalization in depth; SQL from Python and from Java (JDBC, Hibernate/JPA, Spring Data, Liquibase).
- Lessons DETAILED: at least 10 steps (enforced by tools/check.mjs), with THEORY steps for the why/how, 2-3 substantial paragraphs per step, callout, "What changed", metrics with '!'/'+', node diagram with per-step overrides and flows, recap table, "Build it" code, 3 quiz questions.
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
- [x] Live URL checked 2026-11-28: all 61 lessons render (steps 1, 4, last), 13 playground examples run on sql.js, join visualizer counts correct for all 7 join types, Normalization Lab works, no site console errors

## Completion notes (2026-11-28)
All 61 lessons written and validated (`node tools/check.mjs` → 61/61, 0 problems). Code tabs were reviewed but not executed against a real MySQL server; worth running a few on MySQL 8.4 (docker run -e MYSQL_ROOT_PASSWORD=dev -p 3306:3306 mysql:8.4).

## Expansion (2026-11-29)
- Every lesson raised to 10 steps (144 new steps, mostly THEORY: relational algebra, logic laws, join/aggregation internals, normal-form theory, B+trees, optimizer, MVCC visibility, replication, ORM patterns…). New tag style `.tag.THEORY`.
- Playground: wide 3-column layout; Practice panel (`js/tasks.js`, 20 tasks, graded on a fresh DB copy); join visualizer with Venn diagram, prediction, editable rows, experiments.
- Normalization Lab: wider decision column, Missions panel.
- Cheatsheets: guide tabs `#/cheatsheets/guide-playground` and `#/cheatsheets/guide-lab`.
- Fixed: average product price in m05 (180.91, not 180.21).

## Projects & Visualizer (started 2026-12-06)
Goal: bring Joinery up to the other hub courses with (A) a **Visualizer** tab (the SQL equivalent of Dunder’s Python visualizer, drawn from the database’s point of view) and (B) a **Projects** tab with **7 guided projects** (6 that together cover m01–m14, plus an end-to-end database migration).
Checkers need sql.js: it is installed git-ignored in this repo (`npm i --no-save --no-package-lock sql.js@1.12.0`), so pass `.` as the sql.js folder.

### A. SQL Visualizer (`#/viz`, tab “Visualizer”)
- **Files:** `js/sqlviz.js` (step engine: tokenizer, parser for a SQL subset, logical executor producing frames), `js/viz.js` (UI: presets, editor, step controls, ⛶ Maximize with draggable divider, Ctrl+Enter, Esc, ←/→), `js/vizpresets.js` (presets incl. scripted two-session, two-database and index ones), styles under “Visualizer” in css/style.css, `tools/checkviz.mjs`.
- **Contract:** the engine executes a statement logically, one clause at a time (FROM/JOIN → WHERE → GROUP BY → HAVING → windows → SELECT → DISTINCT → ORDER BY → LIMIT), cap 400 frames. sql.js runs the same SQL; the final frame must equal the real result (`sameResult`, ordered when there is an ORDER BY). Outside the subset, or on any mismatch: “Not visualizable: run it in the Playground”, never a wrong animation.
- **Frame:** table cards (columns, PK/FK markers, rows with stable keys), the intermediate result, an explanation line, and row states (scan, keep, drop, new, changed old → new, uncommitted, error). Rows animate with FLIP and CSS transitions; join matches drawn as SVG lines.
- **Covered:** inner/left/right/cross/self joins, fan-out (row count + broken SUM), EXISTS/NOT EXISTS/IN (semi/anti), WHERE with NULL → UNKNOWN, GROUP BY buckets + aggregates, HAVING, CASE, DISTINCT, windows (partitions coloured, running frame, LAG/LEAD, ROW_NUMBER/RANK/DENSE_RANK), ORDER BY, LIMIT/OFFSET, scalar + correlated subqueries (loop per outer row), CTEs as named temp tables, recursive CTE iterations, UNION/INTERSECT/EXCEPT; INSERT VALUES / INSERT … SELECT, UPDATE (old → new), DELETE, FK CASCADE / SET NULL, constraint violation → flash + statement rollback, trigger → audit row, BEGIN/COMMIT/ROLLBACK (hatched uncommitted rows).
- **Scripted modes** (a preset is a list of steps, not parsed): two-session (dirty / non-repeatable / phantom read per isolation level, lock wait, deadlock, MVCC versions), two-database (`ATTACH DATABASE ':memory:' AS target`, batched copy/transform/backfill with a progress bar and row counts on both sides; reused by the Migration project), index mode (B-tree seek root → leaf vs full scan vs covering index, with SQLite `EXPLAIN QUERY PLAN` and a note on MySQL’s EXPLAIN wording). Scripted presets still run their SQL on sql.js and check the counts they show.
- **Entry points:** tab + home button; “👁 Visualize” on lesson code tabs whose SQL is in the subset (`code.noviz: true` hides it); Visualize button in the Playground (hand-off through sessionStorage `joinery:viz`).

### B. Projects (`#/projects`, `#/projects/<id>/<step>`)
- **Files:** engine `js/projects.js` (port of Grounded’s, Python kind removed), catalogue `js/projects/index.js` (`GROUPS`, `PROJECTS`), content `js/projects/<id>.js`, grader `js/projgrade.js` (shared by the browser and the checker), `js/hub.js` (from `node tools/hub-index.mjs`; other courses: py, rest, fast, docker, kafka, sys, ai), `tools/checkprojects.mjs`, `tools/walkprojects.js`. Progress: localStorage `joinery:proj:<id>`.
- **Project schema:** `{ brief, met, min, ref?, seed, nodes, steps }`. `seed` = the project’s own setup SQL (tables + data, MySQL 8 syntax that `translate()` turns into SQLite; may `ATTACH DATABASE ':memory:' AS target`). Nodes/steps exactly as Grounded (scene node kinds box | db | doc | user | chips | text | plot); the diagram shows tables and relationships and grows with the schema.
- **Task kinds:** mcq, multi, num, order, text (as Grounded) plus
  - `sql`: `sql: { starter, setup?, solution, ordered? }`, graded on a fresh DB (project seed, then setup, then the learner’s SQL) with `sameResult(learner’s last result, solution’s last result, ordered)`.
  - `schema`: `sql: { starter, setup?, solution, tests: [[statement, 'ok' | 'fail', label], …] }`: the learner’s DDL runs on a fresh DB; each test statement runs inside a savepoint and must succeed or fail as stated (e.g. a duplicate email must fail).
  - The checker requires every starter to fail and every solution to pass.
- **Links:** `['f', lessonId]` Joinery · `['h', course, id]` hub · `['x', title, https-url, source]` outside, MySQL manual first.
- **Depth:** 46–54 steps, 27–33 tasks, 10–15 of them sql/schema; a real problem, zero assumed knowledge; at each decision: links → try → hint after one try → answer after the hint; the diagram grows; ends with a recap and a “what interviewers ask” step.

| # | id | Group | Seed | Covers (lessons) |
|---|----|-------|------|------------------|
| 1 | `online-store` | Design | messy order spreadsheet → shop tables | m01 what-is-a-database, sql-types-dialects, select-basics, where-filtering · m02 create-tables-types, constraints-keys, insert-update-delete, null-logic · m07 er-modeling, functional-dependencies, first-normal-form, second-normal-form, third-normal-form, bcnf-4nf-5nf, denormalization · m03 aggregate-functions · m14 capstone-ecommerce-schema |
| 2 | `sales-analytics` | Querying | orders, customers, products, category tree, sessions over ~2 years | m03 aggregate-functions, group-by-having, case-expressions, string-date-functions · m04 inner-join, outer-joins, self-cross-joins, join-fanout, semi-anti-joins · m05 subqueries, correlated-subqueries, set-operations, ctes, recursive-ctes · m06 window-basics, ranking-functions, running-totals-frames, lag-lead-gaps · m14 capstone-analytics |
| 3 | `slow-app-rescue` | Performance & Concurrency | large generated tables (recursive CTE) for a marketplace app | m08 btree-indexes, composite-covering, explain-plans, query-tuning · m07 denormalization · m04 join-fanout · m12 sqlalchemy-core-orm (N+1) |
| 4 | `payments-ledger` | Performance & Concurrency | accounts, ledger entries, transfers, idempotency keys | m09 acid, isolation-levels, locking-deadlocks, mvcc · m02 constraints-keys · m03 group-by-having (reconciliation) · m10 stored-procedures |
| 5 | `saas-backend` | Production | tenants, users, projects, audit_log, settings JSON | m10 views, stored-procedures, triggers, json-in-mysql, users-privileges · m14 capstone-sql-injection, capstone-mysql-production · m12 python-drivers |
| 6 | `app-data-layer` | Production | catalogue + orders + an events workload | m12 python-drivers, sqlalchemy-core-orm, pandas-sql, alembic-migrations · m13 jdbc, jpa-hibernate, spring-data-jpa, liquibase-flyway · m11 sql-vs-nosql, nosql-types, choosing-database |
| 7 | `db-migration` | Production | legacy 5.7-style DB (denormalized, latin1 notes, no FKs, bad dates) + attached `target` | m12 alembic-migrations · m13 liquibase-flyway · m14 capstone-mysql-production · m02 create-tables-types, null-logic, insert-update-delete · m03 string-date-functions · m08 query-tuning · m09 acid · m10 triggers · m07 third-normal-form |

Every lesson of m01–m14 appears at least once above; `tools/checkprojects.mjs` reports any lesson that no ready project links.

### Status
- [x] Plan (this section)
- [x] Projects engine port: projects.js, projgrade.js, index.js, hub.js, checkprojects, walkprojects, tab + home button, dev.html
- [x] Visualizer engine `js/sqlviz.js` + `tools/checkviz.mjs` (2026-12-06: 60 preset runs incl. every scenario × isolation level, 36 lesson snippets visualizable, 0 problems)
- [x] Visualizer UI `js/viz.js` + 22 presets (`js/vizpresets.js`) + tab, home, lesson (BUILD IT code) and Playground buttons; project SQL code tabs get 👁 too (runs on the project seed)
- [x] Two-session (`js/vizmodes.js`: dirty / non-repeatable / phantom / MVCC / deadlock × 4 levels), two-database (Copy to a new database preset) and index modes
- [x] Browser check of the index preset and mobile width (375 px: #/viz and a project, no page overflow)
- [x] Projects: [x] online-store [x] sales-analytics [x] slow-app-rescue [x] payments-ledger [x] saas-backend [x] app-data-layer [x] db-migration (2026-12-06: 7 projects, 0 problems, all 61 lessons linked)
- [x] README, hub card, memory
