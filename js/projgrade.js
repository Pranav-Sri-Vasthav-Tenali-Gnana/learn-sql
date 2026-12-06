// Grader for guided-project SQL tasks, shared by the browser (js/projects.js) and tools/checkprojects.mjs.
// Every task runs on a brand-new database built from the project's own seed, so tries never leak into each other.
import { translate, addMysqlFunctions, sameResult } from './sqlcore.js';

/* A fresh database for a project: foreign keys on, MySQL-like functions, the project seed, then optional setup SQL. */
export function projectDb(SQL, seed = '', setup = '') {
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  addMysqlFunctions(db);
  if (seed) db.run(translate(seed)[0]);
  if (setup) db.run(translate(setup)[0]);
  return db;
}

/* Run a script and return its last result set (or null if the last statement returned no rows). */
export function lastResult(db, sql) {
  const r = db.exec(translate(sql)[0]);
  return r[r.length - 1] || null;
}

const errText = e => String(e?.message || e).replace(/^Error:\s*/, '');

/* 'sql' task: compare the learner's last result with the solution's on fresh databases.
   Returns { ok, msg, mine?, want? } (results are sql.js { columns, values } objects). */
export function gradeSql(SQL, seed, T, learnerSql) {
  const s = T.sql;
  let want, mine;
  const d1 = projectDb(SQL, seed, s.setup);
  try { want = lastResult(d1, s.solution); } finally { d1.close(); }
  if (!String(learnerSql || '').replace(/--.*$/gm, '').trim()) return { ok: false, msg: 'Write a query first.', want };
  const d2 = projectDb(SQL, seed, s.setup);
  try { mine = lastResult(d2, learnerSql); }
  catch (e) { d2.close(); return { ok: false, msg: 'SQL error: ' + errText(e), want }; }
  d2.close();
  const [ok, msg] = sameResult(mine, want, !!s.ordered);
  return { ok, msg, mine, want };
}

/* 'schema' task: run the learner's DDL, then every test statement inside a savepoint (rolled back afterwards),
   each expected to succeed ('ok') or be rejected ('fail'). Returns { ok, msg, results:[{label, want, got, ok, err}] }. */
export function gradeSchema(SQL, seed, T, learnerSql) {
  const s = T.sql;
  const db = projectDb(SQL, seed, s.setup);
  try {
    try { db.run(translate(learnerSql)[0]); }
    catch (e) { return { ok: false, msg: 'Your DDL did not run: ' + errText(e), results: [] }; }
    const results = s.tests.map(([stmt, want, label]) => {
      let got = 'ok', err = '';
      db.run('SAVEPOINT pj_test;');
      try { db.run(translate(stmt)[0]); } catch (e) { got = 'fail'; err = errText(e); }
      try { db.run('ROLLBACK TO pj_test; RELEASE pj_test;'); } catch { /* savepoint already gone */ }
      return { label: label || stmt, stmt, want, got, ok: got === want, err };
    });
    const bad = results.filter(r => !r.ok).length;
    return { ok: !bad, msg: bad ? `${bad} of ${results.length} checks failed.` : `All ${results.length} checks passed.`, results };
  } finally { db.close(); }
}

export const grade = (SQL, seed, T, learnerSql) => T.k === 'schema' ? gradeSchema(SQL, seed, T, learnerSql) : gradeSql(SQL, seed, T, learnerSql);

/* Database for the Visualizer: a project seed when given; an empty database when the SQL creates its own copy of a
   sample-shop table (lesson snippets that start with CREATE TABLE customers …); otherwise the sample shop. */
export function vizDb(SQL, sql, seed, freshDb) {
  if (seed) return projectDb(SQL, seed);
  if (/\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"]?(customers|products|orders|order_items|employees)[`"]?\s*\(/i.test(sql)) return projectDb(SQL, '');
  return freshDb(SQL);
}
