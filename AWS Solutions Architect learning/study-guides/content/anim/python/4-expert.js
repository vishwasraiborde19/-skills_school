// ===== EXPERT =====   Every >>> line here is run by content/anim/pytest.py. Timings and sizes were measured with Python 3.15.2 on one Windows computer.
into("advanced",
anim("Always the smallest on top","heapq",`
box a 4.8,0.2,2 2 | place 0 | t
box b 2.4,1.5,2 5 | place 1 | b
box c 7.2,1.5,2 3 | place 2 | b
box d 1.2,2.8,2 9 | place 3 | b
box e 3.6,2.8,2 6 | place 4 | b
a=b
a=c
b=d
b=e
note n 0,4.2,11.8 A list with one rule: every parent is at most as large as its children | | x
# Look at the smallest | It's always at place 0. No searching.
!a
>>> import heapq
>>> h = [9, 5, 3, 2, 6]
>>> heapq.heapify(h)
>>> h[0]
~ 2
n: | t | | The children of place i are at 2i+1 and 2i+2. No arrows needed, just a normal list
# Take it out | The last one jumps to the top, and sinks until it's right again.
n: | g | | The heap keeps its shape: gaps only at the end
a: place 0 | g | | 6
-e
b%e
# Sink | Swap with the smaller child. At most as many times as there are floors.
a: place 0 | t | | 3
c: place 2 | g | | 6
>>> heapq.heappop(h), h[0]
~ (2, 3)
n: | t | | With a million entries, 20 floors: O(log n)
# The 3 largest of many | Keep only a small heap, not a sorted list of everything.
>>> heapq.nlargest(3, [5, 1, 9, 7, 3, 8])
~ [9, 8, 7]
n: | t | | Also works with 50 GB, one at a time: only 3 stay in memory
# Tasks by priority | Pairs of priority and number. The number decides if it's a tie.
a: urgent | r | | (1, 0)
b: later | b | | (2, 1)
c: later | b | | (3, 2)
d: later | b | | (9, 3)
>>> q = []
>>> for i, (prio, job) in enumerate([(5, "mail"), (1, "alarm"), (5, "log")]):
...     heapq.heappush(q, (prio, i, job))
>>> [heapq.heappop(q)[2] for _ in range(3)]
~ ['alarm', 'mail', 'log']
n: | g | | Without the number, Python would compare the jobs themselves. And that can fail
`),
anim("Classes that register themselves","How a class is built",`
box s 0,1.2,3 class Csv(Reader) | your text | b
box t 4.4,1.2,3 type() | builds classes | v
box k 8.8,0.2,3 Csv | a class | x
box r 8.8,2.2,3 Register | {} | x
note n 0,3.8,11.8 A program that reads many formats. New ones should register themselves | | x
# A class is an object too | Something builds it when the file is being read.
s>t | b
t>k | v
k: finished | t
>>> type(3), type(int)
~ (<class 'int'>, <class 'type'>)
# type can be called by hand | Name, parents, contents. That's exactly what the class line does.
>>> Dog = type("Dog", (), {"legs": 4})
>>> Dog().legs
~ 4
n: | v | | A metaclass is a type of your own. You hardly ever need one
# The simple way in | <b>__init_subclass__</b> is called for every new child class.
n: | t | | No list to look after: writing the class is enough
k>r csv | t
r: {csv: Csv} | t
>>> class Reader:
...     known = {}
...     def __init_subclass__(cls, ext, **kw):
...         super().__init_subclass__(**kw)
...         Reader.known[ext] = cls
>>> class Csv(Reader, ext="csv"): pass
>>> class Json(Reader, ext="json"): pass
>>> sorted(Reader.known)
~ ['csv', 'json']
# The catch | The file must have been imported. Otherwise nobody ever reads the class line.
r: {csv: Csv}, json missing | r
n: | r | | That's why Django has INSTALLED_APPS, and pytest looks for test_*.py
# Where you meet it | Django models, SQLAlchemy, pydantic, Enum. They read your fields while the class is being built.
r: {csv: Csv, json: Json} | t
n: | t | | First a function, then a decorator, then __init_subclass__, and only at the very end a metaclass
`),
anim("Goes in as T, comes out as T","Generic functions",`
box i 0,1.2,3 list[str] | goes in | b
box f 4.4,1.2,3 first(xs) | | x
box o 8.8,1.2,3 ? | comes out | x
note n 0,2.9,11.8 A function that gives back the first element. Of what type? | | x
# With Any | The checker gives up, and so does your editor.
f: -> Any | r
i>f | b
f>o | r
o: comes out | r | | Any
n: | r | | first(names).foo() isn't reported. The protection stops here
# With a type variable | T is a gap that's filled in anew at each call.
n: | t | | Now upper() is suggested, and foo() is reported
f: list[T] -> T | t
i>f T = str | t
f>o str | t
o: comes out | t | | str
>>> def first[T](xs: list[T]) -> T:
...     return xs[0]
>>> first(["ana", "ben"]).upper()
~ 'ANA'
# The same function, another type | T = int, so an int comes out.
n: | t | | Written once, right for every type
i: goes in | v | | list[int]
i>f T = int | v
f>o int | v
o: comes out | v | | int
>>> first([1, 2]) + 1
~ 2
# With a condition | T must be able to do something, for example be compared.
f: T: Comparable | g
$ def biggest[T: SupportsLessThan](xs: list[T]) -> T: ...
n: | g | | The bracket syntax exists since 3.12. In older code, you see TypeVar("T")
# For decorators, too | ParamSpec keeps the parameters of the wrapped function.
f: **P -> R | t
$ def timed[**P, R](f: Callable[P, R]) -> Callable[P, R]: ...
n: | t | | Then the editor still knows which arguments a decorated function takes
`));

mod("advanced","adv",{id:"speed",title:"Making it fast: measure first, then change one thing",short:"Speed & memory",blurb:"Profilers, the right data structure, caching, memory per object, and when another language takes over.",
lede:"\"Python is slow\" is half true. Usually it isn't Python, but <b>one place</b> that does something a million times too often. Whoever guesses usually guesses wrong. So this module begins with the measuring tape. All the numbers here were really measured on one computer: yours will be different, but the proportions will be similar.",
tags:["cProfile","timeit","sampling profiler","tracemalloc","cache","__slots__","JIT","free-threading"],
analogy:{icon:"🚿",t:"The bottleneck",p:"If the garden hose is squeezed at one point, it's no use buying a bigger tap. You have to find the <b>bend</b>. And once it's gone, the next narrowest place limits you. So: measure, change one thing, measure again."},
remember:["Measure, change one thing, measure again. In that order.","First a better algorithm, then a better container, and only then small tricks.","A target beforehand: fast enough is finished."],
traps:["Measuring with ten rows and then being surprised by ten million.","A cache that never throws anything away is a memory leak."],
qc:[{q:"A function takes 2% of the time. You make it ten times faster. How much do you gain overall?",o:["10 times","About 2%","20%","Half"],a:1,e:"The other 98% stay as they are. That's Amdahl's law."},{q:"You take the first element of a long list again and again with pop(0). What's better?",o:["A set","collections.deque with popleft()","A tuple","sort()"],a:1,e:"pop(0) moves all the others up by one each time."}]},`
Profiler: Shows where the time goes.
Sampling: Look at the program many times a second, instead of counting every call. Hardly slows it down.
timeit: Measures a small piece by running it very often.
tracemalloc: Shows which line has requested how much memory.
Cache: Remembering results instead of calculating them again.
Amdahl's law: The part you don't improve limits the gain.
JIT: Translates frequently run parts into machine code while running.
Wheel: A ready-built package, often with compiled code in it.`,
{h:"Watch it happen"},
anim("Don't guess, measure","The profiler",`
box a 0,0.2,3.4 read() | ? | b
box b 0,1.3,3.4 clean() | ? | b
box c 0,2.4,3.4 save() | ? | b
box ma 4,0.2,7.8 Share of the time | | x | 0
box mb 4,1.3,7.8 Share of the time | | x | 0
box mc 4,2.4,7.8 Share of the time | | x | 0
note n 0,3.8,11.8 The nightly script takes 40 minutes. Which part is to blame? | | x
# Guess | "Certainly clean(), there's a complicated loop in it." Two days of work, 38 minutes instead of 40.
b: rewritten | r
n: | r | | Even experienced people are usually wrong about this
# Measure | cProfile counts every call and stops the time.
b: ? | b
$ python -m cProfile -s cumtime job.py
ma: 6% | x | 6
mb: 5% | x | 5
mc: 89% | r | 89
c: 2 million commits | r
n: | t | | Nobody had suspected save()
# Repair one place | One transaction instead of two million.
c: 1 transaction | t
mc: 12% | t | 12
ma: 48% | g | 48
mb: 40% | g | 40
n: | t | | Now the others are "the slowest". But only because the total has become so small
# In production, too | A sampling profiler looks in from outside, without restarting.
$ python -m profiling.sampling attach 4711        # new in 3.15
$ py-spy top --pid 4711                          # for older versions
n: | t | | It hardly slows the program down. cProfile does, noticeably
# Small pieces | timeit runs a line so often that the time becomes reliable.
$ python -m timeit -s "s = set(range(1000))" "999 in s"
n: | g | | Always measure with data of the real size
`),
anim("The queue at the till","Why pop(0) is so expensive",`
box a 0,0.3,1.8 1 | | b
box b 2,0.3,1.8 2 | | b
box c 4,0.3,1.8 3 | | b
box d 6,0.3,1.8 4 | | b
box e 8,0.3,1.8 5 | | b
box t 0,1.8,11.8 100,000 elements | | x | 0
note n 0,3.2,11.8 Always take the first one, until the list is empty | | x
# pop(0) | The first one goes. And <b>all</b> the others move up by one place.
-a
b @0,0.3
c @2,0.3
d @4,0.3
e @6,0.3
# Every time | With 100,000 elements, 100,000 steps for a single one.
-b
c @0,0.3
d @2,0.3
e @4,0.3
t: list.pop(0): 0.63 s | r | 100
n: | r | | Ten times as many elements: a hundred times as long. O(n²)
# deque | A container with two open ends. Nothing moves, only a pointer.
t: deque.popleft(): 0.004 s | t | 1
>>> from collections import deque
>>> q = deque([1, 2, 3])
>>> q.popleft(), q
~ (1, deque([2, 3]))
n: | t | | More than 100 times faster, with one line changed
# Which operation is cheap? | list: at the back. deque: at both ends. dict and set: finding.
t: choose by what you do most often | t | 0
n: | t | | Expensive: insert(0, x), "x in list", list + list in a loop
`),
anim("Ask only once","functools.cache",`
box p 0,1.2,2.6 Program | | b
box c 4.2,1.2,3 Memory | empty | x
box s 9,1.2,2.8 Exchange rate | 200 ms | v
note n 0,2.9,11.8 1,000 bills, and for each one the program asks for the dollar rate | | x
# The first time | Not in the memory. So ask, and write it down.
p>c USD? | b
c>s not here | g
s>c 0.92 | v
c: USD: 0.92 | t
c>p 0.92 | t
# All the other times | Straight from the memory. The service isn't asked at all.
p>c*5 USD? | b
c>p*5 0.92 | t
s: rests | x
>>> from functools import lru_cache
>>> asked = 0
>>> @lru_cache(maxsize=100)
... def rate(cur):
...     global asked
...     asked += 1
...     return {"USD": 0.92}[cur]
>>> _ = [rate("USD") for _ in range(1000)]
>>> asked, rate.cache_info().hits
~ (1, 999)
n: | t | | 200 seconds become 0.2
# Old answers | The rate changes. The memory doesn't know that.
s: 0.95 now | r
c: still says 0.92 | r
n: | r | | How old may it be? That's a question for the business, not for technology
# It keeps growing | <b>@cache</b> has no limit. With a million different inputs, the memory fills up.
c: 1 million entries | r
n: | r | | So lru_cache(maxsize=…): the one not used for longest gets thrown out
# Not on everything | Only with the same input = same output, and never on methods without a second thought.
c: maxsize, and clear it | t
>>> rate.cache_clear(); rate.cache_info().currsize
~ 0
n: | g | | On a method, self is part of the key, and the object is never freed
`),
anim("What does an object weigh?","A million points in memory",`
box a 0,0.2,3.8 dict {"x": 1, "y": 2} | | x
box b 0,1.2,3.8 normal class | | x
box c 0,2.2,3.8 tuple (1, 2) | | x
box d 0,3.2,3.8 class with __slots__ | | x
box ma 4.4,0.2,7.4 Bytes each | | x | 0
box mb 4.4,1.2,7.4 Bytes each | | x | 0
box mc 4.4,2.2,7.4 Bytes each | | x | 0
box md 4.4,3.2,7.4 Bytes each | | x | 0
note n 0,4.5,11.8 Four ways of storing two numbers. Measured with tracemalloc, the numbers included | | x
# A dict each | A small cupboard of its own for each one.
ma: about 224 | r | 100
# A normal class | The names are stored only once, in the class. Only the values are in each object.
mb: about 128 | g | 57
# A tuple | Even smaller, but p[0] and p[1] don't say anything.
mc: about 104 | g | 46
# With slots | Fixed places instead of a cupboard. And names all the same.
md: about 88 | t | 39
>>> class P:
...     __slots__ = ("x", "y")
...     def __init__(self, x, y): self.x, self.y = x, y
>>> p = P(1, 2); p.z = 3
~ AttributeError: 'P' object has no attribute 'z'…
n: | t | | With a million: 224 MB or 88 MB. @dataclass(slots=True) does it for you
# And if that isn't enough | No objects at all: one array for x, one for y.
md: NumPy: 16 | t | 7
n: | t | | 8 bytes for each number. But only worth it from about a hundred thousand on
`),
anim("Up the ladder","What you do in which order",`
box a 0,3.4,2.2 1 Measure | | x
box b 2.4,2.7,2.2 2 Algorithm | | x
box c 4.8,2,2.2 3 Container | | x
box d 7.2,1.3,2.2 4 Ready-made | | x
box e 9.6,0.6,2.2 5 Compiled | | x
note n 0,4.9,11.8 The program is too slow. Where do you begin? | | x
# At the bottom | What is "fast enough"? And where does the time go?
a: goal: 2 s | t
# Do less | Not ask 50 times. Not read the same file again. Stop when it's found.
b: factor 10 to 1,000 | t
n: | t | | The largest gains are here, and they cost nothing
# The right container | set instead of list, deque instead of pop(0), generator instead of list.
n: | t | | Often one line changed
c: factor 10 to 1,000 | t
# Let others do it | sorted, sum, Counter, the database, NumPy. They calculate in C.
d: factor 5 to 100 | t
n: | b | | And a newer Python: often a few per cent, without changing a line
# Only then | Numba, Cython, Rust (PyO3), or several processes. Fast, but more work for ever.
e: factor 10 to 100 | g
n: | g | | Most never get up here. The JIT in 3.15 brings about 7 to 8% on average on Linux x86-64 (python.org)
`),
table(["Slow","Fast","Why"],["<code>x in list</code> in a loop","<code>x in set</code>","calculate the place instead of searching"],["<code>s += part</code> in a loop","<code>\"\".join(parts)</code>","otherwise, it may be copied again each time"],["<code>list.pop(0)</code>","<code>deque.popleft()</code>","nothing has to move up"],["one INSERT per commit","one transaction","200 rows: 0.52 s against 0.007 s"],["<code>df.iterrows()</code>","column operation","compiled loop"],["<code>re.search(p, s)</code> many different patterns","<code>re.compile</code> once","small gain: Python remembers the last ones anyway"]),
table(["Measured (3.15.2, one computer)","Time"],["<code>99999 in list</code> (100,000 entries)","913 µs"],["<code>99999 in set</code>","0.03 µs"],["1 million squares: for loop","55 ms"],["the same with <code>sum(x*x for x in …)</code>","77 ms: shorter to write, but <b>not</b> faster"],["4 calculations one after another / 4 threads / 4 processes","1.76 s / 1.85 s / 0.63 s"],["1,000 tasks waiting 0.1 s each, with asyncio","0.11 s"]),
code("Find the memory hog","python",`import tracemalloc

tracemalloc.start()
before = tracemalloc.take_snapshot()

rows = [{"id": i, "name": f"user{i}"} for i in range(100_000)]     # the suspicious part

after = tracemalloc.take_snapshot()
for stat in after.compare_to(before, "lineno")[:3]:
    print(stat)                      # file, line, how much more, how many objects

# Memory grows for days? Take a snapshot every hour and compare.
# The usual suspects: a cache without a limit, a global list, handlers that are never removed.`),
cards(["Measure fairly","teal","Real amount of data","Several times, and take the smallest value","Nothing else running alongside","Write down the numbers before and after"],["Waiting looks different","gold","cProfile shows much time in <code>recv</code> or <code>sleep</code>? Then the program is waiting","It then needs asyncio or fewer requests, not faster code"],["Free-threading and JIT","blue","Free-threaded: a separate build, officially supported since 3.14","It only helps if you really use several threads for calculating","Check that your packages support it","Look: <code>sys._is_gil_enabled()</code>"])
);
ask("internals","A profile shows: 90% of the time in <code>socket.recv</code>. What helps?",["Rewriting the loops in C","Asking for several things at once, or asking less often","__slots__","A faster processor"],1,"The program is waiting for the network, not calculating.");
ask("internals","A service gets more and more memory over days. Which is a typical cause?",["Too many functions","A cache or global list that nothing is ever removed from","Type hints","f-strings"],1,"What can still be reached isn't freed. tracemalloc shows the line.");

mod("speed","tool",{id:"ship",title:"Shipping: from your laptop to other people's computers",short:"Packaging & delivery",blurb:"Wheels, version numbers, a small safe Docker image, CI, and seeing what's going on in production.",
lede:"\"It works on my computer\" isn't enough. Now your code has to go to colleagues, onto a server, or to PyPI: <b>repeatable</b>, tested, and in such a way that you can go back. This is the part that turns a programmer into somebody who gets hired.",
tags:["wheel","src layout","SemVer","Docker","CI","ruff","logging","graceful shutdown"],
analogy:{icon:"📦",t:"The parcel",p:"You don't send a customer the workshop, but a <b>sealed parcel</b>: contents list, version number, everything in it that's needed. Before it goes out, it's checked at the packing table (<b>CI</b>), always in the same way, no matter how much of a hurry you're in."},
remember:["Build once, test it, and deliver exactly that everywhere.","Settings and secrets from outside, never in the image.","Every delivery needs a way back."],
traps:["latest as a tag: nobody knows what's really running.","Copying the whole folder into the image, with .env and .git."],
qc:[{q:"Your library removes a function that others use. From 1.4.2 to …?",o:["1.4.3","1.5.0","2.0.0","1.4.2b"],a:2,e:"Incompatible change: the first number (SemVer)."},{q:"Why do you copy the lock file first in the Dockerfile and the code only afterwards?",o:["Looks nicer","So the layer with the packages is reused when only the code has changed","Docker demands it","For security"],a:1,e:"The code changes ten times a day, the packages once a month."}]},`
Wheel (.whl): The finished package. A ZIP file with a fixed structure.
sdist: The package as source code. Must be built first when installing.
Entry point: Makes a command out of a function: shop = "shop.cli:main".
SemVer: Version MAJOR.MINOR.PATCH: breaks something, new, repaired.
CI: A computer that checks every change automatically.
Linter: Finds suspicious places without running the code. For example ruff.
Trusted Publishing: Upload to PyPI without a stored password.
SIGTERM: The polite request to a program to stop.`,
{h:"Watch it happen"},
anim("Your code becomes a package","From the folder to pip install",`
zone z 0,0.2,4,3.2 Your project | | b
box t 0.3,0.9,3.4 pyproject.toml | name, version | b
box s 0.3,2,3.4 src/shop/ | the code | b
box w 5.6,1.3,3 shop-1.2.0.whl | | x
disk p 9.8,0.3,2 PyPI | or your own | x
box u 9.8,2.3,2 Others | | x
note n 0,3.9,11.8 A colleague wants to use your tool. Send a ZIP file by e-mail? | | x
# Describe it | Name, version, what it needs, and which command it brings with it.
t: name, version | t
$ [project]
$ name = "shop"
$ version = "1.2.0"
$ dependencies = ["httpx>=0.28"]
$ [project.scripts]
$ shop = "shop.cli:main"
# Build it | Out comes one file. It contains only what's needed, without tests and without .git.
t>w | b
&s>w | b
w: finished, 12 KB | t
$ uv build            # or: python -m build
# Upload it | To PyPI, or to a store that only your company sees.
w>p | t
p: shop 1.2.0 | t
n: | g | | A version can never be uploaded twice. A mistake? Then 1.2.1
# Install it | One command, and the tool is there.
n: | t | | A room of its own for each tool, so nothing gets in the way
p>u | t
u: shop --help | t
$ uv tool install shop       # or: pipx install shop
# Why src/? | Otherwise the tests find your folder instead of the installed package, and a forgotten file goes unnoticed.
s: src/ protects you | t
n: | t | | Look into your wheel once: it's only a ZIP file
`),
anim("Small, quick, not as root","A Docker image for Python",`
box a 0,0.2,5 FROM python:3.15-slim | layer 1 | b
box b 0,1.2,5 packages from uv.lock | layer 2 | b
box c 0,2.2,5 COPY src | layer 3 | b
box m 6.6,0.2,5.2 Time to build | | x | 0
box s 6.6,2.2,5.2 Risk | | x
note n 0,3.6,11.8 A container for the shop service | | x
# The wrong order | First copy everything, then install. After every changed comma, all the packages come again.
b: COPY . . | r
c: pip install | r
m: 3 minutes, every time | r | 100
# The right order | First what rarely changes. Docker reuses the unchanged layers.
b: packages from uv.lock | t
c: COPY src | t
m: 5 seconds | t | 4
n: | t | | (The times are examples. The effect is the same everywhere)
# What doesn't belong in it | .env, .git, .venv, tests. They're kept out by .dockerignore.
s: .env in the image! | r
n: | r | | Whoever can download the image can read every layer. Even if you delete the file in a later one
# Not as root | A user of its own. If someone breaks in, they can do less.
n: | t | | Slim image, few tools: less for an attacker to work with
s: USER app, .dockerignore | t
$ USER app
$ CMD ["uvicorn", "shop.api:app", "--host", "0.0.0.0"]
# Stop politely | The square brackets start your program directly, so the SIGTERM reaches it.
c: shuts down cleanly | t
n: | t | | It finishes the current requests, closes the connections, and only then ends
`),
anim("The packing table","CI: every change, the same checks",`
box c 0,1.2,2 git push | | b
box l 2.6,1.2,2 ruff | style, errors | x
box t 5.2,1.2,2 pyright | types | x
box p 7.8,1.2,2 pytest | tests | x
box d 10.2,1.2,1.7 merge | | x
note n 0,2.9,11.8 Five people work on it. Who checks that nothing breaks? | | x
# Quickest first | Unused import? Undefined name? In a second.
c>l | b
l: 1 s | t
$ ruff check . && ruff format --check .
# Then the types | Without running anything.
l>t | t
t: 10 s | t
# Then the tests | On several Python versions at once.
t>p | t
p: 2 red | r
p/d
d: locked | r
n: | r | | Nobody has to say no to anybody. The rule does that
# Repair and try again | The same path once more.
n: | t | | The same path, without exceptions, also for the boss
c>l | b
l>t | t
t>p | t
p: 212 passed | t
p>d | t
d: open | t
# The same things before that | So that you don't wait ten minutes for a missing comma.
$ uv run pre-commit install
n: | t | | If CI takes longer than about ten minutes, nobody waits for it any more. Then make it quicker
`),
anim("What's going on in there?","Logs from production",`
box u 0,1.2,2.2 Ana | "it's broken" | b
box a 3.2,0.2,3 API | | x
box p 3.2,2.2,3 Payment | | x
disk l 7.6,1.2,4.2 Logs | | x
note n 0,3.8,11.8 It runs on a server somewhere. You can't sit next to it with print | | x
# With print | Lines without a time, without an origin, from 200 people mixed up.
a>l here | r
p>l error!! | r
l: whose error? | r
# With logging | Time, level, origin. And the traceback with it.
>>> import logging, sys
>>> logging.basicConfig(stream=sys.stdout, format="%(levelname)s %(name)s %(message)s", force=True)
>>> log = logging.getLogger("shop.pay")
>>> log.warning("declined order=%s amount=%d", "A17", 3000)
~ WARNING shop.pay declined order=A17 amount=3000
l: level, origin, text | t
n: | t | | In an except: log.exception("…"). It adds the whole traceback by itself
# One number for each request | Given out at the front, and passed on everywhere.
u>a | b
a: req=7f3a | t
a>p req=7f3a | t
p: req=7f3a | t
a>l | t
p>l | t
l: search 7f3a: 6 lines | t
n: | t | | Now you can read Ana's story from beginning to end
# Not everything belongs in there | Passwords, card numbers, tokens. Logs are read by many and kept for a long time.
l: no secrets | g
$ log.info("login user_id=%s", user.id)     # not: password
n: | t | | Set the level from outside: INFO normally, DEBUG when you're looking for something
`),
code("Dockerfile and CI","text",`# ---- Dockerfile ----
FROM python:3.15-slim AS build
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv      # better: a fixed version
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project       # only the packages: a layer of its own
COPY src ./src
COPY README.md ./
RUN uv sync --locked --no-dev --no-editable              # now your own code

FROM python:3.15-slim
RUN useradd --create-home app
COPY --from=build /app/.venv /app/.venv                  # without uv, without source folder
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER app
EXPOSE 8000
CMD ["uvicorn", "shop.api:app", "--host", "0.0.0.0", "--port", "8000"]

# ---- .github/workflows/ci.yml (shortened; pin the actions to a commit) ----
jobs:
  test:
    runs-on: ubuntu-latest
    strategy: { matrix: { python: ["3.13", "3.14", "3.15"] } }
    steps:
      - uses: actions/checkout@<commit>
      - uses: astral-sh/setup-uv@<commit>
      - run: uv sync --locked --python \${{ matrix.python }}
      - run: uv run ruff check .
      - run: uv run pyright
      - run: uv run pytest -q`),
table(["Version","Since","Security fixes until (planned)"],["3.15","October 2026","October 2031"],["3.14","October 2025","October 2030"],["3.13","October 2024","October 2029"],["3.12","October 2023","October 2028"],["3.11","October 2022","October 2027"],["3.10 and older","","ended"]),
cards(["Before each delivery","teal","Tests green, lock file in it","Version number and a line in the CHANGELOG","Database change compatible with the old version","How do you go back?"],["Packages from others","red","Is the name spelled correctly? Fake packages live off typing errors","Look for known holes: <code>pip-audit</code>","Fewer dependencies, fewer worries"],["Which Python?","gold","New projects: the newest or the one before it","Libraries: all the supported ones","Update once a year, not once in five"])
);
ask("adv","A container runs as root, and its image contains the .env file. What's the most urgent step?",["Make the image smaller","Block the secrets and create new ones, then take .env out of the image","Rename .env","Restart the container"],1,"What was in an image must be regarded as known. After that: .dockerignore and USER.");
ask("adv","What's the advantage of a lock file in CI (<code>uv sync --locked</code>)?",["It's nicer","CI tests exactly the versions that run in production later","It saves tests","It encrypts packages"],1,"Without it, CI might test another version from the one that's delivered.");

into("cpython",
anim("Who still needs this?","Reference counting and the garbage collector",`
box a 0,0.2,2 a | name | b
box b 0,2,2 b | name | v
box o 4.4,1.1,3 [1, 2] | counter: 0 | t
box? p 8.6,1.1,3 {…} | counter: 1 | g
note n 0,3.6,11.8 You never have to give memory back in Python. Who does it for you? | | x
# Every object counts | How many names or containers point to me?
a>o | b
a=o | b
o: counter: 1 | t
b>o | v
b=o | v
o: counter: 2 | t
>>> import weakref
>>> class Thing: pass
>>> a = Thing(); b = a; w = weakref.ref(a)
# A name goes | One less. But somebody still needs it.
a%o
a: gone | x
o: counter: 1 | t
>>> del a
>>> w() is None
~ False
# The last one goes | Zero: freed at once, not at some point later.
b%o
b: gone | x
o: counter: 0, freed | x
>>> del b
>>> w() is None
~ True
n: | t | | w is a weak reference: it looks without being counted
# The circle | Two that point to each other. Nobody outside needs them, and still both have a 1.
o: counter: 1 | r
+p
o=p | r
p>o | r
>>> import gc
>>> gc.disable()
>>> x, y = Thing(), Thing()
>>> x.other, y.other = y, x
>>> w = weakref.ref(x); del x, y
>>> w() is None
~ False
n: | r | | Counting alone never finds that
# The search party | Now and then, the garbage collector looks for such islands and clears them away.
o%p
o: cleared away | t
p: cleared away | t
>>> _ = gc.collect(); gc.enable()
>>> w() is None
~ True
n: | t | | And that's why you still close files with "with": in a circle, it can take a while
`),
anim("The list books in advance","Why append is so quick",`
box a 0,0.3,2 append 1 | | b
box s1 3,0.3,1.8 place 1 | | x
box s2 5,0.3,1.8 place 2 | | x
box s3 7,0.3,1.8 place 3 | | x
box s4 9,0.3,1.8 place 4 | | x
box m 0,1.8,10.8 Memory | 56 bytes, no places | g
note n 0,3.2,10.8 A list grows. Does it have to move every time? | | x
# The first append | One needed, four booked.
s1: used | t
s2: booked | g
s3: booked | g
s4: booked | g
m: 88 bytes, 4 places | g
>>> import sys
>>> l = []; empty = sys.getsizeof(l)
>>> l.append(1); (sys.getsizeof(l) - empty) // 8
~ 4
# The next three | There's already room. Only write it in.
a: append 2, 3, 4 | b
s2: used | t
s3: used | t
s4: used | t
n: | t | | No moving, no request to the operating system
# Full | The fifth one: a larger place, move everything over, and book in advance again.
a: append 5 | r
m: 120 bytes, 8 places | g
>>> places = set()
>>> for i in range(60):
...     places.add((sys.getsizeof(l) - empty) // 8); l.append(i)
>>> sorted(places)[:6]
~ [4, 8, 16, 24, 32, 40]
n: | g | | About an eighth in advance, always a little more
# On average | One move for many quick ones. Per append, it stays constant: O(1), "amortised".
m: rarely moves | t
n: | t | | insert(0, x) is something else: there, everything has to move up each time
`),
anim("Your code in small steps","Bytecode, and how it gets faster by itself",`
box s 0,0.2,3 a + 1 | your line | b
box b1 4,0,4 LOAD_FAST a | | x
box b2 4,1,4 LOAD_SMALL_INT 1 | | x
box b3 4,2,4 BINARY_OP + | general | x
box k 9.2,1,2.6 Stack | empty | g
note n 0,3.5,11.8 Python doesn't run your text, but a list of small commands | | x
# Translated once | When reading the file. And kept in __pycache__, so that the next start is quicker.
s>b1 | b
>>> import dis
>>> def f(a): return a + 1
>>> [i.opname for i in dis.get_instructions(f)][-2:]
~ ['BINARY_OP', 'RETURN_VALUE']
# A stack of plates | Put a on it. Put 1 on it.
b1: runs | a
b1>k | g
k: a | g
b2: runs | a
b1: done | x
b2>k | g
k: a, 1 | g
# Calculate | Take two off, look: what are they? Numbers? Texts? Then add, and put the result back.
b2: done | x
b3: which types? | r
b3>k | g
k: result | t
n: | r | | The looking takes longer than the adding
# It learns | Always whole numbers? Then the command is replaced by a special one, while it's running.
b3: only for int: quick | t
n: | t | | Since 3.11. With a tiny check in front: if a text does come, back to the general one
# Look for yourself | Run it warm, and then have the replaced commands shown.
>>> for _ in range(5000): _ = f(1)
>>> any("INT" in i.opname and "BINARY" in i.opname for i in dis.get_instructions(f, adaptive=True))
~ True
n: | v | | The JIT goes one step further and makes machine code out of hot parts. Still switched off by default in many builds
`),
anim("Where does the dot look?","What obj.name really does",`
box q 0,1.4,2.2 obj.name | | b
box a 3.4,0,4.4 1 Class: data descriptor | e.g. property | x
box b 3.4,1,4.4 2 Object: its own __dict__ | self.name = … | x
box c 3.4,2,4.4 3 Class: the rest | methods, values | x
box d 3.4,3,4.4 4 __getattr__ | your last chance | x
box r 9,1.4,2.8 Result | | x
note n 0,4.4,11.8 A dot, and behind it four places in a fixed order | | x
# First the guards | Is there something in the class that wants to control reading and writing? A property, for example.
q>a | b
a: no | x
# Then in the object | What was written with self.name = …
q>b | b
b: found | t
b>r | t
r: the object's value | t
>>> class A:
...     name = "class"
>>> x = A(); x.name = "object"; x.name
~ 'object'
>>> del x.name; x.name
~ 'class'
# Methods are in the class | The function is found, and gets the object put in front: a bound method.
b: no | x
q>c | b
c: function | v
c>r + self | v
r: bound method | v
>>> class B:
...     def hi(self): return "hi"
>>> b = B()
>>> B.hi.__get__(b)() == b.hi()
~ True
n: | v | | That's all there is to the magic of self: the function is a descriptor
# Nowhere? | Then __getattr__ is asked. Otherwise: AttributeError.
n: | g | | Only called if the three places before it have found nothing
c: no | x
q>d | g
d: found one | g
d>r | g
r: calculated | g
>>> class Lazy:
...     def __getattr__(self, n): return f"<{n}>"
>>> Lazy().colour
~ '<colour>'
# The guard wins | A property can't be covered up by the object.
a: property: always first | t
b: ignored | x
d: not asked | x
>>> class C:
...     @property
...     def name(self): return "guard"
>>> c = C(); c.__dict__["name"] = "object"; c.name
~ 'guard'
n: | t | | ORMs, pydantic, cached_property and dataclasses are all built on these four steps
`));

mod("cpython","adv",{id:"puzzles",title:"What does this print? Puzzles for the interview",short:"Puzzles",blurb:"Seven short pieces of code that almost everyone gets wrong the first time, solved step by step.",
lede:"In interviews, you're shown five lines and asked: <b>what comes out?</b> It's not about tricks. Behind each puzzle is one rule you already know from this course. Cover up the solution, say your answer aloud, and only then watch the animation.",
tags:["late binding","mutable default","tuple trap","chained comparison","class variables","finally","generators"],
analogy:{icon:"🎩",t:"The magic trick",p:"Once you know where the card is hidden, it's no longer magic. Each of these puzzles has <b>one</b> such place. Whoever finds it can also explain why the bug in the real program appeared."},
remember:["Go line by line: which object, which name, when is it calculated?","Names point to objects. That solves half of all the puzzles.","If you don't know, say what you'd check. That counts too."],
traps:["Answering at once. Take a breath, and draw the names and arrows.","Learning the answers by heart instead of the rule behind them."],
qc:[{q:"<code>print([] == False, not [])</code>",o:["True True","False True","False False","True False"],a:1,e:"An empty list isn't equal to False, but counts as false in a condition."},{q:"<code>a = (1); print(type(a).__name__)</code>",o:["tuple","int","list","An error"],a:1,e:"Brackets don't make a tuple. The comma does: (1,)."}]},`
Late binding: A closure looks up the name only when it's called.
Chained comparison: a < b < c means a < b and b < c.
Short-circuit: and and or stop as soon as the answer is certain.
Singleton: There's only one of it, for example None.`,
{h:"Watch it happen"},
anim("An error, and it worked anyway","t[0] += [2] with a tuple",`
box t 0,1.2,3 t | tuple, fixed | b
box l 5,1.2,3 [1] | list, changeable | t
box e 9.2,1.2,2.6 Result | ? | x
t=l | b
note n 0,2.9,11.8 t = ([1],)   and then   t[0] += [2]. Error, or [1, 2]? | | x
# Your answer? | Say it aloud before you go on.
!t l
# Step 1 | += on a list: first the list itself is extended. It may be.
t>l += [2] | t
l: already changed! | g | | [1, 2]
# Step 2 | Then the result is written back to t[0]. And a tuple doesn't allow that.
l/t
e: TypeError | r
>>> t = ([1],)
>>> t[0] += [2]
~ TypeError: 'tuple' object does not support item assignment
# Both! | An error, <b>and</b> the list has been changed.
e: error AND changed | r
>>> t
~ ([1, 2],)
# The rule | x += y means: x = x.__iadd__(y). Two steps, and the second one can fail.
t: contains only the arrow | b
n: | t | | "Unchangeable" applies to the tuple's arrows, not to what's behind them
`),
anim("Three functions, one i","Late binding",`
box f1 0,0.2,2.8 f[0] | returns i | b
box f2 0,1.3,2.8 f[1] | returns i | b
box f3 0,2.4,2.8 f[2] | returns i | b
box i 5,1.3,2.6 i | 0 | g
box r 9,1.3,2.8 Result | ? | x
note n 0,3.9,11.8 fs = [lambda: i for i in range(3)]. What does each one give back? | | x
# While building | Nobody looks at i. Each function only remembers: "later, look at i".
f1=i | b
f2=i | b
f3=i | b
i: 0, 1, 2 | g
# At the end of the loop | i stays at 2.
i: 2 | r
# When called | Only now do they look. And all three see the same thing.
f1>i | b
&f2>i | b
&f3>i | b
i>r | r
r: [2, 2, 2] | r
>>> fs = [lambda: i for i in range(3)]
>>> [f() for f in fs]
~ [2, 2, 2]
# The cure | A default value is calculated when building. Then each has its own.
f1%i
f2%i
f3%i
f1: i=0 | t
f2: i=1 | t
f3: i=2 | t
i: . | x
r: [0, 1, 2] | t
>>> [f() for f in [lambda i=i: i for i in range(3)]]
~ [0, 1, 2]
n: | t | | In real life: buttons in a loop that all do the same thing
`),
anim("Whose list is it?","Class variable or object",`
box k 4.4,0.2,3 class Dog | tricks = [] | b
box a 0,2,3 rex | | t
box b 8.8,2,3 bella | | v
box r 4.4,2,3 bella.tricks | ? | x
note n 0,3.6,11.8 rex.tricks.append("sit"). What can bella do? | | x
# Where is the list? | In the class. Neither of the dogs has one of its own.
a>k tricks? | t
k: tricks = ["sit"] | r
# bella looks | Not with her. So in the class. And there it says "sit".
b>k tricks? | v
k>r | r
r: ["sit"] | r
>>> class Dog:
...     tricks = []
>>> rex, bella = Dog(), Dog()
>>> rex.tricks.append("sit")
>>> bella.tricks
~ ['sit']
# But with =, it's different | An assignment always creates something in the object itself.
a: tricks = ["roll"] | t
r: still ["sit"] | g
>>> rex.tricks = ["roll"]
>>> bella.tricks
~ ['sit']
n: | g | | Reading looks in the class too. Writing doesn't
# The cure | Give each its own in __init__.
k: __init__: self.tricks = [] | t
b: tricks = [] | t
r: [] | t
n: | t | | Class variables are for things that really apply to everyone: legs = 4
`),
anim("Who has the last word?","return in try and finally",`
box t 0,0.3,3.4 try: return "try" | | b
box f 4.4,0.3,3.6 finally: return "end" | | g
box r 9,0.3,2.8 Result | ? | x
box v 0,2,3.4 return x (is 1) | | b
box w 4.4,2,3.6 finally: x = 2 | | g
box q 9,2,2.8 Result | ? | x
note n 0,3.6,11.8 Two similar functions. What do they give back? | | x
# The first one | return "try" is prepared. But before leaving, finally has to run.
t>f | b
f: also returns | r
f>r | r
r: "end" | r
$ def f():
$     try: return "try"
$     finally: return "end"
# It even swallows errors | If an exception flies in try, the return in finally makes it disappear.
t: 1 / 0 | r
r: "end", no error! | r
n: | r | | Since 3.14, Python warns: SyntaxWarning: 'return' in a 'finally' block
# The second one | The value is already packed. Changing x afterwards doesn't matter any more.
t: . | x
f: . | x
r: . | x
n: | t | | return packs the value first, and only then does finally run
v>w | b
v>q | t
q: 1 | t
>>> def g():
...     x = 1
...     try: return x
...     finally: x = 2
>>> g()
~ 1
# But with a list | What's packed is the arrow. And the list can still be changed.
v: | b | | return x (is [1])
w: | g | | finally: x.append(2)
q: [1, 2] | g
>>> def h():
...     x = [1]
...     try: return x
...     finally: x.append(2)
>>> h()
~ [1, 2]
n: | t | | finally only tidies up. No return, no break in it
`),
anim("Not quite what it looks like","Chains, and and or",`
box a 0,0.2,5 1 < 3 > 2 | | b
box ra 6.4,0.2,5.4 ? | | x
box b 0,1.4,5 False == False in [False] | | b
box rb 6.4,1.4,5.4 ? | | x
box c 0,2.6,5 0 or "" or "x" or 1/0 | | b
box rc 6.4,2.6,5.4 ? | | x
note n 0,4,11.8 Three lines. Take your time | | x
# The first one | Comparisons are chained with and: 1 < 3 and 3 > 2.
ra: 1 < 3 and 3 > 2 | t | | True
>>> 1 < 3 > 2
~ True
# The second one | in and == are comparisons as well! So: False == False <b>and</b> False in [False].
rb: both halves are true | t | | True
>>> False == False in [False]
~ True
>>> (False == False) in [False], False == (False in [False])
~ (False, False)
n: | g | | With brackets, no matter where: False. That's why you never write it like this
# The third one | or gives back the first one that counts as true. Not True, but the value itself.
rc: the rest isn't calculated | t | | "x"
>>> 0 or "" or "x" or 1/0
~ 'x'
n: | t | | 1/0 is never reached. That's short-circuiting
# Practical and dangerous | A default value with or. But what if 0 is a valid value?
b: discount = 0 | r
rb: discount or 10 | r | | 10!
>>> discount = 0
>>> discount or 10
~ 10
>>> 10 if discount is None else discount
~ 0
n: | r | | So ask for None if you mean None
`),
anim("Once through, and empty","Generators and time",`
box g 0,1.2,3.2 g = (x*n for x in nums) | | b
box l 4.6,0.2,3 nums | [1, 2] | t
box m 4.6,2.2,3 n | 10 | t
box r 9,1.2,2.8 list(g) | ? | x
note n 0,3.8,11.8 nums = [1, 2], n = 10, then g is built. Then: nums = [5], n = 100. What comes out? | | x
# When building | Only the very first source is fetched at once: the list [1, 2].
g>l now | b
g=l | b
n: | g | | Everything else waits until somebody asks
# The names change | nums points to another list. The generator still holds the old one.
n: | r | | The generator has the old list, but only the name of n
l: [1, 2], held by g | g
m: 100 | r
# When fetching | Now n is looked up. And finds the 100.
n: | r | | 1 x 100 and 2 x 100
g>m only now | b
g>r | t
r: [100, 200] | t
>>> nums, n = [1, 2], 10
>>> g = (x * n for x in nums)
>>> nums, n = [5], 100
>>> list(g)
~ [100, 200]
# And once more? | It's empty.
r: [] | r
>>> list(g)
~ []
n: | t | | The source at once, the rest late, and only a single pass
`),
anim("Same or equal?","is, == and nan",`
box a 0,0.2,3.2 True == 1 | | b
box ra 4.4,0.2,7.4 ? | | x
box b 0,1.4,3.2 {1: "a", True: "b"} | | b
box rb 4.4,1.4,7.4 ? | | x
box c 0,2.6,3.2 nan == nan | | b
box rc 4.4,2.6,7.4 ? | | x
note n 0,4,11.8 Three questions about being equal | | x
# True is a 1 | bool is a child of int. You can even calculate with it.
ra: bool is a kind of int | t | | True
>>> True == 1, isinstance(True, int), sum([True, False, True])
~ (True, True, 2)
n: | t | | Practical: sum(x > 5 for x in nums) counts
# So the same key | 1, 1.0 and True are equal, with the same hash. The first key stays, the last value wins.
n: | g | | Three keys written, one entry left
rb: one entry | g | | {1: "b"}
>>> {1: "a", True: "b", 1.0: "c"}
~ {1: 'c'}
# Not equal to itself | nan means "not a number", and is unequal to everything.
rc: that's how the standard has it | r | | False
>>> nan = float("nan")
>>> nan == nan, nan in [nan]
~ (False, True)
n: | g | | in first asks for "is", and only then for ==. That's why True. To test: math.isnan(x)
# When is? | Only for None, True, False and Enum values. For everything else, ==.
a: x is None | t
ra: correct | t | | ask for the thing itself
>>> a, b = [1], [1]
>>> a == b, a is b
~ (True, False)
n: | t | | "is" with numbers and texts sometimes works by chance. That's worse than never
`),
table(["Puzzle","Answer","The rule"],["<code>[1, 2, 3][5:]</code>","<code>[]</code>","Slices never raise an IndexError"],["<code>\"a,,b\".split(\",\")</code>","<code>['a', '', 'b']</code>","Empty parts stay. split() without anything removes them"],["<code>all([])</code>, <code>any([])</code>","<code>True, False</code>","There's no counterexample, and no example"],["<code>int(\"08\")</code>, <code>08</code>","<code>8</code>, SyntaxError","In code, a leading zero isn't allowed"],["<code>-7 // 2</code>, <code>int(-7 / 2)</code>","<code>-4, -3</code>","// rounds down, int cuts off"],["<code>\"ab\" * 0</code>","<code>''</code>","zero times"],["<code>print(print(1))</code>","<code>1</code>, then <code>None</code>","print gives back None"],["<code>a = b = []; a is b</code>","<code>True</code>","One list, two names"]),
cards(["How to answer","teal","Say which objects there are and which names point to them","Say when something's calculated: when building or when calling?","Give your answer and the reason","Say how you'd avoid it in real code"],["The six rules behind it","gold","Names point, they don't copy","Default values are calculated once","Closures look late","Reading looks in the class, writing doesn't","Generators run once","== asks the value, is asks the thing"],["Other favourite questions","blue","list or tuple? deepcopy? GIL?","What does a decorator do? And with?","How is a dict built?","When threads, when processes, when asyncio?","How would you find a memory leak?"])
);
ask("internals","<code>x = [[]] * 2; x[0].append(1); print(x)</code>",["[[1], []]","[[1], [1]]","[[], []]","An error"],1,"Twice the arrow to the same inner list.");
ask("internals","<code>def f(a, b=[]): b.append(a); return b</code>, then <code>f(1); print(f(2))</code>",["[2]","[1, 2]","[1]","None"],1,"The default list is made only once, at def.");

into("handson",
anim("What you're going to build","The lab at a glance",`
box a 0,1.2,2.2 1 Script | | x
box b 2.9,1.2,2.2 2 Service | | x
box c 5.8,1.2,2.2 3 Tests, types | | x
box d 8.7,1.2,2.9 4 Fast, in Docker | | x
note n 0,2.9,11.6 Four stages. After each one, you have something that works | | x
# Stage 1 | A project with uv, and a small tool with argparse and a proper exit code.
a: runs on your laptop | t
$ uv init shop
# Stage 2 | From the same function comes a web service. pydantic guards the door.
a>b | b
b: /docs opens | t
$ fastapi dev app.py
# Stage 3 | Tests and types. From now on, you dare to change something.
b>c | b
c: 3 passed | t
$ uv run pytest -q
# Stage 4 | Measure, replace the list with a set, fetch 50 pages at once, pack it in.
c>d | b
d: same everywhere | t
$ docker build -t shop .
# And then | Put it on GitHub, with a README that explains why you did it that way.
n: | t | | In an interview, one finished project that you can explain is worth more than ten certificates
`),
anim("The next twelve weeks","A plan for learning",`
box a 0,0.3,2.8 Weeks 1 to 3 | | x
box b 3,0.3,2.8 Weeks 4 to 6 | | x
box c 6,0.3,2.8 Weeks 7 to 9 | | x
box d 9,0.3,2.8 Weeks 10 to 12 | | x
box w 0,1.9,11.8 Every day | 30 minutes | b
note n 0,3.3,11.8 From beginner to expert doesn't happen by reading. But with a plan, it does | | x
# The foundation | The Beginner level. Type every example yourself, and change something in it.
a: Beginner | t
w: 1 animation, typed out | b
# The craft | Classes, errors, tools, tests, and one exercise a day.
b: Intermediate | t
w: + 1 exercise | b
# Something of your own | A project that you need yourself. The Advanced modules give you the building blocks.
c: Advanced + project | t
w: + 1 commit | b
# Into the depths | Expert level, puzzles, and explain your project to somebody.
d: Expert + interview | t
w: + 1 puzzle, aloud | b
# Fallen behind? | Doesn't matter. Carry on where you are, don't start again from the beginning.
w: 10 minutes also count | g
n: | t | | What you explain to someone else, you've really understood
`));

levels([["Beginner",["zero","flow","text","model","collections","functions"]],["Intermediate",["iter","oop","errors","tooling","testing","solve"]],["Advanced",["webapi","concurrency","realworld","service","frames","design"]],["Expert",["advanced","speed","ship","cpython","puzzles"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];F[1]=["970,000+","packages on PyPI (December 2026)"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";
o.blocks.forEach(b=>(b.cards||[]).forEach(c=>{if(c.h==="Set up")c.li[0]="Python 3.14 or 3.15 from python.org, or <code>uv</code> to manage versions";}));}
