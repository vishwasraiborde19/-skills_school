// ===== ADVANCED =====   Every >>> line here is run by content/anim/pytest.py. Timings were measured with Python 3.15.2 on one Windows computer.
into("concurrency",
anim("Waiting or calculating?","The first question of all",`
box a 0,0.3,4.4 Job A: fetch 20 web pages | | b
box wa 5,0.3,6.8 CPU busy | | x | 0
box b 0,2,4.4 Job B: resize 20 pictures | | v
box wb 5,2,6.8 CPU busy | | x | 0
note n 0,3.6,11.8 Both take a long time. But for quite different reasons | | x
# Job A waits | The request is on its way. Your computer is bored.
a: waits for the network | b
wa: 1% | t | 1
n: | b | | I/O-bound: network, disk, database. Nearly everything in everyday life
# Job B calculates | No pause. The processor works flat out.
b: calculates | v
wb: 100% | r | 100
n: | v | | CPU-bound: pictures, compressing, encrypting, large loops
# For waiting: several at once | While one waits, the next one can start. One cook, many pots.
a: threads or asyncio | t
wa: 20 at once | t | 5
n: | t | | It doesn't need more processors, only somebody who doesn't stand next to one pot
# For calculating: more hands | One cook can't chop faster just by starting on ten onions.
b: processes | t
wb: 4 cores, each 100% | t | 100
n: | t | | Find this out first. With the wrong tool, it gets slower instead of faster
`),
anim("One key for the kitchen","The GIL, measured",`
box a 0,0.2,2.6 Thread 1 | calculates | b
box b 0,1.4,2.6 Thread 2 | calculates | v
box g 4.4,0.8,3 GIL | one key | g
box c 9.2,0.8,2.6 Python code | runs | t
box r 0,2.8,11.8 Time for 4 calculations | | x
note n 0,4.2,11.8 Four threads on a computer with 16 cores. Four times as fast? | | x
# Only whoever has the key may work | In normal Python, there's one lock for everything: the Global Interpreter Lock.
a>g key | b
g>c | b
b/g
b: waiting | r
g: thread 1 has it | b
# Change every 5 milliseconds | Then it's the other one's turn. Fair, but never both at once.
g: thread 2 has it | v
b>g key | v
g>c | v
b: calculates | v
a: waiting | r
>>> import sys
>>> sys.getswitchinterval()
~ 0.005
# Measured | Four calculations one after another, and with four threads.
r: one after another 1.76 s, 4 threads 1.85 s | r
n: | r | | Not a bit faster. Even a little slower, because of the changing over
# But while waiting … | Whoever waits for the network or the disk hands the key back first.
a: waits, without the key | g
g: free | t
b>g | t
r: 20 x 0.1 s waiting: 2.0 s becomes 0.1 s | t
n: | t | | So for waiting, threads are excellent
# Why does it exist at all? | It protects Python's inner bookkeeping. There's a build without it, too: python3.14t, 3.15t.
>>> sys._is_gil_enabled()      # since 3.13
~ True
n: | v | | Free-threaded: several cores at once. About 1 to 8% slower with a single thread (python.org)
`),
anim("Four kitchens instead of one","Processes",`
box m 0,1.2,2.6 Main program | | b
box p1 5,0,3 Process 1 | own Python | x
box p2 5,1.2,3 Process 2 | own Python | x
box p3 5,2.4,3 Process 3 | own Python | x
box r 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 Everyone gets a kitchen of their own, with a key of their own | | x
# Start them | Each process is a complete Python, with memory of its own.
m>p1 | b
&m>p2 | b
&m>p3 | b
p1: ready | t
p2: ready | t
p3: ready | t
# Send the work over | The data is packed into bytes and unpacked over there (<b>pickle</b>).
m>p1 part 1 | g
&m>p2 part 2 | g
&m>p3 part 3 | g
p1: calculates | v
p2: calculates | v
p3: calculates | v
# And back | Measured with 4: 1.76 s become 0.63 s.
p1>r | t
&p2>r | t
&p3>r | t
r: 2.8 times faster | t
$ with ProcessPoolExecutor(4) as ex:
$     print(list(ex.map(work, parts)))
n: | g | | Not 4 times: starting, packing and unpacking cost something too
# With small tasks, it backfires | If packing takes longer than the work, you lose.
r: slower! | r
m: 1 million mini tasks | r
$ ex.map(f, data, chunksize=10_000)
n: | t | | Give out large portions. And send only what's needed
# Don't forget | On Windows, macOS and (since 3.14) Linux, every process reads your file again.
$ if __name__ == "__main__": main()
m: with a main guard | t
r: . | x
n: | t | | Without it, processes start processes. Python stops that with a RuntimeError
`),
anim("One waiter, a thousand tables","asyncio and the event loop",`
box w 4.6,1.4,2.8 Event loop | the waiter | a
box a 0,0.2,2.8 Task 1 | | b
box b 0,2.6,2.8 Task 2 | | v
box n1 9,0.2,2.8 Network 1 | | x
box n2 9,2.6,2.8 Network 2 | | x
note n 0,4.1,11.8 A single thread. And still a thousand connections at once | | x
# Task 1 orders | It runs until its first <b>await</b>. Then it says: wake me when it's there.
w>a your turn | b
a>n1 request | b
a: sleeping at await | x
# The waiter doesn't wait | He goes straight on to the next table.
w>b your turn | v
b>n2 request | v
b: sleeping at await | x
n: | a | | await means: I'm waiting here, do something else in the meantime
# Whoever's ready first gets served first | Answer 2 arrives. Task 2 carries on exactly where it was.
n: | t | | Not in the order of asking, but in the order of the answers
n2>b answer | t
w>b go on | t
b: finished | t
# A thousand at once | Each one waits 0.1 s. Together: 0.11 s (measured).
n: | t | | One by one, that would be 100 seconds
n1>a answer | t
a: finished | t
>>> import asyncio, time
>>> async def job(i):
...     await asyncio.sleep(0.1)
...     return i
>>> async def main():
...     async with asyncio.TaskGroup() as g:
...         tasks = [g.create_task(job(i)) for i in range(1000)]
...     return sum(t.result() for t in tasks)
>>> t0 = time.perf_counter(); asyncio.run(main())
~ 499500
>>> time.perf_counter() - t0 < 1
~ True
# If the waiter falls asleep | <b>time.sleep(5)</b> or a long calculation inside a task: then everyone stands still.
w: blocked! | r
a: waiting | r
b: waiting | r
$ await asyncio.to_thread(slow_function, x)
n: | r | | In async code, only use things you can await. The rest goes into a thread
`),
anim("Two hands in one till","A race condition, and the lock",`
box a 0,0.3,3 Thread 1 | +1 | b
box b 0,2.3,3 Thread 2 | +1 | v
disk c 5,1.3,2.8 counter | 10 | t
box l 9.2,1.3,2.6 Lock | free | x
note n 0,3.8,11.8 Both want to add 1. Then it must be 12 | | x
# count += 1 is three steps | Read, calculate, write. In between, it can change over.
c>a 10 | b
&c>b 10 | v
a: calculates 11 | b
b: calculates 11 | v
# Both write 11 | One of the two additions is lost.
a>c 11 | r
b>c 11 | r
c: 11 instead of 12 | r
n: | r | | Happens once in a million times. And then always with the customer
# One at a time | Whoever has the lock may read <b>and</b> write. The other one waits at the door.
n: | b | | Reading and writing belong together, so both behind the same door
c: 10 | t
a>l take | b
l: thread 1 | b
b/l
b: waiting | g
a>c 11 | t
c: 11 | t
# Then the next one | It reads the 11, and everything's right.
n: | t | | with lock: gives it back even if there's an error
a: done | t
l: thread 2 | v
b>c 12 | t
b: done | t
c: 12 | t
>>> import threading
>>> lock, count = threading.Lock(), 0
>>> def work():
...     global count
...     for _ in range(10_000):
...         with lock:
...             count += 1
>>> ts = [threading.Thread(target=work) for _ in range(4)]
>>> for t in ts: t.start()
>>> for t in ts: t.join()
>>> count
~ 40000
# Better still: share nothing | Put tasks into a <b>queue</b>. Each one takes its own out.
l: queue.Queue | t
n: | t | | "I have a GIL, so I'm safe" isn't true: it can change over between the steps
`),
anim("Not all at once","Holding back with a semaphore",`
box t 0,1.2,2.6 1,000 tasks | | b
box s 4,1.2,3 Door | Semaphore(10) | x
box v 9,1.2,2.8 The service | can do 10 | t
note n 0,2.9,11.8 You can start a thousand at once. But can the other side take it? | | x
# Without a door | All thousand at the same moment.
t>v*8 1,000 | r
v: 429, 503, errors | r
n: | r | | An attack on your own partner, by accident
# With a door | Only ten are ever inside. Whoever comes out lets the next one in.
n: | t | | 200 tasks started, but never more than 10 inside
v: can do 10 | t
t>s*6 | b
s: 10 of 10 inside | g
s>v*3 10 | t
v: calm | t
>>> import asyncio
>>> peak = now = 0
>>> async def call(door):
...     global peak, now
...     async with door:
...         now += 1; peak = max(peak, now)
...         await asyncio.sleep(0.001)
...         now -= 1
>>> async def main():
...     door = asyncio.Semaphore(10)
...     async with asyncio.TaskGroup() as g:
...         for _ in range(200): g.create_task(call(door))
>>> asyncio.run(main()); peak
~ 10
# And a time limit | If one hangs, it doesn't block its place forever.
n: | g | | Everything that goes outside gets a time limit
s: + timeout(5) | t
>>> async def slow():
...     async with asyncio.timeout(0.01):
...         await asyncio.sleep(10)
>>> asyncio.run(slow())
~ TimeoutError
# If one fails | A TaskGroup stops the others and reports all the errors together.
t: one fails, all stop | g
$ except* ConnectionError as group: ...
n: | t | | No forgotten tasks in the background. That's the advantage over create_task alone
`));

into("realworld",
anim("A tool for the command line","argparse and exit codes",`
box u 0,1.2,2.8 You | | b
box a 4,1.2,3 argparse | checks the input | x
box p 8.6,0.2,3.2 Your function | | x
box e 8.6,2.2,3.2 Exit code | | x
note n 0,3.8,11.8 A script turns into a real tool | | x
# Describe what you expect | Name, type, default value. You get the help text for free.
>>> import argparse
>>> from pathlib import Path
>>> p = argparse.ArgumentParser(prog="big.py")
>>> _ = p.add_argument("folder", type=Path)
>>> _ = p.add_argument("-n", "--top", type=int, default=10)
a: folder, --top 10 | t
# Used correctly | Out of text come finished values of the right type.
u>a logs --top 3 | b
a>p | t
p: top = 3, a number | t
>>> p.parse_args(["logs", "--top", "3"]).top + 1
~ 4
p>e | t
e: 0 = good | t
# Used wrongly | A helpful sentence instead of a traceback. And exit code 2.
u>a logs --top three | r
p: not started | x
a>e | r
e: 2 = used wrongly | r
$ python big.py logs --top three
~ usage: big.py [-h] [-n TOP] folder
~ big.py: error: argument -n/--top: invalid int value: 'three'
# Why the number matters | Other programs only read the number. Cron, CI and && depend on it.
e: 1 = failed | g
$ python backup.py && python delete_old.py
n: | t | | So if something goes wrong: sys.exit("reason"), which means 1. Never just print and carry on
`),
anim("Ask other programs","subprocess without danger",`
box p 0,1.2,2.8 Your program | | b
box s 4.4,1.2,2.8 Shell | | x
box g 8.8,1.2,3 git | | t
note n 0,2.9,11.8 Python starts another program and reads its answer | | x
# With a list | Each part is exactly one argument. No shell in between.
p>g ["git", "log"] | t
g>p text | t
>>> import subprocess, sys
>>> r = subprocess.run([sys.executable, "-c", "print(6 * 7)"],
...     capture_output=True, text=True, check=True, timeout=30)
>>> r.stdout.strip()
~ '42'
# check=True | Otherwise you don't notice that it went wrong.
g: exit code 3 | r
g>p error | r
>>> subprocess.run([sys.executable, "-c", "raise SystemExit(3)"], check=True)
~ subprocess.CalledProcessError: Command …returned non-zero exit status 3.
# The dangerous way | One line of text through the shell. And the name comes from a form.
g: . | x
s: shell=True | r
p>s x; rm -rf ~ | r
s: runs both! | r
n: | r | | The semicolon begins a second command. That's called command injection
# In the list, it stays a text | There's no shell that could interpret anything.
s: not involved | x
p>g "x; rm -rf ~" | t
g: no such branch | t
n: | t | | Never shell=True with anything from outside. The same idea protects you with SQL
`),
anim("The bouncer at the door","pydantic checks data from outside",`
box i 0,1.2,3.2 JSON from outside | | b
box m 4.6,1.2,3 Model | Order | v
box o 9,0.2,2.8 Your code | | x
box e 9,2.2,2.8 Errors | | x
note n 0,3.8,11.8 Data from outside is always wrong, until it has been checked | | x
# The model says what's right | Names, types, limits. Nothing more.
$ class Order(BaseModel):
$     sku: str
$     qty: int = Field(gt=0, le=100)
!m
# Good data | The text "3" becomes the number 3. After that, you can rely on it.
i: {"sku": "lamp", "qty": "3"} | b
i>m | b
m>o | t
o: qty = 3, an int | t
# Bad data | All the errors at once, each with its place.
i: {"qty": 0} | r
o: never sees it | x
i>m | r
m>e | r
e: sku missing, qty > 0 | r
n: | r | | Not "KeyError in line 340", but what the sender has to change
# Once, at the border | Inside, you no longer need an if for every field.
m: at the border | t
e: 422 to the sender | g
o: no checks needed | t
n: | t | | With FastAPI, this happens by itself: type hint in the function, check at the door
`),
anim("A question with gaps","SQLite and placeholders",`
box p 0,1.2,2.8 Program | | b
disk d 8.8,1.2,3 shop.db | 2 users | t
box q 3.6,1.2,4.4 SQL | | x
note n 0,2.9,11.8 A whole database in one file, and it's already part of Python | | x
# Create and fill | No server, no password.
>>> import sqlite3
>>> db = sqlite3.connect(":memory:")
>>> _ = db.execute("CREATE TABLE users(name TEXT, admin INT)")
>>> _ = db.executemany("INSERT INTO users VALUES (?, ?)", [("ana", 1), ("ben", 0)])
>>> db.commit()
p>d | b
# Glued together | The name comes from outside. And contains a quotation mark.
q: … name = 'x' OR '1'='1' | r
p>q | r
q>d | r
d: gives out everyone | r
>>> name = "x' OR '1'='1"
>>> db.execute(f"SELECT name FROM users WHERE name = '{name}'").fetchall()
~ [('ana',), ('ben',)]
n: | r | | SQL injection. One of the oldest attacks, and still one of the most common
# With a gap | A question mark in the SQL, and the value next to it. It can never become a command.
n: | t | | Nobody is called x' OR '1'='1. So: nobody found
q: … name = ? | t
d: 2 users | t
p>q | t
q>d | t
>>> db.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchall()
~ []
# All or nothing | <b>with db:</b> saves at the end, or undoes everything if there's an error.
q: with db: | v
>>> try:
...     with db:
...         _ = db.execute("DELETE FROM users")
...         1 / 0
... except ZeroDivisionError: pass
>>> db.execute("SELECT count(*) FROM users").fetchone()
~ (2,)
d: still 2 users | t
n: | t | | And faster: 200 rows with single commits 0.52 s, in one transaction 0.007 s (measured)
`));

mod("realworld","adv",{id:"service",title:"A web service: from the request to the database and back",short:"A web service",blurb:"FastAPI, layers, transactions, N+1, login and background work, explained with one small shop.",
lede:"An app on the phone, a website, another service: they all talk to a program that <b>waits for requests</b>. Here you see how such a program is put together in Python, so that it still makes sense after a year, and where beginners' services fall over.",
tags:["FastAPI","ASGI","layers","dependency","transaction","N+1","JWT","worker"],
analogy:{icon:"🍽️",t:"A restaurant",p:"The <b>waiter</b> (route) takes the order and checks whether it can be read. The <b>kitchen</b> (service) knows the recipes. The <b>storeroom</b> (repository) knows where the flour is. If the waiter cooks as well, it works with three tables, but not with thirty."},
remember:["Route: translate. Service: decide. Repository: fetch and store.","One request, one database session, one transaction.","What takes longer than about a second goes into the background."],
traps:["A blocking call in an async def route stops all the users.","Giving database rows straight out to the outside. Sooner or later, the password hash is among them."],
qc:[{q:"You use the blocking package requests in a FastAPI route. How do you write the route?",o:["async def","def","Doesn't matter","lambda"],a:1,e:"FastAPI runs normal def routes in a thread pool. In async def, the call would block the event loop."},{q:"A page shows 50 orders and sends 51 queries. What's that called?",o:["Cache miss","N+1 problem","Deadlock","Index scan"],a:1,e:"One for the list, and then one more for each row."}]},`
Web framework: The frame for a web service. FastAPI, Django, Flask.
Route: Which function is responsible for which address.
ASGI: The socket between the web server (uvicorn) and the framework.
ORM: Translates between rows in a table and Python objects. For example SQLAlchemy.
Dependency: Something a route needs and gets given: session, user, settings.
N+1: One query for the list, and another one for each entry.
JWT: A signed pass that's sent along with every request.
Migration: A written step that changes the tables, for example with Alembic.`,
{h:"Watch it happen"},
anim("One request's journey","Four stations, each with one task",`
box c 0,1.3,2 Phone | | b
box r 2.8,1.3,2.2 Route | | x
box s 5.7,1.3,2.2 Service | | x
box p 8.6,1.3,2.8 Repository | | x
disk d 8.6,3,2.8 PostgreSQL | stock: 5 | t
note n 0,4.4,11.6 POST /orders: somebody buys two lamps | | x
# The route translates | Out of JSON becomes a checked object. If something's missing, it ends here with 422.
c>r POST /orders | b
r: JSON to Order | b
# The service decides | May they do that? Is there enough? What does it cost? It doesn't know anything about HTTP.
r>s | b
s: enough in stock? | v
# The repository fetches | The only place with SQL.
s>p stock? | v
p: SQL | t
p>d | t
d>p 5 | t
p>s 5 | t
s: yes, 5 >= 2 | t
# Store it, and back | And the route turns the result into an answer again.
s>p save | v
p>d | t
d: stock: 3, 1 order | t
s>r order 4711 | t
r: 201 Created | t
r>c 201 | t
# Why so many? | You can test the service without the web and without a database: pass in a fake repository.
r: thin | x
s: tested in milliseconds | t
p: exchangeable | x
n: | t | | With 50 lines, one file is fine. Separate when it starts to hurt, not before
`),
anim("Fifty-one questions","The N+1 problem",`
box p 0,1.2,3 Your code | 50 orders | b
disk d 8.8,1.2,3 Database | | t
box q 3.8,1.2,4.2 Queries | 0 | x | 0
note n 0,2.9,11.8 A page with 50 orders, and the customer's name for each | | x
# One for the list | That's all right.
p>d orders? | b
d>p 50 | t
q: 1 | t | 2
# And then one more for each one | In the loop: order.customer.name. It looks like a field, but it's a query.
p>d*8 customer? | r
q: 51 | r | 100
n: | r | | At 2 ms each: 100 ms. With 1,000 orders, 2 seconds. On your test data with 3, you notice nothing
# Fetch everything at once | Tell the ORM beforehand that you need the customers as well.
n: | t | | The number of queries no longer depends on the number of orders
q: 0 | x | 0
p>d orders + customers | t
d>p 50 | t
q: 1 or 2 | t | 4
$ select(Order).options(selectinload(Order.customer))
# How do you notice? | Have the SQL shown, and count it in a test.
$ create_engine(url, echo=True)
n: | t | | "Page opens: at most 5 queries" is a very good test
`),
anim("Your own till for each customer","Session, transaction and pool",`
box a 0,0.2,2.6 Request 1 | | b
box b 0,2.4,2.6 Request 2 | | v
box p 4.4,1.3,3 Pool | 5 connections | x
disk d 9,1.3,2.8 PostgreSQL | | t
note n 0,4,11.8 Opening a connection is expensive. So they're lent out | | x
# Borrow | Each request gets a connection of its own, and a transaction of its own.
a>p | b
b>p | v
p: 3 free | g
p>d*2 | t
# All's well | Commit: the changes apply. The connection goes back into the pool.
a: commit | t
p: 4 free | t
d: request 1 saved | t
# Something goes wrong | Rollback: as if nothing had happened. And it's given back all the same.
b: error, rollback | r
p: 5 free | t
$ def get_db():
$     with Session(engine) as s, s.begin():
$         yield s
n: | v | | Behind yield, it tidies up, like with a fixture
# One shared session for everyone? | Then request 2 sees half of request 1, and one error breaks both.
a: shares the session | r
b: shares the session | r
d: mixed up | r
n: | r | | Never put a session into a global variable
# Forgotten to give back | After a while, the pool is empty, and every request waits.
a: waiting 30 s | r
b: never given back | r
p: 0 free | r
d: bored | x
n: | r | | "QueuePool limit … reached". Nearly always a missing with, or a slow call in the middle of a transaction
`),
anim("Who are you, and may you do that?","Login with a token",`
box u 0,1.2,2.4 Ana | | b
box l 4,0.2,3 /login | | x
box o 4,2.4,3 /orders/7 | | x
disk d 8.8,1.2,3 Users | only hashes | t
note n 0,4,11.8 HTTP forgets you after every answer. How does the service recognise you? | | x
# Log in once | The password is compared with a slow hash. It isn't stored anywhere.
u>l password | b
l>d hash? | b
d>l matches | t
l: pass, valid 15 minutes | t
l>u token | t
u: has a token | t
# Every further request | The token is sent along. The signature proves that nobody has changed it.
u>o Bearer eyJ… | t
o: signature fits: Ana | t
n: | g | | What's inside isn't secret, only protected from being changed. So no passwords in it
# May you do that? | Ana is logged in. But does order 7 belong to her?
o: order 7 belongs to Ben | r
o>u 403 or 404 | r
u: refused | r
n: | r | | Forgetting this check is the most common security hole in web services
# So always both | Who are you (401), and is this yours (403 or 404)? In the query itself, it can't be forgotten.
$ select(Order).where(Order.id == 7, Order.user_id == me.id)
o: only my own orders | t
u: has a token | t
n: | t | | Ready-made building blocks, not your own encryption: argon2 for passwords, PyJWT or Authlib for tokens
`),
anim("I'll let you know","Work in the background",`
box c 0,1.2,2.2 Browser | | b
box a 3.2,1.2,2.6 Service | | t
box q 6.6,1.2,2.2 Queue | 0 | x
box w 9.6,1.2,2.2 Worker | | x
disk d 3.2,2.8,2.6 Job 88 | | x
note n 0,4.2,11.8 Creating a report takes 40 seconds | | x
# Directly in the route | The browser waits. After 30 seconds, something in between hangs up.
c>a report! | b
a: calculating, 40 s | r
a/c 504
n: | r | | The person clicks again. Now it's calculating twice
# Accept it, and answer at once | Write down the job, put it in the queue, and 202: "accepted".
n: | t | | The person gets an answer in a few milliseconds
c>a report! | b
a: accepts | t
a>d | g
d: waiting | g
a>q | g
q: 1 | g
a>c 202, job 88 | t
# Somebody else does it | Another process, perhaps on another computer.
n: | v | | If it falls over, the job is still in the queue
q>w | g
q: 0 | x
w: calculating | v
w>d | t
d: finished, link | t
w: free | t
# Ask now and then | Or let the service call back (webhook, WebSocket).
c>a job 88? | b
a>c finished | t
n: | t | | Celery, RQ, or Dramatiq with Redis. Jobs can come twice: so make them repeatable without damage
`),
code("The small shop, in one piece","python",`# pip install "fastapi[standard]" sqlalchemy
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, select, update
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

engine = create_engine("sqlite:///shop.db")
class Base(DeclarativeBase): pass
class Product(Base):
    __tablename__ = "products"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    stock: Mapped[int]

class OrderIn(BaseModel):                      # what comes in
    product_id: int
    qty: int = Field(gt=0, le=100)

class NotEnough(Exception): ...

def buy(db: Session, product_id: int, qty: int) -> None:          # the service: no HTTP in here
    n = db.execute(update(Product)                                # check and change in ONE step,
        .where(Product.id == product_id, Product.stock >= qty)    # so two buyers can't both get the last one
        .values(stock=Product.stock - qty)).rowcount
    if n == 0:
        raise NotEnough

def get_db():
    with Session(engine) as s, s.begin():      # commit at the end, rollback on an error
        yield s
Db = Annotated[Session, Depends(get_db)]

Base.metadata.create_all(engine)               # in real life: migrations with Alembic
app = FastAPI()

@app.post("/orders", status_code=201)
def create_order(order: OrderIn, db: Db):      # def, not async def: the database call blocks
    try:
        buy(db, order.product_id, order.qty)
    except NotEnough:
        raise HTTPException(409, "not enough in stock")
    return {"ok": True}
# start: fastapi dev app.py        then open http://127.0.0.1:8000/docs`),
table(["Framework","Good for","Comes with"],["FastAPI","APIs, AI services","types, checks, /docs, async"],["Django","websites with many pages, an admin area","ORM, login, admin, forms, migrations"],["Flask","small things, full freedom","almost nothing: you choose"]),
cards(["Before it goes live","teal","Several processes: <code>uvicorn --workers 4</code>, or several containers","<code>/health</code> for the load balancer","Time limits for everything that goes outside","Structured logs with a request ID"],["def or async def?","gold","Only awaitable things inside: <code>async def</code>","Anything blocking (requests, normal database drivers): <code>def</code>","Not sure: <code>def</code>"],["Answer with the right number","blue","201 created, 202 accepted, 204 nothing to say","409 collides with the current state","422 can't be read","Own model for the answer, so nothing slips out"])
);
ask("adv","Two customers buy the last lamp at the same moment. What's the safest way?",["First SELECT stock, then check in Python, then UPDATE","UPDATE … WHERE stock >= qty, and look at the number of rows changed","A sleep in between","A global variable"],1,"Checking and changing happen in a single step in the database. Between SELECT and UPDATE, someone else could get in.");
ask("adv","A route <code>async def report(): time.sleep(10)</code>. What do the other users notice?",["Nothing","The whole process doesn't answer for 10 seconds","Only this user waits","An error"],1,"time.sleep blocks the event loop. Use def, await asyncio.sleep or to_thread.");

mod("service","data",{id:"frames",title:"Working with data: NumPy and pandas",short:"Data: NumPy & pandas",blurb:"Whole columns instead of loops: filter, group, join, clean up, and what to do when it no longer fits into memory.",
lede:"Excel with a million rows? Sales per month, per city, compared with last year? With <b>pandas</b>, that's a few lines. Underneath is <b>NumPy</b>: numbers packed tightly next to each other, on which the processor works whole rows at a time. The trick is to stop thinking in single values and start thinking in <b>whole columns</b>.",
tags:["ndarray","DataFrame","vectorised","groupby","merge","missing values","Parquet"],
analogy:{icon:"🏭",t:"Conveyor belt instead of craftsman",p:"A normal loop is a craftsman: takes a part, unwraps it, looks at what it is, works on it, wraps it up again. A column is a <b>conveyor belt</b> with a million identical parts. Nobody has to look any more: the machine just presses down."},
remember:["No loop over rows. Ask: which operation on the whole column does that?","After every join, check the number of rows.","Look at the data first: head, info, describe, isna."],
traps:["Numbers with leading zeros (postcodes) become numbers when read in. Use dtype=str.","A double key in a join multiplies your rows, and the total is too high."],
qc:[{q:"Orders (1,000 rows) are joined with customers, and afterwards there are 1,040 rows. Why?",o:["pandas rounds","Some customers are in the table twice","Missing values","That's normal"],a:1,e:"Each order is matched with every customer row with this number. validate=\"many_to_one\" would have raised an error."},{q:"Which file format is better than CSV for large tables?",o:["TXT","Parquet","XLSX","JSON"],a:1,e:"It stores by column, compressed, with types, and only needed columns are read."}]},`
NumPy: Fast calculating with many numbers of the same type.
ndarray: NumPy's array: one block of memory, one type.
DataFrame: A table with named columns and an index.
Series: A single column.
Vectorised: One operation for the whole column, without a Python loop.
groupby: Make groups, calculate something for each, put it together again.
Join (merge): Connect two tables by a common key.
NaN / NA: A missing value. Not zero!
Parquet: A file format by column. Small and fast.`,
{h:"Watch it happen"},
anim("Packed or wrapped?","List and NumPy array in memory",`
box l 0,0.2,2.6 Python list | 8 bytes each: an arrow | b
box o1 4,0.2,2.2 1 | 28 bytes | x
box o2 6.6,0.2,2.2 2 | 28 bytes | x
box o3 9.2,0.2,2.2 3 | 28 bytes | x
box a 0,2,2.6 NumPy array | 8 bytes each | t
box b 4,2,7.4 1 2 3 4 5 6 7 8 … | one block, one type | x
note n 0,3.6,11.6 Three million numbers. How do they lie in memory? | | x
# The list contains arrows | Each number is an object somewhere, with type and counter.
l>o1 | b
l>o2 | b
l>o3 | b
>>> import sys
>>> sys.getsizeof(1)
~ 28
n: | g | | Follow the arrow, look at the type, calculate, wrap up a new object. For each single one
# The array contains the numbers | Straight next to each other. The type is written once at the front.
a>b | t
b: all int64 | t
n: | t | | The processor fetches a whole row at once, and calculates several at the same time
# One line instead of a loop | prices * 1.2 means: every single one, in compiled code.
$ prices = np.array([10.0, 20.0, 30.0])
$ prices * 1.2                  # 12, 24, 36
$ prices[prices > 15]           # 20, 30
b: x 1.2, all at once | t
n: | t | | Often 10 to 100 times faster than a loop. It depends on the operation
# A price to pay | Only one type. And a small type can overflow, quite silently.
b: int8: 127 + 1 = -128 | r
n: | r | | Python's own int can't overflow. NumPy's can
`),
anim("Make heaps, count, put together","groupby",`
box t1 0,0,3 Rome | 10 | b
box t2 0,0.9,3 Oslo | 5 | v
box t3 0,1.8,3 Rome | 20 | b
box t4 0,2.7,3 Oslo | 7 | v
box g1 4.6,0.4,2.8 Heap: Rome | | x
box g2 4.6,2.2,2.8 Heap: Oslo | | x
box r 9,1.3,2.8 Result | | x
note n 0,4,11.8 What's the turnover per city? | | x
# Split | Every row goes onto the heap of its city.
t1>g1 | b
&t3>g1 | b
&t2>g2 | v
&t4>g2 | v
g1: 10, 20 | b
g2: 5, 7 | v
# Calculate | For every heap, the same thing: add it up.
g1: sum = 30 | t
g2: sum = 12 | t
# Put together | A new, small table. One row for each group.
g1>r | t
&g2>r | t
r: Rome 30, Oslo 12 | t
$ df.groupby("city")["amount"].sum()
# Several things at once | Give each new column a name.
r: total, orders, mean | t
$ df.groupby("city").agg(total=("amount", "sum"), orders=("amount", "size"))
n: | t | | In SQL, that's GROUP BY. The same idea
# Where are the missing ones? | If the city is empty, the row silently drops out.
t4: 7 | r | | (no city)
g2: sum = 5 | g
r: 7 missing in the total | r
$ df.groupby("city", dropna=False)
n: | r | | So compare: is the sum of all groups equal to the total?
`),
anim("Who belongs to whom?","merge, and why there are suddenly too many rows",`
box o1 0,0.2,3.2 Order A | customer 1 | b
box o2 0,1.3,3.2 Order B | customer 2 | b
box o3 0,2.4,3.2 Order C | customer 9 | b
box c1 4.6,0.2,3 1: Ana | | v
box c2 4.6,1.3,3 2: Ben | | v
box? c3 4.6,2.4,3 2: Ben | entered twice | r
box r 9,1.3,2.8 Result | | x
note n 0,3.9,11.8 Two tables with a common key: the customer number | | x
# inner: only what fits | There's no customer 9. So order C disappears!
o1>c1 | t
o2>c2 | t
o3: gone | r
r: 2 rows | g
n: | g | | Without a message. Perhaps that's right, perhaps turnover is missing
# left: keep all orders | C stays, with an empty name.
n: | t | | Now you can see that something's missing
o3: name: NA | g
r: 3 rows | t
$ orders.merge(customers, on="cust_id", how="left")
# Twice in there | Ben was entered twice. Now order B comes out twice.
+c3
o2>c2 | r
&o2>c3 | r
r: 4 rows: turnover wrong | r
n: | r | | The most common mistake in reports. And it looks perfectly normal
# Have it checked | Say what you expect. Otherwise there's an error, and that's what you want.
c3: error instead of a wrong number | g
r: MergeError | t
$ orders.merge(customers, on="cust_id", how="left", validate="many_to_one")
n: | t | | And a look at len(df) before and after. Two seconds that save a lot of embarrassment
`),
anim("Clean first","What real data looks like",`
box a 0,0.2,2.8 "1.299,00" | price | r
box b 3,0.2,2.8 "03/04/26" | date | r
box c 6,0.2,2.8 " Rome " | city | r
box d 9,0.2,2.8 (empty) | quantity | r
box r 0,1.8,11.8 Table | not usable | x
note n 0,3.2,11.8 Nobody gets clean data. Cleaning up is often more than half of the work | | x
# Look first | How many rows, which types, how much is missing?
$ df.head(); df.info(); df.isna().mean()
r: price is text, 4% missing in quantity | g
# Read it in properly | Say what it looks like, instead of letting pandas guess.
a: 1299.00 | t
b: 2026-04-03 | t
$ pd.read_csv(f, sep=";", decimal=",", thousands=".", dtype={"zip": str})
$ pd.to_datetime(df["date"], format="%d/%m/%y")
n: | g | | 3 April or 4 March? Only the sender knows. Ask!
# Make it the same | " Rome ", "rome" and "ROME" would be three cities.
n: | t | | Remove spaces, and write everything small
c: "rome" | t
$ df["city"] = df["city"].str.strip().str.casefold()
# Missing isn't zero | Leave it out, fill it, or mark it? That's a decision about the subject, not about technology.
d: NA, marked | g
$ df["qty_missing"] = df["qty"].isna()
n: | g | | If you fill with 0, the average drops. Write down what you decided
# Save it, so nobody has to do it again | With types, small, quick.
r: clean, as Parquet | t
$ df.to_parquet("orders.parquet")
n: | t | | Never change the original file. Cleaning is a script, so it can be repeated
`),
anim("Too large for the table","When the memory isn't enough",`
disk f 0,1.2,2.8 orders.csv | 40 GB | b
box m 4.4,1.2,3.2 Memory | 16 GB | x | 0
box r 9,1.2,2.8 Result | | x
note n 0,2.9,11.8 You only want the turnover per month | | x
# Everything in | pandas needs several times the size of the file.
f>m*6 | r
m: full! | r | 100
r: MemoryError | r
# Only what you need | Three columns instead of forty, and a smaller type.
m: usecols, category | g | 60
r: . | x
$ pd.read_csv(f, usecols=["date", "city", "amount"], dtype={"city": "category"})
# In portions | One million rows, add up, forget, the next ones.
f>m | t
m: 1 portion | t | 8
m>r | t
r: running total | t
$ for part in pd.read_csv(f, chunksize=1_000_000): ...
n: | t | | It works for sums and counting. For a median, it doesn't
# Or a tool made for that | DuckDB and Polars read only the needed columns, use all the cores, and don't need everything in memory.
m: a few GB | t | 20
r: finished | t
$ duckdb.sql("SELECT city, sum(amount) FROM 'orders.parquet' GROUP BY city")
n: | t | | On one laptop, that goes a long way. Spark only comes when one computer really isn't enough
`),
code("From the raw file to the answer","python",`# pip install pandas pyarrow
import pandas as pd

orders = pd.read_csv("orders.csv", dtype={"cust_id": "string"}, parse_dates=["date"])
customers = pd.read_csv("customers.csv", dtype={"cust_id": "string", "zip": "string"})

n = len(orders)
df = orders.merge(customers, on="cust_id", how="left", validate="many_to_one")
assert len(df) == n, "the join has changed the number of rows"

report = (
    df.assign(month=df["date"].dt.to_period("M"),
              amount=df["qty"] * df["price"])          # whole columns, no loop
      .query("status == 'paid'")
      .groupby(["month", "city"], dropna=False)
      .agg(turnover=("amount", "sum"), orders=("amount", "size"))
      .reset_index()
      .sort_values(["month", "turnover"], ascending=[True, False])
)
paid = df.loc[df["status"] == "paid"]
assert abs(report["turnover"].sum() - (paid["qty"] * paid["price"]).sum()) < 0.01   # nothing lost?
report.to_parquet("report.parquet")`),
table(["You want …","pandas","SQL"],["Choose rows","<code>df[df[\"qty\"] > 5]</code>","WHERE qty > 5"],["Choose columns","<code>df[[\"a\", \"b\"]]</code>","SELECT a, b"],["New column","<code>df.assign(total=df.a * df.b)</code>","SELECT a*b AS total"],["Group","<code>df.groupby(\"city\").sum()</code>","GROUP BY city"],["Join","<code>a.merge(b, on=\"id\")</code>","JOIN … ON"],["Last 7 days on average","<code>s.rolling(7).mean()</code>","AVG() OVER (…)"],["Long to wide","<code>df.pivot_table(…)</code>","CASE WHEN per column"]),
cards(["Change values properly","teal","<code>df.loc[mask, \"col\"] = value</code>","Not <code>df[mask][\"col\"] = …</code>: that changes a copy","Use <code>assign</code> in a chain"],["From slow to fast","gold","<code>iterrows</code>: slowest","<code>apply</code>: a hidden loop","Column operation, <code>.str</code>, <code>.dt</code>: fast"],["Checks that belong in every script","red","Number of rows before and after a join","Is the sum still the same?","Are keys unique: <code>df[\"id\"].is_unique</code>","How many are missing?"])
);
ask("data","A postcode column contains 01067, but after read_csv it says 1067. What do you do?",["Put zeros in front afterwards","Read the column in as text: dtype={\"zip\": str}","Change the CSV","Nothing"],1,"pandas recognised a number. Postcodes, phone and customer numbers are texts.");
ask("data","The sum of all groups after a groupby is smaller than the total. What's the most likely reason?",["Rounding","Rows with a missing group key were left out","pandas error","The wrong order"],1,"By default, dropna=True. With dropna=False, you get a group of its own for them.");

mod("frames","oop",{id:"design",title:"Good code: types, small parts and refactoring",short:"Good code",blurb:"What makes code easy to change: type hints that find errors, dependencies from outside, and reworking in small steps.",
lede:"Code is written once and read dozens of times, often by you, six months later. Good code isn't clever, but <b>easy to change</b>. Here you see which few habits make the biggest difference, and how to rescue something that's already tangled.",
tags:["type hints","mypy / pyright","dependency injection","Enum","composition","refactoring","pure functions"],
analogy:{icon:"🔌",t:"Plug and socket",p:"A lamp with a <b>plug</b> can be put into any socket, and you can test it at the kitchen table. A lamp whose cable is walled in can't. In code, the plug is a <b>parameter</b>: whatever a function needs, it gets handed in, instead of fetching it itself."},
remember:["Calculate in pure functions, talk to the outside at the edge.","Hand in what a part needs: database, clock, mail.","First a test, then rework, in small steps."],
traps:["Building for the future: five layers for a script with 80 lines.","Any everywhere. Then the type checker is silent and finds nothing."],
qc:[{q:"What do type hints do when the program is running?",o:["They stop wrong types","Nothing: they're checked beforehand, by a tool","They make it faster","They convert"],a:1,e:"Python ignores them when running. mypy, pyright or your editor check them. (pydantic reads them on purpose.)"},{q:"A function calls datetime.now() inside. Why is that hard to test?",o:["It's slow","The result is different every time. Better to hand the time in","datetime is old","It isn't"],a:1,e:"With a parameter now, the test gives a fixed time."}]},`
Type hint: A note saying which type is expected: def f(x: int) -> str.
Type checker: A tool that checks these notes without running the program.
Pure function: Same input, same output, and no effect outside.
Side effect: Everything that changes something outside: file, database, screen.
Dependency injection: Handing in what's needed instead of creating it inside.
Refactoring: Reworking without changing what it does.
Enum: A fixed choice: PAID, OPEN, CANCELLED.
Invariant: Something that must always be true, for example: amount >= 0.`,
{h:"Watch it happen"},
anim("Found before it runs","Type hints and the type checker",`
box c 0,1.2,3.4 find(id) -> User | None | | b
box u 5,1.2,3 find(7).name | your line | x
box t 9.4,0.2,2.4 Type checker | | x
box k 9.4,2.2,2.4 At the customer | | x
note n 0,3.8,11.8 A function finds a user. Or not | | x
# Without types | It works with every test user. Until somebody deletes their account.
c: find(id) | x | | def find(id)
k: None has no name | r
n: | r | | AttributeError, at night, at the customer's
# With types | "User, or None". That's now written down, and the tool takes it at its word.
c: says the truth | t | | -> User | None
t: what if None? | r
k: . | x
$ pyright
~ error: "name" is not a known attribute of "None"
n: | t | | Found in two seconds, without running anything
# Deal with it | After the if, the checker knows that it's a user.
n: | t | | The checker follows your ifs
u: if user is None: … | t
t: OK | t
>>> def greet(name: str | None) -> str:
...     if name is None:
...         return "Hello, guest"
...     return f"Hello, {name.title()}"
>>> greet(None), greet("ana")
~ ('Hello, guest', 'Hello, Ana')
# Python itself doesn't check | It's only a note. While it's running, anything goes.
>>> def double(x: int) -> int: return x * 2
>>> double("ha")
~ 'haha'
t: only beforehand | g
n: | g | | So let the checker run in the editor and in CI. And start with the functions that others use
`),
anim("Put the cable outside","Hand in what's needed",`
box o 4.4,1.2,3 remind() | | b
box c 0,0.2,3 Clock | | x
box m 0,2.2,3 Mail server | | x
box t 8.8,1.2,3 Test | | x
note n 0,3.8,11.8 A function reminds customers whose bill is 14 days late | | x
# Everything walled in | It fetches the time itself, and opens the mail server itself.
o>c now() | r
o>m send | r
t: sends real mails! | r
n: | r | | To test it, you have to wait 14 days, and the customers get test mails
# Pull it out | Both come in as a parameter.
t: . | x
n: | t | | The function no longer knows which clock and which mail server it has
c: hand in | t
m: hand in | t
c>o today | t
m>o send | t
o: only decides | t
>>> from datetime import date, timedelta
>>> def remind(bills, today, send):
...     for who, due in bills:
...         if today - due > timedelta(days=14):
...             send(who)
# In the test | A fixed day, and a list as a "mail server".
n: | t | | No waiting, no mails, and always the same result
t>o 20 Jan, sent.append | t
t: finished in 1 ms | t
>>> sent = []
>>> remind([("ana", date(2027, 1, 1)), ("ben", date(2027, 1, 10))], date(2027, 1, 20), sent.append)
>>> sent
~ ['ana']
# In real life | One place at the start of the program puts the real things in.
c: date.today() | b
m: the real one | b
t: . | x
$ remind(load_bills(), date.today(), mailer.send)
n: | t | | It's called dependency injection, but it's only this: a parameter. You don't need a framework for it
`),
anim("Outside dirty, inside clean","Separate deciding from doing",`
zone z 3.4,0.2,5,2.8 Core: only calculating | | t
box i 0,1.2,2.6 Read | file, web, database | b
box k 4,1.1,3.8 Decide | pure functions | t
box o 9.2,1.2,2.6 Write | file, web, mail | g
note n 0,3.5,11.8 Where do you put the rules of your business? | | x
# Mixed | Read a line, calculate, write to the database, calculate, send a mail …
i>k | r
k>o | r
k: everything mixed up | r
n: | r | | To test one rule, you need a database, a network, and good luck
# Sorted | First get everything in. Then decide. Then bring it out.
k: pure functions | t
i>k data | b
k>o decision | g
n: | t | | The same input always gives the same output
# The core is easy | No preparation, no double, hundreds of tests a second.
n: | t | | Five years as a customer: 10%. From 10,000 on: 5%
>>> def discount(total, years):
...     rate = 10 if years >= 5 else 5 if total >= 10_000 else 0
...     return total * rate // 100
>>> [discount(20_000, 6), discount(20_000, 1), discount(500, 1)]
~ [2000, 1000, 0]
k: 200 tests, 0.1 s | t
# The shell is thin | It contains hardly any ifs. A few tests with the real things are enough.
i: 2 tests | b
o: 2 tests | g
n: | t | | "Functional core, imperative shell". The idea that saves the most tests
`),
anim("Make the wrong thing impossible","Enum and types of your own",`
box a 0,0.3,3.4 status: str | | x
box v 4.6,0.3,3.4 "payed" | a typing error | x
box r 9,0.3,2.8 Result | | x
box b 0,2.2,3.4 Order | | x
box s 4.6,2.2,3.4 paid, without a date | | x
box q 9,2.2,2.8 Result | | x
note n 0,3.8,11.8 An order is open, paid or cancelled | | x
# As a text | Any text fits. A typing error too.
v>a | r
a: takes anything | r
r: never found again | r
n: | r | | if status == "paid" is simply False. Silence
# As an Enum | There are exactly three. Anything else is an error straight away.
n: | t | | Your editor now also suggests the three names
a: takes three values | t | | status: Status
v/a
r: error at once | t
>>> from enum import StrEnum
>>> class Status(StrEnum):
...     OPEN = "open"
...     PAID = "paid"
...     CANCELLED = "cancelled"
>>> Status("payed")
~ ValueError: 'payed' is not a valid Status
>>> Status("paid") is Status.PAID
~ True
# Impossible combinations | Four fields that may each be empty: 16 combinations, of which 3 make sense.
n: | r | | paid = True, date = None: allowed, but nonsense
b: paid: bool, date: None … | r
s>b | r
q: paid when? | r
# One type for each state | "Paid" without a date can't even be built any more.
b: Open or Paid(on) | t
s/b
q: can't be built | t
>>> from dataclasses import dataclass
>>> from datetime import date
>>> @dataclass(frozen=True)
... class Paid:
...     on: date
>>> Paid()
~ TypeError: Paid.__init__() missing 1 required positional argument: 'on'
n: | t | | What can't be built doesn't have to be checked
`),
anim("Rebuild while people live there","Refactoring in small steps",`
box f 0,1.2,3.4 report() | 300 lines | r
box a 5,0,3 load() | | x
box b 5,1.2,3 calculate() | | x
box c 5,2.4,3 write() | | x
box t 9.2,1.2,2.6 Tests | none | r
note n 0,3.9,11.8 A function that nobody dares to touch | | x
# First a photo | What comes out today? Save that as a test, whether it's beautiful or not.
!f
t: 5 photos | g
n: | g | | It's called a characterisation test. It doesn't say "right", only "unchanged"
# Pull one piece out | Only move it, don't improve anything along the way. Tests green? Commit.
n: | b | | Your editor can do that: "Extract method"
f: 220 lines | g
a: 80 lines | t
f>a | t
t: green | t
# The next one | Again: a small step, test, commit.
n: | b | | Every step is so small that it's hardly worth mentioning
f: 90 lines | g
b: 130 lines | t
f>b | t
t: green | t
# And the next | If it's red: go back one step. You lose five minutes, not two days.
n: | t | | report() now reads like a table of contents
f: 10 lines | t
c: 80 lines | t
f>c | t
t: green | t
# Now you can change something | The new rule goes into one clear place, with a test of its own.
b: + new rule | a
t: 5 photos + 1 new | t
n: | t | | Never both at once: either rework, or change what it does. Two separate commits
`),
table(["Smell","What it means","Cure"],["The comment explains what the line does","The name is missing","Pull it out, give it a name"],["<code>def f(a, b, c, d, e, f)</code>","They belong together","A dataclass"],["<code>send(user, True, False)</code>","Nobody knows what True is","Only by name: <code>*, urgent=False</code>"],["The same if in five places","A missing type or dict","A dict with functions, or <code>match</code>"],["utils.py with 900 lines","Nobody knew where it belongs","Sort by topic: money.py, dates.py"],["Copied three times","Now it's worth it","A function. With two copies: wait"]),
cards(["Types that you need every day","blue","<code>list[str]</code>, <code>dict[str, int]</code>","<code>str | None</code>: perhaps missing","<code>Callable[[int], str]</code>: a function","<code>Iterable[T]</code> as input, <code>list[T]</code> as output","<code>def first[T](xs: list[T]) -> T</code> (since 3.12)"],["Names","teal","Functions: verbs. <code>send_invoice</code>","Values: nouns. <code>open_orders</code>","True or False: <code>is_paid</code>, <code>has_stock</code>","With a unit: <code>timeout_s</code>, <code>price_cents</code>"],["In a review, ask","gold","Do I understand it without an explanation?","What happens with empty, None, very large?","Where's the test for it?","Can something be left out?"])
);
ask("oop","<code>def pay(amount, currency=\"EUR\", express=False, test=False)</code>. How do you prevent calls like pay(5, \"EUR\", False, True)?",["With a comment","A star: pay(amount, *, currency=…, express=…, test=…)","With global variables","Not at all"],1,"After the star, the parameters may only be given by name.");
ask("oop","You want to add a feature to a tangled function without tests. What first?",["Rewrite everything","Record today's behaviour in tests, then rework in small steps","Add the feature quickly","Delete it"],1,"Otherwise you don't notice what you break.");
