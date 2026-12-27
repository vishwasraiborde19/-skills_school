// Sources: Delta PROTOCOL.md, docs.delta.io concurrency control, Parquet nested encoding, Spark UnsafeRow.java, WholeStageCodegenExec, sql-performance-tuning, tuning
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("formats",anim("=Lists in columns: repetition and definition levels","How Parquet stores nested data",`
box a 0,0.2,2.8 Order 1 | ["A7", "B2"] | b
box b 3,0.2,2.8 Order 2 | [ ] | b
box c 6,0.2,2.8 Order 3 | null | b
box d 9,0.2,2.9 Order 4 | [null, "C9"] | b
box r 0,1.9,3.8 Repetition level | | x
box l 4.05,1.9,3.8 Definition level | | x
box v 8.1,1.9,3.8 Values | | x
note n 0,3.6,11.9 A column is a row of values. But how do you store lists of different lengths in it, without losing anything? | | x
# Only the values | If you simply write them one after another, nobody knows any more what belonged to which order.
v: A7, B2, C9 | t
n: | r | | And three things look the same: an empty list, no list, and a list with an empty entry
# Repetition level | 0: a new row begins. 1: one more entry in the same list.
r: 0 1 · 0 · 0 · 0 1 | v
n: | v | | As many levels as there are lists inside lists. Here there's one, so one bit is enough
# Definition level | How far down is something really there? 0: list missing. 1: list empty. 2: entry is null. 3: a value.
l: 3 3 · 1 · 0 · 2 3 | g
n: | g | | Only at level 3 is there a value in the third column. Nulls take up no space among the values
# Calculate it | One line per entry: repetition, definition, value.
>>> def shred(rows):
...     for items in rows:
...         if items is None: yield 0, 0, None
...         elif not items: yield 0, 1, None
...         else:
...             for i, x in enumerate(items): yield min(i, 1), 2 if x is None else 3, x
>>> orders = [["A7", "B2"], [], None, [None, "C9"]]
>>> for line in shred(orders): print(*line)
~ 0 3 A7
~ 1 3 B2
~ 0 1 None
~ 0 0 None
~ 0 2 None
~ 1 3 C9
n: | t | | From these three columns, a reader can rebuild every order exactly
# Why it's nearly free | The levels repeat a lot, so they're stored as run lengths and with few bits.
>>> max_definition, max_repetition = 3, 1
>>> max_definition.bit_length(), max_repetition.bit_length()
~ (2, 1)
r: 1 bit, run lengths | t
l: 2 bits, run lengths | t
n: | t | | A column without null and without lists needs no levels at all. So declare columns as required where you can
`),anim("=The Delta log, commit by commit","_delta_log: JSON actions, checkpoints, optimistic commits",`
box l 0,0.2,3.4 …0041.json | add, remove | v
box m 0,1.5,3.4 …0042.json | | x
box k 0,2.8,3.4 …0040.checkpoint | Parquet, whole state | g
box a 4.6,0.2,3 Job A | read version 41 | b
box b 4.6,2.8,3 Job B | read version 41 | b
box f 8.8,1.5,3.1 Data files | Parquet | t
note n 0,4.3,11.9 A folder full of Parquet files isn't a table. It becomes one through a second folder, _delta_log | | x
# One commit, one file | The name is the version, filled up with zeros to 20 digits. Its content: which files are added, which are removed.
>>> f"{41:020d}.json"
~ '00000000000000000041.json'
l>f | v
l: add: part-7, remove: part-3 | t
n: | t | | remove doesn't delete anything. The file stays until VACUUM, so older versions can still be read
# How a table is read | Newest checkpoint, plus all JSON files after it. The result is a list of valid files.
k>a | g
l>a | v
a: 1,204 files are valid | t
n: | g | | By default there's a checkpoint every 10 commits. _last_checkpoint says where it is, so nobody has to list the folder
# Skip files | With each add there are statistics: number of rows, smallest and largest value per column.
f: 1,204 files, 9 to read | t
n: | t | | It's the same idea as in the Parquet footer, but one level higher: the file isn't even opened
# Two jobs at the same time | Both write their data files first. That disturbs nobody, because nobody knows them yet.
a>f | b
b>f | b
f: + part-8, + part-9 | g
n: | b | | Reading, writing, checking, committing: optimistic, without a lock on the table
# Who gets 42? | Both want to create the same file name. The storage must make sure that only one succeeds.
a>m | t
b/m | r
m: version 42 by A | t
b: lost | r
n: | g | | On S3, this needs "write only if it doesn't exist", or a service that coordinates
# Check and repeat | B reads 42 and checks: does it touch the files that I've read? If not, B simply writes 43.
m>b | v
b: only appended: → 43 | t
n: | r | | If it does: ConcurrentAppendException or a relative. Two MERGEs on the same partition are the usual case. Put the partition in the condition
$ aws s3 ls s3://lake-prod/orders/_delta_log/ | tail -3
`));
low("spark",anim("=From SQL to one Java loop: Catalyst and Tungsten","Plans, UnsafeRow and whole-stage code generation",`
box s 0,0.2,2.6 SQL text | | b
box l 3.1,0.2,2.6 Logical plan | | x
box o 6.2,0.2,2.6 Optimised plan | | x
box p 9.3,0.2,2.6 Physical plan | | x
box g 6.2,1.9,5.7 Generated Java | | x
box r 0,1.9,5.7 One row in memory | | x
note n 0,3.6,11.9 SELECT name FROM orders WHERE total > 100. Spark doesn't interpret this line by line. It writes a program for it | | x
# Analyse | Names become columns with a type. The catalog knows the tables.
s>l | b
l: Project ← Filter ← Scan | t
n: | b | | "Column not found" comes from here, before a single file has been read
# Optimise | Rules change the tree until nothing changes any more: push filters down, drop columns, work out constants.
l>o | t
o: Scan with filter, 2 columns | t
n: | t | | The filter goes into the Parquet reader. That way, whole row groups aren't read at all
# Choose | For one logical join, there are several physical ones. The sizes from the statistics decide.
o>p | t
p: BroadcastHashJoin (< 10 MB) | t
n: | g | | With AQE, the choice is checked again after each shuffle, with the real sizes. Stages are merged to about 64 MB per partition
# A row without objects | UnsafeRow: first one bit per column for null, then 8 bytes per column, then the texts.
>>> from struct import pack
>>> name = b"Ana"
>>> nulls, id_, where, total = 0b100, 4711, (32 << 32) | len(name), 0
>>> row = pack("<QqqQ", nulls, id_, where, total) + name.ljust(8, bytes(1))
>>> len(row), row[32:35]
~ (40, b'Ana')
r: null bits, id 4711, offset 32 + length 3, – | v
n: | v | | 40 bytes, with "total" being null. As Java objects it would be several times that, and work for the garbage collector
# One function per stage | Instead of passing each row from operator to operator, Spark writes a single loop and compiles it.
p>g | t
g: while (rows) { if (total > 100) … } | t
n: | t | | In EXPLAIN, a star in front shows it: *(1) Filter. The number is the stage of the code generation
# Where it ends | A Python function, more than 100 columns, or a method that becomes too large.
g: broken by a Python UDF | r
r: pickled, sent, unpacked | r
n: | r | | Python UDFs run in another process. Built-in functions stay in the generated code, so rows never leave the JVM
$ spark-sql -e "EXPLAIN FORMATTED SELECT name FROM orders WHERE total > 100"
`));
ask("internals","Two jobs write to the same Delta table at the same time. Both only append rows. What happens?",["One fails for good","The second one notices the new version, finds no conflict and commits as the next version","The data gets mixed up","The table is locked"],1,"Delta works optimistically. Pure appends don't conflict, so the second one simply takes the next number.");
terms("plat",`Definition level: In Parquet: how far down a nested value really exists.
Repetition level: In Parquet: whether a value starts a new row or continues a list.
_delta_log: The folder with one JSON file per commit. It says which data files belong to the table.
UnsafeRow: Spark's compact row in plain memory instead of Java objects.
Catalyst: The part of Spark that turns SQL into an optimised plan.`);
