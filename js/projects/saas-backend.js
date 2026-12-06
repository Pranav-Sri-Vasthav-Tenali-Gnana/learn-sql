const SEED = `
CREATE TABLE tenants (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60) NOT NULL, plan VARCHAR(10) NOT NULL, created_at DATE NOT NULL);
INSERT INTO tenants (id, name, plan, created_at) VALUES (1,'Acme Robotics','pro','2024-02-10'),(2,'Birch Bakery','free','2024-06-01'),(3,'Cobalt Labs','enterprise','2023-11-20'),(4,'Delta Dental','pro','2025-01-15');

CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, tenant_id INT NOT NULL, email VARCHAR(100) NOT NULL, name VARCHAR(60) NOT NULL, role VARCHAR(10) NOT NULL, active INT NOT NULL DEFAULT 1,
  UNIQUE (tenant_id, email), FOREIGN KEY (tenant_id) REFERENCES tenants (id));
INSERT INTO users (id, tenant_id, email, name, role, active) VALUES
(1,1,'ana@acme.test','Ana Rivera','owner',1),(2,1,'raj@acme.test','Raj Patel','admin',1),(3,1,'lee@acme.test','Lee Wong','member',1),(12,1,'ivy@acme.test','Ivy Santos','viewer',1),
(4,2,'bea@birch.test','Bea Larsen','owner',1),(5,2,'tom@birch.test','Tom Reed','member',1),
(6,3,'cy@cobalt.test','Cy Mendez','owner',1),(7,3,'di@cobalt.test','Di Okafor','admin',1),(8,3,'eli@cobalt.test','Eli Novak','member',1),(9,3,'fay@cobalt.test','Fay Ito','viewer',0),
(10,4,'gus@delta.test','Gus Brandt','owner',1),(11,4,'hana@delta.test','Hana Cho','member',1);

CREATE TABLE projects (id INT AUTO_INCREMENT PRIMARY KEY, tenant_id INT NOT NULL, name VARCHAR(80) NOT NULL, status VARCHAR(10) NOT NULL, budget DECIMAL(10,2) NOT NULL,
  UNIQUE (tenant_id, id), FOREIGN KEY (tenant_id) REFERENCES tenants (id));
INSERT INTO projects (id, tenant_id, name, status, budget) VALUES
(1,1,'Website Relaunch','active',12000),(2,1,'Robot Arm v2','active',54000),(3,1,'Old Intranet','archived',3000),
(4,2,'Spring Menu','active',800),(5,2,'Wedding Orders','active',2500),
(6,3,'Assay Pipeline','active',90000),(7,3,'Lab Dashboard','active',15000),(8,3,'Grant Report','archived',4000),
(9,4,'Patient Portal','active',30000);

CREATE TABLE tasks (id INT AUTO_INCREMENT PRIMARY KEY, tenant_id INT NOT NULL, project_id INT NOT NULL, title VARCHAR(120) NOT NULL, status VARCHAR(10) NOT NULL, assignee_id INT, priority INT NOT NULL, due_date DATE,
  FOREIGN KEY (tenant_id, project_id) REFERENCES projects (tenant_id, id), FOREIGN KEY (assignee_id) REFERENCES users (id));
INSERT INTO tasks (id, tenant_id, project_id, title, status, assignee_id, priority, due_date) VALUES
(1,1,1,'Design homepage','todo',3,2,'2026-01-15'),(2,1,1,'Write launch copy','doing',2,3,'2026-01-20'),(3,1,2,'Calibrate gripper','todo',3,1,'2026-02-01'),(4,1,2,'Order servo motors','done',2,2,'2025-12-10'),
(5,2,4,'Print new menu','todo',5,2,'2026-01-10'),(6,1,2,'Safety review','todo',1,1,'2026-02-15'),(7,2,4,'Taste new scones','doing',4,3,'2026-01-12'),(8,2,5,'Quote for Rosen wedding','todo',4,1,'2026-01-30'),
(9,3,6,'Sequence batch 14','doing',6,1,'2026-01-18'),(10,3,6,'Validate assay kit','todo',7,2,'2026-01-25'),(11,3,6,'Order reagents','done',8,3,'2025-12-20'),(12,3,7,'Chart release dates','todo',7,2,'2026-02-05'),
(13,3,7,'Fix export bug','doing',8,1,'2026-01-14'),(14,3,8,'Draft grant report','todo',6,2,'2026-03-01'),(15,4,9,'Appointment screen','doing',11,1,'2026-01-22'),(16,4,9,'HIPAA checklist','todo',10,1,'2026-01-28'),
(17,4,9,'Load test portal','todo',11,2,'2026-02-10'),(18,1,1,'SEO audit','done',3,3,'2025-12-18'),(19,3,6,'Archive raw data','todo',8,3,'2026-03-10'),(20,4,9,'Reminder emails','done',11,2,'2025-12-30'),
(21,2,5,'Buy more flour','done',5,3,'2025-12-22'),(22,1,3,'Shut down old server','todo',2,2,'2026-02-20'),(23,3,7,'Add SSO login','todo',7,1,'2026-02-12'),(24,3,8,'Collect receipts','todo',9,3,'2026-03-05');

CREATE TABLE audit_log (id INT AUTO_INCREMENT PRIMARY KEY, tenant_id INT NOT NULL, entity VARCHAR(20) NOT NULL, entity_id INT NOT NULL, action VARCHAR(10) NOT NULL, detail VARCHAR(200), logged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP);
INSERT INTO audit_log (id, tenant_id, entity, entity_id, action, detail, logged_at) VALUES
(1,3,'task',11,'update','doing -> done','2026-01-05 09:12:00'),(2,1,'task',4,'update','doing -> done','2026-01-06 14:30:00'),(3,2,'project',5,'insert','Wedding Orders','2026-01-07 10:02:00');

CREATE TABLE tenant_settings (tenant_id INT PRIMARY KEY, settings JSON NOT NULL, FOREIGN KEY (tenant_id) REFERENCES tenants (id));
INSERT INTO tenant_settings (tenant_id, settings) VALUES
(1,'{"theme":"dark","limits":{"projects":50,"seats":25},"features":["gantt","export"],"sso":false}'),
(2,'{"theme":"light","limits":{"projects":3,"seats":5},"features":[],"sso":false}'),
(3,'{"theme":"dark","limits":{"projects":500,"seats":200},"features":["gantt","export","audit","sso"],"sso":true}'),
(4,'{"theme":"light","limits":{"projects":50,"seats":25},"features":["export"],"sso":false}');
`;

const L = {
  inc: [['f', 'capstone-sql-injection'], ['f', 'capstone-mysql-production'], ['x', 'OWASP Multi-Tenant Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html', 'OWASP']],
  where: [['f', 'where-filtering'], ['f', 'group-by-having']],
  model: [['f', 'capstone-mysql-production'], ['f', 'er-modeling'], ['h', 'sys', 'security-at-scale'], ['h', 'sys', 'partitioning-strategies']],
  fk: [['f', 'constraints-keys'], ['f', 'er-modeling'], ['x', 'MySQL 8.4: FOREIGN KEY constraints', 'https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html', 'MySQL Reference Manual']],
  idx: [['f', 'btree-indexes'], ['f', 'composite-covering'], ['x', 'MySQL 8.4: Multiple-column indexes', 'https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html', 'MySQL Reference Manual']],
  view: [['f', 'views'], ['x', 'MySQL 8.4: CREATE VIEW statement', 'https://dev.mysql.com/doc/refman/8.4/en/create-view.html', 'MySQL Reference Manual']],
  viewsec: [['f', 'views'], ['f', 'users-privileges'], ['x', 'MySQL 8.4: Stored object access control', 'https://dev.mysql.com/doc/refman/8.4/en/stored-objects-security.html', 'MySQL Reference Manual']],
  proc: [['f', 'stored-procedures'], ['x', 'MySQL 8.4: Stored routines', 'https://dev.mysql.com/doc/refman/8.4/en/stored-routines.html', 'MySQL Reference Manual']],
  upd: [['f', 'insert-update-delete'], ['f', 'where-filtering'], ['f', 'stored-procedures']],
  trg: [['f', 'triggers'], ['x', 'MySQL 8.4: Triggers', 'https://dev.mysql.com/doc/refman/8.4/en/triggers.html', 'MySQL Reference Manual']],
  json: [['f', 'json-in-mysql'], ['x', 'MySQL 8.4: The JSON data type', 'https://dev.mysql.com/doc/refman/8.4/en/json.html', 'MySQL Reference Manual']],
  jsonfn: [['f', 'json-in-mysql'], ['x', 'MySQL 8.4: JSON functions', 'https://dev.mysql.com/doc/refman/8.4/en/json-function-reference.html', 'MySQL Reference Manual']],
  priv: [['f', 'users-privileges'], ['x', 'MySQL 8.4: Access control and account management', 'https://dev.mysql.com/doc/refman/8.4/en/access-control.html', 'MySQL Reference Manual']],
  grant: [['f', 'users-privileges'], ['x', 'MySQL 8.4: GRANT statement', 'https://dev.mysql.com/doc/refman/8.4/en/grant.html', 'MySQL Reference Manual']],
  role: [['f', 'users-privileges'], ['x', 'MySQL 8.4: Using roles', 'https://dev.mysql.com/doc/refman/8.4/en/roles.html', 'MySQL Reference Manual']],
  auth: [['h', 'rest', 'authorization'], ['h', 'rest', 'jwt'], ['h', 'fast', 'oauth2-password-jwt'], ['h', 'fast', 'current-user'], ['h', 'rest', 'owasp-api']],
  inj: [['f', 'capstone-sql-injection'], ['h', 'rest', 'injection'], ['h', 'fast', 'input-security'], ['x', 'OWASP: SQL Injection', 'https://owasp.org/www-community/attacks/SQL_Injection', 'OWASP']],
  logic: [['f', 'where-filtering'], ['f', 'null-logic'], ['f', 'capstone-sql-injection']],
  param: [['f', 'python-drivers'], ['f', 'capstone-sql-injection'], ['f', 'jdbc'], ['x', 'OWASP: SQL Injection Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', 'OWASP']],
  bak: [['f', 'capstone-mysql-production'], ['x', 'MySQL 8.4: Backup and recovery', 'https://dev.mysql.com/doc/refman/8.4/en/backup-and-recovery.html', 'MySQL Reference Manual'], ['x', 'MySQL 8.4: mysqldump', 'https://dev.mysql.com/doc/refman/8.4/en/mysqldump.html', 'MySQL Reference Manual']],
  pitr: [['f', 'capstone-mysql-production'], ['f', 'acid'], ['x', 'MySQL 8.4: Point-in-time recovery', 'https://dev.mysql.com/doc/refman/8.4/en/point-in-time-recovery.html', 'MySQL Reference Manual']],
  prod: [['f', 'capstone-mysql-production'], ['h', 'sys', 'leader-follower'], ['h', 'rest', 'transport-secrets'], ['h', 'fast', 'secrets-config'], ['x', 'MySQL 8.4: Using encrypted connections', 'https://dev.mysql.com/doc/refman/8.4/en/using-encrypted-connections.html', 'MySQL Reference Manual']],
};

export default {
  min: 200,
  ref: 'Joinery m10 Views, Procedures & Security · m14 Capstone SQL injection and MySQL in production · MySQL 8.4 Reference Manual ch. 8 “Security”, ch. 9 “Backup and Recovery” · OWASP SQL Injection Prevention and Multi-Tenant Security cheat sheets',
  brief: 'Tasklane is a **project-management SaaS**: many customer companies (**tenants**) share one MySQL database, each with its own users, projects and tasks. Yesterday a support engineer opened an admin page and saw **another company’s tasks**, and a code review found an **old endpoint that builds SQL by gluing strings together**. You get the incident report and **harden the backend one layer at a time**: find the leak, enforce tenant boundaries in the schema, hand out access through **views**, wrap writes in **procedures**, record changes with **triggers** into an audit log, keep per-tenant settings in **JSON**, apply **least-privilege accounts and roles**, fix the **SQL injection** with parameters, and finish with **backups, point-in-time recovery and a production checklist**.',
  met: ['Tenants a user can see', 'Defence layers', 'Findings fixed', 'Stage'],
  seed: SEED,
  nodes: {
    note: { k: 'text', x: 500, y: 34, w: 900, l: 'NOTE', t: '—' },
    app: { x: 95, y: 190, w: 150, l: 'Tasklane API', i: 'server', sub: 'serves every tenant' },
    tenants: { k: 'db', x: 300, y: 120, w: 150, l: 'tenants', sub: '4 rows · PK id' },
    users: { k: 'db', x: 490, y: 120, w: 150, l: 'users', sub: 'tenant_id · role' },
    projects: { k: 'db', x: 680, y: 120, w: 150, l: 'projects', sub: 'tenant_id' },
    settings: { k: 'db', x: 880, y: 120, w: 170, l: 'tenant_settings', sub: 'JSON column' },
    tasks: { k: 'db', x: 585, y: 250, w: 180, l: 'tasks', sub: 'tenant_id · project_id' },
    comments: { k: 'db', x: 780, y: 250, w: 140, l: 'comments', sub: 'composite FK' },
    audit: { k: 'db', x: 925, y: 250, w: 120, l: 'audit_log', sub: 'append-only' },
    vdir: { x: 300, y: 340, w: 170, l: 'v_user_directory', i: 'eye', sub: 'no email column' },
    vproj: { x: 500, y: 340, w: 170, l: 'v_acme_projects', i: 'eye', sub: 'one tenant’s rows' },
    vstats: { x: 700, y: 340, w: 170, l: 'v_project_stats', i: 'eye', sub: 'open tasks per project' },
    proc: { x: 95, y: 330, w: 150, l: 'Stored procedure', i: 'gear', sub: 'tenant-checked writes' },
    trig: { x: 925, y: 350, w: 120, l: 'Triggers', i: 'bolt', sub: 'on row change' },
    json: { x: 300, y: 250, w: 170, l: 'JSON_EXTRACT / ->>', i: 'search', sub: 'read a setting' },
    roleapp: { x: 300, y: 450, w: 150, l: 'role app_rw', i: 'shield', sub: 'views + procedures' },
    acctapp: { k: 'user', x: 95, y: 450, w: 140, l: 'tasklane_app', sub: 'the API’s account' },
    acctrep: { k: 'user', x: 490, y: 450, w: 150, l: 'report_ro', sub: 'SELECT on views only' },
    acctdba: { k: 'user', x: 690, y: 450, w: 150, l: 'migrator', sub: 'DDL, used in deploys' },
    attacker: { k: 'user', x: 95, y: 450, w: 150, l: 'Attacker', sub: "q = ' OR '1'='1" },
    query: { x: 300, y: 330, w: 190, l: 'Built SQL string', i: 'code', sub: 'text + user input' },
    param: { x: 520, y: 450, w: 170, l: 'Prepared statement', i: 'shield', sub: 'SQL and data apart' },
    dump: { x: 150, y: 450, w: 150, l: 'mysqldump', i: 'doc', sub: 'consistent copy' },
    binlog: { x: 330, y: 450, w: 150, l: 'Binary log', i: 'clock', sub: 'every commit' },
    replica: { x: 520, y: 450, w: 150, l: 'Replica', i: 'server', sub: 'reads · failover' },
    tls: { x: 700, y: 450, w: 120, l: 'TLS', i: 'lock', sub: 'in transit' },
    mon: { x: 890, y: 450, w: 140, l: 'Monitoring', i: 'chart', sub: 'alerts' },
  },
  steps: [
    // ───────────── 1 · The incident
    { ph: '1 · The incident', n: 'The brief', tag: 'SETUP', h: 'A support engineer saw someone else’s data',
      p: ['**Tasklane** is a project-management product: companies sign up, invite colleagues, create **projects** and put **tasks** in them. All customers (called **tenants**) live in **one MySQL database**, in the same tables, separated only by a `tenant_id` column. That is cheap to run and easy to deploy, and it has one big risk: **a single missing condition shows one company’s data to another**.', 'Yesterday a support engineer opened an internal page, searched for tasks, and saw rows belonging to a company that was not the one on their ticket. Nothing was published, but it is exactly the incident that ends contracts. A code review of the same week found an **old search endpoint that builds SQL by string concatenation**. You will fix the leak, and then add defences in **layers**, so that one mistake no longer exposes everyone. You need no security background: each idea is explained when it is needed.'],
      table: [['Layer', 'What it protects against'], ['Schema (keys)', 'a row pointing at another tenant’s parent'], ['Views', 'seeing more columns or rows than a role needs'], ['Procedures', 'writes that forget the tenant condition'], ['Triggers + audit log', 'changes nobody can explain'], ['Accounts + roles', 'a stolen password doing everything'], ['Parameters', 'SQL injection'], ['Backups + hardening', 'data loss, eavesdropping, slow detection']],
      c: ['key', 'Defence in depth: assume each layer will eventually fail, and make sure the next one still holds.'],
      learn: L.inc,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'note'],
      f: [['app', 'tasks', 'bad', 'any tenant’s rows']],
      o: { note: { t: 'One database, four companies, one missing WHERE: a support page showed another tenant’s tasks.' }, tasks: { s: 'bad' } }, m: ['!4', '0', '0/8', 'incident'] },
    { ph: '1 · The incident', n: 'First move', h: 'Your turn: what do you do first?',
      p: ['The report says: “a support engineer saw another tenant’s tasks on the admin search page”. The CEO asks for a fix **today**. It is tempting to patch the one page and move on.'],
      task: { k: 'mcq', q: 'What is the best first move?',
        opts: ['Reproduce it, work out which query leaked and why, check the logs for whether anyone else saw it, then fix the cause and add layers', 'Add `WHERE tenant_id = 1` to the admin page and close the ticket', 'Delete the other tenants’ data from the page’s database user', 'Restart the API server and see if it happens again'],
        ans: 0, learn: L.inc,
        why: ['', 'That patches one symptom for one tenant. The next page, endpoint or report written the same way leaks again.', 'Deleting data destroys evidence and customers’ real data; this is the opposite of containment.', 'The cause is in the SQL, not in the process memory; a restart changes nothing.'],
        hint: 'Which option gives you evidence about the cause and about the damage, before you change anything?',
        answer: 'Treat it as an **incident**: reproduce it, find the exact query and why it lacked a tenant condition, **check access logs** to learn who could have seen what (you may owe customers a disclosure), then fix the root cause. A one-line patch is fine as a hotfix, but the real fix is structural: the database should make the mistake hard to make, which is what the rest of this project builds.',
        sol: { o: { note: { t: 'Reproduce, find the leaking query, check the logs, fix the cause, add layers.' } } } } },
    { ph: '1 · The incident', n: 'The database', tag: 'SETUP', h: 'Six tables, one tenant_id',
      p: ['The seed database has four tenants: **Acme Robotics (1)**, **Birch Bakery (2)**, **Cobalt Labs (3)** and **Delta Dental (4)**. `users` (12 rows) each belong to a tenant and have a **role** (`owner`, `admin`, `member` or `viewer`). `projects` (9) and `tasks` (24) carry a `tenant_id` too. `audit_log` records who changed what, and `tenant_settings` holds one **JSON** document per tenant (theme, limits, features).', '**An honest caveat.** This course runs **SQLite** in your browser (sql.js) behind a MySQL 8 translation layer; the real Tasklane runs **MySQL 8.4 / InnoDB**. Anything that **runs on SQLite** is graded here (views, single-statement triggers, JSON functions, parameters-as-data). Anything SQLite has no equivalent for (**users, roles, GRANT, stored procedures, `DELIMITER`, TLS, backups**) appears in code tabs and is checked with multiple-choice, ordering and written answers.'],
      table: [['Table', 'Rows', 'Key columns'], ['tenants', '4', 'id, name, plan, created_at'], ['users', '12', 'id, tenant_id, email, name, role, active'], ['projects', '9', 'id, tenant_id, name, status, budget'], ['tasks', '24', 'id, tenant_id, project_id, title, status, assignee_id, priority, due_date'], ['audit_log', '3', 'id, tenant_id, entity, entity_id, action, detail, logged_at'], ['tenant_settings', '4', 'tenant_id, settings (JSON)']],
      c: ['warn', 'Graded here: what SQLite can run. Shown in code: MySQL-only features (accounts, GRANT, procedures, backups). Both matter in production.'],
      learn: [['f', 'constraints-keys'], ['f', 'sql-types-dialects']],
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'audit', 'settings', 'note'],
      f: [['users', 'tenants', 'dim', 'tenant_id'], ['projects', 'tenants', 'dim', 'tenant_id'], ['tasks', 'projects', 'dim', 'project_id'], ['tasks', 'tenants', 'dim']],
      o: { note: { t: 'Every business table carries tenant_id. Every query must remember to filter on it.' }, tasks: { s: '' } }, m: ['!4', '0', '0/8', 'tour'] },
    { ph: '1 · The incident', n: 'Reproduce the leak', h: 'Your turn: prove the leak with data',
      p: ['The admin search page runs `SELECT * FROM tasks WHERE status = \'todo\'`: the developer who wrote it forgot the tenant, because the original screen was only for one customer. Before fixing anything, **measure** the damage.'],
      task: { k: 'sql', q: 'Run the admin page’s query logic and count the `todo` tasks **per tenant**: return `tenant_id` and `n`, ordered by `tenant_id`. More than one row proves the page crossed a tenant boundary.',
        learn: L.where,
        hint: 'SELECT tenant_id, COUNT(*) AS n FROM tasks WHERE status = ‘todo’ GROUP BY tenant_id ORDER BY tenant_id (use plain quotes).',
        answer: 'The page’s query matched **14 open tasks across all four tenants** (4, 2, 6 and 2). A correct query returns one tenant’s rows only. This is the classic **broken access control** bug (OWASP calls object-level versions of it BOLA/IDOR): the data is there, nothing in the database stops a query from reading it, and the only guard is “every developer remembers `WHERE tenant_id = ?`, every time”. The next steps remove that dependence on memory.',
        sql: { starter: '-- count open tasks per tenant\nSELECT * FROM tasks;', ordered: true,
          solution: `SELECT tenant_id, COUNT(*) AS n FROM tasks WHERE status = 'todo' GROUP BY tenant_id ORDER BY tenant_id;` },
        sol: { o: { note: { t: 'Reproduced: 14 open tasks, four tenants in one result. One missing condition.' }, app: { s: 'bad' } }, m: ['!4', '0', '1/8', 'reproduced'] } } },
    { ph: '1 · The incident', n: 'Tenancy models', tag: 'CONCEPT', h: 'Three ways to host many customers',
      p: ['**Shared database, shared tables** (what Tasklane does): every row has a `tenant_id`. One schema to migrate, one connection pool, thousands of tenants cost almost nothing, but **isolation is only as good as your queries**. **Schema (database) per tenant**: each tenant gets its own schema inside one server; a query cannot touch another tenant’s tables by accident, but a migration must run N times and thousands of schemas strain the server. **Server per tenant**: the strongest isolation and the highest price, used for regulated or very large customers.', 'There is no “right” model, only a trade-off between **isolation, cost and operational effort**. Many products mix them: shared tables for the long tail, a dedicated database for the big enterprise customer who pays for it. What matters is to **pick on purpose** and add compensating controls for the weaker isolation, which is the subject of the rest of this project.'],
      table: [['Model', 'Isolation', 'Cost per tenant', 'Migrations'], ['Shared tables + tenant_id', 'weakest (query discipline)', 'lowest', 'once'], ['Schema per tenant', 'medium', 'medium', 'N times'], ['Database server per tenant', 'strongest', 'highest', 'N times, N servers']],
      c: ['key', 'Shared tables are the cheapest model and the one that most needs defence in depth.'],
      learn: L.model,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'note'],
      f: [['app', 'tasks', 'dim']],
      o: { note: { t: 'Shared tables: cheapest and weakest isolation. Add layers.' } }, m: ['!4', '0', '1/8', 'models'] },
    { ph: '1 · The incident', n: 'Choose a model', h: 'Your turn: which model for Tasklane?',
      p: ['Tasklane expects **tens of thousands of small tenants** (most have fewer than 10 users) and a **few large enterprise customers** who ask contractually for “dedicated infrastructure”.'],
      task: { k: 'mcq', q: 'Which approach fits best?',
        opts: ['Shared tables with `tenant_id` for the many small tenants, and a dedicated database for the few enterprise customers who pay for it', 'A separate MySQL server for every tenant, including the free plan', 'One table per tenant (tasks_1, tasks_2, …) in the same schema', 'No tenancy at all: one big shared list and hide rows in JavaScript'],
        ans: 0, learn: L.model,
        why: ['', 'A server per free-plan tenant costs more than the tenant will ever pay; thousands of idle servers are an operations nightmare.', 'Tens of thousands of tables slow the server (metadata, table cache) and every migration touches all of them, while isolation is no better than a `tenant_id`.', 'Filtering in the browser sends everyone’s data to every browser: the worst possible leak.'],
        hint: 'Match the cost of each model to the revenue of the tenants it serves.',
        answer: 'A **hybrid** is common: pooled shared tables where isolation comes from queries and constraints, plus siloed deployments for customers who need (and pay for) them. The rest of this project hardens the shared model, because that is where most tenants live, and it is also the model where a single bug exposes everyone.',
        sol: { o: { note: { t: 'Shared tables for the long tail, dedicated databases for enterprise.' } }, m: ['!4', '0', '1/8', 'model'] } } },

    // ───────────── 2 · Isolation in the schema
    { ph: '2 · Isolation in the schema', n: 'Tenant keys', tag: 'CONCEPT', h: 'Let the foreign key refuse cross-tenant rows',
      p: ['Look at `tasks`: it has `tenant_id` **and** `project_id`. A plain foreign key `project_id → projects(id)` only checks that the project **exists**; it happily accepts a task with `tenant_id = 2` pointing at project 1, which belongs to tenant 1. The row now sits half in each company: a join through it leaks, and so does a report.', 'The fix is to make **the tenant part of the key**. Give `projects` a `UNIQUE (tenant_id, id)` (the pair is unique because `id` already is), then declare the child’s foreign key on **both columns**: `FOREIGN KEY (tenant_id, project_id) REFERENCES projects (tenant_id, id)`. Now the database rejects any row whose project belongs to another tenant, no matter which program wrote it. The seed’s `tasks` table already does this.'],
      code: { title: 'SQL · COMPOSITE FOREIGN KEY', src: `-- plain FK: the project exists, but may belong to any tenant
FOREIGN KEY (project_id) REFERENCES projects (id)

-- tenant-aware FK: the project must exist AND be this tenant's
-- (needs UNIQUE (tenant_id, id) on projects)
FOREIGN KEY (tenant_id, project_id) REFERENCES projects (tenant_id, id)

-- tasks(tenant_id=2, project_id=1)  ->  rejected: no project (2, 1)` },
      c: ['key', 'Put tenant_id into the key, so the database itself rejects a child that points at another tenant’s parent.'],
      learn: L.fk,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'note'],
      f: [['tasks', 'projects', 'good', '(tenant_id, project_id)'], ['projects', 'tenants', 'dim']],
      o: { note: { t: 'Composite FK: a task can only point at a project of the same tenant.' }, tasks: { s: 'good' } }, m: ['!4', '1', '1/8', 'keys'] },
    { ph: '2 · Isolation in the schema', n: 'Comments table', h: 'Your turn: a tenant-safe comments table',
      p: ['Product wants **comments** on tasks. Each comment has a `body`, belongs to a task and to a tenant. The database should refuse a comment whose task belongs to a different tenant than the comment’s own `tenant_id`. For this to work the parent needs a `UNIQUE (tenant_id, id)` on `tasks`; the exercise has already added that index for you.'],
      task: { k: 'schema', q: 'Create `comments` (`id`, `tenant_id`, `task_id`, `body`) with a generated primary key, `body` required, and a **composite foreign key** `(tenant_id, task_id)` → `tasks (tenant_id, id)`.',
        learn: L.fk,
        sql: { setup: 'CREATE UNIQUE INDEX uq_tasks_tenant_id ON tasks (tenant_id, id);', starter: '-- CREATE TABLE comments ( ... );',
          solution: 'CREATE TABLE comments (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  tenant_id INT NOT NULL,\n  task_id INT NOT NULL,\n  body TEXT NOT NULL,\n  FOREIGN KEY (tenant_id, task_id) REFERENCES tasks (tenant_id, id)\n);',
          tests: [
            ["INSERT INTO comments (tenant_id, task_id, body) VALUES (1, 3, 'Gripper is on the bench')", 'ok', 'a comment on a task of its own tenant'],
            ["INSERT INTO comments (tenant_id, task_id, body) VALUES (2, 3, 'Sneaky comment')", 'fail', 'tenant 2 cannot comment on tenant 1’s task'],
            ["INSERT INTO comments (tenant_id, task_id, body) VALUES (1, 999, 'Ghost')", 'fail', 'a task that does not exist is rejected'],
            ["INSERT INTO comments (tenant_id, task_id) VALUES (3, 9)", 'fail', 'a comment without a body is rejected'],
          ] },
        hint: 'FOREIGN KEY (tenant_id, task_id) REFERENCES tasks (tenant_id, id), plus body TEXT NOT NULL. The parent columns must be listed in the same order.',
        answer: 'A two-column foreign key matches the **pair**. `(2, 3)` does not exist in `tasks` (task 3 is tenant 1’s), so the insert fails even though task 3 exists. Without the composite key you would need an application check “does this task belong to this tenant?” in every write path. In MySQL the parent needs an index on `(tenant_id, id)`; `UNIQUE (tenant_id, id)` provides it.',
        sol: { add: ['comments'], o: { note: { t: 'comments(tenant_id, task_id) → tasks(tenant_id, id): cross-tenant comments are impossible.' }, comments: { s: 'good' } }, f: [['comments', 'tasks', 'good', 'composite FK']], m: ['!4', '1', '2/8', 'keys'] } } },
    { ph: '2 · Isolation in the schema', n: 'Index order', h: 'Your turn: where does tenant_id go in an index?',
      p: ['Nearly every query now says `WHERE tenant_id = ? AND …`. The most common one lists a tenant’s open tasks sorted by due date: `WHERE tenant_id = ? AND status = ? ORDER BY due_date`.'],
      task: { k: 'mcq', q: 'Which index serves that query best on a table of millions of rows?',
        opts: ['`(tenant_id, status, due_date)`', '`(due_date, status, tenant_id)`', '`(status)`', 'Two separate indexes: one on `tenant_id`, one on `due_date`'],
        ans: 0, learn: L.idx,
        why: ['', 'The sort column leads, so the index cannot jump to one tenant; it would walk by date across every tenant.', '`status` has only a few distinct values, so it barely narrows the search and says nothing about tenants.', 'The optimizer normally uses one index per table here; it cannot combine two to also give the sort order.'],
        hint: 'Equality columns first, then the column you sort by (the leftmost-prefix rule).',
        answer: 'Put `tenant_id` **first** in almost every index on a tenant-owned table: it matches your queries, keeps one tenant’s rows physically close, and makes “forgot the tenant” queries visibly slow in review. The pattern is `(tenant_id, equality columns…, sort or range column)`. It also lets you add a per-tenant primary key later if you ever shard by tenant.',
        sol: { o: { note: { t: 'Index pattern: (tenant_id, equality…, sort column).' } } } } },

    // ───────────── 3 · Views
    { ph: '3 · Views', n: 'What a view is', tag: 'CONCEPT', h: 'A view is a saved SELECT you can query like a table',
      p: ['A **view** stores a query, not data. `CREATE VIEW v_acme_projects AS SELECT id, name, status, budget FROM projects WHERE tenant_id = 1;` creates a virtual table: each time you `SELECT` from it, the database runs the stored query. You decide **which columns** it exposes (hide `email`, hide `budget`) and **which rows** (only one tenant, only active users). That makes a view a neat place to write a rule **once**: “this is what the reporting tool may see”.', 'Design one view **per access pattern**, not one view per table: `v_user_directory` for the people-picker (names and roles, no email), `v_project_stats` for dashboards (counts and sums, no individual tasks), `v_acme_projects` for a tenant’s own export. In MySQL a view **cannot** contain a user variable (`@tenant`) or a parameter, so a “tenant view” is either generated per tenant, or filters through a function such as `WHERE tenant_id = current_tenant()` that reads the session’s tenant (code tab).'],
      code: [{ title: 'SQL · VIEWS PER ACCESS PATTERN', src: `-- columns: hide what the consumer does not need
CREATE VIEW v_user_directory AS
SELECT id, tenant_id, name, role FROM users WHERE active = 1;

-- rows: one tenant's slice (generated once per tenant, or filtered by a function)
CREATE VIEW v_acme_projects AS
SELECT id, name, status, budget FROM projects WHERE tenant_id = 1;` },
        { title: 'MYSQL 8 · TENANT FROM THE SESSION (NOT RUN HERE)', noviz: true, src: `-- views cannot read @variables, but they can call a stored function
DELIMITER $$
CREATE FUNCTION current_tenant() RETURNS INT
  NOT DETERMINISTIC READS SQL DATA
BEGIN
  RETURN @app_tenant_id;          -- NULL when unset: tenant_id = NULL matches nothing
END$$
DELIMITER ;

CREATE SQL SECURITY DEFINER VIEW v_my_tasks AS
SELECT id, project_id, title, status, due_date
FROM tasks WHERE tenant_id = current_tenant();

-- per request, from the verified login (never from the request body):
SET @app_tenant_id = 3;
SELECT * FROM v_my_tasks;` }],
      c: ['key', 'A view is a stored query: it narrows rows and columns, and gives each consumer exactly one door.'],
      learn: L.view,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'vdir', 'vproj', 'vstats', 'note'],
      f: [['vproj', 'projects', 'acc2', 'WHERE tenant_id = 1'], ['vdir', 'users', 'acc2', 'no email'], ['vstats', 'tasks', 'acc2', 'aggregates']],
      o: { note: { t: 'One view per access pattern: choose the columns and rows each consumer may see.' } }, m: ['!4', '1', '2/8', 'views'] },
    { ph: '3 · Views', n: 'A tenant view', h: 'Your turn: Acme’s project view',
      p: ['Acme’s customer-success manager wants a read-only export of Acme’s projects. Give them a view that contains **only tenant 1’s rows** and only the columns `id`, `name`, `status` and `budget`.'],
      task: { k: 'sql', q: 'Create the view `v_acme_projects` and then `SELECT * FROM v_acme_projects ORDER BY id`.',
        learn: L.view,
        hint: 'CREATE VIEW v_acme_projects AS SELECT id, name, status, budget FROM projects WHERE tenant_id = 1; then query it.',
        answer: 'The view returns Acme’s three projects (1, 2, 3) and nothing else; `tenant_id` is not even a column the consumer can see. Adding a **tenant filter inside the view** means the consumer cannot forget it. Notice what the view does **not** do: it is a stored query, so if the person has `SELECT` on `projects` itself they can simply skip the view (step 15).',
        sql: { starter: '-- create the view, then query it\nSELECT * FROM v_acme_projects ORDER BY id;', ordered: true,
          solution: `CREATE VIEW v_acme_projects AS SELECT id, name, status, budget FROM projects WHERE tenant_id = 1;
SELECT * FROM v_acme_projects ORDER BY id;` },
        sol: { o: { vproj: { s: 'good' }, note: { t: 'v_acme_projects exposes 3 rows and 4 columns, nothing else.' } } } } },
    { ph: '3 · Views', n: 'A directory view', h: 'Your turn: the people-picker without emails',
      p: ['The “assign to…” dropdown needs every **active** colleague’s `id`, `name` and `role`, but **never the email address** (it is personal data and a phishing target). The dropdown reads one tenant at a time, so the view keeps `tenant_id` to filter on.'],
      task: { k: 'sql', q: 'Create `v_user_directory` (`id`, `tenant_id`, `name`, `role`, active users only), then list tenant 3’s directory: `id`, `name`, `role`, ordered by `id`.',
        learn: L.view,
        hint: 'CREATE VIEW v_user_directory AS SELECT id, tenant_id, name, role FROM users WHERE active = 1; then SELECT id, name, role FROM v_user_directory WHERE tenant_id = 3 ORDER BY id.',
        answer: 'Cobalt Labs has four users but Fay (viewer) is inactive, so the directory shows **three**: Cy, Di and Eli. The view drops the `email` column entirely, so even a bug in the dropdown’s query cannot return it. This is **column-level least privilege** through a view: grant `SELECT` on the view, not on `users`.',
        sql: { starter: 'SELECT id, name, role FROM users WHERE tenant_id = 3 ORDER BY id;', ordered: true,
          solution: `CREATE VIEW v_user_directory AS SELECT id, tenant_id, name, role FROM users WHERE active = 1;
SELECT id, name, role FROM v_user_directory WHERE tenant_id = 3 ORDER BY id;` },
        sol: { o: { vdir: { s: 'good' }, note: { t: 'The directory view has no email column and no inactive users.' } }, m: ['!4', '2', '3/8', 'views'] } } },
    { ph: '3 · Views', n: 'WITH CHECK OPTION', tag: 'CONCEPT', h: 'Updatable views and WITH CHECK OPTION',
      p: ['A simple view (one table, no aggregates, no DISTINCT) is **updatable**: `INSERT`, `UPDATE` and `DELETE` through it change the base table. That raises a question. `v_acme_projects` filters `tenant_id = 1`, but the view does not even show `tenant_id`; what stops an insert through it from writing a row for another tenant, or an update that moves a row **out of** the view?', '`WITH CHECK OPTION` answers it: MySQL then **rejects any insert or update through the view that would produce a row the view itself could not show**. With `WITH LOCAL CHECK OPTION` only this view’s condition is tested; with `WITH CASCADED CHECK OPTION` (the default for `WITH CHECK OPTION`) the conditions of the views underneath are tested as well. SQLite views are read-only, so this course cannot run it, but the semantics are exactly what the code tab shows.'],
      code: { title: 'MYSQL 8 · WITH CHECK OPTION (NOT RUN HERE)', noviz: true, src: `CREATE VIEW v_tenant3_tasks AS
SELECT id, tenant_id, project_id, title, status
FROM tasks
WHERE tenant_id = 3
WITH CHECK OPTION;

INSERT INTO v_tenant3_tasks (tenant_id, project_id, title, status)
VALUES (3, 6, 'Calibrate reader', 'todo');     -- ok: the new row is visible in the view

INSERT INTO v_tenant3_tasks (tenant_id, project_id, title, status)
VALUES (1, 1, 'Slip one in', 'todo');          -- ERROR 1369: CHECK OPTION failed

UPDATE v_tenant3_tasks SET tenant_id = 1 WHERE id = 9;   -- ERROR 1369: would leave the view` },
      c: ['warn', 'Without WITH CHECK OPTION, an updatable view happily lets writes escape its own filter.'],
      learn: L.view,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'vdir', 'vproj', 'vstats', 'note'],
      f: [['app', 'vproj', 'good', 'reads + checked writes'], ['vproj', 'projects', 'acc2']],
      o: { note: { t: 'WITH CHECK OPTION: a write through the view must produce a row the view can show.' } } },
    { ph: '3 · Views', n: 'A stats view', h: 'Your turn: a dashboard view with counts',
      p: ['The dashboard shows, for every project, how many tasks are **still open** (`todo` or `doing`), including projects with none open. It needs to expose **no individual task titles**, only counts.'],
      task: { k: 'sql', q: 'Create `v_project_stats` with `tenant_id`, `project_id`, `name`, `open_tasks`, one row per project (even with 0 open tasks), then show tenant 3’s: `project_id`, `name`, `open_tasks`, ordered by `project_id`.',
        learn: [['f', 'views'], ['f', 'outer-joins'], ['f', 'group-by-having']],
        hint: 'LEFT JOIN tasks (with the open-status condition in ON, plus matching tenant) and COUNT(t.id), GROUP BY the project columns.',
        answer: 'Cobalt’s three projects show **3, 3 and 2** open tasks. The `LEFT JOIN` keeps projects that have none, and putting the status condition in the `ON` clause (not in `WHERE`) keeps them too: a `WHERE` on the right table would turn the outer join back into an inner one. Joining on `tenant_id` as well as `project_id` mirrors the composite key and cannot mix tenants.',
        sql: { starter: 'SELECT id, name FROM projects WHERE tenant_id = 3 ORDER BY id;', ordered: true,
          solution: `CREATE VIEW v_project_stats AS
SELECT p.tenant_id, p.id AS project_id, p.name, COUNT(t.id) AS open_tasks
FROM projects p
LEFT JOIN tasks t ON t.tenant_id = p.tenant_id AND t.project_id = p.id AND t.status IN ('todo', 'doing')
GROUP BY p.tenant_id, p.id, p.name;
SELECT project_id, name, open_tasks FROM v_project_stats WHERE tenant_id = 3 ORDER BY project_id;` },
        sol: { o: { vstats: { s: 'good' }, note: { t: 'v_project_stats shows counts per project: no task titles leave the database.' } }, m: ['!4', '2', '4/8', 'views'] } } },
    { ph: '3 · Views', n: 'Views are not security', h: 'Your turn: what views cannot do',
      p: ['A teammate says: “We created views for everything, so we are secure now.” You are asked to review that claim.'],
      task: { k: 'multi', q: 'Which statements about views are TRUE? (select all that apply)',
        opts: ['A view only restricts access if users have **no direct privileges** on the base tables (grant `SELECT` on the view only)', 'A view stops SQL injection in the application', '`WITH CHECK OPTION` stops an insert through the view from writing a row the view could not show', 'A view with a bug in its `WHERE` (for example `OR 1=1`) leaks exactly like the query it replaced', 'A view encrypts the columns it hides', 'A view that selects `FROM tasks` is automatically limited to the current tenant'],
        ans: [0, 2, 3], learn: L.viewsec,
        hint: 'Ask of each option: what would an attacker who can run arbitrary SQL, or a user with grants on the base tables, still be able to do?',
        answer: 'Views **narrow what a grant exposes**; they do not replace grants. (0) Access control comes from privileges: if someone can `SELECT` from `tasks`, the view is irrelevant to them. (2) `WITH CHECK OPTION` covers writes. (3) A view is just a stored query, so a wrong condition is a wrong condition. A view does **not** stop injection (an injected query can name any table the account may read), does **not** encrypt anything (hidden columns are simply not exposed), and does **not** add a tenant filter on its own. Treat views as one layer, next to privileges (step 31) and parameters (step 41).',
        sol: { o: { note: { t: 'Views narrow a grant; privileges and parameters still do the securing.' } }, m: ['!4', '2', '4/8', 'views'] } } },

    // ───────────── 4 · Procedures
    { ph: '4 · Stored procedures', n: 'Procedures and functions', tag: 'CONCEPT', h: 'Put the rules next to the data',
      p: ['A **stored procedure** is a named block of SQL stored in the database and run with `CALL complete_task(1, 3)`. A **stored function** is similar but returns a value and can be used inside a query (`SELECT current_tenant()`). Both can have parameters (`IN`, `OUT`, `INOUT`), variables, `IF`/`CASE`, loops, cursors and error handling (`SIGNAL`, `DECLARE … HANDLER`).', 'For Tasklane the value is **security and consistency**: the application account can be allowed to run `complete_task` **without** being allowed to run a bare `UPDATE tasks`, and the procedure bakes in `AND tenant_id = p_tenant`, so the write can never touch another tenant. The cost: logic lives in two places, procedures are harder to version, test and debug than application code, and SQLite has no equivalent. Many teams keep **most** logic in the application and use procedures for a few sensitive writes.', 'Typing a body with `;` inside it confuses the `mysql` client, which would end the statement at the first `;`. So scripts change the terminator with **`DELIMITER $$`**, define the routine ending with `END$$`, then restore it with `DELIMITER ;`. `DELIMITER` is a client command, not SQL, so drivers do not use it.'],
      code: [{ title: 'MYSQL 8 · PROCEDURE (NOT RUN HERE)', noviz: true, src: `DELIMITER $$
CREATE PROCEDURE complete_task(IN p_tenant INT, IN p_task INT)
SQL SECURITY DEFINER
BEGIN
  UPDATE tasks
     SET status = 'done'
   WHERE id = p_task AND tenant_id = p_tenant;      -- the tenant guard is part of the write

  IF ROW_COUNT() = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'task not found for this tenant';
  END IF;
END$$
DELIMITER ;

CALL complete_task(1, 3);     -- ok
CALL complete_task(2, 3);     -- ERROR 1644: task 3 is not tenant 2's` },
        { title: 'PYTHON · CALL IT', noviz: true, src: `# mysql-connector-python: the account only needs EXECUTE, not UPDATE on tasks
cur = conn.cursor()
cur.callproc("complete_task", (tenant_id, task_id))   # tenant_id comes from the verified token
conn.commit()` }],
      c: ['key', 'A procedure can carry the tenant guard inside the write, and the account can hold EXECUTE without UPDATE.'],
      learn: L.proc,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'proc', 'note'],
      f: [['app', 'proc', 'good', 'CALL complete_task'], ['proc', 'tasks', 'acc2', 'guarded UPDATE']],
      o: { note: { t: 'The application calls procedures; the procedure enforces tenant_id on every write.' } }, m: ['!4', '2', '4/8', 'procedures'] },
    { ph: '4 · Stored procedures', n: 'Define it', h: 'Your turn: put the statements in order',
      p: ['You are writing the deployment script that creates `complete_task` and tries it. The `mysql` client must understand where the routine body ends.'],
      task: { k: 'order', q: 'Put the script in the order that works.',
        items: ['DELIMITER $$', 'CREATE PROCEDURE complete_task(IN p_tenant INT, IN p_task INT) BEGIN … END$$', 'DELIMITER ;', 'CALL complete_task(1, 3);'],
        learn: L.proc,
        hint: 'Change the terminator first, define the routine ending with the new terminator, then restore the terminator before normal statements.',
        answer: '**`DELIMITER $$` → `CREATE PROCEDURE … END$$` → `DELIMITER ;` → `CALL …;`.** Without the first line the client stops at the first `;` inside the body and sends half a procedure. Without the third, every later statement would need to end with `$$`. Remember `DELIMITER` is understood by the `mysql` shell and tools such as MySQL Workbench; a driver sends the `CREATE PROCEDURE` text on its own, with no `DELIMITER`.',
        sol: { o: { proc: { s: 'good' } } } } },
    { ph: '4 · Stored procedures', n: 'A guarded write', h: 'Your turn: the procedure’s body',
      p: ['Tenant 1 (Acme) wants to close tasks **3 and 5** in one request, but task 5 belongs to Birch Bakery (tenant 2): a client could send any id. Write the statement the procedure would run with the tenant guard, then show both tasks.'],
      task: { k: 'sql', q: 'As tenant 1, set `status = \'done\'` for tasks 3 and 5 **only where they belong to tenant 1**, then `SELECT id, status FROM tasks WHERE id IN (3, 5) ORDER BY id`.',
        learn: L.upd,
        hint: 'UPDATE tasks SET status = ‘done’ WHERE id IN (3, 5) AND tenant_id = 1; then the SELECT.',
        answer: 'Task 3 becomes `done`; task 5 stays `todo`: **the update matched one row, not two**. A real procedure would check `ROW_COUNT()` and raise an error (as in the code tab) so the caller learns that something was refused. The guard is `tenant_id = 1` in the **write’s WHERE clause**, taken from the logged-in tenant, never from the request. Forgetting it is the write-side twin of the read bug in step 4.',
        sql: { starter: "SELECT id, status FROM tasks WHERE id IN (3, 5) ORDER BY id;", ordered: true,
          solution: `UPDATE tasks SET status = 'done' WHERE id IN (3, 5) AND tenant_id = 1;
SELECT id, status FROM tasks WHERE id IN (3, 5) ORDER BY id;` },
        sol: { o: { tasks: { s: 'good' }, note: { t: 'Only the tenant’s own task changed; the foreign id matched zero rows.' } }, m: ['!4', '3', '5/8', 'procedures'] } } },
    { ph: '4 · Stored procedures', n: 'DEFINER or INVOKER', h: 'Your turn: whose privileges run the routine?',
      p: ['`report_ro` has `EXECUTE` on `complete_task` and **no** privilege on `tasks`. The procedure was created by `migrator` with the default **`SQL SECURITY DEFINER`**.'],
      task: { k: 'mcq', q: 'What happens when `report_ro` runs `CALL complete_task(1, 3)`?',
        opts: ['It works: the procedure runs with the **definer’s** privileges (`migrator`), so the update is allowed', 'It fails: `report_ro` also needs `UPDATE` on `tasks`', 'It works, but only if `report_ro` is also in the `app_rw` role', 'It is silently ignored'],
        ans: 0, learn: L.viewsec,
        why: ['', 'That is what **SQL SECURITY INVOKER** does: privileges are checked against the caller. Here the routine is DEFINER.', 'Roles play no part: with DEFINER the check uses the definer’s account, with INVOKER the caller’s.', 'MySQL either runs the update or returns an error; it does not ignore a call.'],
        hint: 'Which account’s privileges does DEFINER mean?',
        answer: '`SQL SECURITY DEFINER` runs with the privileges of the account that **defined** the routine: that lets you expose a narrow, safe operation without granting the table-level privilege. `INVOKER` runs with the **caller’s** privileges. The danger is symmetrical: a DEFINER routine owned by a powerful account and written carelessly (for example one that builds SQL from a parameter) is an escalation path, so define routines from a **limited** account, validate every parameter, and grant `EXECUTE` sparingly. Views have the same two modes.',
        sol: { o: { note: { t: 'DEFINER = the owner’s rights, INVOKER = the caller’s. Own routines with a least-privileged account.' } } } } },

    // ───────────── 5 · Triggers and the audit log
    { ph: '5 · Triggers & audit', n: 'Triggers', tag: 'CONCEPT', h: 'Code that runs when a row changes',
      p: ['A **trigger** is a routine the database runs **automatically** `BEFORE` or `AFTER` an `INSERT`, `UPDATE` or `DELETE` on a table, once **for each row** (`FOR EACH ROW`). Inside it, `NEW.col` is the row being written and `OLD.col` the row before the change. A trigger cannot be skipped by a forgetful developer, an import script or an admin at a terminal, which is exactly what an **audit trail** needs.', 'Tasklane’s `audit_log` has `tenant_id`, `entity`, `entity_id`, `action`, `detail` and a `logged_at` timestamp. A trigger on `tasks` writes one row for each insert, update and delete. A body that is **one statement** needs no `BEGIN … END`; longer bodies do (and need `DELIMITER`). Know the limits: in MySQL a trigger **cannot** return a result set, **cannot** start or end a transaction, and **does not** fire for `TRUNCATE`, for cascaded foreign-key actions, or when the table is dropped. Triggers also hide work: a slow trigger slows **every** write.'],
      code: { title: 'SQL · AFTER INSERT TRIGGER', src: `CREATE TRIGGER trg_tasks_ai
AFTER INSERT ON tasks
FOR EACH ROW
INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail)
VALUES (NEW.tenant_id, 'task', NEW.id, 'insert', NEW.title);` },
      c: ['key', 'Triggers record changes no matter who made them: the application, a script or a person at a terminal.'],
      learn: L.trg,
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'audit', 'trig', 'note'],
      f: [['app', 'tasks', 'dim', 'writes'], ['tasks', 'trig', 'acc2', 'AFTER row change'], ['trig', 'audit', 'good', 'INSERT audit row']],
      o: { note: { t: 'Every INSERT, UPDATE and DELETE on tasks leaves a row in audit_log.' } }, m: ['!4', '3', '5/8', 'triggers'] },
    { ph: '5 · Triggers & audit', n: 'Log inserts', h: 'Your turn: an AFTER INSERT trigger',
      p: ['Create a trigger on `tasks` that writes `tenant_id`, entity `\'task\'`, the new id, action `\'insert\'` and the task title as `detail`. Then the starter inserts a task for Cobalt Labs and reads the newest audit row.'],
      task: { k: 'sql', q: 'Write `trg_tasks_ai` (AFTER INSERT on `tasks`) so that the final `SELECT` shows the audit row of the new task.',
        learn: L.trg,
        hint: 'CREATE TRIGGER … AFTER INSERT ON tasks FOR EACH ROW INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail) VALUES (NEW.tenant_id, ‘task’, NEW.id, ‘insert’, NEW.title); put it before the test INSERT.',
        answer: 'The new task gets id **25**, so the newest audit row is `(3, task, 25, insert, Calibrate reader)`. Single-statement triggers run as written on the engine here; the course’s translator adds the `BEGIN … END` that SQLite wants, while MySQL accepts the statement as is. Notice that `NEW.id` is already known in an `AFTER INSERT` trigger (in `BEFORE INSERT` an auto-increment value is still 0).',
        sql: { starter: "-- 1) your trigger here\n\n-- 2) the test\nINSERT INTO tasks (tenant_id, project_id, title, status, assignee_id, priority, due_date) VALUES (3, 6, 'Calibrate reader', 'todo', 7, 2, '2026-02-02');\nSELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;", ordered: true,
          solution: `CREATE TRIGGER trg_tasks_ai AFTER INSERT ON tasks FOR EACH ROW
INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail) VALUES (NEW.tenant_id, 'task', NEW.id, 'insert', NEW.title);
INSERT INTO tasks (tenant_id, project_id, title, status, assignee_id, priority, due_date) VALUES (3, 6, 'Calibrate reader', 'todo', 7, 2, '2026-02-02');
SELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;` },
        sol: { o: { trig: { s: 'good' }, audit: { s: 'good' }, note: { t: 'The insert trigger wrote (3, task, 25, insert, Calibrate reader).' } } } } },
    { ph: '5 · Triggers & audit', n: 'Log updates', h: 'Your turn: record old → new on UPDATE',
      p: ['An audit entry for an update is only useful if it says **what changed**. Use `OLD.status` and `NEW.status`: `CONCAT(OLD.status, \' -> \', NEW.status)`.'],
      task: { k: 'sql', q: 'Write `trg_tasks_au` (AFTER UPDATE on `tasks`) that stores `detail = CONCAT(OLD.status, \' -> \', NEW.status)` with action `\'update\'`, then run the test and show the newest audit row.',
        learn: L.trg,
        hint: 'AFTER UPDATE ON tasks FOR EACH ROW INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail) VALUES (NEW.tenant_id, ‘task’, NEW.id, ‘update’, CONCAT(OLD.status, ‘ -> ’, NEW.status)).',
        answer: 'Moving task 3 from `todo` to `doing` writes `(1, task, 3, update, todo -> doing)`. The trigger fires for **every** `UPDATE` of any column, including ones that changed nothing; a stricter version would compare old and new first (an `IF OLD.status <> NEW.status THEN …` needs a `BEGIN … END` body and `DELIMITER` in MySQL). Triggers see the real row values, so the log cannot disagree with the data.',
        sql: { starter: "-- 1) your trigger here\n\n-- 2) the test\nUPDATE tasks SET status = 'doing' WHERE id = 3;\nSELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;", ordered: true,
          solution: `CREATE TRIGGER trg_tasks_au AFTER UPDATE ON tasks FOR EACH ROW
INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail) VALUES (NEW.tenant_id, 'task', NEW.id, 'update', CONCAT(OLD.status, ' -> ', NEW.status));
UPDATE tasks SET status = 'doing' WHERE id = 3;
SELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;` },
        sol: { o: { audit: { s: 'good' }, note: { t: 'Updates log the old and the new value: todo -> doing.' } }, m: ['!4', '3', '5/8', 'triggers'] } } },
    { ph: '5 · Triggers & audit', n: 'Log deletes', h: 'Your turn: remember what was deleted',
      p: ['After a delete the row is gone, so the **audit log is the only memory** of it. In a `DELETE` trigger only `OLD` exists.'],
      task: { k: 'sql', q: 'Write `trg_tasks_ad` (AFTER DELETE on `tasks`) that logs action `\'delete\'` with `OLD.title` as the detail, delete task 24, and show the newest audit row.',
        learn: L.trg,
        hint: 'AFTER DELETE ON tasks FOR EACH ROW INSERT … VALUES (OLD.tenant_id, ‘task’, OLD.id, ‘delete’, OLD.title).',
        answer: 'The log keeps `(3, task, 24, delete, Collect receipts)`. In an `AFTER DELETE` trigger **`NEW` does not exist**, and in `AFTER INSERT` `OLD` does not: using the wrong one is a definition-time error in MySQL. Remember the blind spots from step 20: `TRUNCATE`, cascaded deletes and `DROP TABLE` do **not** fire row triggers, so a destructive script can bypass the log; the answer is privileges (step 31), not another trigger.',
        sql: { starter: "-- 1) your trigger here\n\n-- 2) the test\nDELETE FROM tasks WHERE id = 24;\nSELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;", ordered: true,
          solution: `CREATE TRIGGER trg_tasks_ad AFTER DELETE ON tasks FOR EACH ROW
INSERT INTO audit_log (tenant_id, entity, entity_id, action, detail) VALUES (OLD.tenant_id, 'task', OLD.id, 'delete', OLD.title);
DELETE FROM tasks WHERE id = 24;
SELECT tenant_id, entity, entity_id, action, detail FROM audit_log ORDER BY id DESC LIMIT 1;` },
        sol: { o: { audit: { s: 'good' }, note: { t: 'The delete trigger keeps the title of the row that no longer exists.' } }, m: ['!4', '4', '6/8', 'triggers'] } } },
    { ph: '5 · Triggers & audit', n: 'Which statements fire?', h: 'Your turn: what really fires a delete trigger?',
      p: ['`tasks` has an `AFTER DELETE` trigger that writes to `audit_log`. A cleanup script is about to run. Which of the following will **write an audit row** in MySQL 8 / InnoDB?'],
      task: { k: 'multi', q: 'Which statements fire the `AFTER DELETE` trigger on `tasks`? (select all that apply)',
        opts: ['`DELETE FROM tasks WHERE id = 24;`', '`TRUNCATE TABLE tasks;`', 'A `DELETE FROM projects` that removes tasks through `ON DELETE CASCADE`', 'The same `DELETE` typed by an admin in the `mysql` shell', '`DROP TABLE tasks;`', '`REPLACE INTO tasks …` that overwrites an existing row (it deletes the old row first)'],
        ans: [0, 3, 5], learn: L.trg,
        hint: 'Triggers fire for row-by-row `DELETE` statements run by the server, whoever issues them. Which statements bypass that path?',
        answer: 'Row triggers fire for normal `DELETE` (whoever types it) and for the delete half of `REPLACE`. They do **not** fire for `TRUNCATE` (which recreates the table), `DROP TABLE`, or **foreign-key cascades in InnoDB**, which are executed inside the storage engine. If you need a complete trail, also withhold `TRUNCATE`/`DROP` privileges from the application account, avoid relying on cascades for audited data, and ship the **binary log** to storage the application cannot reach (step 46).',
        sol: { o: { note: { t: 'Triggers miss TRUNCATE, DROP and FK cascades: close those doors with privileges.' } } } } },
    { ph: '5 · Triggers & audit', n: 'Audit design', tag: 'CONCEPT', h: 'An audit log you can trust',
      p: ['A trigger knows **what** changed, but the application’s database user is shared by everyone, so by default it cannot say **who**. Common fix: the API sets a session variable per request (`SET @actor_id = 42;`) and the trigger copies `@actor_id` into an `actor` column. Add `request_id` too, so a row ties back to one HTTP call in the application log.', 'The log is only evidence if **nobody can rewrite it**. Give the application account `INSERT` on `audit_log` but **not** `UPDATE` or `DELETE`; keep it in the same transaction as the change (a trigger does this automatically), partition it by month so old rows can be archived, and export it to storage outside the database. Include `tenant_id` so each customer can be shown their own trail and a leak is easy to scope. Never put secrets, tokens or full personal data in `detail`.'],
      table: [['Column', 'Why'], ['tenant_id', 'show a customer their own history; scope an incident'], ['actor_id', 'who (copied from a session variable the API sets)'], ['entity, entity_id, action', 'what happened to which row'], ['old / new value', 'what changed (JSON works well here)'], ['request_id', 'ties the row to one request in the app log'], ['logged_at', 'when (UTC)']],
      c: ['tip', 'The application account should be able to INSERT into the audit log but never UPDATE or DELETE it.'],
      learn: [['f', 'triggers'], ['f', 'users-privileges'], ['h', 'rest', 'logging-tracing']],
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'audit', 'trig', 'note'],
      f: [['trig', 'audit', 'good', 'actor + tenant + old/new']],
      o: { note: { t: 'Audit: who, what, when; append-only for the application account.' } }, m: ['!4', '4', '6/8', 'audit'] },

    // ───────────── 6 · JSON settings
    { ph: '6 · JSON settings', n: 'JSON columns', tag: 'CONCEPT', h: 'Per-tenant settings in one JSON column',
      p: ['Every tenant has **different** settings: a theme, plan limits, a list of enabled features, SSO on or off. Adding a column for each flag means a migration every time product invents one. MySQL’s **`JSON`** type stores a validated JSON document in one column (`tenant_settings.settings`), so each tenant can carry the keys it needs. MySQL checks the JSON is well formed on every write and stores it in a binary form that reads one key without parsing the whole text.', 'Read a value with a **path**: `JSON_EXTRACT(settings, \'$.limits.seats\')` returns it (strings keep their quotes); `settings->\'$.theme\'` is shorthand for that; `settings->>\'$.theme\'` is shorthand for `JSON_UNQUOTE(JSON_EXTRACT(…))`, the plain text you normally want. Change a value with `JSON_SET`, `JSON_INSERT`, `JSON_REPLACE` or `JSON_REMOVE`; test membership with `JSON_CONTAINS`. In MySQL `->` and `->>` work **only on columns** (not on literals or expressions); on literals use the functions.'],
      code: [{ title: 'SQL · READ AND CHANGE (RUNS HERE)', src: `SELECT tenant_id,
       settings->>'$.theme'                       AS theme,
       JSON_EXTRACT(settings, '$.limits.seats')   AS seats
FROM tenant_settings
ORDER BY tenant_id;

UPDATE tenant_settings
SET settings = JSON_SET(settings, '$.theme', 'light')
WHERE tenant_id = 3;` },
        { title: 'MYSQL 8 · MEMBERSHIP (NOT RUN HERE)', noviz: true, src: `-- does tenant 3 have the audit feature?
SELECT tenant_id
FROM tenant_settings
WHERE JSON_CONTAINS(settings, '"audit"', '$.features');   -- 1 when the array contains "audit"` }],
      c: ['key', 'A JSON column holds the settings that differ per tenant; read with a path, write with JSON_SET.'],
      learn: L.json,
      show: ['app', 'tenants', 'settings', 'json', 'note'],
      f: [['json', 'settings', 'acc2', '$.theme · $.limits.seats'], ['settings', 'tenants', 'dim', 'tenant_id']],
      o: { note: { t: 'One JSON document per tenant: theme, limits, features, SSO.' } }, m: ['!4', '4', '6/8', 'JSON'] },
    { ph: '6 · JSON settings', n: 'Read a setting', h: 'Your turn: every tenant’s theme',
      p: ['The front end needs the theme of every tenant to render emails in the right colours. Join `tenants` to `tenant_settings` and pull the theme out of the JSON.'],
      task: { k: 'sql', q: 'Return each tenant’s `name` and its `theme` (as plain text, no quotes), ordered by tenant `id`.',
        learn: L.jsonfn,
        hint: 'JOIN tenant_settings s ON s.tenant_id = t.id and select s.settings->>‘$.theme’ AS theme (or JSON_UNQUOTE(JSON_EXTRACT(s.settings, ‘$.theme’))).',
        answer: 'Acme and Cobalt use `dark`, Birch and Delta `light`. `->>` is the unquoted form; with `->` or a bare `JSON_EXTRACT` the string would come back as `"dark"` with the quotes. For a **missing** key the result is `NULL`, never an error, which is convenient for defaults: `COALESCE(settings->>\'$.theme\', \'light\')`.',
        sql: { starter: 'SELECT name FROM tenants ORDER BY id;', ordered: true,
          solution: `SELECT t.name, s.settings->>'$.theme' AS theme FROM tenants t JOIN tenant_settings s ON s.tenant_id = t.id ORDER BY t.id;` },
        sol: { o: { json: { s: 'good' }, note: { t: 'Acme dark · Birch light · Cobalt dark · Delta light.' } } } } },
    { ph: '6 · JSON settings', n: 'Filter on JSON', h: 'Your turn: tenants with a big seat limit',
      p: ['Sales wants tenants whose plan allows **more than 20 seats** (`limits.seats` inside the JSON) for an upsell campaign.'],
      task: { k: 'sql', q: 'List the `name` of every tenant whose `$.limits.seats` is greater than 20, ordered by name.',
        learn: L.jsonfn,
        hint: 'JSON_EXTRACT(s.settings, ‘$.limits.seats’) > 20 keeps the value a number. (A text value compared with a number can misbehave on other engines.)',
        answer: 'Acme (25), Cobalt (200) and Delta (25) qualify; Birch (5) does not. `JSON_EXTRACT` returns the JSON **number**, so the comparison is numeric. If you compare the **unquoted text** from `->>` with a number, MySQL converts it for you, but many other engines (SQLite included) would compare text with number by type rank and give a wrong answer, so cast (`CAST(… AS UNSIGNED)`) or keep the JSON number. A filter like this scans every row unless you index the path (next step).',
        sql: { starter: 'SELECT name FROM tenants ORDER BY name;', ordered: true,
          solution: `SELECT t.name FROM tenants t JOIN tenant_settings s ON s.tenant_id = t.id WHERE JSON_EXTRACT(s.settings, '$.limits.seats') > 20 ORDER BY t.name;` },
        sol: { o: { note: { t: 'Seat limits above 20: Acme, Cobalt, Delta.' } }, m: ['!4', '4', '6/8', 'JSON'] } } },
    { ph: '6 · JSON settings', n: 'JSON_TABLE and indexes', tag: 'CONCEPT', h: 'Turning JSON back into rows, and indexing it',
      p: ['JSON is awkward for **querying many documents**. Two MySQL 8 tools fix most of it. **`JSON_TABLE`** converts a JSON array into relational rows inside a query (“one row per enabled feature, joinable and groupable like any table”). And an index on a JSON path needs a **generated column**: define `seat_limit INT GENERATED ALWAYS AS (JSON_EXTRACT(settings, \'$.limits.seats\')) STORED` (or `VIRTUAL`), then `CREATE INDEX` on it. The optimizer also uses that index when a query repeats the **same expression**. A **multi-valued index** over an array (`CAST(settings->\'$.features\' AS CHAR(20) ARRAY)`) serves `MEMBER OF` / `JSON_CONTAINS`.', 'Both are MySQL features SQLite does not have, so they are shown, not run. The rule of thumb: **JSON for optional, tenant-specific, rarely filtered attributes; real columns for anything you join, filter, sort, constrain or report on often.** A value that is on every row with a fixed type (a seat limit that billing uses!) belongs in a column with a `CHECK` constraint; the JSON column cannot enforce types or foreign keys.'],
      code: { title: 'MYSQL 8 · JSON_TABLE AND A GENERATED-COLUMN INDEX (NOT RUN HERE)', noviz: true, src: `-- one row per enabled feature
SELECT t.name, f.feature
FROM tenants t
JOIN tenant_settings s ON s.tenant_id = t.id
JOIN JSON_TABLE(s.settings, '$.features[*]'
       COLUMNS (feature VARCHAR(30) PATH '$')) AS f
ORDER BY t.name, f.feature;

-- index a path: generated column + index
ALTER TABLE tenant_settings
  ADD COLUMN seat_limit INT
      GENERATED ALWAYS AS (JSON_EXTRACT(settings, '$.limits.seats')) STORED,
  ADD INDEX ix_seat_limit (seat_limit);

EXPLAIN SELECT tenant_id FROM tenant_settings WHERE seat_limit > 20;   -- type: range, key: ix_seat_limit` },
      c: ['warn', 'JSON cannot enforce types or foreign keys. If billing depends on a value, make it a column.'],
      learn: L.json,
      show: ['app', 'tenants', 'settings', 'json', 'note'],
      f: [['json', 'settings', 'acc2', 'generated column + index']],
      o: { note: { t: 'JSON_TABLE turns arrays into rows; a generated column makes a path indexable.' } } },
    { ph: '6 · JSON settings', n: 'JSON or columns?', h: 'Your turn: which data belongs in JSON?',
      p: ['Product asks for three new tenant attributes. Decide for each whether it belongs in the JSON `settings` document or in a real column.'],
      task: { k: 'mcq', q: 'Which choice is the best fit?',
        opts: ['`billing_email` (every tenant has one, invoices join on it, must be unique) → a column; `ui.sidebar_collapsed` and a list of beta flags → JSON', 'Everything in JSON, since adding columns needs migrations', 'Everything in columns, including per-tenant beta flags, even if each tenant has different ones', 'Store the settings as a comma-separated string in a `VARCHAR`'],
        ans: 0, learn: L.json,
        why: ['', 'Keys that are optional and tenant-specific are cheap in JSON, but you give up the column’s type, `NOT NULL`, `UNIQUE`, foreign keys and simple indexes.', 'Possible, but a column per beta flag means a migration and a mostly-NULL table for each experiment.', 'A string cannot be validated, queried by key or updated in place: that is what the JSON type exists to replace.'],
        hint: 'Which attributes do you need to constrain, join or index?',
        answer: 'Use columns for **core, uniform, constrained** data (a billing e-mail that must be unique); use JSON for **sparse, tenant-specific, schema-less** data (UI preferences, beta flags). The common failure is the reverse: a growing JSON blob that is queried like a table, with no constraints and one index per path. Revisit the split when a JSON key starts appearing in `WHERE`, `JOIN` or reports.',
        sol: { o: { note: { t: 'Column for what you join and constrain; JSON for sparse per-tenant options.' } }, m: ['!4', '4', '7/8', 'JSON'] } } },

    // ───────────── 7 · Users, roles and least privilege
    { ph: '7 · Accounts & privileges', n: 'Users, roles, grants', tag: 'CONCEPT', h: 'Who may do what: least privilege',
      p: ['Today the API connects as a database account that can do **everything** (it was created `GRANT ALL ON *.*` “to make deployments work”). If that password leaks, or the API has an injection bug, the attacker owns **every tenant, the schema and the server**. **Least privilege** means each account gets only what its job needs: the API reads views and calls procedures, the BI tool reads a statistics view, deployments use a separate account that runs migrations and is **not** used at runtime.', 'MySQL accounts are `\'name\'@\'host\'` pairs (host `\'10.0.%\'` means “only from the application subnet”). A **privilege** (`SELECT`, `INSERT`, `EXECUTE`, `DROP`, …) can be granted **globally** (`*.*`), per **database** (`tasklane.*`), per **object** (`tasklane.v_user_directory`) and, for tables, even per **column**. A **role** (MySQL 8) is a named bundle of privileges you grant to accounts, so “what may the app do” lives in one place. `SHOW GRANTS FOR user` lists them; `REVOKE` removes them. SQLite has none of this, so it is shown in code and checked with questions.'],
      code: { title: 'MYSQL 8 · LEAST-PRIVILEGE SETUP (NOT RUN HERE)', noviz: true, src: `-- the application: reads views, calls procedures, nothing else
CREATE ROLE 'app_rw';
GRANT SELECT  ON tasklane.v_user_directory TO 'app_rw';
GRANT SELECT  ON tasklane.v_project_stats  TO 'app_rw';
GRANT EXECUTE ON PROCEDURE tasklane.complete_task TO 'app_rw';

CREATE USER 'tasklane_app'@'10.0.%' IDENTIFIED BY '<from the secrets manager>'
  REQUIRE SSL WITH MAX_USER_CONNECTIONS 100;
GRANT 'app_rw' TO 'tasklane_app'@'10.0.%';
SET DEFAULT ROLE 'app_rw' TO 'tasklane_app'@'10.0.%';

-- the BI tool: one statistics view, read only
CREATE USER 'report_ro'@'10.0.5.%' IDENTIFIED BY '<secret>' REQUIRE SSL;
GRANT SELECT ON tasklane.v_project_stats TO 'report_ro'@'10.0.5.%';

-- fix yesterday's mistake, then verify
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'old_app'@'%';
SHOW GRANTS FOR 'tasklane_app'@'10.0.%' USING 'app_rw';` },
      c: ['key', 'Each account gets the smallest set of privileges its job needs, bundled in roles and granted on views and procedures.'],
      learn: L.priv,
      show: ['app', 'tasks', 'vdir', 'vstats', 'proc', 'audit', 'roleapp', 'acctapp', 'acctrep', 'acctdba', 'note'],
      f: [['acctapp', 'roleapp', 'good', 'GRANT app_rw'], ['roleapp', 'vdir', 'acc2', 'SELECT'], ['roleapp', 'proc', 'acc2', 'EXECUTE'], ['acctrep', 'vstats', 'good', 'SELECT only']],
      o: { note: { t: 'App: views + EXECUTE. Reports: one view. Deploys: a separate migrator account.' } }, m: ['!4', '4', '7/8', 'privileges'] },
    { ph: '7 · Accounts & privileges', n: 'Role set-up order', h: 'Your turn: build the role in order',
      p: ['The account `tasklane_app`@`10.0.%` already exists. You want it to get its permissions through a role, and check the result.'],
      task: { k: 'order', q: 'Put these statements in a working order.',
        items: ['CREATE ROLE \'app_rw\';', 'GRANT SELECT ON tasklane.v_user_directory TO \'app_rw\';', 'GRANT \'app_rw\' TO \'tasklane_app\'@\'10.0.%\';', 'SET DEFAULT ROLE \'app_rw\' TO \'tasklane_app\'@\'10.0.%\';', 'SHOW GRANTS FOR \'tasklane_app\'@\'10.0.%\' USING \'app_rw\';'],
        learn: L.role,
        hint: 'A role must exist before it can receive privileges; it must have privileges before it matters; the user gets the role; the role must be active by default; then verify.',
        answer: '**CREATE ROLE → GRANT privileges TO the role → GRANT the role TO the user → SET DEFAULT ROLE → SHOW GRANTS.** A role granted to a user is **not active** at login unless it is a default role (or the session runs `SET ROLE`), which is the classic “I granted it but it still says access denied” surprise. `SHOW GRANTS … USING role` expands the role so you can read the effective privileges.',
        sol: { o: { roleapp: { s: 'good' } } } } },
    { ph: '7 · Accounts & privileges', n: 'The reporting grant', h: 'Your turn: grant the BI tool its access',
      p: ['The BI tool (`report_ro`) must show **projects and their open-task counts** for charts. It must not read task titles, user emails or settings.'],
      task: { k: 'mcq', q: 'Which grant is the least privilege that does the job?',
        opts: ['`GRANT SELECT ON tasklane.v_project_stats TO \'report_ro\'@\'10.0.5.%\';`', '`GRANT SELECT ON tasklane.* TO \'report_ro\'@\'10.0.5.%\';`', '`GRANT ALL PRIVILEGES ON tasklane.* TO \'report_ro\'@\'10.0.5.%\';`', '`GRANT SELECT ON *.* TO \'report_ro\'@\'%\' WITH GRANT OPTION;`'],
        ans: 0, learn: L.grant,
        why: ['', '`tasklane.*` includes every table: tasks, users (with emails), settings. The BI tool does not need them and a leaked password would expose them.', '`ALL PRIVILEGES` includes `DROP`, `DELETE` and more: far beyond reading.', 'Global scope, any host and `WITH GRANT OPTION` (the account can hand out its rights): the opposite of least privilege.'],
        hint: 'Name the exact object the tool needs, and only the privilege it needs.',
        answer: 'Grant `SELECT` on the **one view**, from the **BI host range** only. Because the view is created with `SQL SECURITY DEFINER` by an account that can read the base tables, `report_ro` needs no privilege on `projects` or `tasks`. If the BI team later asks for more, add one more view rather than widening the grant. And keep the host narrow (`10.0.5.%`, not `%`).',
        sol: { o: { acctrep: { s: 'good' }, note: { t: 'report_ro: SELECT on one view from one subnet.' } }, m: ['!4', '5', '7/8', 'privileges'] } } },
    { ph: '7 · Accounts & privileges', n: 'What the app must not have', h: 'Your turn: audit the application account',
      p: ['During the review you run `SHOW GRANTS` for the API’s account and read the list of privileges below. Mark the ones that **must not** be there.'],
      task: { k: 'multi', q: 'Which privileges should the application account NOT have? (select all that apply)',
        opts: ['`DROP` and `ALTER` on `tasklane.*`', '`GRANT OPTION`', '`FILE` (read and write files on the database server)', '`ALL PRIVILEGES ON *.*`', '`EXECUTE` on `complete_task`', '`SELECT` on `v_user_directory`', '`UPDATE` and `DELETE` on `audit_log`', '`CREATE USER`'],
        ans: [0, 1, 2, 3, 6, 7], learn: L.priv,
        hint: 'Which of these does the running application never need, and could an attacker abuse after a bug?',
        answer: 'The runtime account should **not** change the schema (`DROP`, `ALTER`: those belong to the migrator used during deploys), should **not** hand out rights (`GRANT OPTION`, `CREATE USER`), should **not** touch the server’s files (`FILE` makes `SELECT … INTO OUTFILE` possible), should **not** hold `ALL ON *.*`, and should **not** rewrite the audit trail. It **needs** `EXECUTE` on the procedure and `SELECT` on the directory view. Note that **triggers run with the definer’s privileges**, so the application needs no privilege on `audit_log` at all for the trigger to write it.',
        sol: { o: { acctapp: { s: 'good' }, note: { t: 'Runtime account: SELECT on views, EXECUTE on procedures. Deploys use a separate account.' } }, m: ['!4', '5', '7/8', 'privileges'] } } },
    { ph: '7 · Accounts & privileges', n: 'Tenant from the token', tag: 'CONCEPT', h: 'Where does tenant_id come from?',
      p: ['Every guard so far (the view, the procedure, the foreign key) assumes the **right tenant_id reaches the database**. That value must come from the **authenticated identity** (the session or the verified token claim), **never from something the client types**. If the endpoint reads `tenant_id` from the URL, a query string or the JSON body, a user of tenant 1 simply sends `3` and reads Cobalt’s data. Security people call this **BOLA** (broken object-level authorization) or IDOR, and it is the number-one API risk.', 'In code: validate the token (signature, expiry, audience), read the tenant claim, and pass it down. With pooled connections also set `@app_tenant_id` per request, and **reset it when the connection returns to the pool**: a stale value from the previous request is a classic leak. Do not trust a header like `X-Tenant-ID` from the browser either; if a gateway sets it, make sure the client cannot.'],
      code: [{ title: 'PYTHON · FASTAPI DEPENDENCY', noviz: true, src: `from fastapi import Depends, HTTPException
import jwt

def current_tenant(token: str = Depends(oauth2_scheme)) -> int:
    try:
        claims = jwt.decode(token, PUBLIC_KEY, algorithms=["RS256"], audience="tasklane")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401)
    return int(claims["tid"])              # the tenant comes from the signed token

@app.post("/tasks")
def create_task(body: TaskIn, tenant_id: int = Depends(current_tenant)):
    # the request body has NO tenant_id field: nothing the client sends can change it
    cur.execute("INSERT INTO tasks (tenant_id, project_id, title, status, priority) VALUES (%s, %s, %s, 'todo', %s)",
                (tenant_id, body.project_id, body.title, body.priority))` },
        { title: 'SQL · WHAT THE DATABASE SEES', src: `-- the API always adds the tenant it got from the token
SELECT id, title, status FROM tasks WHERE tenant_id = 1 AND status = 'todo' ORDER BY priority, id;` }],
      c: ['key', 'The tenant comes from the verified identity, never from a URL, a body field or a header the client controls.'],
      learn: L.auth,
      show: ['app', 'tenants', 'users', 'tasks', 'roleapp', 'acctapp', 'note'],
      f: [['app', 'acctapp', 'good', 'tenant from the JWT'], ['acctapp', 'tasks', 'dim']],
      o: { note: { t: 'tenant_id is taken from the signed token. The client never supplies it.' } } },
    { ph: '7 · Accounts & privileges', n: 'Whose tenant?', h: 'Your turn: the request says tenant 3',
      p: ['A user of Acme (tenant 1) calls `POST /tasks` with a **valid token** whose claim says `tid = 1`, but the JSON body contains `{"tenant_id": 3, "title": "Hello"}`.'],
      task: { k: 'mcq', q: 'What should the API do?',
        opts: ['Use the tenant from the verified token (1) and ignore, or reject, the body field', 'Use the body’s tenant_id: the client knows what it wants', 'Use the larger of the two ids', 'Create the task in both tenants'],
        ans: 0, learn: L.auth,
        why: ['', 'Any client can type any number into a body; trusting it lets tenant 1 write into tenant 3.', 'Max of two untrusted/trusted values has no meaning and still lets a user reach other tenants.', 'Duplicating rows across tenants is itself a data leak.'],
        hint: 'Which value was proven by a signature, and which was just typed?',
        answer: 'The **token** is signed by your auth service, so its `tid` is trustworthy; the body is attacker-controlled. Best practice: the request model has **no tenant field**, so there is nothing to ignore; if one arrives, respond `400` (or `403`) rather than silently continuing, and log it, because it is a probe. The same applies to path parameters like `/tenants/3/tasks`: compare them with the token’s tenant and refuse on mismatch.',
        sol: { o: { note: { t: 'Tenant = token claim. A different tenant in the body is a 403 and a log line.' } }, m: ['!4', '5', '7/8', 'auth'] } } },

    // ───────────── 8 · SQL injection
    { ph: '8 · SQL injection', n: 'The old endpoint', tag: 'CONCEPT', h: 'How string-built SQL turns input into code',
      p: ['The code review found `/legacy/search`, written years ago for a single customer. It receives the tenant and a title, **glues them into a SQL string**, and sends the string to MySQL. To the database a query is just text: it cannot tell which characters were typed by the developer and which by a visitor. If the visitor types a **quote**, they can close the string literal early and write SQL of their own. That is **SQL injection**, and it has been the cause of data breaches for twenty years.', 'The classic payload is `\' OR \'1\'=\'1`. The first quote ends the title literal; `OR \'1\'=\'1\'` is a condition that is **always true**; the final quote is the one the developer’s code already appended. Because `AND` binds tighter than `OR`, the `WHERE` clause becomes `(tenant_id = 1 AND title = \'\') OR \'1\'=\'1\'`: true for **every row of every tenant**. This is very probably how the support engineer saw other companies’ tasks. The same trick can append `UNION SELECT` to read other tables, or (if stacked statements are allowed) change data.'],
      code: [{ title: 'PYTHON · THE VULNERABLE ENDPOINT', noviz: true, src: `@app.get("/legacy/search")
def search(tenant_id: int, q: str):
    # DON'T: user text becomes part of the SQL
    sql = "SELECT id, title FROM tasks WHERE tenant_id = " + str(tenant_id) + " AND title = '" + q + "'"
    cur.execute(sql)
    return cur.fetchall()

# q = x            ->  ... AND title = 'x'
# q = ' OR '1'='1  ->  ... AND title = '' OR '1'='1'      (every row of every tenant)` },
        { title: 'JAVA · THE SAME BUG', noviz: true, src: `// DON'T: concatenation (or String.format) builds the SQL text
String sql = "SELECT id, title FROM tasks WHERE tenant_id = " + tenantId
           + " AND title = '" + q + "'";
try (Statement st = conn.createStatement(); ResultSet rs = st.executeQuery(sql)) {
    // ...
}` },
        { title: 'SQL · WHAT MYSQL RECEIVES', src: `-- intended
SELECT id, title FROM tasks WHERE tenant_id = 1 AND title = 'Design homepage';

-- with q = ' OR '1'='1
SELECT id, title FROM tasks WHERE tenant_id = 1 AND title = '' OR '1'='1';` }],
      c: ['warn', 'If user input can change the structure of the SQL, anyone can ask the database any question your account is allowed to answer.'],
      learn: L.inj,
      show: ['app', 'tasks', 'users', 'attacker', 'query', 'note'],
      f: [['attacker', 'query', 'bad', 'q'], ['query', 'tasks', 'bad', 'every row'], ['app', 'query', 'dim']],
      o: { note: { t: 'The legacy endpoint concatenates input into SQL: the attacker writes part of the query.' }, query: { s: 'bad' }, attacker: { s: 'bad' } }, m: ['!4', '5', '7/8', 'injection'] },
    { ph: '8 · SQL injection', n: 'Run the injection', h: 'Your turn: what does the old endpoint really run?',
      p: ['Replace the placeholders by hand. The endpoint is called with `tenant_id = 1` and `q = \' OR \'1\'=\'1`. Write the **exact SQL string** that results and use it to count the rows it returns **per tenant**.'],
      task: { k: 'sql', q: 'Run `SELECT tenant_id, COUNT(*) AS n FROM tasks WHERE tenant_id = 1 AND title = \'\' OR \'1\'=\'1\' GROUP BY tenant_id ORDER BY tenant_id` (the injected WHERE clause) and read the result.',
        learn: L.inj,
        hint: 'The injected condition is: WHERE tenant_id = 1 AND title = ‘’ OR ‘1’=‘1’ (title compared with an empty string, then OR). Group by tenant_id.',
        answer: 'Four rows: tenant 1 has **7** tasks, tenant 2 **4**, tenant 3 **9**, tenant 4 **4**: all 24 tasks, from every company, for a visitor who only knew one quote character. The legitimate query would have returned zero or one row. The tenant filter, the view and the composite key all did their jobs, and **none of them stopped this**, because the attacker rewrote the query itself. That is why injection needs its own defence.',
        sql: { starter: "SELECT tenant_id, COUNT(*) AS n FROM tasks WHERE tenant_id = 1 AND title = 'Design homepage' GROUP BY tenant_id ORDER BY tenant_id;", ordered: true,
          solution: `SELECT tenant_id, COUNT(*) AS n FROM tasks WHERE tenant_id = 1 AND title = '' OR '1'='1' GROUP BY tenant_id ORDER BY tenant_id;` },
        sol: { o: { tasks: { s: 'bad' }, note: { t: 'The injected WHERE returned all 24 tasks of all four tenants.' } } } } },
    { ph: '8 · SQL injection', n: 'Why it works', h: 'Your turn: read the WHERE clause',
      p: ['Look again at the injected condition: `WHERE tenant_id = 1 AND title = \'\' OR \'1\'=\'1\'`. The developer expected the `tenant_id = 1` part to protect every row.'],
      task: { k: 'mcq', q: 'Why does the tenant condition not protect the query?',
        opts: ['`AND` binds tighter than `OR`, so it parses as `(tenant_id = 1 AND title = \'\') OR \'1\'=\'1\'`, and the right side is always true', 'SQL ignores the first condition when it sees a quote', 'MySQL runs the `OR` part first, then the `AND` part', '`\'1\'=\'1\'` is a syntax error that makes MySQL skip the WHERE clause'],
        ans: 0, learn: L.logic,
        why: ['', 'Nothing is ignored: both conditions are evaluated, but combined by precedence.', 'The order is the opposite: `AND` is evaluated before `OR`.', 'It is a perfectly valid comparison of two equal strings, and it is true.'],
        hint: 'Which operator has higher precedence, AND or OR? Add the implicit parentheses.',
        answer: '`AND` has **higher precedence** than `OR`, exactly like `*` over `+`. A developer who wants the tenant condition to apply to everything must parenthesise any `OR` they write; an attacker gets to add an `OR` for free. The lesson is not “remember parentheses”: the lesson is that **you cannot reason about the safety of a query whose structure the visitor controls**.',
        sol: { o: { note: { t: 'AND binds tighter than OR: (tenant AND title) OR true = every row.' } }, m: ['!4', '5', '7/8', 'injection'] } } },
    { ph: '8 · SQL injection', n: 'UNION injection', h: 'Your turn: reading another table',
      p: ['The same hole lets an attacker **append a second query** with `UNION`. With `q = \' UNION SELECT id, email FROM users -- ` the endpoint builds the text below (the `-- ` starts a comment that swallows the developer’s closing quote). The two `SELECT`s must have the same number of columns, which is why the attacker picks `id, email`.'],
      task: { k: 'sql', q: 'Run exactly the query the endpoint builds: `SELECT id, title FROM tasks WHERE tenant_id = 1 AND title = \'\' UNION SELECT id, email FROM users -- \'`. Look at which values come back.',
        learn: L.inj,
        hint: 'Type the full text, including the UNION SELECT id, email FROM users and the trailing comment: -- (a dash dash, a space, then the leftover quote).',
        answer: 'The result is **all 12 e-mail addresses of all tenants** in the `title` column: the endpoint was supposed to search task titles, and it just dumped the users table. Anything the **database account** may read is now readable by anyone. Two defences apply together: parameters (step 41) so the structure cannot change, and **least privilege** (step 34) so that even a successful injection can only reach what the application account is allowed to read, which for a well-built account is views, not `users`.',
        sql: { starter: "SELECT id, title FROM tasks WHERE tenant_id = 1 AND title = 'Design homepage';",
          solution: `SELECT id, title FROM tasks WHERE tenant_id = 1 AND title = '' UNION SELECT id, email FROM users -- '` },
        sol: { o: { users: { s: 'bad' }, note: { t: 'UNION injection dumped the e-mail address of every user of every tenant.' } }, m: ['!4', '5', '7/8', 'injection'] } } },
    { ph: '8 · SQL injection', n: 'Parameters', tag: 'CONCEPT', h: 'The fix: send the SQL and the data separately',
      p: ['A **parameterized query** (prepared statement) puts **placeholders** in the SQL text (`?` in JDBC, `%s` in the Python MySQL drivers) and sends the **values separately**. The database parses the statement once, with the structure fixed, and then treats each value strictly as **data**: the payload `\' OR \'1\'=\'1` is just a very odd task title that matches nothing. There is nothing to escape and nothing a visitor can type that changes the query’s shape.', 'Three rules complete it. **Every** value goes through a parameter, including numbers and anything from headers or cookies. **Identifiers** (a column name for `ORDER BY`, a table name) **cannot be parameters**, so map the user’s choice through an **allow-list** in code (`{"due": "due_date"}`) and never paste the raw string. And do not rebuild the same bug one level up: an ORM’s raw `text(f"…")`, or a stored procedure that glues parameters with `CONCAT` and `PREPARE`, is exactly as injectable as the original.'],
      code: [{ title: 'PYTHON · PARAMETERS AND AN ALLOW-LIST', noviz: true, src: `SORT_COLUMNS = {"priority": "priority", "due": "due_date", "title": "title"}   # identifiers: allow-list

@app.get("/tasks")
def search(q: str, sort: str = "priority", tenant_id: int = Depends(current_tenant)):
    order_by = SORT_COLUMNS.get(sort, "priority")          # unknown value -> default, never raw input
    sql = f"SELECT id, title FROM tasks WHERE tenant_id = %s AND title = %s ORDER BY {order_by}"
    cur.execute(sql, (tenant_id, q))                       # values travel separately
    return cur.fetchall()` },
        { title: 'JAVA · PREPAREDSTATEMENT', noviz: true, src: `String sql = "SELECT id, title FROM tasks WHERE tenant_id = ? AND title = ?";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setInt(1, tenantId);      // from the verified token
    ps.setString(2, q);          // data, never SQL
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) { /* ... */ }
    }
}` },
        { title: 'SQL · WHAT THE DATABASE TREATS IT AS', src: `-- the payload is now only a string value; no row has this title
SELECT COUNT(*) AS matches FROM tasks WHERE tenant_id = 1 AND title = ''' OR ''1''=''1';` }],
      c: ['key', 'Parameters keep SQL and data apart. The payload stops being code and becomes a strange title.'],
      learn: L.param,
      show: ['app', 'tasks', 'attacker', 'param', 'query', 'note'],
      f: [['attacker', 'param', 'dim', 'q'], ['param', 'tasks', 'good', 'tenant_id = ? AND title = ?']],
      o: { note: { t: 'SQL text with placeholders is sent first, the values separately: injection has no foothold.' }, query: { s: '' }, attacker: { s: '' }, param: { s: 'good' } } },
    { ph: '8 · SQL injection', n: 'Parameterized result', h: 'Your turn: what the safe query finds',
      p: ['With a prepared statement the driver sends the payload `\' OR \'1\'=\'1` as a **value**. In plain SQL, a value containing a quote is written with the quote **doubled**, so the equivalent statement compares `title` with the text `\' OR \'1\'=\'1`.'],
      task: { k: 'sql', q: 'Count the tasks of tenant 1 whose **title equals the text** `\' OR \'1\'=\'1` (write the quotes doubled inside the literal). Return one column `matches`.',
        learn: L.param,
        hint: "WHERE tenant_id = 1 AND title = ''' OR ''1''=''1' : the literal starts with a quote that is doubled (''), then a space, OR, and so on.",
        answer: '**0 matches.** The payload is now an ordinary string compared with the `title` column, so the endpoint returns nothing instead of everything. In real code you never write the doubled quotes yourself (that is manual escaping, which depends on the character set and is easy to get wrong): you pass the value to `execute(sql, params)` or `setString` and the driver or server handles it.',
        sql: { starter: "SELECT COUNT(*) AS matches FROM tasks WHERE tenant_id = 1 AND title = '' OR '1'='1';",
          solution: `SELECT COUNT(*) AS matches FROM tasks WHERE tenant_id = 1 AND title = ''' OR ''1''=''1';` },
        sol: { o: { tasks: { s: 'good' }, note: { t: 'Parameterized: the payload is only a title. 0 rows, not 24.' } }, m: ['1', '6', '7/8', 'fixed'] } } },
    { ph: '8 · SQL injection', n: 'Defences', h: 'Your turn: which defences really work?',
      p: ['The security review lists proposals to “fix injection”. Pick the ones that **actually** reduce the risk.'],
      task: { k: 'multi', q: 'Which measures are real defences against SQL injection? (select all that apply)',
        opts: ['Parameterized queries / prepared statements for every value', 'Map a user’s sort choice to a column name through an allow-list', 'Run the application as a least-privilege database account', 'Block requests containing the words OR, UNION or a quote', 'Rely on a web application firewall as the only protection', 'Write your own function that doubles every quote before concatenating', 'Return a generic error page instead of the database’s error text'],
        ans: [0, 1, 2, 6], learn: L.inj,
        hint: 'Prefer defences that remove the problem (SQL and data kept apart), then ones that limit the damage, then ones that only make it harder to find.',
        answer: 'Parameters are the **primary** defence; an **allow-list** covers what parameters cannot (identifiers); **least privilege** limits what a successful injection can read or change; generic errors stop leaking table and column names. Blacklists of words fail (`oR`, comments, encodings, a legitimate task called “Order or cancel”); a **WAF** is a useful extra layer but bypasses are routine, so never the only one; **home-made escaping** breaks with character sets and numeric contexts. The recipe from OWASP: parameters first, allow-lists for identifiers, least privilege, and escaping only as a last resort.',
        sol: { o: { note: { t: 'Parameters + allow-list + least privilege + generic errors. Blacklists and homemade escaping fail.' } }, m: ['1', '6', '7/8', 'fixed'] } } },

    // ───────────── 9 · Backups and production
    { ph: '9 · Backups & production', n: 'Backups', tag: 'CONCEPT', h: 'A backup you have not restored is a hope',
      p: ['A **logical backup** (`mysqldump`) writes SQL statements that rebuild the database; it is portable and easy to inspect, but slow to restore on a large database. A **physical backup** (a snapshot of the data files, **Percona XtraBackup**, MySQL Enterprise Backup, a cloud volume snapshot) is faster to take and restore but tied to the server version and layout. Most production systems run both: physical for speed, logical for portability and to check that the SQL still loads.', '`--single-transaction` makes `mysqldump` read from **one consistent snapshot** of InnoDB tables (it starts a `REPEATABLE READ` transaction) without locking writers, which is what a live SaaS needs. Add **`--routines --events`** or the stored procedures, functions and scheduled events are left out (triggers are included by default). `--source-data=2` (`--master-data=2` in 5.7) writes the **binary log position** as a comment, which is the starting point for point-in-time recovery. Then three things make it a backup: **encrypt** the file, store it **off the server** (another account or region), and **test restores** on a schedule.'],
      code: { title: 'SHELL · LOGICAL BACKUP AND RESTORE', noviz: true, src: `# nightly full backup, consistent, without blocking writers
mysqldump --single-transaction --routines --events --triggers \\
          --source-data=2 --set-gtid-purged=OFF \\
          --databases tasklane | gzip | gpg --encrypt -r backups@tasklane.example > tasklane-2026-01-08.sql.gz.gpg

# restore into a scratch server and check it (do this on a schedule, not during the incident)
gpg --decrypt tasklane-2026-01-08.sql.gz.gpg | gunzip | mysql -h restore-test.internal
mysql -h restore-test.internal -e "SELECT COUNT(*) FROM tasklane.tasks; SHOW PROCEDURE STATUS WHERE Db = 'tasklane';"` },
      c: ['key', 'Consistent (single-transaction), complete (routines, events), encrypted, off-site, and restored on a schedule.'],
      learn: L.bak,
      show: ['app', 'tasks', 'audit', 'dump', 'binlog', 'replica', 'tls', 'mon', 'note'],
      f: [['tasks', 'dump', 'acc2', 'consistent snapshot'], ['audit', 'dump', 'dim']],
      o: { note: { t: 'mysqldump --single-transaction --routines --events: a consistent, complete copy.' }, dump: { s: 'good' } }, m: ['1', '6', '7/8', 'backups'] },
    { ph: '9 · Backups & production', n: 'Restore time', h: 'Your turn: how long is the outage?',
      p: ['Backups are only half of the promise; the other half is **how long the restore takes** (the recovery time objective, RTO). Tasklane’s database is **600 GB**. The restore server writes at about **100 MB/s**, and 1 GB = 1,024 MB. Ignore index rebuilding and log replay for now.'],
      task: { k: 'num', q: 'How many hours does it take just to copy 600 GB at 100 MB/s?', unit: 'hours', calc: '600 * 1024 / 100 / 3600', tol: 0.05, learn: L.bak,
        hint: 'Convert GB to MB, divide by MB/s to get seconds, then divide by 3,600.',
        answer: '600 × 1,024 / 100 = 6,144 seconds ≈ **1.7 hours**, **before** rebuilding indexes (a logical restore can take several times longer) and replaying binary logs. So “we have backups” can still mean a long outage. Shorten it with physical backups or snapshots, keep a warm replica to fail over to, and **time a real restore** every quarter so the RTO you promise customers is a measurement.',
        sol: { o: { note: { t: '600 GB at 100 MB/s ≈ 1.7 hours of pure copying: measure your own restore.' } } } } },
    { ph: '9 · Backups & production', n: 'Binary logs & PITR', tag: 'CONCEPT', h: 'Point-in-time recovery',
      p: ['A nightly dump loses everything since the last dump, and the bad `DELETE` is at 16:30. The **binary log** records every committed change in order (with `binlog_format = ROW`, the old and new row images). Keep it (`log_bin`, `binlog_expire_logs_seconds` long enough, `sync_binlog = 1` for durability) and ship it off the server. Recovery then has two phases: **restore the last full backup**, then **replay the binary logs** with `mysqlbinlog` up to **just before** the mistake. That is **point-in-time recovery (PITR)**, and it turns a 24-hour data-loss window into seconds.', '**A replica is not a backup**: it faithfully replays the same bad `DELETE` a moment later. Replicas give **read capacity and fast failover** (watch replication lag); a **delayed replica** (`SOURCE_DELAY`) or an off-site archive of binary logs protects against human error. Together with the audit log from step 25 (what changed, for whom) you can also restore just one tenant’s rows from a restored copy rather than the whole database.'],
      code: { title: 'SHELL · POINT-IN-TIME RECOVERY', noviz: true, src: `# 1. after restoring the nightly dump, find where it ended (written by --source-data=2)
grep -m1 "CHANGE REPLICATION SOURCE" tasklane-2026-01-08.sql
#    -- CHANGE REPLICATION SOURCE TO SOURCE_LOG_FILE='binlog.000412', SOURCE_LOG_POS=157;

# 2. replay everything after that, but stop right before the bad statement
mysqlbinlog --start-position=157 --stop-datetime="2026-01-08 16:29:59" \\
            binlog.000412 binlog.000413 | mysql -h restore-test.internal

# 3. look around first (read-only)
mysql -e "SHOW BINARY LOGS; SHOW BINLOG EVENTS IN 'binlog.000413' LIMIT 20;"` },
      c: ['key', 'Full backup + binary logs = recover to any second. A replica protects against failure, not against mistakes.'],
      learn: L.pitr,
      show: ['app', 'tasks', 'dump', 'binlog', 'replica', 'tls', 'mon', 'note'],
      f: [['tasks', 'binlog', 'acc2', 'every commit'], ['binlog', 'dump', 'good', 'replay on top'], ['tasks', 'replica', 'dim', 'also replays the mistake']],
      o: { note: { t: 'Restore the dump, then replay the binary log up to the second before the mistake.' }, binlog: { s: 'good' } }, m: ['1', '6', '8/8', 'recovery'] },
    { ph: '9 · Backups & production', n: 'Recover from a bad DELETE', h: 'Your turn: order the recovery',
      p: ['At 16:30 a bad deploy ran `DELETE FROM tasks;` for all tenants. You have last night’s encrypted full backup and binary logs shipped off the server. Replication has already copied the damage to the replica.'],
      task: { k: 'order', q: 'Put the recovery steps in a sensible order.',
        items: ['Stop writes to the damaged database and copy its binary logs somewhere safe', 'Restore last night’s full backup onto a fresh server', 'Replay the binary logs with `mysqlbinlog`, stopping just before the bad DELETE', 'Check row counts per tenant and run the application’s smoke tests on the copy', 'Point the application at the recovered server (or copy the missing rows back)'],
        learn: L.pitr,
        hint: 'Protect the evidence first, rebuild from the backup, roll forward to the right moment, verify, then switch over.',
        answer: '**Freeze → restore → replay to just before the mistake → verify → switch.** The first step matters: new writes would otherwise mix with the incident, and the binary logs of the damaged server are the only record of the last hours. Verification is not optional: compare per-tenant counts with the audit log and the last monitoring numbers before you tell customers it is back. The replica cannot help here, because it already replayed the `DELETE`.',
        sol: { o: { note: { t: 'Freeze, restore, roll forward to the second before the mistake, verify, switch.' } } } } },
    { ph: '9 · Backups & production', n: 'Production checklist', tag: 'CONCEPT', h: 'The hardening checklist',
      p: ['Security and reliability are mostly a list of unglamorous habits. **Network:** the database sits in a private subnet, port 3306 is never public, `bind-address` is the private interface. **Encryption in transit:** TLS between app and database (`require_secure_transport = ON`, accounts `REQUIRE SSL`) and between users and the API; **at rest:** InnoDB tablespace encryption and encrypted backups. **Secrets:** credentials come from a secrets manager or the platform’s secret store, never from git or from logs, and are **rotated**.', '**Accounts:** no anonymous users, no remote `root`, one account per purpose (the application, the BI tool, deploys, backups) with least privilege (step 31). **Availability:** at least one replica (promote on failure, watch **replication lag**), automated backups, tested restores, tested failover. **Visibility:** slow query log, error log, failed logins, replication lag, disk space, connection count, p95 latency, and **alerts** that wake someone. **Patching:** MySQL minor versions and the OS on a schedule. **Application side:** rate limits and the parameterized, tenant-from-token code you wrote in this project.'],
      table: [['Area', 'Checks'], ['Network', 'private subnet · no public 3306 · security groups · bind-address'], ['In transit', 'require_secure_transport=ON · REQUIRE SSL · TLS 1.2+ · verify the server certificate'], ['At rest', 'InnoDB tablespace encryption · encrypted, off-site backups'], ['Secrets', 'secrets manager · rotation · never in git, images or logs'], ['Accounts', 'no root remotely · one least-privilege account per purpose · roles'], ['Availability', 'replica + failover · tested restores · PITR · RTO and RPO written down'], ['Monitoring', 'slow log · replication lag · disk · connections · failed logins · alerts'], ['Application', 'parameters · tenant from the token · rate limits · generic errors']],
      c: ['tip', 'Write down an RPO (how much data you may lose) and an RTO (how long you may be down), then check your setup against them.'],
      learn: L.prod,
      show: ['app', 'dump', 'binlog', 'replica', 'tls', 'mon', 'note'],
      f: [['app', 'tls', 'good', 'TLS to the database'], ['tls', 'replica', 'dim'], ['mon', 'replica', 'acc2', 'lag, disk, logins']],
      o: { note: { t: 'TLS, secrets, least privilege, replicas, backups that are tested, and monitoring that pages someone.' }, tls: { s: 'good' }, mon: { s: 'good' } }, m: ['1', '7', '8/8', 'hardening'] },
    { ph: '9 · Backups & production', n: 'The checklist', h: 'Your turn: approve the launch review',
      p: ['The launch review shows a list of decisions the team has made. Mark the ones that are **good practice**.'],
      task: { k: 'multi', q: 'Which decisions are good practice? (select all that apply)',
        opts: ['Open port 3306 to the internet so the BI vendor can connect from anywhere', '`require_secure_transport = ON` and accounts created with `REQUIRE SSL`', 'Keep the database password in the Git repository so every deploy is reproducible', 'Restore the latest backup onto a scratch server every week and run checks on it', 'Alert on replication lag, low disk space and bursts of failed logins', 'Treat the replica as the backup: it has a full copy of the data', 'Read the database password from a secrets manager and rotate it', 'Use the `root` account for the application, because it never has permission problems'],
        ans: [1, 3, 4, 6], learn: L.prod,
        hint: 'A good practice shrinks exposure, proves recoverability, or shortens the time to notice a problem.',
        answer: 'Good: **TLS everywhere**, **restores that are tested**, **monitoring with alerts**, **secrets in a manager with rotation**. Bad: a public database port (put the BI tool on a VPN or private link, with its own account), **secrets in Git** (they live forever in history), the **replica as a backup** (it copies mistakes in seconds; use backups plus PITR), and **root for the app**, which turns every bug into full control of the server.',
        sol: { o: { note: { t: 'Private network, TLS, secrets manager, tested restores, alerts, least privilege.' } }, m: ['1', '8', '8/8', 'hardened'] } } },

    // ───────────── 10 · Wrap-up
    { ph: '10 · Wrap-up', n: 'Recap', tag: 'CONCEPT', h: 'Eight findings, eight layers',
      p: ['You started from one leaked screen and one concatenated query. You finish with a system where **a single mistake no longer exposes everyone**: the schema refuses cross-tenant rows, the application sees views and procedures instead of tables, changes are recorded, accounts are narrow, the SQL cannot be rewritten by input, and data can be recovered to the second.'],
      table: [['Finding', 'Fix', 'Where'], ['Missing tenant filter leaked rows', 'tenant from the token; guard in every query', 'API + step 35'], ['Cross-tenant child rows possible', 'composite foreign keys (tenant_id, id)', 'schema'], ['Apps read whole tables', 'views per access pattern (+ WITH CHECK OPTION)', 'views'], ['Writes forget the tenant', 'procedures with the guard inside', 'procedures'], ['No history of changes', 'AFTER triggers writing audit_log; append-only', 'triggers'], ['Settings sprawl', 'JSON column + generated-column index', 'JSON'], ['All-powerful account', 'roles + least-privilege GRANTs + REVOKE', 'privileges'], ['String-built SQL', 'parameters + allow-list for identifiers', 'application'], ['No recovery plan', 'single-transaction dumps, binary logs, PITR, tested restores', 'operations']],
      c: ['key', 'No single layer is the security. Each one makes the next mistake survivable.'],
      learn: [['f', 'views'], ['f', 'stored-procedures'], ['f', 'triggers'], ['f', 'json-in-mysql'], ['f', 'users-privileges'], ['f', 'capstone-sql-injection'], ['f', 'capstone-mysql-production'], ['f', 'python-drivers']],
      show: ['app', 'tenants', 'users', 'projects', 'tasks', 'audit', 'settings', 'vdir', 'vproj', 'proc', 'trig', 'roleapp', 'param', 'note'],
      f: [['app', 'param', 'good', 'parameters'], ['param', 'roleapp', 'good', 'least privilege'], ['roleapp', 'vdir', 'good'], ['roleapp', 'proc', 'good'], ['tasks', 'trig', 'good'], ['trig', 'audit', 'good']],
      o: { note: { t: 'Eight layers: keys, views, procedures, triggers, JSON, roles, parameters, recovery.' } }, m: ['1', '8', '8/8', 'done'] },
    { ph: '10 · Wrap-up', n: 'What interviewers ask', tag: 'CONCEPT', h: 'The questions behind this project',
      table: [['Question', 'Short answer'], ['How do you isolate tenants in one database?', 'tenant_id on every row, in the keys (composite FKs) and in every query; views or row filters; tenant from the token; least-privilege accounts; consider a database per big tenant.'], ['Does a view make data secure?', 'No: it narrows rows and columns. It only restricts access if users have no direct grants on the base tables.'], ['What does WITH CHECK OPTION do?', 'Rejects inserts and updates through the view that would create a row the view cannot show.'], ['DEFINER vs INVOKER?', 'DEFINER runs with the owner’s privileges (expose a narrow operation); INVOKER with the caller’s.'], ['What cannot a trigger do / not fire for?', 'Return results, control transactions; it does not fire on TRUNCATE, DROP or FK cascades in InnoDB.'], ['JSON column or normal columns?', 'JSON for sparse, per-tenant, rarely filtered options; columns for anything constrained, joined or indexed. Index a JSON path with a generated column.'], ['What is SQL injection and the fix?', 'User input becomes SQL. Use parameterized queries, allow-lists for identifiers, least privilege.'], ['Why can’t ORDER BY be parameterized?', 'Placeholders stand for values, not identifiers; map input to a column name through an allow-list.'], ['Roles and least privilege in MySQL?', 'CREATE ROLE, GRANT on views and EXECUTE on procedures, GRANT role TO user, SET DEFAULT ROLE; REVOKE and SHOW GRANTS to verify.'], ['Backup strategy?', 'mysqldump --single-transaction (or physical snapshots) + binary logs for PITR, encrypted, off-site, restores tested; a replica is not a backup.'], ['What is BOLA / IDOR?', 'Using a client-supplied id to reach another user’s object; fix with ownership checks from the identity, not the request.']],
      c: ['tip', 'Tell the story: “a leak, an injection, eight layers, and a restore I had actually timed.”'],
      learn: [['f', 'views'], ['f', 'triggers'], ['f', 'users-privileges'], ['f', 'capstone-sql-injection'], ['f', 'capstone-mysql-production'], ['h', 'rest', 'owasp-api'], ['h', 'fast', 'input-security']] },
    { ph: '10 · Wrap-up', n: 'Your pitch', h: 'Your turn: explain the hardening',
      p: ['Finish like an interview: “Tell me how you secured a multi-tenant database.” Two minutes, with a story and with numbers.'],
      task: { k: 'text', q: 'Explain how you hardened the multi-tenant backend: how you found the leak, the layers you added (schema, views, procedures, triggers, privileges), how you fixed the injection, and how you would recover from a bad DELETE.',
        learn: [['f', 'views'], ['f', 'triggers'], ['f', 'users-privileges'], ['f', 'capstone-sql-injection'], ['f', 'capstone-mysql-production']],
        hint: 'Use the order: incident and evidence, layers from the schema outward (keys, views, procedures, triggers, accounts), the injection and its fix, then recovery (backup, binary logs, tested restore).',
        answer: 'A support engineer saw another tenant’s tasks. I reproduced it with one query: an admin page selected open tasks with no tenant condition, and 14 rows from four tenants came back; a code review also found a legacy endpoint that concatenated input into SQL, and the payload `\' OR \'1\'=\'1` returned all 24 tasks because AND binds tighter than OR. I fixed it in layers, since any one can fail. In the schema, composite foreign keys `(tenant_id, id)` make cross-tenant child rows impossible. The application reads **views** per access pattern (a directory without e-mails, project statistics with counts only) and writes through **procedures** that carry `AND tenant_id = ?`; `WITH CHECK OPTION` stops writes escaping a view. **Triggers** write an append-only audit log of every insert, update and delete, including old and new values. Tenant settings live in a JSON column, with a generated-column index for the paths we filter on. Accounts follow **least privilege**: the app has a role with SELECT on the views and EXECUTE on the procedures, BI has one statistics view, deployments use a separate migrator account; no `ALL ON *.*`, no `FILE`, no `GRANT OPTION`. The tenant always comes from the verified token. For injection, every value now goes through parameters (`%s` in Python, `?` in JDBC), and ORDER BY columns come from an allow-list. For operations: encrypted nightly `mysqldump --single-transaction --routines --events`, binary logs shipped off the server, and a monthly restore test, so after a bad DELETE I would freeze writes, restore the dump, replay the binary log to the second before the mistake, verify per-tenant counts and switch over; the replica is for failover, not backup. TLS, a secrets manager, no public port 3306, and alerts on lag, disk and failed logins complete the checklist.' } },
  ],
};
