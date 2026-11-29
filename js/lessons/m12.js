// Module 12 · SQL from Python (detailed, MySQL 8)
export default {
'python-drivers': {
  min: 17,
  learn: ['Connect to MySQL with mysql-connector-python or PyMySQL', 'Understand the DB-API 2.0 pattern: connect, cursor, execute, fetch', 'Pass values as parameters, never with string formatting', 'Control transactions: autocommit, commit, rollback', 'Batch inserts with executemany and stream large results', 'Manage connections with context managers and pools'],
  met: ['Injection risk', 'Round trips', 'Leaked connections', 'Memory for big results'],
  nodes: {
    app: { x: 140, y: 110, l: 'Python script', i: 'code', sub: 'report / ETL / API', w: 190 },
    drv: { x: 440, y: 110, l: 'Driver', i: 'chip', sub: 'mysql-connector / PyMySQL', w: 250 },
    conn: { x: 440, y: 260, l: 'Connection', i: 'link', sub: 'TCP 3306, session, transaction', w: 270 },
    cur: { x: 140, y: 290, l: 'Cursor', i: 'grid', sub: 'execute / fetch', w: 170 },
    db: { k: 'db', x: 800, y: 180, l: 'MySQL 8', i: 'db', sub: 'shop', w: 160 },
    note: { k: 'text', x: 520, y: 430, w: 700, l: 'PYTHON', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The script', h: 'A Python script that talks to MySQL',
      p: ['Ravi writes a nightly script: read yesterday’s orders, compute totals, insert a summary row. Python cannot speak MySQL’s wire protocol by itself; it needs a **driver**. The two common pure-Python choices are **mysql-connector-python** (Oracle’s official driver, `pip install mysql-connector-python`) and **PyMySQL** (`pip install pymysql`); **mysqlclient** (C extension, `MySQLdb`) is the fastest and is popular with Django.', 'All three follow **DB-API 2.0** (PEP 249), the standard Python database interface, so the code looks almost the same with any of them.'],
      c: ['key', 'A driver implements the MySQL protocol; DB-API 2.0 gives every driver the same shape.'],
      show: ['app', 'db', 'note'], o: { note: { t: 'pip install mysql-connector-python   (or pymysql, or mysqlclient)' } }, m: ['?', '?', '?', '?'] },
    { tag: 'THEORY', n: 'PEP 249 & protocol', h: 'Theory: DB-API 2.0 and the MySQL wire protocol',
      p: ['Python standardised its database interface in **PEP 249**, the Python Database API Specification 2.0. Every compliant driver exposes the same shape: a module-level `connect()` returning a **Connection** (with commit(), rollback(), close(), cursor()), and **Cursor** objects with execute(), executemany(), fetchone(), fetchmany(), fetchall(), description and rowcount. Code written against DB-API can switch drivers with small changes.',
        'MySQL drivers for Python include **mysql-connector-python** (Oracle’s official driver, pure Python with an optional C extension), **PyMySQL** (pure Python, easy to install) and **mysqlclient** (a C wrapper around libmysqlclient, the fastest, used by Django by default). They differ in speed and installation but implement the same API. One detail that differs per driver is the **paramstyle**: MySQL drivers use `%s` (format) or `%(name)s` (pyformat) placeholders, while sqlite3 uses `?`.',
        'Under the API, every driver speaks the **MySQL client/server protocol** over TCP (port 3306): a handshake with authentication and optional TLS, then command packets (COM_QUERY for text queries, COM_STMT_PREPARE/EXECUTE for server-side prepared statements) and result packets streamed back row by row. Knowing this explains several behaviours: each execute() is at least one network round trip, and a large result is streamed over the network even if you only call fetchone().'],
      c: ['key', 'PEP 249 gives every Python driver the same connect → cursor → execute → fetch API; the placeholder style varies.'],
      table: [['Driver', 'Type', 'paramstyle'], ['mysql-connector-python', 'official, Python (+C ext.)', '%s / %(name)s'], ['PyMySQL', 'pure Python', '%s / %(name)s'], ['mysqlclient', 'C extension (fastest)', '%s / %(name)s'], ['sqlite3 (stdlib)', 'SQLite, not MySQL', '? / :name']],
      o: { note: { t: 'PEP 249: connect() → Connection.cursor() → Cursor.execute(sql, params) → fetchall() → commit()' } } },
    { tag: 'CONCEPT', n: 'DB-API', h: 'connect → cursor → execute → fetch',
      p: ['`conn = mysql.connector.connect(host=..., user=..., password=..., database="shop")` opens a TCP connection (port 3306) and authenticates; one connection is one server session with its own transaction state. `cur = conn.cursor()` creates a cursor; `cur.execute(sql, params)` sends a statement; `cur.fetchone()`, `fetchmany(n)`, `fetchall()` read result rows as tuples (or dicts with `cursor(dictionary=True)` in mysql-connector, `cursorclass=DictCursor` in PyMySQL).', 'Close cursors and connections when done; context managers (`with ... as`) do it for you, even on exceptions.'],
      c: ['tip', 'Read credentials from environment variables or a secret store, never from source code.'],
      add: ['drv', 'conn', 'cur'], o: { drv: { s: 'good' }, conn: { s: 'good' }, cur: { s: 'good' }, note: { t: 'with connect(**cfg) as conn, conn.cursor(dictionary=True) as cur: cur.execute(sql, params); rows = cur.fetchall()' } }, f: [['app', 'drv', 'good', 'DB-API'], ['drv', 'conn', 'good', ''], ['conn', 'db', 'good', 'TCP 3306'], ['cur', 'conn', 'good', 'execute']] },
    { tag: 'PROBLEM', n: 'f-strings', h: 'The f-string that became an injection',
      p: ['A search helper builds SQL with an f-string: `cur.execute(f"SELECT * FROM customers WHERE email = ‘{email}’")`. A user enters `x’ OR ‘1’=‘1` and receives every customer. Another enters a quote and crashes the query. String formatting mixes **data** into **code**, so data can change what the code does: SQL injection, still one of the most exploited web vulnerabilities.', 'The capstone on SQL injection goes deeper; the fix in Python is one habit.'],
      c: ['warn', 'Never build SQL with f-strings, %, + or .format() using user input.'],
      o: { cur: { s: 'bad', sub: 'f-string SQL' }, db: { s: 'bad', sub: 'returns all customers' }, note: { t: 'email = "x’ OR ‘1’=‘1"  →  WHERE email = ‘x’ OR ‘1’=‘1’' } }, f: [['cur', 'conn', 'bad', 'injected SQL']], m: ['!yes', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Parameters', h: 'Parameters: data stays data',
      p: ['Pass values separately: `cur.execute("SELECT id, name FROM customers WHERE email = %s", (email,))`. MySQL drivers use the `%s` placeholder (pyformat; `%(name)s` with a dict also works), regardless of the value’s type. The driver escapes the value correctly or, with server-side prepared statements (`conn.cursor(prepared=True)` in mysql-connector), sends it separately from the SQL text. The attack string is then just an email that matches nothing.', 'Note the tuple: `(email,)` with a trailing comma. Placeholders work only for **values**; table and column names must come from an allow-list in your code.'],
      c: ['key', 'cur.execute(sql_with_%s, params_tuple): the only acceptable way to put values into SQL.'],
      o: { cur: { s: 'good', sub: 'WHERE email = %s' }, db: { s: 'good', sub: '0 rows for the attack' }, note: { t: 'cur.execute("SELECT id, name FROM customers WHERE email = %s", (email,))' } }, f: [['cur', 'conn', 'good', 'SQL + params']], d: ['+ Injection impossible through values', '+ Quotes and unicode handled'], m: ['+no', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Transactions', h: 'Autocommit and transactions in Python',
      p: ['DB-API connections start with **autocommit off** in mysql-connector and PyMySQL: your INSERTs are inside a transaction until you call `conn.commit()`. Forget it and the data silently disappears when the connection closes (the server rolls back). This is the opposite of the `mysql` command line, where autocommit is on.', 'Pattern: `try: ...; conn.commit() except Exception: conn.rollback(); raise`. Keep transactions short; for read-only scripts, setting `autocommit=True` avoids long-open read views.'],
      c: ['warn', 'Python drivers default to autocommit OFF. No commit() → your writes vanish.'],
      o: { conn: { sub: 'transaction open until commit()' }, note: { t: 'cur.execute("INSERT …", …); conn.commit()  # without commit: rolled back on close' } }, m: ['no', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Batches & streaming', h: 'executemany and streaming results',
      p: ['Inserting 10,000 rows with 10,000 `execute` calls means 10,000 round trips. `cur.executemany("INSERT INTO t (a, b) VALUES (%s, %s)", rows)` lets mysql-connector and PyMySQL rewrite simple INSERTs into multi-row statements: a handful of round trips. Commit once at the end (or every few thousand rows for huge loads).', 'Reading millions of rows with `fetchall()` loads everything into memory. Use an **unbuffered** cursor (`buffered=False` / PyMySQL `SSCursor`) and iterate, or fetch in chunks with `fetchmany(5000)`, or better, push the aggregation into SQL so fewer rows travel.'],
      c: ['tip', 'Push work to SQL (GROUP BY) instead of pulling millions of rows into Python.'],
      o: { note: { t: 'executemany: 10,000 rows in ~10 round trips · SSCursor: constant memory for big results' } }, m: ['no', '+few', '?', '+constant'] },
    { tag: 'SOLUTION', n: 'Pools', h: 'Connection pools for long-running apps',
      p: ['Opening a MySQL connection costs a TCP handshake, TLS and authentication (milliseconds). Web apps reuse connections through a **pool**: `mysql.connector.pooling.MySQLConnectionPool(pool_size=10, ...)`, or more commonly SQLAlchemy’s engine pool (next lesson). Return connections promptly; a request that holds a connection while calling a slow external API starves the pool.', 'Watch the server’s `max_connections` and `wait_timeout`: idle connections are closed by the server after `wait_timeout`, so pools should validate connections before use (pre-ping) or recycle them.'],
      c: ['warn', 'Leaked connections exhaust max_connections and take the whole app down. Always use context managers.'],
      o: { conn: { s: 'good', sub: 'pooled, returned after use' }, note: { t: 'pool = MySQLConnectionPool(pool_name="app", pool_size=10, **cfg); conn = pool.get_connection()' } }, m: ['no', 'few', '+0', 'constant'] },
    { tag: 'CONCEPT', n: 'Async & errors', h: 'Async drivers and the DB-API exception hierarchy',
      p: ['Async web frameworks (FastAPI, aiohttp) should not block the event loop on database calls. Async MySQL drivers such as **aiomysql** (built on PyMySQL) and **asyncmy** provide `await cursor.execute(…)` versions of the same API, and SQLAlchemy 2.0 supports them through `create_async_engine("mysql+asyncmy://…")`. The SQL and the transaction rules stay exactly the same; only the calls become awaitable.',
        'PEP 249 also defines a standard **exception hierarchy**, which tells you how to react. `IntegrityError` (duplicate key, foreign key, CHECK violation) usually means bad input: report it to the user. `OperationalError` (lost connection, deadlock 1213, lock wait timeout 1205, server gone away) is often transient: retry the whole transaction or reconnect. `ProgrammingError` (syntax error, unknown table) is a bug: fix the code. `DataError` (value out of range) points to validation gaps.',
        'Catch the specific class, and inspect the MySQL error code (`e.args[0]` or `e.errno` depending on the driver) when the reaction depends on it, for example retrying only on 1213 and 1205. Never catch every exception around a transaction and continue as if it committed.'],
      c: ['tip', 'IntegrityError → user input. OperationalError 1213/1205 → retry the transaction. ProgrammingError → fix the code.'],
      table: [['Exception', 'Typical cause', 'Reaction'], ['IntegrityError', 'duplicate, FK, CHECK', 'tell the user'], ['OperationalError', 'deadlock, lost connection', 'retry / reconnect'], ['ProgrammingError', 'bad SQL, unknown table', 'fix the bug'], ['DataError', 'value out of range', 'validate input']],
      o: { note: { t: 'except IntegrityError → 409 · except OperationalError as e: if e.args[0] in (1213, 1205): retry' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Python drivers',
      table: [['Topic', 'Rule'], ['Drivers', 'mysql-connector-python, PyMySQL, mysqlclient (DB-API 2.0)'], ['Placeholders', '%s (or %(name)s) with a params tuple/dict'], ['Never', 'f-strings / % / + with user input'], ['Transactions', 'autocommit off by default → commit()/rollback()'], ['Bulk insert', 'executemany + one commit'], ['Big reads', 'Unbuffered/SS cursor, fetchmany, or aggregate in SQL'], ['Connections', 'Context managers, pools, pre-ping']],
      c: ['tip', 'Next: SQLAlchemy Core and ORM.'],
      o: { note: { t: 'Parameters always, commits explicitly, connections returned.' } }, m: ['no', 'few', '0', 'constant'] },
  ],
  code: { title: 'PYTHON', src: `# pip install mysql-connector-python
import os
from datetime import date, timedelta
from decimal import Decimal

import mysql.connector
from mysql.connector import pooling

CFG = dict(host=os.environ.get("MYSQL_HOST", "127.0.0.1"), port=3306,
           user=os.environ["MYSQL_USER"], password=os.environ["MYSQL_PASSWORD"],
           database="shop", time_zone="+00:00", charset="utf8mb4")

# 1) Simple read with parameters (never f-strings)
def find_customer(email: str) -> dict | None:
    with mysql.connector.connect(**CFG) as conn, conn.cursor(dictionary=True) as cur:
        cur.execute("SELECT id, name, email FROM customers WHERE email = %s", (email,))
        return cur.fetchone()

# 2) Transactional write: commit explicitly, roll back on error
def record_daily_summary(day: date) -> None:
    with mysql.connector.connect(**CFG) as conn:
        try:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT COUNT(DISTINCT o.id), COALESCE(SUM(oi.qty * oi.unit_price), 0)
                    FROM orders o JOIN order_items oi ON oi.order_id = o.id
                    WHERE o.ordered_at >= %s AND o.ordered_at < %s AND o.status <> 'cancelled'
                """, (day, day + timedelta(days=1)))
                orders, revenue = cur.fetchone()
                cur.execute("""
                    INSERT INTO daily_summary (day, orders, revenue) VALUES (%s, %s, %s)
                    ON DUPLICATE KEY UPDATE orders = VALUES(orders), revenue = VALUES(revenue)
                """, (day, orders, Decimal(revenue)))
            conn.commit()
        except Exception:
            conn.rollback()
            raise

# 3) Bulk insert: executemany + one commit
def import_products(rows: list[tuple[str, str, str, Decimal]]) -> int:
    with mysql.connector.connect(**CFG) as conn, conn.cursor() as cur:
        cur.executemany(
            "INSERT INTO products (sku, name, category, price) VALUES (%s, %s, %s, %s)", rows)
        conn.commit()
        return cur.rowcount

# 4) Stream a large result without loading it all
def export_orders(path: str) -> None:
    with mysql.connector.connect(**CFG) as conn, conn.cursor(buffered=False) as cur, open(path, "w") as f:
        cur.execute("SELECT id, customer_id, ordered_at, status FROM orders ORDER BY id")
        while batch := cur.fetchmany(5000):
            f.writelines(",".join(map(str, r)) + "\\n" for r in batch)

# 5) Pool for a long-running service
POOL = pooling.MySQLConnectionPool(pool_name="app", pool_size=10, pool_reset_session=True, **CFG)
def count_orders() -> int:
    with POOL.get_connection() as conn, conn.cursor() as cur:   # returned to the pool on exit
        cur.execute("SELECT COUNT(*) FROM orders")
        return cur.fetchone()[0]

# PyMySQL equivalent: pymysql.connect(..., cursorclass=pymysql.cursors.DictCursor); same %s placeholders` },
  quiz: [
    ['Which is the safe way to filter by a user-supplied email?', ['cur.execute(f"… WHERE email = ‘{email}’")', 'cur.execute("… WHERE email = %s", (email,))', 'cur.execute("… WHERE email = " + email)'], 1, 'Values travel as parameters, never as SQL text.'],
    ['You INSERT with mysql-connector and exit without commit(). What happens?', ['Saved', 'Rolled back: Python drivers start with autocommit off', 'Error'], 1, 'Commit explicitly.'],
    ['How do you insert 10,000 rows efficiently?', ['10,000 execute() calls with a commit each', 'executemany() and one commit', 'Write a CSV by hand'], 1, 'Fewer round trips, one transaction.'],
  ],
},

'sqlalchemy-core-orm': {
  min: 17,
  learn: ['Create a SQLAlchemy 2.0 engine for MySQL with pooling', 'Write queries with Core: text(), select(), insert(), update()', 'Map tables to classes with the 2.0 typed ORM', 'Use Session as a unit of work with commit and rollback', 'Load relationships without N+1 queries', 'Know when Core, ORM or raw SQL fits best'],
  met: ['Hand-written SQL strings', 'Type safety', 'Queries per page', 'Pool health'],
  nodes: {
    code: { x: 140, y: 110, l: 'Python app', i: 'code', sub: 'FastAPI / script', w: 180 },
    orm: { x: 440, y: 60, l: 'ORM (Session)', i: 'layers', sub: 'objects, unit of work', w: 220 },
    core: { x: 440, y: 180, l: 'Core', i: 'grid', sub: 'select(), insert(), text()', w: 220 },
    engine: { x: 440, y: 300, l: 'Engine + pool', i: 'gear', sub: 'mysql+pymysql://…', w: 220 },
    db: { k: 'db', x: 800, y: 300, l: 'MySQL', i: 'db', sub: 'shop', w: 150 },
    note: { k: 'text', x: 520, y: 430, w: 700, l: 'SQLALCHEMY', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond strings', h: 'From SQL strings to a toolkit',
      p: ['As the shop’s Python codebase grows, raw SQL strings multiply: the same column list in twelve places, joins rebuilt by hand, result tuples unpacked by position. **SQLAlchemy** is Python’s standard database toolkit. It has two layers: **Core** (a SQL expression language and connection management) and the **ORM** (map tables to Python classes, track changes, load related objects).', 'It sits on top of a DB-API driver (PyMySQL, mysqlclient or mysql-connector) and supports MySQL, PostgreSQL, SQLite, SQL Server and Oracle with the same API.'],
      c: ['key', 'SQLAlchemy = Core (SQL expressions + engine) + ORM (objects + session). Use either or both.'],
      show: ['code', 'db', 'note'], o: { note: { t: 'pip install "sqlalchemy>=2" pymysql' } }, m: ['!many', 'none', '?', '?'] },
    { tag: 'CONCEPT', n: 'Engine', h: 'The engine and its connection pool',
      p: ['`engine = create_engine("mysql+pymysql://app:pw@db:3306/shop?charset=utf8mb4", pool_size=10, max_overflow=20, pool_pre_ping=True, pool_recycle=1800)`. The URL names the dialect (`mysql`) and driver (`pymysql`). The engine owns a **connection pool**; `pool_pre_ping` checks connections before use (MySQL closes idle ones after `wait_timeout`), `pool_recycle` replaces them periodically.', 'Create one engine per process and share it. `with engine.begin() as conn:` opens a transaction that commits on success and rolls back on exceptions.'],
      c: ['tip', 'One engine per process; pool_pre_ping=True avoids “MySQL server has gone away” after idle periods.'],
      add: ['engine'], o: { engine: { s: 'good' }, note: { t: 'create_engine("mysql+pymysql://app:…@db/shop?charset=utf8mb4", pool_pre_ping=True, pool_recycle=1800)' } }, f: [['engine', 'db', 'good', 'pooled connections']] },
    { tag: 'SOLUTION', n: 'Core', h: 'Core: SQL as Python expressions',
      p: ['With `Table` objects (declared or reflected), you build statements: `select(orders.c.id, customers.c.name).join(customers, customers.c.id == orders.c.customer_id).where(orders.c.status == "paid").order_by(orders.c.id.desc()).limit(20)`. SQLAlchemy renders MySQL-specific SQL (`LIMIT`, backtick quoting) and binds every value as a parameter, so values are injection-safe.', 'For hand-written SQL, `text("SELECT ... WHERE email = :email")` with `{"email": email}` gives named, bound parameters. Core is ideal for reports, bulk operations and data pipelines.'],
      c: ['key', 'Core composes SQL safely and portably; text() with :named parameters for raw SQL.'],
      add: ['core'], o: { core: { s: 'good' }, note: { t: 'conn.execute(select(orders.c.id).where(orders.c.status == "paid"))  → … WHERE status = %(status_1)s' } }, f: [['code', 'core', 'good', 'select()'], ['core', 'engine', 'good', 'SQL + params'], ['engine', 'db', 'good', '']], m: ['+0', '+typed', '?', '+pre-ping'] },
    { tag: 'SOLUTION', n: 'ORM models', h: 'The 2.0 ORM: typed mapped classes',
      p: ['`class Customer(Base): __tablename__ = "customers"; id: Mapped[int] = mapped_column(primary_key=True); email: Mapped[str] = mapped_column(String(254), unique=True); orders: Mapped[list["Order"]] = relationship(back_populates="customer")`. Each class maps to a table; `Mapped[...]` annotations give types to editors and mypy, and `Mapped[str | None]` makes a column nullable.', 'Relationships (`customer.orders`, `order.customer`) are attributes backed by foreign keys. `Base.metadata.create_all(engine)` can create tables in tests; in production use Alembic migrations (lesson 4 of this module).'],
      c: ['tip', 'Use MySQL-specific types where it matters: String(n) lengths are required for VARCHAR in MySQL.'],
      add: ['orm'], o: { orm: { s: 'good' }, note: { t: 'class Order(Base): customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id")); customer: Mapped[Customer] = relationship()' } }, f: [['code', 'orm', 'good', 'objects'], ['orm', 'core', 'good', 'generates SQL']] },
    { tag: 'THEORY', n: 'ORM patterns', h: 'Theory: identity map, unit of work and data mapper',
      p: ['SQLAlchemy’s ORM implements three patterns from Martin Fowler’s *Patterns of Enterprise Application Architecture*. **Data Mapper**: domain objects (your mapped classes) do not know how to save themselves; a separate layer maps them to tables. (Django’s ORM and Rails use the alternative **Active Record** pattern, where each object has save().)',
        '**Identity Map**: within one Session, each database row is represented by at most **one** Python object. `session.get(Customer, 1)` twice returns the same object, so changes made through one reference are visible through the other, and the Session can compare objects with what it loaded. **Unit of Work**: the Session tracks new, changed (“dirty”) and deleted objects, and on flush() computes the necessary INSERT, UPDATE and DELETE statements, orders them to satisfy foreign keys, and sends them in one transaction.',
        'These patterns explain behaviours that otherwise surprise: why changing `customer.name` issues an UPDATE without any explicit save (dirty tracking), why a query returns stale attribute values after another process changed the row (the identity map keeps your object until expired or refreshed), and why sessions should be **short-lived** (one per request or unit of work), otherwise the identity map grows and holds outdated state.'],
      c: ['key', 'Session = identity map (one object per row) + unit of work (collect changes, flush as one transaction).'],
      o: { note: { t: 'session.get(Customer, 1) is session.get(Customer, 1) → same object · flush() → ordered INSERT/UPDATE/DELETE' } } },
    { tag: 'CONCEPT', n: 'Session', h: 'The Session: unit of work',
      p: ['`with Session(engine) as session, session.begin():` opens a transaction. `session.add(Order(customer_id=1, status="pending"))` stages an insert; changing attributes of loaded objects stages updates; `session.delete(obj)` stages a delete. On commit, the session **flushes** all changes as INSERT/UPDATE/DELETE statements in dependency order, inside one transaction.', 'The **identity map** guarantees one Python object per row per session: loading customer 1 twice returns the same object. Use one session per request or unit of work, never one global session shared by threads.'],
      c: ['key', 'Session = transaction + change tracking. Scope it to one request or job.'],
      o: { orm: { sub: 'flush on commit, identity map' }, note: { t: 'with Session(engine) as s, s.begin(): s.add(order); product.stock -= 1  # one transaction' } } },
    { tag: 'PROBLEM', n: 'N+1', h: 'Lazy loading and the N+1 problem',
      p: ['A page lists 50 orders with customer names: `for o in session.scalars(select(Order).limit(50)): print(o.customer.name)`. Each `o.customer` access triggers a separate SELECT (lazy loading): 1 + 50 = **51 queries**. With order items as well, it becomes 101. The page is slow, and the SQL log is a wall of identical queries.', 'This is the ORM version of the fan-out lesson: convenient attribute access hides database round trips.'],
      c: ['warn', 'Accessing relationships in a loop = one query per row unless you load them up front.'],
      o: { orm: { s: 'bad', sub: '51 queries' }, db: { s: 'hot' }, note: { t: 'SELECT … FROM orders LIMIT 50; SELECT … FROM customers WHERE id = %s  ×50' } }, m: ['0', 'typed', '!51', 'pre-ping'] },
    { tag: 'SOLUTION', n: 'Eager loading', h: 'Load relationships explicitly',
      p: ['Tell the query what you will use: `select(Order).options(joinedload(Order.customer), selectinload(Order.items)).limit(50)`. `joinedload` adds a JOIN for many-to-one relationships (one query); `selectinload` loads collections with one extra `WHERE order_id IN (...)` query. Total: **2 queries** for any page size.', 'Set `lazy="raise"` on relationships in larger apps, so forgotten eager loads fail in tests instead of silently issuing N+1 queries in production. Turn on `echo=True` while developing to watch the SQL.'],
      c: ['tip', 'joinedload for to-one, selectinload for to-many; lazy="raise" to catch mistakes.'],
      o: { orm: { s: 'good', sub: '2 queries' }, db: { s: 'good' }, note: { t: 'select(Order).options(joinedload(Order.customer), selectinload(Order.items))' } }, m: ['0', 'typed', '+2', 'pre-ping'] },
    { tag: 'TRADE-OFF', n: 'Which layer', h: 'Trade-off: ORM, Core or raw SQL?',
      p: ['**ORM** for application logic around entities: create an order, change a status, navigate relationships, with unit-of-work transactions. **Core** for reports, bulk inserts/updates, ETL and anything set-based, where objects add overhead. **Raw SQL via text()** for database-specific features (window functions are supported in Core too, but complex analytical SQL is often clearer as text), tuned queries and migrations.', 'All three share the same engine, pool and transactions, so mixing them is normal. Knowing SQL well (this whole course) is what makes any of them effective.'],
      c: ['key', 'ORM for entities, Core for sets, text() for hand-tuned SQL. Same engine for all.'],
      o: { orm: { s: 'good' }, core: { s: 'good' }, note: { t: 'session.add(order) · conn.execute(insert(t), rows) · conn.execute(text("WITH … OVER (…)"))' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: SQLAlchemy with MySQL',
      table: [['Piece', 'Use'], ['create_engine("mysql+pymysql://…")', 'Dialect + driver + pool'], ['pool_pre_ping / pool_recycle', 'Survive wait_timeout'], ['Core select()/insert()', 'Composable, parameterised SQL'], ['text(":name")', 'Raw SQL with bound params'], ['Mapped[...] classes', 'Typed ORM models'], ['Session', 'Unit of work per request'], ['joinedload / selectinload', 'Avoid N+1']],
      c: ['tip', 'Next: SQL with pandas.'],
      o: { note: { t: 'Same SQL concepts, Pythonic interface.' } }, m: ['0', 'typed', '2', 'pre-ping'] },
  ],
  code: { title: 'PYTHON', src: `# pip install "sqlalchemy>=2" pymysql
from datetime import datetime
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, create_engine, func, insert, select, text
from sqlalchemy.orm import (DeclarativeBase, Mapped, Session, joinedload, mapped_column,
                            relationship, selectinload)

engine = create_engine("mysql+pymysql://app:secret@127.0.0.1:3306/shop?charset=utf8mb4",
                       pool_size=10, max_overflow=20, pool_pre_ping=True, pool_recycle=1800, echo=False)

class Base(DeclarativeBase):
    pass

class Customer(Base):
    __tablename__ = "customers"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str | None] = mapped_column(String(254), unique=True)
    orders: Mapped[list["Order"]] = relationship(back_populates="customer", lazy="raise")

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id"), index=True)
    ordered_at: Mapped[datetime]
    status: Mapped[str] = mapped_column(String(20))
    customer: Mapped[Customer] = relationship(back_populates="orders", lazy="raise")
    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", lazy="raise")

class OrderItem(Base):
    __tablename__ = "order_items"
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), primary_key=True)
    product_id: Mapped[int] = mapped_column(primary_key=True)
    qty: Mapped[int]
    unit_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    order: Mapped[Order] = relationship(back_populates="items")

# ORM: unit of work, eager loading (2 queries, not 101)
with Session(engine) as session:
    stmt = (select(Order)
            .options(joinedload(Order.customer), selectinload(Order.items))
            .where(Order.status != "cancelled")
            .order_by(Order.ordered_at.desc()).limit(50))
    for o in session.scalars(stmt).unique():
        total = sum(i.qty * i.unit_price for i in o.items)
        print(o.id, o.customer.name, total)

with Session(engine) as session, session.begin():       # commits on success, rolls back on error
    session.add(Order(customer_id=1, ordered_at=datetime.utcnow(), status="pending"))

# Core: set-based work
with engine.begin() as conn:
    conn.execute(insert(Customer.__table__), [{"name": "Lin", "email": "lin@example.com"},
                                              {"name": "Sam", "email": "sam@example.com"}])
    per_status = conn.execute(select(Order.status, func.count()).group_by(Order.status)).all()

# Raw SQL with named bound parameters
with engine.connect() as conn:
    rows = conn.execute(text("""
        SELECT customer_id, ordered_at,
               ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC) AS rn
        FROM orders WHERE ordered_at >= :since
    """), {"since": "2025-06-01"}).mappings().all()` },
  quiz: [
    ['What does pool_pre_ping=True protect against with MySQL?', ['SQL injection', 'Using connections the server closed after wait_timeout', 'Slow queries'], 1, 'It checks the connection before handing it out.'],
    ['50 orders, each accessing order.customer lazily. How many queries?', ['1', '2', '51'], 2, 'One for the orders plus one per customer access.'],
    ['Best layer for a bulk insert of 100,000 rows?', ['ORM session.add in a loop', 'Core insert() with a list of dicts', 'One text() per row'], 1, 'Set-based Core operations avoid per-object overhead.'],
  ],
},

'pandas-sql': {
  min: 14,
  learn: ['Load query results into pandas with read_sql', 'Pass parameters safely to read_sql', 'Write DataFrames to MySQL with to_sql (and its pitfalls)', 'Process large results in chunks', 'Decide what to compute in SQL vs in pandas', 'Keep types (dates, decimals, NULLs) correct across the boundary'],
  met: ['Rows transferred', 'Memory used', 'Type errors', 'Runtime'],
  nodes: {
    db: { k: 'db', x: 160, y: 160, l: 'MySQL', i: 'db', sub: '12 M order_items', w: 170 },
    sqlagg: { x: 480, y: 80, l: 'GROUP BY in SQL', i: 'filter', sub: '120 rows out', w: 200 },
    pull: { x: 480, y: 250, l: 'pull everything', i: 'x', sub: '12 M rows out', w: 200 },
    df: { x: 800, y: 160, l: 'pandas DataFrame', i: 'chart', sub: 'analysis, plots', w: 210 },
    note: { k: 'text', x: 480, y: 420, w: 700, l: 'PANDAS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Analysis', h: 'An analyst’s notebook',
      p: ['An analyst wants monthly revenue per category for the last two years, then a chart. The data lives in MySQL; the analysis happens in a Jupyter notebook with pandas. The bridge is `pandas.read_sql`, which runs a query through a SQLAlchemy engine (or a DB-API connection) and returns a DataFrame with column names from the result.', 'The first version pulls the whole `order_items` table into pandas and groups there. It takes 9 minutes and 6 GB of RAM.'],
      c: ['key', 'pandas reads SQL results; how much you ask the database to do decides speed and memory.'],
      show: ['db', 'df', 'note'], o: { note: { t: 'df = pd.read_sql("SELECT * FROM order_items", engine)  → 12 M rows, 6 GB' } }, f: [['db', 'df', 'bad', '12 M rows']], m: ['!12 M', '!6 GB', '?', '!9 min'] },
    { tag: 'THEORY', n: 'Data gravity', h: 'Theory: move the computation to the data',
      p: ['Moving data has a cost: the database must read it, serialise it into the protocol, send it over the network, and the driver must deserialise it into Python objects, then pandas must convert those into typed arrays. For millions of rows this transfer often dominates total runtime and memory, far more than the arithmetic. The principle is sometimes called **data gravity**: compute where the data already lives, and move only the result.',
        'A database is also built for set operations on its own storage: it can use indexes to read only relevant rows, aggregate while scanning, and run on a machine sized for it. Pulling 10 million order lines to compute 12 monthly totals in pandas moves 10 million rows to produce 12; `GROUP BY month` in SQL moves 12 rows.',
        'The rule of thumb: let SQL **filter, join and aggregate** down to the shape you need (thousands of rows, not millions), and use pandas for what it does better: reshaping, statistical functions, plotting, and joining with data that is not in the database (a CSV of targets, an API response). The boundary between the two is the small, well-defined result set.'],
      c: ['key', 'Filter, join and aggregate in SQL; move the small result to pandas for analysis and plotting.'],
      o: { note: { t: '10,000,000 rows → network → pandas → 12 totals ✗ · SQL GROUP BY → 12 rows → pandas ✓' } } },
    { tag: 'PROBLEM', n: 'Pull everything', h: 'Pulling raw rows to aggregate in Python',
      p: ['Every row crosses the network, is converted to Python objects, then into DataFrame columns, only for `groupby().sum()` to reduce 12 million rows to 120. The database, which has indexes and a C-implemented executor designed for exactly this, sat idle.', 'It also risks wrong numbers: if the analyst forgets the `status <> cancelled` filter that the finance SQL uses, the notebook and the official report disagree.'],
      c: ['warn', 'Moving millions of rows to aggregate them in pandas is usually the slowest possible plan.'],
      add: ['pull'], o: { pull: { s: 'bad' }, note: { t: 'network + conversion of 12 M rows → 120 rows after groupby' } }, f: [['db', 'pull', 'bad', '12 M rows'], ['pull', 'df', 'bad', '']] },
    { tag: 'SOLUTION', n: 'Push down', h: 'Push the aggregation into SQL',
      p: ['Let MySQL do the heavy lifting: `SELECT DATE_FORMAT(o.ordered_at, ‘%Y-%m-01’) AS month, p.category, SUM(oi.qty * oi.unit_price) AS revenue FROM ... WHERE o.ordered_at >= %(since)s AND o.status <> ‘cancelled’ GROUP BY month, p.category`. 120 rows travel; pandas pivots and plots them. Runtime: 4 seconds.', 'Pass parameters with `params=` (`%(since)s` placeholders with a dict for PyMySQL/mysql-connector, or `text()` with `:since` through SQLAlchemy), never by formatting strings.'],
      c: ['key', 'Filter and aggregate in SQL; use pandas for the last mile (pivoting, statistics, charts).'],
      add: ['sqlagg'], o: { sqlagg: { s: 'good' }, pull: { s: 'dim' }, df: { s: 'good' }, note: { t: 'pd.read_sql(text(q), engine, params={"since": "2023-07-01"}, parse_dates=["month"])' } }, f: [['db', 'sqlagg', 'good', 'GROUP BY'], ['sqlagg', 'df', 'good', '120 rows']], d: ['+ 120 rows instead of 12 M', '+ Same filters as finance SQL'], m: ['+120', '+2 MB', '?', '+4 s'] },
    { tag: 'SOLUTION', n: 'Chunks', h: 'When you really need many rows: chunks',
      p: ['Some work needs row-level data (feature engineering for a model, exporting). Use `pd.read_sql(query, engine, chunksize=50_000)`, which yields DataFrames of 50,000 rows; process and discard each chunk. Combine with a server-side cursor (`execution_options(stream_results=True)` on the connection) so the driver does not buffer the whole result first.', 'Select only the columns you need: `SELECT *` on a table with a TEXT description column multiplies memory.'],
      c: ['tip', 'chunksize + stream_results keeps memory flat for row-level processing.'],
      o: { note: { t: 'for chunk in pd.read_sql(q, conn.execution_options(stream_results=True), chunksize=50_000): …' } } },
    { tag: 'SOLUTION', n: 'Parameters', h: 'Parameterised queries with read_sql',
      p: ['Notebook code often builds SQL with f-strings: `pd.read_sql(f"SELECT … WHERE ordered_at >= ‘{start}’", engine)`. It is the same injection risk as in any application (a parameter coming from a widget or a file can contain a quote), and it also breaks on values with quotes or unusual date formats.',
        'Pass parameters instead. With SQLAlchemy, wrap the SQL in `text()` with named bind parameters: `pd.read_sql(text("SELECT customer_id, SUM(total) AS spent FROM orders WHERE ordered_at >= :start AND ordered_at < :end GROUP BY customer_id"), engine, params={"start": "2025-06-01", "end": "2025-07-01"})`. The driver sends the values separately and handles quoting and types.',
        'For lists (`WHERE category IN (…)`), use SQLAlchemy’s expanding bind parameters: `text("… WHERE category IN :cats").bindparams(bindparam("cats", expanding=True))` with `params={"cats": ["furniture", "lighting"]}`. Identifiers such as table or column names cannot be parameters; choose them from an allow-list, exactly as in the SQL injection capstone.'],
      c: ['warn', 'f-strings in read_sql are SQL injection in a notebook. Use text() with :named parameters.'],
      o: { note: { t: 'pd.read_sql(text("… WHERE ordered_at >= :start"), engine, params={"start": "2025-06-01"})' } } },
    { tag: 'PROBLEM', n: 'to_sql', h: 'Writing back with to_sql',
      p: ['`df.to_sql("monthly_revenue", engine, if_exists="replace", index=False)` is convenient and dangerous: `replace` **drops and recreates** the table with pandas-guessed types (TEXT for strings, DOUBLE for money, no primary key, no indexes, no constraints), and it is slow by default (one INSERT per row with some drivers).', 'For anything beyond scratch tables: create the table yourself with proper types and keys (or through a migration), then `to_sql(..., if_exists="append", method="multi", chunksize=1000)`.'],
      c: ['warn', 'to_sql(if_exists="replace") recreates the table with guessed types and no keys.'],
      o: { df: { sub: 'to_sql → guessed types' }, db: { s: 'hot', sub: 'revenue DOUBLE, no PK' }, note: { t: 'if_exists="replace" → DROP TABLE + CREATE with TEXT/DOUBLE, no PRIMARY KEY' } }, f: [['df', 'db', 'bad', 'replace']], m: ['120', '2 MB', '!yes', '4 s'] },
    { tag: 'SOLUTION', n: 'Types', h: 'Keeping types right across the boundary',
      p: ['Dates: use `parse_dates=[...]` or read DATETIME columns and convert to UTC explicitly. Money: MySQL DECIMAL arrives as Python `Decimal` (object dtype); convert deliberately (`astype("float64")` for analysis, keep Decimal for accounting). NULLs become `NaN`/`None`; integer columns with NULLs become floats unless you use pandas nullable types (`dtype_backend="numpy_nullable"`).', 'When writing, pass `dtype={"revenue": DECIMAL(12, 2)}` (SQLAlchemy types) to `to_sql`, or append into a pre-created table.'],
      c: ['tip', 'Be explicit about dates, decimals and NULLable integers in both directions.'],
      o: { db: { s: 'good', sub: 'pre-created table, DECIMAL(12,2)' }, note: { t: 'read_sql(…, parse_dates=["month"], dtype_backend="numpy_nullable") · to_sql(…, if_exists="append", method="multi")' } }, m: ['120', '2 MB', '+no', '4 s'] },
    { tag: 'CONCEPT', n: 'Beyond pandas', h: 'When pandas is not the right tool',
      p: ['pandas loads everything into memory on one machine, typically needing several times the size of the raw data. When a result is too big for that, there are better options than buying more RAM. **Polars** (a Rust-based DataFrame library) is faster and more memory-efficient and can read from databases with `pl.read_database(query, connection)`. **DuckDB** is an in-process analytical database that can query Parquet files, pandas DataFrames and even MySQL tables (through its mysql extension) with SQL, using columnar, vectorised execution.',
        'For recurring heavy analysis, export from MySQL to **Parquet** (columnar, compressed files) once, and analyse those with DuckDB or Polars; analytical queries no longer load the production database at all. At organisational scale, this becomes a data warehouse (BigQuery, Snowflake, Redshift, ClickHouse) fed by CDC.',
        'The skills transfer: SQL is the common language of MySQL, DuckDB, Spark SQL and every warehouse, and the DataFrame APIs of pandas and Polars share most concepts. Learning to express analysis in SQL first, and to move only the needed result, is what keeps notebooks fast as data grows.'],
      c: ['tip', 'Too big for pandas? Try Polars or DuckDB, or export to Parquet and stop querying production for analysis.'],
      o: { note: { t: 'MySQL → Parquet export → DuckDB / Polars (columnar, vectorised) · or warehouse via CDC' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: SQL with pandas',
      table: [['Task', 'Approach'], ['Aggregate', 'GROUP BY in SQL, small result to pandas'], ['Parameters', 'params= with placeholders'], ['Large reads', 'chunksize + stream_results, needed columns only'], ['Writing', 'Pre-created table + if_exists="append", method="multi"'], ['Avoid', 'to_sql(replace) for real tables'], ['Types', 'parse_dates, Decimal handling, nullable dtypes']],
      c: ['tip', 'Next: versioning schema changes with Alembic.'],
      o: { note: { t: 'Let SQL reduce, let pandas explore.' } }, m: ['120', '2 MB', 'no', '4 s'] },
  ],
  code: { title: 'PYTHON', src: `# pip install pandas "sqlalchemy>=2" pymysql
import pandas as pd
from sqlalchemy import DECIMAL, DATE, create_engine, text

engine = create_engine("mysql+pymysql://analyst:secret@127.0.0.1/shop?charset=utf8mb4")

# Push aggregation into MySQL; pandas gets 120 rows, not 12 million
q = text("""
    SELECT DATE_FORMAT(o.ordered_at, '%Y-%m-01') AS month,
           p.category,
           SUM(oi.qty * oi.unit_price)          AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p     ON p.id = oi.product_id
    WHERE o.ordered_at >= :since AND o.status <> 'cancelled'
    GROUP BY month, p.category
""")
df = pd.read_sql(q, engine, params={"since": "2023-07-01"}, parse_dates=["month"])
df["revenue"] = df["revenue"].astype("float64")          # Decimal → float for analysis
pivot = df.pivot_table(index="month", columns="category", values="revenue", fill_value=0)
print(pivot.tail())
# pivot.plot()  # in a notebook

# Row-level processing in constant memory
with engine.connect() as conn:
    stream = conn.execution_options(stream_results=True)
    total = 0
    for chunk in pd.read_sql(text("SELECT order_id, qty, unit_price FROM order_items"), stream, chunksize=50_000):
        total += (chunk["qty"] * chunk["unit_price"].astype("float64")).sum()

# Writing back: create the table properly first, then append
with engine.begin() as conn:
    conn.execute(text("""
        CREATE TABLE IF NOT EXISTS monthly_revenue (
          month DATE NOT NULL, category VARCHAR(40) NOT NULL, revenue DECIMAL(12,2) NOT NULL,
          PRIMARY KEY (month, category)) ENGINE=InnoDB"""))
    conn.execute(text("DELETE FROM monthly_revenue WHERE month >= :since"), {"since": "2023-07-01"})
df.to_sql("monthly_revenue", engine, if_exists="append", index=False, method="multi", chunksize=1000,
          dtype={"month": DATE(), "revenue": DECIMAL(12, 2)})` },
  quiz: [
    ['Best way to get monthly revenue per category into pandas?', ['read_sql the raw tables and groupby', 'GROUP BY in the SQL and read the small result', 'Export CSV by hand'], 1, 'Let the database aggregate.'],
    ['What does to_sql(if_exists="replace") do?', ['Upserts rows', 'Drops and recreates the table with guessed types', 'Truncates only'], 1, 'Keys, indexes and precise types are lost.'],
    ['How do you read millions of rows without running out of memory?', ['fetchall()', 'chunksize with stream_results', 'Increase swap'], 1, 'Process one chunk at a time.'],
  ],
},

'alembic-migrations': {
  min: 15,
  learn: ['Explain why schema changes must be versioned', 'Set up Alembic with SQLAlchemy models and a MySQL URL', 'Autogenerate, review and apply migrations', 'Know MySQL-specific migration pitfalls (implicit commits, locking)', 'Run migrations safely in deployment and CI', 'Plan zero-downtime schema changes'],
  met: ['Environments in sync', 'Manual ALTERs', 'Failed deploys', 'Reviewable history'],
  nodes: {
    models: { x: 150, y: 100, l: 'models.py', i: 'code', sub: 'Order.notes added', w: 190 },
    rev: { k: 'doc', x: 460, y: 100, l: 'versions/7f3a_add_notes.py', i: 'doc', sub: 'upgrade / downgrade', w: 260 },
    ver: { k: 'chips', x: 460, y: 280, w: 300, l: 'alembic_version', c: ['a1 init', 'b2 add_orders', '7f3a add_notes'] },
    dev: { k: 'db', x: 800, y: 60, l: 'dev', i: 'db', sub: 'head', w: 130 },
    stg: { k: 'db', x: 800, y: 180, l: 'staging', i: 'db', sub: 'head', w: 140 },
    prod: { k: 'db', x: 800, y: 300, l: 'production', i: 'db', sub: '1 behind', w: 160 },
    note: { k: 'text', x: 470, y: 440, w: 640, l: 'ALEMBIC', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Drift', h: 'Three databases, three schemas',
      p: ['The team changes tables by running `ALTER TABLE` by hand in each environment. Staging got the new `orders.notes` column, production did not; a deploy fails with “Unknown column ‘notes’”. Nobody can say which changes production has, or recreate a database from scratch.', 'Schema changes are code changes. They need versioning, review and a repeatable way to apply them.'],
      c: ['key', 'Migrations are versioned scripts that move a database from one schema version to the next.'],
      show: ['models', 'dev', 'stg', 'prod', 'note'], o: { prod: { s: 'bad', sub: 'no notes column' }, note: { t: 'OperationalError (1054): Unknown column ‘orders.notes’ in ‘field list’' } }, m: ['!no', '!many', '!1', '!no'] },
    { tag: 'THEORY', n: 'Migrations as history', h: 'Theory: schema migrations as a versioned history',
      p: ['A database schema changes over the life of an application, and every environment (each developer’s laptop, CI, staging, production) must go through the **same changes in the same order**. A **migration** is one such change written as code: an `upgrade()` that moves the schema forward and, ideally, a `downgrade()` that moves it back. The ordered list of migrations is the schema’s version history, just as Git commits are the code’s history.',
        'Each database records which migrations it has applied. Alembic stores the current revision id in a one-row table, **alembic_version**; Flyway and Liquibase keep a full table of applied changes. When you run `alembic upgrade head`, Alembic compares that record with the migration scripts and applies the missing ones in order. The schema is therefore reproducible: an empty database plus all migrations yields exactly the production schema.',
        'Alembic organises revisions as a **directed graph**: each script names its `down_revision`. Two developers creating migrations from the same parent produce two **heads** (a branch), which Alembic refuses to apply until someone creates a merge revision (`alembic merge heads`). This mirrors Git branches and is why migration conflicts show up in code review rather than in production.'],
      c: ['key', 'Migrations are the schema’s version history: same scripts, same order, in every environment.'],
      o: { note: { t: 'alembic_version = ‘3f2a…’ → upgrade head applies 4c1b…, 7d9e… in order → schema = code' } } },
    { tag: 'SOLUTION', n: 'Setup', h: 'Alembic setup for MySQL',
      p: ['`pip install alembic`, `alembic init migrations`. In `migrations/env.py`, import your models’ `Base` and set `target_metadata = Base.metadata`, and read the database URL (`mysql+pymysql://…`) from settings or environment variables rather than `alembic.ini`. Configure a naming convention on `MetaData` so constraints get stable names (`fk_orders_customer_id_customers`), which makes later drops and renames reliable.', 'Alembic records each database’s current revision in a one-row table, `alembic_version`.'],
      c: ['tip', 'Stable constraint names (naming_convention) make future migrations predictable in MySQL.'],
      add: ['ver'], o: { ver: { hl: [0, 1] }, note: { t: 'alembic init migrations · env.py: target_metadata = Base.metadata, url from env' } } },
    { tag: 'SOLUTION', n: 'Autogenerate', h: 'Autogenerate, then review',
      p: ['After adding `notes: Mapped[str | None] = mapped_column(Text)` to `Order`, run `alembic revision --autogenerate -m "add order notes"`. Alembic compares models with the live database and writes `op.add_column("orders", sa.Column("notes", sa.Text(), nullable=True))` plus a `downgrade()` that drops it.', 'Always read the generated file: autogenerate cannot detect renames (it sees drop + add, losing data), may miss server defaults or type details, and knows nothing about data migrations. Edit it, then commit it with the code that needs it.'],
      c: ['warn', 'Autogenerate turns a column rename into DROP + ADD. Review every migration.'],
      add: ['rev'], o: { rev: { s: 'good' }, ver: { c: ['a1 init', 'b2 add_orders', '7f3a add_notes'], hl: [2] }, note: { t: 'alembic revision --autogenerate -m "add order notes" → op.add_column("orders", Column("notes", Text))' } }, f: [['models', 'rev', 'good', 'diff']], m: ['no', 'many', '1', '+yes'] },
    { tag: 'SOLUTION', n: 'Apply', h: 'Apply everywhere the same way',
      p: ['`alembic upgrade head` applies all revisions the database has not seen, in order, and updates `alembic_version`. Run it as a deployment step **once** (a release job or CI/CD step) before the new code starts, not from every app instance at startup. `alembic current` shows the revision; `alembic history` lists them.', 'Now dev, staging and production converge to the same schema by running the same scripts.'],
      c: ['key', 'Same migrations, same order, every environment: upgrade head as a single deploy step.'],
      o: { dev: { s: 'good' }, stg: { s: 'good' }, prod: { s: 'good', sub: 'head' }, note: { t: 'deploy: alembic upgrade head (once) → start new app version' } }, f: [['rev', 'dev', 'good', ''], ['rev', 'stg', 'good', ''], ['rev', 'prod', 'good', 'upgrade head']], m: ['+yes', '+0', '+0', 'yes'] },
    { tag: 'PROBLEM', n: 'MySQL specifics', h: 'MySQL quirks that bite migrations',
      p: ['**DDL is not transactional in MySQL**: each ALTER implicitly commits. If a migration runs three ALTERs and the third fails, the first two stay applied and `alembic_version` is not updated; rerunning fails because the first column already exists. Keep one logical DDL change per migration, and make data migrations idempotent.', '**Locking**: some ALTERs rebuild the table and block writes for its duration. Use `ALGORITHM=INSTANT` or `INPLACE, LOCK=NONE` where possible (in Alembic via `mysql_algorithm` or raw `op.execute`), and for huge tables, online schema change tools such as gh-ost or pt-online-schema-change.'],
      c: ['warn', 'A half-applied MySQL migration cannot be rolled back automatically. Small migrations, one DDL each.'],
      o: { prod: { s: 'hot', sub: 'half-applied migration' }, note: { t: 'ALTER 1 ✓ ALTER 2 ✓ ALTER 3 ✗ → no rollback (implicit commits), version not bumped' } } },
    { tag: 'PROBLEM', n: 'Online DDL', h: 'How MySQL applies DDL on a live table',
      p: ['A migration that runs in 20 ms on your laptop can lock production for an hour. MySQL executes ALTER TABLE with one of three **algorithms**. **INSTANT** (MySQL 8.0.12+) changes only metadata: adding a column (at the end, or anywhere since 8.0.29), renaming a column, setting a default. It completes in milliseconds regardless of table size. **INPLACE** rebuilds or modifies the table inside InnoDB while allowing concurrent reads and writes for most of the time (adding a secondary index is the classic example). **COPY** creates a new table, copies every row and swaps, blocking writes throughout.',
        'Ask for the behaviour you expect, so MySQL fails instead of silently choosing a worse one: `ALTER TABLE orders ADD COLUMN note VARCHAR(200), ALGORITHM=INSTANT;` or `ALTER TABLE orders ADD INDEX ix_status (status), ALGORITHM=INPLACE, LOCK=NONE;`. In Alembic, write such statements with `op.execute("ALTER TABLE … , ALGORITHM=INSTANT")` so the clause is kept exactly as written.',
        'Even online DDL needs a brief **metadata lock** at the start and end; if a long-running transaction holds a lock on the table, the ALTER waits, and every new query on the table queues behind the ALTER. Set `lock_wait_timeout` low for migrations, and for very large tables use online schema change tools (gh-ost, pt-online-schema-change), covered in the production capstone.'],
      c: ['warn', 'State ALGORITHM=INSTANT or INPLACE, LOCK=NONE in migrations so MySQL refuses instead of silently copying the table.'],
      table: [['Algorithm', 'What happens', 'Example'], ['INSTANT', 'metadata only, milliseconds', 'ADD COLUMN, RENAME COLUMN'], ['INPLACE', 'online rebuild, reads/writes allowed', 'ADD INDEX'], ['COPY', 'full copy, writes blocked', 'change column type']],
      o: { note: { t: 'ALTER TABLE orders ADD COLUMN note VARCHAR(200), ALGORITHM=INSTANT;' } } },
    { tag: 'SOLUTION', n: 'Zero downtime', h: 'Expand, migrate, contract',
      p: ['During a rolling deploy, old and new code run at the same time, so every migration must work with both. Pattern: **expand** (add nullable column or new table; old code ignores it), deploy code that writes both old and new, **migrate data** in batches, switch reads, then **contract** (drop the old column) in a later release.', 'Renames follow the same three steps. Never rename or drop a column in the same deploy that stops using it.'],
      c: ['key', 'Expand → migrate → contract keeps old and new code working during deploys.'],
      o: { prod: { s: 'good', sub: 'expand/contract' }, note: { t: 'add notes NULL → app writes notes → backfill → (later) make NOT NULL / drop old' } } },
    { tag: 'SOLUTION', n: 'CI', h: 'Guard migrations in CI',
      p: ['In CI, start a MySQL container, run `alembic upgrade head` on an empty database, run tests, and run `alembic check` (fails if models changed without a migration). Optionally test `downgrade -1` then `upgrade head`. This catches forgotten migrations and broken scripts before they reach production.', 'Never edit a migration that already ran in a shared environment; write a new one.'],
      c: ['tip', '`alembic check` in CI catches model changes without migrations.'],
      o: { note: { t: 'CI: docker mysql:8.4 → alembic upgrade head → pytest → alembic check' } }, m: ['yes', '0', '0', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Alembic with MySQL',
      table: [['Command / idea', 'Purpose'], ['alembic init', 'Create migration environment'], ['target_metadata', 'Let autogenerate see models'], ['revision --autogenerate', 'Draft a migration (review it)'], ['upgrade head', 'Apply pending revisions (once per deploy)'], ['MySQL DDL', 'Implicit commit: one DDL per migration'], ['Big tables', 'INSTANT/INPLACE or gh-ost'], ['Expand/contract', 'Zero-downtime changes'], ['alembic check', 'CI guard']],
      c: ['tip', 'Next module: the Java side (JDBC, Hibernate, Spring Data, Liquibase).'],
      o: { note: { t: 'Schema history in Git, applied identically everywhere.' } }, m: ['yes', '0', '0', 'yes'] },
  ],
  code: { title: 'PYTHON', src: `# pip install alembic "sqlalchemy>=2" pymysql
# $ alembic init migrations

# app/models.py — stable constraint names
from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase
class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s",
    })

# migrations/env.py (key lines)
import os
from app.models import Base
config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])   # mysql+pymysql://…
target_metadata = Base.metadata

# migrations/versions/7f3a_add_order_notes.py (reviewed)
from alembic import op
import sqlalchemy as sa

revision = "7f3a"
down_revision = "b2"

def upgrade() -> None:
    # expand: nullable column, instant in MySQL 8 (no table rebuild)
    op.add_column("orders", sa.Column("notes", sa.Text(), nullable=True),
                  mysql_algorithm="INSTANT")

def downgrade() -> None:
    op.drop_column("orders", "notes")

# Data migration in batches (separate revision, idempotent)
def upgrade_backfill() -> None:
    conn = op.get_bind()
    while True:
        n = conn.execute(sa.text(
            "UPDATE orders SET notes = '' WHERE notes IS NULL ORDER BY id LIMIT 5000")).rowcount
        if n == 0:
            break

# Shell
# $ alembic revision --autogenerate -m "add order notes"
# $ alembic upgrade head
# $ alembic current ; alembic history --verbose
# $ alembic check          # CI: fails when models and migrations differ` },
  quiz: [
    ['Why keep one DDL change per migration on MySQL?', ['Style', 'MySQL DDL implicitly commits, so a failing multi-DDL migration is left half-applied', 'Alembic requires it'], 1, 'There is no transactional rollback for DDL in MySQL.'],
    ['What does autogenerate do with a renamed column?', ['Detects the rename', 'Produces drop + add, losing data unless you fix it', 'Nothing'], 1, 'Review and replace with alter_column.'],
    ['Where should `alembic upgrade head` run in production?', ['In every app instance on startup', 'Once per deploy as a release step', 'Manually by whoever remembers'], 1, 'Concurrent runs conflict.'],
  ],
},
};
