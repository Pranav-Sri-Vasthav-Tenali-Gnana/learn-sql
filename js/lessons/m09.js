// Module 09 · Transactions & Concurrency (detailed, MySQL 8 / InnoDB)
export default {
'acid': {
  min: 15,
  learn: ['Explain atomicity, consistency, isolation and durability', 'Use START TRANSACTION, COMMIT, ROLLBACK and SAVEPOINT', 'Understand autocommit and implicit commits in MySQL', 'Know how InnoDB guarantees durability (redo log, doublewrite, flush settings)', 'Handle errors inside transactions correctly', 'Keep transactions short'],
  met: ['Half-done transfers', 'Money lost on crash', 'Lock time', 'Guarantees'],
  nodes: {
    app: { x: 140, y: 120, l: 'Transfer €100', i: 'dollar', sub: 'Ada → Grace', w: 190 },
    s1: { x: 440, y: 70, l: 'UPDATE Ada −100', i: 'code', sub: 'step 1', w: 190 },
    s2: { x: 440, y: 190, l: 'UPDATE Grace +100', i: 'code', sub: 'step 2', w: 200 },
    redo: { k: 'doc', x: 780, y: 70, l: 'redo log', i: 'doc', sub: 'write-ahead, fsync on commit', w: 220 },
    db: { k: 'db', x: 780, y: 220, l: 'InnoDB', i: 'db', sub: 'accounts', w: 160 },
    note: { k: 'text', x: 470, y: 400, w: 700, l: 'TX', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Two updates', h: 'A transfer is two statements',
      p: ['Moving €100 from Ada to Grace takes two UPDATEs: subtract from Ada, add to Grace. With autocommit on, each is committed on its own. If the application crashes, the network drops, or the second UPDATE fails a CHECK constraint between the two, Ada has lost €100 that Grace never received.', 'A **transaction** groups statements so that they succeed or fail as one unit, and gives other guarantees summarised as **ACID**.'],
      c: ['key', 'A transaction is an all-or-nothing unit of work.'],
      show: ['app', 's1', 's2', 'db', 'note'], o: { s2: { s: 'bad', sub: 'crash before step 2' }, note: { t: 'Ada −100 committed · Grace +100 never happened → €100 vanished' } }, f: [['app', 's1', 'good', 'commit'], ['app', 's2', 'bad', 'crash']], m: ['!1', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'ACID', h: 'A, C, I, D',
      p: ['**Atomicity**: all statements of the transaction take effect, or none do. **Consistency**: the transaction moves the database from one valid state to another; constraints (CHECK, FK, UNIQUE) hold at commit. **Isolation**: concurrent transactions do not see each other’s uncommitted work (to a degree set by the isolation level, next lesson). **Durability**: once COMMIT returns, the change survives crashes and power loss.', 'InnoDB provides all four. MyISAM, the old MySQL engine, provides none of the transactional ones, which is one reason InnoDB is the default.'],
      c: ['tip', 'Check `ENGINE=InnoDB` on old tables: MyISAM tables ignore transactions silently.'],
      o: { note: { t: 'Atomic · Consistent · Isolated · Durable (InnoDB) · MyISAM: no transactions' } } },
    { tag: 'THEORY', n: 'Transaction model', h: 'Theory: a transaction is an all-or-nothing unit',
      p: ['Database theory models a transaction as a sequence of **reads** and **writes** of data items that ends in either **commit** (all its writes become permanent and visible) or **abort** (none of them ever happened). The four ACID properties, named by Theo Härder and Andreas Reuter in 1983, describe what the system guarantees about such units.',
        'Note who is responsible for what. **Atomicity**, **isolation** and **durability** are guarantees the database engine provides (through undo logs, locks or MVCC, and the redo log). **Consistency** is different: it means a transaction moves the database from one valid state to another, and “valid” is defined by your constraints and your business rules. The engine enforces the declared constraints (keys, foreign keys, CHECK), but if your code subtracts from one account and forgets to add to the other inside one transaction, the database will happily commit an inconsistent but atomic mistake.',
        'A transaction can be in a few states: **active** while statements run; **partially committed** after the last statement; **committed** once the commit record is durable; **failed** after an error; **aborted** once rolled back. The client sees only the result of COMMIT or ROLLBACK, but these states explain why a crash at any moment leaves either the whole transaction or none of it.'],
      c: ['key', 'A, I and D are the engine’s job. C is shared: the engine enforces declared constraints, your code must keep the business rules.'],
      table: [['Property', 'Means', 'InnoDB mechanism'], ['Atomicity', 'all or nothing', 'undo log, rollback'], ['Consistency', 'valid state → valid state', 'constraints + your logic'], ['Isolation', 'concurrent ≈ serial', 'MVCC + locks'], ['Durability', 'committed survives crashes', 'redo log, doublewrite buffer']],
      o: { note: { t: 'active → partially committed → committed | failed → aborted (rolled back)' } } },
    { tag: 'SOLUTION', n: 'Transaction', h: 'START TRANSACTION … COMMIT',
      p: ['`START TRANSACTION; UPDATE accounts SET balance = balance - 100 WHERE id = 1; UPDATE accounts SET balance = balance + 100 WHERE id = 2; COMMIT;` Until COMMIT, the changes are visible only inside this session. If anything goes wrong, `ROLLBACK;` undoes both. If the connection dies before COMMIT, InnoDB rolls back automatically.', '`SAVEPOINT sp1` and `ROLLBACK TO SAVEPOINT sp1` undo part of a transaction while keeping the rest, useful in multi-step imports.'],
      c: ['key', 'Group related changes between START TRANSACTION and COMMIT; ROLLBACK on any error.'],
      o: { s1: { s: 'good' }, s2: { s: 'good' }, db: { s: 'good', sub: 'both or neither' }, note: { t: 'START TRANSACTION; UPDATE … -100; UPDATE … +100; COMMIT;' } }, f: [['app', 's1', 'good', ''], ['s1', 's2', 'good', 'same tx'], ['s2', 'db', 'good', 'COMMIT']], d: ['+ Transfer is all-or-nothing'], m: ['+0', '?', '?', 'A C I D'] },
    { tag: 'PROBLEM', n: 'Implicit commits', h: 'Autocommit and implicit commits',
      p: ['MySQL runs with `autocommit = 1`: outside an explicit transaction, every statement commits immediately. Inside a transaction, some statements cause an **implicit commit** of everything so far: all DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`), `LOCK TABLES`, `CREATE USER`, `GRANT` and others. A later ROLLBACK cannot undo the work done before them.', 'Also, an error inside a transaction does **not** automatically roll back the whole transaction in MySQL (except deadlocks and lock wait timeouts in some cases): the failed statement is rolled back, earlier ones remain pending. Your code must decide to ROLLBACK.'],
      c: ['warn', 'After an error inside a transaction, MySQL keeps earlier statements pending. Explicitly ROLLBACK.'],
      o: { note: { t: 'START TRANSACTION; UPDATE …; ALTER TABLE …  ← implicit COMMIT; ROLLBACK does nothing for the UPDATE' } } },
    { tag: 'CONCEPT', n: 'Durability', h: 'How InnoDB makes commits durable',
      p: ['InnoDB writes changes to the **redo log** (a write-ahead log) and, with `innodb_flush_log_at_trx_commit = 1` (the default), **fsyncs** it to disk before COMMIT returns. Data pages are written later in the background; after a crash, InnoDB replays the redo log to recover committed changes and uses the undo log to roll back uncommitted ones. The **doublewrite buffer** protects against torn page writes.', 'Setting `innodb_flush_log_at_trx_commit = 2` or `0` speeds up writes but can lose up to about a second of committed transactions on an OS crash or power loss. With replication, `sync_binlog = 1` makes the binary log durable too.'],
      c: ['warn', 'innodb_flush_log_at_trx_commit = 1 and sync_binlog = 1 for data you cannot lose.'],
      add: ['redo'], o: { redo: { s: 'good' }, note: { t: 'COMMIT → redo log fsync (=1) → OK · crash → redo replay + undo rollback' } }, f: [['s2', 'redo', 'good', 'write-ahead'], ['redo', 'db', 'good', 'pages later']], m: ['0', '+0', '?', 'A C I D'] },
    { tag: 'SOLUTION', n: 'Savepoints & retries', h: 'Savepoints, and retrying transactions safely',
      p: ['Inside a transaction you can set **savepoints** and roll back part of the work: `SAVEPOINT before_gift; INSERT INTO order_items …; ROLLBACK TO SAVEPOINT before_gift;` undoes only the statements after the savepoint, and the transaction continues. Frameworks use savepoints to implement nested transactions (Spring’s NESTED propagation, SQLAlchemy’s begin_nested()).',
        'Transactions can also fail through no fault of your logic: a **deadlock** (error 1213) or a **lock wait timeout** (error 1205). After a deadlock InnoDB has already rolled back your whole transaction, so the correct response is to **retry the entire transaction** from the beginning, not just the failed statement. Keep transactions short and free of side effects (no emails, no HTTP calls inside them) precisely so that they can be retried safely.',
        'A typical retry loop: up to 3 attempts, with a small random back-off between them, retrying only on 1213 and 1205 (and on a lost connection before COMMIT was acknowledged, but only if the transaction is idempotent, because you cannot know whether that commit succeeded). Everything else (constraint violations, syntax errors) is a real error and must not be retried.'],
      c: ['tip', 'On deadlock (1213) retry the whole transaction; never retry just the failing statement.'],
      o: { note: { t: 'SAVEPOINT s1 … ROLLBACK TO SAVEPOINT s1 · on 1213/1205: retry whole transaction with back-off' } } },
    { tag: 'TRADE-OFF', n: 'Keep it short', h: 'Trade-off: long transactions hurt everyone',
      p: ['Locks taken by UPDATEs are held until COMMIT. A transaction that calls a payment API (3 s) or waits for user input while holding row locks blocks every other transaction touching those rows, and long-open transactions prevent InnoDB from purging old row versions (history list grows, everything slows).', 'Do slow work **before** starting the transaction or **after** committing, keep transactions to the few statements that must be atomic, and set `innodb_lock_wait_timeout` sensibly.'],
      c: ['key', 'Transactions should last milliseconds, not seconds. No network calls inside.'],
      o: { note: { t: 'BEGIN → call payment API (3 s) → UPDATE → COMMIT  ✗   call API → BEGIN → UPDATE → COMMIT  ✓' } }, m: ['0', '0', '+ms', 'A C I D'] },
    { tag: 'THEORY', n: 'Crash recovery', h: 'Theory: what happens when MySQL crashes',
      p: ['Suppose the server loses power with some transactions committed and others still active. On restart, InnoDB runs **crash recovery**, based on the ARIES family of algorithms. First it **redoes**: it replays the redo log from the last checkpoint, re-applying every logged change to the data pages, including changes of transactions that had not committed. This restores the exact state of memory at the moment of the crash.',
        'Then it **undoes**: for every transaction that was active but not committed, it uses the undo log to roll its changes back. The result is a database containing exactly the committed transactions, which is the definition of atomicity plus durability. InnoDB also uses a **doublewrite buffer**: pages are first written to a separate area, so that a page torn in half by the crash (partially written) can be restored from its intact copy.',
        'The time recovery takes depends on how much redo log must be replayed since the last **checkpoint** (the point up to which all changes are known to be in the data files). A larger redo log (`innodb_redo_log_capacity`) means fewer checkpoints during normal operation (faster writes) but potentially longer recovery after a crash, another everyday trade-off between speed and safety.'],
      c: ['key', 'Recovery = redo everything logged since the checkpoint, then undo transactions that never committed.'],
      o: { note: { t: 'restart → redo log replay (from checkpoint) → undo uncommitted transactions → open for connections' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: transactions and ACID',
      table: [['Concept', 'MySQL'], ['Start / end', 'START TRANSACTION (BEGIN), COMMIT, ROLLBACK'], ['Partial undo', 'SAVEPOINT, ROLLBACK TO SAVEPOINT'], ['Default', 'autocommit = 1'], ['Implicit commit', 'DDL, LOCK TABLES, GRANT …'], ['Errors', 'Statement rolled back; you ROLLBACK the rest'], ['Durability', 'Redo log fsync, innodb_flush_log_at_trx_commit=1'], ['Engine', 'InnoDB (not MyISAM)'], ['Habit', 'Short transactions, no remote calls']],
      c: ['tip', 'Next: isolation levels and the anomalies they prevent.'],
      o: { note: { t: 'All or nothing, durable on commit, short and focused.' } }, m: ['0', '0', 'ms', 'A C I D'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE accounts (
  id INT PRIMARY KEY, owner VARCHAR(50) NOT NULL,
  balance DECIMAL(12,2) NOT NULL CHECK (balance >= 0)
) ENGINE=InnoDB;
INSERT INTO accounts VALUES (1, 'Ada', 500.00), (2, 'Grace', 100.00);

-- Atomic transfer
START TRANSACTION;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

-- A failing step: CHECK violation on the debit → handle it by rolling back
START TRANSACTION;
UPDATE accounts SET balance = balance + 1000 WHERE id = 2;   -- succeeds (pending)
UPDATE accounts SET balance = balance - 1000 WHERE id = 1;   -- ERROR 3819: check constraint violated
ROLLBACK;                                                     -- you must undo the credit yourself

-- Savepoints
START TRANSACTION;
INSERT INTO accounts VALUES (3, 'Alan', 0);
SAVEPOINT after_alan;
INSERT INTO accounts VALUES (4, 'Katherine', 0);
ROLLBACK TO SAVEPOINT after_alan;     -- Katherine undone, Alan kept
COMMIT;

-- Durability settings (check, do not weaken in production)
SHOW VARIABLES LIKE 'innodb_flush_log_at_trx_commit';   -- 1
SHOW VARIABLES LIKE 'sync_binlog';                      -- 1
SELECT @@autocommit;                                    -- 1` },
  quiz: [
    ['Which ACID property guarantees “both updates or neither”?', ['Durability', 'Atomicity', 'Isolation'], 1, 'All or nothing.'],
    ['Inside a transaction you run ALTER TABLE. What happens to earlier statements?', ['Nothing', 'They are implicitly committed', 'They are rolled back'], 1, 'DDL implicitly commits in MySQL.'],
    ['A statement fails inside a MySQL transaction. Is the whole transaction rolled back automatically?', ['Yes, always', 'No, earlier statements stay pending until you COMMIT or ROLLBACK', 'Only on Fridays'], 1, 'Roll back explicitly in your error handling.'],
  ],
},

'isolation-levels': {
  min: 17,
  learn: ['Describe dirty reads, non-repeatable reads, phantoms and lost updates', 'Know the four isolation levels and what each prevents', 'Understand InnoDB’s default REPEATABLE READ and consistent snapshots', 'Know the difference between consistent reads and locking reads', 'Choose READ COMMITTED vs REPEATABLE READ deliberately', 'Avoid lost updates with atomic updates or locking reads'],
  met: ['Anomalies possible', 'Isolation level', 'Lost updates', 'Blocking'],
  nodes: {
    t1: { x: 170, y: 100, l: 'Transaction A', i: 'user', sub: 'report: total balance', w: 220 },
    t2: { x: 170, y: 300, l: 'Transaction B', i: 'user', sub: 'transfer 100', w: 200 },
    row: { k: 'db', x: 560, y: 200, l: 'accounts', i: 'db', sub: 'Ada 500 · Grace 100', w: 220 },
    lvls: { k: 'chips', x: 900, y: 200, w: 260, l: 'LEVELS', c: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'] },
    note: { k: 'text', x: 520, y: 430, w: 720, l: 'TIMELINE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Concurrency', h: 'Two transactions at the same time',
      p: ['Transaction A computes the bank’s total balance (reads Ada, then Grace). Meanwhile transaction B transfers €100 from Ada to Grace. Depending on timing and the **isolation level**, A might read Ada after the debit and Grace before the credit, reporting €100 less than exists.', 'Isolation levels define which of these interleaving effects (anomalies) are allowed, trading consistency for concurrency.'],
      c: ['key', 'Isolation = how much concurrent transactions can see of each other’s changes.'],
      show: ['t1', 't2', 'row', 'note'], o: { note: { t: 'A reads Ada (400 after B’s debit?) … B credits Grace … A reads Grace (100 or 200?)' } }, f: [['t1', 'row', 'acc2', 'read'], ['t2', 'row', 'good', 'write']], m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Anomalies', h: 'The read anomalies',
      p: ['**Dirty read**: A reads B’s **uncommitted** change, which B may roll back. **Non-repeatable read**: A reads a row twice and gets different values because B committed an update in between. **Phantom read**: A runs the same range query twice and gets new rows because B inserted matching rows. **Lost update**: A and B both read a value, compute, and write; one overwrites the other (the inventory bug).', 'Each standard level forbids a growing set of these.'],
      c: ['tip', 'Dirty → non-repeatable → phantom: each level up forbids one more.'],
      o: { note: { t: 'dirty: read uncommitted · non-repeatable: value changes · phantom: new rows appear · lost update: overwrite' } } },
    { tag: 'CONCEPT', n: 'Four levels', h: 'The four isolation levels',
      p: ['**READ UNCOMMITTED**: dirty reads allowed (almost never appropriate). **READ COMMITTED**: each statement sees data committed before **that statement** began; no dirty reads, but non-repeatable reads and phantoms possible. **REPEATABLE READ**: the transaction sees a snapshot taken at its first read; repeated reads return the same data. **SERIALIZABLE**: as if transactions ran one at a time.', 'InnoDB’s default is **REPEATABLE READ**. PostgreSQL, Oracle and SQL Server default to READ COMMITTED, which matters when moving code between databases.'],
      c: ['key', 'MySQL/InnoDB default: REPEATABLE READ. Most others: READ COMMITTED.'],
      add: ['lvls'], o: { lvls: { hl: [2] }, note: { t: 'SELECT @@transaction_isolation;  → REPEATABLE-READ' } }, m: ['?', '+RR', '?', '?'] },
    { tag: 'THEORY', n: 'Serializability', h: 'Theory: serializability, the ideal isolation',
      p: ['The gold standard of isolation is **serializability**: running transactions concurrently must produce the same result as running them one at a time in *some* order. If two transfers run at the same time, the final balances must equal either “T1 then T2” or “T2 then T1”. Any concurrent schedule with that property is called serializable, and no anomaly can be observed in it.',
        'Engines achieve serializability in two classic ways. **Two-phase locking (2PL)**: a transaction acquires locks as it goes and releases none until it commits, so conflicting transactions are forced into an order (MySQL’s SERIALIZABLE level works this way, turning plain SELECTs into locking reads). **Serializable snapshot isolation (SSI)**: run on snapshots, track read/write dependencies, and abort a transaction when a dangerous pattern appears (PostgreSQL’s SERIALIZABLE).',
        'Lower isolation levels deliberately allow some non-serializable schedules to gain concurrency. The ANSI levels are defined by which anomalies (dirty read, non-repeatable read, phantom) they forbid, but researchers (Berenson et al., 1995, “A Critique of ANSI SQL Isolation Levels”) showed that definition misses anomalies such as **lost updates** and **write skew**. That paper is why “REPEATABLE READ” does not mean the same thing in MySQL and PostgreSQL, and why you must know what your engine actually guarantees.'],
      c: ['key', 'Serializable = same result as some one-at-a-time order. Lower levels trade anomalies for concurrency.'],
      o: { note: { t: 'concurrent T1 ∥ T2 ≡ T1;T2 or T2;T1 → serializable · otherwise an anomaly is possible' } } },
    { tag: 'SOLUTION', n: 'Snapshot', h: 'REPEATABLE READ: one snapshot per transaction',
      p: ['Under InnoDB’s REPEATABLE READ, A’s first SELECT creates a **read view** (snapshot). All of A’s plain SELECTs read data as of that moment, using MVCC (last lesson of this module), regardless of what B commits afterwards, and **without locking**. So A sees Ada 500 and Grace 100: a consistent total of 600, even though B commits in between.', 'InnoDB’s snapshot reads also avoid phantoms for plain SELECTs, and its next-key locks prevent phantoms for locking reads, so InnoDB’s RR is stronger than the standard minimum.'],
      c: ['tip', 'Long reports under REPEATABLE READ see one consistent snapshot without blocking writers.'],
      o: { t1: { s: 'good', sub: 'snapshot: 500 + 100 = 600' }, t2: { s: 'good', sub: 'commits meanwhile' }, note: { t: 'A’s snapshot taken at first read → consistent 600 even after B commits' } }, f: [['t1', 'row', 'good', 'snapshot read'], ['t2', 'row', 'good', 'commit']], m: ['+0 read anomalies', 'RR', '?', '+none'] },
    { tag: 'PROBLEM', n: 'Lost update', h: 'Snapshots do not prevent lost updates',
      p: ['Two clerks run: `SELECT stock FROM products WHERE id = 7` (both see 5, from their snapshots), compute 5 − 1 = 4 in the application, and `UPDATE products SET stock = 4 WHERE id = 7`. Both commit; stock is 4, though two items were sold. Plain snapshot reads do not lock, so REPEATABLE READ alone does not stop this read-modify-write race.', 'This is the most common concurrency bug in web apps.'],
      c: ['warn', 'Read in the app, compute, write back = lost update, even under REPEATABLE READ.'],
      o: { row: { s: 'bad', sub: 'stock 4 (should be 3)' }, note: { t: 'A: read 5 · B: read 5 · A: write 4 · B: write 4 → one sale lost' } }, m: ['0 read anomalies', 'RR', '!1', 'none'] },
    { tag: 'SOLUTION', n: 'Fixes', h: 'Atomic updates and locking reads',
      p: ['Best: let the database do read-modify-write in one statement: `UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock >= 1;` and check rows affected. The UPDATE reads the **latest committed** row and locks it, so concurrent decrements serialize correctly.', 'When logic must happen in the application, use a **locking read**: `SELECT stock FROM products WHERE id = 7 FOR UPDATE;` reads the latest version and locks the row until commit; the second clerk waits, then sees 4. `FOR SHARE` takes a shared lock (others can read-lock but not modify). Alternatively, optimistic locking with a version column.'],
      c: ['key', 'Atomic UPDATE … SET x = x - n, or SELECT … FOR UPDATE, or a version column.'],
      o: { row: { s: 'good', sub: 'stock 3' }, note: { t: 'UPDATE … SET stock = stock - 1 WHERE id = 7 AND stock >= 1  · or SELECT … FOR UPDATE' } }, m: ['0', 'RR', '+0', '+short waits'] },
    { tag: 'TRADE-OFF', n: 'RC vs RR', h: 'Trade-off: READ COMMITTED or REPEATABLE READ?',
      p: ['**REPEATABLE READ** (MySQL default) gives stable snapshots for multi-statement reads, but uses **gap locks** for locking reads and updates on ranges, which can cause more lock waits and deadlocks. **READ COMMITTED** sees fresh data per statement, mostly avoids gap locking, and often has fewer deadlocks under heavy write concurrency; many large MySQL deployments switch to it (with row-based binary logging).', '**SERIALIZABLE** turns plain SELECTs into locking reads (`FOR SHARE`) in InnoDB: the strictest, with the most blocking. Choose per workload, set it per session or transaction (`SET TRANSACTION ISOLATION LEVEL READ COMMITTED`), and keep application-level invariants with constraints and atomic updates regardless of level.'],
      c: ['tip', 'Whatever the level, protect invariants with constraints and atomic/locking updates.'],
      o: { lvls: { hl: [1, 2] }, note: { t: 'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;' } } },
    { tag: 'PROBLEM', n: 'Write skew', h: 'Write skew: the anomaly snapshots miss',
      p: ['Rule: at least one doctor must be on call. Alice and Bob are both on call. Both feel ill at the same moment. Transaction A checks `SELECT COUNT(*) FROM on_call WHERE on_call = 1` → 2, so it is safe to leave, and sets Alice off call. Transaction B, on its own snapshot, also sees 2 and sets Bob off call. Each transaction changed a **different** row, so there was no conflict to detect, and both commit. Now nobody is on call: **write skew**.',
        'Snapshot-based isolation (MySQL REPEATABLE READ with plain SELECTs, PostgreSQL REPEATABLE READ) allows this, because each transaction’s check read a consistent snapshot that the other transaction invalidated. Lost updates on the same row are caught by row locks; write skew involves different rows, so nothing blocks.',
        'Fixes in MySQL: make the check a **locking read** that conflicts with the other transaction, `SELECT … FROM on_call WHERE on_call = 1 FOR UPDATE` (both transactions then serialize on those rows); **materialise the conflict** in a single row both must update (a shift row with a counter); or run the transaction at **SERIALIZABLE**. Any rule of the form “check a condition over several rows, then write” deserves this thought.'],
      c: ['warn', '“Check rows, then write a different row” can break invariants under snapshot isolation: lock the checked rows with FOR UPDATE.'],
      o: { note: { t: 'A: count = 2 → Alice off · B: count = 2 → Bob off · both commit → 0 on call (write skew)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: isolation levels',
      table: [['Level', 'Dirty', 'Non-repeatable', 'Phantom'], ['READ UNCOMMITTED', 'possible', 'possible', 'possible'], ['READ COMMITTED', 'no', 'possible', 'possible'], ['REPEATABLE READ (InnoDB default)', 'no', 'no', 'no for snapshot reads*'], ['SERIALIZABLE', 'no', 'no', 'no'], ['Lost update', 'Use atomic UPDATE / FOR UPDATE / version', '', '']],
      c: ['tip', '*InnoDB’s RR uses snapshots and next-key locks; the standard only requires preventing non-repeatable reads. Next: locks and deadlocks.'],
      o: { note: { t: 'Snapshots for reads, locks for read-modify-write.' } }, m: ['0', 'RR', '0', 'short waits'] },
  ],
  code: { title: 'SQL', src: `SELECT @@transaction_isolation;                  -- REPEATABLE-READ

-- Session A (report)                            -- Session B (transfer)
START TRANSACTION;
SELECT balance FROM accounts WHERE id = 1;       -- 500 (snapshot taken here)
                                                 START TRANSACTION;
                                                 UPDATE accounts SET balance = balance - 100 WHERE id = 1;
                                                 UPDATE accounts SET balance = balance + 100 WHERE id = 2;
                                                 COMMIT;
SELECT balance FROM accounts WHERE id = 2;       -- 100 (same snapshot) → total 600, consistent
COMMIT;

-- Lost update ✗ (read in app, write back)
-- A: SELECT stock … → 5   B: SELECT stock … → 5   A: UPDATE … SET stock = 4   B: UPDATE … SET stock = 4

-- ✓ Atomic update
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock >= 1;   -- check ROW_COUNT()

-- ✓ Locking read when logic must run in the application
START TRANSACTION;
SELECT stock FROM products WHERE id = 7 FOR UPDATE;   -- latest version, row locked until COMMIT
UPDATE products SET stock = 4 WHERE id = 7;
COMMIT;

-- Per-transaction isolation
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;      -- applies to the next transaction only
START TRANSACTION;
SELECT COUNT(*) FROM orders WHERE status = 'pending';
COMMIT;` },
  quiz: [
    ['What is InnoDB’s default isolation level?', ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], 1, 'Unlike PostgreSQL/Oracle/SQL Server.'],
    ['Two sessions read stock 5, each writes 4. What prevents this?', ['REPEATABLE READ alone', 'UPDATE … SET stock = stock - 1 or SELECT … FOR UPDATE', 'A bigger buffer pool'], 1, 'Snapshot reads do not lock.'],
    ['Under REPEATABLE READ, does a long report see rows committed after its first read?', ['Yes', 'No, it reads its snapshot (plain SELECTs)', 'Only inserted rows'], 1, 'Consistent read view for the whole transaction.'],
  ],
},

'locking-deadlocks': {
  min: 17,
  learn: ['Know InnoDB row locks: shared vs exclusive', 'Understand record, gap and next-key locks', 'See why locks depend on indexes', 'Recognise a deadlock and how InnoDB resolves it', 'Prevent deadlocks with consistent ordering and short transactions', 'Inspect locks and the last deadlock'],
  met: ['Lock waits', 'Deadlocks / hour', 'Rows locked', 'Retries needed'],
  nodes: {
    a: { x: 170, y: 110, l: 'Transaction A', i: 'user', sub: 'transfer 1 → 2', w: 200 },
    b: { x: 170, y: 310, l: 'Transaction B', i: 'user', sub: 'transfer 2 → 1', w: 200 },
    r1: { k: 'db', x: 580, y: 110, l: 'row id 1 (Ada)', i: 'lock', sub: 'X lock', w: 200 },
    r2: { k: 'db', x: 580, y: 310, l: 'row id 2 (Grace)', i: 'lock', sub: 'X lock', w: 200 },
    det: { x: 900, y: 210, l: 'Deadlock detector', i: 'shield', sub: 'rolls back a victim', w: 220 },
    note: { k: 'text', x: 520, y: 440, w: 720, l: 'LOCKS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Row locks', h: 'Writers lock the rows they change',
      p: ['When transaction A runs `UPDATE accounts SET balance = balance - 100 WHERE id = 1`, InnoDB takes an **exclusive (X) lock** on that row and holds it until A commits or rolls back. Another transaction trying to update or lock-read row 1 waits. Plain SELECTs do not wait: they read a snapshot (MVCC).', '`SELECT ... FOR SHARE` takes a **shared (S) lock** (others may also share-lock, nobody may modify); `FOR UPDATE` takes an X lock.'],
      c: ['key', 'X locks block other writers and locking readers until commit; snapshot reads never wait.'],
      show: ['a', 'r1', 'note'], o: { r1: { s: 'hot', sub: 'X lock held by A' }, note: { t: 'A: UPDATE … WHERE id = 1 → X lock on row 1 until COMMIT' } }, f: [['a', 'r1', 'good', 'X lock']], m: ['0', '0', '1', '0'] },
    { tag: 'THEORY', n: 'Lock modes', h: 'Theory: shared, exclusive and intention locks',
      p: ['Locks come in **modes** with a compatibility matrix. A **shared (S)** lock lets a transaction read a row and blocks others from changing it; many transactions can hold S on the same row. An **exclusive (X)** lock lets a transaction change a row and blocks everyone else’s S and X locks. S is compatible with S; X is compatible with nothing.',
        'InnoDB locks rows, but it must also coordinate with table-level operations (an ALTER TABLE or LOCK TABLES must not run while rows are locked). So before locking a row, a transaction takes an **intention lock** on the table: IS (“I will take S locks on some rows”) or IX (“I will take X locks on some rows”). Intention locks are compatible with each other, so thousands of transactions can lock different rows of the same table; they only conflict with real table locks.',
        'Which statements take which locks: plain SELECT takes **no locks** under REPEATABLE READ and READ COMMITTED (it reads a snapshot); `SELECT … FOR SHARE` takes S; `SELECT … FOR UPDATE`, UPDATE and DELETE take X on the rows they find; INSERT takes X on the new row (plus a special insert-intention gap lock). Locks are held until the transaction ends: that is the “two-phase” in two-phase locking.'],
      c: ['key', 'S locks share, X locks exclude. Plain SELECT locks nothing in InnoDB; FOR SHARE/FOR UPDATE and writes do.'],
      table: [['Held \\ requested', 'S', 'X'], ['S', 'compatible', 'wait'], ['X', 'wait', 'wait']],
      o: { note: { t: 'SELECT → snapshot, no lock · FOR SHARE → S · FOR UPDATE / UPDATE / DELETE → X · held until COMMIT' } } },
    { tag: 'CONCEPT', n: 'Next-key locks', h: 'Record, gap and next-key locks',
      p: ['InnoDB locks **index records**, not abstract rows. A **record lock** locks one index entry. A **gap lock** locks the gap between entries, preventing inserts there. A **next-key lock** = record + the gap before it. Under REPEATABLE READ, locking reads and UPDATE/DELETE with range conditions take next-key locks on every index entry they scan, which is how InnoDB prevents phantoms.', 'So `SELECT ... WHERE amount BETWEEN 100 AND 200 FOR UPDATE` blocks other transactions from inserting rows with amounts in that range until commit.'],
      c: ['tip', 'Gap locks block inserts into scanned ranges under REPEATABLE READ; READ COMMITTED mostly avoids them.'],
      o: { note: { t: 'WHERE amount BETWEEN 100 AND 200 FOR UPDATE → next-key locks on scanned entries + gaps' } } },
    { tag: 'PROBLEM', n: 'No index', h: 'Without an index, an UPDATE locks everything it scans',
      p: ['`UPDATE orders SET status = ‘cancelled’ WHERE customer_email = ‘x@y.com’` with no index on `customer_email` must scan the clustered index, and under REPEATABLE READ it locks **every row it scans**, effectively the whole table, until commit. Every other writer on `orders` waits; checkout stalls.', 'Locks follow the access path: good indexes keep locked ranges small.'],
      c: ['warn', 'An UPDATE/DELETE without a usable index can lock (nearly) the whole table.'],
      o: { r1: { s: 'bad', sub: 'all rows scanned → locked' }, note: { t: 'UPDATE … WHERE unindexed_col = ? → full scan → every row locked until COMMIT' } }, m: ['!many', '0', '!all', '0'] },
    { tag: 'PROBLEM', n: 'Deadlock', h: 'Two transfers in opposite directions',
      p: ['A transfers 1 → 2: locks row 1, then wants row 2. At the same moment B transfers 2 → 1: locks row 2, then wants row 1. A waits for B, B waits for A: a **deadlock**. Neither can proceed by waiting.', 'InnoDB’s deadlock detector notices the cycle immediately, rolls back the transaction with less work (the **victim**) with error `1213 Deadlock found when trying to get lock; try restarting transaction`, and lets the other continue.'],
      c: ['key', 'Deadlock = a cycle of waits. InnoDB kills one transaction; the application must retry it.'],
      add: ['b', 'r2', 'det'], o: { r1: { s: 'hot', sub: 'held by A, wanted by B' }, r2: { s: 'hot', sub: 'held by B, wanted by A' }, det: { s: 'bad', sub: 'B rolled back (1213)' }, note: { t: 'A: lock 1 → wait 2 · B: lock 2 → wait 1 → ERROR 1213 for B' } }, f: [['a', 'r1', 'good', 'holds'], ['a', 'r2', 'bad', 'waits'], ['b', 'r2', 'good', 'holds'], ['b', 'r1', 'bad', 'waits'], ['det', 'b', 'bad', 'victim']], m: ['2', '!1', '2', '!1'] },
    { tag: 'THEORY', n: 'Wait-for graph', h: 'Theory: deadlocks are cycles in a wait-for graph',
      p: ['A **deadlock** needs four conditions at once (Coffman, 1971): resources are held exclusively; a transaction holds some while waiting for more; locks cannot be taken away; and there is a **circular wait**. Transfer A locks account 1 and waits for 2; transfer B locks 2 and waits for 1. Neither can proceed, ever.',
        'InnoDB detects this with a **wait-for graph**: each transaction is a node, and an edge A → B means “A waits for a lock B holds”. When a new wait would close a **cycle**, InnoDB immediately chooses a victim (the transaction that has modified the fewest rows, cheapest to undo), rolls it back with error 1213, and lets the other continue. Detection is on by default (`innodb_deadlock_detect`); on extremely high-concurrency systems it can be disabled and `innodb_lock_wait_timeout` (default 50 s) relied on instead.',
        'Prevention attacks the circular-wait condition: if every transaction acquires locks in the **same global order** (for example, always the lower account id first), a cycle cannot form. That is why “lock rows in a consistent order” is the most effective deadlock fix, and why batches that update rows sorted by primary key deadlock far less than the same batches in random order.'],
      c: ['key', 'Deadlock = cycle of waits. Same lock order everywhere breaks the cycle; InnoDB kills a victim if one forms.'],
      o: { note: { t: 'A → waits → B → waits → A = cycle → InnoDB rolls back the cheaper transaction (ERROR 1213)' } } },
    { tag: 'SOLUTION', n: 'Prevent', h: 'Preventing deadlocks',
      p: ['**Lock in a consistent order**: always update the account with the lower id first (`ORDER BY id` when locking several rows), so two transfers between the same accounts queue instead of crossing. **Keep transactions short** and touch as few rows as possible. **Index** the columns in WHERE clauses of UPDATE/DELETE so fewer rows and gaps are locked. Consider READ COMMITTED to reduce gap locks.', 'Deadlocks cannot be eliminated entirely under concurrency, so the application must **retry** transactions that fail with 1213 (and 1205 lock wait timeout), a few times with a small random backoff.'],
      c: ['tip', 'Same lock order everywhere + short transactions + a retry loop for 1213.'],
      o: { r1: { s: 'good', sub: 'locked first by both' }, r2: { s: 'good' }, det: { s: 'good', sub: 'no cycles' }, note: { t: 'lock MIN(id) first, then MAX(id) → second transfer waits, no deadlock' } }, f: [['a', 'r1', 'good', '1st'], ['b', 'r1', 'acc2', 'waits'], ['a', 'r2', 'good', '2nd']], m: ['2', '+~0', '2', '+retry'] },
    { tag: 'SOLUTION', n: 'Inspect', h: 'Inspecting locks and deadlocks',
      p: ['`SHOW ENGINE INNODB STATUS\\G` shows the **LATEST DETECTED DEADLOCK** with both transactions, their statements and the locks involved. Enable `innodb_print_all_deadlocks = ON` to log every deadlock to the error log. In MySQL 8, `performance_schema.data_locks` and `data_lock_waits` (or `sys.innodb_lock_waits`) show who holds and who waits right now.', '`innodb_lock_wait_timeout` (default 50 s) is how long a transaction waits for a lock before failing with 1205; lower it for interactive workloads so users get errors quickly instead of hanging.'],
      c: ['tip', 'sys.innodb_lock_waits answers “who is blocking whom?” in one query.'],
      o: { note: { t: 'SELECT * FROM sys.innodb_lock_waits\\G · SHOW ENGINE INNODB STATUS\\G' } } },
    { tag: 'SOLUTION', n: 'Queues & SKIP LOCKED', h: 'Job queues: SKIP LOCKED and NOWAIT',
      p: ['A table used as a job queue (`jobs(id, status, payload)`) is a classic locking hotspot: ten workers run `SELECT … WHERE status = ‘new’ ORDER BY id LIMIT 1 FOR UPDATE` and all try to lock the **same** first row, so nine wait while one works. MySQL 8.0 added two clauses for this.',
        '`FOR UPDATE SKIP LOCKED` skips rows that another transaction has locked and takes the next free one: each worker grabs a different job with no waiting. `SELECT id FROM jobs WHERE status = ‘new’ ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;` then `UPDATE jobs SET status = ‘running’, worker = ? WHERE id = ?; COMMIT;`. `FOR UPDATE NOWAIT` instead fails immediately (error 3572) if the row is locked, useful for “try to reserve this seat, tell the user at once if someone else is booking it”.',
        'Both clauses give up the consistent view of the data on purpose: SKIP LOCKED returns an incomplete picture by design, which is exactly right for queues and wrong for reports. Pair the queue table with an index on (status, id) so the locking read touches only the rows it needs.'],
      c: ['tip', 'Many workers taking jobs from a table → SELECT … FOR UPDATE SKIP LOCKED.'],
      o: { note: { t: 'worker: SELECT id FROM jobs WHERE status = ‘new’ ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: locks and deadlocks',
      table: [['Concept', 'Detail'], ['S / X locks', 'FOR SHARE / FOR UPDATE, UPDATE, DELETE'], ['Snapshot reads', 'Never wait'], ['Next-key locks', 'Record + gap; block inserts in ranges (RR)'], ['Indexes', 'Smaller scans → fewer locks'], ['Deadlock', 'Cycle; InnoDB rolls back a victim (1213)'], ['Prevent', 'Consistent order, short tx, indexes'], ['Handle', 'Retry 1213/1205 with backoff'], ['Inspect', 'INNODB STATUS, sys.innodb_lock_waits']],
      c: ['tip', 'Next: MVCC, how InnoDB reads without blocking.'],
      o: { note: { t: 'Lock little, lock in order, retry on deadlock.' } }, m: ['2', '0', '2', 'retry'] },
  ],
  code: { title: 'SQL', src: `-- Deadlock-prone transfer (locks rows in parameter order)
-- A: transfer(1 → 2)              B: transfer(2 → 1)
-- UPDATE … WHERE id = 1           UPDATE … WHERE id = 2
-- UPDATE … WHERE id = 2 (waits)   UPDATE … WHERE id = 1 → ERROR 1213, rolled back

-- Safer: lock both rows in id order first
START TRANSACTION;
SELECT id, balance FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

-- Make UPDATE/DELETE use an index so fewer rows are locked
CREATE INDEX ix_orders_email ON orders (customer_email);

-- Who is waiting for whom right now?
SELECT waiting_pid, waiting_query, blocking_pid, blocking_query, wait_age
FROM sys.innodb_lock_waits;

SELECT object_name, index_name, lock_type, lock_mode, lock_status, lock_data
FROM performance_schema.data_locks;

-- Last deadlock details and logging
SHOW ENGINE INNODB STATUS\\G
SET GLOBAL innodb_print_all_deadlocks = ON;
SET SESSION innodb_lock_wait_timeout = 5;    -- fail fast in interactive paths

-- Application side (pseudo): retry on 1213 / 1205
-- for attempt in 1..3: try { tx() ; break } catch (e) { if e.code in (1213, 1205) sleep(rand*50ms) else throw }` },
  quiz: [
    ['What does InnoDB do when it detects a deadlock?', ['Waits forever', 'Rolls back one transaction (error 1213)', 'Restarts the server'], 1, 'The application should retry it.'],
    ['Best way to avoid deadlocks between transfers in opposite directions?', ['Bigger timeout', 'Lock rows in a consistent order (e.g. by id)', 'Disable InnoDB'], 1, 'Same order means queueing instead of a cycle.'],
    ['Why can an UPDATE on an unindexed column lock far more rows than it changes?', ['Bug', 'It scans and locks every row it examines', 'MySQL locks tables always'], 1, 'Locks follow the access path.'],
  ],
},

'mvcc': {
  min: 15,
  learn: ['Explain multi-version concurrency control', 'Understand undo logs and row versions in InnoDB', 'See how a read view decides which version a transaction sees', 'Know why readers do not block writers (and vice versa)', 'Understand purge and the history list length', 'Recognise the cost of long-running transactions'],
  met: ['Readers blocked', 'Versions kept', 'History list', 'Purge lag'],
  nodes: {
    row: { k: 'db', x: 540, y: 110, l: 'row id 7 (current)', i: 'db', sub: 'stock = 3 · trx 105', w: 230 },
    v2: { k: 'doc', x: 540, y: 240, l: 'undo: stock = 4', i: 'doc', sub: 'trx 103', w: 200 },
    v1: { k: 'doc', x: 540, y: 360, l: 'undo: stock = 5', i: 'doc', sub: 'trx 101', w: 200 },
    rpt: { x: 170, y: 240, l: 'Long report', i: 'chart', sub: 'read view at trx 102', w: 200 },
    w: { x: 900, y: 110, l: 'Writer', i: 'user', sub: 'new updates', w: 160 },
    note: { k: 'text', x: 520, y: 460, w: 720, l: 'MVCC', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Readers vs writers', h: 'A report and writers on the same rows',
      p: ['A 40-second finance report reads every product while the shop keeps selling, updating stock thousands of times. If reads took shared locks, checkout would stall for 40 seconds; if writes ignored readers, the report would see a mix of old and new values.', 'InnoDB solves both with **multi-version concurrency control (MVCC)**: writers create new versions of rows, and each reader sees the version that belongs to its snapshot.'],
      c: ['key', 'MVCC: keep old row versions so readers see a consistent snapshot without locks.'],
      show: ['row', 'rpt', 'w', 'note'], o: { note: { t: 'report (40 s) and checkout writes on the same rows, no blocking' } }, f: [['w', 'row', 'good', 'update']], m: ['0', '?', '?', '?'] },
    { tag: 'THEORY', n: 'Why MVCC', h: 'Theory: why multiversion concurrency control exists',
      p: ['With locking alone, readers and writers block each other: a report reading the orders table holds shared locks that stop every UPDATE until it finishes, and an UPDATE holds an exclusive lock that stops every reader. On a busy system that serialises almost everything. **Multiversion concurrency control (MVCC)**, described by David Reed (1978) and Bernstein and Goodman (1983), removes the reader/writer conflict by keeping **several versions** of a row.',
        'A writer creates a new version instead of overwriting the old one in place (logically), and each reader sees the version that was committed at the moment its **snapshot** was taken. Readers never wait for writers and never block them. Writers still conflict with other writers on the same row, which is handled with row locks.',
        'Implementations differ. PostgreSQL stores every version as a separate row in the table and cleans up later with VACUUM. Oracle and InnoDB keep the **newest** version in the table and reconstruct older versions on demand from the **undo log**. InnoDB’s design keeps tables compact, but long-running snapshots force it to keep undo history (next steps).'],
      c: ['key', 'MVCC: writers make new versions, readers read the version from their snapshot. Readers and writers do not block.'],
      table: [['Engine', 'Old versions live in', 'Cleanup'], ['InnoDB (MySQL)', 'undo log', 'purge threads'], ['Oracle', 'undo segments', 'automatic'], ['PostgreSQL', 'the table itself', 'VACUUM']],
      o: { note: { t: 'writer → new version (old one kept in undo) · reader → version visible to its snapshot' } } },
    { tag: 'CONCEPT', n: 'Versions', h: 'Row versions and the undo log',
      p: ['Each InnoDB row carries hidden fields: the id of the transaction that last modified it (`DB_TRX_ID`) and a pointer to its previous version in the **undo log** (`DB_ROLL_PTR`). When transaction 103 changes stock from 5 to 4, InnoDB writes the old value (5, by trx 101) to the undo log and updates the row in place with trx 103’s value. Trx 105 changes it to 3 the same way.', 'The result is a chain: current row (3, trx 105) → undo (4, trx 103) → undo (5, trx 101). The same undo records let ROLLBACK restore old values.'],
      c: ['tip', 'Undo records serve two purposes: rollback and older versions for snapshot reads.'],
      add: ['v2', 'v1'], o: { row: { s: 'good' }, v2: { s: 'good' }, v1: { s: 'good' }, note: { t: 'row (3, trx 105) → undo (4, trx 103) → undo (5, trx 101)' } }, f: [['row', 'v2', 'good', 'roll ptr'], ['v2', 'v1', 'good', 'roll ptr']], m: ['0', '+3', '?', '?'] },
    { tag: 'CONCEPT', n: 'Read view', h: 'A read view picks the visible version',
      p: ['When the report starts its first read under REPEATABLE READ, InnoDB creates a **read view**: essentially “transactions committed before me are visible; transactions active or started later are not”. Reading row 7, it sees trx 105 is too new, follows the undo pointer to trx 103’s version, still too new, then to trx 101’s version: stock 5. That is what the report gets, consistently, for its whole duration.', 'Under READ COMMITTED, a new read view is created for **each statement**, so later statements see newer committed versions.'],
      c: ['key', 'Visibility = walk back the version chain until the version’s transaction is visible to the read view.'],
      o: { rpt: { s: 'good', sub: 'sees stock = 5' }, row: { sub: 'too new for the report' }, v2: { sub: 'too new' }, v1: { s: 'good', sub: 'visible to report' }, note: { t: 'report read view (trx 102): 105 ✗ → 103 ✗ → 101 ✓ → stock 5' } }, f: [['rpt', 'row', 'acc2', 'read'], ['row', 'v2', 'good', 'too new'], ['v2', 'v1', 'good', 'visible']], m: ['+0', '3', '?', '?'] },
    { tag: 'THEORY', n: 'Visibility rule', h: 'Theory: the exact visibility rule',
      p: ['Every row version in InnoDB carries the id of the transaction that wrote it (DB_TRX_ID) and a pointer to its previous version in the undo log (DB_ROLL_PTR). A **read view** records, at the moment it is created, the list of transactions that are still active, plus the lowest and next transaction ids.',
        'To decide whether a version is visible, InnoDB checks its writer id against the read view: if it was written by the reader itself, it is visible. If its writer committed before the read view was created (id below the low-water mark, and not in the active list), it is visible. If its writer was still active at that moment, or started later, it is **not** visible, and InnoDB follows DB_ROLL_PTR to the previous version and checks again, until it finds a visible one (or finds that the row did not exist yet).',
        'The isolation level decides **when the read view is created**. REPEATABLE READ: at the first consistent read of the transaction, reused for all later reads, so the transaction sees one frozen snapshot. READ COMMITTED: a fresh read view for **every statement**, so each statement sees everything committed before it started. That single difference explains the behaviour of both levels.'],
      c: ['key', 'Visible = written by me, or committed before my read view. RR: one read view per transaction; RC: one per statement.'],
      o: { note: { t: 'version.trx_id vs read view (active list, low/high ids) → visible? else follow roll_ptr to older version' } } },
    { tag: 'SOLUTION', n: 'No blocking', h: 'Readers and writers do not block each other',
      p: ['Plain SELECTs never take row locks, and writers never wait for readers. The writer updates the current row (taking an X lock that only matters to other writers); the report keeps reading old versions from undo. Both proceed at full speed.', 'Locking reads (`FOR UPDATE`/`FOR SHARE`) and writes always operate on the **latest** version, which is why read-modify-write needs them or atomic updates (previous lessons).'],
      c: ['tip', 'Snapshot reads: old versions, no locks. Writes and locking reads: latest version, locks.'],
      o: { w: { s: 'good', sub: 'writes latest' }, rpt: { s: 'good', sub: 'reads snapshot' }, note: { t: 'writer: X lock on current row · report: reads undo version · nobody waits' } }, f: [['w', 'row', 'good', 'X lock'], ['rpt', 'v1', 'good', 'snapshot']], m: ['0', '3', '?', '?'] },
    { tag: 'PROBLEM', n: 'History grows', h: 'Long transactions keep history alive',
      p: ['Old versions can only be discarded (**purged**) when no read view needs them. A transaction left open for hours (a forgotten console session with `START TRANSACTION`, a stuck batch job, a long report) pins every version created since it started. The **history list length** grows to millions, undo tablespaces grow, and every read walking long version chains gets slower.', '`SHOW ENGINE INNODB STATUS` shows “History list length”; `information_schema.innodb_trx` shows the oldest open transactions.'],
      c: ['warn', 'An idle open transaction slows the whole server by blocking purge.'],
      o: { v1: { s: 'hot' }, v2: { s: 'hot' }, note: { t: 'History list length 4,800,000 · oldest trx open 3 h (idle console session)' } }, m: ['0', '!millions', '!4.8 M', '!behind'] },
    { tag: 'SOLUTION', n: 'Keep it moving', h: 'Keep transactions short, monitor history',
      p: ['Find and end long transactions: `SELECT trx_id, trx_started, trx_mysql_thread_id, trx_query FROM information_schema.innodb_trx ORDER BY trx_started LIMIT 5;` then fix the code (or `KILL` the idle session). Run large reports on a **replica**, so their snapshots do not hold back purge on the primary. Alert when history list length stays high.', 'This is MVCC’s deal: lock-free reads in exchange for keeping versions until nobody needs them.'],
      c: ['key', 'Short transactions keep MVCC cheap; heavy reports belong on replicas.'],
      o: { v1: { s: 'dim' }, v2: { s: 'good' }, note: { t: 'innodb_trx → kill idle session → purge catches up → history list 1,200' } }, m: ['0', '3', '+1,200', '+ok'] },
    { tag: 'PROBLEM', n: 'Reads vs current reads', h: 'Snapshot reads vs current reads',
      p: ['Not every read in InnoDB uses the snapshot. A plain SELECT is a **consistent (snapshot) read**. But `SELECT … FOR UPDATE`, `SELECT … FOR SHARE`, UPDATE and DELETE perform **current reads**: they read the **latest committed** version and lock it, because you cannot safely modify an old version.',
        'This can produce results that look contradictory inside one REPEATABLE READ transaction. Your SELECT shows a product’s stock as 5 (snapshot), another transaction meanwhile commits stock = 3, and your `UPDATE products SET stock = stock - 1 WHERE id = 7` works from the current value 3 and stores 2. Your next plain SELECT shows 2, because you now see your own write. Similarly, an UPDATE can change rows your SELECT did not show, because they were inserted and committed after your snapshot.',
        'The rule to remember: **read with the same kind of read you will write with**. If a decision is based on a value you are about to change, read it with FOR UPDATE (a current, locking read), or let the UPDATE itself do the check: `UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0` and check the affected-row count.'],
      c: ['warn', 'Plain SELECT reads your snapshot; UPDATE/DELETE/FOR UPDATE read the latest version. Decide with the read you write with.'],
      o: { note: { t: 'SELECT stock → 5 (snapshot) · UPDATE … stock = stock - 1 → uses current 3 → 2' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: MVCC in InnoDB',
      table: [['Concept', 'Detail'], ['Row versions', 'Current row + undo log chain'], ['Hidden columns', 'DB_TRX_ID, DB_ROLL_PTR'], ['Read view', 'Decides which version is visible'], ['RR vs RC', 'One view per transaction vs per statement'], ['Readers/writers', 'Do not block each other'], ['Purge', 'Removes versions no view needs'], ['Risk', 'Long transactions → history list grows']],
      c: ['tip', 'Next module: views, stored procedures, triggers, JSON and privileges.'],
      o: { note: { t: 'Many versions, one consistent view per reader.' } }, m: ['0', '3', '1,200', 'ok'] },
  ],
  code: { title: 'SQL', src: `-- Session A: long report under REPEATABLE READ
START TRANSACTION;
SELECT stock FROM products WHERE id = 7;     -- 5 (read view created)

-- Session B meanwhile:
--   UPDATE products SET stock = 4 WHERE id = 7;  COMMIT;
--   UPDATE products SET stock = 3 WHERE id = 7;  COMMIT;

SELECT stock FROM products WHERE id = 7;     -- still 5 in session A (snapshot)
SELECT stock FROM products WHERE id = 7 FOR SHARE;   -- 3: locking reads see the latest version
COMMIT;

-- Long-running transactions holding back purge
SELECT trx_id, trx_state, trx_started,
       TIMESTAMPDIFF(SECOND, trx_started, NOW()) AS age_s,
       trx_mysql_thread_id, trx_query
FROM information_schema.innodb_trx
ORDER BY trx_started
LIMIT 5;

-- History list length (look for "History list length" in the TRANSACTIONS section)
SHOW ENGINE INNODB STATUS\\G

-- Metric form (MySQL 8)
SELECT name, count FROM information_schema.innodb_metrics WHERE name = 'trx_rseg_history_len';

-- End a forgotten session (after checking what it is!)
-- KILL 1234;` },
  quiz: [
    ['How does a REPEATABLE READ transaction read a row updated after its snapshot?', ['It waits', 'It follows the undo chain to the version visible to its read view', 'It reads the new value'], 1, 'That is MVCC.'],
    ['Why can one idle open transaction slow the whole server?', ['It locks all tables', 'It prevents purge of old versions, so the history list grows', 'It uses CPU'], 1, 'Old versions must be kept for its read view.'],
    ['Do plain SELECTs in InnoDB block writers?', ['Yes', 'No, they read snapshots without locks', 'Only on primary keys'], 1, 'Locking reads are different.'],
  ],
},
};
