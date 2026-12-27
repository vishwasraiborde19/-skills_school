(G=>{
G.modules.push({id:"cpython",title:"Under the hood: CPython objects, memory and bytecode",short:"CPython internals",blurb:"PyObject, reference counting, the cycle GC, dict/list internals, bytecode, the GIL and free-threading.",
lede:"CPython, the standard interpreter, is a C program. Every value is a PyObject with a reference count and a type pointer; your code is compiled to bytecode and executed by an evaluation loop. These details explain memory use, \"is\" surprises, why appends are fast, and what the GIL really protects.",
tags:["PyObject","refcount","cyclic GC","small int cache","interning","compact dict","over-allocation","bytecode","specialising interpreter","GIL","free-threaded"],
analogy:{icon:"🏷️",t:"Library books with borrower counters",p:"Every book (object) carries a counter of how many people hold it. When the counter hits zero it goes straight back on the shelf (freed). Occasionally a librarian sweeps for books that only reference each other in a loop (cycle GC)."},
blocks:[
{fig:{t:"What x = [1, 2]; y = x really does in memory",sub:"CPython 3.13 on 64-bit",steps:["Every object starts with a header: ob_refcnt (reference count) and ob_type (pointer to its type object). A small int like 1 is preallocated: integers −5..256 are cached singletons.","The list object holds ob_size, allocated capacity and a pointer to a separate array of PyObject* pointers — not the values themselves.","y = x copies the reference: the list's refcount goes from 1 to 2. No data is copied — that's why mutating y changes x.","del x drops the refcount to 1; when the last reference goes, the object is freed immediately (deterministic, unlike most GCs). Small objects come from pymalloc arenas (1 MiB) and pools (16 KiB; before 3.10: 256 KiB and 4 KiB).","Reference cycles (a list containing itself, parent ↔ child objects) never reach zero; the generational cyclic garbage collector finds and frees them (gc.collect, thresholds in gc.get_threshold())."],
svg:S=>S.svg(820,300,
S.box(20,40,110,50,"name x","","node-ghost","3 4")+S.box(20,120,110,50,"name y","","node-ghost","3")+
S.box(180,50,230,120,"PyListObject","ob_refcnt: 2\nob_type → list\nob_size: 2 · allocated: 2\nob_item → array","node-acc","2 3 4")+
S.box(460,60,140,90,"PyObject* [2]","[ptr, ptr]\nappend → room for more","node-blue","2")+
S.box(650,30,150,60,"int 1","cached (−5..256)","node-teal","1")+S.box(650,110,150,60,"int 2","cached","node-teal","1")+
S.box(180,215,620,70,"Refcount 0 → freed at once (pymalloc arenas/pools) · cycles → generational cyclic GC","","node-red","4 5")+
S.line([[130,65],[178,90]],"flow","3")+S.line([[130,145],[178,125]],"flow","3")+S.line([[410,105],[458,105]],"flow flow-blue","2")+S.line([[600,90],[648,60]],"flow flow-teal","1")+S.line([[600,120],[648,140]],"flow flow-teal","1"),
"Names point to a list object with a refcount and an array of pointers to cached int objects; refcount zero frees, cycles need the GC")}},
{table:{head:["Structure","How CPython implements it","Consequence"],rows:[["list","Dynamic array of pointers; over-allocates (~12.5% + constant) when growing","append amortised O(1); insert(0)/pop(0) O(n) — use collections.deque"],["dict","Compact dict (3.6+): a sparse hash index array + dense entries array in insertion order; open addressing; resizes at 2/3 full","Ordered, memory-efficient; key hash must not change (keys must be hashable)"],["set","Hash table of keys only, open addressing","O(1) membership; unordered"],["str","Immutable; compact ASCII/Latin-1/UCS-2/UCS-4 storage chosen per string (PEP 393); identifiers interned","s += in loops can be O(n²) — use ''.join()"],["int","Arbitrary precision: array of 30-bit digits","No overflow; big ints are slower"],["tuple","Fixed array of pointers; small tuples cached/free-listed","Cheaper than lists; hashable if contents are"],["object attributes","Per-instance __dict__ (key-sharing dicts across instances) unless __slots__","__slots__ saves memory for millions of objects"]]}},
{fig:{t:"From source to execution",sub:"def area(r): return 3.14159 * r * r",steps:["The tokenizer and PEG parser turn source into an AST; the compiler builds a code object with bytecode, constants, names and a line table. Cached as __pycache__/module.cpython-313.pyc keyed on the source's mtime/size (or hash).","Each function has a code object; calling it creates a frame (locals, value stack, instruction pointer).","The evaluation loop (ceval) executes instructions like LOAD_CONST 3.14159, LOAD_FAST r, BINARY_OP (*), then r and * once more, and RETURN_VALUE.","Since 3.11 the specialising adaptive interpreter rewrites hot instructions into type-specific versions (e.g. BINARY_OP_MULTIPLY_FLOAT), giving 10–60% speed-ups; 3.13 added an experimental JIT (build option).","The GIL lets only one thread run bytecode at a time per interpreter; it's released during blocking I/O and by many C extensions (NumPy). Python 3.13 introduced an experimental free-threaded build (python3.13t); 3.14 makes it officially supported (PEP 779), with per-object locking instead of the GIL."],
svg:S=>S.svg(820,300,
S.box(20,40,140,70,"source .py","","node-ghost","1")+S.box(190,40,150,70,"PEG parser → AST","","node-blue","1")+S.box(370,40,170,70,"code object","bytecode · consts\n→ .pyc cache","node-vio","1")+
S.box(570,40,230,70,"frame","locals · value stack · IP","node-gold","2")+
S.box(20,150,380,70,"ceval loop: LOAD_CONST 3.14159 · LOAD_FAST r · *\nLOAD_FAST r · * · RETURN_VALUE   (* = BINARY_OP)","","node-acc","3")+
S.box(430,150,370,70,"specialised: BINARY_OP_MULTIPLY_FLOAT\n(3.11+) · experimental JIT (3.13)","","node-teal","4")+
S.box(20,245,780,46,"GIL: one thread runs bytecode at a time · released on I/O · free-threaded build: 3.13t (test), supported since 3.14","","node-red","5")+
S.line([[160,75],[188,75]],"flow","1")+S.line([[340,75],[368,75]],"flow","1")+S.line([[540,75],[568,75]],"flow","2")+S.line("M685,110 C685,130 300,130 210,148","flow","3")+S.line([[400,185],[428,185]],"flow flow-teal","4"),
"Source parsed to AST, compiled to a code object and bytecode, run in frames by the eval loop with specialisation, under the GIL")}},
{code:{t:"See the machinery yourself",lang:"python",src:"import sys, dis, gc\nx = [1, 2]; y = x\nprint(sys.getrefcount(x))      # 3 (x, y, and the argument itself)\nprint(sys.getsizeof([]), sys.getsizeof([1, 2, 3]))   # header + 8 bytes per pointer slot (exact numbers vary by version)\na = 256; b = 256; print(a is b)   # True: cached small int (don't rely on it!)\ndis.dis(lambda r: 3.14159 * r * r)  # bytecode\nprint(gc.get_threshold(), gc.get_count())\nimport tracemalloc; tracemalloc.start()\ndata = [str(i) for i in range(100_000)]\nprint(tracemalloc.get_traced_memory())   # (current, peak) bytes\nprint(sys._is_gil_enabled() if hasattr(sys, '_is_gil_enabled') else 'GIL build')"}},
{cards:[{h:"Descriptors power attributes",c:"violet",li:["Objects with __get__/__set__ on a class control attribute access","Functions are descriptors: obj.method binds self (a bound method)","property, staticmethod, classmethod, __slots__ are all descriptors","Lookup order: data descriptor on type → instance __dict__ → non-data descriptor/class attr → __getattr__"]},{h:"Import system",c:"blue",li:["sys.modules caches imported modules (imported once per process)","sys.meta_path finders locate a module; loaders execute it","sys.path order: script dir, PYTHONPATH, site-packages","Circular imports see half-initialised modules"]},{h:"asyncio internals",c:"teal",li:["async def returns a coroutine object (a generator-like state machine)","await yields to the event loop until a Future completes","The loop uses selectors (epoll/kqueue) for socket readiness","Blocking calls freeze every task — use asyncio.to_thread"]}]}
],
remember:["Every object has a refcount and type; refcount 0 frees immediately, cycles need the GC.","list = array of pointers with over-allocation; dict = compact hash index + ordered entries.","Bytecode runs in the ceval loop (specialised since 3.11) under the GIL — free-threaded builds from 3.13t/3.14."],
traps:["Relying on 'is' for numbers or strings (works by caching accident).","Building strings with += in a large loop."],
qc:[{q:"Why is list.append fast but list.insert(0, x) slow?",o:["Different hashing","Lists are dynamic arrays: append uses spare capacity; insert at 0 shifts every pointer","GIL","Garbage collection"],a:1,e:"Use deque for both-end operations."},{q:"Two objects reference each other and nothing else references them. What frees them?",o:["Reference counting","The cyclic garbage collector","They leak forever","The GIL"],a:1,e:"Refcounts never reach zero in a cycle."}]});
G.concepts.push(
["PyObject header","basics","ob_refcnt + ob_type on every object.",""],
["Reference counting","basics","Objects freed when their count hits zero.","sys.getrefcount(x)"],
["Cyclic garbage collector","basics","Generational GC that frees reference cycles.","gc.collect()"],
["Small int cache","basics","Integers −5..256 are preallocated singletons.",""],
["String interning","basics","Reusing one object for identical identifier-like strings.","sys.intern(s)"],
["pymalloc","basics","CPython's small-object allocator (arenas, pools, blocks).",""],
["List over-allocation","data","Spare capacity makes append amortised O(1).",""],
["Compact dict","data","Hash index + dense insertion-ordered entries.",""],
["Hashability","data","Immutable value with stable __hash__ and __eq__.",""],
["__slots__","oop","Fixed attribute storage without per-instance __dict__.",""],
["Descriptor protocol","oop","__get__/__set__/__delete__ control attribute access.",""],
["Bound method","oop","Function descriptor binding self on access.",""],
["Bytecode / dis","adv","Instructions CPython executes.","dis.dis(func)"],
["Code object / frame","adv","Compiled function / its execution state.",""],
["Specialising adaptive interpreter","adv","3.11+ rewrites hot bytecode for types.",""],
["GIL","adv","Global lock letting one thread run bytecode at a time.",""],
["Free-threaded Python","adv","GIL-less build (3.13t experimental, supported in 3.14).",""],
["sys.modules / meta_path","tool","Module cache and import finders.",""],
[".pyc / __pycache__","tool","Cached bytecode files.",""],
["tracemalloc","test","Tracks memory allocations by line.","tracemalloc.start()"]
);
G.domains.internals="CPython internals";G.conceptCats.adv="Interpreter internals";
G.bank.push(
{d:"internals",q:"When is a CPython object freed in the common case?",o:["At program exit","Immediately when its reference count drops to zero","Every 10 seconds","Only by gc.collect()"],a:1,e:"Refcounting is deterministic."},
{d:"internals",q:"Since Python 3.7, dicts are guaranteed to:",o:["Be sorted by key","Preserve insertion order","Be immutable","Use trees"],a:1,e:"Compact dict design."},
{d:"internals",q:"Which speeds up a CPU-bound pure-Python loop across 8 cores on standard CPython?",o:["threading","multiprocessing / ProcessPoolExecutor (or a free-threaded build)","asyncio","More RAM"],a:1,e:"The GIL serialises bytecode in one interpreter."},
{d:"internals",q:"What does __slots__ mainly save?",o:["CPU","Per-instance memory (no __dict__)","Disk","Imports"],a:1,e:"Useful for millions of small objects."},
{d:"internals",q:"A module is imported in 5 files. How many times does its top-level code run?",o:["5","Once per process (then cached in sys.modules)","Never","Each call"],a:1,e:"Unless reloaded."},
{d:"internals",q:"Why does obj.method() pass self automatically?",o:["Magic keyword","Functions are descriptors; attribute access returns a bound method","The GIL","Decorators"],a:1,e:"Descriptor protocol."}
);
})(window.GUIDE);
