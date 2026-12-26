// ===== INTERMEDIATE =====   Every >>> line here is run by content/anim/pytest.py
into("iter",
anim("What for does in secret","iter, next and StopIteration",`
box l 0,0.4,3 ["a", "b"] | the list | b
box i 4.6,0.4,3 Bookmark | iterator | x
box x 9,0.4,2.8 x | | x
box e 4.6,2,3 StopIteration | | x
note n 0,3.5,11.9 for x in ["a", "b"]: what happens behind the scenes? | | x
# Ask for a bookmark | The list itself doesn't remember where you are. It hands out a bookmark: an <b>iterator</b>.
>>> it = iter(["a", "b"])
l>i iter() | b
i: before the 1st | g
# Next, please | Each next() gives one element and moves the bookmark on.
>>> next(it)
~ 'a'
i>x | t
x: "a" | t
i: before the 2nd | g
>>> next(it)
~ 'b'
i>x | t
x: "b" | t
i: at the end | g
# Nothing left | Then a special signal comes: StopIteration. for catches it and stops quietly.
i>e | r
e: that's all | g
>>> list(it)
~ []
n: | g | | Used up is used up. For another round, you need a new bookmark
# The same for everything | File, dict, range, database result: whoever has iter and next can go into a for.
l: file, dict, range … | b
x: . | x
e: . | x
>>> list({"x": 1, "y": 2})
~ ['x', 'y']
n: | t | | One simple agreement, and everything fits together. A dict gives its keys
`),
anim("All at once, or one at a time?","List and generator",`
box q 0,1.4,2.6 Numbers | 1 million | b
box a 4.4,0.3,3.6 [x*x for x in …] | list | x
box b 4.4,2.4,3.6 (x*x for x in …) | generator | x
box ma 8.8,0.3,3 Memory | | x | 0
box mb 8.8,2.4,3 Memory | | x | 0
note n 0,4,11.9 One million squares, to be added up | | x
# The list | Calculates everything first and keeps it all.
q>a*4 | b
a: finished, all there | g
>>> import sys
>>> squares = [x * x for x in range(1_000_000)]
>>> sys.getsizeof(squares) // 1_000_000
~ 8
ma: 8 MB + the numbers | r | 100
# The generator | Doesn't calculate anything yet. It's only a recipe.
b: 0 calculated | t
>>> lazy = (x * x for x in range(1_000_000))
>>> sys.getsizeof(lazy) < 300
~ True
mb: about 200 bytes | t | 1
# Only when asked | sum fetches one, adds it, forgets it, fetches the next one.
q>b | t
b: one at a time | t
>>> sum(lazy) == sum(squares)
~ True
n: | t | | The same result, with a fraction of the memory
# But only once | After that, it's empty.
>>> sum(lazy)
~ 0
b: used up | g
n: | r | | 0, without an error. A favourite trap
# When which? | List: you need it several times, want its length, or a place. Generator: one pass, large, or endless.
n: | t | | A file with 50 GB? Line by line, with any computer
`),
anim("The function that takes a break","yield",`
box c 0,1.2,2.6 for loop | | b
box f 4.4,1.2,3.4 countdown(2) | a generator | x
box v 9.4,1.2,2.4 n | | x
note n 0,2.9,11.9 return ends a function. yield only pauses it | | x
# Calling doesn't start anything | You get a generator. Not one line has been run.
>>> def countdown(n):
...     print("start")
...     while n:
...         yield n
...         n -= 1
...     print("end")
>>> g = countdown(2)
f: not started yet | g
# First next | Run up to yield, hand out the value, and <b>fall asleep</b>. With all its variables.
c>f next | b
f: sleeping at yield | v
v: 2 | g
f>c 2 | t
>>> next(g)
~ start
~ 2
# Second next | It wakes up right behind the yield, and carries on.
c>f next | b
v: 1 | g
f>c 1 | t
>>> next(g)
~ 1
# The end | The loop's over, "end" is printed, and then there's nothing more.
c>f next | b
f: finished | x
v: 0 | x
>>> next(g, "nothing left")
~ end
~ 'nothing left'
n: | t | | The second value in next() is for that case, instead of an error
`),
anim("A pipe made of small pieces","Reading a large log line by line",`
disk d 0,0.3,2.6 access.log | 50 GB | b
box a 3.2,0.3,2.4 lines | strip | x
box b 6.2,0.3,2.4 only errors | filter | x
box c 9.2,0.3,2.6 count | | x
box m 0,2,11.9 Memory | | x | 0
note n 0,3.5,11.9 50 GB of log, 8 GB of memory. How many errors? | | x
# read() | Everything into memory at once.
d>a*4 | r
m: 50 GB needed! | r | 100
n: | r | | The computer stops. Or the program is killed
# Line by line | A file is an iterator itself. Each line passes through the whole pipe before the next one comes.
m: 1 line | t | 2
d>a | t
a>b | t
a: working | t
b: working | t
n: | t | | Nothing is stored in between
# Put together | Each piece is a generator and knows nothing about the others.
n: | t | | Only the last piece, sum, sets everything going
b>c | t
c: 2 | t
>>> import io
>>> f = io.StringIO("ok 1\\nERROR a\\nok 2\\nERROR b\\n")
>>> lines = (l.strip() for l in f)
>>> errors = (l for l in lines if l.startswith("ERROR"))
>>> sum(1 for _ in errors)
~ 2
# The toolbox for it | <b>itertools</b>: cut off, put together, in packets.
>>> from itertools import batched, chain, islice
>>> list(batched("abcde", 2))
~ [('a', 'b'), ('c', 'd'), ('e',)]
>>> list(islice(chain([1, 2], [3, 4]), 3))
~ [1, 2, 3]
n: | t | | batched (since 3.12) is ideal for a database: insert 1,000 rows at a time
`));

into("oop",
anim("One plan, many houses","Class, object and self",`
box c 0,1.2,3.2 class Account | the plan | b
box a 5.4,0.3,3 ana | | x
box b 5.4,2.2,3 ben | | x
box m 9.4,1.2,2.4 deposit | method | v
note n 0,3.8,11.9 A bank has many accounts, and they're all built in the same way | | x
# The plan | It says what each account has and can do. There isn't an account yet.
>>> class Account:
...     def __init__(self, owner):
...         self.owner = owner
...         self.balance = 0
...     def deposit(self, amount):
...         self.balance += amount
!c
# Build two | <b>__init__</b> furnishes each new one. Each has its own data.
>>> ana, ben = Account("Ana"), Account("Ben")
c>a | b
&c>b | b
a: balance = 0 | t
b: balance = 0 | t
# self: which one? | ana.deposit(50) is a short form of Account.deposit(<b>ana</b>, 50).
>>> ana.deposit(50)
m>a self = ana | v
a: balance = 50 | t
>>> ana.balance, ben.balance
~ (50, 0)
n: | v | | The method exists once. self says whom it's working for
# If you forget self | Then it's just any name, and it's gone after the call.
>>> class Wrong:
...     def set(self): x = 5
>>> w = Wrong(); w.set(); w.x
~ AttributeError: 'Wrong' object has no attribute 'x'
n: | r | | self.x = 5 stays with the object. x = 5 doesn't
# One for everyone? | What's directly in the class is shared. With a list, that's nearly always a mistake.
>>> class Basket:
...     items = []
>>> Basket().items.append("lamp")
>>> Basket().items
~ ['lamp']
n: | r | | A new basket, and there's already a lamp in it. So: self.items = [] in __init__
`),
anim("From the parents","Inheritance and super()",`
box p 4.4,0.1,3.4 Account | deposit, withdraw | b
box s 0,1.8,3.4 Savings | + interest | t
box g 8.4,1.8,3.4 Student | withdraw: max. 100 | v
box o 4.4,3.2,3.4 my account | | x
note n 0,4.6,11.9 Two special accounts. Write everything twice? | | x
# Is a | A savings account <b>is an</b> account. So it gets everything, and adds something.
>>> class Account:
...     def __init__(self): self.balance = 500
...     def withdraw(self, n): self.balance -= n; return n
>>> class Savings(Account):
...     def interest(self): self.balance *= 1.02
p>s | b
>>> a = Savings(); a.interest(); a.balance
~ 510.0
# Do it differently | The same name in the child replaces that of the parents. <b>super()</b> still calls the old one.
>>> class Student(Account):
...     def withdraw(self, n):
...         return super().withdraw(min(n, 100))
p>g | b
>>> Student().withdraw(300)
~ 100
n: | v | | Only write down what's different
# Where is it looked for? | In the object, in its class, with the parents, at the very top in object.
o: Savings | t
o>s withdraw? | t
s>p not here | t
p>o found | b
>>> [c.__name__ for c in Savings.__mro__]
~ ['Savings', 'Account', 'object']
n: | b | | That's the MRO: the order in which Python looks
# Two parents | Python makes one line out of them. Each one comes only once.
>>> class Both(Savings, Student): pass
>>> [c.__name__ for c in Both.__mro__]
~ ['Both', 'Savings', 'Student', 'Account', 'object']
o: Both | g
n: | g | | It works. But soon nobody can follow it any more
# Has a, instead of is a | A car has an engine, but it isn't one. Then put it in as an attribute.
o: has: account, card, address | t
n: | t | | Composition: usually the better choice. Deeper than two levels of inheritance is rarely good
`),
anim("Less typing","dataclass",`
box a 0,0.3,5 class by hand | 12 lines | r
box b 0,2.1,5 @dataclass | 4 lines | t
box x 7,0.3,4.8 print(p) | | x
box y 7,2.1,4.8 p == q | | x
note n 0,3.7,11.9 A thing that mainly holds data: a point, an order, an address | | x
# By hand | Write everything three times, and the result is still useless.
>>> class P:
...     def __init__(self, x, y):
...         self.x = x
...         self.y = y
>>> print(P(1, 2) == P(1, 2))
~ False
y: False | r
x: <P object at 0x7f…> | r
n: | r | | Two equal points that aren't equal. And when printing, you see nothing
# With a decorator | You name the fields, and Python writes the rest.
n: | t | | __init__, __repr__ and __eq__: written for you
>>> from dataclasses import dataclass, field, replace
>>> @dataclass
... class Point:
...     x: int
...     y: int = 0
>>> Point(1, 2) == Point(1, 2), Point(1)
~ (True, Point(x=1, y=0))
y: True | t
x: Point(x=1, y=0) | t
# Lists as a default value | Python even protects you from the trap with the shared list.
>>> @dataclass
... class Order:
...     items: list = []
~ ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory
>>> @dataclass
... class Order:
...     items: list = field(default_factory=list)
>>> Order()
~ Order(items=[])
n: | t | | default_factory makes a new one each time
# Frozen | Can't be changed, so it's also suitable as a dict key.
>>> @dataclass(frozen=True, slots=True)
... class Money:
...     cents: int
>>> m = Money(500)
>>> m.cents = 1
~ dataclasses.FrozenInstanceError: cannot assign to field 'cents'
>>> replace(m, cents=700), {m: "ok"}[Money(500)]
~ (Money(cents=700), 'ok')
b: frozen=True | t
n: | t | | Doesn't check the types while running. For data from outside: pydantic
`),
anim("If it quacks like a duck","Duck typing and Protocol",`
box f 0,1.2,3 save(target) | calls target.write() | b
box a 5,0,3 A file | has write | t
box b 5,1.2,3 Memory | has write | t
box c 5,2.4,3 A number | doesn't | x
box r 9.4,1.2,2.4 Works? | | x
note n 0,4,11.9 Must the target be a File? Or only be able to do something? | | x
# Whoever has write may join in | save doesn't ask for the class. It just calls write.
f>a | t
r: yes | t
# Something quite different, the same method | For tests, for example: no file, only memory.
f>b | t
>>> import io
>>> def save(target): target.write("hello")
>>> mem = io.StringIO()
>>> save(mem); mem.getvalue()
~ 'hello'
n: | t | | No inheritance, no registration. It fits if it fits
# And if it doesn't fit? | Then you only notice when it's running.
n: | r | | The error comes late, and somewhere inside save
f>c | r
c: no write | r
r: no | r
>>> save(5)
~ AttributeError: 'int' object has no attribute 'write'
# Write down what you expect | A <b>Protocol</b> describes it. The type checker then tells you beforehand.
>>> from typing import Protocol, runtime_checkable
>>> @runtime_checkable
... class Writable(Protocol):
...     def write(self, s: str) -> object: ...
>>> isinstance(mem, Writable), isinstance(5, Writable)
~ (True, False)
r: checked beforehand | t
c: refused by the checker | g
n: | t | | StringIO knows nothing about Writable, and still fits
`),
anim("Looks like a field, is a guard","property",`
box u 0,1.2,2.6 Your code | | b
box g 4.4,1.2,3 Guard | | x
box v 9,1.2,2.8 celsius | 20 | t
note n 0,2.9,11.9 A temperature. Anyone can write anything into it | | x
# Without a guard | -500 degrees. Nobody objects.
u>g -500 | r
g>v | r
v: -500 | r
n: | r | | The coldest possible is -273.15. The error only shows up much later
# With a guard | Reading and writing go through a method. From outside, it still looks like a field.
n: | t | | The wrong value never gets in
g: property | t
>>> class Temp:
...     def __init__(self, c): self.celsius = c
...     @property
...     def celsius(self): return self._c
...     @celsius.setter
...     def celsius(self, c):
...         if c < -273.15:
...             raise ValueError("colder than cold")
...         self._c = c
v: 20 | t
u/g -500
>>> Temp(-500)
~ ValueError: colder than cold
# Calculated on demand | Fahrenheit isn't stored, only derived. So the two can never contradict each other.
>>> class Temp2(Temp):
...     @property
...     def fahrenheit(self): return self.celsius * 9 / 5 + 32
>>> Temp2(20).fahrenheit
~ 68.0
u>g fahrenheit? | b
g>u 68 | t
n: | t | | Without brackets, like a field
# So begin simply | In Java, you write get and set beforehand, just in case. In Python, you take a plain field, and put the guard in later. Nobody has to change their code.
g: later, if needed | x
n: | t | | _c with an underscore: "please don't touch from outside". Only a request, not a lock
`));

into("errors",
anim("Four ways through try","try, except, else, finally",`
box t 0,0.3,2.6 try | | b
box e 3.2,0.3,2.6 except | | x
box l 6.4,0.3,2.6 else | | x
box f 9.6,0.3,2.3 finally | | x
box s 0,1.9,11.9 What happens | | x
note n 0,3.3,11.9 A number is read in and used for dividing | | x
# Everything's fine | try, then else, then finally. except is left out.
>>> def div(text):
...     try:
...         x = 10 / int(text)
...     except ValueError:
...         return "not a number"
...     else:
...         return x
...     finally:
...         print("tidied up")
>>> div("4")
~ tidied up
~ 2.5
t: worked | t
l: goes on | t
f: always | v
s: 2.5 | t
# An expected error | The rest of try is skipped, and it goes on in except.
t: stopped | r
e: ValueError | g
l: . | x
t>e | g
>>> div("abc")
~ tidied up
~ 'not a number'
s: 'not a number' | g
# An unexpected one | There's no except for dividing by zero. The error flies on outside, but finally still runs.
e: doesn't fit | x
s: ZeroDivisionError | r
>>> div("0")
~ tidied up
~ ZeroDivisionError: division by zero
n: | v | | finally comes every time. So tidying up belongs there
# The worst line in Python | <b>except: pass</b>. It also swallows typing errors, and you search for days.
e: except: pass | r
s: silence | r
n: | r | | Only catch what you expect and can deal with. Let everything else be loud
`),
anim("Up the stairs","Where is an error caught?",`
box a 0,0.2,4 main() | catches FileNotFoundError | t
box b 1.4,1.4,4 load() | catches nothing | x
box c 2.8,2.6,4 read("shop.toml") | | x
box m 8,0.2,3.8 Message | | x
box w 8,2.6,3.8 Cause | | x
note n 0,4.1,11.9 main calls load, load calls read. The file isn't there | | x
# At the very bottom, something happens | read can't do anything about it. So up it goes.
c: FileNotFoundError | r
c>b | r
# One floor up | load catches nothing either. It's simply left at this line.
b: left | r
b>a | r
n: | g | | Nothing has to be passed on by hand. That's the advantage over error codes
# Somebody who knows what to do | Only main knows whether to take default values, or stop.
a: caught | t
a>m | t
m: no settings, taking defaults | t
n: | t | | Catch it where you can do something sensible. Not earlier
# Translate it | Callers of load should know nothing about files. So raise your own error, and <b>from e</b> keeps the cause.
>>> class ConfigError(Exception): pass
>>> def load(path):
...     try:
...         return open(path).read()
...     except FileNotFoundError as e:
...         raise ConfigError(f"no settings in {path}") from e
>>> try:
...     load("nope.toml")
... except ConfigError as e:
...     print(e, "<-", type(e.__cause__).__name__)
~ no settings in nope.toml <- FileNotFoundError
m: ConfigError | a
w: FileNotFoundError | g
n: | t | | In the log, you see both. Without from, it looks like an accident while handling the error
`),
anim("Who closes the door?","with and context managers",`
box p 0,1.2,2.6 Program | | b
box d 4.6,1.2,2.8 The file | closed | x
box c 9.4,1.2,2.4 Open files | 0 | t
note n 0,2.9,11.9 Whoever opens something has to close it again | | x
# By hand | open … close. And if there's an error in between?
p>d open | b
d: open | g
c: 1 | g
p: error! | r
n: | r | | close is never reached. After some thousand files: "too many open files"
# with | Open when going in, close when going out. No matter <b>how</b> you go out.
p: with open(…) as f: | b
d: open | g
p>d | b
p: error! | r
d: closed | t
c: 0 | t
n: | t | | With return, break and errors too
# Behind it | Two methods: one for going in, one for going out.
n: | b | | You can write your own for anything that has to be tidied up
>>> class Door:
...     def __enter__(self): print("open"); return self
...     def __exit__(self, kind, err, tb): print("closed, because of", kind and kind.__name__)
>>> with Door():
...     1 / 0
~ open
~ closed, because of ZeroDivisionError
~ ZeroDivisionError: division by zero
# The short way | A generator with one yield: before it, going in; after it, going out.
>>> from contextlib import contextmanager
>>> @contextmanager
... def door():
...     print("open")
...     try: yield
...     finally: print("closed")
>>> with door(): print("inside")
~ open
~ inside
~ closed
n: | t | | For files, locks, database transactions, stopwatches. Always when there's a "before" and an "after"
`),
anim("Write without fear","Saving a file so that it's never half finished",`
box p 0,1.2,2.6 Program | | b
disk a 5,0.2,3.4 settings.json | 200 lines | t
disk? b 5,2.2,3.4 settings.tmp | | x
box r 9.6,1.2,2.2 Afterwards | | x
note n 0,3.8,11.9 A settings file is to be saved again | | x
# Straight into the file | "w" empties it <b>at once</b>. Only then is it written.
p>a write | r
a: 0 lines … | g
p: crash! | r
a: 12 of 200 lines | r
r: broken | r
n: | r | | The old contents gone, the new ones not there yet
# Next to it | First write a second file, completely.
p: second attempt | b
a: 200 lines, old | t
+b
p>b | b
b: 200 lines, new | t
r: . | x
n: | t | | If it crashes now, the old one is still whole
# Then swap | <b>replace</b> exchanges the name in one step. Nobody ever sees half a file.
n: | t | | os.replace: all or nothing
b>a replace | t
a: 200 lines, new | t
-b
r: whole | t
>>> import json, os, tempfile
>>> from pathlib import Path
>>> def save(path, data):
...     tmp = path.with_suffix(".tmp")
...     tmp.write_text(json.dumps(data), encoding="utf-8")
...     os.replace(tmp, path)
>>> f = Path(tempfile.mkdtemp()) / "settings.json"
>>> save(f, {"lang": "pt"})
>>> f.read_text(encoding="utf-8"), [x.name for x in f.parent.iterdir()]
~ ('{"lang": "pt"}', ['settings.json'])
# pathlib instead of text | Put paths together with /, and it's right on every system.
>>> p = Path("data") / "2026" / "report.csv"
>>> p.name, p.suffix, p.stem
~ ('report.csv', '.csv', 'report')
n: | t | | The same trick is used by databases and editors
`));

into("tooling",
anim("A room of its own for every project","Virtual environments",`
box a 0,0.3,3 Project A | needs pandas 2 | b
box b 0,2.3,3 Project B | needs pandas 3 | v
disk g 5,1.3,3 One shared place | empty | x
disk? ea 9,0.3,2.8 A/.venv | pandas 2 | b
disk? eb 9,2.3,2.8 B/.venv | pandas 3 | v
note n 0,3.9,11.9 Two projects on one computer | | x
# All in one place | A installs pandas 2, B installs pandas 3. There's only room for one.
a>g pandas 2 | b
g: pandas 2 | b
b>g pandas 3 | v
g: pandas 3 | r
a: broken | r
n: | r | | Nothing was changed in A, and it doesn't run any more
# Each its own | A folder with its own packages. That's all there is to it.
n: | t | | In front of the prompt you then see (.venv)
g: . | x
+ea eb
a: needs pandas 2 | b
a>ea | b
&b>eb | v
$ python -m venv .venv
$ source .venv/bin/activate       # Windows: .venv\\Scripts\\activate
$ python -m pip install "pandas<3"
# How do I know where I am? | Ask Python.
>>> import sys
>>> sys.prefix == sys.base_prefix
~ True
n: | g | | True: no environment. False: you're in one
# Broken? Throw it away | It can be built again at any time. So it never goes into Git.
ea: deleted | x
ea: pandas 2, new | t
n: | t | | "ModuleNotFoundError, but I've installed it!" Nearly always: in another environment
`),
anim("The same on every computer","pyproject, lock file and uv",`
box t 0,0.3,3.4 pyproject.toml | "requests>=2.32" | b
box l 4.4,0.3,3.2 uv.lock | | x
box a 8.8,0.1,3 Your laptop | | x
box b 8.8,1.3,3 The colleague | | x
box c 8.8,2.5,3 The server | | x
note n 0,3.9,11.9 You say what you need. But which exact versions does everyone get? | | x
# Only the wish | "At least 2.32". Today that's one version, in three months another one.
a: 2.32.3 | t
b: 2.32.5 | g
c: 2.34.0, breaks | r
n: | r | | "It works on my computer"
# Work it out and write it down | The tool looks for versions that fit together, and writes down <b>all</b> of them, with a checksum.
n: | b | | The wish is in pyproject, the exact result in the lock file
t>l lock | b
l: 23 packages, exact | t
$ uv init shop
$ uv add requests          # changes both files
# Everyone installs from it | The same versions, down to the last digit.
n: | t | | --locked: if the two files don't match, it stops
l>a | t
&l>b | t
&l>c | t
a: 2.32.5 | t
b: 2.32.5 | t
c: 2.32.5 | t
$ uv sync --locked
$ uv run python app.py
# And updates? | Deliberately: new lock file, run the tests, look at the difference, commit.
$ uv lock --upgrade
l: new versions, reviewed | g
n: | t | | Both files go into Git. Without uv: pip-tools or Poetry do something similar
`),
anim("What import does","Modules, search path and the main guard",`
box a 0,1.2,2.6 app.py | import tools | b
box c 4,0.1,3 Already loaded? | sys.modules | x
box p 4,1.4,3 Look for it | sys.path | x
box m 4,2.7,3 Run the file once | | x
box r 9,1.4,2.8 tools | | x
note n 0,4.1,11.9 One word, three steps | | x
# First look into the drawer | Has it been imported already? Then just take it.
a>c | b
c: no | x
# Then search | In the folder of the program, in the standard library, in the packages.
a>p | b
p: found: tools.py | t
# Then run | From top to bottom, <b>once</b>. Everything that gets a name there becomes part of the module.
p>m | b
m: def, class, … | a
m>r | t
r: ready | t
c: now yes | t
>>> import math, sys
>>> "math" in sys.modules
~ True
# The surprise | If there's a print or a download at the outer level, it runs when importing!
m: starts the program! | r
n: | r | | You only wanted one function, and suddenly mails are being sent
# The guard | This name is "__main__" only if the file was started directly.
m: def, class, … | t
>>> __name__
~ '__main__'
$ if __name__ == "__main__": main()
n: | t | | And never call your own file random.py or json.py. Then yours is found instead of the real one
`),
anim("Round in a circle","The circular import",`
box a 0,1.2,3.4 orders.py | from users import User | b
box b 7.4,1.2,3.4 users.py | from orders import Order | v
box c 3.6,2.9,3.6 models.py | | x
note n 0,4.5,11.9 Two files that need each other | | x
# orders begins | First line: fetch users.
a: started, half finished | g
a>b | b
# users begins | First line: fetch something from orders. But that one isn't finished yet.
b: started, half finished | g
b>a Order? | r
a: no Order yet | r
n: | r | | ImportError: cannot import name 'Order' from partially initialized module
# Cure 1: take the shared part out | Both fetch it from a third one. Nobody needs the other one any more.
n: | t | | The arrows now only go in one direction
c: Order, User | t
c>a | t
&c>b | t
a: fine | t
b: fine | t
# Cure 2: only for the type checker | Is it needed only for a type hint? Then don't really import it.
$ if TYPE_CHECKING: from orders import Order
n: | g | | It's nearly always a sign: two things belong together, or the cut is in the wrong place
`));

into("testing",
anim("Prepare, do, check","How a test works",`
box a 0,0.3,3.6 Prepare | | x
box b 4.1,0.3,3.6 Do | | x
box c 8.2,0.3,3.6 Check | | x
box r 0,1.9,11.8 Result | | x
note n 0,3.3,11.8 A function calculates the price with a discount. Is it right? | | x
# The function | From 100 dollars on, there's 10% off.
>>> def price(total):
...     return total * 0.9 if total > 100 else total
n: | b | | Try it out by hand each time? That gets boring by the third time
# A test | Three parts, and at the end an <b>assert</b>: that's how it must be.
n: | t | | No news is good news
a: total = 200 | b
b: price(200) | a
c: == 180 | t
>>> def test_discount():
...     assert price(200) == 180
>>> test_discount()
r: passed, no output | t
# Test the edge | That's where most errors are. What happens at exactly 100?
a: total = 100 | b
b: price(100) | a
c: == 90? | r
>>> def test_edge():
...     assert price(100) == 90
>>> test_edge()
~ AssertionError
r: failed: > should be >= | r
n: | r | | Found, before a customer does
# Repair it | Change one character, let everything run again.
>>> def price(total):
...     return total * 0.9 if total >= 100 else total
>>> test_discount(); test_edge()
c: == 90 | t
r: 2 passed | t
$ pytest -q
n: | t | | And the test stays. Nobody can bring the error back unnoticed
`),
anim("Set the table, clear it away","pytest fixtures",`
box f 0,1.2,2.8 Fixture: db | | v
box a 4.6,0.2,3 test_insert | db | x
box b 4.6,2.2,3 test_empty | db | x
disk d 9.2,1.2,2.6 Database | | x
note n 0,3.8,11.9 Each test needs a database, empty and fresh | | x
# The name is enough | If a test has a parameter called db, pytest looks for a fixture with this name.
a: needs db | b
a>f | b
# Before the yield: prepare | A new database, only for this one.
f>d create | v
d: empty | t
d>a | t
a: running | a
d: 1 row | g
# After the yield: clear away | Also when the test has failed.
a: passed | t
f>d delete | v
d: gone | x
# The next one gets a new one | It notices nothing of the first one.
b: needs db | b
b>f | b
f>d create | v
d: empty | t
b: passed | t
n: | t | | Tests mustn't depend on their order
# In code | The part before and the part after yield, like with "with".
$ @pytest.fixture
$ def db():
$     con = sqlite3.connect(":memory:")
$     yield con
$     con.close()
n: | t | | Ready-made ones: tmp_path (folder), monkeypatch (change something for a moment), capsys (output)
`),
anim("The stunt double","Mock: testing without the outside world",`
box t 0,1.2,2.4 Test | | b
box o 3.8,1.2,2.6 order() | your code | t
box p 8.2,0.2,3.4 Payment service | real, costs money | r
box? m 8.2,2.2,3.4 Double | always says "ok" | g
note n 0,3.8,11.9 Every order takes money from a card. How do you test that? | | x
# With the real one | Slow, costs money, and if the line is down, the test is red.
t>o | b
o>p 30 $ | r
n: | r | | Not for every test run
# With a double | It has the same methods, but only remembers what it was asked.
n: | t | | No network, no money, a few milliseconds
+m
p: not involved | x
t>o | b
o>m charge(30) | g
m>o ok | t
>>> from unittest.mock import Mock
>>> def order(pay, cents):
...     return "thanks" if pay.charge(cents) == "ok" else "declined"
>>> pay = Mock()
>>> pay.charge.return_value = "ok"
>>> order(pay, 3000)
~ 'thanks'
>>> pay.charge.assert_called_once_with(3000)
# Play the bad day | With the real one, you can hardly do that. With the double, it's one line.
m: timeout! | r
>>> pay.charge.side_effect = TimeoutError("too slow")
>>> order(pay, 3000)
~ TimeoutError: too slow
n: | g | | Aha: your code doesn't deal with that yet
# The danger | A double agrees with everything. Even a method that the real one doesn't have.
>>> pay.chrage(3000) is not None
~ True
>>> Mock(spec=["charge"]).chrage
~ AttributeError: Mock object has no attribute 'chrage'…
m: spec= the real one | t
n: | t | | So give it a spec. And have a few tests with the real (test) system too
`),
anim("Half it, and half it again","Finding an error with a system",`
box a 0,0.3,2.8 Input | right | x
box b 3,0.3,2.8 Reading in | ? | x
box c 6,0.3,2.8 Calculating | ? | x
box d 9,0.3,2.8 Output | wrong | r
box y 0,1.9,11.8 You | | b
note n 0,3.3,11.8 The total on the bill is wrong. Where's the mistake? | | x
# Don't guess | First make it happen again, with an input that's as small as possible.
y: 1 order instead of 5,000: still wrong | b
a: right | t
n: | b | | If you can repeat it, you've nearly found it
# Look in the middle | Is it still right here? Then it's further back.
b: right | t
y: stop between b and c: breakpoint() | a
n: | a | | breakpoint() stops the program. p x shows a value, n goes on one line, c lets it run
# The other half | Between here and the end, only calculating is left.
c: here! | r
y: rate is "0.2", a text | r
>>> rate, price = "2", 3
>>> f"{rate=} {price=} {price * rate=}"
~ "rate='2' price=3 price * rate='222'"
n: | r | | With = in the f-string, you see the name, the value and the type at once
# A test first, then repair | The test is red. Repair it, then it's green, and it stays for good.
c: right | t
d: right | t
y: 1 new test | t
n: | t | | Explain it to somebody aloud, or to a rubber duck. Surprisingly often, you find it in the middle of a sentence
`));

mod("testing","func",{id:"solve",title:"Solving problems: how to get from the question to the code",short:"Solving problems",blurb:"Six patterns that solve most exercises and interview questions, with how to recognise them.",
lede:"You know the language, but in front of an empty page, nothing comes to mind? That's normal. Most problems are <b>variations of a few patterns</b>. Here you see six of them in slow motion, and learn the signs by which you recognise them. They're also what's asked in programming interviews.",
tags:["two pointers","sliding window","hash map","recursion","BFS","binary search","Big-O"],
analogy:{icon:"🧩",t:"The jigsaw puzzle",p:"Nobody takes pieces at random. You first look for the <b>edge</b>, then sort by colour. That's a <b>method</b>, not talent. With programming, it's the same: first make a small example by hand, watch what you do, and then write down exactly that."},
remember:["First by hand with a tiny example, then in words, and only then in code.","First any solution that works. Then ask: what am I doing twice?","Searching inside a loop? A dict or set nearly always helps."],
traps:["Starting to type at once.","Forgetting the edges: empty, one element, all the same, negative."],
qc:[{q:"You need the longest piece of a text without a repeated letter. Which pattern?",o:["Binary search","Sliding window","Recursion","Sorting"],a:1,e:"\"Longest connected piece with a condition\" is the sign for the window."},{q:"What's the sign for binary search?",o:["Lots of data","It's sorted, or the answer changes from no to yes once","Text","A tree"],a:1,e:"With each question, half falls away."}]},`
Algorithm: A recipe: clear steps that lead to a result.
Big-O: How the effort grows when the data grows. O(n): twice the data, twice the work.
Brute force: Try everything. Often slow, but a good beginning.
Two pointers: Two places that move towards each other, or one after the other.
Sliding window: A connected piece that grows at the front and shrinks at the back.
Recursion: A function that calls itself, with a smaller task.
BFS: Breadth-first search: first all the neighbours, then their neighbours.`,
{h:"Watch it happen"},
anim("What have I seen already?","The dict as a memory: two numbers that make 9",`
box a 0,0.3,1.8 2 | | b
box b 2,0.3,1.8 11 | | b
box c 4,0.3,1.8 7 | | b
box d 6,0.3,1.8 15 | | b
box w 9,0.3,2.8 I need | | x
box m 0,1.9,11.8 Seen so far | nothing | g
note n 0,3.3,11.8 Which two numbers add up to 9? | | x
# Every one with every one | With 4 numbers, 6 pairs. With 100,000, five thousand million.
n: | r | | O(n²): ten times the numbers, a hundred times the work
# Ask the other way round | I have a 2. So I <b>need</b> a 7. Have I seen one? No. Remember the 2.
a: now | a
w: 9 - 2 = 7 | a
m: 2 is at place 0 | g
n: | g | | Don't search: ask the memory
# On to the next one | 11: I'd need a -2. No. Remember.
n: | g | | Every number is looked at only once
a: . | x
b: now | a
w: 9 - 11 = -2 | a
m: 2 is at place 0, 11 is at place 1 | g
# Got it | 7: I need a 2. It's in there, at place 0.
b: . | x
c: now | t
w: 9 - 7 = 2 | t
m: 2 is at place 0! | t
a: found | t
>>> def pair(nums, goal):
...     seen = {}
...     for i, x in enumerate(nums):
...         if goal - x in seen:
...             return seen[goal - x], i
...         seen[x] = i
>>> pair([2, 11, 7, 15], 9)
~ (0, 2)
n: | t | | One pass instead of many: O(n). This is the most common interview question of all
`),
anim("From both ends","Two pointers in a sorted list",`
box a 0,0.3,1.8 1 | | b
box b 2,0.3,1.8 4 | | b
box c 4,0.3,1.8 6 | | b
box d 6,0.3,1.8 9 | | b
box e 8,0.3,1.8 12 | | b
box l 0,1.6,1.8 left | | g
box r 8,1.6,1.8 right | | v
box s 10.1,0.3,1.8 Sum | | x
note n 0,3,11.9 Sorted numbers. Which two make 15? | | x
# One at the beginning, one at the end | 1 + 12 = 13. We need 15.
s: 13 | g
n: | g | | Too little. Moving right to the left would make it even less
# Too small: left one further | That's the only way to get more.
l @2,1.6
s: 16 | r
n: | r | | 4 + 12 = 16: too much
# Too large: right one back | Now it can only become less.
n: | g | | The 12 is out for good: it's too much even with the 4
r @6,1.6
s: 13 | g
# And again | 6 + 9 = 15.
l @4,1.6
s: 15 | t
c: found | t
d: found | t
>>> def two(nums, goal):
...     l, r = 0, len(nums) - 1
...     while l < r:
...         s = nums[l] + nums[r]
...         if s == goal: return nums[l], nums[r]
...         if s < goal: l += 1
...         else: r -= 1
>>> two([1, 4, 6, 9, 12], 15)
~ (6, 9)
n: | t | | Works only because it's sorted. Each step rules out one number for good
`),
anim("The window that moves","The longest piece without a repeat",`
box a 0,0.4,1.5 a | | x
box b 1.7,0.4,1.5 b | | x
box c 3.4,0.4,1.5 c | | x
box d 5.1,0.4,1.5 a | | x
box e 6.8,0.4,1.5 d | | x
box m 9,0.4,2.8 Best so far | 0 | g
box w 0,1.8,8.3 Window | | x
note n 0,3.2,11.9 "abcad": what's the longest piece in which no letter occurs twice? | | x
# Grow at the front | As long as it's all right, take the next letter in.
a: in | t
b: in | t
c: in | t
w: abc | t
m: 3 | t
# A repeat | The second a. There's one in the window already.
d: again! | r
w: abca | r
n: | r | | Start again from the beginning? Not necessary
# Shrink at the back | Until it's right again. The first a goes out.
n: | t | | The rest of the window stays. Nothing is calculated twice
a: out | x
d: in | t
w: bca | t
m: 3 | t
# Go on growing | d is new. Four letters.
e: in | t
w: bcad | t
m: 4 | t
>>> def longest(s):
...     last, start, best = {}, 0, 0
...     for i, ch in enumerate(s):
...         if last.get(ch, -1) >= start:
...             start = last[ch] + 1
...         last[ch] = i
...         best = max(best, i - start + 1)
...     return best
>>> longest("abcad"), longest(""), longest("aaa")
~ (4, 0, 1)
n: | t | | Every letter comes in once and goes out once. Signs: "longest", "shortest", "connected"
`),
anim("Guess the number","Binary search",`
box a 0,0.3,11.9 1 to 1,000,000 | | b | 100
box g 0,1.8,5.6 My guess | | a
box r 6.3,1.8,5.6 Answer | | x
note n 0,3.2,11.9 I'm thinking of a number. You may only ask: larger or smaller? | | x
# In the middle | No matter what the answer is: half falls away.
g: 500,000 | a
r: smaller | g
a: 1 to 499,999 | b | 50
# And again | Always the middle of what's left.
g: 250,000 | a
r: larger | g
a: 250,001 to 499,999 | b | 25
# After 20 questions | One million, halved 20 times, is less than one.
g: the 20th | a
r: found | t
a: 1 number | t | 1
>>> import math
>>> math.ceil(math.log2(1_000_000))
~ 20
n: | t | | With a thousand million: 30 questions. That's O(log n)
# In Python, ready-made | <b>bisect</b> finds the place in a sorted list.
>>> from bisect import bisect_left
>>> nums = [10, 20, 30, 40]
>>> bisect_left(nums, 30), bisect_left(nums, 25)
~ (2, 2)
n: | g | | 25 isn't there, but would belong at place 2
# Not only in lists | "From which version on is the program broken?" Good, good, good, broken, broken. Also halving.
a: 1,000 versions | b | 100
g: version 500 | a
r: 10 tests instead of 1,000 | t
n: | t | | git bisect does exactly that. The sign: it changes from no to yes exactly once
`),
anim("A box in a box in a box","Recursion",`
zone z1 0,0.2,11.9,4.2 size("shop") | | b
zone z2 0.4,1,8,3.2 size("images") | | t
box f1 9,1.1,2.4 app.py | 10 KB | x
box f2 0.8,1.7,2.4 a.png | 300 KB | x
zone z3 3.6,1.6,4.4,2.3 size("old") | | v
box f3 4,2.4,2.8 b.png | 200 KB | x
note n 0,4.7,11.9 How large is a folder with folders in it? | | x
# The same question, smaller | A folder is as large as its files plus its subfolders. How large are those? The same question again.
f1: 10 KB | b
n: | b | | size asks size
# Down to the bottom | "old" contains no more folders. So here's a real answer.
f3: 200 KB | v
z3: = 200 KB | v
n: | v | | That's the end: the case that needs no further question. Without it, it never stops
# And back up | Every floor adds its own.
f2: 300 KB | t
z2: = 300 + 200 = 500 KB | t
z1: = 10 + 500 = 510 KB | b
>>> tree = {"app.py": 10, "images": {"a.png": 300, "old": {"b.png": 200}}}
>>> def size(x):
...     if isinstance(x, int):
...         return x
...     return sum(size(v) for v in x.values())
>>> size(tree)
~ 510
n: | t | | Three lines, for any depth
# Not too deep | Every call waits for the next one, and that costs space. At about 1,000, Python stops.
>>> def f(n): return f(n + 1)
>>> f(0)
~ RecursionError: maximum recursion depth exceeded
n: | g | | For trees, folders and JSON: ideal. For a simple row: a loop
# Calculated the same thing already? | Remember it. One line with a huge effect.
>>> from functools import cache
>>> @cache
... def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
>>> fib(80)
~ 23416728348467685
n: | t | | Without cache, this would take many thousands of years
`),
anim("Ring by ring","Breadth-first search: the shortest way",`
box a 0,1.2,1.8 You | | b
box b 2.8,0.2,1.8 Ben | | x
box c 2.8,2.2,1.8 Eva | | x
box d 5.8,0.2,1.8 Tom | | x
box e 5.8,2.2,1.8 Mia | | x
box z 8.8,1.2,1.8 Zoe | | x
box q 0,3.6,11.9 Queue | You | g
a=b
a=c
b=d
c=e
d=z
e=z
note n 0,5,11.9 Through how many people do you know Zoe? | | x
# First your friends | Distance 1. Put them all at the back of the queue.
a: 0 | t
a>b | b
&a>c | b
b: 1 | b
c: 1 | b
q: Ben, Eva | g
# Then their friends | Always take one from the front, and put its unknown neighbours at the back.
b>d | v
d: 2 | v
c>e | v
e: 2 | v
q: Tom, Mia | g
n: | v | | Everyone at distance 1 is finished before distance 2 comes
# Found | The first time you reach Zoe, it's by the shortest way.
n: | t | | A longer way can never arrive first
d>z | t
z: 3 | t
q: found at distance 3 | t
>>> from collections import deque
>>> friends = {"You": ["Ben", "Eva"], "Ben": ["Tom"], "Eva": ["Mia"], "Tom": ["Zoe"], "Mia": ["Zoe"]}
>>> def steps(start, goal):
...     dist, queue = {start: 0}, deque([start])
...     while queue:
...         who = queue.popleft()
...         if who == goal: return dist[who]
...         for f in friends.get(who, []):
...             if f not in dist:
...                 dist[f] = dist[who] + 1
...                 queue.append(f)
>>> steps("You", "Zoe"), steps("Zoe", "You")
~ (3, None)
# Don't go in circles | dist is also the memory: whoever is in there isn't visited a second time.
n: | g | | Forget that, and it runs forever, as soon as two people know each other
# If the ways have different lengths | Then don't take the first one, but always the nearest: with <b>heapq</b>. That's Dijkstra.
q: heapq: the nearest first | v
n: | t | | Signs: "shortest way", "fewest steps", a maze, a network
`),
table(["If you read …","think of"],["\"two that together …\", \"is there a duplicate\", \"count\"","dict or set"],["\"sorted\", \"from both sides\", palindrome","two pointers"],["\"longest / shortest connected piece\"","sliding window"],["\"sorted\" + \"find\", \"from which on\"","binary search"],["folders, trees, nested JSON","recursion"],["\"fewest steps\", maze, network","BFS with deque"],["\"the 10 largest\", \"always the next smallest\"","heapq"],["\"in how many ways\", the same subtask again and again","@cache (dynamic programming)"]),
table(["n","O(log n)","O(n)","O(n log n)","O(n²)"],["1,000","10 steps","1,000","about 10,000","1 million"],["1 million","20 steps","1 million","about 20 million","1 million million"],["Time with 1 million (about 10 million steps a second)","at once","0.1 s","2 s","more than a day"]),
cards(["In the interview: five steps","teal","Repeat the task and ask about the edges","One example by hand","Say a simple solution aloud, with its Big-O","Improve it, then write it","Go through it with the example, then with an empty input"],["If nothing comes to mind","gold","What do you do by hand?","What do you calculate twice?","Would it be easier if it were sorted?","Would it be easier with n = 1? And then one more?"],["Practise like this","blue","One task a day, at most 30 minutes","Then look at the solution and <b>write it again yourself</b>","A week later, the same one again"])
);
ask("data","For each of 50,000 orders, you look whether the customer is in a list of 50,000 blocked ones. What's the best improvement?",["A faster computer","Make a set out of the blocked ones","Sort the orders","Threads"],1,"From up to 2.5 thousand million comparisons to 50,000 quick look-ups.");
ask("func","A recursive function ends with RecursionError. What's the most likely reason?",["Too little memory","The end case is missing or is never reached","Python is too old","A wrong type"],1,"Each call must make the task smaller until an answer is possible without a further call.");

mod("solve","tool",{id:"webapi",title:"Talking to services: HTTP, JSON and patience",short:"Calling web APIs",blurb:"Fetch data from the internet: status codes, pages, time limits, retries and keys.",
lede:"Weather, payments, AI models, cloud: nearly every program today asks <b>other services</b>. That's four lines as long as everything goes well. This module is about the rest: the other side is slow, says no, sends the answer in pieces, or doesn't answer at all.",
tags:["HTTP","JSON","status codes","timeout","retry","pagination","API key"],
analogy:{icon:"☎️",t:"A phone call to the authorities",p:"You say what you want, and give your <b>file number</b> (the key). Sometimes it's engaged: you call <b>later</b>, not a hundred times a minute. Sometimes nobody answers: you <b>hang up</b> at some point. And if the list is long, they read it to you <b>page by page</b>."},
remember:["Always set a time limit. Without one, your program may wait forever.","Only repeat what's worth repeating: 429, 500 to 504, and broken lines.","Keys come from the environment, never from the code."],
traps:["Not checking the status code and treating an error page as data.","Repeating a payment without an idempotency key."],
qc:[{q:"You get a 404. Does it make sense to try again?",o:["Yes, with a pause","No: that address doesn't exist, and won't in a second either","Yes, immediately","Only at night"],a:1,e:"4xx means: your request is wrong. The exception is 429 (too many)."},{q:"What happens with <code>requests.get(url)</code> without a timeout if the other side doesn't answer?",o:["An error after 30 s","It may wait forever","It repeats","It returns None"],a:1,e:"requests has no time limit of its own. httpx has 5 seconds by default."}]},`
HTTP: The language that browsers and programs use to talk to servers.
JSON: Data as text: {"name": "Ana", "age": 31}. Looks like a dict.
Status code: The answer's number. 2xx fine, 4xx your mistake, 5xx their mistake.
Header: Additional information about the request, for example the key.
Timeout: How long you're prepared to wait.
Pagination: A long list comes in pages.
Token: The key that says who you are.`,
{h:"Watch it happen"},
anim("There and back","A request, a real one on your own computer",`
box p 0,1.2,2.6 Your program | | b
box s 8.8,1.2,3 Service | | t
box q 3.6,0.2,4.2 Request | | x
box a 3.6,2.2,4.2 Answer | | x
note n 0,3.8,11.9 How warm is it in Lisbon? | | x
# The question | Method, address, parameters, and who you are.
q: GET /weather?city=Lisbon | b
p>s | b
n: | b | | GET: read. POST: create. PUT and PATCH: change. DELETE: delete
# The answer | First a number, then headers, then the text.
n: | t | | 200: everything all right
a: 200 OK, {"temp": 19} | t
s>p | t
>>> import json, threading, urllib.request
>>> from http.server import BaseHTTPRequestHandler, HTTPServer
>>> class H(BaseHTTPRequestHandler):
...     def log_message(self, *a): pass
...     def do_GET(self):
...         ok = self.path.startswith("/weather")
...         self.send_response(200 if ok else 404); self.end_headers()
...         self.wfile.write(b'{"temp": 19}' if ok else b'{"error": "no such page"}')
>>> srv = HTTPServer(("127.0.0.1", 0), H)
>>> threading.Thread(target=srv.serve_forever, daemon=True).start()
>>> base = f"http://127.0.0.1:{srv.server_port}"
# JSON becomes a dict | From text to data, with one call.
n: | t | | From here on, it's normal Python
>>> with urllib.request.urlopen(base + "/weather?city=Lisbon", timeout=5) as r:
...     print(r.status, json.load(r)["temp"] + 1)
~ 200 20
p: {'temp': 19} | t
# The wrong address | 404. With urllib, that's an exception. With requests, it <b>isn't</b>!
q: GET /wether | r
p>s | r
a: 404 Not Found | r
s>p | r
>>> urllib.request.urlopen(base + "/wether", timeout=5)
~ urllib.error.HTTPError: HTTP Error 404: Not Found
>>> srv.shutdown()
p: error | r
n: | g | | With requests: r.raise_for_status(), always. Otherwise, you go on working with an error page
# In everyday life | Hardly anyone takes urllib. <b>requests</b> is simpler, <b>httpx</b> can also do async.
$ r = httpx.get(url, params={"city": "Lisbon"}, timeout=10)
$ r.raise_for_status()
$ r.json()["temp"]
p: three lines | t
n: | t | | Three lines, three habits: time limit, check, only then use it
`),
anim("Nobody answers","Time limit and trying again",`
box p 0,1.2,2.6 Your program | | b
box s 9,1.2,2.8 Service | | t
box t 0,2.8,11.9 Waiting time | | x | 0
note n 0,4.2,11.9 The other side isn't having a good day | | x
# Without a time limit | The line is open, but nothing comes. Your program waits. And waits.
p>s | b
s: hanging | r
t: 3 hours | r | 100
n: | r | | The night job is still "running" in the morning
# With one | After 10 seconds: hang up. Now you can do something.
p>s | b
t: 10 s: timeout | g | 12
n: | g | | Choose it yourself: how long would a person wait for this?
# Try again, but politely | Wait 1 s, then 2 s, then 4 s. Plus a random bit, so that not everybody comes at the same moment.
p/s
t: 1 s | g | 5
p/s
t: 2 s | g | 10
p>s | t
s: there again | t
>>> import random
>>> def retry(f, tries=4, sleep=lambda s: None):
...     for i in range(tries):
...         try:
...             return f()
...         except ConnectionError:
...             if i == tries - 1: raise
...             sleep(random.uniform(0, 2 ** i))
>>> answers = iter([ConnectionError(), ConnectionError(), "19 degrees"])
>>> def ask():
...     x = next(answers)
...     if isinstance(x, Exception): raise x
...     return x
>>> retry(ask)
~ '19 degrees'
n: | t | | In real life: sleep=time.sleep. Or take the package tenacity
# Not everything | 400, 401, 404: your request is wrong. The tenth time, it'll still be wrong.
p: 404 | r
t: no repeat | x | 0
n: | r | | Repeat with 429, 500, 502, 503, 504 and broken lines. Nothing else
# And when something is bought? | Perhaps the first attempt did arrive, and only the answer got lost.
p: POST + Idempotency-Key | t
n: | t | | Then send a number along, so that the other side recognises the repeat
`),
anim("10,000 results","Page by page",`
box p 0,1.2,2.6 Your program | 0 | b
box s 8.8,1.2,3 Service | 250 orders | t
box c 3.8,1.2,3.8 Bookmark | | x
box b 0,2.8,11.9 Fetched | | x | 0
note n 0,4.2,11.9 You ask for all the orders, and get 100 | | x
# Only the first page | No error, no warning. It just isn't all of them.
p>s orders? | b
s>p 100 | t
p: 100 | g
b: 100 of 250 | g | 40
n: | r | | A report that has been wrong for months, and nobody has noticed
# There's a bookmark with it | "next": from here, it goes on.
n: | v | | Ask again, and hand the bookmark back
c: next = "x7" | v
p>s after x7 | v
s>p 100 | t
p: 200 | g
b: 200 of 250 | g | 80
# Until there's no bookmark any more | Then you have everything.
n: | t | | Three requests, everything complete
c: next = "k2" | v
p>s after k2 | v
s>p 50 | t
c: next = null | t
p: 250 | t
b: 250 of 250 | t | 100
# As a generator | Whoever uses it doesn't notice anything of the pages.
>>> pages = {None: ([1, 2], "x7"), "x7": ([3, 4], "k2"), "k2": ([5], None)}
>>> def orders(fetch):
...     cursor = None
...     while True:
...         items, cursor = fetch(cursor)
...         yield from items
...         if cursor is None:
...             return
>>> list(orders(pages.get))
~ [1, 2, 3, 4, 5]
n: | t | | And if you only need the first ten, no further pages are fetched
`),
anim("The key under the doormat","Where does the password go?",`
box c 0,1.2,2.8 app.py | | b
box g 4.6,0.2,2.8 Git | | x
box w 9,0.2,2.8 The whole world | | x
box e 4.6,2.2,2.8 Environment | | x
box s 9,2.2,2.8 Service | | t
note n 0,3.8,11.9 The service wants a key. You've got to write it somewhere | | x
# Straight into the code | Quick, and it works.
c: KEY = "sk-9f…" | r
c>g push | r
g>w | r
g: in there forever | r
w: found in minutes | r
n: | r | | There are programs that do nothing but search for keys. Deleting it doesn't help: Git remembers
# From outside | The code only knows the name.
n: | t | | Now anyone may read the code
c: os.environ["API_KEY"] | t
g: only the name | t
w: . | x
e: API_KEY=sk-9f… | v
e>c | v
>>> import os
>>> os.environ["SHOP_KEY"] = "sk-test"
>>> os.environ["SHOP_KEY"]
~ 'sk-test'
c>s Authorization: Bearer … | t
# If it's missing | Stop at once, with a clear sentence. Not three hours later, in the middle of the work.
e: . | x
>>> os.environ["NO_SUCH_KEY"]
~ KeyError: 'NO_SUCH_KEY'
c: error at the start | g
n: | g | | os.environ.get(...) would return None, and only the service would complain
# For many of them | On your laptop: a .env file that's in .gitignore. On the server: a secret store, or best of all a role.
e: .env, secret store, role | t
c: pydantic-settings | t
n: | t | | If a key ever got into Git: block it and make a new one. Immediately
`),
table(["Number","Means","What do you do?"],["200, 201, 204","fine (204: without content)","go on"],["301, 302","moved","usually followed automatically (httpx: follow_redirects=True)"],["400, 422","your data is wrong","read the answer, correct it"],["401 / 403","who are you? / you may not","check the key / the rights"],["404","doesn't exist","check the address"],["429","too many","wait as long as Retry-After says"],["500, 502, 503, 504","trouble over there","try again, with growing pauses"]),
code("A small client with good manners","python",`# pip install httpx
import os, random, time
import httpx

class ShopClient:
    def __init__(self, base="https://api.shop.example"):
        self.http = httpx.Client(                          # one client: keeps the line open
            base_url=base, timeout=10,
            headers={"Authorization": f"Bearer {os.environ['SHOP_KEY']}"})

    def _get(self, path, **params):
        for attempt in range(5):
            try:
                r = self.http.get(path, params=params)
            except httpx.TransportError:                   # timeout, broken line
                if attempt == 4: raise
                r = None
            if r is not None:
                if r.status_code not in (429, 500, 502, 503, 504) or attempt == 4:
                    r.raise_for_status()
                    return r.json()
            wait = float((r and r.headers.get("retry-after")) or random.uniform(0, 2 ** attempt))
            time.sleep(wait)                               # Retry-After can also be a date: then convert it

    def orders(self):
        cursor = None
        while True:
            page = self._get("/orders", limit=100, **({"cursor": cursor} if cursor else {}))
            yield from page["items"]
            cursor = page.get("next")
            if not cursor:
                return`),
cards(["Look first, then program","teal","Read the documentation: limits, pages, errors","Try it with <code>curl</code> or the /docs page","Save a real answer as a file for your tests"],["Faster","blue","One <code>Client</code> for all requests","Ask for several at once: <code>asyncio</code>","Remember answers that rarely change"],["Good manners","gold","Say who you are (User-Agent)","Keep to the limits","Is there an official API? Then don't scrape the website"])
);
ask("adv","A script fetches orders from an API and gets exactly 100 every time, although there must be more. What's the most likely reason?",["The API is broken","Only the first page is fetched","The key is wrong","JSON can't do more than 100"],1,"Look for next, cursor, page or a Link header.");
ask("adv","Which of these answers is worth repeating after a pause?",["400","401","503","404"],2,"503 means: temporarily unavailable. With the others, the request itself must be changed.");
