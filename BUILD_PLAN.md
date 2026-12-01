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
