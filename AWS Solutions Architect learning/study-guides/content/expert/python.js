mod("testing","tool",{id:"realworld",title:"Python at work: scripts, data, web and databases",short:"Python at work",blurb:"argparse, subprocess, pydantic, SQL, boto3, pandas and FastAPI.",
lede:"You know the language. Now you use it as it's used in companies: a script for colleagues, checked input, a database, a table with a million rows, and a small web service.",
tags:["argparse","subprocess","pydantic","SQL","pandas","boto3","FastAPI"],
analogy:{icon:"🧰",t:"The workshop",p:"The language is your hands. The standard library is the toolbox that's always there (<code>argparse</code>, <code>subprocess</code>, <code>sqlite3</code>). Packages such as <b>pandas</b> and <b>FastAPI</b> are machines: you set them up once, and they do in a minute what would take you all day."},
remember:["Check data once at the edge of your program, and trust it inside.","Never build SQL or shell commands by joining strings.","In pandas, work with whole columns, not with loops over rows."],
traps:["<code>shell=True</code> with input from outside. That's an open door.","<code>iterrows()</code> over a million rows. The same thing as a column operation is often 100 times faster."],
qc:[{q:"Why <code>cur.execute(\"… WHERE name = ?\", (name,))</code> and not an f-string?",o:["It looks nicer","The value can never become a command: protection against SQL injection","f-strings are slow","The database demands a question mark"],a:1,e:"The command and the value are sent separately."},{q:"What does pydantic do?",o:["Draws charts","Checks and converts incoming data by type hints, with clear errors","Starts threads","Replaces pip"],a:1,e:"Type hints alone check nothing while the program is running."}]},`
argparse: Built in. Reads options such as --days 7 from the command line.
subprocess: Built in. Starts other programs and reads their output.
pydantic: Package that checks data against type hints at runtime.
DataFrame: A table in memory, the basic type of pandas and Polars.
ORM: Turns rows into objects. The best-known is SQLAlchemy.
boto3: The official AWS package for Python.
ASGI: The interface between a web server and an async Python app.`,
fig("Check once at the edge","A small web service, from outside to inside",`
u 0,0 Request | {"item": 3, "n": "2"} | b
p 1,0 pydantic | checks, converts "2" → 2 | g
s 2,0 Your logic | knows only clean data | t
d 3,0 Database | with ? placeholders | v
e 1,1 Wrong? 422 | "n must be > 0" | r
t 2,1 Tests | without web and database | x
u>p 1
p>e 2 | r
p>s 3 | t
s>d 4 | v
t-s 5 | w
1. Anything can come from outside, so check it at the door.
2. Wrong input ends here, with an error that names the field.
3. Inside, you no longer need any <code>if x is None</code>.
4. Values go to the database separately from the command.
5. Logic without web and database can be tested in milliseconds.`),
code("A script that colleagues like to use","python",`#!/usr/bin/env python3
"""Find large files. Example: big.py /var/log --min-mb 50"""
import argparse, logging, subprocess, sys
from pathlib import Path

def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("--min-mb", type=float, default=10, help="default: %(default)s")
    p.add_argument("-v", "--verbose", action="store_true")
    a = p.parse_args()
    logging.basicConfig(level=logging.DEBUG if a.verbose else logging.INFO, stream=sys.stderr)

    if not a.folder.is_dir():
        logging.error("no such folder: %s", a.folder)
        return 2                                        # exit code for the shell
    for f in a.folder.rglob("*"):
        if f.is_file() and (mb := f.stat().st_size / 1e6) >= a.min_mb:
            print(f"{mb:8.1f}  {f}")

    # Another program: a LIST, never a string with shell=True
    r = subprocess.run(["df", "-h", str(a.folder)], capture_output=True, text=True,
                       timeout=10, check=True)
    print(r.stdout)
    return 0

if __name__ == "__main__":
    sys.exit(main())`),
code("Checked input, database, web","python",`# pip install fastapi uvicorn    start: uvicorn app:app --reload    docs: /docs
import sqlite3
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

class Order(BaseModel):
    item: int
    n: int = Field(gt=0, le=100)            # 1 to 100, anything else: 422

app = FastAPI()

def db():
    con = sqlite3.connect("shop.db")
    con.row_factory = sqlite3.Row
    con.execute("CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, item INT, n INT)")
    return con

@app.post("/orders", status_code=201)
def create(o: Order):
    with db() as con:                       # commit, or rollback if there's an error
        cur = con.execute("INSERT INTO orders(item, n) VALUES (?, ?)", (o.item, o.n))
    return {"id": cur.lastrowid}

@app.get("/orders/{oid}")
def read(oid: int):
    row = db().execute("SELECT * FROM orders WHERE id = ?", (oid,)).fetchone()
    if row is None:
        raise HTTPException(404, "unknown order")
    return dict(row)`),
fig("pandas: think in columns","Revenue per city from 4 rows",`
a 0,0 Table | city, price, n | b
b 1,0 New column | price × n | g
c 2,0 groupby city | Berlin: 2 rows · Rome: 2 | v
d 3,0 sum | Berlin 110 · Rome 60 | t
a1 0,1 Berlin 40 1 · Rome 20 2 | Berlin 35 2 · Rome 10 2 | x
b1 1,1 40 · 40 · 70 · 20 | all at once, in C | x
a>b 1
b>c 2 | v
c>d 3 | t
a-a1 1 | w
b-b1 1 | w
1. You write <code>df["total"] = df["price"] * df["n"]</code>. One line for a million rows.
2. <b>Split</b> by city.
3. <b>Apply and combine</b>: Berlin 40 + 70 = 110, Rome 40 + 20 = 60. This pattern solves half of all everyday tasks.`),
code("pandas and AWS","python",`import pandas as pd, boto3

df = pd.read_csv("orders.csv", parse_dates=["created"], dtype={"city": "category"})
df = df.dropna(subset=["price"]).drop_duplicates("id")      # clean up first
df["total"] = df["price"] * df["n"]

per_city = (df[df["created"] >= "2026-12-01"]
            .groupby("city", observed=True)["total"].agg(["sum", "count"])
            .sort_values("sum", ascending=False))
full = df.merge(customers, on="customer_id", how="left", validate="many_to_one")

s3 = boto3.client("s3")                                     # keys come from the role, not the code
s3.upload_file("report.csv", "my-bucket", "reports/2026-12.csv")
for page in s3.get_paginator("list_objects_v2").paginate(Bucket="my-bucket"):
    for o in page.get("Contents", []):                      # more than 1,000? Needs the paginator
        print(o["Key"], o["Size"])`),
cards(["pandas or something else?","teal","Up to about a few million rows: <b>pandas</b>","Faster and with less memory: <b>Polars</b>","SQL on files: <b>DuckDB</b>","More than fits on one machine: <b>Spark</b>"],["Memory tricks","gold","Read only the columns you need: <code>usecols=</code>","<code>category</code> for repeated texts","Large files in pieces: <code>chunksize=100_000</code>","Parquet instead of CSV"])
);
mod("realworld","adv",{id:"advanced",title:"Types, profiling and advanced asyncio",short:"Advanced Python",blurb:"Generics, TypedDict, TaskGroup, semaphores, cProfile, heapq and metaclasses.",
lede:"The difference between a program that works and one that still works with 10,000 users and 10 colleagues: clear types, measured speed and controlled concurrency.",
tags:["generics","Protocol","TaskGroup","semaphore","cProfile","heapq","metaclass"],
analogy:{icon:"🩺",t:"Don't guess, measure",p:"A doctor doesn't operate because something \"feels slow\". First the thermometer, then the X-ray. <b>cProfile</b> is the X-ray for your program: it shows where the time really goes. It's almost never where you think."},
remember:["Measure first, then choose a better data structure, and only then think about C or threads.","TaskGroup: if one fails, the others are cancelled cleanly.","A semaphore limits how many run at once. Without it, you overload others."],
traps:["One blocking call (requests, time.sleep) in async code stops everything.","Writing metaclasses when a decorator or __init_subclass__ would do."],
qc:[{q:"You load 5,000 pages with asyncio. The other server blocks you. What was missing?",o:["A semaphore that allows, say, 20 at once","More threads","A metaclass","A longer timeout"],a:0,e:"Fast isn't the same as polite. Limit the number."},{q:"You need the 10 largest of 10 million values. What's efficient?",o:["Sort everything","heapq.nlargest(10, values)","Ten loops with max","A set"],a:1,e:"The heap only ever keeps 10 values in memory."}]},`
Generic: A type with a gap: list[int] or your own Box[T].
TypedDict: Describes which keys a dict has, for the type checker.
Protocol: "Anything that has a method read()". No inheritance needed.
Profiler: Measures which function takes how much time.
Heap: A structure that always has the smallest value at hand.
Semaphore: Lets only a certain number through at a time.
TaskGroup: Starts several async tasks and waits for all (since 3.11).
Metaclass: The class of a class. It decides how classes are built.`,
code("Types that really help","python",`from typing import Protocol, TypedDict, NotRequired, Self
from dataclasses import dataclass

class User(TypedDict):                 # a dict, but checked by mypy or pyright
    id: int
    name: str
    email: NotRequired[str]

class Readable(Protocol):              # duck typing with a check
    def read(self) -> str: ...

def length(src: Readable) -> int:      # file, StringIO, your own class: anything with read()
    return len(src.read())

class Stack[T]:                        # generic, new syntax since 3.12
    def __init__(self) -> None:
        self._items: list[T] = []
    def push(self, x: T) -> Self:
        self._items.append(x); return self
    def pop(self) -> T:
        return self._items.pop()

s = Stack[int]().push(1).push(2)
s.push("three")                        # the checker complains, the program runs. Types are hints`),
sq("Polite and fast: 100 pages, 3 at a time","TaskGroup with a semaphore",`Program|event loop ; Semaphore|3 places ; Server|remote
0>1 1 tasks 1 to 100 want in | b
1>2 2 tasks 1, 2, 3 go | v
1! 2 4 to 100 wait, without a thread
2>1 3 task 2 finished
1>2 3 task 4 takes its place | v
2>0 4 task 7 fails | r
0! 4 all others are cancelled, one clear error
1. You start all 100 at once. A waiting task costs hardly anything: only a few kilobytes.
2. The semaphore has three places.
3. Whenever one is free, the next goes in.
4. If a task fails, the TaskGroup cancels the rest and reports an <code>ExceptionGroup</code>. With plain <code>gather</code>, the others would simply carry on unnoticed.`),
code("The same as a program","python",`import asyncio, httpx                                   # pip install httpx

async def load(client, gate, url):
    async with gate:                                     # at most 3 in here
        async with asyncio.timeout(10):
            r = await client.get(url)
            r.raise_for_status()
            return len(r.content)

async def main(urls):
    gate = asyncio.Semaphore(3)
    async with httpx.AsyncClient() as client, asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(load(client, gate, u)) for u in urls]
    return [t.result() for t in tasks]                   # here, all are finished

# Something that blocks? Off into a thread, so that the loop stays free
# data = await asyncio.to_thread(old_blocking_function, 42)`),
fig("From slow to fast","Find duplicates among 100,000 customer numbers",`
a 0,0 Program: 95 s | too slow | r
b 1,0 cProfile | 98% in find_double() | b
c 2,0 "x in list" | looks at 100,000 each time | g
d 3,0 set instead of list | one look | t
e 3,1 Program: 0.1 s | measured again | t
f 2,1 C, threads, cache? | not needed any more | x
a>b 1
b>c 2
c>d 3 | t
d>e 4 | t
f-e 4 | w
1. Don't guess. Measure with realistic data. (The times here are an example.)
2. <code>python -m cProfile -s cumtime app.py</code> shows the culprit.
3. Searching in a list looks at every element: 100,000 × 100,000 ÷ 2 = 5 billion comparisons. A set calculates the place.
4. Measure again. Almost always, the better <b>data structure</b> wins, not the cleverer trick.`),
code("Measure, and the right tool","python",`# Where does the time go?
#   python -m cProfile -s cumtime app.py | head -20
#   python -m timeit -s "s=set(range(10**5))" "99999 in s"
#   py-spy top --pid 1234            a running program, without changing it
#   python -X importtime app.py      slow start?
import tracemalloc, heapq
from collections import Counter, deque
from bisect import bisect_left

tracemalloc.start()
...
for line in tracemalloc.take_snapshot().statistics("lineno")[:5]:
    print(line)                      # who uses the memory?

heapq.nlargest(3, [5, 1, 9, 7])      # [9, 7, 5]
Counter("banana").most_common(1)     # [('a', 3)]
deque(maxlen=100)                    # the last 100, popleft() in O(1)
bisect_left([10, 20, 30], 20)        # 1: position in a sorted list, O(log n)`),
table(["Task","Slow","Fast"],["Is x in it?","list: O(n)","set, dict: O(1)"],["Remove at the front","list.pop(0): O(n)","deque.popleft(): O(1)"],["Join many texts","s += t in a loop","\"\".join(list)"],["Always the smallest next","sort again each time","heapq"],["Same calculation again","calculate each time","@functools.cache"],["Numbers by the million","for loop","NumPy"]),
fig("Who builds a class?","From the object to the metaclass",`
o 0,0 rex | an object | b
c 1,0 Dog | its class | t
m 2,0 type | the class of Dog | v
x 3,0 Your own metaclass | a subclass of type | g
h 1,1 __init_subclass__ | usually enough | a
d 2,1 Class decorator | usually enough | a
u 3,1 Used by | ABC, Enum, Django models | x
o>c 1
c>m 2 | v
x>m 3 | g
h-c 4 | w
d-m 4 | w
x-u 3 | w
1. <code>type(rex)</code> is Dog.
2. <code>type(Dog)</code> is <code>type</code>. So classes are objects too, and something builds them.
3. Whoever writes their own metaclass can intervene during building, for example to register every class.
4. You need that very rarely. Simpler: <code>__init_subclass__</code> or a decorator. But you should be able to read it, because frameworks use it.`)
);
terms("data",`
List comprehension: A list in one line: [x*2 for x in nums if x > 0].
datetime: Date and time. Always store with a time zone: datetime.now(timezone.utc).`);
ask("adv","A coroutine calls <code>time.sleep(5)</code>. What happens to the other 1,000 tasks?",["They carry on","They all stand still for 5 seconds","They start threads","They end"],1,"The event loop has only one thread. Use await asyncio.sleep, or to_thread for blocking functions.");
ask("func","<code>subprocess.run(f\"ping {host}\", shell=True)</code> with host from a web form. What's wrong?",["Nothing","Someone can enter <code>x; rm -rf ~</code> and run any command","ping is too slow","The f is missing"],1,"Pass a list without a shell: [\"ping\", \"-c\", \"1\", host], and check the input.");
ask("data","Why is <code>df[\"a\"] * df[\"b\"]</code> so much faster than a loop over the rows?",["It uses several computers","It calculates whole columns in compiled code","It only estimates","It leaves out rows"],1,"The loop creates Python objects for each row, the column operation doesn't.");
lab({title:"Hands-on lab: from a script to a service",blurb:"Build a small shop service with tests, types, profiling and Docker.",lede:"Work through this in one folder with Git. At the end, you'll have something you can show in an interview.",
remember:["Small steps, each with a test and a commit."],traps:["Copying code without changing something in it. Only then do you notice whether you've understood it."],
qc:[{q:"When do you optimise?",o:["At the very beginning","After measuring, when it's really too slow","Never","Before the tests"],a:1,e:"Otherwise you make the wrong 2% faster and the code harder to read."}]},
[["<code>uv init shop && cd shop && uv add fastapi uvicorn</code>","pyproject.toml and a lock file","Projects and packages"],["Write the script big.py from above, run it with <code>--help</code> and a wrong folder","A help text. <code>echo $?</code> shows 2","argparse, exit codes"],["Start the service, open <code>/docs</code>, send n = 0","422 with the name of the field","pydantic"],["Write 3 tests with pytest and FastAPI's TestClient (it needs httpx)","<code>3 passed</code>","Tests without a running server"],["Try to enter <code>1; DROP TABLE orders</code> as a value","It's refused","Why placeholders and types protect"],["Run <code>mypy</code> or <code>pyright</code>, and deliberately pass a str instead of an int","An error before the program starts","Types"],["Build the duplicate search with a list, then with a set, and measure both","Minutes against milliseconds","Data structures"],["Load 50 pages of your own local server: one by one, then with TaskGroup","Many times faster","asyncio"],["Pack it into a Docker image that doesn't run as root","The same service on any machine","Delivery"],["Let a colleague read it, or read it yourself a week later","Three things you'd now write differently","That's how you really get better"]]);
