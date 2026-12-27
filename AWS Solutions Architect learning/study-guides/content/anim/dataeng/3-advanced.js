// ===== ADVANCED =====
into("sqldeep",
anim("Two people, one lamp","The lost update",`
box a 0,0.2,2.8 Ana's checkout | | b
box b 0,2.2,2.8 Ben's checkout | | v
disk s 5,1.2,3 Stock | 10 lamps | t
box r 9.6,1.2,2.2 Really sold | 0 | x
note n 0,3.7,11.8 Both buy one lamp, in the same second | | x
# Both read | Both see 10.
s>a 10 | b
&s>b 10 | v
A> CREATE TABLE stock (item text, n int); INSERT INTO stock VALUES ('lamp', 10);
~ CREATE TABLE
~ INSERT 0 1
A> SELECT n FROM stock;
~  n
~ ----
~  10
B> SELECT n FROM stock;
~  n
~ ----
~  10
# Both calculate in the program | 10 - 1 = 9. And both write 9.
a>s 9 | r
b>s 9 | r
s: 9 lamps | r
r: 2 | r
A> UPDATE stock SET n = 9;
~ UPDATE 1
B> UPDATE stock SET n = 9;
~ UPDATE 1
n: | r | | Two sold, but only one deducted. No error anywhere. That's a lost update
# Let the database calculate | "One less than now", whatever now is.
s: 8 lamps | t
a>s n - 1 | t
b>s n - 1 | t
A> UPDATE stock SET n = 10;
~ UPDATE 1
A> UPDATE stock SET n = n - 1 WHERE n > 0;
~ UPDATE 1
B> UPDATE stock SET n = n - 1 WHERE n > 0;
~ UPDATE 1
A> SELECT n FROM stock;
~  n
~ ---
~  8
n: | t | | The best solution, if it fits into one statement. WHERE n > 0 stops it going below zero
# Or: reserve it while reading | FOR UPDATE. Whoever comes second has to wait.
s: Ana's holding it | g
a>s | g
b/s
A> BEGIN; SELECT n FROM stock WHERE item = 'lamp' FOR UPDATE;
~ BEGIN
~  n
~ ---
~  8
B> SELECT n FROM stock WHERE item = 'lamp' FOR UPDATE;
~ (waits)
A> UPDATE stock SET n = 7; COMMIT;
~ UPDATE 1
~ COMMIT
B> -- goes on as soon as Ana has finished
~  n
~ ---
~  7
n: | g | | Ben sees 7, not the old 8. Keep it short: while Ana's holding it, everyone else is waiting
`),
anim("A photo or a live picture?","Isolation levels",`
box a 0,0.2,3 Ana: monthly report | | b
box b 0,2.2,3 Ben: new order | | v
disk d 5,1.2,2.8 Orders | 65 in total | t
box r 9.4,1.2,2.4 Ana sees | | x
note n 0,3.7,11.8 Ana's report asks twice. In between, Ben enters something | | x
# Read committed: a live picture | The default in PostgreSQL. Each question sees the newest state.
a>d 1st question | b
d>r | b
r: 65 | b
A> CREATE TABLE o (id int, amount int); INSERT INTO o VALUES (1,40), (2,25);
~ CREATE TABLE
~ INSERT 0 2
A> BEGIN; SELECT sum(amount) FROM o;
~ BEGIN
~  sum
~ -----
~   65
# Ben comes in between | Ana's second question gives a different answer.
b>d 100 | v
d: 165 in total | v
d>r | r
r: 65, then 165 | r
B> INSERT INTO o VALUES (3,100);
~ INSERT 0 1
A> SELECT sum(amount) FROM o; COMMIT;
~  sum
~ -----
~  165
~ COMMIT
n: | r | | In the same report, page 1 and page 2 don't agree
# Repeatable read: a photo | At the first question, a photo is taken. It counts until the end.
r: 165, then 165 | t
d: 265 in total | v
A> BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT sum(amount) FROM o;
~ BEGIN
~  sum
~ -----
~  165
B> INSERT INTO o VALUES (4,100);
~ INSERT 0 1
A> SELECT sum(amount) FROM o; COMMIT;
~  sum
~ -----
~  165
~ COMMIT
n: | t | | Right for reports and exports. Nobody has to wait for it
# And if you want to change something in the photo? | Ben has changed the same row meanwhile. Then you get an error.
r: try again! | g
A> BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT amount FROM o WHERE id = 1;
~ BEGIN
~  amount
~ --------
~      40
B> UPDATE o SET amount = 41 WHERE id = 1;
~ UPDATE 1
A> UPDATE o SET amount = amount + 5 WHERE id = 1;
~ ERROR:  could not serialize access due to concurrent update
A> ROLLBACK;
~ ROLLBACK
n: | g | | That's not a fault, but a request: start the whole transaction again. Your program has to be able to do that
`),
anim("After you. No, after you","Deadlock",`
box a 0,0.2,2.8 Ana | | b
box b 0,2.2,2.8 Ben | | v
box x 6,0.2,3 Account 1 | 100 | x
box y 6,2.2,3 Account 2 | 100 | x
note n 0,3.7,11.8 Ana transfers from 1 to 2. Ben, at the same moment, from 2 to 1 | | x
# Each has one | Ana's holding account 1, Ben account 2.
a>x | b
&b>y | v
x: held by Ana | b
y: held by Ben | v
A> CREATE TABLE acc (id int PRIMARY KEY, bal int); INSERT INTO acc VALUES (1,100), (2,100);
~ CREATE TABLE
~ INSERT 0 2
A> BEGIN; UPDATE acc SET bal = bal - 10 WHERE id = 1;
~ BEGIN
~ UPDATE 1
B> BEGIN; UPDATE acc SET bal = bal - 20 WHERE id = 2;
~ BEGIN
~ UPDATE 1
# Each wants the other one | Ana waits for Ben, and Ben for Ana.
a/y
b/x
A> UPDATE acc SET bal = bal + 10 WHERE id = 2;
~ (waits)
n: | r | | Without help, both would stand there for ever
# The database notices | After one second, it looks for circles, and throws one of them out.
a: thrown out | r
b>x | t
x: held by Ben | v
B> UPDATE acc SET bal = bal + 20 WHERE id = 1;
~ UPDATE 1
A> -- the answer after one second
~ ERROR:  deadlock detected
~ DETAIL:  Process … waits for ShareLock on transaction …; blocked by process ….
~ Process … waits for ShareLock on transaction …; blocked by process ….
~ HINT:  See server log for query details.
~ CONTEXT:  while updating tuple (0,2) in relation "acc"
n: | g | | Ana's whole transaction is undone. She has to start again
# How to avoid it | Everyone takes the accounts in the same order: the smaller number first.
a: 1, then 2 | t
b: 1, then 2 | t
x: 1st | t
y: 2nd | t
A> ROLLBACK;
~ ROLLBACK
B> COMMIT;
~ COMMIT
B> SELECT * FROM acc ORDER BY id;
~  id | bal
~ ----+-----
~   1 | 120
~   2 |  80
n: | t | | Then one waits for the other for a moment, but never in a circle. The same goes for batch jobs: sort before you write
`),
anim("The table that never shrinks","Dead rows and VACUUM",`
box q 0,1.2,2.6 UPDATE | | b
box a 4.2,0.2,3.6 Page 1 | 10 live rows | t
box? b 4.2,2.2,3.6 Page 2 | 10 live rows | t
box s 9.4,1.2,2.4 Size | 1 × | t
note n 0,3.7,11.8 PostgreSQL never overwrites a row. It writes a new one next to it | | x
# A new version | The old row stays, because somebody might still be reading it.
q>a | b
a: 1 dead, 10 live | g
sql> CREATE TABLE t AS SELECT g AS id, 0 AS n FROM generate_series(1, 100000) g;
~ SELECT 100000
sql> ALTER TABLE t SET (autovacuum_enabled = false);
~ ALTER TABLE
sql> SELECT ctid, n FROM t WHERE id = 1;
~  ctid  | n
~ -------+---
~  (0,1) | 0
sql> UPDATE t SET n = 1 WHERE id = 1; SELECT ctid, n FROM t WHERE id = 1;
~ UPDATE 1
~   ctid   | n
~ ---------+---
~  (447,1) | 1
n: | b | | ctid = page and place. Row 1 has moved, although only one number was changed
# Change everything | 100,000 new rows, 100,000 dead ones.
+b
q>b | r
a: all dead | r
s: 2 × | r
sql> SELECT pg_size_pretty(pg_relation_size('t')) AS before;
~  before
~ ---------
~  3584 kB
sql> UPDATE t SET n = n + 1; SELECT pg_size_pretty(pg_relation_size('t')) AS after;
~ UPDATE 100000
~   after
~ ---------
~  7120 kB
n: | r | | Each full scan now reads twice as much, for the same result
# VACUUM makes room | The dead rows are released. But the file stays the same size.
a: free | b
sql> VACUUM t; SELECT pg_size_pretty(pg_relation_size('t')) AS after_vacuum;
~ VACUUM
~  after_vacuum
~ --------------
~  7120 kB
n: | g | | Like emptying the bookshelf: there's room again, but the shelf is as wide as before
# The room is used again | The next update no longer makes the table bigger.
q>a | t
a: 10 live rows | t
b: free | b
sql> UPDATE t SET n = n + 1; SELECT pg_size_pretty(pg_relation_size('t')) AS after_next_update;
~ UPDATE 100000
~  after_next_update
~ -------------------
~  7120 kB
n: | t | | Autovacuum normally does that by itself. It only gets stuck if a transaction stays open for hours
# So for large jobs | Not "UPDATE 200 million rows", but build a new table and swap the names. Or in small portions.
s: stays 2 × | t
n: | t | | In a warehouse it's similar: an UPDATE writes whole new files
`));

into("formats",
anim("The last page first","How a Parquet file is read",`
box q 0,1.4,2.8 price > 90? | | b
box a 4.6,0,4 Block 1 | price 5 to 40 | x
box b 4.6,1,4 Block 2 | price 30 to 95 | x
box c 4.6,2,4 Block 3 | price 10 to 60 | x
box f 4.6,3,4 Footer | | g
box r 9.8,1.4,2 Read | | x
note n 0,4.4,11.8 A file of 384 MB in cloud storage. Three blocks (row groups), and at the very end a table of contents | | x
# First, the end | The last 8 bytes say how long the footer is. Then the footer is fetched.
q>f | g
f: where, how much, min, max | g
r: 40 KB | t
n: | g | | So reading a Parquet file begins at the back
# Which block can it be? | Compare min and max with the question. No data needed.
a: at most 40: no | x
c: at most 60: no | x
b: up to 95: maybe | t
n: | t | | "Maybe" is enough. Whoever says "no" is never opened
# In it, only one column | From block 2, the price column. Not the other 30.
q>b | t
r: 4 MB of 384 | t
n: | t | | That's called predicate pushdown and column pruning. Together, they make up most of the speed
# If nothing is sorted | Then each block goes from 1 to 99. Everything is a "maybe".
a: 1 to 99 | r
b: 1 to 99 | r
c: 2 to 98 | r
r: 12 MB | r
n: | r | | Same data, same file size, only written in another order
# See for yourself | 100 blocks of 1,000 numbers. How many have to be opened to find 777?
>>> import random
>>> random.seed(3); ids = [random.randrange(100000) for _ in range(100000)]
>>> blocks = lambda v: sum(min(v[i:i+1000]) <= 777 <= max(v[i:i+1000]) for i in range(0, len(v), 1000))
>>> blocks(ids), blocks(sorted(ids))
~ (100, 1)
n: | t | | Sort before writing. It costs once, and saves with each question
`),
anim("Rome, Rome, Rome, Oslo","Dictionary and run lengths",`
box a 0,1.2,4 Rome Rome Rome Rome Oslo … | 36 bytes | r
box d 5.6,0.2,2.8 Dictionary | | x
box r 5.6,2.2,2.8 Runs | | x
box z 9.6,1.2,2.2 Size | 36 | r
note n 0,3.7,11.8 A column with only a few different values. How can it become tiny? | | x
# A dictionary | Each word is written once and gets a number.
a>d | b
d: 0 = Oslo, 1 = Rome | b
>>> from itertools import groupby
>>> city = ["Rome"] * 4 + ["Oslo"] * 3 + ["Rome"] * 2
>>> d = sorted(set(city)); d, [d.index(c) for c in city]
~ (['Oslo', 'Rome'], [1, 1, 1, 1, 0, 0, 0, 1, 1])
z: 9 numbers | g
# Count the repeats | Instead of 1, 1, 1, 1: "four times 1".
a>r | t
r: 4×1, 3×0, 2×1 | t
>>> [(d.index(k), len(list(g))) for k, g in groupby(city)]
~ [(1, 4), (0, 3), (1, 2)]
z: 3 pairs | t
n: | t | | Run-length encoding. With a million times "Rome" in a row, it's still only one pair
# Sorting helps here, too | All Romes together: only two pairs are left.
n: | t | | So choose a column with few values as the first one to sort by
r: 3×0, 6×1 | t
z: 2 pairs | t
>>> [(d.index(k), len(list(g))) for k, g in groupby(sorted(city))]
~ [(0, 3), (1, 6)]
# When it doesn't help | Each value is different: customer numbers, random IDs.
d: as long as the data | r
r: only runs of 1 | r
z: no gain | r
n: | r | | Parquet notices when the dictionary gets too large, and goes back to writing plainly. And random IDs as text are the most expensive column of all
# On top of that | Now an ordinary compression such as Snappy or zstd goes over it.
z: smaller again | t
n: | t | | First encode, then compress. In that order
`),
anim("Two write at the same time","How Iceberg commits",`
box a 0,0.2,2.8 Job A | | b
box b 0,2.2,2.8 Job B | | v
box c 5,1.2,2.8 Catalog | points to v7 | t
box v 9.4,0.2,2.4 v7 | | t
box? w 9.4,1.2,2.4 v8 (from A) | | b
box? x 9.4,2.2,2.4 v9 (from B) | | v
note n 0,3.7,11.8 There's no server that manages the table. Only files, and one pointer | | x
# Both begin at v7 | Each writes its new data files. Nobody can see them yet.
c>a v7 | b
&c>b v7 | v
a: writes files | b
b: writes files | v
n: | b | | Writing takes minutes, but gets in nobody's way
# A is finished first | "If the pointer is still at v7, set it to v8."
+w
a>c v7 to v8? | t
c: points to v8 | t
a: done | t
n: | t | | One single step, all or nothing (compare and swap)
# B tries it | But the pointer's no longer at v7. Refused.
b>c v7 to v9? | r
c/b
b: refused | r
n: | r | | Without this check, A's data would now simply be gone
# B looks again | Has A changed the same things? No, only added. So B puts its files on top of v8.
+x
c>b v8 | t
b>c v8 to v9? | t
c: points to v9 | t
b: done, without writing again | t
n: | t | | Optimistic: assume it goes well, and check at the end
# If both change the same files | Then B has to start the calculation again.
b: start again | g
n: | g | | So don't let the compaction and the big MERGE run at the same time on the same days
`),
anim("Delete one row","Copy on write or merge on read",`
box q 0,1.2,2.8 Delete Ben | | b
box a 4.6,0.2,3.4 File, 512 MB | 5 million rows | t
box? b 4.6,2.2,3.4 New file, 512 MB | 4,999,999 rows | t
box? d 4.6,2.2,3.4 Small list | "row 81,204 is gone" | g
box r 9.4,1.2,2.4 Reading | fast | t
note n 0,3.7,11.8 Files in cloud storage can't be changed. Only written anew | | x
# Copy on write | Read everything, leave out Ben, write everything anew.
+b
q>a | b
a>b | r
a: old | x
n: | r | | 512 MB for one row. But readers then have it easy
# Merge on read | Leave the file alone, and write down who's missing.
-b
+d
a: 5 million rows | t
q>d | t
r: has to look at the list | g
n: | t | | Written in a moment. In Iceberg from format version 3: a deletion vector, a bitmap for each file
# After a thousand deletions | Every reader puts file and lists together. Again and again.
d: very long lists | r
r: slow | r
n: | r | | The work has only been put off
# Tidy up | A nightly job writes the file anew once, for all deletions together.
-d
+b
a>b | t
a: old | x
b: clean | t
r: fast | t
n: | t | | So: rare large changes: copy on write. Many small ones (CDC!): merge on read plus tidying up
`));

mod("formats","pipe",{id:"stream",title:"Stream processing: calculating while it flows",short:"Streaming in depth",blurb:"Event time and arrival time, windows, watermarks, memory (state), and what exactly once really means.",
lede:"With batch, the day is over when you calculate. With streaming, <b>it's never over</b>: something can always still arrive. When may you say \"the hour from 2 to 3 is finished\"? Everything that's difficult about streaming comes from this one question.",
tags:["event time","watermark","window","state","checkpoint","exactly once","Flink","Kafka"],
analogy:{icon:"✉️",t:"Counting postcards",p:"You count holiday postcards by the date <b>written on them</b> (event time), not by the day they arrive. When do you close July? If you close on 31 July, a third are missing. If you wait for ever, you never have a number. So you agree: \"on 10 August, I close July\". That's your <b>watermark</b>. Whatever comes after that is <b>late</b>."},
remember:["Always calculate by the time it happened, not the time it arrived.","The watermark is a compromise: wait longer = more complete, but later.","Exactly once applies to the result, not to the sending. The target has to play along."],
traps:["A window with now(). When the stream is replayed, everything lands in the wrong hour.","State without an expiry date. It grows until the job dies."],
qc:[{q:"A phone was offline and sends clicks from 2:55 at 3:20. By what do you sort them into hours?",o:["By 3:20","By 2:55, the event time","By the server's time","Not at all"],a:1,e:"Otherwise there'd be a peak at 3:20 that never existed."},{q:"The watermark stands at 3:00. What does that mean?",o:["It's 3 o'clock","The system assumes that nothing from before 3:00 will come any more","3 events have arrived","The job stops"],a:1,e:"So windows up to 3:00 can be closed."}]},`
Event time: When it really happened.
Processing time: When it arrives at your job.
Watermark: "I assume nothing older than this will come any more."
Tumbling window: Fixed pieces without overlap: every 5 minutes.
Sliding window: The last 10 minutes, every 5 minutes anew.
Session window: Ends when nothing has come for a while.
State: What the job has to remember, such as totals so far.
Checkpoint: A photo of the state and the position in the stream.
Late event: Comes after its window has been closed.`,
{h:"Watch it happen"},
anim("The clicks from the tunnel","Event time and processing time",`
box p 0,1.2,2.8 Phone in the train | | b
box s 4.8,1.2,2.8 Stream | | t
box a 9.2,0.2,2.6 2 to 3 o'clock | 0 | x
box b 9.2,2.2,2.6 3 to 4 o'clock | 0 | x
note n 0,3.7,11.8 2:55. The train goes into a tunnel. The user goes on clicking | | x
# No network | Three clicks between 2:55 and 2:58. They wait on the phone.
p: 3 clicks, waiting | g
p/s
# 3:20: out of the tunnel | All three arrive at once.
p>s*3 | b
s: 3:20: 3 clicks | g
# By arrival | They count for the hour from 3 to 4. That's wrong.
s>b | r
b: 3 | r
n: | r | | And if you replay the whole day tomorrow, all the clicks land in tomorrow
# By the time inside | Each click carries its own time: 2:55.
b: 0 | x
s>a | t
a: 3 | t
n: | t | | Event time. The same result, no matter when and how often you calculate it
# And if the phone's clock is wrong? | A click from the year 2037 turns up.
p: clock is wrong | r
s: more than 5 min in the future? Aside | g
n: | g | | One such event could close all windows at once. So check for it at the entrance
`),
anim("Cut into pieces","Three kinds of windows",`
zone w 0,0.1,3.7,1.6 0 to 5 | | t
zone x 3.9,0.1,3.7,1.6 5 to 10 | | t
zone y 7.8,0.1,3.7,1.6 10 to 15 | | t
box a 0.1,0.7,1.6 min 1 | | b
box b 1.9,0.7,1.6 min 4 | | b
box c 4.3,0.7,1.6 min 6 | | b
box d 9.6,0.7,1.6 min 13 | | b
note n 0,3.4,11.8 Clicks at minute 1, 4, 6 and 13. "How many per window?" | | x
# Tumbling | Every 5 minutes: 0 to 5, 5 to 10, 10 to 15. Each click belongs to exactly one.
!a b
>>> [(t, t // 5 * 5) for t in [1, 4, 6, 13]]
~ [(1, 0), (4, 0), (6, 5), (13, 10)]
n: | t | | For "sales per hour". One division is enough
# Sliding | The last 10 minutes, every 5 minutes. Each click belongs to several.
-w x y
c: in 0-10 and 5-15 | b
>>> [s for s in range(-5, 20, 5) if s <= 6 < s + 10]
~ [0, 5]
n: | b | | For "more than 5 failed logins in 10 minutes". Costs more, because each click is counted twice here
# Session | As long as something comes. A break of more than 5 minutes: a new one.
a: visit 1 | t
b: visit 1 | t
c: visit 1 | t
d: visit 2 | v
>>> from itertools import accumulate
>>> times = [1, 4, 6, 13]; new = [0] + [int(b - a > 5) for a, b in zip(times, times[1:])]
>>> list(accumulate(new))
~ [0, 0, 0, 1]
n: | v | | 1, 4 and 6 are one visit, 13 is a new one. No clock decides, but the user
# Watch out in SQL | Two edges: does 5 belong to the first or the second window?
n: | g | | From inclusive, to exclusive. Everywhere the same, then nothing is counted twice
`),
anim("When may I close?","The watermark",`
box e 0,0.4,2.6 Newest event | | b
box w 4.4,0.4,3 Watermark | newest - 3 min | v
box a 9,0,2.8 Window 0 to 10 | | t
box b 9,1.2,2.8 Window 10 to 20 | | t
box l 4.4,2,3 Late ones | | x
note n 0,3.5,11.8 Windows of 10 minutes. We assume: nobody comes more than 3 minutes late | | x
# It fills up | Minutes 1, 3 and 2 arrive. The order isn't important.
e: 3 | b
w: 0 | v
e>a | b
a: 3 events | t
# 11 arrives | A new window opens. But the first one stays open: the watermark is only at 8.
e: 11 | b
e>w | v
w: 8 | v
b: 1 event | t
a: 3, still open | g
n: | g | | And rightly so: next, minute 9 arrives, and still gets in
# 14 arrives | The watermark is at 11. Now the first window is closed, and the result is sent out.
e: 14 | b
e>w | v
w: 11 | v
w>a close | v
a: 4, closed | t
b: 2 events | t
n: | t | | The watermark makes the clock of the job. It runs with the events, not with the wall clock
# 8 arrives | Too late. The window has been closed.
e: 8 | r
e>l | r
l: 8 | r
>>> top = 0; sums = {}; late = []
>>> for t in [1, 3, 2, 11, 9, 14, 8, 26]:
...     w = t // 10 * 10
...     if w + 10 <= top - 3: late.append(t)
...     else: sums[w] = sums.get(w, 0) + 1
...     top = max(top, t)
>>> sums, late
~ ({0: 4, 10: 2, 20: 1}, [8])
n: | r | | Never throw it away quietly. Write it aside and count it
# What to do with them? | Send a correction, or let the nightly batch job put it right.
l: count, correct | t
n: | t | | Measure how late they really are: "99.5% within 40 seconds". Then choose the waiting time, instead of guessing
# If nothing comes at all | One of 12 partitions is silent. Then the watermark stands still, and with it everything.
w: stuck | r
n: | g | | The most frequent question about Flink: "Why does no result come out?" Set a time after which silent partitions are ignored (idleness)
`),
anim("The job that never forgets","State and checkpoints",`
box s 0,1.2,2.6 Stream | position 500 | b
box j 4.4,1.2,3 Job | Ana 3, Ben 1 | v
disk c 4.4,2.9,3 Photo | | x
box r 9.4,1.2,2.4 Totals | | t
note n 0,4.4,11.8 The job counts purchases per customer. The totals are in its memory | | x
# It remembers | For each customer, one number. That's the state.
s>j | b
j: Ana 4, Ben 1 | v
j>r | t
r: Ana 4 | t
# A photo every minute | State AND position in the stream. Both together.
j>c | t
c: Ana 4, Ben 1, position 501 | t
n: | t | | In Flink, it's called a checkpoint. It goes to S3 or another safe place, and the job carries on
# The machine dies | Two more purchases have been counted since the photo.
j: gone | r
s: position 503 | b
n: | r | | The memory's gone. The photo isn't
# Back to the photo | A new machine loads the totals, and winds the stream back to 501.
c>j | t
j: Ana 4, Ben 1 | t
s: from 501 again | g
s>j*2 | b
n: | t | | Neither counted twice nor forgotten, because total and position come from the same moment
# It grows and grows | 40 million customers. Most of them never come back.
j: 200 GB | r
n: | r | | Every state needs an expiry date: "forget whoever hasn't bought anything for 30 days" (TTL)
# New version of the job | Before switching: take a photo, start the new one with it.
c: savepoint | v
n: | v | | It only fits if the steps have fixed names (uid). Give them from day one
`),
anim("Exactly once?","From end to end",`
box k 0,1.2,2.4 Kafka | | b
box j 3.8,1.2,2.4 Job | | v
box d 8,1.2,2.8 Database | 0 rows | t
note n 0,2.9,11.8 The job writes the result, and then says "done up to here" | | x
# The gap | Written, but before "done", it dies.
k>j order 7 | b
j>d order 7 | t
d: order 7 | t
j: dead | r
j/k
n: | r | | Nobody knows whether 7 has been written or not
# Once more | After the restart, 7 comes again.
j: back again | v
k>j order 7 | b
j>d order 7 | r
d: order 7, order 7 | r
n: | r | | That's "at least once". The normal case, and all right if the next step can deal with it
# Way 1: the target knows the key | Already there? Then nothing changes.
j>d 7, again | t
d: order 7 | t
sql> CREATE TABLE orders (id int PRIMARY KEY, amount int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES (7, 40) ON CONFLICT (id) DO NOTHING;
~ INSERT 0 1
sql> INSERT INTO orders VALUES (7, 40) ON CONFLICT (id) DO NOTHING;
~ INSERT 0 0
n: | t | | The simplest and best way: idempotent writing
# Way 2: the position goes in, too | Result and position in ONE transaction of the target.
j>d 7 + position 501 | t
d: order 7, position 501 | t
sql> CREATE TABLE pos (part int PRIMARY KEY, next int); INSERT INTO pos VALUES (0, 500);
~ CREATE TABLE
~ INSERT 0 1
sql> BEGIN; INSERT INTO orders VALUES (8, 25); UPDATE pos SET next = 501 WHERE part = 0; COMMIT;
~ BEGIN
~ INSERT 0 1
~ UPDATE 1
~ COMMIT
n: | t | | After a restart, the job asks the target: how far was I?
# Way 3: only within Kafka | Kafka can write results and position in one transaction. But only to Kafka.
n: | g | | As soon as an email or somebody else's API is at the end, you're back to way 1: a key they check
`),
table(["","Kafka Streams","Flink","Spark Structured Streaming"],["What it is","a library in your Java program","a cluster of its own, or managed","part of Spark"],["Rhythm","event by event","event by event","small batches (default)"],["Usual delay","milliseconds","milliseconds","from about 100 ms to seconds"],["Languages","Java, Scala","SQL, Java, Python","SQL, Python, Scala"],["Fits","Kafka in, Kafka out, small team","large state, complicated time logic","you already have Spark"]),
code("Sales per 5 minutes in Flink SQL","sql",`CREATE TABLE orders (
  order_id   BIGINT,
  country    STRING,
  amount     DECIMAL(10,2),
  ordered_at TIMESTAMP_LTZ(3),
  WATERMARK FOR ordered_at AS ordered_at - INTERVAL '30' SECOND    -- wait 30 seconds for latecomers
) WITH ('connector'='kafka', 'topic'='orders', 'properties.bootstrap.servers'='broker:9092',
        'format'='json', 'scan.startup.mode'='earliest-offset');

SELECT window_start, country, SUM(amount) AS revenue
FROM TABLE(TUMBLE(TABLE orders, DESCRIPTOR(ordered_at), INTERVAL '5' MINUTES))
GROUP BY window_start, window_end, country;`,"The WATERMARK line is the most important one. Without it, the time in the data isn't a clock for Flink."),
cards(["Before you stream","teal","Who does what differently because of it?","Is every 5 minutes enough? Then a small batch","Who gets up at night?"],["Always measure","gold","Lag: how many events behind?","Distance between watermark and now","Size of the state and duration of the checkpoint","Number of late events"],["Two streams together","blue","Order + payment: how long do you wait for the partner? Needs a limit","Stream + table: which version of the price? The one at the time of the order (temporal join)"])
);
ask("pipe","A streaming job has been running for a month and gets slower and slower. Its memory is growing. What's probably missing?",["More partitions","An expiry time (TTL) for the state","A larger watermark","An index"],1,"State without an expiry date remembers everyone for ever.");
ask("pipe","A Flink window never sends a result, although events are arriving. What do you check first?",["The disk","Whether one partition is silent and is holding up the watermark","The colour of the dashboard","The number of tables"],1,"The watermark is the smallest one of all partitions.");

mod("stream","plat",{id:"spark",title:"Spark: one big job on many machines",short:"Spark in depth",blurb:"Lazy plans, partitions, the shuffle, skew, broadcast joins and memory: why a job takes 4 hours, and how it becomes 10 minutes.",
lede:"Spark looks like ordinary Python or SQL. But behind it, 50 machines are working. As long as each one can work <b>on its own</b>, it's wonderfully fast. As soon as they have to <b>exchange</b> data, it gets expensive. Whoever sees this exchange in their mind can tune Spark.",
tags:["driver","executor","partition","shuffle","skew","broadcast","AQE","spill"],
analogy:{icon:"🗳️",t:"Counting votes",p:"A thousand polling stations count <b>on their own</b>: quick. Then all the piles \"party A\" have to go to one table, all \"party B\" to another one: that's the <b>shuffle</b>, and the streets are full. If one party has 90% of the votes, one table sits there until midnight, and all the others are drinking coffee: that's <b>skew</b>."},
remember:["The shuffle is the expensive part. First ask how to avoid or shrink it.","One task takes 100 times as long as the others? Skew.","Join a small table with a large one: send the small one to everyone (broadcast)."],
traps:["collect() on a large table. Everything comes into the driver's memory.","Python functions row by row (UDF) where a built-in one would do."],
qc:[{q:"199 of 200 tasks are finished after 1 minute, the last one is still running after 40. What is it?",o:["Too few machines","Skew: one partition has far more data","A network fault","Lazy evaluation"],a:1,e:"More machines don't help here, because one task runs on one core only."},{q:"What does df.filter(...).select(...) do on its own?",o:["It reads the data","Nothing yet, it only extends the plan","It writes a file","It starts a shuffle"],a:1,e:"Only an action such as write, count or show starts the work."}]},`
Driver: The program that makes the plan and hands out the work.
Executor: A process on a machine that does the work.
Partition: A piece of the data. One task handles one partition.
Transformation: Extends the plan: filter, select, join.
Action: Starts the work: write, count, show.
Shuffle: Rows are sent across the network so that the same keys come together.
Stage: Everything that's possible without a shuffle.
Skew: One key has far more rows than the others.
Broadcast join: The small table is copied to every machine.
Spill: Memory full, so it's put on disk.
AQE: Adaptive query execution. Spark changes the plan while running.`,
{h:"Watch it happen"},
anim("Nothing happens, and then everything","Lazy plans",`
box u 0,1.2,2.6 Your code | | b
box d 3.8,1.2,2.6 Driver | | x
box a 8.4,0,3.2 Executor 1 | | x
box b 8.4,1.1,3.2 Executor 2 | | x
box c 8.4,2.2,3.2 Executor 3 | | x
note n 0,3.7,11.8 Read 1 TB, filter, choose two columns, write | | x
# Four lines, 0 seconds | Spark only notes down what you want.
u>d read, filter, select | b
d: plan: 3 steps | g
$ df = spark.read.parquet("s3://lake/orders").filter("day = '2026-12-20'").select("country", "amount")
n: | g | | That confuses everyone at the beginning: a mistake in line 2 only shows up in line 9
# Now an action | write, count, show, collect.
u>d write | t
d: improves the plan | t
n: | t | | It moves the filter right to the front, and reads only the columns that are needed. You can see it with df.explain()
# Hand out the work | One task for each piece of about 128 MB.
d>a | t
&d>b | t
&d>c | t
a: tasks 1, 4, 7 … | t
b: tasks 2, 5, 8 … | t
c: tasks 3, 6, 9 … | t
n: | t | | One core does one task at a time. 3 machines × 4 cores = 12 at once
# The trap: collect() | "Give me everything." To the driver.
a>d | r
&b>d | r
&c>d | r
d: out of memory | r
n: | r | | Look at 20 rows with show(), and write large results directly to storage
# The second trap | The same table is used three times? Then it's calculated three times.
d: 3 × the same work | g
$ df.cache()      # or write it as a table in between
n: | g | | cache() only makes sense if something is really used more than once
`),
anim("Everyone to everyone","The shuffle",`
box a 0,0,3 Machine 1 | A B A | b
box b 0,1.2,3 Machine 2 | B A C | b
box c 0,2.4,3 Machine 3 | C B A | b
box x 8.4,0,3 All A | | x
box y 8.4,1.2,3 All B | | x
box z 8.4,2.4,3 All C | | x
note n 0,3.9,11.8 Sales per country. Every machine has a bit of every country | | x
# Without an exchange | Filter, calculate, choose columns: each one on its own.
!a b c
n: | t | | It's called narrow. That goes on at full speed, and in one go
# groupBy needs an exchange | All A must be on one machine.
a>x | r
&a>y | r
&b>x | r
&b>y | r
&b>z | r
&c>x | r
&c>y | r
&c>z | r
n: | r | | Written to disk, sent through the network, read again. The expensive part of nearly every job
# First add up at home | Each machine adds up its A's before sending. One number instead of a million rows.
a: A 2, B 1 | t
b: A 1, B 1, C 1 | t
c: A 1, B 1, C 1 | t
a>x 2 | t
b>x 1 | t
c>x 1 | t
x: 4 | t
y: 3 | t
z: 2 | t
n: | t | | Spark does that by itself with sum, count, max. Not with collect_list, or with an exact count(DISTINCT) in every case
# How many pieces afterwards? | By default 200. With 2 GB, that's crumbs, with 2 TB, they're boulders.
x: 10 GB per task | r
$ spark.sql.shuffle.partitions   200 by default
n: | g | | Adaptive execution joins small ones together (target: 64 MB), but doesn't know how to make 200 into 5,000. Rule: 100 to 200 MB per piece
# Save on shuffles | Filter and choose columns before the join. And don't sort just because it's nice.
n: | t | | Look at "Exchange" in explain(): each one is a shuffle. Count them
`),
anim("199 are waiting for one","Skew",`
box a 0,0,3.6 Task 1 | 60 MB | t | 10
box b 0,1.1,3.6 Task 2 | 55 MB | t | 10
box c 0,2.2,3.6 Task 3: "unknown" | 90 GB | r | 100
box r 5.4,1.1,2.6 Job | 3 h 40 min | r
box w 9.2,1.1,2.6 Machines | | x
note n 0,3.7,11.8 Joining by customer number. For 40% of the rows, it's missing | | x
# All the same keys end up together | So all the unknown ones in one task.
c>r waiting | r
a: finished | t
b: finished | t
n: | r | | You pay for 50 machines, and one is working
# Buy more machines? | One task runs on one core. 100 machines don't help it.
n: | r | | Twice the price for two minutes
w: 100 instead of 50 | r
r: 3 h 38 min | r
# Look first | Which key is it? Mostly NULL, "unknown", 0 or a test customer.
c: customer_id is NULL | g
$ df.groupBy("customer_id").count().orderBy(desc("count")).show(5)
n: | g | | NULL never matches in a join anyway. So take these rows out beforehand, and add them again at the end if need be
# If the key is real | A very large customer. Spread it out: add a number from 0 to 7 (salt).
c: big#0 … big#7 | t | 15
r: 14 min | t
w: 50 | t
>>> from collections import Counter; from zlib import crc32
>>> keys = ["big"] * 9000 + [f"c{i}" for i in range(1000)]
>>> part = lambda k: crc32(k.encode()) % 8
>>> max(Counter(map(part, keys)).values()), max(Counter(part(f"{k}#{i % 8}") for i, k in enumerate(keys)).values())
~ (9125, 1265)
n: | t | | The fullest of 8 pieces, before and after. The other table has to be there 8 times, once per number
# Does Spark do it itself? | With joins, often: pieces over 256 MB and over 5 times the middle one are split up.
c: split up by AQE | t
n: | t | | Not with a groupBy, though. There, adding up beforehand helps. So check in the Spark UI: max against median
`),
anim("Bring the small one along","Broadcast join",`
box k 0,1.2,2.4 Countries | 200 rows | v
box a 4.4,0,3.2 Orders, part 1 | 300 GB | b
box b 4.4,1.2,3.2 Orders, part 2 | 300 GB | b
box c 4.4,2.4,3.2 Orders, part 3 | 300 GB | b
box r 9.4,1.2,2.4 Network | | x
note n 0,3.9,11.8 900 GB of orders. For each one, you need the name of the country | | x
# Sort-merge join | Both sides are shuffled by country.
a>r | r
&b>r | r
&c>r | r
r: 900 GB | r
n: | r | | For 200 rows with names!
# Broadcast | The small one is copied to every machine. The large one doesn't move.
r: 3 × a few KB | t
k>a | t
&k>b | t
&k>c | t
a: name looked up locally | t
b: name looked up locally | t
c: name looked up locally | t
n: | t | | No shuffle at all. From an hour to three minutes
# Spark does it by itself | If it thinks the table is smaller than 10 MB.
k: 200 rows: yes | t
$ spark.sql.autoBroadcastJoinThreshold   10 MB by default
$ orders.join(broadcast(countries), "country_code")
n: | t | | If it doesn't know the size, you say so with broadcast()
# Too much of a good thing | 5 GB sent to everyone? It goes through the driver, and lies in every memory.
k: 5 GB | r
a: out of memory | r
b: out of memory | r
c: out of memory | r
n: | r | | Up to a few hundred MB it usually goes well. After that, let it shuffle
`),
anim("Out of memory","What to do, in which order",`
box e 0,1.2,3 Executor | 16 GB, 8 cores | r
box a 4.6,0,3.2 1 Smaller pieces | | x
box b 4.6,1,3.2 2 No Python row by row | | x
box c 4.6,2,3.2 3 Fewer columns | | x
box d 4.6,3,3.2 4 More memory | | x
box r 9.4,1.2,2.4 Job | dead | r
note n 0,4.4,11.8 "Container killed", "OutOfMemoryError". What now? | | x
# Do the sums first | 16 GB for 8 cores. Not even 2 GB per task, because Spark needs some itself.
e: under 2 GB per task | g
n: | g | | A task with 10 GB can't fit. So the question is: why is the piece so large?
# Smaller pieces | More partitions, or repair the skew. That helps most of the time.
a: 200 to 2,000 | t
e>a | t
r: slow, but alive | g
n: | t | | If it doesn't fit, Spark puts it on disk (spill). That's not an error, only slow
# Python functions | Each row goes to a Python process and back. With memory of its own next to Spark's.
b: built in, or pandas_udf | t
e>b | t
$ df.withColumn("mail", F.lower(F.trim("mail")))     # not a udf
n: | t | | Built-in functions are often 10 times as fast or more, because nothing has to be packed and unpacked
# Leave out what's not needed | Not select("*"). And don't collect a million values into one list.
n: | t | | 56 columns less in each shuffle, and in each memory
c: 4 of 60 columns | t
e>c | t
r: 11 min | t
# Only at the very end | More memory. Or the same memory with fewer cores.
d: 16 GB, 4 cores | t
e>d | t
e: about 3 GB per task | t
n: | g | | Whoever begins here pays more every night, and has the same problem again in half a year
`),
table(["Setting","Default","When to change it"],["<code>spark.sql.shuffle.partitions</code>","200","large jobs: up, so that one piece is 100 to 200 MB"],["<code>spark.sql.autoBroadcastJoinThreshold</code>","10 MB","up, if there's enough memory"],["<code>spark.sql.adaptive.enabled</code>","true (since 3.2)","leave it on"],["<code>spark.sql.adaptive.advisoryPartitionSizeInBytes</code>","64 MB","target size after a shuffle"],["<code>spark.sql.files.maxPartitionBytes</code>","128 MB","size of a piece when reading"],["Skew: <code>skewedPartitionFactor</code>, <code>…ThresholdInBytes</code>","5 and 256 MB","down, if splitting doesn't start"]),
cards(["In the Spark UI","teal","Stages: which one takes the longest?","Tasks: compare max with median (skew)","Shuffle read and write: how much?","Spill (disk): pieces too large","SQL tab: rows before and after each join"],["Do you need Spark at all?","gold","Up to some 100 GB, one large machine with DuckDB or Polars often does it","Or directly in the warehouse with SQL","Spark is worth it for many TB, for machine learning in the same place, or for complicated code"],["PySpark in four lines","blue","<code>spark.read.table(\"orders\")</code>","<code>.filter(F.col(\"day\") >= \"2026-12-01\")</code>","<code>.groupBy(\"country\").agg(F.sum(\"amount\"))</code>","<code>.write.mode(\"overwrite\").saveAsTable(\"x\")</code>"])
);
ask("plat","A 2 TB table is joined with a 3 MB table, and Spark shuffles both. What's the first improvement?",["Twice as many machines","Broadcast the small table","More partitions","cache()"],1,"Then the large table doesn't have to move.");
ask("plat","Which operation needs a shuffle?",["filter","select","groupBy","withColumn"],2,"The same keys have to come together on one machine.");

into("aidata",
anim("Knowing the future","Data leakage",`
box a 0,0.2,3.4 1 March: loan? | | b
box b 0,2.2,3.4 9 May: 2 reminders | | r
box m 5,1.2,2.6 Model | | v
box r 9.2,1.2,2.6 Hit rate | | x
note n 0,3.7,11.8 A model should predict on 1 March whether Tom will pay back his loan | | x
# Simply join | You take the table of customers as it is today. With "2 reminders" in it.
a>m | b
&b>m | r
m>r | r
r: 97% in the test | r
n: | r | | Wonderful! Suspiciously wonderful
# In real life | On 1 March, there are no reminders from May yet.
b: isn't there yet | x
a>m | b
r: 61% live | r
n: | r | | The model had learned from the future. That's called leakage
# What was known back then? | For each decision, only the newest value from BEFORE it.
b: from before 1 March only | t
b>m | t
sql> CREATE TABLE loans (customer int, decided date); CREATE TABLE facts (customer int, known date, reminders int);
~ CREATE TABLE
~ CREATE TABLE
sql> INSERT INTO loans VALUES (1,'2026-03-01'), (1,'2026-06-01'); INSERT INTO facts VALUES (1,'2026-01-10',0), (1,'2026-05-09',2);
~ INSERT 0 2
~ INSERT 0 2
sql> SELECT l.decided, f.reminders FROM loans l CROSS JOIN LATERAL
-> (SELECT reminders FROM facts WHERE customer = l.customer AND known <= l.decided ORDER BY known DESC LIMIT 1) f ORDER BY 1;
~   decided   | reminders
~ ------------+-----------
~  2026-03-01 |         0
~  2026-06-01 |         2
r: 74%, and live too | t
n: | t | | Point-in-time join. Lower in the test, but true
# This is why you keep history | If the table only knows "today", you can never build that again.
n: | t | | Snapshots and type 2 (see "Data modelling") pay off here at the latest
`),
anim("From the handbook to the answer","A document pipeline",`
box d 0,1.2,2.4 Handbook | 80 pages | b
box c 3.4,1.2,2.4 Pieces | | x
box v 6.8,1.2,2.4 Search index | | x
box a 10,1.2,1.8 Answer | | x
note n 0,2.9,11.8 An assistant should answer from your documents. This, too, is a data pipeline | | x
# Cut it up | By headings, a few hundred words each. With a little overlap.
d>c | b
c: 240 pieces | b
>>> words = list(range(10))
>>> [words[i:i+4] for i in range(0, 9, 3)]
~ [[0, 1, 2, 3], [3, 4, 5, 6], [6, 7, 8, 9]]
n: | b | | The overlap makes sure that no sentence is lost at a cut
# To each piece: where from? | Document, page, date, who may read it.
c: + source, date, rights | t
n: | t | | Without this, you can neither show the source nor delete anything later
# Into the index | As numbers for the meaning (embedding), and as words for the exact search.
c>v | t
v: 240 entries | t
v>a | t
a: with source | t
n: | t | | Details are in the guides "Elasticsearch" and "AI Forward Deployed Engineer"
# The handbook changes | Page 12 is new. Calculate only those pieces whose text has changed.
d: page 12 is new | g
c: 3 of 240 are new | t
c>v 3 | t
>>> import hashlib
>>> h = lambda s: hashlib.sha256(s.encode()).hexdigest()[:8]
>>> old = {1: h("9 to 5"), 2: h("30 days")}; new = {1: "9 to 5", 2: "14 days"}
>>> [k for k, t in new.items() if old.get(k) != h(t)]
~ [2]
n: | t | | A fingerprint per piece. The same trick as with incremental models
# A chapter is deleted | It has to disappear from the index as well. Otherwise the assistant goes on quoting it.
v: remove 9 | r
n: | r | | The most frequent fault with these systems. Reconcile it every night: what's in the index that's no longer in the source?
`),
anim("The same people in the test","Splitting properly",`
box d 0,1.2,3 Data | 100,000 rows | b
box a 5,0.2,3 For learning | 80% | t
box b 5,2.2,3 For testing | 20% | v
box r 9.4,1.2,2.4 Hit rate | | x
note n 0,3.7,11.8 To see whether a model is any good, you test it with rows it has never seen | | x
# Draw lots by row | Ana has 40 rows. 32 land here, 8 there.
d>a | b
&d>b | b
a: Ana, Ben, Cleo | r
b: Ana, Ben, Cleo | r
r: 95% | r
n: | r | | The model recognises Ana. It hasn't learned anything about new customers
# Draw lots by person | Whoever's in the test isn't in the learning part.
a: Ana, Ben | t
b: Cleo | t
r: 78%, honest | t
>>> from zlib import crc32
>>> side = lambda customer: "test" if crc32(customer.encode()) % 5 == 0 else "learn"
>>> [side(c) for c in ("ana", "ben", "cleo", "dana", "ana")]
~ ['test', 'learn', 'learn', 'learn', 'test']
n: | t | | By a hash of the name, not with random(). Then Ana is on the same side tomorrow as well
# When it's about the future | Learn with January to October, test with November and December.
a: until October | t
b: November, December | t
n: | t | | Because that's how it'll be in real life
# Duplicates | The same text three times on the internet: once in learning, twice in testing.
d: 7% duplicates | g
n: | g | | Deduplicate first, then split. For large language models, that's one of the most important steps of all
`),
anim("Ask your data","Text to SQL needs clean tables",`
box q 0,1.2,3 "Revenue in Italy?" | | b
box m 4.4,1.2,2.4 Assistant | | v
box a 8.6,0.2,3.2 212 raw tables | | x
box b 8.6,2.2,3.2 Semantic layer | | x
note n 0,3.7,11.8 Everyone wants to ask their data in ordinary language | | x
# Straight at the raw tables | orders_v2, orders_final, tmp_orders_new. Which one?
q>m | b
m>a | r
a: 3 × "orders" | r
m: 4.1 million? | r
n: | r | | With or without tax? With refunds? The assistant guesses. And sounds sure of itself
# People had the same problem | They asked a colleague. The assistant can't.
n: | g | | So what's missing isn't a cleverer model, but written-down knowledge
# Few tables, clear words | "revenue = paid, without tax, minus refunds". Defined once.
a: . | x
m>b | t
b: revenue, country, month | t
m: 3.6 million | t
n: | t | | The assistant only chooses the number and the filter. The formula is fixed
# Protect it | Reading rights only, a limit on cost, and it shows the SQL it used.
m: read only, max. 10 GB | t
sql> CREATE ROLE assistant_t1; CREATE TABLE f (n int); GRANT SELECT ON f TO assistant_t1; SET ROLE assistant_t1;
~ CREATE ROLE
~ CREATE TABLE
~ GRANT
~ SET
sql> DELETE FROM f;
~ ERROR:  permission denied for table f
sql> RESET ROLE; DROP OWNED BY assistant_t1; DROP ROLE assistant_t1;
~ RESET
~ DROP OWNED
~ DROP ROLE
n: | t | | The database says no, not the prompt. That's the only safe kind of no
# Check it | 50 questions with a known answer. After each change, let them all run.
m: 47 of 50 right | t
n: | t | | Like tests in dbt. Otherwise you don't notice when a new column makes it worse
`));
