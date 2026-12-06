// Checks the Visualizer: node tools/checkviz.mjs <folder with node_modules/sql.js> (this repo: `.`)
//  • every preset runs to the end (script presets on the shop seed + setup; every two-session scenario at every
//    isolation level; the index walk). The engines check themselves: a SELECT’s last frame must equal SQLite’s own
//    result, a session scenario’s committed state must equal a replay on SQLite, the index walk’s rows must equal
//    the real queries. Any failure is a problem here.
//  • every lesson code tab titled SQL that is not marked noviz is tried; snippets in the subset must visualize
//    without disagreement (NotViz for unsupported shapes is reported as "skipped", not as a problem).
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const imp = p => import(pathToFileURL(path.resolve(p)).href);
const dir = process.argv[2] || '.';
const SQL = await createRequire(path.resolve(dir, 'x.js'))('sql.js')();
const { freshDb, translate } = await imp('js/sqlcore.js');
const { vizDb } = await imp('js/projgrade.js');
const { vizScript, NotViz } = await imp('js/sqlviz.js');
const { PRESETS } = await imp('js/vizpresets.js');
const M = await imp('js/vizmodes.js');
const { MODULES, files } = await imp('js/course.js');

let problems = 0, ok = 0, skipped = 0, steps = 0;
const bad = (w, m) => { problems++; console.log('PROBLEM', w, '·', m); };
for (const p of PRESETS) {
  if (p.mode === 'sessions') {
    for (const a of M.SCENARIOS) for (const level of ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE']) {
      try { const F = M.build(p, SQL, { anomaly: a, level }); steps += F.length; if (F.length < 3) bad(`${p.t}/${a}/${level}`, 'too few steps'); ok++; } catch (e) { bad(`${p.t}/${a}/${level}`, e.message); }
    }
    continue;
  }
  if (p.mode === 'index') { try { const F = M.build(p, SQL); steps += F.length; ok++; } catch (e) { bad(p.t, e.message); } continue; }
  const db = freshDb(SQL);
  try {
    if (p.setup) db.run(translate(p.setup)[0]);
    const r = vizScript(db, p.sql, { focus: p.focus });
    steps += r.frames.length; ok++;
    if (r.frames.length > 400) bad(p.t, 'over 400 frames');
    const sel = r.stmts.filter(s => /^\s*(SELECT|WITH)/i.test(s.src.replace(/^(\s*--.*\n)+/, '')));
    for (const s of sel) if (!r.frames.some(f => f.stmt === s && f.done)) bad(p.t, 'SELECT without a checked final frame: ' + s.src.slice(0, 50));
  } catch (e) { bad(p.t, (e instanceof NotViz ? 'not visualizable: ' : '') + e.message); }
  finally { db.close(); }
}
console.log(`presets: ${ok} runs, ${steps} frames`);

// lesson snippets
let tried = 0;
for (const m of MODULES) for (const f of files(m)) {
  const L = (await imp(`js/lessons/${f}.js`)).default;
  for (const [id, les] of Object.entries(L)) {
    const tabs = [].concat(les.code || []).filter(c => /SQL/i.test(c.title || '') && !c.noviz && !/PYTHON|JAVA/i.test(c.title || ''));
    for (const c of tabs) {
      tried++;
      const db = vizDb(SQL, c.src, "", freshDb);
      try { vizScript(db, c.src); ok++; }
      catch (e) { if (e instanceof NotViz) skipped++; else if (/no such table|syntax error|no such column|near|already exists|no such function|not authorized|unrecognized|incomplete input|cannot/i.test(e.message)) skipped++; else bad(`${id} (${c.title})`, e.message); }
      finally { db.close(); }
    }
  }
}
console.log(`lesson SQL tabs: ${tried} tried, ${tried - skipped} visualizable, ${skipped} skipped (outside the subset or not runnable on the sample DB)`);
console.log(`${problems} problems`);
process.exit(problems ? 1 : 0);
