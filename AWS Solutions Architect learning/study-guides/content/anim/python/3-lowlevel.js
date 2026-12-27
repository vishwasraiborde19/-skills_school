// Sources: CPython 3.14 Objects/listsort.txt, Objects/listobject.c, Objects/obmalloc.c, Include/internal/pycore_obmalloc.h, InternalDocs/frames.md
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("cpython",anim("=How sorted() works: runs, merging, galloping","The sorting method of CPython",`
box l 0,0.2,11.9 The list | 1,000 orders | b
box a 0,2,3.6 Run 1 | | x
box b 4.2,2,3.6 Run 2 | | x
box s 8.4,2,3.5 Stack of runs | | x
note n 0,3.7,11.9 Real data is rarely mixed at random. Logs from two servers, a list with ten new entries: large parts are already in order | | x
# Count comparisons | A small class counts how often two values are compared. That's the real cost of sorting.
>>> class Key:
...     n = 0
...     def __init__(self, v): self.v = v
...     def __lt__(self, other): Key.n += 1; return self.v < other.v
>>> def cost(data): Key.n = 0; sorted(map(Key, data)); return Key.n
>>> import random; random.seed(7)
>>> day = list(range(1000))
>>> cost(day), cost(day[::-1]), cost(random.sample(day, 1000))
~ (999, 999, 8647)
n: | t | | Sorted or exactly reversed: one pass is enough. Mixed: almost nine times as many comparisons
# Find runs | Python looks for stretches that are already in order. A falling stretch is simply turned round.
>>> cost(day[:500] + day[250:750])
~ 1527
l: two sorted logs, one after the other | b
a: rising, 500 long | t
b: rising, 500 long | t
n: | t | | Two finished runs only need to be merged. That's far cheaper than sorting 1,000 mixed values
# Short runs are extended | In mixed data, runs are often only 2 or 3 long. They're filled up to about 32 to 64 with binary insertion sort.
>>> def minrun(n):
...     rest = 0
...     while n >= 64: rest |= n & 1; n >>= 1
...     return n + rest
>>> [minrun(n) for n in (63, 64, 1000, 2112)]
~ [63, 32, 63, 33]
a: at least minrun long | v
b: at least minrun long | v
n: | v | | This is the rule up to 3.14: the number of runs should be a power of two, or just below. From 3.15, the length varies slightly from run to run
# In which order to merge? | Merging equally long runs is cheapest. For each boundary, a number is calculated, its <b>power</b>: the depth in the ideal tree.
>>> def power(start, n1, n2, n):
...     left, right, p = (2 * start + n1) / (2 * n), (2 * (start + n1) + n2) / (2 * n), 1
...     while int(left * 2 ** p) == int(right * 2 ** p): p += 1
...     return p
>>> power(0, 250, 250, 1000), power(250, 250, 250, 1000), power(500, 250, 250, 1000)
~ (2, 1, 2)
s: merge as long as the power below is larger | g
n: | g | | The middle boundary has power 1: it's merged last. This rule is called powersort and has been in CPython since 3.11
# Galloping | If one run wins 7 times in a row, Python stops comparing one by one. It jumps: 1, 3, 7, 15 … and then searches between.
>>> cost(list(range(500)) + list(range(10000, 10500))), cost(list(range(0, 1000, 2)) + list(range(1, 1000, 2)))
~ (999, 1999)
a: 0 … 499 | t
b: 10000 … 10499 | t
s: whole blocks are copied | g
n: | g | | The first list doesn't even need merging. The second alternates every time, the worst case for merging
# Stable | Equal values keep their order. So you can sort several times, the most important key last.
>>> orders = [("Rossi", 40), ("Meier", 90), ("Rossi", 90), ("Meier", 40)]
>>> sorted(sorted(orders), key=lambda o: o[1], reverse=True)
~ [('Meier', 90), ('Rossi', 90), ('Meier', 40), ('Rossi', 40)]
l: by name, then by amount | g
a: . | x
b: . | x
s: . | x
n: | g | | Guaranteed, not a coincidence. key= is called once per element, so an expensive key is no problem
`),anim("=Where small objects live: blocks, pools, arenas","pymalloc, CPython's own memory manager",`
box o 0,0.2,3.4 New object | | b
box k 4.2,0.2,3.4 Block | | x
box p 8.4,0.2,3.5 Pool | 16 KiB | v
box a 0,2,5.6 Arena | 1 MiB | t
box s 6.3,2,5.6 Operating system | | g
note n 0,3.7,11.9 A worker loads a large report, throws everything away, and still occupies 2 GB. Is that a leak? | | x
# Small objects everywhere | Almost everything in Python is small. Asking the operating system each time would be far too slow.
>>> import sys
>>> [sys.getsizeof(x) for x in (1, 3.5, "paid", (1, 2))]
~ [28, 24, 45, 64]
o: 24 to 64 bytes | b
n: | b | | Up to 512 bytes, pymalloc is responsible. Anything larger goes to the normal malloc
# Size classes | Sizes are rounded up to 16 bytes. So there are 32 classes, and an object only ever gets a block of its class.
>>> def size_class(n): return (n + 15) // 16 * 16 if n <= 512 else "malloc"
>>> [size_class(n) for n in (28, 45, 512, 513)]
~ [32, 48, 512, 'malloc']
>>> id(object()) % 16
~ 0
o>k 28 → 32 | t
k: 32 bytes | t
n: | t | | The address of every such object can be divided by 16
# The pool | 16 KiB with blocks of a single class. At the start are 48 bytes of administration, with a list of the free blocks.
>>> [(16 * 1024 - 48) // size for size in (32, 64, 512)]
~ [510, 255, 31]
k>p | v
p: 510 blocks of 32 bytes | v
n: | v | | Allocating means: take the first free block from the list. Releasing: put it back in front. Both are only a few instructions
# The arena | 64 pools together are 1 MiB. Only at this size does Python talk to the operating system.
>>> 1024 * 1024 // (16 * 1024)
~ 64
s>a 1 MiB at a time | t
n: | t | | Sizes for 64-bit systems since Python 3.10. In older versions it was 256 KiB and 4 KiB
# Why memory doesn't come back | An arena is only returned when <b>every</b> pool in it is empty. One surviving object holds the whole megabyte.
o: one entry in a cache | r
p: 509 free, 1 in use | r
a: can't go back | r
a/s | r
n: | r | | So: not a leak, but fragmentation. The free blocks are reused by the next report
# Look and act | The statistics show how full the arenas are.
>>> import tracemalloc
>>> tracemalloc.start(); rows = [str(i) * 5 for i in range(1000)]; tracemalloc.get_traced_memory()[0] > 50_000
~ True
$ python -c "import sys; sys._debugmallocstats()" 2>&1 | grep -E "arenas|bytes in"
s: a worker is replaced: everything free | g
a: . | x
n: | g | | For large jobs, use a process of its own, or let workers restart after a number of tasks. The free-threaded build uses a different manager, mimalloc
`),anim("=What happens in a function call: frames","The stack of the interpreter",`
box m 0,0.2,3.6 Frame: main | | b
box f 4.2,0.2,3.6 Frame: price | | x
box g 8.4,0.2,3.5 On the heap | | x
box l 0,2,5.6 Local variables | | x
box e 6.3,2,5.6 Evaluation stack | | x
note n 0,3.7,11.9 A service's memory grows with every error, although each request ends. The reason is in the frames | | x
# The code object knows the sizes | When compiling, Python already works out how much space a call needs.
>>> def price(net, rate):
...     total = net * rate
...     return total
>>> c = price.__code__
>>> c.co_varnames, c.co_nlocals, c.co_stacksize
~ (('net', 'rate', 'total'), 3, 2)
l: 3 places | t
e: 2 places | t
n: | t | | Local variables have numbers, not names. That's why they're faster than global ones, which are looked up in a dict
# The call | The new frame is placed directly behind the caller's one, in a block of memory per thread. Three parts: administration, locals, stack.
m>f | t
f: globals, code, instruction pointer … | t
l: net, rate, – | t
e: empty | t
n: | t | | No malloc, no C function call. Since 3.11, a Python call to a Python function has become much cheaper this way
# Calculate | The bytecode puts values on the evaluation stack, calculates there and stores the result.
>>> import dis
>>> [i.opname for i in dis.get_instructions(price) if "BINARY" in i.opname or "RETURN" in i.opname]
~ ['BINARY_OP', 'RETURN_VALUE']
e: net, rate → total | v
l: net, rate, total | v
n: | v | | When you see STORE_FAST or LOAD_FAST in dis: that's the move between the two boxes
# Generators are different | Their frame has to survive a yield. So it's inside the generator object itself.
>>> def rows():
...     for page in range(3): yield page * 100
>>> r = rows(); next(r), next(r), r.gi_frame.f_locals
~ (0, 100, {'page': 1})
f: . | x
g: generator with its own frame | g
l: page = 1 | g
e: paused | g
n: | g | | Coroutines work the same way. 10,000 waiting tasks are 10,000 small objects, not 10,000 threads
# An error keeps everything | A traceback needs the frames. Python copies them to the heap, with <b>all</b> local variables.
>>> def handle(payload): raise ValueError("bad field")
>>> try: handle("x" * 1_000_000)
... except ValueError as error: kept = error
>>> len(kept.__traceback__.tb_next.tb_frame.f_locals["payload"])
~ 1000000
g: exception → traceback → frame → payload | r
l: 1 MB per error | r
n: | r | | There's the leak from the beginning: a list of the last errors for the status page. Store text, not exceptions
# The limit | Deep recursion doesn't stop because of the memory for frames, but at a counter.
>>> import sys; sys.getrecursionlimit()
~ 1000
>>> kept = "".join(__import__("traceback").format_exception(kept)); len(kept) < 1000
~ True
g: only text | g
l: free | g
e: . | x
n: | g | | Raising the limit moves the problem. A loop with your own list as a stack has no such limit
`));
ask("adv","A worker frees 2 GB of small objects, but the process stays large. What is the most likely reason?",["The garbage collector is switched off","Single surviving objects keep whole 1 MiB arenas occupied","Python never returns memory","The GIL"],1,"An arena only goes back when all its pools are empty. The free space is reused, however.");
ask("data","You sort orders first by name, then by amount. How are orders with the same amount arranged?",["At random","By name","By memory address","By time of insertion, always"],1,"Sorting in Python is stable: equal elements keep the order they had before.");
terms("data",`Timsort / powersort: CPython's sorting method. Finds runs that are already in order, and merges them cleverly.
Stable sorting: Elements with an equal key keep their previous order.`);
terms("basics",`pymalloc: CPython's manager for objects up to 512 bytes, with blocks, pools (16 KiB) and arenas (1 MiB).
Frame: The working area of one function call: administration, local variables, evaluation stack.`);
