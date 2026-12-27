// ===== ADVANCED (patterns, search) AND EXPERT =====
into("patterns",
anim("Two kitchens","CQRS: writing here, reading there",`
box a 0,0.3,2.6 Orders come in | 200/s | b
box b 0,2.3,2.6 Overview page | 5,000/s | t
disk w 4.4,0.3,3 Orders | 6 tidy tables | v
disk? r 9,2.3,2.9 Finished overviews | 1 row per page | g
box? e 9,0.3,2.9 Event | "order changed" | a
note n 0,3.9,11.9 One database has to serve two very different wishes | | x
# Writing wants order | Each thing exactly once, in its own table. So nothing contradicts itself.
a>w | b
w: 6 tidy tables | t
# Reading wants everything at once | The page joins six tables, 5,000 times a second.
b>w 6 joins | r
w: groaning | r
n: | r | | Make it faster for one, and it gets slower for the other
# A second version, for reading only | Every change creates an event, and somebody builds the finished page out of it.
+e r
w: 6 tidy tables | t
w>e | a
e>r | a
r: page for Ana | g
b>r 1 row | t
n: | t | | CQRS: separate models for commands and for questions
# The price | It takes a moment until the second version knows about it.
e: 300 ms later | g
n: | g | | And there's one more part that can break. Only where reading and writing are really very different
# If the reading version is broken | Throw it away and build it again out of the first one.
e: all events again | a
r: being rebuilt | a
w>r everything once | a
r: page for Ana | t
n: | t | | The tidy tables are the truth. The other one is only a copy
`),
anim("The diary instead of the state","Event sourcing",`
disk a 0,0.3,3.2 Account | 70 $ | v
box e1 4.6,0.3,2.2 opened | + 0 | x
box e2 7,0.3,2.2 paid in | + 100 | x
box e3 9.4,0.3,2.4 withdrawn | - 30 | x
box s 0,2,3.2 Snapshot | | x
box b 4.6,2,7.2 Balance | | x
note n 0,3.6,11.9 70 dollars. How did that come about? | | x
# Only the state | The database knows 70. Why it's not 100, it's forgotten.
a: 70 $, but why? | r
n: | r | | An UPDATE rubs out the past
# Save what happened | Only additions, never changes.
n: | a | | A list of events. You only ever add to it
a: events | a
e1: + 0 | a
e2: + 100 | a
e3: - 30 | a
# Out of it, calculate the state | Play the diary from the beginning.
n: | t | | Now you also know why
e1>b | a
e2>b | a
e3>b | a
b: 0 + 100 - 30 = 70 | t
# What was it like last Tuesday? | Just stop playing earlier.
e3: later | x
b: Tuesday: 100 | t
n: | t | | And tomorrow you can ask questions that nobody has thought of today
# After a million events | Playing from the beginning takes too long. So save a state in between.
e3: - 30 | a
s: after 999,900: 70 | g
s>b + the last 100 | g
b: 70, quickly | t
n: | t | | A snapshot
# Don't use it everywhere | Old events have to stay readable for years. And what do you do when somebody wants their data deleted?
n: | g | | For accounts, stock, medical records. Not for the settings page
`),
anim("The bathtub","Back-pressure",`
box p 0,1.2,2.8 Producer | 1,000/s | b
box q 4.4,1.2,3 Buffer | 0 | t | 0
box c 9,1.2,2.9 Worker | 800/s | t
note n 0,3,11.9 In comes more than goes out | | x
# 200 too many | Every second, 200 are left over.
p>q*3 | b
q>c*2 | t
q: 12,000 after 1 minute | g | 20
# Until it overflows | A buffer doesn't solve that. It only postpones it.
p>q*3 | r
q: 60,000: full! | r | 100
c: 75 s behind | r
n: | r | | An endless buffer is worse: the memory fills up and the program dies
# Way 1: slow down the producer | "I'll take 800, not more." The message travels backwards.
c: 800/s | t
q>p slower! | g
p: 800/s | t
q: 60,000 | g | 100
n: | t | | That's back-pressure. TCP does it, and so do streams
# Way 2: throw away | For measurements: rather the new one than the old one.
p: 1,000/s | b
p/q oldest away
q: newest 1,000 | t | 10
c: 1 s behind | t
n: | g | | Only where a loss doesn't hurt
# Way 3: more workers | Each one that's added takes 800 more.
c: 2 workers: 1,600/s | t
p>q*3 | b
q>c*4 | t
q: empty | t | 0
n: | t | | Every queue needs an answer to: what happens when it's full?
`),
anim("The slowest one decides","Tail latency and hedged requests",`
box a 0,1.2,2.6 Search | | b
box s1 4.4,0.1,2.6 Server 1 | 10 ms | x
box s2 4.4,1.2,2.6 Server 2 | 10 ms | x
box s3 4.4,2.3,2.6 ... 100 | 10 ms | x
box r 9,1.2,2.9 Answer after | | x
note n 0,3.8,11.9 Every server is fast in 99% of cases, and takes one second in 1% | | x
# One server | One in a hundred waits a second. That's all right.
a>s2 | b
s2>a | t
r: 10 ms, 1% bad | t
# Ask 100 at once | Because the data's spread over 100 servers. You need <b>all</b> the answers.
a>s1 | b
&a>s2 | b
&a>s3 | b
s1: 10 ms | t
s2: 1,000 ms | r
s3: 10 ms | t
r: 1,000 ms | r
# How often does it happen? | That all 100 are fast: 0.99 to the power of 100 = 37%.
r: 63% bad! | r
n: | r | | A rare problem has become the normal case
# Ask a second time | If there's no answer after 20 ms, ask a copy. The faster one wins.
s2: hasn't answered yet | g
a>s1 server 2's copy | g
s1>a | t
r: 30 ms | t
n: | t | | Called a hedged request. It costs about 1% more questions
# That's why you look at the 99% | The average says: 20 ms, everything's fine. The customers say something else.
s2: 10 ms | t
r: p99, not the average | t
n: | t | | p99 = 99 out of 100 are faster than that
`));

mod("pay","data",{id:"search",title:"Case study: search",short:"Search",blurb:"The inverted index, good order, typing errors, and how the index stays up to date.",
lede:"\"red lamp\" in two million products, in 50 milliseconds, the best one at the top, and \"lmap\" should work too. An ordinary database can't do that. A <b>search engine</b> turns the thing around: it doesn't store which words are in a product, but <b>which products a word is in</b>.",
tags:["inverted index","BM25","analyzer","scatter-gather","change data capture","reindex"],
analogy:{icon:"📖",t:"The index at the back of the cookbook",p:"You have a lemon. You don't leaf through 400 pages, you look at the back: <b>Lemon: 12, 88, 203</b>. You've also got cream: 88, 140. Both are on page <b>88</b>. That's exactly how a search works. Somebody had to write the index first, and when the book changes, it has to change too."},
remember:["Inverted index: word → list of documents. Several words: intersect the lists.","Rare words count for more than frequent ones.","The search index is a copy. The truth is in the database, and the index can be rebuilt from it."],
traps:["LIKE '%lamp%' on millions of rows: no normal index helps with a wildcard at the beginning.","Writing to the database and the search index one after the other. One day, one of them fails."],
qc:[{q:"Why is an inverted index fast?",o:["It's compressed","For each word, the list of documents is there already, nothing has to be searched through","It uses more servers","It leaves words out"],a:1,e:"The work was done when writing, not when searching."},{q:"How does the search index best find out about a changed price?",o:["The shop writes to both","From the database's change stream (or an outbox)","Once a year","Not at all"],a:1,e:"That way, the database remains the only truth, and nothing is lost between the two."}]},`
Inverted index: For each word, the list of documents that contain it.
Analyzer: Breaks a text into words, makes them lower case and reduces them to their stem.
Relevance: How well a result fits. The usual formula is called BM25.
Facet: The filters at the side with numbers, such as "red (412)".
Change data capture: Reading each change from the database's own log. Short: CDC.
Scatter-gather: Ask all shards at once and merge the answers.
Reindex: Building the whole index again, next to the old one.`,
{h:"Watch it happen"},
anim("Turn the book around","The inverted index",`
disk a 0,0.2,3.8 1: Red Lamp | | v
disk b 0,1.3,3.8 2: Lamp, small | | v
disk c 0,2.4,3.8 3: Red lamps, 2 pieces | | v
box r 6,0.2,2.6 red | | x
box l 6,1.3,2.6 lamp | | x
box s 6,2.4,2.6 small | | x
box q 9.8,0.8,2.1 Result | | x
note n 0,3.9,11.9 Three products. Somebody is looking for "red lamp" | | x
# Read everything? | With three, that works. With two million, it takes many seconds for each search.
!a
!b
!c
q: slow | r
# Break them down into words | Lower case, without commas, and "lamps" becomes "lamp".
r: | x
a: red, lamp | t
b: lamp, small | t
c: red, lamp, 2, piece | t
q: . | x
n: | t | | The same is done with what you type. Otherwise, the two don't fit
# Write the index | For each word: in which ones does it occur?
n: | g | | This is the index at the back of the book
a>r | g
r: 1, 3 | g
b>l | g
&c>l | g
l: 1, 2, 3 | g
b>s | g
s: 2 | g
# Search: red AND lamp | Take two lists, and keep what's in both.
r>q 1, 3 | t
&l>q 1, 2, 3 | t
q: 1 and 3 | t
n: | t | | Two ready-made lists. The lists are sorted, so comparing is quick
`),
anim("Which one goes at the top?","Relevance",`
box q 0,1.2,2.6 "red lamp" | | b
box a 4.2,0.2,3.8 A: Red lamp | | x
box b 4.2,1.3,3.8 B: Lamp lamp lamp | | x
box c 4.2,2.4,3.8 C: long text … red … lamp | | x
box r 9.2,1.3,2.7 Order | | x
note n 0,3.8,11.9 10,000 results. You only see ten | | x
# Rare words count more | "lamp" is in half of all the products, "red" in one out of nine.
q>a | b
q: lamp 0.7, red 2.2 | b
n: | b | | Worth of a word: the logarithm of (all ÷ those that have it)
# Saying it three times isn't three times as good | B has only "lamp", but very often. The second time counts a little, the tenth hardly at all.
n: | g | | Otherwise, people would simply write the word a hundred times
b: 1.4 | g
# In a short text, a word counts more | The title is about a lamp. The long text only mentions one.
a: 2.9 | t
c: 1.8 | g
r: A, C, B | t
n: | t | | These three rules together are called BM25
# What the shop adds | In stock, well rated, often bought? But be careful: not only what earns the most.
n: | g | | Every shop mixes it differently
a: 2.9, sold out | r
c: 1.8 + in stock | t
r: C, A, B | t
# Was it good? | Watch what people click on. If it's always the fourth, the order is wrong.
r: clicks on place 1? | g
n: | t | | A good search is never finished. Measure, change, compare
`),
anim("When the copy lies","Keeping the index up to date",`
box s 0,1.2,2.4 Shop | price: 25 | b
disk d 4,0.2,3 Database | 30 | v
box? k 4,2.4,3 Change log | | a
disk i 9,1.2,2.9 Search index | 30 | g
note n 0,3.9,11.9 A price has to get into two places | | x
# Writing to both | First the database, then the index. And in between, the program crashes.
s>d 25 | b
d: 25 | t
s/i 25
i: 30, wrong | r
n: | r | | Nobody notices. The search shows the old price for months
# From the database's own log | The database writes down every change anyway. Somebody reads it.
+k
s: only to the database | t
d>k 25 | a
k>i 25 | a
i: 25 | t
n: | t | | Change data capture. Nothing is lost, only a second late
# The index was down for an hour | It continues where it left off.
n: | t | | The log keeps the changes until they've been read
i: down | r
k: 3,000 waiting | g
k>i*4 | a
i: up to date | t
# A new field: colour | The index has to be built again. But the shop mustn't stand still.
k: goes into both | a
i: old index, in use | t
d>i all of it, into a 2nd one | a
i: new one is full: switch | t
n: | t | | Two indexes next to each other, and a name that's switched over (alias)
# And when buying? | Always ask the database for the price. The search is allowed to be a second late, the bill isn't.
k: . | a
i: up to 1 s old | g
n: | t | | The index finds. The database is right
`),
anim("Two million on five servers","Scatter and gather",`
box q 0,1.4,2.2 lamp | 10 best | b
box c 3.2,1.4,2.2 Coordinator | | v
box a 6.8,0.2,2.4 Shard 1 | | t
box b 6.8,1.4,2.4 Shard 2 | | t
box d 6.8,2.6,2.4 ... Shard 5 | | t
box r 10,1.4,1.9 Result | | x
note n 0,4.1,11.9 The products are spread out over five servers | | x
# Ask everyone | Because the best lamp may be anywhere.
q>c | b
c>a | v
&c>b | v
&c>d | v
a: searches 400,000 | g
b: searches 400,000 | g
d: searches 400,000 | g
# Each one sends its ten best | Only number and points, not the whole product.
a: 10 best | t
b: 10 best | t
d: 10 best | t
a>r | t
&b>r | t
&d>r | t
r: 50, sorted: 10 | t
n: | t | | The overall ten best must be among these fifty
# Page 1,001 | Now each shard has to send its 10,010 best.
q: results 10,001 to 10,010 | r
a: 10,010 | r
b: 10,010 | r
d: 10,010 | r
r: sorting 50,050 | r
n: | r | | That's why many searches stop after a few hundred. Or they use a cursor
# One shard is slow | Better 4 out of 5 on time than everything too late.
q: 10 best | b
a: 10 best | t
b: 10 best | t
d: slow | r
r: from 4 shards | g
n: | g | | Elasticsearch, for example, can give partial results after a time limit
`),
table(["Question","Answer"],["Do I need a search engine at all?","up to some 100,000 rows, often the text search of PostgreSQL is enough"],["How current?","Elasticsearch: visible after about 1 second by default (refresh)"],["How many shards?","few and large, 10 to 50 GB each"],["Typing errors?","words with one or two different letters (edit distance)"],["\"sofa\" = \"couch\"?","a list of synonyms, or a search by meaning (vectors)"],["Suggestions while typing?","a structure of its own: see autocomplete"]),
cards(["Search by meaning","violet","Text becomes a list of numbers (a vector)","Similar meaning = close together","Often the best: words and meaning mixed"],["What breaks first","red","Rebuilding while there's full operation","Questions with * at the beginning","Somebody asks for page 10,000"],["In the interview","teal","Draw the database and the index separately","Say how the changes get across","Say how old the index may be"])
);
ask("data","Which data structure is at the core of a full-text search?",["A B-tree over the whole text","An inverted index: word → documents","A queue","A ring"],1,"For several words, the ready-made lists are intersected.");

into("storage",
anim("The power fails in the middle","Write-ahead log",`
box p 0,1.2,2.4 Transfer | A - 30, B + 30 | b
box m 4,0.2,3 Memory | A 100, B 0 | g
disk l 4,2.4,3 Log | | a
disk d 9,0.2,2.9 Data file | A 100, B 0 | v
note n 0,3.9,11.9 Two places in the file have to change. What if the power fails after the first? | | x
# Straight into the file | A is written. Bang, dark.
p>d A 70 | r
d: A 70, B 0 | r
n: | r | | 30 dollars have disappeared
# First into the log | One short entry at the end of a file: what's going to happen. Only then "done".
d: A 100, B 0 | v
p>m | b
m: A 70, B 30 | g
m>l A 70, B 30, OK | a
l: A 70, B 30, OK | a
l>p done | t
n: | t | | Adding at the end is quick: one place instead of many
# The power fails | The memory's empty. The file doesn't know anything yet.
m: empty | r
p: done | t
d: A 100, B 0 | r
n: | r | | But the customer was told "done"!
# Restart: read the log | Do everything again that has an OK at the end.
l>d | a
d: A 70, B 30 | t
m: A 70, B 30 | t
n: | t | | And if the OK was missing: it never happened. All or nothing
# And the file? | It's brought up to date from time to time, in peace. Then the old log can go (checkpoint).
l: from the checkpoint on | t
n: | t | | The same log also feeds the replicas, and the change stream
`),
anim("Sort at once or later?","B-tree and LSM tree",`
zone b 0,0.2,5.6,3.4 B-tree (PostgreSQL, MySQL) | | b
disk b1 0.4,0.9,2.2 page 1 | 5, 9 | b
disk b2 3,0.9,2.2 page 2 | 20, 31 | b
box bw 0.4,2.3,4.8 Work | | x
zone l 6.3,0.2,5.6,3.4 LSM (Cassandra, RocksDB) | | a
box m 6.7,0.9,2.2 Memory | | a
disk f 9.3,0.9,2.2 Files | 2 | a
box lw 6.7,2.3,4.8 Work | | x
note n 0,4,11.9 Number 7 has to be saved | | x
# B-tree: into the right place | Find the page, load it, put the 7 in, write the whole page back.
b1: 5, 7, 9 | g
bw: 8 KB written for 1 number | g
n: | g | | Every change somewhere else on the disk
# LSM: first into memory | Quickly note it there (and in the log). Done.
b1: 5, 7, 9 | b
m: 7 | g
lw: 1 short entry | t
n: | t | | When the memory is full, it's written out sorted, in one go
# Reading from the B-tree | One way down, one page.
n: | t | | The place is clear: the tree leads you there
bw: read 1 page | t
# Reading from the LSM | Memory, newest file, older file … until it's found.
m: 7? no | x
f: 1st no, 2nd yes | g
lw: looked in 3 places | g
n: | g | | Bloom filters save most of these trips: "definitely not in here"
# Tidying up | Many small files become one large one. That's called compaction, and needs disk and processor.
f: 5 become 1 | a
lw: in the background | g
n: | t | | Rule of thumb: much reading: B-tree. Very much writing: LSM
`),
anim("Two doctors, nobody on duty","Isolation levels, really tried out in PostgreSQL",`
box a 0,0.2,2.6 Ana | wants to go home | b
box b 0,2.4,2.6 Ben | wants to go home | t
disk d 5,1.3,3.2 On duty | Ana, Ben | v
box r 9.6,1.3,2.3 Level | Repeatable Read | x
note n 0,3.9,11.9 The rule: at least one doctor must stay | | x
# Both look | Each transaction sees its own fixed picture.
d>a 2 on duty | v
&d>b 2 on duty | v
a: 2, so I may go | t
b: 2, so I may go | t
# Both sign out | Each one only changes their own row. So no lock gets in the way.
a>d Ana: off | b
&b>d Ben: off | t
d: nobody! | r
n: | r | | Both were right on their own. Together, it's wrong. It's called write skew
# The default isn't enough either | PostgreSQL works with Read Committed if you say nothing. The result is the same: nobody.
n: | r | | Both levels tried out, both times: nobody on duty
r: Read Committed | r
d: nobody! | r
# The strictest level | Serializable: the result must be as if one had come after the other.
n: | t | | The database notices that the two depended on each other, and stops one
r: Serializable | t
d: Ana, Ben | v
a>d Ana: off | b
a: gone home | x
b/d
$ COMMIT;
~ ERROR:  could not serialize access due to read/write dependencies …
d: Ben | t
b: try again | g
# Ben tries again | Now he sees: I'm the only one. So he stays.
d>b 1 on duty | v
b: stays | t
n: | t | | The price: your program must be able to repeat a transaction
# Or without the strictest level | Lock the rows that you've read (FOR UPDATE), or write the rule into one row that both have to change.
r: lock what you read | t
n: | t | | Then one has to wait for the other
`),
anim("Reading without waiting","MVCC: several versions at the same time",`
box a 0,0.2,2.8 Long report | started at 10:00 | b
box b 0,2.4,2.8 Booking | 10:01 | t
disk v1 5.2,0.2,3.2 Version 1 | 100 $, since 9:00 | v
disk? v2 5.2,2.4,3.2 Version 2 | 70 $, since 10:01 | t
box c 9.4,1.3,2.5 Cleaner | (vacuum) | x
note n 0,3.9,11.9 The report takes ten minutes. May nobody book during that time? | | x
# With locks | The booking would have to wait for ten minutes.
a>v1 reads | b
b: waits | r
n: | r | | Or the report would calculate with half-changed numbers
# Don't change, write a new one | The old version stays where it is, with a note: valid until 10:01.
+v2
b: 10:01 | t
b>v2 70 $ | t
v1: 100 $, 9:00 to 10:01 | v
n: | t | | The booking doesn't wait, and nor does the report
# Everyone sees their own time | The report sees the world of 10:00, a new question sees today's.
v1>a 100 $ | b
v2>b 70 $ | t
n: | t | | Readers don't block writers, and writers don't block readers
# Who clears away? | When nobody needs the old version anymore, it can go.
n: | t | | In PostgreSQL, that's done by autovacuum
a: finished | x
c>v1 | g
v1: free space | x
c: clears away | t
# The trap | Somebody leaves a transaction open over the weekend. Nothing may be cleared away.
a: open since Friday | r
v1: 40 million old versions | r
c: has to wait | r
n: | r | | The table swells up, and everything gets slow. So set a time limit for open transactions
`));

into("distributed",
anim("Choosing a leader","Raft: the election",`
box a 0,0.4,2.6 A | leader, term 1 | t
box b 4.6,0.4,2.6 B | follows | b
box c 9.2,0.4,2.6 C | follows | b
box d 2.3,2.2,2.6 D | follows | b
box e 6.9,2.2,2.6 E | follows | b
note n 0,3.7,11.9 Five servers have to agree. One leads, and says every few milliseconds: I'm here | | x
# Heartbeat | As long as it comes, everyone's calm.
a>b | t
&a>d | t
a>c | t
&a>e | t
# Silence | A is dead. Every follower has its own alarm clock, set by chance to between 150 and 300 ms.
a: dead | r
b: 180 ms | g
c: 290 ms | g
d: 240 ms | g
e: 210 ms | g
n: | g | | By chance, so that they don't all wake up at the same time
# B wakes up first | "Term 2 is beginning. Vote for me!"
n: | a | | The first one awake usually wins at once
b: candidate, term 2 | a
b>c | a
&b>d | a
&b>e | a
# Each one has one vote per term | Three out of five are enough. B has its own, plus C, D and E.
c>b yes | t
&d>b yes | t
&e>b yes | t
b: leader, term 2 | t
c: follows B | b
d: follows B | b
e: follows B | b
n: | t | | A majority exists only once. So there can't be two leaders in one term
# A wakes up | It still thinks it's the leader. But it's told: we're already in term 2.
a: leader, term 1? | r
b>a term 2 | t
a: follows B | b
n: | t | | The higher term always wins
`),
anim("The network breaks in two","Majority and split brain",`
zone z1 0,0.2,4.8,2.9 Room 1 | | x
zone z2 5.8,0.2,6.1,2.9 Room 2 | | x
box a 0.4,0.9,1.8 A | leader | t
box b 2.6,0.9,1.8 B | | b
box c 6.2,0.9,1.6 C | | b
box d 8.1,0.9,1.6 D | | b
box e 10,0.9,1.6 E | | b
box x 0.4,2.1,4 Order x = 1 | | x
box y 6.2,2.1,5.4 Order x = 2 | | x
note n 0,3.6,11.9 Five servers in two rooms | | x
# How something's saved | The leader writes it into its log and asks the others. Valid once a majority has it.
x: A and B have it, + C = 3 of 5 | t
a>b | t
a>c | t
n: | t | | Three out of five: committed. Two may fail without anything getting lost
# The cable breaks | Two on the left, three on the right.
n: | r | | Who may go on now?
x: . | x
c: | b
a/c
z1: | r | | Room 1: 2 of 5
z2: | g | | Room 2: 3 of 5
# On the right, they vote | Three votes are enough for a new leader.
n: | g | | A still thinks it's the leader too
d>c | b
&e>d | b
c: leader, term 2 | t
# Somebody writes on both sides | On the left, only two have it. That's not a majority: no confirmation.
a: can't confirm | r
x: 2 of 5: not valid | r
y: 3 of 5: valid | t
n: | t | | The left room stands still. Annoying, but it isn't wrong
# The cable's back | Left hears about term 2 and throws away its unconfirmed orders.
c>a term 2 | t
a: follows C | b
x: replaced by x = 2 | t
z1: | t | | Room 1
z2: | t | | Room 2
n: | t | | That's why always an odd number: 3 survive 1 failure, 5 survive 2. 4 also survive only 1
`),
anim("Which came first?","Clocks that don't agree",`
box a 0,0.3,3 Server A | clock: 10:00:05 | b
box b 0,2.2,3 Server B | clock: 10:00:02 | t
disk d 5.4,1.2,3.2 Title | "Holiday" | v
box r 9.6,1.2,2.3 Rule | the later one wins | x
note n 0,3.7,11.9 A's clock is three seconds fast. Nobody knows | | x
# First A, then B | One second later, B corrects it. But B's clock says an earlier time.
a>d "Holidy" 10:00:05 | b
d: "Holidy" | b
b>d "Holiday" 10:00:03 | t
d: still "Holidy" | r
n: | r | | The correction disappears. No error message, nothing
# Clocks are never exactly the same | Even with correction over the network (NTP), a few milliseconds are missing, sometimes much more.
n: | r | | So never decide by clock which change counts, if it matters
r: not trustworthy | r
# Count instead of looking at the clock | Each server has a counter. With every message, it takes over the higher one, and adds 1.
a: counter 7 | b
b: counter 3 | t
a>b 7 | v
b: counter 8 | t
n: | v | | A Lamport clock: after is always greater than before
# The same again | B has seen A's change, so its number is greater.
n: | t | | Nothing disappears
d: "Holidy", 7 | b
b>d "Holiday", 8 | t
d: "Holiday", 8 | t
r: greater number wins | t
# And if nobody has seen the other? | Then there's no "before". The two happened independently of each other.
d: two versions | g
n: | g | | Vector clocks recognise that: one counter per server. Then a person or a rule has to merge them
`),
anim("A number without asking","Snowflake IDs",`
box t 0,0.4,5.4 Time: 41 bits | | x
box m 5.6,0.4,3 Machine: 10 | | x
box s 8.8,0.4,3.1 Counter: 12 | | x
box i 0,1.9,11.9 ID | | x
note n 0,3.4,11.9 100 servers need unique numbers, as quickly as possible | | x
# Ask one place | A counter in the database. Right, but everyone queues there.
i: 1, 2, 3 … | r
n: | r | | And if it fails, nobody gets a number
# Pure chance (UUID v4) | 122 random bits. Never the same one, but completely out of order.
i: 9f1c…, 02ab…, e77d… | g
n: | g | | In an index, every new row lands somewhere else. That makes writing slower
# Put together | Milliseconds since a fixed day, then the number of the machine, then a counter.
t: 30,362,400,000 ms | b
m: 7 | v
s: 3 | g
i: 127,349,135,769,628,675 | t
n: | t | | 64 bits. Nobody has to be asked
# What fits in? | 41 bits are enough for 69 years. 1,024 machines. 4,096 numbers per machine and millisecond.
t: 69 years | b
m: 1,024 machines | v
s: 4,096 per ms | g
n: | t | | And sorted by time, practically for free
# The trap | The clock is put back by a second. Now the same numbers could come again.
t: goes backwards! | r
i: wait until the clock has caught up | t
n: | t | | UUID version 7 has the same idea: time in front, chance behind
`),
anim("Is it dead or only slow?","Failure detection and gossip",`
box a 0,1.2,2.2 A | | b
box b 4.6,0.2,2.4 B | | t
box c 4.6,2.3,2.4 C | | t
box d 9.4,1.2,2.4 D | | t
box t 0,3.5,11.9 A hasn't heard from D for | 0 s | t | 0
note n 0,4.9,11.9 Nobody can see whether another server is alive. You can only hear nothing from it | | x
# A short time limit | After one second: dead! But it was only a pause.
d: pause 2 s | g
t: 1 s: dead! | r | 10
n: | r | | False alarm: moving data, a new leader, for nothing
# A long one | After a minute, you can be sure. But for a minute, everything went wrong.
d: really dead | r
t: 60 s: dead! | g | 100
n: | g | | Fast or certain: you can't have both
# Ask somebody else | Perhaps only my line is broken. B and C, can you reach D?
t: 3 s: suspicious | g | 15
a>b D? | b
&a>c D? | b
b>d | t
&c>d | t
d: alive | t
b>a yes, alive | t
n: | t | | Only if nobody can reach it, is it considered dead
# How does everyone hear about it? | Nobody calls a thousand servers. Each one tells two or three others, every second. Gossip.
d: dead | r
a>b D is dead | a
b>c D is dead | a
t: 1,000 servers know after about 10 rounds | t | 40
n: | t | | It doubles each time: 2 to the power of 10 = 1,024
`));

mod("distributed","id",{id:"sketch",title:"Tiny and nearly right: clever data structures",short:"Clever structures",blurb:"Bloom filter, HyperLogLog, Merkle trees and counters that merge by themselves.",
lede:"Sometimes, \"about a billion, give or take one per cent\" is exactly as useful as the exact number, but needs a <b>hundred-thousandth of the memory</b>. This module shows four small inventions that are in nearly every large system. They look like magic. With small numbers, you can follow them with pencil and paper.",
tags:["Bloom filter","HyperLogLog","Merkle tree","CRDT","Count-Min sketch"],
analogy:{icon:"🪙",t:"Guessing from the lucky streak",p:"Somebody says: \"When I was tossing coins, I got <b>ten heads in a row</b>.\" You immediately know: they tossed it more than a few times. You can guess roughly 1,000 times, although they only told you one number. HyperLogLog counts a billion visitors with this trick."},
remember:["Bloom filter: \"definitely not\" or \"perhaps\". Never a wrong no.","HyperLogLog: counts different things in 12 KB, about 1% off.","Merkle tree: compare two huge sets of data with a handful of fingerprints."],
traps:["Using a Bloom filter where \"perhaps\" isn't checked afterwards.","You can't take anything out of an ordinary Bloom filter."],
qc:[{q:"A Bloom filter says \"not there\". How certain is that?",o:["1% error","100% certain","50%","It depends"],a:1,e:"Every element that was put in has set its bits. If one is 0, it was never there."},{q:"You want to know how many different visitors came. What do you take with 100 million visitors?",o:["A list of all the names","HyperLogLog","A queue","A Merkle tree"],a:1,e:"About 12 KB instead of more than a gigabyte. The result is about 1% off."}]},`
Hash: Makes an always equally long number out of anything. The same input always gives the same number.
Bloom filter: A row of bits that says "definitely not there" or "perhaps there".
False positive: "Perhaps there", although it isn't.
HyperLogLog: Estimates how many different things there are, with a tiny memory.
Merkle tree: A tree of fingerprints. If the top one is the same, everything is the same.
CRDT: A data type whose copies can always be merged without conflict.
Count-Min sketch: Estimates how often something occurred, never too low.`,
{h:"Watch it happen"},
anim("Definitely not, or perhaps","A Bloom filter with 16 bits (real hash values)",`
box q 0,0.2,3 Put in: ben | | b
box h 4.2,0.2,3 3 hash functions | | v
box r 8.6,0.2,3.3 Answer | | x
box a 0,1.9,2.8 0000 | bits 0 to 3 | x
box b 3,1.9,2.8 0000 | bits 4 to 7 | x
box c 6,1.9,2.8 0000 | bits 8 to 11 | x
box d 9,1.9,2.9 0000 | bits 12 to 15 | x
note n 0,3.5,11.9 16 little lamps, all of them off | | x
# ben | Three hash functions give three numbers. Switch on these lamps.
q>h | b
h: 0, 6, 7 | v
a: bit 0 on | t | | 1000
b: bits 6 and 7 on | t | | 0011
# tom | The 0 is already on. It stays on.
q: | b | | Put in: tom
h: 0, 1, 15 | v
a: bits 0 and 1 on | t | | 1100
d: bit 15 on | t | | 0001
n: | g | | No name is stored anywhere
# Is zoe there? | 13 and 14 are off. If zoe had been put in, they'd be on.
q: | b | | Is zoe there?
h: 1, 13, 14 | v
r: definitely not | t
n: | t | | No trip to the database needed
# Is val there? | All three are on. But they come from ben and tom!
q: | b | | Is val there?
h: 6, 7, 15 | v
r: perhaps | g
n: | r | | val was never put in. A false positive. So if it says "perhaps", really have a look
# How large should it be? | With 10 bits for each element, about 1% are wrong. No matter how long the names are.
r: 1% false "perhaps" | t
n: | t | | A billion web addresses: 1.2 GB instead of some 100 GB
`),
anim("Counting a million in 12 KB","HyperLogLog, really measured in Redis",`
box v 0,0.4,3 Visitors | | b
box h 4.2,0.4,3.2 Hash as bits | | v
box m 8.6,0.4,3.3 Longest row of zeros | 0 | g
box s 0,2,11.9 Estimate | | x
note n 0,3.5,11.9 How many different people were here today? | | x
# Write them all down? | A million numbers with 16 bytes each: 16 MB. For every page, every day.
s: 16 MB per page and day | r
# Make coin tosses out of them | The hash of each visitor is a random row of 0 and 1.
v: ana | b
v>h | b
h: 1011… | v
m: 0 | g
s: . | x
n: | v | | The same visitor always gives the same row. So counting twice isn't possible
# Every second one begins with 0 | And every 1,024th with ten zeros.
v: visitor 1,500 | b
v>h | b
h: 0000000000 1… | v
m: 10 | a
s: about 2 to the power of 10 = 1,000 | g
n: | g | | Who sees ten zeros in a row has probably looked at about a thousand
# One lucky hit ruins everything | So don't keep one record but 16,384, and take a special average.
v: everybody | b
h: many rows | v
n: | t | | 16,384 records x 6 bits = 12 KB
m: 16,384 records | t
s: error: 0.81% | t
# Tried out | 1,000,000 different visitors, put into Redis.
$ redis-cli PFCOUNT v
~ 1009972
$ redis-cli STRLEN v
~ 12304
s: 1,009,972 in 12 KB | t
n: | t | | 1% off. And Monday and Tuesday can be merged without counting anyone twice
`),
anim("Find the difference","Merkle tree",`
box a 0,0.2,5.4 Copy A: top | 9c1e | b
box b 6.5,0.2,5.4 Copy B: top | 9c1e | t
box a1 0,1.5,2.6 left | 44d0 | x
box a2 2.8,1.5,2.6 right | b7f2 | x
box b1 6.5,1.5,2.6 left | 44d0 | x
box b2 9.3,1.5,2.6 right | b7f2 | x
disk a3 0,2.8,5.4 8 million rows | | v
disk b3 6.5,2.8,5.4 8 million rows | | v
note n 0,4.3,11.9 Are two copies the same? Without sending 8 million rows | | x
# Fingerprints of fingerprints | Each block has a hash. Two hashes together make a new one, up to the top.
a3>a1 | x
&a3>a2 | x
a1>a | x
&a2>a | x
# Compare the top one | Same number? Then everything is the same. One question for 8 million rows.
a>b 9c1e | t
a: 9c1e | t
b: 9c1e | t
n: | t | | As soon as a single letter is different, the number at the top is too
# One row is different | It changes the block, the branch and the top.
b3: 1 row different | r
b2: 03aa | r
b: e5d8 | r
n: | r | | The tops are different. But where?
# Go down | Left the same: done, ignore four million. Right different: go on there.
a1: 44d0 same | t
b1: 44d0 same | t
a2: b7f2 ? | g
n: | t | | Every question halves the search
# After a few steps | You're at the block. Only that one is sent.
a3>b3 1 block | t
b3: repaired | t
b2: b7f2 | t
b: 9c1e | t
a2: b7f2 | t
n: | t | | That's how Cassandra repairs its copies. Git and blockchains use the same idea
`),
anim("Counters that get on well","CRDT: merge without asking",`
box a 0,0.2,3.6 Phone (offline) | 5 | b
box b 0,2.4,3.6 Laptop (offline) | 5 | t
box m 8.4,1.3,3.5 Merged | | x
note n 0,3.9,11.9 A counter for likes. Both devices have no network and both are at 5 | | x
# Both count | The phone gets 2, the laptop 3.
a: 5 + 2 = 7 | b
b: 5 + 3 = 8 | t
# Merge: but how? | The later one wins: 8. The larger one: 8 too. Right would be 10.
a>m 7 | r
&b>m 8 | r
m: 8: wrong | r
n: | r | | From the two totals alone, you can't find it out
# Everyone has their own number | Nobody writes into somebody else's. Beginning: phone 5, laptop 0.
a: phone 7, laptop 0 | b
b: phone 5, laptop 3 | t
m: . | x
n: | v | | Each one only increases its own column
# Take the larger one in each column | Phone: 7, laptop: 3.
a>m | t
&b>m | t
m: 7 + 3 = 10 | t
n: | t | | In any order, as often as you like: always the same result
# What else works? | Sets, lists, texts that several people write at once. Counting down: a second counter for minus.
n: | t | | Not everything: "there must always be at least 0" can't be guaranteed without asking
`),
table(["Structure","Question","Memory","Error"],["Bloom filter","Is it there?","about 10 bits each for 1%","false \"perhaps\", never a false no"],["HyperLogLog","How many different ones?","12 KB (Redis)","0.81% typical"],["Count-Min sketch","How often did X come?","a few KB to MB","never too low, sometimes too high"],["Merkle tree","Where's the difference?","one hash per block, plus as many again","practically none"],["CRDT","How do I merge?","one entry per device","none, but not every rule is possible"],["Geohash / quadtree","What's nearby?","normal index","edges: ask the neighbours"]),
code("Try it yourself with Redis","bash",`docker run -d --rm --name r redis:8
docker exec -it r redis-cli
PFADD monday ana ben tom ana        # ana twice
PFCOUNT monday                      # 3
PFADD tuesday ben eva
PFCOUNT monday tuesday              # 4 different people on both days
BF.RESERVE names 0.01 1000          # Bloom filter: 1% error, 1,000 entries (built in since Redis 8)
BF.ADD names ben
BF.EXISTS names ben                 # 1 = perhaps (here: yes)
BF.EXISTS names zoe                 # 0 = definitely not`),
cards(["Where is it used?","teal","Bloom: LSM databases, crawlers, \"is this name taken?\"","HyperLogLog: visitors, different IP addresses","Merkle: repairing copies, Git","CRDT: writing together, offline apps"],["When not?","red","Bills, votes, stock: they need exact numbers","With small amounts: an ordinary list is simpler"],["Good sentence","gold","\"Does the number have to be exact? If 1% is all right, 12 KB are enough.\"","Always name the error as well"])
);
ask("internals","Before a costly database question, a Bloom filter is asked. It says \"perhaps\". What do you do?",["Answer yes","Really ask the database","Answer no","Rebuild the filter"],1,"\"Perhaps\" may be wrong. Only the \"no\" is certain, and that saves the trips.");
ask("internals","Two copies of a huge table are to be compared with little data traffic. What helps?",["HyperLogLog","A Merkle tree","A load balancer","Round robin"],1,"Compare the top hash, then go down only where there's a difference.");

mod("sketch","rel",{id:"evolve",title:"Running and changing: releases, migrations, alarms",short:"Run and change",blurb:"Canary releases, moving tables without a break, finding one slow request, alarms that make sense.",
lede:"A design isn't finished when the boxes are drawn. Most faults don't come from broken hardware but from <b>our own changes</b>. A good architect always says three things too: how does it get out safely, how does it change later, and <b>how do we notice that something's wrong</b>?",
tags:["canary","feature flag","expand and contract","trace ID","SLO","burn rate"],
analogy:{icon:"🛣️",t:"Repairing the motorway while traffic flows",p:"Nobody closes the motorway for a year. First, a <b>second lane is built</b> next to it (expand). Then traffic is moved over, first one lane as a test (canary). Only when nobody uses the old one anymore is it removed (contract). At any time, you could go back."},
remember:["Every change step by step, and with a quick way back.","Database: first add, then move, and only at the end remove.","Alarm when customers feel it, not when a processor is warm."],
traps:["Renaming a column and releasing the program at the same time. For minutes, the old and the new version are running side by side.","A hundred alarms a day. Soon, nobody looks anymore."],
qc:[{q:"You want to rename a column without a break. What's the first step?",o:["Rename it","Add the new column and write to both","Delete the old one","Switch off the shop"],a:1,e:"Expand, migrate, contract. Old and new programs both work at all times."},{q:"A new version goes to 1% of the users first. What's that called?",o:["Blue/green","Canary release","Saga","Sharding"],a:1,e:"Like the canary in the mine: the small part warns the large one."}]},`
Canary: First give a new version to a few, and compare.
Blue/green: Two complete copies, and you switch from one to the other.
Feature flag: A switch in the program that turns a function on or off without a new release.
Expand and contract: Change in three steps: add, move over, remove.
Trace: The way of one request through all the services, with times.
SLO: The goal, for example 99.9% good requests in 30 days.
Error budget: What may go wrong until the goal is missed.
Burn rate: How fast the error budget is being used up. 1 = it lasts exactly 30 days.`,
{h:"Watch it happen"},
anim("The canary","Getting a new version out",`
box l 0,1.2,2.6 Load balancer | 10,000/s | v
box a 5,0.2,3.2 Version 1 | 100% | t
box? b 5,2.4,3.2 Version 2 | 0% | a
box m 9.6,1.2,2.3 Errors | v1: 0.1% | x
note n 0,3.9,11.9 All the tests are green. So send it to everybody? | | x
# To everybody at once | Version 2 has a fault that only shows with real data.
a: new one: 20% errors | r
l>a*4 | r
m: 2,000 a second | r
n: | r | | Everyone's affected, at the same time
# First 1% | Version 1 stays. 100 requests a second go to the new one.
+b
a: 99% | t
b: 1% | a
l>a*3 | t
&l>b | a
m: v1: 0.1%, v2: 20% | r
n: | g | | 20 errors a second instead of 2,000. And now you know
# Back automatically | If it's clearly worse than the old one: turn the share back to 0.
b: 0%, stopped | x
a: 100% | t
m: v1: 0.1% | t
n: | t | | It takes seconds, because nothing has to be installed
# Second attempt | 1%, 10%, 50%, 100%, with a pause for looking each time.
b: 10% | a
a: 90% | t
m: v2: 0.1% | t
b: 100% | t
a: 0%, still ready | x
n: | t | | Also compare: response time, orders per minute. Not only errors
`),
anim("Rename a column while the shop is open","Expand, migrate, contract",`
box p1 0,0.2,3 Program, old | uses "name" | b
box? p2 0,2.2,3 Program, new | | t
disk d 5,1.2,3.4 customers | name | v
box s 9.6,1.2,2.3 Step | | x
note n 0,3.7,11.9 "name" should become "full_name" | | x
# Directly | The moment it's renamed, the old program doesn't find its column anymore.
d: full_name | r
p1/d
p1: errors | r
n: | r | | When releasing, old and new always run side by side for a while
# 1: expand | Add a second column. It doesn't bother anyone.
p1: uses "name" | b
d: name, full_name (empty) | v
s: expand | a
n: | t | | Adding an empty column takes milliseconds
# 2: write to both | A new version writes both, but still reads the old one.
d: name, full_name | v
n: | t | | From now on, no new row is missing
+p2
p2: writes both | t
p2>d | t
p1>d | b
# 3: fill up | Copy the old rows. In small portions, not 10 million at once.
d: both filled | t
s: migrate | a
n: | g | | 1,000 rows, short pause, the next 1,000
# 4: read the new one | If something is wrong, back to the old one, because that's still kept up to date.
n: | t | | The old program is switched off
p1: gone | x
p2: reads full_name | t
# 5: contract | Only after a few days, when nobody uses the old one: remove it.
p2: only full_name | t
d: full_name | t
s: contract | t
n: | t | | Five small releases instead of one large one. At every point, there was a way back
`),
anim("Why did this take three seconds?","Trace, metric, log",`
box u 0,0.3,2.2 Ana | 3.1 s! | r
box a 3,0.3,2.2 Gateway | | x
box b 6,0.3,2.2 Orders | | x
box c 9,0.3,2.9 Stock | | x
box t1 0,1.9,11.9 Gateway | | x | 0
box t2 0,2.9,11.9 Orders | | x | 0
box t3 0,3.9,11.9 Stock | | x | 0
note n 0,5.3,11.9 Ana complains. 10 million requests were made today | | x
# Metrics: that something's wrong | The curve shows: the slowest 1% take 3 seconds instead of 0.3. Since 2:10 pm.
u: p99: 3 s since 2:10 pm | r
n: | g | | Cheap, for always. But they don't say where
# Trace: where | Every request gets a number at the entrance. Everyone passes it on.
n: | b | | The same number in every service
u>a id 4bf9 | b
a>b id 4bf9 | b
b>c id 4bf9 | b
a: 4bf9 | t
b: 4bf9 | t
c: 4bf9 | t
# The times, one below the other | The gateway and orders were only waiting.
t1: 3.1 s, of which 0.02 own work | g | 100
t2: 3.0 s, of which 0.1 own work | g | 97
t3: 2.9 s, own work! | r | 94
n: | r | | It's stock. Found in a minute, without guessing
# Log: why | Search for the same number in stock's log.
~ 14:12:07 4bf9 WARN query took 2871 ms: SELECT … FROM items WHERE sku = …
c: index missing | r
n: | t | | At 2:10 pm, somebody had removed an index
# In this order | Metric: is there something? Trace: where? Log: why?
c: index back | t
u: 0.2 s | t
t3: 0.1 s | t | 6
t2: 0.15 s | t | 8
t1: 0.17 s | t | 9
n: | t | | The number (trace ID) connects all three. Build it in from the first day
`),
anim("The right alarm","SLO and burn rate",`
box g 0,0.4,3.6 Goal | 99.9% in 30 days | t
box b 4.1,0.4,7.8 Error budget | 43 minutes | t | 100
box r 0,1.9,3.6 Right now | 0.05% errors | t
box p 4.1,1.9,3.6 Ana's pager | quiet | t
box t 8.2,1.9,3.7 Ticket | | x
note n 0,3.3,11.9 When should somebody be woken up at night? | | x
# Not for that | "Processor at 85%." The customers don't notice anything.
p: rings! | r
n: | r | | After the tenth time, she switches it off. Then the real alarm comes
# What may go wrong? | 0.1% of 30 days are 43 minutes. That's the budget.
p: quiet | t
b: 43 minutes | t | 100
n: | t | | 100% isn't a goal. It would forbid any change
# It's burning fast | 1.44% errors: 14.4 times as many as allowed. After two days, everything would be used up.
r: 1.44% errors | r
b: 98%: 2% gone in 1 hour | g | 98
p: wake up! | r
n: | r | | 14.4 x for an hour = 2% of the month. Worth getting up for
# It's burning slowly | 0.3% errors: three times too many. At this speed, a full budget lasts ten days.
b: 90%, falling slowly | g | 90
r: 0.3% errors | g
p: quiet | t
t: look tomorrow | g
n: | t | | Not a reason to wake anybody, but it's not to be forgotten either
# The budget's used up | No new features until it's recovered. Work on reliability instead.
r: 0.05% errors | t
b: 0 minutes | r | 0
t: repairs first | g
n: | t | | So there's no arguing between "faster!" and "safer!". The number decides
`),
table(["Way of releasing","How","Going back","Price"],["Rolling","one server after another","roll back, minutes","two versions at once"],["Blue/green","switch to a second copy","switch back, seconds","twice the servers for a while"],["Canary","1%, 10%, 50%, 100%","share to 0, seconds","needs good comparison figures"],["Feature flag","program is out, function still off","switch, seconds","tidy up old switches"],["Shadow","copy real requests, throw the answer away","nobody notices anything","double load, careful with side effects"]),
cards(["The four golden signals","teal","Latency: how long?","Traffic: how many?","Errors: how many go wrong?","Saturation: how full is it?"],["What does it cost?","gold","Servers, storage, data traffic, and people","Often the dearest: logs that nobody reads","A cost per 1,000 requests is a good figure"],["Say it at the end","blue","\"I'd release it as a canary, watch p99 and errors, and the database change goes in three steps.\"","Hardly anyone says that. It makes an impression"])
);
ask("async","Your SLO is 99.9% in 30 days. At the moment, 1.44% of the requests fail. How high is the burn rate?",["1.44","14.4","144","0.1"],1,"1.44% ÷ 0.1% = 14.4. In one hour, 2% of the month's budget is gone.");
ask("internals","Which tool tells you WHERE in a chain of ten services the time is lost?",["A metric","A distributed trace","The log of one service","A health check"],1,"The trace shows all the sections of a request one below the other.");

mod("evolve","fund",{id:"mock",title:"The design interview, played through",short:"Mock interview",blurb:"One whole interview with good and bad answers, what's scored, and twelve exercises.",
lede:"Now everything comes together. Knowing the building blocks isn't the same as <b>explaining them aloud in 45 minutes</b>. Here you see one interview from beginning to end (\"Design a chat\"), with typical mistakes and better answers. After that, there are twelve exercises, sorted by difficulty.",
tags:["requirements","deep dive","trade-off","scoring","practice plan"],
analogy:{icon:"🧑‍🍳",t:"Cooking in front of guests",p:"Nobody expects a five-course menu in 45 minutes. The guests want to see <b>how you work</b>: do you ask about allergies? Do you taste in between? What do you do when something burns? A simple dish, explained well, beats a burnt showpiece."},
remember:["First questions, then numbers, then boxes. Never the other way round.","Say every decision with a reason and a price.","The interviewer's hints are help. Take them up."],
traps:["Drawing for 30 minutes in silence.","Naming products instead of reasons: \"I'll take Kafka\" isn't an explanation."],
qc:[{q:"The first thing you do after \"Design a chat\"?",o:["Draw a load balancer","Ask questions: one-to-one or groups? How many users? Is the history kept?","Choose a database","Calculate the storage"],a:1,e:"Two to five minutes of questions. Otherwise, you may be building the wrong thing."},{q:"You don't know something. What's best?",o:["Invent something","Say it openly, and explain how you'd find out or what you assume","Change the topic","Say nothing"],a:1,e:"An honest assumption is how real work is done too."}]},`
Functional requirement: What the system should be able to do. "Send messages."
Non-functional requirement: How well it should do it. "Under 200 ms, never lose anything."
Scope: What belongs to it, and what you deliberately leave out.
Deep dive: The part of the interview in which you go into detail in one place.
Trade-off: You get one thing and pay with another.`,
{h:"Watch it happen"},
anim("\"Design a chat.\" Minutes 0 to 10","Questions and numbers",`
box i 0,0.2,3 Interviewer | Design a chat | v
box y 0,2.2,3 You | | b
box f 4.4,0.2,3.5 What? | | x
box g 8.4,0.2,3.5 How well? | | x
box z 4.4,2.2,7.5 Numbers | | x
note n 0,3.8,11.9 The question is vague on purpose | | x
# Not so good | "So, I'll take WebSockets, Kafka and Cassandra, and here's the load balancer."
y: products! | r
n: | r | | An answer to a question that nobody has asked
# Better: ask | "One-to-one or groups as well? Do we keep the history? Pictures?"
y>i groups, history, calls? | b
i>y yes, yes, no | v
y: asks | t
f: text, groups up to 100, history | t
n: | t | | And say what you leave out: calls, encryption, adverts
# How well? | "What's worse: a message late or a message lost?"
y>i | b
i>y lost! | v
g: never lost, right order, under 500 ms | t
n: | t | | This one answer decides half of the design
# Calculate roughly | 50 million users a day, 40 messages each.
z: 2 billion a day = 20,000 per second, peak 60,000 | t
n: | t | | 2 billion ÷ 100,000 seconds. Rounded, in your head
# And the space | 2 billion x 200 bytes.
z: 400 GB a day = 146 TB a year. And 10 million lines open at once | t
n: | t | | "So the open lines are the difficult part, not the space." That's what they want to hear
`),
anim("Minutes 10 to 25","The first picture has to work",`
box a 0,1.2,1.8 Ana | | b
box g1 2.6,1.2,2 Gateway 1 | holds lines | t
box s 5.4,1.2,2 Chat service | | v
disk d 5.4,2.7,2 Messages | | v
disk w 5.4,0,2 Who's where? | | g
box g2 8.2,1.2,2 Gateway 2 | holds lines | t
box b 10.9,1.2,1 Ben | | b
note n 0,4.2,11.9 Say aloud what each box is for | | x
# Follow one message | Ana writes "Hello".
a>g1 Hello | b
g1>s | t
# First save, then confirm | "Never lost" was the requirement. So save it before Ana gets her tick.
s>d Hello, no. 41 | v
d: no. 41 | t
s>g1 saved | t
g1>a one tick | t
n: | t | | Say the reason: "because losing it would be worse than being late"
# Where's Ben? | One of 200 gateways has his line. Look it up.
n: | g | | The line is open to exactly one gateway
s>w Ben? | g
w: Ben: gateway 2 | g
s>g2 | t
g2>b Hello | t
# Ben is offline | Nothing's lost. When he comes back, he asks: what's there after number 38?
w: Ben: offline | x
b: 38 | x
d>b 39, 40, 41 | v
b: 41 | t
n: | t | | And a push message. Also works after a tunnel: the same mechanism
# Check it against the list | Groups? One by one to up to 100 people. Order? Number per chat. 500 ms? Yes.
n: | t | | "Does this cover what we wanted? Then I'd go deeper into the open lines." Offer it
`),
anim("Minutes 25 to 45","Into the depths, and then it breaks",`
box i 0,0.2,3.4 Interviewer | | v
box y 0,2.2,3.4 You | | b
box k 4.6,0.2,7.3 The system | | x
box q 4.6,2.2,7.3 Your answer | | x
note n 0,3.8,11.9 Now come the uncomfortable questions | | x
# "A gateway crashes." | 50,000 people lose their line at the same moment.
i: gateway crashes? | v
k: 50,000 want to come back at once | r
y: | b
q: random delay 0 to 10 s, then fetch what's missing | t
n: | t | | You've learned it: jitter against the stampede
# "Two messages at the same time?" | Who's first in the group?
i: the order? | v
k: two servers, two clocks | r
q: one number per chat, given out in one place | t
n: | t | | "Within a chat. Across all chats, nobody needs an order." Limit the problem
# "And a group with a million people?" | That's no longer a group, it's a newsletter.
i: 1 million people? | v
k: 1 message = 1 million deliveries | r
q: don't deliver, fetch: like the stars in the feed | t
n: | t | | It's good to say: "Then I'd build it differently, because …"
# "What would you do differently?" | The question about honesty. Every design has weak points.
i: weak point? | v
k: "who's where" is the heart of it | g
q: if it fails: rebuild it from the gateways' open lines | t
n: | t | | If you name it yourself before you're asked, that's a plus
# The last two minutes | Summarise: what it can do, where it ends, what you'd measure.
i: thank you | t
q: p99 delivery time, open lines, messages not delivered | t
k: works, limits known | t
n: | t | | Not perfect. But understandable, reasoned and honest
`),
anim("What's written on the sheet","How it's scored",`
box a 0,0.2,5.6 Understood the problem | | x | 0
box b 0,1.3,5.6 Design works | | x | 0
box c 0,2.4,5.6 Depth | | x | 0
box d 0,3.5,5.6 Talking together | | x | 0
box p 6.8,0.2,5.1 Person 1 | | b
box q 6.8,2.4,5.1 Person 2 | | t
note n 0,4.8,11.9 Two people, the same question. (Every company has its own form) | | x
# Person 1 knows a lot | Names 14 products and draws 25 boxes. Doesn't ask anything.
p: 25 boxes, 0 questions | g
a: 20% | r | 20
b: 60% | g | 60
c: 40% | g | 40
d: 20% | r | 20
n: | r | | "Why Kafka?" "That's what everyone uses."
# Person 2 knows less | Seven boxes. But says for each one what it's for.
p: | x
q: 7 boxes, 9 questions | t
a: 90% | t | 90
b: 80% | t | 80
c: 60% | g | 60
d: 90% | t | 90
n: | t | | "I'm not sure here. I'd assume X, and test it with Y."
# Who gets the job? | Very often, person 2. With them, you could solve a problem together tomorrow.
q: understandable | t
n: | t | | The higher the level, the more they expect: your own lead, operation, costs, several solutions compared
# How to practise | One exercise, 45 minutes, aloud, with a recording. Then listen. It's embarrassing, and it works.
q: 12 exercises below | t
n: | t | | After each one, note: one thing that was good, one for next time
`),
table(["Exercise","The difficult place","Module"],["1. URL shortener","where do the codes come from?","case study"],["2. Shared notes (pastebin)","large texts, expiry","URL, storage"],["3. Rate limiter","counting together","limiter"],["4. News feed","stars with millions of followers","feed"],["5. Chat","open lines, order","this one"],["6. Ticket sales","everybody wants the same thing","the last seat"],["7. Video platform","converting, delivering","video"],["8. Ride-hailing","search nearby, matching","ride-hailing"],["9. Payments","never twice","payments"],["10. Web crawler","polite, seen already?","more cases"],["11. Search with suggestions","order, staying up to date","search"],["12. Writing a document together","merging without conflict","clever structures"]),
table(["Minute","What you do","A sentence for it"],["0 to 5","questions, limits","\"Let me first make sure that I'm building the right thing.\""],["5 to 10","numbers","\"That's about 20,000 a second. So one database isn't enough.\""],["10 to 15","API, data","\"These three calls are enough.\""],["15 to 25","picture, follow a request","\"I'll follow one message from beginning to end.\""],["25 to 40","depth","\"The hardest thing here is … There are two ways.\""],["40 to 45","weak points, operation","\"This would break first, and I'd notice it by …\""]),
cards(["Four weeks","teal","Week 1: beginner part, estimates every day","Week 2: building blocks, exercises 1 to 4","Week 3: exercises 5 to 9, aloud","Week 4: repeat with another person, 45 minutes each"],["If you get stuck","gold","Go back to the requirements","Follow one request through the picture","Say: \"The simplest thing that works would be …\""],["What nobody expects","blue","Product names by heart","Exact numbers","A perfect solution"])
);
ask("fund","In the interview, you're asked: \"Why not simply PostgreSQL?\" What's the best reaction?",["Defend your choice in any case","Check with your numbers: is it enough? Then say so and take the simpler one, or explain what it lacks","Change the topic","Switch immediately without a reason"],1,"It's usually a hint or a question about your reasons. Numbers help with both.");
ask("fund","50 million users a day send 40 messages each. About how many a second is that (rounded, 100,000 seconds a day)?",["2,000","20,000","200,000","2 million"],1,"2 billion ÷ 100,000 = 20,000. At peak times, about three times as many.");

into("handson",
anim("How to use the lab","Build, overload, repair",`
box a 0,0.4,2.7 1 Build | | x
box b 3.05,0.4,2.7 2 Measure | | x
box c 6.1,0.4,2.7 3 Break | | x
box d 9.15,0.4,2.7 4 Repair | | x
box r 0,2,11.9 Your small system | | x
note n 0,3.5,11.9 You only really understand a cache when you've seen it fail | | x
# Build | Small: 30 to 100 lines. A server with two addresses is enough.
a: 30 to 90 min | a
r: 1 server, 1 database | b
# Measure | How many requests a second, how fast are the slowest 1%? Write it down.
a: done | t
b: 800/s, p99 40 ms | a
r: 800/s | t
n: | t | | Without numbers beforehand, you can't see an improvement
# Break it | Twice the load. Kill a server. Make the database slow.
b: done | t
c: kill the cache | a
r: p99 4,000 ms | r
n: | r | | That's the moment you learn something
# Repair | One cure at a time: limit, time limit, second copy. Then measure again.
c: done | t
d: request coalescing | a
r: p99 60 ms, without a cache | t
d: done | t
n: | t | | And now explain it to somebody. In five sentences
`),
anim("Build a load test that doesn't lie","Open and closed",`
box t 0,1.2,2.8 Load test | | b
box s 5,1.2,2.6 Your server | 10 ms | t
box r 9.4,1.2,2.5 It says | | x
note n 0,2.8,11.9 The server will get stuck for one second in a moment | | x
# Closed: wait for the answer | Ten simulated users. Each one only asks again when they've got the answer.
t: 10 users | b
t>s*2 | b
s>t*2 | t
r: p99 10 ms | t
# The server gets stuck | The ten wait. And while they're waiting, nobody asks anything.
s: stuck for 1 s | r
...
r: 10 slow ones | g
n: | r | | In real life, 1,000 new ones would have come in this second
# Open: a fixed stream | 1,000 a second, whether the server answers or not. Like real people.
t: 1,000 a second | b
t>s*4 | b
s: stuck for 1 s | r
r: 1,000 slow ones | r
n: | t | | Only now do you see what customers would see
# Look at the right numbers | Not the average, but p50, p99 and the largest. And the error rate with it.
s: 10 ms | t
r: p50, p99, max, errors | t
n: | t | | k6 ("constant-arrival-rate") and wrk2 can do that
`));

levels([["Beginner",["zero","growth","framework","scaling","caching","databases"]],["Intermediate",["apis","consistency","messaging","services","patterns","reliability","limiter"]],["Advanced",["url","feed","morecases","contention","geo","video","pay","search"]],["Expert",["storage","distributed","sketch","evolve"]],["Practice",["mock","handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];F.forEach(x=>{if(/case studies/.test(x[1])){x[0]="8";x[1]="worked case studies, plus a mock interview";}});
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";
o.blocks.forEach(b=>(b.cards||[]).forEach(c=>{if(c.h==="How to study")c.li=["Begin with the beginner and intermediate modules","Then the eight case studies: first try for 20 minutes yourself, then watch","At the end: the mock interview and twelve exercises, aloud and with a clock"];}));}
