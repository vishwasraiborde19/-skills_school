window.GUIDE={
id:"python-guide",title:"Python Visual Study Guide",brand:"Python Study Kit",mark:"py",
search:"A visual study guide to Python for beginners through intermediate engineers and interview preparation. Learners follow animated diagrams of names and objects, mutability, functions and scope, classes, iterators and generators, exceptions, packaging and virtual environments, concurrency with threads, processes and asyncio, and testing. They step through a references playground and a Big-O comparison, browse a searchable reference of built-ins and idioms, and take practice tests.",
railTitle:"Python modules",
conceptsTitle:"Python built-ins, idioms and keywords A–Z",
conceptsLede:"Every keyword, built-in and idiom from the modules with a short example. Search by goal, for example <b>count items</b> or <b>read a file</b>.",
practiceTitle:"Python practice test",
practiceLede:"\"What does this print?\" puzzles, idiom choices and design questions, in the style of interviews and the PCAP/PCEP exams.",
domains:{basics:"Basics & data model",data:"Collections",func:"Functions & iteration",oop:"Classes & errors",adv:"Tooling, concurrency & testing"},
modules:[
{id:"overview",title:"Python: readable code that runs everywhere",short:"Overview",
lede:"Python is the language of automation, data, back-ends and AI. It reads almost like English, comes with a huge standard library, and has a package for nearly everything. This guide builds a correct mental model first, then the idioms that make code \"Pythonic\".",
blocks:[
{facts:[["#1","most-used language on GitHub and in AI/ML"],["500k+","packages on PyPI"],["9","modules with animated diagrams"],["37","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Names point to objects","Variables are labels stuck on objects, not boxes holding values. Assignment never copies."],["Mutable vs immutable","Lists, dicts and sets can change in place; ints, strings and tuples can't. This explains most surprises."],["Everything is an object","Functions, classes and modules are objects you can pass around and store."],["Iteration everywhere","for loops, comprehensions, generators and unpacking all use the same iterator protocol."],["EAFP","\"Easier to ask forgiveness than permission\": try the operation and handle the exception."],["Batteries included","Reach for the standard library first: collections, itertools, pathlib, json, datetime, logging."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Set up",c:"accent",li:["Python 3.12+ from python.org, or <code>uv</code> to manage versions","VS Code + the Python extension","Use the REPL (<code>python</code>) or a notebook to try every example"]},{h:"Practise",c:"teal",li:["Exercism / LeetCode easy problems in Python","Automate one boring task you do weekly","Read the code of a small library you use"]},{h:"Style",c:"blue",p:"PEP 8 naming: <code>snake_case</code> functions and variables, <code>PascalCase</code> classes, <code>UPPER_CASE</code> constants. Let <code>ruff format</code> handle the rest."}]}
]},

{id:"model",title:"Names, objects and mutability",short:"Names & objects",blurb:"The mental model that explains Python's surprises.",
lede:"In Python, a variable is a name bound to an object. Two names can point to the same object. Whether changing it through one name shows up through the other depends only on whether the object is mutable.",
tags:["id","is vs ==","mutable","immutable","copy"],
analogy:{icon:"🏷️",t:"Name tags, not boxes",p:"Assignment sticks a name tag on an object. <code>b = a</code> sticks a second tag on the same object; it doesn't make a copy. If the object can be changed (a list), both tags see the change."},
blocks:[
{widget:{t:"References playground",sub:"Step through the code. Watch which names point to which objects.",
html:`<div class="term" id="rpCode" style="min-height:0"></div><div id="rpView" style="display:grid;grid-template-columns:120px 1fr;gap:8px 16px;align-items:center;margin:12px 0"></div><div class="wg-row"><button class="btn ghost" type="button" id="rpPrev">‹ Back</button><button class="btn" type="button" id="rpNext">Run next line ›</button><span class="pill info" id="rpNote"></span></div>`,
init(root,{$,esc}){const L=["a = [1, 2]","b = a","b.append(3)","b = b + [4]","c = a.copy()","c.append(99)","s = \"hi\"","t = s","t += \"!\""];
const ST=[
{n:{a:1},o:{1:"[1, 2]"},m:"A list object is created; name a points to it."},
{n:{a:1,b:1},o:{1:"[1, 2]"},m:"b = a copies the reference, not the list. One object, two names. a is b → True."},
{n:{a:1,b:1},o:{1:"[1, 2, 3]"},m:"append mutates the object in place, so a sees it too: a == [1, 2, 3]."},
{n:{a:1,b:2},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]"},m:"b + [4] builds a NEW list; b now points to it. a is unchanged."},
{n:{a:1,b:2,c:3},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]",3:"[1, 2, 3]"},m:"copy() makes a new (shallow) list with the same items."},
{n:{a:1,b:2,c:3},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]",3:"[1, 2, 3, 99]"},m:"Changing the copy doesn't affect a."},
{n:{a:1,b:2,c:3,s:4},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]",3:"[1, 2, 3, 99]",4:"\"hi\""},m:"Strings are immutable objects."},
{n:{a:1,b:2,c:3,s:4,t:4},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]",3:"[1, 2, 3, 99]",4:"\"hi\""},m:"t and s share the same string object."},
{n:{a:1,b:2,c:3,s:4,t:5},o:{1:"[1, 2, 3]",2:"[1, 2, 3, 4]",3:"[1, 2, 3, 99]",4:"\"hi\"",5:"\"hi!\""},m:"Strings can't change, so += creates a new string and rebinds t. s is still \"hi\"."}];
const col=["","var(--accent)","var(--teal)","var(--violet)","var(--blue)","var(--gold)"];let i=-1;
const draw=()=>{$("#rpCode",root).innerHTML=L.map((l,k)=>`<span class="${k===i?"y":k<i?"c":"k"}">${k===i?"▶ ":"  "}${esc(l)}</span>`).join("\n");
if(i<0){$("#rpView",root).innerHTML='<span class="t-mut">No names yet.</span><span></span>';$("#rpNote",root).textContent="Press Run next line";return;}
const s=ST[i];$("#rpView",root).innerHTML=Object.entries(s.n).map(([nm,id])=>`<code style="font-weight:800;font-size:16px">${nm} ──▶</code><span style="display:inline-flex;gap:10px;align-items:center"><span style="border:2px solid ${col[id]};border-radius:10px;padding:6px 12px;font-family:var(--mono);font-weight:700">${esc(s.o[id])}</span><span class="t-mut" style="font-size:13px">object #${id}</span></span>`).join("");$("#rpNote",root).textContent=s.m;};
$("#rpNext",root).addEventListener("click",()=>{if(i<L.length-1)i++;draw();});$("#rpPrev",root).addEventListener("click",()=>{if(i>-1)i--;draw();});draw();}}},
{table:{head:["Immutable (can't change in place)","Mutable (can change in place)"],rows:[["int, float, bool, complex","list"],["str, bytes","dict"],["tuple, frozenset","set, bytearray"],["None","most user-defined objects"]]}},
{code:{t:"== vs is, and copying nested data",lang:"python",src:"a = [1, 2, 3]\nb = [1, 2, 3]\nprint(a == b)   # True  : same VALUE\nprint(a is b)   # False : different OBJECTS\nprint(x is None)  # use 'is' only for singletons like None\n\nimport copy\ngrid = [[0, 0], [0, 0]]\nshallow = grid.copy()          # new outer list, SAME inner lists\ndeep = copy.deepcopy(grid)     # copies all the way down\nshallow[0][0] = 9\nprint(grid[0][0])   # 9  ← surprise! inner list was shared\nprint(deep[0][0])   # 0\n\nrows = [[0] * 3] * 2   # trap: two references to ONE inner list\nrows = [[0] * 3 for _ in range(2)]   # correct: two separate lists"}},
{cards:[{h:"Truthiness",c:"accent",p:"Falsy: <code>False, None, 0, 0.0, \"\", [], {}, set()</code>. Everything else is truthy. So write <code>if items:</code> rather than <code>if len(items) &gt; 0:</code>."},{h:"Numbers",c:"blue",li:["Integers have unlimited size","<code>/</code> always returns float; <code>//</code> floors; <code>%</code> remainder","<code>0.1 + 0.2 != 0.3</code>: use <code>math.isclose</code> or <code>Decimal</code> for money"]},{h:"Strings",c:"teal",li:["f-strings: <code>f\"{name!r} is {age:>3}\"</code>","Slicing <code>s[1:4]</code>, <code>s[::-1]</code> reverses","<code>\",\".join(parts)</code> beats += in a loop"]}]}
],
remember:["Assignment binds a name; it never copies.","== compares values; is compares identity (use is for None).","copy() is shallow; nested data needs deepcopy or rebuilding."],
traps:["<code>[[0]*3]*2</code> shares one inner list.","Comparing floats with ==."],
qc:[{q:"<code>a = [1]; b = a; b.append(2); print(a)</code> prints?",o:["[1]","[1, 2]","[2]","Error"],a:1,e:"a and b name the same list object, and append mutates it in place."},{q:"<code>s = \"hi\"; t = s; t += \"!\"; print(s)</code> prints?",o:["hi!","hi","Error","None"],a:1,e:"Strings are immutable; += creates a new string for t. s still points to \"hi\"."}]},

{id:"collections",title:"Collections: list, tuple, dict, set",short:"Collections",blurb:"Choosing the right container and its cost.",
lede:"Four built-in containers cover most needs. Picking the right one is the single biggest performance win in everyday Python: a set or dict lookup is instant even with millions of items, while searching a list checks items one by one.",
tags:["list","tuple","dict","set","Big-O","collections"],
analogy:{icon:"🗄️",t:"Shelves, sealed boxes, phone books and guest lists",p:"A list is a numbered shelf. A tuple is a sealed box (fixed contents). A dict is a phone book: jump straight to a name. A set is a guest list: just \"is this person in?\", no duplicates."},
blocks:[
{fig:{t:"How a dict finds a key instantly",sub:"phone = {\"ana\": \"555-1234\", ...}",steps:["You ask for phone[\"ben\"]. Python calls hash(\"ben\") to get a big integer.","The hash picks a slot in an internal table (hash modulo table size), so no scanning is needed.","The slot holds the key and value. Python checks the stored key == \"ben\" (to handle rare hash collisions) and returns the value.","A list search, by contrast, compares item by item: up to n comparisons. That's why <code>x in big_list</code> is slow and <code>x in big_set</code> is fast."],
svg:S=>S.svg(820,300,
S.box(20,40,150,56,"phone[\"ben\"]","lookup","node-acc","1")+
S.box(220,40,170,56,"hash(\"ben\")","→ 81726354…","node-vio","1 2")+
S.zone(440,20,360,190,"hash table (slots)","zn-blue","2 3")+
[["0","—",""],["1","\"ana\" → \"555-1234\"",""],["2","\"ben\" → \"555-9876\"","3"],["3","—",""],["4","\"cy\" → \"555-0000\"",""]].map((r,k)=>S.box(460,45+k*32,320,28,"slot "+r[0]+"   "+r[1],"",k===2?"node-teal":"node",k===2?"2 3":"",{rx:6})).join("")+
S.line([[170,68],[218,68]],"flow","1")+S.line("M390,68 C420,68 420,124 458,124","flow flow-vio","2")+S.lab(420,100,"% size",2,2)+
S.zone(20,230,780,56,"list search:  [\"ana\", \"cy\", …, \"ben\"]  → compare 1, 2, 3 … n items","zn-red","4")+
S.raw(S.txt(410,272,"dict / set: O(1) average      list: O(n)","t-s t-red"),"4"),
"A dict hashes the key to jump to one slot, while a list compares every item")}},
{widget:{t:"Big-O feel",sub:"How many steps does a membership test take as data grows?",
html:`<div class="wg-row"><label for="boN">n = <b id="boNv"></b> items</label><input id="boN" type="range" min="1" max="7" value="3"></div><div id="boBars"></div>`,
init(root,{$}){const fmt=n=>n.toLocaleString();const draw=()=>{const n=10**(+$("#boN",root).value);$("#boNv",root).textContent=fmt(n);
const R=[["x in my_set / my_dict","O(1)",1,"ok"],["bisect on a sorted list","O(log n)",Math.ceil(Math.log2(n)),"info"],["x in my_list","O(n)",n,"warn"],["nested loop over the list","O(n²)",n*n,"bad"]];const max=Math.log10(n*n)+1;
$("#boBars",root).innerHTML=R.map(r=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-weight:700"><span><code>${r[0]}</code> <span class="pill ${r[3]}">${r[1]}</span></span><span>${fmt(r[2])} steps</span></div><div class="meter"><span style="width:${Math.max(2,(Math.log10(r[2])+1)/max*100)}%"></span></div></div>`).join("")+'<p class="t-mut" style="font-size:13px">Bars use a log scale; real gaps are even bigger.</p>';};$("#boN",root).addEventListener("input",draw);draw();}}},
{table:{head:["Type","Ordered","Mutable","Duplicates","Lookup","Use for"],rows:[["list","yes","yes","yes","by index O(1), by value O(n)","Sequences you append to"],["tuple","yes","no","yes","by index","Fixed records, dict keys"],["dict","insertion order","yes","unique keys","by key O(1)","Mapping keys → values"],["set","no","yes","no","membership O(1)","Uniqueness, fast \"in\""]]}},
{code:{t:"The collections module and comprehensions",lang:"python",src:"from collections import Counter, defaultdict, deque, namedtuple\n\nwords = \"the cat and the hat\".split()\nCounter(words).most_common(1)          # [('the', 2)]\n\nby_len = defaultdict(list)             # no KeyError for missing keys\nfor w in words:\n    by_len[len(w)].append(w)\n\nq = deque(maxlen=3)                    # fast appends/pops at both ends\n\nPoint = namedtuple(\"Point\", \"x y\")\n\n# comprehensions: build collections in one readable line\nsquares = [n * n for n in range(10) if n % 2 == 0]\nlookup  = {u[\"id\"]: u for u in users}            # dict comprehension\nunique  = {w.lower() for w in words}             # set comprehension\n\nprices = {\"apple\": 1.2}\nprices.get(\"pear\", 0)                  # default instead of KeyError\nfor name, price in prices.items(): ...\nsorted(users, key=lambda u: u[\"age\"], reverse=True)"}}
],
remember:["Membership tests on big data: use a set or dict.","Tuples are immutable and hashable (can be dict keys); lists aren't.","Counter, defaultdict and deque solve common problems in one line."],
traps:["Modifying a list while iterating over it skips items.","<code>list.pop(0)</code> in a loop is O(n) each time: use deque.popleft()."],
qc:[{q:"You check whether each of 1,000,000 IDs is in a collection of 1,000,000 known IDs. Best container for the known IDs?",o:["list","tuple","set","string"],a:2,e:"Set membership is O(1) on average; list membership is O(n)."},{q:"Which can be a dictionary key?",o:["[1, 2]","{1, 2}","(1, 2)","{\"a\": 1}"],a:2,e:"Keys must be hashable; immutable tuples (of hashables) are."}]},

{id:"functions",title:"Functions, scope and closures",short:"Functions",blurb:"Arguments, defaults, LEGB scope, lambdas, decorators.",
lede:"Functions are objects: you can pass them, return them and wrap them. Understanding how arguments are passed and how names are looked up (LEGB) removes most confusion, and unlocks decorators.",
tags:["*args","**kwargs","LEGB","closure","decorator","lambda"],
analogy:{icon:"🎁",t:"Gift wrapping",p:"A decorator wraps a present (your function) in paper (extra behaviour like timing or logging). The present inside is unchanged; whoever opens it gets the wrapping first."},
blocks:[
{fig:{t:"LEGB: how Python finds a name",sub:"Inside inner(), print(x) searches four scopes in order",steps:["Local: names assigned inside the current function (inner).","Enclosing: names in any outer function (outer). This is what makes closures work.","Global: names at the top level of the module.","Built-in: names like len, print, range. If nothing is found anywhere, NameError."],
svg:S=>S.svg(820,300,
S.zone(20,20,780,265,"Built-in scope: len, print, range, Exception …","zn-gray","4")+
S.zone(50,55,720,215,"Global scope (module): x = \"global\"","zn-blue","3")+
S.zone(80,95,660,160,"Enclosing: def outer():  x = \"enclosing\"","zn-vio","2")+
S.zone(110,135,600,100,"Local: def inner():  x = \"local\"   print(x)","zn-acc","1")+
S.box(140,170,200,46,"print(x)","looks up x","node-acc","1 2 3 4")+
S.line("M340,193 L520,193","flow","1")+S.lab(560,193,"L → E → G → B",1,1)+
S.lab(740,120,"",2,2)+S.lab(770,75,"",3,3)+S.lab(790,38,"",4,4),
"Nested scopes: local inside enclosing inside global inside built-in")}},
{code:{t:"Arguments done right",lang:"python",src:"def greet(name, greeting=\"Hello\", *args, sep=\", \", **kwargs):\n    # name: positional   greeting: default   *args: extra positionals (tuple)\n    # sep: keyword-only (after *)   **kwargs: extra keywords (dict)\n    return f\"{greeting}{sep}{name}\"\n\ngreet(\"Ana\")                         # Hello, Ana\ngreet(\"Ana\", sep=\"! \")               # Hello! Ana\n\n# THE classic trap: mutable default evaluated ONCE at definition time\ndef add_item(item, bag=[]):          # BAD: shared list across calls\n    bag.append(item)\n    return bag\nadd_item(1); add_item(2)             # [1, 2]  ← surprise\n\ndef add_item(item, bag=None):        # GOOD\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag\n\nnums = [3, 1, 2]\nfirst, *rest = nums                  # unpacking: 3, [1, 2]\nprint(*nums)                         # spread into arguments"}},
{code:{t:"Closures and decorators",lang:"python",src:"import functools, time\n\ndef make_counter():\n    count = 0\n    def inc():\n        nonlocal count               # rebind the enclosing variable\n        count += 1\n        return count\n    return inc                       # inc 'closes over' count\n\ndef timed(func):\n    @functools.wraps(func)           # keep name and docstring\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        print(f\"{func.__name__} took {time.perf_counter() - start:.3f}s\")\n        return result\n    return wrapper\n\n@timed                               # same as: load = timed(load)\ndef load(path): ...\n\n@functools.lru_cache(maxsize=None)   # memoize a pure function\ndef fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)"}},
{cards:[{h:"Passing arguments",c:"accent",p:"Python passes references to objects (\"call by sharing\"). A function can mutate a list you pass in, but rebinding the parameter name doesn't affect the caller."},{h:"lambda",c:"teal",p:"A tiny anonymous function for one expression: <code>sorted(people, key=lambda p: p.age)</code>. If it needs a name or several lines, use def."},{h:"global / nonlocal",c:"red",p:"Assigning to a name makes it local. Use <code>nonlocal</code> (enclosing) or <code>global</code> to rebind outer names, sparingly."}]}
],
remember:["Never use a mutable default argument; use None.","LEGB: Local → Enclosing → Global → Built-in.","A decorator is a function that takes a function and returns a wrapped one."],
traps:["Naming a variable list, dict or id shadows the built-in.","Forgetting functools.wraps loses the wrapped function's name and docs."],
qc:[{q:"<code>def f(x, acc=[]): acc.append(x); return acc</code>. What does <code>f(1); print(f(2))</code> print?",o:["[2]","[1, 2]","[1]","Error"],a:1,e:"The default list is created once at definition and shared across calls."},{q:"What is <code>@timed</code> above a def equivalent to?",o:["timed()","func = timed(func)","timed = func","func(timed)"],a:1,e:"Decorator syntax rebinds the name to the result of calling the decorator with the function."}]},

{id:"iter",title:"Iterators, generators and comprehensions",short:"Iteration",blurb:"The iterator protocol, yield, lazy pipelines, itertools.",
lede:"Every for loop asks an object for an iterator and calls next() until StopIteration. Generators let you write such iterators with yield, producing values lazily: one at a time, using almost no memory.",
tags:["iter","next","yield","generator expression","itertools"],
analogy:{icon:"🚰",t:"A tap, not a bucket",p:"A list is a bucket filled up front. A generator is a tap: water (values) flows only when you open it (ask for the next value), so you can process an endless stream with a small cup."},
blocks:[
{fig:{t:"A lazy generator pipeline",sub:"Find the first 5 error lines in a 20 GB log without loading it",steps:["open() returns a file object that is itself an iterator over lines: nothing is read yet.","A generator expression filters lines containing ERROR. Still nothing has run.","Another generator parses each matching line into a dict.","islice(…, 5) asks for 5 items. Each next() pulls one line through the whole chain, so memory holds one line at a time.","After the 5th item, the pipeline stops; the rest of the 20 GB is never read."],
svg:S=>S.svg(820,260,
S.box(20,90,140,70,"open(\"app.log\")","yields lines","node-blue","1 4")+
S.box(200,90,160,70,"(l for l in f\n if \"ERROR\" in l)","filter","node-vio","2 4")+
S.box(400,90,150,70,"(parse(l) for l\nin errors)","transform","node-vio","3 4")+
S.box(590,90,90,70,"islice(…, 5)","","node-acc","4 5")+
S.box(710,90,90,70,"for e in …","print(e)","node-teal","4 5")+
S.line([[160,125],[198,125]],"flow flow-blue","4")+S.line([[360,125],[398,125]],"flow flow-vio","4")+S.line([[550,125],[588,125]],"flow flow-vio","4")+S.line([[680,125],[708,125]],"flow","4")+
S.pk("M160,125 L198,125 L360,125 L398,125 L550,125 L588,125 L680,125 L708,125",2.4,"pkt","4")+
S.line("M745,160 C745,220 90,220 90,162","wire","4")+S.lab(420,214,"next() pulls one item at a time",4,4)+
S.raw(S.txt(420,50,"memory: ~one line  ·  stops after 5 matches","t-s t-acc"),"5"),
"A chain of generators processing a log lazily one line at a time")}},
{code:{t:"Writing generators",lang:"python",src:"def countdown(n):\n    while n > 0:\n        yield n            # pause here, hand back n, resume on next()\n        n -= 1\n\ngen = countdown(3)\nnext(gen)   # 3\nlist(gen)   # [2, 1]   (a generator is used up after one pass)\n\ndef read_chunks(path, size=1 << 20):\n    with open(path, \"rb\") as f:\n        while chunk := f.read(size):      # walrus operator\n            yield chunk\n\ntotal = sum(x * x for x in range(10_000_000))   # generator expr: no big list\n\nfrom itertools import islice, chain, groupby, count, pairwise\nlist(islice(count(10, 5), 3))        # [10, 15, 20]\nlist(pairwise([1, 2, 3]))            # [(1, 2), (2, 3)]\nfor i, name in enumerate(names, start=1): ...\nfor a, b in zip(xs, ys, strict=True): ..."}},
{table:{head:["Tool","Gives you","Memory"],rows:[["[x for x in …]","a full list","all items"],["(x for x in …)","a lazy generator","one item"],["range(10**9)","lazy sequence","tiny"],["enumerate / zip / map / filter","lazy iterators","tiny"],["sorted() / list()","a full list","all items"]]}}
],
remember:["for loops call iter() then next() until StopIteration.","yield turns a function into a generator: lazy, resumable, single-use.","Prefer generator expressions inside sum/any/max for large data."],
traps:["Iterating a generator twice: the second pass is empty.","Using a list comprehension just for side effects; use a for loop."],
qc:[{q:"<code>g = (x*2 for x in range(3)); list(g); print(list(g))</code> prints?",o:["[0, 2, 4]","[]","Error","[0, 2, 4, 0, 2, 4]"],a:1,e:"Generators are exhausted after one pass."},{q:"Why use a generator to process a huge file?",o:["It's always faster","It yields one item at a time, keeping memory use small","It sorts automatically","It runs in parallel"],a:1,e:"Lazy evaluation avoids loading everything into memory."}]},

{id:"oop",title:"Classes and object-oriented Python",short:"Classes",blurb:"Classes, dunder methods, inheritance, dataclasses, protocols.",
lede:"Classes bundle data with behaviour. Python keeps them light: dataclasses remove boilerplate, dunder methods make your objects work with built-ins like len() and ==, and duck typing means you rarely need deep inheritance.",
tags:["class","__init__","dunder","inheritance","dataclass","property"],
analogy:{icon:"🍪",t:"Cookie cutter and cookies",p:"A class is the cookie cutter; instances are the cookies. Every cookie has the same shape (methods) but its own decorations (attributes)."},
blocks:[
{fig:{t:"Attribute lookup and the MRO",sub:"order.total() on a DiscountOrder instance",steps:["Python first looks in the instance's own __dict__ (attributes set on self, like items).","If not found, it looks in the class (DiscountOrder), where methods live.","Then up the Method Resolution Order: the parent class Order, then object.","super().total() inside DiscountOrder explicitly continues the search from the next class in the MRO."],
svg:S=>S.svg(820,280,
S.box(20,100,180,80,"instance: order","__dict__ = {items: […],\n discount: 0.1}","node-acc","1")+
S.box(260,100,180,80,"class DiscountOrder","total(self)\n→ super().total() * 0.9","node-vio","2 4")+
S.box(500,100,150,80,"class Order","total(self)\n__len__, __repr__","node-blue","3 4")+
S.box(700,100,100,80,"object","__eq__, __hash__…","node","3")+
S.line([[200,140],[258,140]],"flow","2")+S.line([[440,140],[498,140]],"flow flow-blue","3")+S.line([[650,140],[698,140]],"flow","3")+
S.line("M350,180 C350,240 575,240 575,182","flow flow-vio","4")+S.lab(460,232,"super()",4,4)+
S.raw(S.txt(410,60,"DiscountOrder.__mro__ → (DiscountOrder, Order, object)","t-s t-mono"),"3"),
"Lookup goes from instance to class to parent classes in MRO order")}},
{code:{t:"A modern class with dataclasses and dunders",lang:"python",src:"from dataclasses import dataclass, field\n\n@dataclass\nclass Item:\n    name: str\n    price: float\n    qty: int = 1\n\n@dataclass\nclass Order:\n    id: str\n    items: list[Item] = field(default_factory=list)   # not items=[] !\n\n    def total(self) -> float:\n        return sum(i.price * i.qty for i in self.items)\n\n    def __len__(self):                # len(order)\n        return len(self.items)\n\n    @property\n    def is_empty(self) -> bool:       # order.is_empty (no parentheses)\n        return not self.items\n\nclass DiscountOrder(Order):\n    def total(self) -> float:\n        return super().total() * 0.9\n\n    @classmethod\n    def from_dict(cls, d): return cls(d[\"id\"], [Item(**i) for i in d[\"items\"]])\n\n    @staticmethod\n    def currency(): return \"USD\"\n\no = DiscountOrder(\"A1\", [Item(\"pen\", 2.0, 3)])\nprint(o, len(o), o.total())   # dataclass gives a readable __repr__ and __eq__"}},
{cards:[{h:"Useful dunder methods",c:"accent",li:["<code>__init__</code> set up · <code>__repr__</code> debug text · <code>__str__</code> user text","<code>__eq__</code>, <code>__lt__</code>, <code>__hash__</code>","<code>__len__</code>, <code>__iter__</code>, <code>__getitem__</code>, <code>__contains__</code>","<code>__enter__</code>/<code>__exit__</code> for with-blocks"]},{h:"Composition over inheritance",c:"teal",p:"Prefer \"has-a\" (an Order has a PaymentGateway) over deep \"is-a\" trees. Keep inheritance shallow; use abstract base classes or Protocols for interfaces."},{h:"Duck typing & Protocols",c:"violet",p:"\"If it walks like a duck…\": any object with a <code>read()</code> method works where a file is expected. <code>typing.Protocol</code> lets type checkers verify that structurally."}]}
],
remember:["self is the instance; methods are functions stored on the class.","Use @dataclass for data-holding classes; field(default_factory=list) for mutable defaults.","@property for computed attributes; @classmethod for alternative constructors."],
traps:["Mutable class attributes are shared by all instances.","Overriding __eq__ without __hash__ makes instances unhashable."],
qc:[{q:"Which decorator gives a class __init__, __repr__ and __eq__ from type-annotated fields?",o:["@property","@dataclass","@staticmethod","@functools.cache"],a:1,e:"dataclasses generate the boilerplate methods."},{q:"Where does Python look first for <code>obj.attr</code>?",o:["The parent class","The instance's own attributes (__dict__)","Built-ins","The module"],a:1,e:"Instance first (for normal attributes), then the class, then the MRO."}]},

{id:"errors",title:"Exceptions, files and context managers",short:"Errors & files",blurb:"try/except/else/finally, custom errors, with, pathlib, JSON.",
lede:"Errors are objects that travel up the call stack until something handles them. Handle the specific ones you expect, let the rest surface, and use with-blocks so files and locks are always cleaned up.",
tags:["try","except","finally","raise","with","pathlib"],
analogy:{icon:"🧯",t:"A fire alarm escalating floor by floor",p:"An exception rings at the function where it happened. If no one on that floor handles it, it escalates to the caller, then the caller's caller, until someone does, or the building (program) is evacuated with a traceback."},
blocks:[
{fig:{t:"An exception travelling up the call stack",sub:"main() → process() → parse() raises ValueError",steps:["parse(\"abc\") calls int(\"abc\"), which raises ValueError. parse has no handler.","The exception propagates to process(). Its finally block runs (cleanup always happens), but it doesn't catch ValueError.","main() has <code>except ValueError</code>, so it handles the error: log it, skip the record, carry on.","If no frame had caught it, Python would print the traceback and exit with an error code."],
svg:S=>S.svg(820,280,
S.box(40,20,320,60,"main()","try: process(rec)\nexcept ValueError: log + skip","node-teal","3")+
S.box(40,110,320,60,"process(rec)","try: parse(rec)  finally: close()","node-gold","2")+
S.box(40,200,320,60,"parse(\"abc\")","int(\"abc\") → ValueError!","node-red","1")+
S.line("M400,230 C450,230 450,140 400,140","flow flow-red","2")+S.line("M400,140 C450,140 450,50 400,50","flow flow-red","3")+
S.lab(470,185,"propagates",2,2)+S.lab(470,95,"caught here",3,3)+
S.box(540,100,260,90,"Uncaught?","Traceback (most recent call last):\n  …\nValueError: invalid literal","node-ghost","4",{mono:true}),
"A ValueError raised in parse propagates through process, whose finally runs, to main, which handles it")}},
{code:{t:"Error handling patterns",lang:"python",src:"class PaymentError(Exception):\n    \"\"\"Base error for our payment module.\"\"\"\n\nclass CardDeclined(PaymentError):\n    pass\n\ndef charge(order):\n    try:\n        resp = gateway.charge(order.total())\n    except TimeoutError:\n        log.warning(\"gateway timeout, retrying\")\n        raise                               # re-raise same exception\n    except (KeyError, ValueError) as e:\n        raise PaymentError(\"bad order data\") from e   # chain the cause\n    else:\n        return resp.id                      # runs only if no exception\n    finally:\n        metrics.incr(\"charge.attempt\")      # always runs\n\n# EAFP style\ntry:\n    value = config[\"timeout\"]\nexcept KeyError:\n    value = 30"}},
{code:{t:"Files, paths and JSON",lang:"python",src:"from pathlib import Path\nimport json, csv\n\ndata_dir = Path(\"data\")\nfor p in data_dir.glob(\"*.json\"):              # all JSON files\n    with p.open(encoding=\"utf-8\") as f:        # closed automatically\n        record = json.load(f)\n\nout = data_dir / \"report.txt\"                  # / joins paths on any OS\nout.write_text(\"done\\n\", encoding=\"utf-8\")\n\nwith open(\"users.csv\", newline=\"\") as f:\n    for row in csv.DictReader(f):\n        print(row[\"email\"])\n\nfrom contextlib import contextmanager\n@contextmanager\ndef timer(label):\n    start = time.perf_counter()\n    yield                                       # body of the with-block runs here\n    print(label, time.perf_counter() - start)"}}
],
remember:["Catch specific exceptions; never a bare <code>except:</code>.","else runs on success; finally always runs.","with guarantees cleanup (files, locks, connections)."],
traps:["<code>except Exception: pass</code> hides real bugs.","Forgetting encoding=\"utf-8\" gives different results on Windows."],
qc:[{q:"In try/except/else/finally, when does the else block run?",o:["Always","Only if an exception occurred","Only if no exception occurred in try","Only if finally fails"],a:2,e:"else runs when the try block completes without raising."},{q:"Why use <code>with open(...) as f:</code>?",o:["It's faster","The file is closed automatically, even if an exception occurs","It reads the file in parallel","It's required in Python 3"],a:1,e:"Context managers guarantee cleanup via __exit__."}]},

{id:"tooling",title:"Modules, packages and environments",short:"Packaging",blurb:"Imports, venv, pip/uv, pyproject.toml, project layout.",
lede:"Real projects need isolated dependencies and a predictable layout. A virtual environment per project, dependencies declared in pyproject.toml, and a lock file make your code run the same on every machine.",
tags:["import","venv","pip","uv","pyproject.toml","__name__"],
analogy:{icon:"🧰",t:"A toolbox per job",p:"A virtual environment is a separate toolbox for each project, so upgrading a tool for one job never breaks another."},
blocks:[
{fig:{t:"From pyproject.toml to a running app",sub:"Project-isolated dependencies",steps:["pyproject.toml declares the project, Python version and dependencies (e.g. requests>=2.32).","<code>uv sync</code> (or python -m venv + pip install) creates .venv, a private Python with its own site-packages.","Packages download from PyPI into .venv/site-packages; a lock file (uv.lock) pins exact versions for reproducible installs.","When your code does <code>import requests</code>, Python searches sys.path: your project first, then the standard library, then .venv's site-packages. That's why a file of your own called json.py hides the real one."],
svg:S=>S.svg(820,270,
S.box(20,40,170,90,"pyproject.toml","name = \"shop\"\nrequires-python >= 3.12\ndeps: requests, fastapi","node-gold","1",{mono:false})+
S.box(240,40,150,60,"uv sync","or pip install -e .","node-acc","2")+
S.box(440,30,160,60,"PyPI","pypi.org","node-blue","3")+
S.zone(240,140,360,110,".venv/","zn-teal","2 3")+
S.box(260,170,150,60,"bin/python","isolated","node-teal","2")+S.box(430,170,150,60,"site-packages/","requests, fastapi…","node-teal","3 4")+
S.box(650,40,150,60,"uv.lock","exact versions + hashes","node-gold","3")+
S.box(650,170,150,60,"import requests","sys.path search","node-vio","4")+
S.line([[190,70],[238,70]],"flow","2")+S.line([[390,60],[438,60]],"flow flow-blue","3")+S.line("M520,90 L505,168","flow flow-blue","3")+S.line([[600,60],[648,60]],"flow flow-gold","3")+
S.line([[648,200],[582,200]],"flow flow-vio","4"),
"pyproject.toml drives uv to create a virtual environment, install packages from PyPI and write a lock file")}},
{code:{t:"Project layout and the main guard",lang:"bash",src:"shop/\n├── pyproject.toml\n├── uv.lock\n├── src/shop/\n│   ├── __init__.py        # marks a package\n│   ├── orders.py\n│   └── cli.py\n└── tests/\n    └── test_orders.py\n\n$ uv init shop && cd shop          # or: python -m venv .venv && source .venv/bin/activate\n$ uv add requests                  # add a dependency (updates pyproject + lock)\n$ uv add --dev pytest ruff mypy\n$ uv run pytest\n$ uv run python -m shop.cli        # run a module inside the env",note:"In any module, <code>if __name__ == \"__main__\": main()</code> runs code only when the file is executed directly, not when imported."}},
{cards:[{h:"Import styles",c:"accent",li:["<code>import json</code> then <code>json.loads</code>","<code>from pathlib import Path</code>","Avoid <code>from x import *</code>","Relative inside a package: <code>from .orders import Order</code>"]},{h:"Quality tools",c:"teal",li:["<b>ruff</b>: lint + format (replaces flake8, isort, black)","<b>mypy</b> / pyright: static type checking","<b>pre-commit</b>: run them on every commit"]},{h:"Type hints",c:"violet",p:"<code>def total(items: list[Item]) -&gt; float:</code> Hints don't change run-time behaviour, but type checkers and editors catch bugs before you run the code."}]}
],
remember:["One virtual environment per project; never pip install into the system Python.","Declare dependencies in pyproject.toml and commit the lock file.","Use the __main__ guard for runnable modules."],
traps:["A file named random.py or json.py shadows the standard library module.","Circular imports between modules that import each other at top level."],
qc:[{q:"Why use a virtual environment?",o:["It makes Python faster","It isolates each project's dependencies and versions","It's required to run scripts","It encrypts code"],a:1,e:"Different projects can need conflicting versions."},{q:"What does <code>if __name__ == \"__main__\":</code> do?",o:["Defines the main class","Runs the block only when the file is executed directly, not when imported","Imports main","Makes the module private"],a:1,e:"When imported, __name__ is the module name, so the block is skipped."}]},

{id:"concurrency",title:"Concurrency: threads, processes and asyncio",short:"Concurrency",blurb:"The GIL, I/O-bound vs CPU-bound, async/await.",
lede:"Choose the concurrency tool by what your program waits on. Waiting on the network or disk (I/O-bound)? Threads or asyncio. Crunching numbers (CPU-bound)? Multiple processes, because of the GIL.",
tags:["GIL","threading","multiprocessing","asyncio","concurrent.futures"],
analogy:{icon:"👨‍🍳",t:"One chef, many pots",p:"asyncio is one chef juggling many pots: while one simmers (waiting on the network), they stir another. Great when most time is waiting. For chopping a mountain of vegetables (CPU work), you need more chefs: processes."},
blocks:[
{fig:{t:"asyncio's event loop",sub:"Fetching 3 URLs concurrently with one thread",steps:["asyncio.gather starts three coroutines. The event loop runs fetch(A) until it awaits a network response.","While A waits, the loop switches to fetch(B), then fetch(C). Each yields control at await.","As responses arrive, the loop resumes each coroutine where it paused.","Total time ≈ the slowest request (~1 s), not the sum (~3 s). One thread, no locks needed for this flow."],
svg:S=>{let o="";const lanes=[["fetch(A)",0,"node-acc"],["fetch(B)",1,"node-teal"],["fetch(C)",2,"node-vio"]];
o+=S.box(20,40,150,200,"event loop","one thread\nruns whoever\nis ready","node-gold","1 2 3");
lanes.forEach(([n,i,c])=>{const y=50+i*65;o+=S.txt(200,y+22,n,"t-s","start");
o+=S.raw(`<rect x="${270+i*25}" y="${y}" width="40" height="34" rx="6" class="${c}"/>`,"1 2");
o+=S.raw(`<rect x="${315+i*25}" y="${y+12}" width="${300-i*40}" height="10" rx="5" class="node-ghost"/>`,"2");
o+=S.raw(S.txt(470,y+8,"awaiting network…","t-xs t-mut"),"2");
o+=S.raw(`<rect x="${620-i*15}" y="${y}" width="40" height="34" rx="6" class="${c}"/>`,"3");});
o+=S.line([[270,260],[690,260]],"wire","4")+S.raw(S.txt(480,282,"wall time ≈ slowest request, not the sum","t-s t-acc"),"4");
return S.svg(820,300,o,"Event loop interleaving three coroutines that wait on the network");}}},
{table:{head:["Workload","Best tool","Why"],rows:[["Many network calls / DB queries","<b>asyncio</b> (or threads)","Time is spent waiting; one thread can juggle thousands of waits"],["Blocking libraries (no async support)","<b>ThreadPoolExecutor</b>","Threads release the GIL while waiting on I/O"],["CPU-heavy (image resize, parsing, math)","<b>ProcessPoolExecutor</b> / multiprocessing","Separate processes each have their own interpreter and GIL"],["Numeric arrays","NumPy / vectorization","C code releases the GIL and is far faster than loops"]]}},
{code:{t:"Both styles side by side",lang:"python",src:"import asyncio, httpx\n\nasync def fetch(client, url):\n    r = await client.get(url)          # yields to the event loop while waiting\n    return r.status_code\n\nasync def main(urls):\n    async with httpx.AsyncClient(timeout=10) as client:\n        return await asyncio.gather(*(fetch(client, u) for u in urls))\n\nasyncio.run(main([\"https://a.example\", \"https://b.example\"]))\n\n# CPU-bound: use processes\nfrom concurrent.futures import ProcessPoolExecutor\nwith ProcessPoolExecutor() as pool:\n    thumbnails = list(pool.map(resize, image_paths))",note:"Never call blocking functions (time.sleep, requests.get) inside async code: they freeze the whole loop. Use <code>await asyncio.sleep</code>, async clients, or <code>asyncio.to_thread</code>."}},
{cards:[{h:"The GIL in one line",c:"red",p:"In CPython, the Global Interpreter Lock lets only one thread execute Python bytecode at a time. A separate free-threaded build without it exists since 3.13 and is officially supported since 3.14 (python3.14t)."},{h:"Sharing state safely",c:"blue",li:["Threads: protect shared data with threading.Lock, or pass messages with queue.Queue","Processes: no shared memory by default; send data via pickling","asyncio: tasks switch only at await, so fewer races"]}]}
],
remember:["I/O-bound → asyncio or threads. CPU-bound → processes.","async functions must be awaited; blocking calls inside them freeze the loop.","The GIL blocks parallel Python bytecode in threads, not parallel I/O."],
traps:["Using threads to speed up pure-Python number crunching (no gain).","Forgetting to await a coroutine: it never runs (and you get a warning)."],
qc:[{q:"You need to resize 10,000 images as fast as possible on an 8-core machine. Best approach?",o:["asyncio","threading","ProcessPoolExecutor","A single loop"],a:2,e:"CPU-bound work needs multiple processes to bypass the GIL."},{q:"You call 500 slow HTTP APIs. Which is the most efficient?",o:["A for loop with requests","asyncio with an async HTTP client (or a thread pool)","multiprocessing with 500 processes","Recursion"],a:1,e:"I/O-bound work benefits from concurrent waiting."}]},

{id:"testing",title:"Testing, debugging and clean code",short:"Testing",blurb:"pytest, fixtures, mocking, logging, debugging.",
lede:"Tests let you change code without fear. pytest keeps them short; fixtures share setup; mocks replace slow or external things. Add logging and a debugger and you can find any bug methodically.",
tags:["pytest","fixture","parametrize","mock","logging","pdb"],
analogy:{icon:"🧪",t:"A lab with controlled experiments",p:"A unit test is a controlled experiment: fix the inputs, replace unpredictable things (the network) with stand-ins (mocks), and check the output. Same experiment, same result, every time."},
blocks:[
{fig:{t:"The test pyramid",sub:"Many fast tests at the bottom, few slow ones at the top",steps:["Unit tests: one function or class, no network or disk. Milliseconds each; hundreds of them.","Integration tests: real database (e.g. in Docker), real HTTP calls between your components.","End-to-end tests: the whole system through its API or UI. Slow and brittle, so keep a few for critical paths.","CI runs them all on every pull request, with ruff and mypy as quick first gates."],
svg:S=>S.svg(820,280,
S.raw('<polygon points="410,20 560,110 260,110" class="node-red"/>',"3")+S.raw(S.txt(410,90,"E2E (few)","t-s","middle"),"3")+
S.raw('<polygon points="260,115 560,115 650,185 170,185" class="node-gold"/>',"2")+S.raw(S.txt(410,158,"Integration (some)","t-s","middle"),"2")+
S.raw('<polygon points="170,190 650,190 740,260 80,260" class="node-teal"/>',"1")+S.raw(S.txt(410,232,"Unit tests (many, fast)","t-s","middle"),"1")+
S.box(20,20,190,60,"CI pipeline","ruff → mypy → pytest","node-acc","4")+
S.box(630,20,170,60,"slower, costlier","↑","node-ghost","3")+
S.lab(40,250,"",1,1)+S.lab(140,150,"",2,2)+S.lab(240,60,"",3,3),
"Test pyramid: many unit tests, some integration tests, few end-to-end tests")}},
{code:{t:"pytest essentials",lang:"python",src:"# tests/test_orders.py   (run: pytest -q)\nimport pytest\nfrom shop.orders import Order, Item, apply_coupon\n\n@pytest.fixture\ndef order():                                  # reusable setup\n    return Order(\"A1\", [Item(\"pen\", 2.0, 3)])\n\ndef test_total(order):\n    assert order.total() == 6.0\n\n@pytest.mark.parametrize(\"code, expected\", [(\"TEN\", 5.4), (\"NONE\", 6.0)])\ndef test_coupon(order, code, expected):\n    assert apply_coupon(order, code) == pytest.approx(expected)\n\ndef test_bad_coupon_raises(order):\n    with pytest.raises(ValueError, match=\"unknown coupon\"):\n        apply_coupon(order, \"???\")\n\ndef test_charge_calls_gateway(order, mocker):  # pytest-mock\n    fake = mocker.patch(\"shop.orders.gateway.charge\", return_value=\"ch_1\")\n    assert order.pay() == \"ch_1\"\n    fake.assert_called_once_with(6.0)"}},
{code:{t:"Logging and debugging",lang:"python",src:"import logging\nlogging.basicConfig(level=logging.INFO,\n                    format=\"%(asctime)s %(levelname)s %(name)s: %(message)s\")\nlog = logging.getLogger(__name__)\n\nlog.info(\"charging order %s\", order.id)      # lazy formatting\ntry:\n    pay(order)\nexcept PaymentError:\n    log.exception(\"payment failed\")          # includes the traceback\n\nbreakpoint()      # drops into pdb: n(ext), s(tep), c(ontinue), p var, l(ist)"}}
],
remember:["Test names start with test_; plain assert is enough in pytest.","Fixtures for setup, parametrize for many inputs, mocks for external calls.","Use logging (with levels) instead of print in real code."],
traps:["Mocking the wrong path: patch where the name is looked up, not where it's defined.","Tests that depend on each other's order or on the network."],
qc:[{q:"Which pytest feature runs one test with many input/output pairs?",o:["fixture","@pytest.mark.parametrize","mocker","conftest.py"],a:1,e:"parametrize generates a test case per parameter set."},{q:"Why mock the payment gateway in unit tests?",o:["To make tests slower","To avoid real network calls and charges, and make results deterministic","Because pytest requires it","To test the gateway's code"],a:1,e:"Unit tests should be fast, isolated and repeatable."}]}
],

conceptCats:{basics:"Basics",data:"Collections",func:"Functions",iter:"Iteration",oop:"Classes",err:"Errors & files",tool:"Tooling",conc:"Concurrency",test:"Testing"},
concepts:[
["Variables are names","basics","Names bind to objects; assignment never copies.","b = a   # same object"],
["is vs ==","basics","Identity vs equality. Use is for None.","if x is None: ..."],
["Mutable / immutable","basics","list/dict/set change in place; int/str/tuple don't.",""],
["Truthiness","basics","Empty containers, 0, None, \"\" are falsy.","if not items: return"],
["f-string","basics","Formatted string literal with expressions and format specs.","f\"{price:,.2f}  {name!r}  {x=}\""],
["Slicing","basics","seq[start:stop:step]; negative indices count from the end.","s[-3:]  s[::-1]"],
["Walrus :=","basics","Assign inside an expression.","while (line := f.readline()): ..."],
["match statement","basics","Structural pattern matching (3.10+).","match cmd:\n    case [\"go\", d]: move(d)\n    case _: ..."],
["list","data","Ordered, mutable sequence.","xs.append(1); xs.sort()"],
["tuple","data","Ordered, immutable, hashable if its items are.","point = (3, 4)"],
["dict","data","Key → value mapping with O(1) lookup; keeps insertion order.","d.get(k, 0); d.items()"],
["set","data","Unique items, O(1) membership, set algebra.","a & b  a | b  a - b"],
["Comprehension","data","Build list/dict/set in one expression.","[x*x for x in xs if x > 0]"],
["Counter","data","Count hashable items.","Counter(words).most_common(3)"],
["defaultdict","data","dict with default factory for missing keys.","groups = defaultdict(list)"],
["deque","data","Fast appends/pops at both ends; maxlen for rolling windows.","q.appendleft(x); q.popleft()"],
["sorted(key=)","data","Sort by a computed key; stable.","sorted(users, key=lambda u: (u.age, u.name))"],
["*args / **kwargs","func","Collect extra positional / keyword arguments.","def f(*args, **kwargs): ..."],
["Keyword-only arguments","func","Parameters after * must be passed by name.","def f(a, *, verbose=False)"],
["Mutable default trap","func","Defaults are evaluated once; use None.","def f(x, acc=None)"],
["LEGB","func","Local, Enclosing, Global, Built-in name lookup.",""],
["Closure","func","Inner function remembering enclosing variables.","def make(n):\n    return lambda x: x * n"],
["Decorator","func","Wraps a function to add behaviour.","@functools.wraps(func)"],
["lambda","func","Anonymous single-expression function.","key=lambda p: p.age"],
["functools.lru_cache","func","Memoize results of a pure function.","@lru_cache(maxsize=1024)"],
["Iterator protocol","iter","iter() returns an iterator; next() until StopIteration.","it = iter(xs); next(it)"],
["Generator","iter","Function with yield producing values lazily.","def gen():\n    yield 1"],
["Generator expression","iter","Lazy comprehension in parentheses.","sum(x*x for x in xs)"],
["enumerate / zip","iter","Index with items / walk iterables in parallel.","for i, (a, b) in enumerate(zip(xs, ys)): ..."],
["itertools","iter","islice, chain, groupby, product, combinations, pairwise.","list(combinations(\"abc\", 2))"],
["any / all","iter","Short-circuiting truth tests over iterables.","if any(e.failed for e in jobs): ..."],
["class / self","oop","Blueprint for objects; self is the instance.","class Cart:\n    def __init__(self): self.items = []"],
["@dataclass","oop","Auto-generates __init__, __repr__, __eq__.","@dataclass(frozen=True)"],
["Dunder methods","oop","Hook into built-ins: __len__, __iter__, __eq__, __repr__.",""],
["@property","oop","Computed attribute accessed without parentheses.",""],
["@classmethod / @staticmethod","oop","Alternative constructors / namespaced helpers.","Order.from_dict(d)"],
["Inheritance & super()","oop","Reuse behaviour; super() continues the MRO.","super().__init__(name)"],
["ABC / Protocol","oop","Abstract base classes vs structural typing for interfaces.","class Reader(Protocol):\n    def read(self) -> str: ..."],
["try / except / else / finally","err","Handle errors; else on success; finally always.",""],
["raise … from","err","Raise a new exception chained to the original.","raise ConfigError(\"bad\") from e"],
["Custom exceptions","err","Subclass Exception to define domain errors.","class NotFound(AppError): pass"],
["with / context manager","err","Guaranteed setup and cleanup.","with open(p) as f: ..."],
["pathlib.Path","err","Object-oriented, OS-independent paths.","Path.home() / \"data\" / \"x.json\""],
["json","err","Parse and write JSON.","json.dumps(obj, indent=2)"],
["Virtual environment","tool","Isolated interpreter and packages per project.","python -m venv .venv"],
["pip / uv","tool","Install packages; uv is a fast all-in-one manager.","uv add httpx"],
["pyproject.toml","tool","Standard project metadata and dependency file.",""],
["__name__ == \"__main__\"","tool","Run code only when executed directly.",""],
["Type hints","tool","Annotations checked by mypy/pyright.","def f(xs: list[int]) -> int | None: ..."],
["ruff","tool","Very fast linter and formatter.","ruff check --fix . && ruff format ."],
["GIL","conc","CPython lock: one thread runs Python bytecode at a time.",""],
["threading / ThreadPoolExecutor","conc","Concurrency for blocking I/O.","with ThreadPoolExecutor(16) as ex: ex.map(fetch, urls)"],
["multiprocessing / ProcessPoolExecutor","conc","True parallelism for CPU-bound work.",""],
["async / await","conc","Coroutines scheduled by the asyncio event loop.","await asyncio.gather(*tasks)"],
["asyncio.to_thread","conc","Run a blocking function without freezing the loop.","await asyncio.to_thread(blocking_call)"],
["pytest","test","Test runner with plain asserts.","pytest -q -k coupon"],
["Fixture","test","Reusable setup injected by parameter name.","@pytest.fixture"],
["parametrize","test","Run a test with multiple inputs.",""],
["Mock / patch","test","Replace dependencies with fakes.","mocker.patch(\"app.svc.requests.get\")"],
["logging","test","Levelled, configurable diagnostics.","log.exception(\"failed\")"],
["breakpoint() / pdb","test","Interactive debugger.","breakpoint()"]
],

bank:[
{d:"basics",q:"<code>x = [1, 2]; y = x; y = y + [3]; print(x)</code> prints?",o:["[1, 2, 3]","[1, 2]","[3]","Error"],a:1,e:"y + [3] creates a new list and rebinds y; x is untouched."},
{d:"basics",q:"<code>x = [1, 2]; y = x; y += [3]; print(x)</code> prints?",o:["[1, 2]","[1, 2, 3]","Error","[3]"],a:1,e:"For lists, += extends in place (same object), unlike y = y + [3]."},
{d:"basics",q:"What does <code>7 // 2</code> evaluate to?",o:["3.5","3","4","3.0"],a:1,e:"// is floor division on ints."},
{d:"basics",q:"Which is the correct way to test for None?",o:["x == None","x is None","x = None","isinstance(x, None)"],a:1,e:"None is a singleton; use identity."},
{d:"basics",q:"Which values are falsy? Choose 2.",o:["[]","\"0\"","0","\" \""],a:[0,2],e:"Empty list and zero are falsy; non-empty strings (even \"0\" or a space) are truthy."},
{d:"basics",q:"<code>print(0.1 + 0.2 == 0.3)</code> prints?",o:["True","False","Error","0.3"],a:1,e:"Binary floating point can't represent these exactly. Use math.isclose."},
{d:"basics",q:"<code>rows = [[0]*2]*2; rows[0][0] = 1; print(rows)</code> prints?",o:["[[1, 0], [0, 0]]","[[1, 0], [1, 0]]","[[1, 1], [0, 0]]","Error"],a:1,e:"Both outer items reference the same inner list."},
{d:"data",q:"Fastest way to check if an item is in a collection of 10 million strings, many times?",o:["list","set","tuple","sorted list with a for loop"],a:1,e:"Set membership is O(1) on average."},
{d:"data",q:"Which counts word frequencies most idiomatically?",o:["A for loop with if/else on a dict","collections.Counter(words)","sorted(words)","set(words)"],a:1,e:"Counter is purpose-built."},
{d:"data",q:"What does <code>{x % 3 for x in range(10)}</code> produce?",o:["[0, 1, 2, …]","{0, 1, 2}","A generator","{0: 0, 1: 1}"],a:1,e:"A set comprehension keeps unique remainders."},
{d:"data",q:"Which is NOT a valid dict key?",o:["\"name\"","42","(1, 2)","[1, 2]"],a:3,e:"Lists are mutable and unhashable."},
{d:"data",q:"<code>d = {}; d[\"x\"] += 1</code> raises KeyError. Which fixes it most cleanly?",o:["d = defaultdict(int)","d = []","d = set()","try: pass"],a:0,e:"defaultdict(int) supplies 0 for missing keys."},
{d:"data",q:"You repeatedly remove items from the front of a long queue. Which structure?",o:["list.pop(0)","collections.deque.popleft()","tuple","dict"],a:1,e:"deque pops from either end in O(1); list.pop(0) is O(n)."},
{d:"data",q:"Sort users by age descending, then name ascending. Which works?",o:["sorted(users, key=lambda u: (-u.age, u.name))","sorted(users, reverse=True)","users.sort(u.age)","sorted(users, key=age)"],a:0,e:"A tuple key with negated age gives mixed directions."},
{d:"func",q:"<code>def f(a, b=[]): b.append(a); return b</code>; <code>f(1); print(f(2))</code> prints?",o:["[2]","[1, 2]","[1]","Error"],a:1,e:"Mutable default shared across calls."},
{d:"func",q:"In <code>def f(a, *, b)</code>, how must b be passed?",o:["Positionally","By keyword only","Either","Not at all"],a:1,e:"Parameters after * are keyword-only."},
{d:"func",q:"What does <code>nonlocal</code> do?",o:["Declares a global","Allows rebinding a variable from the enclosing function scope","Imports a module","Deletes a variable"],a:1,e:"Needed to assign to an enclosing variable in a closure."},
{d:"func",q:"Why use functools.wraps in a decorator?",o:["Speed","It copies the wrapped function's name, docstring and metadata to the wrapper","It caches results","It's required syntax"],a:1,e:"Without it, debugging and introspection show 'wrapper'."},
{d:"func",q:"<code>g = (n for n in range(3)); print(sum(g), sum(g))</code> prints?",o:["3 3","3 0","0 3","Error"],a:1,e:"Generators are exhausted after one pass."},
{d:"func",q:"Which processes a 50 GB file with constant memory?",o:["f.readlines()","for line in f: …","f.read().split()","list(f)"],a:1,e:"Iterating the file object reads one line at a time."},
{d:"func",q:"What does <code>yield</code> do inside a function?",o:["Returns and ends the function","Makes it a generator that pauses and produces a value each time next() is called","Raises an error","Creates a thread"],a:1,e:"Generators are resumable functions."},
{d:"oop",q:"Which method controls what <code>repr(obj)</code> shows?",o:["__str__","__repr__","__init__","__name__"],a:1,e:"__repr__ is the developer representation; __str__ is for users."},
{d:"oop",q:"In a dataclass, how do you give a list field an empty-list default safely?",o:["items: list = []","items: list = field(default_factory=list)","items = list","items: list = None always"],a:1,e:"default_factory creates a new list per instance."},
{d:"oop",q:"Which makes <code>len(cart)</code> work for your class?",o:["def length(self)","def __len__(self)","def size(self)","@property len"],a:1,e:"len() calls __len__."},
{d:"oop",q:"What is a @classmethod commonly used for?",o:["Private methods","Alternative constructors like from_dict that return cls(...)","Static data","Overriding __init__"],a:1,e:"It receives the class, so it works for subclasses too."},
{d:"oop",q:"When does the else block of try/except run?",o:["Always","When an exception occurred","When the try block raised nothing","After finally"],a:2,e:"else is for code that should run only on success."},
{d:"oop",q:"What's wrong with <code>except: pass</code>?",o:["Nothing","It silently swallows every error, including KeyboardInterrupt and real bugs","It's a syntax error","It only catches ValueError"],a:1,e:"Catch specific exceptions and handle or log them."},
{d:"oop",q:"Which guarantees a file is closed even if processing raises?",o:["f = open(p); f.close()","with open(p) as f:","del f","os.close"],a:1,e:"Context managers call __exit__ on any exit."},
{d:"adv",q:"Which workload benefits most from multiprocessing rather than threads?",o:["Downloading 100 web pages","Computing SHA-256 of 10,000 large files' contents in pure Python","Waiting on a database","Reading user input"],a:1,e:"CPU-bound pure-Python work is limited by the GIL in threads."},
{d:"adv",q:"Inside an async function you call time.sleep(5). What happens?",o:["Other tasks run during the sleep","The entire event loop is blocked for 5 seconds","It raises an error","It sleeps 0 seconds"],a:1,e:"Use await asyncio.sleep(5) instead."},
{d:"adv",q:"What does the GIL prevent?",o:["Running multiple processes","Multiple threads executing Python bytecode simultaneously in one process","Async code","I/O in threads"],a:1,e:"Threads still help for I/O since the GIL is released while waiting."},
{d:"adv",q:"Why use a virtual environment per project?",o:["Required by Python","Isolate dependency versions so projects don't conflict","Faster execution","Security sandbox"],a:1,e:"Each project gets its own site-packages."},
{d:"adv",q:"Your file named <code>json.py</code> breaks <code>import json</code> elsewhere in the project. Why?",o:["json is deprecated","Your local file shadows the standard library module on sys.path","Encoding issue","Circular import in the stdlib"],a:1,e:"The script's directory comes first on sys.path."},
{d:"adv",q:"Which pytest tool provides reusable setup like a test database connection?",o:["parametrize","fixture","assert","skip"],a:1,e:"Fixtures are injected by parameter name and can have scopes."},
{d:"adv",q:"Module app/orders.py does <code>from app.gateway import charge</code>. Which patch target replaces charge as used by orders?",o:["app.gateway.charge","app.orders.charge","charge","gateway.charge"],a:1,e:"Patch where the name is looked up (app.orders), since orders holds its own reference."},
{d:"adv",q:"Which TWO improve code quality automatically before review? Choose 2.",o:["ruff (lint/format)","mypy (type checking)","print debugging","Increasing recursion limit"],a:[0,1],e:"Linters and type checkers catch issues early, ideally in pre-commit and CI."},
{d:"adv",q:"Best logging call inside an except block to record the traceback?",o:["print(e)","log.exception(\"msg\")","log.info(e)","raise"],a:1,e:"logger.exception logs at ERROR level with the traceback."}
]
};
