// Validates the Test Yourself banks: node tools/checktests.mjs [folder-with-node_modules/sql.js] [moduleId ...]
// Structure is always checked. When sql.js is available (npm i sql.js@1.12.0 somewhere, pass that folder), every
// predict-the-result answer and every write-the-query task is also run on the same engine and seed the site uses:
//   'o': the flat result must equal the marked option, and no other option may equal it
//   'c': the solution must run and return rows; the starter must NOT already match the solution
import { createRequire } from 'node:module';
import path from 'node:path';
import { MODULES, files } from '../js/course.js';
import { runFresh, flat, sameResult } from '../js/sqlcore.js';

const [dir, ...only] = process.argv.slice(2);
let SQL = null;
if (dir) { const req = createRequire(path.resolve(dir, 'x.js')); SQL = await req('sql.js')(); }
else console.log('(structure only: pass a folder containing node_modules/sql.js to verify answers on the engine)');

let bad = 0, total = 0, ran = 0; const kinds = { m: 0, o: 0, t: 0, c: 0 };
const fail = (where, msg) => { console.log(where, msg); bad++; };
for (const m of MODULES) {
  if (only.length && !only.includes(m.id)) continue;
  const all = {};
  for (const f of files(m)) { try { Object.assign(all, (await import(`../js/tests/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') fail(f, 'LOAD ERROR ' + e.message); } }
  for (const [id] of m.ls) {
    const qs = all[id] || [];
    total += qs.length;
    if (qs.length < 40) fail(id, `only ${qs.length} questions (minimum 40)`);
    const seen = new Set();
    qs.forEach((q, i) => {
      const k = q[0]; kinds[k] = (kinds[k] || 0) + 1;
      const where = `${id} Q${i + 1}`;
      if (!['m', 'o', 't', 'c'].includes(k)) return fail(where, 'unknown kind ' + k);
      const key = k + String(q[1]); if (seen.has(key)) fail(where, 'duplicate question'); seen.add(key);
      if (k === 'm' || k === 'o') {
        if (!Array.isArray(q[2]) || q[2].length < 2 || !(q[3] >= 0 && q[3] < q[2].length)) fail(where, 'bad options/answer');
        if (new Set(q[2]).size !== q[2].length) fail(where, 'duplicate options');
        if (!q[4]) fail(where, 'missing explanation');
      }
      if (k === 'o') {
        // Integer division differs (MySQL 7/2 = 3.5000, SQLite 3); only allow / with a decimal operand.
        // Any division must sit on a line with a decimal literal (e.g. 100.0 * a / b) so both engines divide exactly.
        if (q[1].replace(/--.*$/gm, '').replace(/'[^']*'/g, "''").split('\n').some(l => l.includes('/') && !/\d\.\d/.test(l))) fail(where, 'division without a decimal operand (MySQL and SQLite disagree on integer division)');
        if (SQL) {
          try { const res = runFresh(SQL, q[1]), got = flat(res); ran++; if (res && res.values.length > 1 && !/\bORDER\s+BY\b/i.test(q[1].split(';').filter(x => x.trim()).pop().replace(/--.*$/gm, '').replace(/\bOVER\s*\((?:[^()]|\([^()]*\))*\)/gi, '').replace(/\bGROUP_CONCAT\s*\((?:[^()]|\([^()]*\))*\)/gi, ''))) fail(where, 'several rows but the last statement has no ORDER BY'); if (got !== q[2][q[3]]) fail(where, `engine says "${got}", marked answer "${q[2][q[3]]}"`); if (q[2].filter(o => o === got).length > 1) fail(where, 'several options equal the result'); }
          catch (e) { fail(where, 'snippet error: ' + e.message); }
        }
      }
      if (k === 't' && !(q[2] && q[2].length > 60)) fail(where, 'model answer too short');
      if (k === 'c') {
        if (!(q[1] && q[2] && q[3] && typeof q[4] === 'string' && q[5])) return fail(where, 'task incomplete');
        if (SQL) {
          let want;
          try { want = runFresh(SQL, q[5], q[4]); ran++; if (!want) fail(where, 'solution returns no rows'); }
          catch (e) { return fail(where, 'solution error: ' + e.message); }
          try { const mine = runFresh(SQL, q[3], q[4]); if (sameResult(mine, want, !!q[6])[0]) fail(where, 'starter already passes'); } catch { /* a starter that errors is fine */ }
        }
      }
    });
  }
}
console.log(`${total} questions (${kinds.m} MCQ, ${kinds.o} result, ${kinds.t} theory, ${kinds.c} query)${SQL ? `, ${ran} run on the engine` : ''}, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
