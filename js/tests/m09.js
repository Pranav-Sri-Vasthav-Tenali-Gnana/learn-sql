export default {
'acid': [
  ['m', "ACID stands for…", ["Atomicity, Consistency, Isolation, Durability", "Availability, Consistency, Integrity, Distribution", "Atomicity, Concurrency, Indexing, Durability", "Access, Control, Isolation, Data"], 0, "The four transaction guarantees."],
  ['m', "Atomicity means…", ["Rows are small", "All statements of a transaction take effect, or none do", "Transactions run alone", "Data survives crashes"], 1, "All or nothing."],
  ['m', "Durability means…", ["Data never changes", "Once COMMIT returns, the change survives crashes", "Backups exist", "Indexes are rebuilt"], 1, "InnoDB uses the redo log flushed at commit."],
  ['m', "Consistency (the C in ACID) means…", ["Replicas agree", "A transaction moves the database from one valid state to another, respecting constraints", "Same results every time", "No NULLs"], 1, "Different from the C in CAP."],
  ['m', "Isolation means…", ["Single user only", "Concurrent transactions do not see each other’s intermediate effects (to the degree set by the isolation level)", "No locks", "Separate databases"], 1, "Levels trade correctness for concurrency."],
  ['m', "With autocommit = 1 (MySQL default), each statement…", ["Waits for COMMIT", "Is its own transaction, committed automatically", "Is rolled back", "Is not logged"], 1, "Use START TRANSACTION for multi-statement units."],
  ['m', "How do you begin an explicit transaction in MySQL?", ["BEGIN TRAN", "START TRANSACTION (or BEGIN)", "OPEN TRANSACTION", "TRANSACTION START"], 1, "SQL Server uses BEGIN TRAN."],
  ['m', "A SAVEPOINT lets you…", ["Commit part of a transaction", "Roll back to a point inside a transaction without abandoning all of it", "Back up the database", "Lock a table"], 1, "ROLLBACK TO SAVEPOINT name."],
  ['m', "What happens to an open InnoDB transaction if the client disconnects?", ["It commits", "It is rolled back", "It stays open forever", "It is paused"], 1, "Uncommitted work is undone."],
  ['m', "Which statements cause an implicit commit in MySQL?", ["SELECT", "DDL such as CREATE/ALTER/DROP TABLE, and some admin statements", "INSERT", "UPDATE"], 1, "DDL is not transactional in MySQL."],
  ['m', "InnoDB guarantees durability mainly through…", ["The binary log only", "The redo log (write-ahead logging) flushed at commit, plus the doublewrite buffer", "Backups", "Replication"], 1, "innodb_flush_log_at_trx_commit = 1 for full durability."],
  ['m', "Undo logs are used for…", ["Durability", "Rolling back transactions and building old row versions for MVCC reads", "Replication", "Indexing"], 1, "Before-images of changed rows."],
  ['m', "`innodb_flush_log_at_trx_commit = 2` means…", ["Full durability", "Log written to the OS at commit but flushed to disk about once per second: an OS crash can lose ~1 s of commits", "No logging", "Two copies"], 1, "Faster, slightly less durable."],
  ['m', "Why keep transactions short?", ["Syntax", "Long transactions hold locks, grow undo history, delay purge and block others", "They time out at 1 s", "They cannot be rolled back"], 1, "Do slow work (HTTP calls) outside transactions."],
  ['m', "A money transfer must…", ["Use two autocommit statements", "Debit and credit in one transaction so both happen or neither", "Use a trigger only", "Use MyISAM"], 1, "Classic atomicity example."],
  ['m', "What does ROLLBACK undo?", ["Only the last statement", "All changes of the current transaction (or since the named savepoint)", "Committed transactions", "DDL statements"], 1, "Committed work cannot be rolled back."],
  ['m', "If one statement in a transaction fails with an error (e.g. duplicate key), MySQL by default…", ["Rolls back the whole transaction", "Rolls back that statement only; the transaction stays open for you to decide", "Commits", "Locks forever"], 1, "Your code must then ROLLBACK or handle it."],
  ['m', "Which engine is NOT transactional?", ["InnoDB", "MyISAM", "NDB", "All are"], 1, "MyISAM changes cannot be rolled back."],
  ['m', "Two-phase commit (XA) is used for…", ["Faster commits", "Atomic commits across several resource managers (databases, queues)", "Replication", "Backups"], 1, "Complex and rarely the best design; consider outbox patterns."],
  ['m', "`START TRANSACTION READ ONLY` …", ["Is invalid", "Declares no writes, letting InnoDB skip some bookkeeping", "Locks tables", "Disables MVCC"], 1, "Small optimization for read-only work."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal DECIMAL(10,2) NOT NULL);
INSERT INTO acct VALUES (1, 100), (2, 50);
START TRANSACTION;
UPDATE acct SET bal = bal - 30 WHERE id = 1;
UPDATE acct SET bal = bal + 30 WHERE id = 2;
COMMIT;
SELECT bal FROM acct ORDER BY id;`, ["70 | 80", "100 | 50", "70 | 50", "130 | 20"], 0, "A complete transfer: both changes committed."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal DECIMAL(10,2) NOT NULL);
INSERT INTO acct VALUES (1, 100), (2, 50);
START TRANSACTION;
UPDATE acct SET bal = bal - 30 WHERE id = 1;
ROLLBACK;
SELECT SUM(bal) FROM acct;`, ["120", "150", "70", "180"], 1, "Rollback undid the debit."],
  ['o', `CREATE TABLE t (x INT);
START TRANSACTION;
INSERT INTO t VALUES (1);
SAVEPOINT a;
INSERT INTO t VALUES (2);
ROLLBACK TO SAVEPOINT a;
INSERT INTO t VALUES (3);
COMMIT;
SELECT GROUP_CONCAT(x ORDER BY x SEPARATOR ',') FROM t;`, ["1,3", "1,2,3", "3", "1"], 0, "Only the work after the savepoint was undone."],
  ['o', `CREATE TABLE t (x INT);
INSERT INTO t VALUES (1);
START TRANSACTION;
DELETE FROM t;
SELECT COUNT(*) FROM t;`, ["0", "1", "NULL", "Error"], 0, "Inside the transaction you see your own uncommitted changes."],
  ['o', `CREATE TABLE t (x INT);
INSERT INTO t VALUES (1);
START TRANSACTION;
DELETE FROM t;
ROLLBACK;
SELECT COUNT(*) FROM t;`, ["0", "1", "NULL", "Error"], 1, "After rollback the row is back."],
  ['o', `START TRANSACTION;
UPDATE products SET price = price * 2;
SAVEPOINT doubled;
UPDATE products SET price = 0.01;
ROLLBACK TO SAVEPOINT doubled;
COMMIT;
SELECT price FROM products WHERE id = 7;`, ["18", "36", "0.01", "9"], 1, "The savepoint kept the doubling, discarded the 0.01."],
  ['o', `CREATE TABLE stock (sku VARCHAR(5) PRIMARY KEY, qty INT NOT NULL CHECK (qty >= 0));
INSERT INTO stock VALUES ('A', 1);
START TRANSACTION;
UPDATE stock SET qty = qty - 1 WHERE sku = 'A' AND qty >= 1;
UPDATE stock SET qty = qty - 1 WHERE sku = 'A' AND qty >= 1;
COMMIT;
SELECT qty FROM stock;`, ["0", "-1", "1", "Error"], 0, "The guard in WHERE makes the second decrement affect 0 rows: the invariant holds."],
  ['o', `CREATE TABLE log (msg VARCHAR(10));
START TRANSACTION;
INSERT INTO log VALUES ('a');
SAVEPOINT s1;
INSERT INTO log VALUES ('b');
SAVEPOINT s2;
INSERT INTO log VALUES ('c');
ROLLBACK TO SAVEPOINT s1;
COMMIT;
SELECT COUNT(*) FROM log;`, ["1", "2", "3", "0"], 0, "Rolling back to s1 also discards everything after s2."],
  ['o', `CREATE TABLE t (x INT);
INSERT INTO t VALUES (1);
INSERT INTO t VALUES (2);
SELECT COUNT(*) FROM t;`, ["2", "0", "1", "NULL"], 0, "With autocommit each statement is its own committed transaction."],
  ['o', `START TRANSACTION;
INSERT INTO orders VALUES (109, 6, '2025-09-01 09:00:00', 'pending');
INSERT INTO order_items VALUES (109, 7, 2, 18.00);
COMMIT;
SELECT o.status, SUM(oi.qty) FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE o.id = 109 GROUP BY o.status;`, ["pending, 2", "pending, 1", "(no rows)", "paid, 2"], 0, "Order header and lines inserted atomically."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal DECIMAL(10,2) NOT NULL);
INSERT INTO acct VALUES (1, 100), (2, 50);
START TRANSACTION;
UPDATE acct SET bal = bal - 120 WHERE id = 1 AND bal >= 120;
-- 0 rows affected: insufficient funds, so the application rolls back
ROLLBACK;
SELECT bal FROM acct ORDER BY id;`, ["100 | 50", "-20 | 170", "100 | 170", "-20 | 50"], 0, "The guarded debit matched no row; the application saw 0 affected rows and rolled back the whole transfer."],
  ['o', `START TRANSACTION;
DELETE FROM order_items WHERE order_id = 104;
DELETE FROM orders WHERE id = 104;
COMMIT;
SELECT (SELECT COUNT(*) FROM orders), (SELECT COUNT(*) FROM order_items);`, ["7, 13", "8, 14", "7, 14", "8, 13"], 0, "Child rows then parent, committed together."],
  ['t', "Explain each letter of ACID with an InnoDB example.", "Atomicity: a transfer debits and credits in one transaction; on error or crash, InnoDB uses undo logs to roll back partial changes. Consistency: constraints (PK, FK, CHECK, NOT NULL) and application invariants hold before and after each transaction. Isolation: concurrent transactions are separated according to the isolation level, using MVCC snapshots and locks (REPEATABLE READ by default). Durability: at COMMIT, InnoDB writes and flushes the redo log, so the change survives a crash and is reapplied during recovery."],
  ['t', "What is autocommit and why can it cause subtle bugs?", "With autocommit = 1, every statement commits immediately. Multi-step operations written as separate statements (check balance, then debit, then credit) are not atomic: a crash or error between steps leaves partial changes, and other sessions can interleave.\nGroup related statements in START TRANSACTION … COMMIT. Conversely, drivers that disable autocommit (JDBC setAutoCommit(false), Python DB-API by default) leave transactions open until commit, holding locks and growing undo if the code forgets to commit."],
  ['t', "How does InnoDB achieve durability and crash recovery?", "Changes are made to pages in the buffer pool and described in the redo log (write-ahead log). At COMMIT, the redo log records are written and fsynced (with innodb_flush_log_at_trx_commit = 1); dirty data pages are flushed later in the background.\nAfter a crash, InnoDB replays the redo log from the last checkpoint to reapply committed changes, then uses undo logs to roll back transactions that were not committed. The doublewrite buffer protects against torn page writes. sync_binlog = 1 makes the binary log equally durable for replication."],
  ['t', "What are savepoints, and when are they useful?", "SAVEPOINT name marks a point inside a transaction; ROLLBACK TO SAVEPOINT name undoes work done after it while keeping earlier work and the transaction open; RELEASE SAVEPOINT removes it.\nUseful for: trying an optional step and undoing it on failure without abandoning the whole unit (e.g. batch import continuing past bad rows), nested transaction emulation in frameworks (Spring NESTED propagation, SQLAlchemy begin_nested) and retrying a sub-step."],
  ['t', "Why are long-running transactions harmful in InnoDB?", "They hold row locks until they end, blocking writers; they keep old read views alive, so the purge thread cannot remove old row versions and the undo history (history list length) grows, slowing every read that must walk version chains; they can make replication lag (huge transactions apply at once on replicas) and take long to roll back.\nKeep transactions to the database work only, avoid user think time or remote calls inside them, and batch large jobs."],
  ['t', "What does MySQL do when a statement inside a transaction fails, and what should application code do?", "For most errors (duplicate key, constraint violation, lock wait timeout by default), InnoDB rolls back only the failing statement and leaves the transaction open with earlier changes intact. Deadlocks are different: InnoDB rolls back the whole transaction of the victim.\nApplication code should treat any error as ‘roll back the whole unit’ unless it explicitly handles it (e.g. with savepoints), and retry transactions that failed due to deadlocks or lock timeouts, which is safe if the transaction is idempotent."],
  ['t', "How does the ‘C’ in ACID differ from the ‘C’ in CAP?", "ACID consistency means each transaction preserves the database’s integrity rules (constraints, invariants): a valid state goes to a valid state. CAP consistency (linearizability) is about distributed replicas: every read sees the most recent write, as if there were one copy.\nA single MySQL server is ACID-consistent; a primary with asynchronous replicas can serve stale reads from replicas, which is a CAP-consistency issue, not an ACID one."],
  ['t', "Why is DDL inside a transaction dangerous in MySQL, and how do migration tools cope?", "MySQL implicitly commits before and after DDL, so an ALTER TABLE in the middle of a transaction commits the earlier statements and cannot be rolled back with the rest. A migration that fails after some DDL leaves the schema half-changed.\nTools keep one DDL per migration step, record progress in a history table, require explicit rollback scripts or forward fixes, and make steps idempotent (IF NOT EXISTS) so reruns are safe. MySQL 8’s atomic DDL guarantees a single DDL statement either completes or not, but not multi-statement atomicity."],
  ['t', "How would you implement a reliable money transfer in SQL?", "START TRANSACTION; lock both rows in a consistent order (SELECT … FROM accounts WHERE id IN (a, b) ORDER BY id FOR UPDATE) to avoid deadlocks; check the balance; UPDATE debit WHERE id = a AND balance >= amount and verify one row was affected; UPDATE credit; INSERT a ledger entry; COMMIT.\nOn any error ROLLBACK; on deadlock or lock timeout retry. Make the operation idempotent with a unique transfer id so a retry after an unknown outcome does not double-pay."],
  ['t', "What is the difference between the InnoDB redo log, undo log and the binary log?", "Redo log: InnoDB-internal write-ahead log of physical page changes, used for crash recovery (durability). Undo log: before-images of changed rows, used for rollback and to build older row versions for MVCC consistent reads.\nBinary log: server-level logical log of committed changes (row or statement events) in commit order, used for replication and point-in-time recovery. InnoDB and the binlog are kept consistent by an internal two-phase commit."],
  ['c', "Atomic transfer", "In the extra table `acct`, transfer **40** from account 1 to account 2 inside a transaction, then return `id, bal` ordered by id.", `SELECT id, bal FROM acct ORDER BY id;`, `CREATE TABLE acct (id INT PRIMARY KEY, bal DECIMAL(10,2) NOT NULL);
INSERT INTO acct VALUES (1, 100), (2, 50);`, `START TRANSACTION;
UPDATE acct SET bal = bal - 40 WHERE id = 1;
UPDATE acct SET bal = bal + 40 WHERE id = 2;
COMMIT;
SELECT id, bal FROM acct ORDER BY id;`, true],
  ['c', "Partial rollback", "In one transaction: insert order **109** for customer 6 (status 'pending', any date), set a savepoint, insert a line `(109, 1, 1, 499)`, **roll back to the savepoint**, insert a line `(109, 7, 1, 18)`, commit. Return the `product_id`s of order 109.", `SELECT product_id FROM order_items WHERE order_id = 109;`, '', `START TRANSACTION;
INSERT INTO orders VALUES (109, 6, '2025-09-01 09:00:00', 'pending');
SAVEPOINT before_lines;
INSERT INTO order_items VALUES (109, 1, 1, 499);
ROLLBACK TO SAVEPOINT before_lines;
INSERT INTO order_items VALUES (109, 7, 1, 18);
COMMIT;
SELECT product_id FROM order_items WHERE order_id = 109;`],
  ['c', "Guarded decrement", "The extra `stock` table has SKU 'A' with qty 2. Inside a transaction, try to take **3** units with a guarded `UPDATE … WHERE qty >= 3`, then take **2** units the same way, commit, and return the final `qty`.", `SELECT qty FROM stock WHERE sku = 'A';`, `CREATE TABLE stock (sku VARCHAR(5) PRIMARY KEY, qty INT NOT NULL);
INSERT INTO stock VALUES ('A', 2);`, `START TRANSACTION;
UPDATE stock SET qty = qty - 3 WHERE sku = 'A' AND qty >= 3;
UPDATE stock SET qty = qty - 2 WHERE sku = 'A' AND qty >= 2;
COMMIT;
SELECT qty FROM stock WHERE sku = 'A';`],
],

'isolation-levels': [
  ['m', "InnoDB’s default isolation level is…", ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"], 2, "PostgreSQL, Oracle and SQL Server default to READ COMMITTED."],
  ['m', "A **dirty read** is…", ["Reading deleted rows", "Reading another transaction’s uncommitted changes", "Reading old data", "Reading twice"], 1, "Only possible in READ UNCOMMITTED."],
  ['m', "A **non-repeatable read** is…", ["A failed read", "Reading the same row twice in a transaction and getting different committed values", "A dirty read", "A phantom"], 1, "Prevented by REPEATABLE READ."],
  ['m', "A **phantom read** is…", ["A row disappearing due to rollback", "Re-running a range query and seeing new rows inserted (and committed) by others", "Reading NULLs", "Reading indexes"], 1, "Rows appear in a range."],
  ['m', "Which anomaly does READ COMMITTED still allow?", ["Dirty reads", "Non-repeatable reads and phantoms", "None", "Only dirty writes"], 1, "Each statement sees the latest committed data."],
  ['m', "In InnoDB REPEATABLE READ, plain SELECTs read from…", ["The latest committed data each time", "A consistent snapshot taken at the first read of the transaction", "Uncommitted data", "Disk only"], 1, "MVCC snapshot."],
  ['m', "Does InnoDB REPEATABLE READ prevent phantoms?", ["Never", "For consistent (snapshot) reads yes; for locking reads, next-key locks block inserts into the scanned range", "Only in SERIALIZABLE", "Only with indexes"], 1, "Stronger than the SQL standard requires for RR."],
  ['m', "SERIALIZABLE in InnoDB…", ["Is the same as RR", "Turns plain SELECTs into locking reads (LOCK IN SHARE MODE) when autocommit is off", "Disables MVCC writes", "Is not supported"], 1, "More locking, less concurrency."],
  ['m', "How do you set the isolation level for the next transaction?", ["SET ISOLATION = 'RR'", "SET TRANSACTION ISOLATION LEVEL READ COMMITTED", "START ISOLATION", "ALTER TABLE"], 1, "Or SET SESSION TRANSACTION … for the session."],
  ['m', "A **lost update** happens when…", ["A row is deleted", "Two transactions read a value and both write back changes based on it; one overwrites the other", "A commit fails", "A dirty read occurs"], 1, "Prevent with SELECT … FOR UPDATE or atomic UPDATE x = x + 1."],
  ['m', "Write skew is…", ["Clock drift", "Two transactions read overlapping data, write different rows, and together violate an invariant", "A dirty write", "Replication lag"], 1, "e.g. two doctors both leave on-call."],
  ['m', "Which level prevents write skew in InnoDB without extra locking reads?", ["READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE", "None of them"], 2, "Or use SELECT … FOR UPDATE on the rows the decision depends on."],
  ['m', "Why do some teams switch InnoDB to READ COMMITTED?", ["It is safer", "Fewer gap locks (less locking contention and fewer deadlocks), each statement sees fresh data", "It is required for replication", "It is faster for all reads"], 1, "With row-based binlog."],
  ['m', "In REPEATABLE READ, an UPDATE inside the transaction…", ["Uses the snapshot", "Reads the latest committed version of the rows (a ‘current read’) and locks them", "Is not allowed", "Ignores locks"], 1, "Writes always see current data."],
  ['m', "READ UNCOMMITTED is appropriate for…", ["Banking", "Rough monitoring queries where approximate results are acceptable", "Everything", "Nothing in InnoDB"], 1, "Rarely used."],
  ['m', "The SQL standard defines isolation levels by…", ["Lock types", "Which anomalies (dirty, non-repeatable, phantom reads) they forbid", "Performance", "Index use"], 1, "Implementations differ in details."],
  ['m', "When is the REPEATABLE READ snapshot created in InnoDB?", ["At START TRANSACTION always", "At the first consistent read (or immediately with START TRANSACTION WITH CONSISTENT SNAPSHOT)", "At COMMIT", "At each statement"], 1, "Subtle but important."],
  ['m', "A reporting transaction in RR sees…", ["Changes committed during its run", "A frozen view as of its snapshot, so totals are internally consistent", "Uncommitted data", "Nothing"], 1, "Good for consistent reports (but keep them short)."],
  ['m', "PostgreSQL REPEATABLE READ differs from InnoDB because…", ["It is identical", "PostgreSQL aborts on concurrent update conflicts (serialization error) instead of updating the latest version", "PostgreSQL has no MVCC", "PostgreSQL allows dirty reads"], 1, "Different engines, same names."],
  ['m', "Which pattern avoids lost updates without raising the isolation level?", ["Read in app, write back", "UPDATE t SET qty = qty - 1 WHERE id = ? AND qty > 0 (atomic), or optimistic locking with a version column", "SELECT twice", "Use DISTINCT"], 1, "Let the database do the arithmetic."],
  ['o', `CREATE TABLE inv (sku VARCHAR(5) PRIMARY KEY, qty INT);
INSERT INTO inv VALUES ('A', 10);
-- two clients both read qty = 10, each sells 1, each writes back its computed value
UPDATE inv SET qty = 9 WHERE sku = 'A';
UPDATE inv SET qty = 9 WHERE sku = 'A';
SELECT qty FROM inv;`, ["8", "9", "10", "7"], 1, "A lost update: two sales, but the stock only dropped by one."],
  ['o', `CREATE TABLE inv (sku VARCHAR(5) PRIMARY KEY, qty INT);
INSERT INTO inv VALUES ('A', 10);
UPDATE inv SET qty = qty - 1 WHERE sku = 'A';
UPDATE inv SET qty = qty - 1 WHERE sku = 'A';
SELECT qty FROM inv;`, ["8", "9", "10", "7"], 0, "Atomic relative updates cannot lose each other’s changes."],
  ['o', `CREATE TABLE doc (id INT PRIMARY KEY, body VARCHAR(20), version INT);
INSERT INTO doc VALUES (1, 'v1', 1);
-- client A and B both loaded version 1
UPDATE doc SET body = 'A edit', version = version + 1 WHERE id = 1 AND version = 1;
UPDATE doc SET body = 'B edit', version = version + 1 WHERE id = 1 AND version = 1;
SELECT body, version FROM doc;`, ["A edit, 2", "B edit, 2", "B edit, 3", "v1, 1"], 0, "Optimistic locking: B’s update matches 0 rows, so the app knows to reload and retry."],
  ['o', `CREATE TABLE oncall (doctor VARCHAR(5) PRIMARY KEY, on_call INT);
INSERT INTO oncall VALUES ('ann', 1), ('bob', 1);
-- both doctors check 'at least 2 on call' in their own snapshots, then each leaves
UPDATE oncall SET on_call = 0 WHERE doctor = 'ann';
UPDATE oncall SET on_call = 0 WHERE doctor = 'bob';
SELECT SUM(on_call) FROM oncall;`, ["0", "1", "2", "NULL"], 0, "Write skew: each change was fine alone, together they break the rule ‘at least one on call’."],
  ['o', `CREATE TABLE snap (id INT PRIMARY KEY, v INT);
INSERT INTO snap VALUES (1, 10);
START TRANSACTION;
SELECT v FROM snap WHERE id = 1;
UPDATE snap SET v = v + 5 WHERE id = 1;
SELECT v FROM snap WHERE id = 1;`, ["10", "15", "5", "NULL"], 1, "A transaction always sees its own changes."],
  ['o', `SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
START TRANSACTION;
SELECT COUNT(*) FROM orders WHERE status = 'paid';`, ["3", "0", "8", "Error"], 0, "The isolation level changes what concurrent sessions can make you see, not single-session results."],
  ['o', `START TRANSACTION;
SELECT qty FROM order_items WHERE order_id = 105 AND product_id = 7 FOR UPDATE;`, ["4", "1", "(no rows)", "Error"], 0, "A locking read returns the latest committed version and locks the row (other sessions would wait)."],
  ['o', `CREATE TABLE hist (t INT, stmt VARCHAR(30));
INSERT INTO hist VALUES (1, 'T1 reads x = 10'), (2, 'T2 writes x = 20, commits'), (3, 'T1 reads x again');
SELECT COUNT(*) FROM hist WHERE stmt LIKE 'T1 reads%';`, ["1", "2", "3", "0"], 1, "The classic non-repeatable read schedule: in RR the second read still returns 10, in RC it returns 20."],
  ['o', `CREATE TABLE room (id INT PRIMARY KEY, booked INT);
INSERT INTO room VALUES (1, 0);
UPDATE room SET booked = 1 WHERE id = 1 AND booked = 0;
UPDATE room SET booked = 1 WHERE id = 1 AND booked = 0;
SELECT booked FROM room;`, ["1", "2", "0", "NULL"], 0, "The conditional UPDATE is a compare-and-set: only the first booking succeeds (the second affects 0 rows)."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal INT);
INSERT INTO acct VALUES (1, 100), (2, 100);
START TRANSACTION;
SELECT SUM(bal) FROM acct;
UPDATE acct SET bal = bal - 30 WHERE id = 1;
UPDATE acct SET bal = bal + 30 WHERE id = 2;
COMMIT;
SELECT SUM(bal) FROM acct;`, ["200", "170", "230", "140"], 0, "A transfer preserves the total; isolation stops readers from seeing the intermediate 170."],
  ['o', `CREATE TABLE seats (id INT PRIMARY KEY, taken INT DEFAULT 0);
INSERT INTO seats (id) VALUES (1), (2), (3);
START TRANSACTION;
SELECT id FROM seats WHERE taken = 0 ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;`, ["1", "2", "3", "(no rows)"], 0, "SKIP LOCKED lets concurrent workers grab different free rows (a queue pattern); alone, you get the first."],
  ['o', `CREATE TABLE stock (sku VARCHAR(5) PRIMARY KEY, qty INT);
INSERT INTO stock VALUES ('A', 1);
START TRANSACTION;
SELECT qty FROM stock WHERE sku = 'A' FOR UPDATE;
UPDATE stock SET qty = qty - 1 WHERE sku = 'A';
COMMIT;
SELECT qty FROM stock;`, ["0", "1", "-1", "NULL"], 0, "Read with FOR UPDATE, then write: the pessimistic pattern that prevents lost updates."],
  ['t', "Describe the four standard isolation levels and the anomalies each allows.", "READ UNCOMMITTED: allows dirty reads, non-repeatable reads and phantoms. READ COMMITTED: no dirty reads; allows non-repeatable reads and phantoms (each statement sees the latest committed data). REPEATABLE READ: no dirty or non-repeatable reads; the standard allows phantoms (InnoDB largely prevents them). SERIALIZABLE: equivalent to some serial order; no anomalies.\nStronger levels mean more locking or more aborts and less concurrency. InnoDB defaults to REPEATABLE READ."],
  ['t', "How does InnoDB implement REPEATABLE READ for plain SELECTs versus UPDATEs?", "Plain SELECTs are consistent reads: at the first read the transaction creates a read view, and every later SELECT sees rows as of that snapshot, reconstructing older versions from undo logs, without taking locks.\nUPDATE, DELETE and SELECT … FOR UPDATE/SHARE are current reads: they read the latest committed version and lock the rows (with next-key locks on scanned ranges). So in RR a SELECT can show an old value while an UPDATE in the same transaction acts on the newest one, a subtle source of bugs if you compute in the app."],
  ['t', "What is a lost update and what are three ways to prevent it in MySQL?", "Two transactions read the same value, compute new values in the application and write them back; the second write overwrites the first, losing it. Example: two sales both read stock 10 and both write 9.\nPrevent with: atomic SQL arithmetic (UPDATE stock SET qty = qty - 1 WHERE … AND qty > 0); pessimistic locking (SELECT … FOR UPDATE before computing, then UPDATE in the same transaction); or optimistic locking (version column: UPDATE … SET …, version = version + 1 WHERE id = ? AND version = ?, retry when 0 rows are affected)."],
  ['t', "Explain write skew with an example and how to prevent it.", "Two transactions read an overlapping set of rows, each checks an invariant that holds in its snapshot, and each updates a different row. Neither conflicts directly, yet together they break the invariant: two doctors each see ‘2 on call’ and each goes off call, leaving 0.\nPrevent by locking the rows the decision depends on (SELECT … FOR UPDATE on all on-call doctors of the shift), by materializing the conflict (a shift row both must update), or by SERIALIZABLE isolation. Snapshot-based RR alone does not prevent it."],
  ['t', "When would you choose READ COMMITTED over REPEATABLE READ in MySQL?", "READ COMMITTED takes fewer gap locks (mostly record locks), which reduces lock contention and deadlocks for write-heavy workloads with range updates; each statement sees the latest data, which matches many applications’ expectations and other databases’ defaults; and purge can proceed sooner.\nRequirements: row-based binary logging (binlog_format = ROW) for safe replication. Stay with RR when you need multi-statement consistent snapshots (reports) or rely on gap locking to prevent phantoms."],
  ['t', "What is optimistic locking and when is it a better fit than SELECT … FOR UPDATE?", "Optimistic locking does not lock during the user’s work. Each row has a version (or updated_at); the update includes WHERE version = <version read>, increments it, and the application checks the affected row count. Zero rows means someone else changed it: reload, merge or report a conflict.\nIt fits long ‘think time’ edits (web forms) and low-conflict workloads, because no locks are held across requests. Pessimistic locking fits short, high-contention critical sections inside one transaction (inventory, seat booking)."],
  ['t', "Why do two databases with the ‘same’ isolation level behave differently?", "The SQL standard defines levels by forbidden phenomena, but engines implement them differently: InnoDB RR uses a transaction-wide snapshot for reads but current reads for writes, and gap locks reduce phantoms; PostgreSQL RR is true snapshot isolation that aborts on concurrent updates of the same row; SQL Server RR uses locks unless snapshot isolation is enabled; Oracle has no RR (READ COMMITTED and SERIALIZABLE as snapshot isolation).\nPortable applications must not rely on details; test concurrency behaviour on the real engine."],
  ['t', "How does SELECT … FOR UPDATE SKIP LOCKED help build a job queue?", "Workers run START TRANSACTION; SELECT id FROM jobs WHERE status = 'ready' ORDER BY id LIMIT 10 FOR UPDATE SKIP LOCKED; mark them taken; COMMIT. SKIP LOCKED skips rows already locked by other workers instead of waiting, so workers pick different jobs concurrently without blocking each other.\nNOWAIT instead fails immediately if a row is locked. Index the filter/order columns so the locking read touches few rows."],
  ['t', "What consistency do you get from a long report in REPEATABLE READ vs READ COMMITTED?", "In RR, all SELECTs in the transaction see one snapshot, so totals, details and cross-checks are mutually consistent even if writes happen meanwhile. In RC, each statement sees newer data, so a report made of several queries may mix states (sum of details ≠ header total).\nIn RR the cost is that the old snapshot keeps undo history alive; run reports on a replica or keep them short. START TRANSACTION WITH CONSISTENT SNAPSHOT starts the snapshot immediately (also used by mysqldump --single-transaction)."],
  ['t', "Explain the difference between a consistent read and a current read in InnoDB.", "A consistent read (plain SELECT in RR or RC) reads rows from a snapshot (read view), building older versions from undo logs if needed, and takes no locks; writers do not block it.\nA current read (UPDATE, DELETE, INSERT … SELECT’s target checks, SELECT … FOR UPDATE / FOR SHARE) reads the latest committed version and takes locks. Mixing them (read with SELECT, then update based on it) can act on data the snapshot did not show; use locking reads or atomic statements for read-then-write logic."],
  ['c', "Atomic stock decrement", "The extra table `inv` has SKU 'A' with qty 1. Two customers try to buy one each. Write the two purchases as **guarded atomic updates** (so stock never goes negative), then return the final `qty`.", `UPDATE inv SET qty = qty - 1 WHERE sku = 'A';
UPDATE inv SET qty = qty - 1 WHERE sku = 'A';
SELECT qty FROM inv;`, `CREATE TABLE inv (sku VARCHAR(5) PRIMARY KEY, qty INT);
INSERT INTO inv VALUES ('A', 1);`, `UPDATE inv SET qty = qty - 1 WHERE sku = 'A' AND qty >= 1;
UPDATE inv SET qty = qty - 1 WHERE sku = 'A' AND qty >= 1;
SELECT qty FROM inv;`],
  ['c', "Optimistic locking", "The extra table `doc(id, body, version)` has version 1. Apply user A’s edit 'A' **only if the version is still 1**, then apply user B’s stale edit 'B' with the same check, and return `body, version`.", `UPDATE doc SET body = 'A' WHERE id = 1;
UPDATE doc SET body = 'B' WHERE id = 1;
SELECT body, version FROM doc;`, `CREATE TABLE doc (id INT PRIMARY KEY, body VARCHAR(20), version INT);
INSERT INTO doc VALUES (1, 'original', 1);`, `UPDATE doc SET body = 'A', version = version + 1 WHERE id = 1 AND version = 1;
UPDATE doc SET body = 'B', version = version + 1 WHERE id = 1 AND version = 1;
SELECT body, version FROM doc;`],
  ['c', "Claim a free seat", "The extra `seats` table has some taken seats. In a transaction, claim the **lowest-numbered free seat** for booking 'X' (set `taken_by`), commit, and return all seats `id, taken_by` ordered by id.", `SELECT id, taken_by FROM seats ORDER BY id;`, `CREATE TABLE seats (id INT PRIMARY KEY, taken_by VARCHAR(5));
INSERT INTO seats VALUES (1, 'P'), (2, NULL), (3, NULL), (4, 'Q');`, `START TRANSACTION;
UPDATE seats SET taken_by = 'X'
WHERE id = (SELECT id FROM (SELECT MIN(id) AS id FROM seats WHERE taken_by IS NULL) s);
COMMIT;
SELECT id, taken_by FROM seats ORDER BY id;`, true],
],

'locking-deadlocks': [
  ['m', "InnoDB locks are taken at which granularity for row operations?", ["Table only", "Row (index record) level, plus gap locks", "Page level", "Database level"], 1, "Row-level locking enables high concurrency."],
  ['m', "A shared (S) lock allows…", ["Writing", "Other transactions to also take S locks (read), but not X locks", "Nothing", "Only deletes"], 1, "S is compatible with S."],
  ['m', "An exclusive (X) lock…", ["Allows other readers to lock", "Conflicts with any other S or X lock on the same row", "Is only for tables", "Is released per statement"], 1, "Held until commit or rollback."],
  ['m', "`SELECT … FOR UPDATE` takes…", ["No locks", "Exclusive locks on the rows read", "Shared locks", "A table lock"], 1, "Use it before read-then-write logic."],
  ['m', "`SELECT … FOR SHARE` (LOCK IN SHARE MODE) takes…", ["Exclusive locks", "Shared locks: others can read-lock but not modify", "No locks", "Gap locks only"], 1, "Ensures the row does not change until you commit."],
  ['m', "A **gap lock** locks…", ["A row", "The gap between index records, preventing inserts into it", "A page", "A table"], 1, "Used to prevent phantoms in RR."],
  ['m', "A **next-key lock** is…", ["A lock on the next row only", "A record lock plus the gap before it", "A table lock", "A metadata lock"], 1, "InnoDB’s default for range scans in RR."],
  ['m', "Why does an UPDATE without a usable index lock a lot?", ["It does not", "InnoDB locks every index record it scans, so a full scan locks the whole table’s rows", "Indexes cause locks", "Only in READ COMMITTED"], 1, "Index your WHERE columns."],
  ['m', "A deadlock is…", ["A slow query", "Two (or more) transactions each waiting for a lock the other holds", "A crashed server", "A lock timeout"], 1, "A cycle in the wait-for graph."],
  ['m', "How does InnoDB handle a deadlock?", ["Waits forever", "Detects it and rolls back one transaction (the victim) with error 1213", "Crashes", "Commits both"], 1, "The application should retry."],
  ['m', "Error 1205 (Lock wait timeout exceeded) means…", ["A deadlock", "A statement waited longer than innodb_lock_wait_timeout (default 50 s)", "A syntax error", "A crash"], 1, "By default only the statement is rolled back."],
  ['m', "Best way to reduce deadlocks?", ["Disable locks", "Access rows/tables in a consistent order, keep transactions short, index properly", "Use bigger servers", "Use MyISAM"], 1, "Plus retry logic."],
  ['m', "Where can you see the most recent deadlock?", ["SHOW TABLES", "SHOW ENGINE INNODB STATUS (LATEST DETECTED DEADLOCK) or innodb_print_all_deadlocks", "EXPLAIN", "information_schema.COLUMNS"], 1, "performance_schema.data_locks shows current locks."],
  ['m', "Insert intention locks are…", ["Table locks", "Gap locks set by INSERT that do not conflict with each other for different positions in the same gap", "Exclusive locks", "Read locks"], 1, "Concurrent inserts into a gap can proceed."],
  ['m', "Metadata locks (MDL) are taken by…", ["Only DDL", "Every statement on a table; DDL needs an exclusive MDL and waits for open transactions on the table", "Only SELECT", "Nothing"], 1, "A long transaction can block an ALTER TABLE, which then blocks everyone."],
  ['m', "NOWAIT on a locking read…", ["Waits longer", "Fails immediately if the row is locked", "Skips locked rows", "Disables locks"], 1, "SKIP LOCKED skips them instead."],
  ['m', "Are plain SELECTs blocked by row locks in InnoDB (RR/RC)?", ["Yes", "No: they read a snapshot via MVCC", "Only for updated rows", "Only in RC"], 1, "Readers do not block writers and vice versa."],
  ['m', "A unique-key check during INSERT may take…", ["No locks", "A shared lock on the duplicate key record (which can contribute to deadlocks)", "A table lock", "A metadata lock only"], 1, "Common in concurrent upserts."],
  ['m', "LOCK TABLES in InnoDB applications is…", ["Recommended", "Rarely needed; it serializes access and interacts poorly with transactions", "Required for writes", "The default"], 1, "Prefer row locks."],
  ['m', "Which statement order avoids a deadlock between two transfers A→B and B→A?", ["Lock the debit account first", "Lock both accounts in ascending id order regardless of direction", "Lock randomly", "Never lock"], 1, "Global ordering breaks cycles."],
  ['o', `CREATE TABLE waits (waiter VARCHAR(3), holder VARCHAR(3));
INSERT INTO waits VALUES ('T1', 'T2'), ('T2', 'T1');
SELECT COUNT(*) FROM waits a JOIN waits b ON a.holder = b.waiter AND b.holder = a.waiter;`, ["0", "1", "2", "4"], 2, "Each edge of the 2-cycle finds its partner: a deadlock between T1 and T2."],
  ['o', `CREATE TABLE waits (waiter VARCHAR(3), holder VARCHAR(3));
INSERT INTO waits VALUES ('T1', 'T2'), ('T2', 'T3'), ('T3', 'T1'), ('T4', 'T1');
WITH RECURSIVE chain AS (
  SELECT waiter AS start, holder, 1 AS len FROM waits
  UNION ALL
  SELECT c.start, w.holder, c.len + 1 FROM chain c JOIN waits w ON w.waiter = c.holder WHERE c.len < 5
)
SELECT DISTINCT start FROM chain WHERE holder = start ORDER BY start;`, ["T1 | T2 | T3", "T1 | T2 | T3 | T4", "T4", "(no rows)"], 0, "A wait-for cycle T1 → T2 → T3 → T1. T4 waits but is not part of the cycle."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal INT);
INSERT INTO acct VALUES (1, 100), (2, 100);
START TRANSACTION;
SELECT id FROM acct WHERE id IN (2, 1) ORDER BY id FOR UPDATE;`, ["1 | 2", "2 | 1", "1", "2"], 0, "Locking both accounts in a fixed order (by id) avoids deadlocks between opposite transfers."],
  ['o', `CREATE TABLE locks (trx VARCHAR(3), row_id INT, mode CHAR(1));
INSERT INTO locks VALUES ('T1', 5, 'S'), ('T2', 5, 'S');
SELECT COUNT(DISTINCT trx) FROM locks WHERE row_id = 5 AND mode = 'S';`, ["1", "2", "0", "Error"], 1, "Shared locks are compatible: both transactions hold S on row 5."],
  ['o', `CREATE TABLE compat (a CHAR(1), b CHAR(1), ok INT);
INSERT INTO compat VALUES ('S','S',1), ('S','X',0), ('X','S',0), ('X','X',0);
SELECT SUM(ok) FROM compat;`, ["1", "2", "3", "0"], 0, "The lock compatibility matrix: only S–S is compatible."],
  ['o', `SELECT COUNT(*) FROM orders WHERE customer_id = 1;`, ["3", "8", "1", "0"], 0, "With an index on customer_id, UPDATE … WHERE customer_id = 1 locks these 3 rows (plus gaps), not all 8."],
  ['o', `CREATE TABLE idx_keys (k INT PRIMARY KEY);
INSERT INTO idx_keys VALUES (10), (20), (30);
SELECT MIN(k) FROM idx_keys WHERE k > 15;`, ["20", "10", "30", "15"], 0, "An insert of 15 targets the gap (10, 20): a next-key lock on 20 (record + preceding gap) would block it."],
  ['o', `CREATE TABLE jobs (id INT PRIMARY KEY, status VARCHAR(10));
INSERT INTO jobs VALUES (1, 'ready'), (2, 'ready'), (3, 'done');
START TRANSACTION;
SELECT id FROM jobs WHERE status = 'ready' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
UPDATE jobs SET status = 'taken' WHERE id = 1;
COMMIT;
SELECT COUNT(*) FROM jobs WHERE status = 'ready';`, ["1", "2", "0", "3"], 0, "A worker claimed job 1; job 2 is still available for others."],
  ['o', `CREATE TABLE acct (id INT PRIMARY KEY, bal INT);
INSERT INTO acct VALUES (1, 100), (2, 100);
START TRANSACTION;
SELECT bal FROM acct WHERE id = 1 FOR UPDATE;
UPDATE acct SET bal = bal - 10 WHERE id = 1;
UPDATE acct SET bal = bal + 10 WHERE id = 2;
COMMIT;
SELECT bal FROM acct ORDER BY id;`, ["90 | 110", "100 | 100", "110 | 90", "90 | 100"], 0, "Pessimistic lock, then the transfer."],
  ['o', `CREATE TABLE waits (waiter VARCHAR(3), holder VARCHAR(3));
INSERT INTO waits VALUES ('T1', 'T2'), ('T3', 'T2');
SELECT COUNT(*) FROM waits a JOIN waits b ON a.holder = b.waiter AND b.holder = a.waiter;`, ["0", "1", "2", "3"], 0, "Two transactions waiting on T2 is lock contention, not a deadlock: no cycle."],
  ['o', `CREATE TABLE t (id INT PRIMARY KEY, v INT);
INSERT INTO t VALUES (1, 1), (2, 2), (3, 3);
START TRANSACTION;
UPDATE t SET v = v * 10 WHERE id >= 2;
ROLLBACK;
SELECT SUM(v) FROM t;`, ["6", "51", "60", "0"], 0, "Rollback releases the locks and restores the rows."],
  ['o', `CREATE TABLE retries (attempt INT, outcome VARCHAR(10));
INSERT INTO retries VALUES (1, 'deadlock'), (2, 'deadlock'), (3, 'committed');
SELECT MAX(attempt) FROM retries WHERE outcome = 'committed';`, ["1", "2", "3", "NULL"], 2, "Retry logic: a deadlock victim is rolled back entirely, so rerunning the whole transaction is safe."],
  ['t', "Explain record, gap and next-key locks in InnoDB with an example.", "A record lock locks an index entry. A gap lock locks the open interval between two index entries, preventing inserts there (gap locks of different transactions do not conflict with each other). A next-key lock = record lock + gap lock on the gap before that record.\nExample (RR): keys 10, 20, 30; SELECT … WHERE k BETWEEN 15 AND 25 FOR UPDATE locks next-key ranges (10, 20] and (20, 30], so another transaction cannot insert 18 or 22 until commit, preventing phantoms. Unique-key equality lookups lock only the record."],
  ['t', "What is a deadlock, how does InnoDB resolve it, and how should applications respond?", "A deadlock is a cycle of transactions each waiting for a lock held by the next, e.g. T1 locks row A then wants B while T2 locks B then wants A. InnoDB’s deadlock detector finds the cycle immediately and rolls back the transaction with the least work (fewest modified rows), returning error 1213 to it.\nApplications should catch it and retry the whole transaction (a few times with backoff), and keep transactions idempotent so retries are safe. Persistent deadlocks indicate a design issue."],
  ['t', "List practical techniques to reduce deadlocks.", "Lock resources in a consistent global order (e.g. ascending primary key); keep transactions short and avoid user interaction inside them; index the columns used in UPDATE/DELETE WHERE clauses so fewer rows and gaps are locked; avoid large range locks (READ COMMITTED reduces gap locks); do fewer rows per transaction (batching); lock up front with SELECT … FOR UPDATE when you will write; and for hot rows, redesign (queues, sharded counters).\nMonitor with innodb_print_all_deadlocks to see recurring patterns."],
  ['t', "Why can an UPDATE with an unindexed WHERE clause block the whole table in InnoDB?", "InnoDB locks the index records it examines, not only those it changes. Without a usable index, the UPDATE scans the clustered index and takes next-key locks on every row and gap it passes (in RR), even rows that do not match.\nOther transactions trying to update any row, or insert anywhere, wait until the first commits. Adding an index on the filter columns limits locking to the matching range."],
  ['t', "What are metadata locks and how can they cause outages during schema changes?", "Every statement takes a shared metadata lock (MDL) on the tables it uses, held until the transaction ends. DDL like ALTER TABLE needs an exclusive MDL, so it waits for all open transactions that touched the table, including idle ones that forgot to commit.\nWhile the ALTER waits, new statements on the table queue behind it (they cannot get a shared MDL ahead of the pending exclusive one), effectively blocking the table. Mitigations: kill long idle transactions, set lock_wait_timeout low for DDL sessions, and use online schema change tools."],
  ['t', "Compare pessimistic locking (SELECT … FOR UPDATE) with optimistic locking.", "Pessimistic: lock rows when reading, so no one else can modify them until you commit. Simple correctness for short critical sections with real contention (inventory, balances), at the cost of waiting, potential deadlocks and holding locks while the transaction runs.\nOptimistic: no locks while working; detect conflicts at write time with a version check and retry. Better for long user edits and low contention, but needs retry or merge logic and can starve under heavy contention."],
  ['t', "How do you diagnose a lock wait problem in MySQL 8?", "performance_schema.data_locks and data_lock_waits (or sys.innodb_lock_waits) show who holds which locks and who waits, with the blocking statement and thread. information_schema.INNODB_TRX lists open transactions and their age. SHOW ENGINE INNODB STATUS shows transactions, lock waits and the latest deadlock.\nTypical findings: a long-running or idle transaction holding locks, an unindexed UPDATE, or a hot row. Fix the code; killing the blocker is a short-term relief."],
  ['t', "Explain SKIP LOCKED and NOWAIT and give use cases.", "Both modify locking reads (FOR UPDATE / FOR SHARE). NOWAIT returns an error immediately if a requested row is locked, instead of waiting: useful for UI actions that should fail fast (‘this seat is being booked’). SKIP LOCKED silently omits locked rows from the result: ideal for job queues and ticket allocation where workers just need any available row.\nBoth give non-deterministic results by design; do not use them where you need a consistent view."],
  ['t', "Why can concurrent INSERT … ON DUPLICATE KEY UPDATE statements deadlock?", "An insert that hits a duplicate key first takes a shared next-key lock on the existing record to check it, then needs an exclusive lock to update it. Two sessions upserting the same key can both acquire the shared lock and then each wait for the other to release it to get the exclusive lock: a deadlock.\nMitigations: retry on deadlock, reduce concurrency on the same keys (queue or partition work by key), or lock first with SELECT … FOR UPDATE on the key in a consistent order."],
  ['t', "What is lock escalation, and does InnoDB do it?", "Some databases (SQL Server) convert many row locks into a table lock to save memory when a transaction holds too many, which can suddenly block other users. InnoDB does not escalate: lock information is stored compactly per page in bitmaps, so millions of row locks are possible.\nHowever, a statement that scans a whole table still locks every examined row, which has a similar effect; LOCK TABLES and DDL use table-level locking explicitly."],
  ['c', "Detect a deadlock cycle", "The extra table `waits(waiter, holder)` is a wait-for graph. Return the distinct transactions that are part of a **cycle**, ordered.", `SELECT DISTINCT waiter FROM waits ORDER BY waiter;`, `CREATE TABLE waits (waiter VARCHAR(3), holder VARCHAR(3));
INSERT INTO waits VALUES ('T1', 'T2'), ('T2', 'T3'), ('T3', 'T1'), ('T4', 'T2'), ('T5', 'T6');`, `WITH RECURSIVE chain AS (
  SELECT waiter AS start, holder, 1 AS len FROM waits
  UNION ALL
  SELECT c.start, w.holder, c.len + 1 FROM chain c JOIN waits w ON w.waiter = c.holder
  WHERE c.len < 10
)
SELECT DISTINCT start FROM chain WHERE holder = start ORDER BY start;`, true],
  ['c', "Lock in a consistent order", "Write the transfer of **25 from account 2 to account 1** in the extra `acct` table: lock **both** rows ordered by id with `FOR UPDATE`, update them, commit, then return `id, bal` ordered by id.", `SELECT id, bal FROM acct ORDER BY id;`, `CREATE TABLE acct (id INT PRIMARY KEY, bal INT);
INSERT INTO acct VALUES (1, 100), (2, 100);`, `START TRANSACTION;
SELECT id FROM acct WHERE id IN (1, 2) ORDER BY id FOR UPDATE;
UPDATE acct SET bal = bal - 25 WHERE id = 2;
UPDATE acct SET bal = bal + 25 WHERE id = 1;
COMMIT;
SELECT id, bal FROM acct ORDER BY id;`, true],
  ['c', "Queue worker", "The extra `jobs` table holds a queue. Claim the **two oldest ready jobs** (lowest ids) for worker 'w1' by setting `status = 'taken'` and `worker = 'w1'`, then return all jobs `id, status, worker` ordered by id.", `SELECT id, status, worker FROM jobs ORDER BY id;`, `CREATE TABLE jobs (id INT PRIMARY KEY, status VARCHAR(10), worker VARCHAR(5));
INSERT INTO jobs VALUES (1, 'done', 'w0'), (2, 'ready', NULL), (3, 'ready', NULL), (4, 'ready', NULL);`, `START TRANSACTION;
UPDATE jobs SET status = 'taken', worker = 'w1'
WHERE id IN (SELECT id FROM (SELECT id FROM jobs WHERE status = 'ready' ORDER BY id LIMIT 2) x);
COMMIT;
SELECT id, status, worker FROM jobs ORDER BY id;`, true],
],

'mvcc': [
  ['m', "MVCC stands for…", ["Multi-Version Concurrency Control", "Multiple Virtual CPU Cores", "Managed View Cache Control", "Master–Value Copy Chain"], 0, "Readers see versions, not locks."],
  ['m', "The main benefit of MVCC is…", ["Smaller tables", "Readers do not block writers and writers do not block readers", "No need for indexes", "No undo logs"], 1, "Consistent reads without locks."],
  ['m', "Where does InnoDB keep old row versions?", ["In separate tables", "In undo logs, linked from the row via a roll pointer", "In the binary log", "In the redo log"], 1, "Version chains."],
  ['m', "Each InnoDB row has hidden columns…", ["None", "DB_TRX_ID (last modifying transaction) and DB_ROLL_PTR (pointer to the previous version in undo)", "created_at", "A checksum only"], 1, "Plus DB_ROW_ID if no PK."],
  ['m', "A **read view** contains…", ["The query plan", "The list of transactions active when it was created, to decide which versions are visible", "Index statistics", "Locks"], 1, "Visibility rules use it."],
  ['m', "A version created by a transaction that was still active when the read view was created is…", ["Visible", "Invisible: the reader follows the chain to an older version", "Deleted", "Locked"], 1, "Only committed-before-snapshot versions are visible."],
  ['m', "In READ COMMITTED, InnoDB creates a read view…", ["Once per transaction", "For each statement", "Never", "Per row"], 1, "So each statement sees the latest commits."],
  ['m', "In REPEATABLE READ, a read view is created…", ["Per statement", "At the first consistent read and reused for the whole transaction", "At COMMIT", "Per row"], 1, "Stable snapshot."],
  ['m', "The **purge** thread…", ["Deletes tables", "Removes undo records and delete-marked rows no longer needed by any read view", "Flushes the redo log", "Rebuilds indexes"], 1, "Blocked by old read views."],
  ['m', "History list length growing means…", ["Fast purge", "Undo is accumulating, typically due to a long-running transaction holding an old read view", "Many indexes", "Replication lag only"], 1, "Monitor it (SHOW ENGINE INNODB STATUS)."],
  ['m', "A DELETE in InnoDB initially…", ["Removes the row immediately", "Delete-marks the row; purge removes it later when no snapshot needs it", "Moves it to a trash table", "Writes nothing"], 1, "Old snapshots may still see it."],
  ['m', "An UPDATE in InnoDB…", ["Writes a new row elsewhere always", "Modifies the clustered record in place and writes the old version to undo", "Copies the table", "Is a delete + insert always"], 1, "Secondary indexes get delete-mark + insert for changed keys."],
  ['m', "Why can long-running reads slow down the whole server?", ["They lock tables", "Their old read view stops purge; version chains grow and every read must walk them", "They use CPU only", "They block commits"], 1, "Keep transactions short or use replicas."],
  ['m', "Does MVCC prevent lost updates by itself in InnoDB?", ["Yes", "No: writes use current reads and locks; read-modify-write in the app still needs locking or atomic updates", "Only in RR", "Only for deletes"], 1, "MVCC is about reads."],
  ['m', "PostgreSQL’s MVCC differs from InnoDB’s mainly in that…", ["It has no versions", "It stores new versions in the table heap (VACUUM cleans dead tuples) instead of undo logs", "It uses locks for reads", "It has no snapshots"], 1, "Different storage of versions."],
  ['m', "mysqldump --single-transaction relies on…", ["Table locks", "A consistent snapshot (START TRANSACTION WITH CONSISTENT SNAPSHOT) for InnoDB tables", "Replication", "Binary logs only"], 1, "Online backups without blocking writers."],
  ['m', "Which read is NOT served from the MVCC snapshot?", ["SELECT in RR", "SELECT … FOR UPDATE", "SELECT in RC", "A read-only transaction’s SELECT"], 1, "Locking reads are current reads."],
  ['m', "Secondary index entries in InnoDB…", ["Have version info", "Do not store versions; InnoDB may need to check the clustered record to decide visibility", "Are never updated", "Are in undo"], 1, "Delete-marked entries are cleaned by purge."],
  ['m', "Why must InnoDB keep undo for a committed transaction?", ["It does not", "Older read views may still need the before-images to see the earlier state", "For replication", "For indexes"], 1, "Purge removes it when no view needs it."],
  ['m', "The visibility check compares a row version’s trx id with…", ["The current time", "The read view’s low/high water marks and its list of active transactions", "The row id", "The index"], 1, "Classic InnoDB algorithm."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12);
-- a read view created when trx 10 was the next id and nothing was active
SELECT val FROM versions WHERE row_id = 1 AND trx_id < 10 ORDER BY trx_id DESC LIMIT 1;`, ["10", "20", "30", "(no rows)"], 1, "The newest version committed before the snapshot: trx 8 (value 20)."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12);
-- read view: up to trx 15, but trx 12 was still active
SELECT val FROM versions
WHERE row_id = 1 AND trx_id < 15 AND trx_id NOT IN (12)
ORDER BY trx_id DESC LIMIT 1;`, ["10", "20", "30", "(no rows)"], 1, "Trx 12 was active at snapshot time, so its version is invisible; the reader walks back to 20."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12);
SELECT val FROM versions WHERE row_id = 1 AND trx_id < 6 ORDER BY trx_id DESC LIMIT 1;`, ["10", "20", "30", "(no rows)"], 0, "A very old snapshot needs the oldest version, which purge must therefore keep."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12);
SELECT val FROM versions WHERE row_id = 1 AND trx_id < 3 ORDER BY trx_id DESC LIMIT 1;`, ["10", "NULL", "(no rows)", "30"], 2, "The row did not exist yet for this snapshot."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT, deleted INT);
INSERT INTO versions VALUES (1, 10, 5, 0), (1, 10, 9, 1);
SELECT COUNT(*) FROM (
  SELECT deleted FROM versions WHERE row_id = 1 AND trx_id < 20 ORDER BY trx_id DESC LIMIT 1
) v WHERE deleted = 0;`, ["0", "1", "2", "NULL"], 0, "For a new snapshot, the latest version is the delete mark: the row is gone."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT, deleted INT);
INSERT INTO versions VALUES (1, 10, 5, 0), (1, 10, 9, 1);
SELECT COUNT(*) FROM (
  SELECT deleted FROM versions WHERE row_id = 1 AND trx_id < 7 ORDER BY trx_id DESC LIMIT 1
) v WHERE deleted = 0;`, ["0", "1", "2", "NULL"], 1, "An older snapshot still sees the row, which is why purge waits before removing it."],
  ['o', `CREATE TABLE views (trx INT, snapshot_at INT);
INSERT INTO views VALUES (101, 50), (102, 75), (103, 90);
SELECT MIN(snapshot_at) FROM views;`, ["50", "75", "90", "101"], 0, "Purge can only discard undo older than the oldest active read view (here 50): one old transaction holds back cleanup for all."],
  ['o', `CREATE TABLE chain (row_id INT, val INT, trx_id INT);
INSERT INTO chain VALUES (7, 1, 3), (7, 2, 4), (7, 3, 6), (7, 4, 9);
SELECT COUNT(*) FROM chain WHERE row_id = 7 AND trx_id >= 4;`, ["2", "3", "4", "1"], 1, "A reader whose snapshot needs version trx 3 must walk back past 3 newer versions."],
  ['o', `START TRANSACTION;
SELECT COUNT(*) FROM orders;
INSERT INTO orders VALUES (109, 6, '2025-09-01 09:00:00', 'pending');
SELECT COUNT(*) FROM orders;`, ["9", "8", "10", "Error"], 0, "Your own changes are always visible in your snapshot."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (2, 7, 6), (2, 9, 11);
SELECT SUM(val) FROM (
  SELECT v.val FROM versions v
  WHERE v.trx_id = (SELECT MAX(trx_id) FROM versions w WHERE w.row_id = v.row_id AND w.trx_id < 10)
) s;`, ["27", "29", "30", "17"], 0, "Snapshot at 10: row 1 = 20 (trx 8), row 2 = 7 (trx 6, since trx 11 is too new)."],
  ['o', `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (2, 7, 6), (2, 9, 11);
SELECT SUM(val) FROM (
  SELECT v.val FROM versions v
  WHERE v.trx_id = (SELECT MAX(trx_id) FROM versions w WHERE w.row_id = v.row_id)
) s;`, ["27", "29", "30", "17"], 1, "A current read sees the latest versions: 20 + 9."],
  ['o', `CREATE TABLE hll (sample INT, history_len INT);
INSERT INTO hll VALUES (1, 120), (2, 4500), (3, 98000), (4, 150);
SELECT sample FROM hll WHERE history_len > 10000;`, ["3", "2", "4", "(no rows)"], 0, "A spike in history list length: look for a long-running transaction around sample 3."],
  ['t', "Explain how InnoDB MVCC lets a SELECT read without locking.", "Every change records the old version of the row in the undo log, and the row keeps the id of the transaction that last changed it plus a pointer to the previous version. A consistent read uses a read view (the set of transactions active when it was created). For each row it checks whether the row’s trx id is visible; if not, it follows the roll pointer into undo, reconstructing older versions until it finds one committed before the snapshot.\nNo locks are needed, so readers never wait for writers and writers never wait for readers."],
  ['t', "What is a read view and how does InnoDB decide whether a version is visible?", "A read view records: the smallest active trx id (low limit), the next trx id to be assigned (high limit), and the list of transactions active at creation. A version with trx id below the low limit is visible (committed before); at or above the high limit it is invisible (started later); in between, it is visible only if its trx id is not in the active list. The creating transaction’s own changes are always visible.\nIn RR the view lives for the whole transaction; in RC a new one is created per statement."],
  ['t', "What is purge and why can a single long transaction hurt the whole server?", "Purge removes undo records and delete-marked rows once no read view can need them. It can only clean versions older than the oldest active read view.\nA long-running transaction (or a forgotten open one) keeps its old read view alive, so undo history accumulates (history list length grows), undo tablespaces swell, and every reader touching frequently updated rows must walk longer version chains, slowing queries everywhere. Monitor INNODB_TRX for old transactions and keep transactions short."],
  ['t', "How do InnoDB and PostgreSQL implement MVCC differently?", "InnoDB updates rows in place in the clustered index and stores old versions in undo logs; readers reconstruct older versions from undo; purge removes obsolete undo. Indexes point to current rows.\nPostgreSQL writes a new tuple version into the table for each update, leaving the old one as a dead tuple; visibility uses xmin/xmax on each tuple; VACUUM reclaims dead tuples; indexes may need new entries for each version (HOT updates avoid some). The consequences differ: PostgreSQL bloat and vacuum tuning vs InnoDB undo growth and purge lag."],
  ['t', "Why does MVCC not prevent lost updates or write skew?", "MVCC gives readers a consistent snapshot, but writes (UPDATE/DELETE) in InnoDB operate on the latest version with locks. If an application reads a value via a snapshot, computes in code, and writes back, another transaction may have changed it in between; InnoDB will update the newest version without complaining, losing the other change.\nWrite skew arises when decisions use snapshot reads of rows that others change. Use atomic updates, locking reads (FOR UPDATE) or optimistic version checks."],
  ['t', "How does mysqldump --single-transaction take a consistent backup without blocking writes?", "It starts a transaction with START TRANSACTION WITH CONSISTENT SNAPSHOT under REPEATABLE READ, so all subsequent SELECTs in the dump see the same point in time via MVCC, while other sessions keep writing. Only InnoDB tables are consistent this way.\nIt briefly takes a global read lock (FLUSH TABLES WITH READ LOCK) at the start to record the binlog position when --source-data is used. DDL during the dump can still break consistency, and the long transaction holds back purge."],
  ['t', "What happens physically when you DELETE a row in InnoDB?", "The clustered index record is delete-marked (not removed) with the deleting trx id, and an undo record allows rollback and old snapshots to still see the row. Secondary index entries are delete-marked too.\nAfter commit, once no read view can need the old version, purge physically removes the records and frees space in the page (which can later be reused). Until then, scans skip delete-marked records for new snapshots."],
  ['t', "Why does InnoDB create a read view per statement in READ COMMITTED?", "READ COMMITTED promises that each statement sees all data committed before it began. A fresh read view per statement satisfies that, so later statements in the transaction see newer commits (non-repeatable reads are allowed).\nAs a side effect, old read views are released sooner, so purge can progress even during long transactions that issue many short statements."],
  ['t', "How can MVCC make some queries slower over time even without data growth?", "Frequently updated rows accumulate versions in undo. If purge is delayed (long transactions, insufficient purge threads, heavy write load), readers with snapshots must follow longer version chains, and secondary index scans encounter many delete-marked entries that must be checked against the clustered index.\nSymptoms: growing history list length, rising query latency on hot tables. Fix the long transaction, tune innodb_purge_threads, and avoid patterns that update the same rows constantly."],
  ['t', "What is the difference between a consistent snapshot and a backup taken with table locks?", "A consistent MVCC snapshot shows the database at one instant while writers continue; it holds no row locks, only an old read view (keeping undo). A locked backup (FLUSH TABLES WITH READ LOCK or LOCK TABLES) blocks writes for its duration to guarantee consistency.\nFor InnoDB, snapshots are preferred (mysqldump --single-transaction, physical tools like MySQL Enterprise Backup or Percona XtraBackup use redo-log tracking). Non-transactional tables (MyISAM) still require locks."],
  ['c', "Visible version", "The extra table `versions(row_id, val, trx_id)` is a version chain. For a snapshot that sees transactions **below 10**, return each `row_id` with its visible `val`, ordered by row_id.", `SELECT row_id, val FROM versions ORDER BY row_id;`, `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12), (2, 7, 6), (2, 9, 11), (3, 1, 2);`, `SELECT v.row_id, v.val
FROM versions v
WHERE v.trx_id = (SELECT MAX(w.trx_id) FROM versions w WHERE w.row_id = v.row_id AND w.trx_id < 10)
ORDER BY v.row_id;`, true],
  ['c', "Snapshot with active transactions", "Same chain, but the snapshot sees transactions **below 15 except the active ones 8 and 11**. Return each `row_id` with its visible `val`, ordered by row_id.", `SELECT row_id, val FROM versions WHERE trx_id < 15 ORDER BY row_id;`, `CREATE TABLE versions (row_id INT, val INT, trx_id INT);
INSERT INTO versions VALUES (1, 10, 5), (1, 20, 8), (1, 30, 12), (2, 7, 6), (2, 9, 11), (3, 1, 2);`, `SELECT v.row_id, v.val
FROM versions v
WHERE v.trx_id = (SELECT MAX(w.trx_id) FROM versions w
                  WHERE w.row_id = v.row_id AND w.trx_id < 15 AND w.trx_id NOT IN (8, 11))
ORDER BY v.row_id;`, true],
  ['c', "Oldest read view", "The extra table `trx(id, started_at, state)` lists transactions. Return the `id` of the **oldest still-running** transaction, the one holding back purge.", `SELECT id FROM trx ORDER BY id;`, `CREATE TABLE trx (id INT PRIMARY KEY, started_at DATETIME, state VARCHAR(10));
INSERT INTO trx VALUES (1, '2025-01-01 09:00:00', 'committed'), (2, '2025-01-01 09:05:00', 'running'),
  (3, '2025-01-01 08:10:00', 'running'), (4, '2025-01-01 07:00:00', 'committed');`, `SELECT id FROM trx WHERE state = 'running' ORDER BY started_at LIMIT 1;`],
],
};
