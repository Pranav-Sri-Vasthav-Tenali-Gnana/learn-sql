// Normalization Lab: start from one wide “order spreadsheet” table, apply decomposition decisions, and see the
// resulting tables, the highest normal form reached, the anomalies that remain, redundancy, and the MySQL DDL.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'joinery:lab';

// The raw data, one row per order line, as a spreadsheet export would give it.
const RAW = [
  { order_id: 101, order_date: '2025-06-01', customer_id: 1, customer_name: 'Ada Lovelace', customer_email: 'ada@example.com', city: 'London', city_country: 'UK', line_no: 1, sku: 'DSK-1', product: 'Standing desk', category: 'furniture', list_price: 499, paid_price: 479, qty: 1, tags: 'gift, express' },
  { order_id: 101, order_date: '2025-06-01', customer_id: 1, customer_name: 'Ada Lovelace', customer_email: 'ada@example.com', city: 'London', city_country: 'UK', line_no: 2, sku: 'LMP-3', product: 'Desk lamp', category: 'lighting', list_price: 39.9, paid_price: 39.9, qty: 2, tags: 'gift, express' },
  { order_id: 102, order_date: '2025-06-20', customer_id: 1, customer_name: 'Ada Lovelace', customer_email: 'ada@example.com', city: 'London', city_country: 'UK', line_no: 1, sku: 'KBD-5', product: 'Keyboard', category: 'electronics', list_price: 119, paid_price: 119, qty: 1, tags: '' },
  { order_id: 103, order_date: '2025-06-21', customer_id: 2, customer_name: 'Grace Hopper', customer_email: 'grace@example.com', city: 'New York', city_country: 'USA', line_no: 1, sku: 'MON-4', product: '27" monitor', category: 'electronics', list_price: 329, paid_price: 329, qty: 2, tags: 'express' },
  { order_id: 103, order_date: '2025-06-21', customer_id: 2, customer_name: 'Grace Hopper', customer_email: 'grace@example.com', city: 'New York', city_country: 'USA', line_no: 2, sku: 'LMP-3', product: 'Desk lamp', category: 'lighting', list_price: 39.9, paid_price: 39.9, qty: 1, tags: 'express' },
  { order_id: 104, order_date: '2025-07-02', customer_id: 3, customer_name: 'Alan Turing', customer_email: 'alan@example.com', city: 'London', city_country: 'UK', line_no: 1, sku: 'DSK-1', product: 'Standing desk', category: 'furniture', list_price: 499, paid_price: 499, qty: 1, tags: 'business' },
];

const OPTS = {
  atomic: ['1NF: atomic values', [['no', 'Keep "gift, express" in one tags cell'], ['yes', 'One tag per row in order_tags']]],
  orders: ['2NF: order header', [['no', 'Order date/customer repeated on every line'], ['yes', 'Move order_date, customer_id to orders']]],
  products: ['2NF/3NF: products', [['no', 'Product name/category/price repeated per line'], ['yes', 'Move product facts to products(sku)']]],
  customers: ['3NF: customers', [['no', 'Customer name/email/city repeated per order'], ['yes', 'Move customer facts to customers']]],
  cities: ['3NF: city → country', [['no', 'Country stored with each customer'], ['yes', 'Move country to cities(city)']]],
  price: ['Price at time of order', [['keep', 'Keep paid_price on the line (historical fact)'], ['drop', 'Drop it, always use products.list_price']]],
};
const START = { atomic: 'no', orders: 'no', products: 'no', customers: 'no', cities: 'no', price: 'keep' };
const BEST = { atomic: 'yes', orders: 'yes', products: 'yes', customers: 'yes', cities: 'yes', price: 'keep' };

function design(c) {
  // Build tables as {name, key, cols, rows}
  const T = [];
  const uniq = (rows, key) => { const m = new Map(); rows.forEach(r => m.set(key.map(k => r[k]).join('|'), r)); return [...m.values()]; };
  const pick = (r, cols) => Object.fromEntries(cols.map(k => [k, r[k]]));
  let lineCols = ['order_id', 'line_no', 'sku', 'qty'];
  if (c.price === 'keep') lineCols.push('paid_price');
  if (c.orders === 'no') lineCols.splice(1, 0, 'order_date', 'customer_id');
  if (c.orders === 'no' && c.customers === 'no') lineCols.push('customer_name', 'customer_email', 'city');
  if (c.orders === 'no' && c.customers === 'no' && c.cities === 'no') lineCols.push('city_country');
  if (c.products === 'no') lineCols.push('product', 'category', 'list_price');
  if (c.atomic === 'no') lineCols.push('tags');
  T.push({ name: c.orders === 'no' && c.products === 'no' && c.customers === 'no' ? 'order_sheet' : 'order_lines', key: ['order_id', 'line_no'], cols: lineCols, rows: RAW.map(r => pick(r, lineCols)) });
  if (c.orders === 'yes') {
    const cols = ['order_id', 'order_date', 'customer_id'];
    if (c.customers === 'no') cols.push('customer_name', 'customer_email', 'city', ...(c.cities === 'no' ? ['city_country'] : []));
    T.push({ name: 'orders', key: ['order_id'], cols, rows: uniq(RAW, ['order_id']).map(r => pick(r, cols)) });
  }
  if (c.customers === 'yes') {
    const cols = ['customer_id', 'customer_name', 'customer_email', 'city', ...(c.cities === 'no' ? ['city_country'] : [])];
    T.push({ name: 'customers', key: ['customer_id'], cols, rows: uniq(RAW, ['customer_id']).map(r => pick(r, cols)) });
    if (c.orders === 'no') T[0].cols = T[0].cols.filter(x => !['customer_name', 'customer_email', 'city', 'city_country'].includes(x));
  }
  if (c.cities === 'yes') {
    T.push({ name: 'cities', key: ['city'], cols: ['city', 'city_country'], rows: uniq(RAW, ['city']).map(r => pick(r, ['city', 'city_country'])) });
    T.forEach(t => { if (t.name !== 'cities') t.cols = t.cols.filter(x => x !== 'city_country'); });
  }
  if (c.products === 'yes') {
    const cols = ['sku', 'product', 'category', 'list_price'];
    T.push({ name: 'products', key: ['sku'], cols, rows: uniq(RAW, ['sku']).map(r => pick(r, cols)) });
  }
  if (c.atomic === 'yes') {
    const rows = [];
    uniq(RAW, ['order_id']).forEach(r => r.tags.split(',').map(s => s.trim()).filter(Boolean).forEach(tag => rows.push({ order_id: r.order_id, tag })));
    T.push({ name: 'order_tags', key: ['order_id', 'tag'], cols: ['order_id', 'tag'], rows });
  }
  T.forEach(t => { t.rows = t.rows.map(r => pick(r, t.cols)); });
  return T;
}

function evaluate(c) {
  const issues = [], warn = (sev, nf, text, lesson) => issues.push({ sev, nf, text, lesson });
  if (c.atomic === 'no') warn(3, '1NF', 'tags holds a list ("gift, express"). You cannot index, join or constrain individual tags, and “orders tagged express” needs LIKE \'%express%\', which also matches “express-return”.', 'First Normal Form (1NF)');
  if (c.orders === 'no') warn(2, '2NF', 'order_date and customer_id depend only on order_id, part of the key (order_id, line_no): a partial dependency. Changing an order’s date means updating every line; lines can disagree.', 'Second Normal Form (2NF)');
  if (c.products === 'no') warn(2, c.orders === 'no' ? '2NF' : '3NF', 'Product name, category and list_price depend on sku, not on the order line. Renaming a product means updating every historical line, and you cannot add a product until someone orders it (insert anomaly).', c.orders === 'no' ? 'Second Normal Form (2NF)' : 'Third Normal Form (3NF)');
  if (c.customers === 'no') warn(2, '3NF', 'Customer name/email/city depend on customer_id, which depends on the order: a transitive dependency. Ada’s new email must be changed in every order, and deleting her last order deletes everything known about her (delete anomaly).', 'Third Normal Form (3NF)');
  if (c.cities === 'no') warn(1, '3NF', 'city_country depends on city, not on the customer (customer → city → country): a transitive dependency. Two customers in London could be stored with different countries.', 'Third Normal Form (3NF)');
  if (c.price === 'drop') warn(3, 'design', 'Dropping paid_price loses history: when the desk’s price changes, old orders’ totals change too, and the 479 discount on order 101 disappears. The price paid is a fact about the order line, not a duplicate of the product price.', 'Denormalization & Trade-offs');
  if (c.price === 'keep' && c.products === 'yes') warn(0, 'ok', 'paid_price on order_lines is not redundancy: it records what was charged at that time (it can differ from today’s list_price). Keeping it is correct normalization, not denormalization.', 'Denormalization & Trade-offs');
  const nf = c.atomic === 'no' ? 'Not even 1NF' : c.orders === 'no' || (c.products === 'no' && c.orders === 'no') ? '1NF' : c.products === 'no' || c.customers === 'no' || c.cities === 'no' ? '2NF' : 'BCNF (and 3NF)';
  const T = design(c);
  const cells = T.reduce((s, t) => s + t.rows.length * t.cols.length, 0);
  const updAda = T.reduce((s, t) => s + (t.cols.includes('customer_email') ? t.rows.filter(r => r.customer_email === 'ada@example.com').length : 0), 0);
  const updDesk = T.reduce((s, t) => s + (t.cols.includes('product') ? t.rows.filter(r => r.product === 'Standing desk').length : 0), 0);
  return { issues: issues.sort((a, b) => b.sev - a.sev), nf, T, cells, updAda, updDesk };
}

const SQLT = { order_id: 'INT', line_no: 'SMALLINT', order_date: 'DATE', customer_id: 'INT', customer_name: 'VARCHAR(100)', customer_email: 'VARCHAR(254)', city: 'VARCHAR(80)', city_country: 'VARCHAR(80)', sku: 'VARCHAR(20)', product: 'VARCHAR(200)', category: 'VARCHAR(40)', list_price: 'DECIMAL(10,2)', paid_price: 'DECIMAL(10,2)', qty: 'INT', tags: 'VARCHAR(255)', tag: 'VARCHAR(40)' };
const REFS = { customer_id: 'customers', sku: 'products', city: 'cities', order_id: 'orders' };

function ddl(T) {
  const names = new Set(T.map(t => t.name));
  return T.map(t => {
    const lines = t.cols.map(cname => `  ${cname} ${SQLT[cname]} NOT NULL${cname === 'customer_email' ? ' UNIQUE' : ''}`);
    lines.push(`  PRIMARY KEY (${t.key.join(', ')})`);
    for (const cname of t.cols) {
      const ref = REFS[cname];
      if (ref && names.has(ref) && ref !== t.name && !(t.key.length === 1 && t.key[0] === cname)) lines.push(`  FOREIGN KEY (${cname}) REFERENCES ${ref}(${cname === 'city' ? 'city' : cname})`);
      else if (ref && names.has(ref) && ref !== t.name && t.name === 'order_tags') lines.push(`  FOREIGN KEY (${cname}) REFERENCES ${ref}(${cname})`);
    }
    return `CREATE TABLE ${t.name} (\n${lines.join(',\n')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
  }).join('\n\n');
}

function rebuild(T) {
  const n = new Set(T.map(t => t.name));
  if (T.length === 1) return '-- already one table\nSELECT * FROM order_sheet;';
  const j = ['SELECT l.order_id, l.line_no' + (n.has('orders') ? ', o.order_date' : '') + (n.has('customers') ? ', c.customer_name, c.customer_email' : '') + (n.has('cities') ? ', ci.city_country' : '') + (n.has('products') ? ', p.product, p.category' : '') + ', l.qty' + (T[0].cols.includes('paid_price') ? ', l.paid_price' : n.has('products') ? ', p.list_price' : '') + (n.has('order_tags') ? ",\n       GROUP_CONCAT(t.tag ORDER BY t.tag SEPARATOR ', ') AS tags" : ''), 'FROM order_lines l'];
  if (n.has('orders')) j.push('JOIN orders o ON o.order_id = l.order_id');
  if (n.has('customers')) j.push(`JOIN customers c ON c.customer_id = ${n.has('orders') ? 'o' : 'l'}.customer_id`);
  if (n.has('cities')) j.push(`JOIN cities ci ON ci.city = ${n.has('customers') ? 'c' : n.has('orders') ? 'o' : 'l'}.city`);
  if (n.has('products')) j.push('JOIN products p ON p.sku = l.sku');
  if (n.has('order_tags')) j.push('LEFT JOIN order_tags t ON t.order_id = l.order_id', 'GROUP BY l.order_id, l.line_no');
  return '-- the original view is recoverable with joins (lossless decomposition)\n' + j.join('\n') + ';';
}

// Guided missions: each checks the current design and explains what reaching it means.
const MISSIONS = [
  { t: 'Reach First Normal Form', ok: (c, r) => c.atomic === 'yes', how: 'Find the cell that holds a list (tags) and give each value its own row.', why: 'Each cell now holds one value. You can index tags, join on them and say “orders tagged express” with an exact match.' },
  { t: 'Change Ada’s email in exactly one row', ok: (c, r) => r.updAda === 1, how: 'Watch “rows to update Ada’s email”. Which table should own customer facts?', why: 'Customer facts live in one row keyed by customer_id. No update can leave two different emails for Ada.' },
  { t: 'Rename the standing desk in exactly one row', ok: (c, r) => r.updDesk === 1, how: 'Product name depends on sku, not on the order line. Move it.', why: 'Product facts are stored once per sku, so renaming cannot miss a row.' },
  { t: 'Reach 2NF', ok: (c, r) => r.nf === '2NF' || r.nf.startsWith('BCNF'), how: 'Remove partial dependencies: facts that depend on only part of the key (order_id, line_no).', why: 'Every non-key column depends on the whole key. Order header facts are no longer repeated per line.' },
  { t: 'Remove the transitive city → country dependency', ok: (c, r) => c.cities === 'yes', how: 'Country depends on the city, not on the customer. Give cities their own table.', why: 'London is stored with its country once. Two London customers can no longer disagree about the country.' },
  { t: 'Spot the trap: drop paid_price and read why', ok: c => c.price === 'drop' || localStorage.getItem('joinery:lab-trap') === '1', how: 'Set “Price at time of order” to drop it, read the red finding, then set it back.', why: 'Price paid is a historical fact about the line, not a copy of today’s list price. Dropping it loses the 479 discount on order 101. Keep it on the line.' },
  { t: 'Reach BCNF and keep price history', ok: (c, r) => r.nf.startsWith('BCNF') && c.price === 'keep', how: 'All splits applied, and paid_price kept on the order line.', why: 'This is the fully normalized design: every determinant is a key, nothing is lost, and the original view can be rebuilt with joins.' },
];

export function renderLab(view) {
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { saved = null; }
  const cfg = { ...START, ...(saved || {}) };
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Normalization Lab</h1>
    <p class="note">Start from a wide “order spreadsheet” and decide how to split it. See the normal form you reach, the update/insert/delete anomalies that remain, how much data is repeated, the MySQL tables you would create, and the join that rebuilds the original view. New here? Read <a href="#/cheatsheets/guide-lab" style="color:var(--acc)">How to use the Normalization Lab</a>.</p>
    <div class="ptabs"><button class="btn" data-p="start">Start from the spreadsheet</button><button class="btn" data-p="best">Show a normalized design</button></div>
    <div class="tool three lab"><div class="card ctl"><div class="blocks">${Object.entries(OPTS).map(([k, [label, opts]]) => `<div class="blk"><b>${label}</b><select data-k="${k}" aria-label="${label}">${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>`).join('')}</div>
      <p class="note">Functional dependencies in this data:<br><code>order_id → order_date, customer_id</code><br><code>customer_id → name, email, city</code><br><code>city → country</code><br><code>sku → product, category, list_price</code><br><code>(order_id, line_no) → sku, qty, paid_price</code><br><code>order_id ↠ tag</code> (multi-valued)</p></div>
    <div class="card out"><div class="scores" id="sc"></div><div id="warn"></div><div id="tables"></div>
      <div class="codeview" style="display:block;position:static"><h4>MYSQL DDL</h4><pre id="ddl"></pre></div>
      <div class="codeview" style="display:block;position:static;margin-top:10px"><h4>REBUILD THE ORIGINAL VIEW</h4><pre id="rb"></pre></div></div>
    <div class="card side-panel" id="missions"></div></div></div>`;
  const sels = [...view.querySelectorAll('select[data-k]')];
  const sync = () => sels.forEach(s => { s.value = cfg[s.dataset.k]; });
  const draw = () => {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* ignore */ }
    const r = evaluate(cfg);
    const nfTone = r.nf.startsWith('BCNF') ? 'good' : r.nf === '2NF' ? 'warn' : 'bad';
    view.querySelector('#sc').innerHTML = [
      ['NORMAL FORM', r.nf, nfTone], ['TABLES', r.T.length, 'acc2'], ['CELLS STORED', r.cells, r.cells > 88 ? 'bad' : r.cells > 85 ? 'warn' : 'good'],
      ['ROWS TO UPDATE ADA’S EMAIL', r.updAda, r.updAda > 1 ? 'bad' : 'good'], ['ROWS TO RENAME THE DESK', r.updDesk, r.updDesk > 1 ? 'bad' : 'good'],
    ].map(([k, v, c]) => `<div class="score"><small>${k}</small><b style="color:var(--${c});font-size:${String(v).length > 6 ? 18 : 24}px">${esc(v)}</b></div>`).join('');
    view.querySelector('#warn').innerHTML = `<ul style="margin:8px 0;padding-left:18px;line-height:1.6;font-size:14px">${r.issues.map(w => `<li><b style="color:var(--${w.sev >= 3 ? 'bad' : w.sev === 2 ? 'warn' : w.sev === 1 ? 'acc2' : 'good'})">${w.sev === 0 ? 'Good' : w.nf + ' violation'}:</b> ${esc(w.text)} <span class="note">→ lesson: ${esc(w.lesson)}</span></li>`).join('') || '<li>No anomalies left: every non-key fact is stored once, next to the key it depends on.</li>'}</ul>`;
    view.querySelector('#tables').innerHTML = r.T.map(t => `<h4 class="note" style="margin:12px 0 4px">${esc(t.name)} <span style="opacity:.7">PK (${t.key.join(', ')}) · ${t.rows.length} rows</span></h4><div style="overflow:auto"><table class="rtable" style="width:100%"><tr>${t.cols.map(c => `<th>${t.key.includes(c) ? '🔑 ' : ''}${esc(c)}</th>`).join('')}</tr>${t.rows.map(row => `<tr>${t.cols.map(c => `<td>${esc(row[c])}</td>`).join('')}</tr>`).join('')}</table></div>`).join('');
    view.querySelector('#ddl').textContent = ddl(r.T);
    view.querySelector('#rb').textContent = rebuild(r.T);
    if (cfg.price === 'drop') try { localStorage.setItem('joinery:lab-trap', '1'); } catch { /* ignore */ }
    const got = MISSIONS.filter(m => m.ok(cfg, r)).length;
    view.querySelector('#missions').innerHTML = `<div class="tp-head"><h3>MISSIONS</h3><span class="note">${got} / ${MISSIONS.length} reached</span></div>
      <div class="bar"><i style="width:${got / MISSIONS.length * 100}%"></i></div>
      <p class="note" style="margin:0">Change the dropdowns on the left. Missions tick themselves when the current design meets them. Start from the spreadsheet to try them in order.</p>
      <ol class="exps missions">${MISSIONS.map(m => { const ok = m.ok(cfg, r); return `<li class="${ok ? 'ok' : ''}"><b>${ok ? '✓ ' : ''}${esc(m.t)}</b><br><span class="note">${esc(ok ? m.why : m.how)}</span></li>`; }).join('')}</ol>`;
  };
  sels.forEach(s => s.onchange = () => { cfg[s.dataset.k] = s.value; draw(); });
  view.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { Object.assign(cfg, b.dataset.p === 'best' ? BEST : START); sync(); draw(); });
  sync(); draw();
}
