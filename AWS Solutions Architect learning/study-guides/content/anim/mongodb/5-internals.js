// ===== ARCHITECTURE AND INTERNALS =====   Lines with mongo> are run by content/anim/dbtest.js
mod("mongo","min",{id:"mongoarch",title:"Architecture: what's running, and what happens to a query",short:"Architecture",blurb:"mongod, mongos, config servers, the driver, and the way of a find() through the server.",
lede:"You type <code>db.orders.find()</code>, and a few milliseconds later, documents appear. In between, there's a <b>driver</b> that finds the right server, a <b>planner</b> that chooses a way, and a <b>storage engine</b> that gets the pages. Here you meet them all.",
tags:["mongod","mongos","config server","driver","connection pool","cursor","WiredTiger"],
analogy:{icon:"📇",t:"The archive of a big hospital",p:"The <b>driver</b> is the messenger who knows the building. The <b>query layer</b> is the archivist who thinks about which register to use. The <b>storage engine</b> is the assistant who runs to the shelves and keeps the most used files on the desk. With several buildings, there's a <b>porter</b> (mongos) who knows which files are where."},
remember:["mongod = the database. mongos = a porter without any data, only needed with sharding.","The driver knows all the servers, and finds the new primary by itself after a failure.","A find() doesn't deliver everything at once: first 101 documents, then portions of up to 16 MB."],
traps:["Creating a new MongoClient for every request. One per program is right: it contains the pool.","Giving only one server in the connection string. If exactly that one is down at the start, nothing works."],
qc:[{q:"Where's the data in a sharded cluster?",o:["On the mongos","On the shards. The mongos only passes on, and the config servers know the map","On the config servers","At the driver"],a:1,e:"You can start and stop a mongos at any time. It has nothing to lose."},{q:"100 pods, each with maxPoolSize 100. The database allows 5,000 connections. What can happen?",o:["Nothing","Under load, 10,000 connections are wanted, and the server refuses some","It becomes faster","The pods share a pool"],a:1,e:"The pool is per process. Work it out: pods × maxPoolSize must fit."}]},`
mongod: The database server itself.
mongos: The router in front of a sharded cluster.
Config servers: A small replica set with the map: which range is on which shard.
Driver: The library in your program that speaks to MongoDB.
Connection pool: Open connections that are used again and again.
Cursor: The bookmark in a result that's delivered in portions.
Storage engine: The part that looks after files and memory. It's called WiredTiger.`,
{h:"Watch it happen"},
anim("The driver finds its way","Connecting to a replica set",`
box p 0,1.3,2.6 Program | MongoClient | b
box d 3.4,1.3,2.8 Driver | knows: A | x
box a 8,0.1,3.8 mongo-a | secondary | v
box b 8,1.3,3.8 mongo-b | primary | t
box c 8,2.5,3.8 mongo-c | secondary | v
note n 0,3.9,11.8 mongodb://mongo-a,mongo-b/?replicaSet=rs0 | | x
# Say hello | The driver asks one of the servers from the list.
d>a hello | b
a>d rs0: a, b, c | v
d: knows: a, b, c | t
n: | t | | It learns of c, although c wasn't in the address
# Who's the boss? | It asks everyone. From now on, it asks again every 10 seconds, even if you do nothing.
d>b hello | b
b>d I'm primary | t
d>c hello | b
d: b is primary | t
# Write | Always to the primary. The connection stays open, and goes back into the pool afterwards.
p>d insertOne | b
d>b | b
b>d ok | t
# The primary falls over | Error on the connection. The driver doesn't give up at once: it looks for the new one.
b: gone | r
d: searching … | g
c: primary | t
d>c hello | b
c>d I'm primary | t
d: c is primary | t
# And your insert? | It's sent once more by itself (retryWrites). The server recognises it by its number.
d>c insertOne, no. 7 | t
c>d ok | t
n: | t | | Your program only notices a pause of some seconds. If nothing's found for 30 seconds, there's an error
`),
anim("The way of a find()","From the text to the documents",`
box q 0,1.4,2.4 find | city: Lisbon | b
box n1 3.2,0.1,2.6 Read and check | | x
box o 3.2,1.4,2.6 Planner | | x
box e 3.2,2.7,2.6 Execution | | x
box i 7,0.8,2.2 Index | city | x
box c 7,2.7,2.2 Collection | | x
disk d 10,2.7,1.8 Disk | | x
note n 0,4.2,11.8 40,000 customers. 250 live in Lisbon | | x
# What does it want? | The request is checked: valid? Allowed? Then it gets a ticket, so that not too many work at once.
q>n1 | b
n1: ok, 1 ticket | t
# Which way? | Has it seen this kind of question before? Then it takes the plan from the notebook. If not, it tries some out.
n1>o | b
o: index city | t
n: | v | | How the plans race against each other: in the chapter "The query planner"
# Step by step | First the numbers from the index, then each document from the collection.
o>e | b
e>i Lisbon | v
i: 101 places | t
e>c get them | v
c: 101 documents | t
# Not in memory? | Then the page is read from the disk. That's 100 to 1,000 times slower.
c>d missing: 3 pages | g
d>c | t
# The first portion | 101 documents. The rest only when you go on.
e>q | t
q: 101 of 250 | t
n: | t | | The server keeps a cursor. The next portion may be as large as 16 MB
# Try it | getMore happens all by itself while you're looping.
mongo> db.c.insertMany([...Array(250)].map((_, i) => ({ _id: i, city: "Lisbon" }))).acknowledged
~ true
mongo> const r = db.runCommand({ find: "c", filter: { city: "Lisbon" } }); print(r.cursor.firstBatch.length, r.cursor.id != 0)
~ 101 true
`),
anim("One city, three shards","The parts of a sharded cluster",`
box p 0,1.4,2.2 Program | | b
box r 3,1.4,2.4 mongos | porter | x
box k 3,2.8,2.4 Config servers | the map | v
box a 7.4,0.1,4.4 Shard 1 | customers A to H | x
box b 7.4,1.4,4.4 Shard 2 | customers I to Q | x
box c 7.4,2.7,4.4 Shard 3 | customers R to Z | x
note n 0,4.2,11.8 Each shard is a whole replica set with three servers | | x
# Fetch the map | The porter reads who has which range, and remembers it.
r>k map? | v
k>r A–H: 1, I–Q: 2, R–Z: 3 | v
r: has the map | t
# With the shard key | "Orders of Ivan": the porter knows at once where. One shard works, two are free.
p>r customer: Ivan | b
r>b | t
b: found | t
b>r | t
r>p | t
# Without the shard key | "All orders from yesterday": could be anywhere. Everyone has to look.
p>r date: yesterday | g
r>a | g
&r>b | g
&r>c | g
a: looking | g
b: looking | g
c: looking | g
r: puts it together | g
n: | g | | It's called scatter-gather. The slowest shard decides how long it takes
# The map changes | Something has been moved. The shard says: "Your map is out of date", and the porter gets a new one.
r>a | r
a: old version! | r
r>k | v
r: new map | t
n: | t | | Your program notices nothing of all this
`),
table(["Part","Job","How many?"],
["<code>mongod</code>","Stores data, answers questions","3 per replica set, in three zones"],
["<code>mongos</code>","Passes on to the right shard","2 or more, often one next to each application"],
["Config servers","Keep the map of a sharded cluster","A replica set of 3. Since 8.0, a shard can do it on the side (config shard)"],
["Arbiter","Only votes, has no data","Better avoid it: with w:majority, it causes trouble"],
["Driver","Pool, search for the primary, repeat","One <code>MongoClient</code> per process"]),
table(["Setting in the connection string","Default","Meaning"],
["<code>maxPoolSize</code>","100","Connections per process and server"],
["<code>minPoolSize</code>","0","Keep ready, so that the first requests aren't slow"],
["<code>maxIdleTimeMS</code>","unlimited","Close unused ones"],
["<code>serverSelectionTimeoutMS</code>","30,000","How long to look for a suitable server"],
["<code>heartbeatFrequencyMS</code>","10,000","How often to check who's who"],
["<code>retryWrites</code>, <code>retryReads</code>","true","Repeat once after a network error or failover"],
["<code>readPreference</code>","primary","From whom to read"],
["<code>w</code>","majority (from the server)","How many must confirm"],
["<code>compressors</code>","none","<code>zstd,snappy</code>: saves traffic between zones"]),
code("One client for the whole program","python",`from pymongo import MongoClient              # pip install pymongo
client = MongoClient(
    "mongodb://mongo-a,mongo-b,mongo-c/?replicaSet=rs0",
    maxPoolSize=50, serverSelectionTimeoutMS=5000, appname="shop")   # appname appears in the logs

orders = client.shop.orders                  # opens nothing yet
for o in orders.find({"city": "Lisbon"}).batch_size(500):   # portions of 500
    ...                                      # don't pause for more than 10 minutes: the cursor expires`),
cards(["One process, many threads","accent","Each connection gets a thread of its own on the server","It costs up to 1 MB of memory. 10,000 connections: up to 10 GB","Therefore: small pools"],["Collections and files","blue","Each collection and each index is a file of its own: <code>collection-7-….wt</code>, <code>index-8-….wt</code>","10,000 collections with 5 indexes each = 60,000 files. Don't make a collection per customer"]));

ask("min","Which part of a sharded cluster has no data of its own, and can be restarted at any time?",["The primary","The mongos","The config servers","A secondary"],1,"It fetches the map from the config servers when it starts.");
ask("min","A find() has 5,000 hits. How many documents does the first answer contain by default?",["All 5,000","101","1","1,000"],1,"After that, the driver fetches further portions, each up to 16 MB.");
ask("mop","A program opens a new MongoClient for each web request. What do you see on the server?",["Nothing special","Thousands of new connections a minute, with a lot of CPU for logging in","Fewer connections","Faster queries"],1,"Create one client when starting, and use it everywhere.");

mod("mongoarch","min",{id:"mongowt",title:"The storage engine WiredTiger",short:"Storage engine",blurb:"Pages, B-trees, several versions at once, checkpoints, and what happens when the cache is full.",
lede:"Under MongoDB sits <b>WiredTiger</b>. It decides what's in memory, how it gets to the disk, and why reading doesn't have to wait for writing. Most of the performance riddles of MongoDB have their answer here.",
tags:["B-tree","page","MVCC","snapshot","eviction","dirty pages","checkpoint","journal","tickets"],
analogy:{icon:"🗄️",t:"The desk and the basement",p:"The files are in the basement (<b>disk</b>), and the ones in use are on the desk (<b>cache</b>). You write on the desk. In a small notebook, you write what you've changed (<b>journal</b>). Once a minute, everything goes down to the basement neatly (<b>checkpoint</b>). If the desk is full, something has to go before you can get a new file (<b>eviction</b>)."},
remember:["The cache is 50% of (memory − 1 GB). The indexes and the documents in daily use should fit into it.","Writers don't block readers: each reader sees the state from when it started.","At 20% dirty pages, your own requests have to help with tidying up. Then everything becomes slow."],
traps:["Setting the cache to 90% of the memory. MongoDB also needs memory for connections, sorting and the file cache of Linux.","Long-running queries or transactions: the old versions must be kept for them."],
qc:[{q:"A report has been reading for 3 minutes, while orders are being changed. What does it see?",o:["A mixture","It waits until all writing has finished","A consistent state per portion: writers don't block it","An error"],a:2,e:"With read concern snapshot, even a single point in time for the whole report."},{q:"In mongostat, \"dirty\" is at 20%. What does that mean?",o:["The disk is full","The disk can't keep up with writing: your requests now have to tidy up themselves","20% of the documents are wrong","The oplog is full"],a:1,e:"Normal is below 5%. Faster disks, fewer indexes or smaller writes help."}]},`
Page: The unit in which WiredTiger reads and writes. Up to 32 KB for leaves.
B-tree: A sorted tree. A few steps from the root to the right leaf.
MVCC: Several versions of a document at the same time, so nobody waits for anybody.
Dirty page: Changed in memory, not yet written to the disk.
Eviction: Throwing pages out of the cache to make room.
Checkpoint: Everything neatly to the disk, once a minute.
History store: The place for old versions that somebody still needs.
Ticket: Permission to work in the storage engine. At most 128 for reading and 128 for writing.`,
{h:"Watch it happen"},
firstLook,
anim("Down the tree","How _id 4711 is found",`
box q 0,0.1,2.4 _id 4711 | | b
box r 4.4,0.1,3.2 Root | up to 3,000 / up to 8,000 | x
box a 1.4,1.3,3 up to 1,500 / 3,000 | | x
box b 4.6,1.3,3 up to 4,500 / 6,000 | | x
box c 7.8,1.3,3 up to 7,000 / 8,000 | | x
box l1 3,2.5,3 Leaf | 3,001 – 4,500 | x
box l2 6.2,2.5,3 Leaf | 4,501 – 6,000 | x
note n 0,3.9,11.8 A tree with sorted pages. Real trees are much wider: hundreds of branches per page | | x
# At the root | 4711 is greater than 3,000 and at most 8,000. This way, please.
q>r | b
r: 3,000 < 4711 | t
# One floor down | Up to 4,500? No. Up to 6,000? Yes.
r>b | t
b: 4,500 < 4711 | t
# The leaf | It's sorted. In the middle, left or right, left or right: there it is.
b>l2 | t
l2: 4711: found | t
n: | t | | Three pages read. With a billion documents, it would only be four or five
# In memory or not? | The upper floors are practically always in the cache. Only the leaf has to be fetched from the disk, if at all.
l2: from the disk: 0.1 ms | g
n: | g | | An SSD needs about 0.1 ms, memory 0.0001 ms
# Random numbers as an index | With UUIDs, each new entry goes into some other leaf. With an ObjectId, always into the last one.
l1: changed | r
l2: changed | r
n: | r | | Many different dirty pages, a lot of work for the disk. That's why values that go up are easier
`),
anim("Two versions at the same time","MVCC and the write conflict",`
box r 0,0.1,2.8 Report | reads | v
box w1 0,1.3,2.8 Order | sets 9 | b
box w2 0,2.5,2.8 Order 2 | sets 8 | g
box d 4.6,1.3,3 Lamp | stock: 10 | t
box v 9,0.1,2.8 Old version | | x
note n 0,3.9,11.8 Three want the same document, at the same time | | x
# The report begins | It gets a snapshot: the state of this moment.
r>d | v
d: stock: 10 | t
r: sees 10 | v
# Somebody writes | The new version is put in front of the old one. Nothing is overwritten.
w1>d 9 | b
d: stock: 9 | t
v: stock: 10 | v
n: | t | | It's a chain: 9, then 10
# The report reads once more | It follows the chain up to the version that belongs to its snapshot.
r>v | v
r: still sees 10 | t
# Two write at once | Both have seen 9, both want to change it. The first one wins.
w2>d 8 | r
w2: WriteConflict | r
n: | r | | Outside of a transaction, MongoDB repeats it by itself. Inside one, you have to
# Once more | Now with the current value.
w2: once more | g
w2>d 8 | t
d: stock: 8 | t
w2: ok | t
# Tidying up | As soon as nobody needs the old version any more, it goes.
r: finished | x
v: gone | x
n: | g | | If the report runs for hours, all the old versions have to be kept for hours: the history store grows
`),
anim("The desk is full","Eviction and dirty pages",`
box a 0,1.3,2.4 Requests | | b
box c 3.8,0.1,3.8 Cache | 60% full | t | 60
box d 3.8,1.3,3.8 Of which dirty | 3% | t | 3
box e 3.8,2.5,3.8 Tidying threads | 4, relaxed | x
disk p 9,1.3,2.6 Disk | | x
note n 0,3.9,11.8 3.2 GB of cache on a machine with 7.4 GB of memory | | x
# Everything's fine | The data that's in use fits. Hardly anything from the disk.
a>c | t
# 80% full | The tidying threads begin: pages that haven't been used for a long time go. Clean ones cost nothing.
c: 80% full | g | 80
e: working | t
n: | g | | Target 80%. It stays there: a full cache is normal, no reason for an alarm
# Many changes | From 5% dirty on, the threads write to the disk in advance.
d: 5% | g | 25
e>p write | g
e: working hard | g
# The disk can't keep up | 20% dirty, or 95% full: now your requests have to help before they may work.
d: 20% | r | 100
a: waiting | r
n: | r | | That's how a 2 ms query suddenly takes 500 ms, although it only wants to read one document
# Look at your own server | The four thresholds, in hundredths of a percent.
mongo> const c = db.serverStatus().wiredTiger.cache; for (const k in c) if (/threshold (cache full|dirty)/.test(k)) print(k.replace(/eviction threshold | multiplied.*/g, ""), c[k] / 100 + " %")
~ cache full target 80 %
~ cache full trigger 95 %
~ dirty target 5 %
~ dirty trigger 20 %
# What helps? | More memory, faster disk, fewer indexes. Every index is written along with every change.
d: 3% | t | 3
a: quick | t
e: relaxed | x
`),
table(["What","Value","Why it matters"],
["Cache","50% of (memory − 1 GB), at least 256 MB","<code>storage.wiredTiger.engineConfig.cacheSizeGB</code>"],
["Leaf page of a collection","At most 32 KB on the disk","For one document, the whole page is read"],
["Inner page, page of an index","4 KB / 16 KB","Upper floors stay in memory"],
["Compression of collections","snappy, <code>zstd</code> possible","In the test: 5.1 MB of documents became 0.8 MB"],
["Compression of indexes","Prefix: shared beginnings are stored once","Stays compressed in memory as well"],
["Journal","Written at least every 100 ms, at once for <code>j:true</code> and w:majority","A file is at most about 100 MB"],
["Checkpoint","Every 60 s","Beginning of recovery after a crash"],
["Eviction: full","Target 80%, emergency 95%","Above that, requests have to help"],
["Eviction: dirty","Target 5%, emergency 20%","The most important alarm for writing"],
["Tickets","At most 128 + 128, adjusted by itself since 7.0","A queue there means: the disk or the CPU is the bottleneck"]),
code("Look into the engine","javascript",`// Is the memory enough?
const c = db.serverStatus().wiredTiger.cache, GB = 2 ** 30
print("cache   ", (c["maximum bytes configured"] / GB).toFixed(1), "GB")
print("full    ", (100 * c["bytes currently in the cache"] / c["maximum bytes configured"]).toFixed(0), "%")
print("dirty   ", (100 * c["tracked dirty bytes in the cache"] / c["maximum bytes configured"]).toFixed(1), "%")
print("read in ", c["pages read into cache"], "pages since the start")

// How large are the indexes? They should fit into the cache
db.orders.stats({ scale: 1048576 }).indexSizes          // in MB

// Better compression for a new archive collection
db.createCollection("archive", { storageEngine: { wiredTiger: { configString: "block_compressor=zstd" } } })`),
cards(["The working set","accent","Everything that's used in, say, an hour: hot documents + the indexes for them","Does it fit into the cache? Then the size of the whole database hardly matters","1 TB of data with a working set of 20 GB runs well on 64 GB of memory"],["Deleted, and yet the file stays large","gold","The space inside the file becomes free and is used again","To give it back: <code>db.runCommand({compact: \"orders\"})</code>","Or resync a secondary: the new copy is compact"]));

ask("min","Why doesn't a long read block writing in MongoDB?",["There's only one user","Writers create a new version, and the reader goes on seeing the old one","Reads are from a copy on another server","The writes are thrown away"],1,"MVCC: multi-version concurrency control.");
ask("min","After a power cut, MongoDB starts again. From what does it restore the data?",["From the oplog alone","The last checkpoint plus the journal","A backup","From the memory"],1,"Checkpoint: at most about a minute old. The journal has the rest.");
ask("mop","A server has 64 GB of memory. How big is the WiredTiger cache by default?",["64 GB","31.5 GB","16 GB","256 MB"],1,"(64 − 1) / 2 = 31.5.");

mod("mongoscale","min",{id:"mongorepl",title:"Replication inside: oplog, terms, rollback",short:"Replication internals",blurb:"How the copies follow along, how a new primary is chosen, and when something is taken back.",
lede:"\"The primary fails, and another one takes over.\" It sounds like magic. In fact, it's <b>a list of changes, a heartbeat and a vote</b>. Here you see each step, with the real entries from the oplog.",
tags:["oplog","idempotent","heartbeat","term","election","catch-up","rollback","flow control"],
analogy:{icon:"📻",t:"The logbook of a fleet",p:"The flagship (<b>primary</b>) writes every order into the logbook (<b>oplog</b>). The other ships copy it and do the same. If the flagship is silent for 10 seconds, a captain says: \"I'll take over\", and asks for votes. The others only agree if <b>that one's logbook is at least as complete as their own</b>."},
remember:["The oplog says what was changed, in such a way that doing it twice does no harm.","No heartbeat from the primary for 10 seconds: election. Who has the majority wins.","Only what a majority had survives a failover for certain. The rest is rolled back."],
traps:["An oplog that's too small. A server that's away longer must copy everything again.","An even number of voters: 4 doesn't survive more failures than 3."],
qc:[{q:"The oplog holds 6 hours of changes. A secondary was off for 9 hours. What then?",o:["It catches up","It can't find its place any more, and has to copy everything afresh (initial sync)","It becomes primary","The oplog waits"],a:1,e:"Plan for at least 24 hours, better 72: oplogMinRetentionHours."},{q:"Why does $inc: {n: 1} appear in the oplog as n: 8, and not as +1?",o:["To save space","So that it does no harm if the entry is applied twice","Because of rounding","It's a bug"],a:1,e:"Idempotent: setting to 8 twice remains 8. Adding 1 twice would be wrong."}]},`
Oplog: The list of all changes. It's a ring: the oldest ones are overwritten.
Idempotent: Doing it twice has the same effect as doing it once.
Heartbeat: "Are you still there?", every 2 seconds from each to each.
Term: The number of the period in office. Each election counts up.
Majority commit point: Up to here, the majority has everything.
Rollback: A former primary takes back changes that nobody else had.
Initial sync: Copying a whole server from the beginning.`,
{h:"Watch it happen"},
anim("What's really in the oplog?","An update becomes an entry",`
box p 0,0.4,3 update | total + 1 | b
box a 4.2,0.4,3.2 Primary | total: 7 | t
box o 8.4,0.4,3.4 Oplog | | x
box s 4.2,2,3.2 Secondary | total: 7 | v
note n 0,3.4,11.8 db.orders.updateOne({ _id: 5 }, { $inc: { total: 1 } }) | | x
# Change and entry together | Both in one transaction of the storage engine. Either both, or neither.
p>a | b
a: total: 8 | t
a>o | t
o: _id 5: total = 8 | t
n: | t | | Not "+1", but "is 8"
# The secondary fetches | It has a question open all the time: "Anything new after 09:14:07, number 3?"
s>o after 09:14:07, 3 | v
o>s total = 8 | t
s: total: 8 | t
# Twice? | After a crash, it isn't sure and does the last ones again. No problem.
s: total = 8 again: 8 | t
n: | t | | 8 stays 8. That's exactly why it's written this way
# One command, many entries | updateMany with 10,000 documents makes 10,000 entries. That can take a secondary quite some time.
o: 10,000 entries | g
# The real thing | op: u is an update. o2 says which document, diff says what.
mongo> db.t.insertOne({ _id: 5, total: 7 }).acknowledged
~ true
mongo> db.t.updateOne({ _id: 5 }, { $inc: { total: 1 } }).modifiedCount
~ 1
mongo> const e = db.getSiblingDB("local").oplog.rs.find({ ns: db.getName() + ".t", op: "u" }).sort({ $natural: -1 }).next(); print(JSON.stringify({ op: e.op, o2: e.o2, o: e.o }))
~ {"op":"u","o2":{"_id":5},"o":{"$v":2,"diff":{"u":{"total":8}}}}
`),
anim("An election, second by second","Heartbeat, term, votes",`
box a 0,0.2,3.4 Server A | primary, term 4 | t
box b 8.4,0.2,3.4 Server B | up to 118 | v
box c 4.2,2.2,3.4 Server C | up to 120 | v
box t 0,2.2,3.2 Clock | 0 s | x | 0
note n 0,3.6,11.8 Every server asks every other one every 2 seconds: still there? | | x
# Silence | A no longer answers. B and C start to count.
a: gone | r
t: 4 s | g | 40
# 10 seconds | Enough. C is the first to run out of patience. A bit of chance is mixed in, so that they don't all start at once.
t: 10 s | r | 100
c: candidate | g
n: | g | | First a trial run: "Would you vote for me?" So nobody disturbs a healthy group for nothing
# The vote | Term 5. B checks: is C's oplog at least as complete as mine? 120 is more than 118.
c: candidate, term 5 | g
c>b vote for me? | g
b>c yes | t
n: | t | | Two out of three: majority. Each server only has one vote per term
# In office | C sees whether anyone has something newer, and catches up on it. Then it writes a first entry of term 5.
c: primary, term 5 | t
b: follows C | v
t: about 12 s | t | 0
n: | t | | If the primary is shut down properly (stepDown), it takes less than a second
# A comes back | It says: "I'm primary, term 4!" The others: "We're at 5."
a: term 4 < 5 | g
a>c | g
a: secondary | v
n: | t | | So there are never two in charge for long: the higher number wins
# The settings | Together they decide how long a failover takes.
mongo> const s = rs.conf().settings; print(s.heartbeatIntervalMillis, s.electionTimeoutMillis, s.catchUpTakeoverDelayMillis)
~ 2000 10000 30000
`),
anim("Taken back","Rollback after w: 1",`
box p 0,1.3,2.4 Shop | w: 1 | b
box a 3.8,0.1,3.6 A: primary | 118 119 | t
box b 3.8,2.5,3.6 B: secondary | 118 119 | v
box k 9,1.3,2.8 Customer | | x
note n 0,3.9,11.8 The connection between A and the others is about to break | | x
# Saved, but only with A | w: 1 means: the primary alone is enough.
p>a order 120 | b
a: 118 119 120 | g
a>p ok | t
p>k Thank you! | t
k: has a receipt | t
n: | r | | B hasn't got 120
# A is cut off | The others choose B. Life goes on there, and a different 120 is made.
a: cut off | r
b: 118 119 120' | t
# A comes back | It looks for the last common entry: 119. Everything after that is its own private history.
a>b last common one? | g
b>a 119 | v
a: takes back 120 | r
a: 118 119 120' | v
n: | r | | The order is gone. The customer has a receipt for something that doesn't exist
k: ??? | r
# Not quite gone | A puts what was taken back into a file: rollback/…/removed.….bson. Somebody has to look at it.
n: | g | | Look with: bsondump. But who does that at 3 o'clock in the morning?
# With w: majority | A only says "ok" once B or C has it, too. Then whoever's elected has it.
p: w: majority | t
n: | t | | It's been the default since MongoDB 5.0. Don't turn it off for speed
`),
sq("Majority: who waits for whom?","insertOne with w: majority",`Driver ; Primary ; Secondary B ; Secondary C
1>2 1 insertOne, w: majority | b
2! 1 document + oplog, time 120
3>2 2 anything after 119? | v
2>3 2 entry 120 | t
3! 3 writes to its journal
3>2 3 I'm at 120 | v
2! 4 2 of 3: commit point = 120
2>1 4 acknowledged | t
4>2 5 anything after 119? | v
2>4 5 entry 120 | t
1. The primary writes the document and the oplog entry in one go.
2. The secondaries have a question open all the time, so it takes only milliseconds.
3. B reports back as soon as the entry is safely in its journal.
4. Two out of three have it. Only now is the driver told, and it's only from now on that read concern majority shows it.
5. C comes along later. Nobody has to wait for the slowest.`),
table(["What","Value","Comment"],
["Members","At most 50, of which 7 may vote","3 or 5 is usual"],
["Heartbeat","2 s, no answer after 10 s","<code>settings.heartbeatIntervalMillis</code>"],
["Starting an election","10 s without a primary","<code>settings.electionTimeoutMillis</code>. Lower means quicker, but also false alarms"],
["Size of the oplog","5% of the free disk space, 990 MB to 50 GB","<code>replSetResizeOplog</code>, while running"],
["Minimum time","0 = off","<code>storage.oplogMinRetentionHours: 48</code>"],
["Applying","In parallel, up to 16 threads","Order is kept per document"],
["Flow control","From 10 s of lag on","The primary slows down writing, so that the majority keeps up"],
["priority 0 / hidden / delayed","For reports, backups, protection against mistakes","<code>secondaryDelaySecs: 3600</code>: one hour behind on purpose"]),
code("Look at replication","javascript",`rs.status().members.map(m => [m.name, m.stateStr, m.optimeDate])   // who's what, and how far?
rs.printReplicationInfo()                 // how many hours fit into the oplog?
rs.printSecondaryReplicationInfo()        // how far behind are the copies?

rs.stepDown(60)                           // hand over properly, for maintenance

// Resize the oplog without a restart: 20 GB, at least 48 hours
db.adminCommand({ replSetResizeOplog: 1, size: Double(20480), minRetentionHours: 48 })`),
cards(["Why is my secondary behind?","red","One very large updateMany","Weaker disk or less memory than the primary","An index is being built","Long reports on the secondary"],["Copying a new server","blue","<b>Initial sync</b>: copies all collections and builds all indexes. Hours for a terabyte","Quicker: start with a snapshot of the disk of another secondary","The oplog must cover this time"]));

ask("min","A secondary has oplog position 118, the candidate only 115. Does it vote for the candidate?",["Yes, always","No, the candidate's oplog must be at least as complete as its own","Only on Mondays","Yes, if the priority is higher"],1,"That's how a write confirmed by the majority is always with the winner.");
ask("min","What does a former primary do with writes that no one else has received?",["It sends them to the new primary","It rolls them back and puts them in a file","It keeps them secretly","It becomes primary again"],1,"With w: majority, nobody was told \"saved\" about them.");
ask("mop","rs.printReplicationInfo() says: oplog covers 3 hours. What do you do?",["Nothing","Make it larger: a night-time failure would otherwise mean a complete resync","Delete the oplog","Reduce the priority"],1,"replSetResizeOplog works while running.");

mod("mongorepl","min",{id:"mongotxn",title:"Concerns, clocks and transactions",short:"Consistency internals",blurb:"What read and write concern really do, how you read your own writes, and how a transaction works inside.",
lede:"\"Saved\" and \"read\" are vague words as soon as there are three copies. MongoDB lets you say exactly <b>how sure</b> you want to be. Behind that are a commit point, a shared clock, and snapshots.",
tags:["read concern","write concern","majority commit point","cluster time","causal consistency","snapshot","WriteConflict"],
analogy:{icon:"🕰️",t:"The receipt with the time",p:"You hand in a form and get a receipt with the time: 10:42. If you go to another counter, you show it. The clerk says: \"My list is from 10:40. One moment … now I'm at 10:43, please.\" So you never get an answer that's <b>older than what you did yourself</b>. That's causal consistency."},
remember:["Write concern: when does the server say \"saved\"? Read concern: how certain must be what I see?","A session carries the time along. That's how you read your own writes, even from a secondary.","A transaction sees one snapshot. If somebody else has changed the same document, one of them must start again."],
traps:["Reading from a secondary straight after writing, without a session.","Long transactions: 60 seconds is the limit, and even a few seconds hold up others."],
qc:[{q:"Read concern local on the primary shows a document. Can it disappear again?",o:["Never","Yes: if the primary fails before the majority has it","Only with an index","Only on Atlas"],a:1,e:"With read concern majority, you only see what can't be rolled back any more."},{q:"Two transactions change the same document. What happens to the second one?",o:["It waits up to an hour","It gets a WriteConflict, and withTransaction() starts it again","Both are applied","The database is locked"],a:1,e:"No waiting, so no deadlock. But the program must be able to repeat."}]},`
Write concern: How many servers must have it before "saved" is reported.
Read concern: How certain must be what I read: local, majority, snapshot, linearizable.
Cluster time: A clock that all servers pass on to each other with every message.
Causal consistency: You always see at least what you did yourself.
Session: The bracket around several commands. It carries the time.
Transaction: Several changes, all or nothing.
Two-phase commit: First everyone says "I can", then everyone does it. Needed across shards.`,
{h:"Watch it happen"},
anim("What's certain, what isn't?","The majority commit point",`
box a 0,0.1,4.2 Primary | 1 2 3 4 5 | t
box b 0,1.3,4.2 Secondary B | 1 2 3 4 | v
box c 0,2.5,4.2 Secondary C | 1 2 3 | v
box m 5.4,0.1,2.8 Commit point | 4 | a
box l 9,0.1,2.8 local | | x
box j 9,1.3,2.8 majority | | x
box z 9,2.5,2.8 linearizable | | x
note n 0,3.9,11.8 Five changes. Not everyone has all of them yet | | x
# Up to where does the majority have it? | A and B have 4, so two of three. That's the commit point.
!m
n: | v | | 5 could still disappear if A fails now
# local | "What do you have?" Quick, but 5 isn't certain.
l: sees 1–5 | g
m>l | g
# majority | Only up to the commit point. What you see here stays.
j: sees 1–4 | t
m>j | t
n: | t | | It costs no waiting: the primary simply shows a slightly older state
# linearizable | "Are you really still the boss?" It writes an empty entry and waits for the majority.
z: asks first, then 1–5 | v
a>b am I still …? | v
b>a yes | v
b: 1 2 3 4 5 | v
m: 5 | a
n: | v | | Only for single documents, and slow. For example, for a lock
# And writing? | w: 1 says "saved" at 5 at once. w: majority waits until the commit point is at 5.
j: sees 1–5 | t
n: | t | | w: majority and read concern majority together: what's confirmed is seen, and what's seen stays
`),
anim("My post has disappeared!","Causal consistency",`
box u 0,1.3,2.6 You | | b
box p 5,0.1,3.4 Primary | 10:42 | t
box s 5,2.5,3.4 Secondary | 10:40 | v
box t 9.4,1.3,2.4 Your receipt | | x
note n 0,3.9,11.8 You write a comment and load the page again. Reading is from the secondary | | x
# Without a session | You write to the primary, and read from a copy that's 2 seconds behind.
u>p comment | b
p>u saved | t
u>s show me | b
s>u no comment | r
u: Where is it? | r
n: | r | | So you write it again, and in the end it's there twice
# With a session | The answer of the primary contains the time. The driver remembers it.
u>p comment | b
p>u ok, 10:42 | t
t: 10:42 | a
u: ok | b
# Show the receipt | "Please give me an answer that's at least from 10:42."
u>s at least 10:42 | a
s: 10:40, waiting … | g
p>s | t
s: 10:42 | t
s>u with the comment | t
n: | t | | Usually only a few milliseconds of waiting
# In code | The session does it. It also needs w: majority and read concern majority.
$ with client.start_session(causal_consistency=True) as s:
$     posts.insert_one(doc, session=s)
$     posts.find_one({"_id": doc["_id"]}, session=s)     # may come from a secondary
`),
anim("Inside a transaction","Snapshot, conflict, commit",`
box a 0,0.2,3.2 Transfer 1 | | b
box b 0,2.5,3.2 Transfer 2 | | v
box x 5,0.2,3 Ana | 100 | t
box y 5,2.5,3 Ben | 50 | t
box o 9.4,1.3,2.4 Oplog | | x
note n 0,3.9,11.8 Both want to take money from Ana's account at the same time | | x
# Begin | Each gets a snapshot. Nothing's locked yet.
a: sees 100 / 50 | b
b: sees 100 / 50 | v
# The first one writes | Its change is only visible to itself for now.
a>x -30 | b
x: 100 (70 for transfer 1) | g
# The second one, too | On the same document. There's no waiting: conflict, at once.
b>x -80 | r
b: WriteConflict | r
n: | r | | Error label TransientTransactionError. It means: from the beginning again, please
# Finish the first one | Both changes get the same time and one entry in the oplog. Everything becomes visible at once.
a>y +30 | b
a>o commit | t
x: 70 | t
y: 80 | t
o: 1 entry, 2 changes | t
a: done | t
# The second one, again | New snapshot: 70. And 80 isn't there any more!
b: sees 70 / 80 | v
b: 70 < 80: aborted | g
n: | t | | Right! Without a transaction, Ana would now be at minus 10
`),
table(["Write concern","\"Saved\" means","For"],
["<code>w: 0</code>","Sent off. Nobody checks","Nothing important"],
["<code>w: 1</code>","The primary has it","Clicks, sensors. It can be rolled back"],
["<code>w: \"majority\"</code> (default)","The majority has it, in the journal","Everything that counts"],
["<code>wtimeout: 5000</code>","Report an error after 5 s. <b>The change stays anyway!</b>","So that nobody waits for ever"]),
table(["Read concern","You see","Can it be taken back?"],
["<code>local</code> (default)","The newest on this server","Yes"],
["<code>available</code>","Like local, but in a sharded cluster, maybe orphaned documents as well","Yes"],
["<code>majority</code>","What the majority has","No"],
["<code>snapshot</code>","One single point in time, also over several shards","No"],
["<code>linearizable</code>","Certainly the newest, with a check back","No"]),
code("A transaction that repeats itself","python",`from pymongo import MongoClient, WriteConcern
from pymongo.read_concern import ReadConcern

def transfer(session):
    acc = client.bank.accounts
    r = acc.update_one({"_id": "ana", "balance": {"$gte": 80}},      # condition and change in one
                       {"$inc": {"balance": -80}}, session=session)
    if r.modified_count == 0:
        raise ValueError("not enough money")                          # aborts, isn't repeated
    acc.update_one({"_id": "ben"}, {"$inc": {"balance": 80}}, session=session)

with client.start_session() as s:
    s.with_transaction(transfer,                                      # repeats after a WriteConflict
        read_concern=ReadConcern("snapshot"), write_concern=WriteConcern("majority"))`),
cards(["Limits of a transaction","red","60 seconds, then it's aborted (<code>transactionLifetimeLimitSeconds</code>)","Waits only 5 ms for a lock","Rule of thumb: at most 1,000 documents"],["Do you need one at all?","teal","One document is always changed as a whole","So: put things that belong together into one document","Example: the order with its items, the account with its reserved amount"],["Across several shards","violet","Two phases: everyone prepares, then a coordinator decides","Clearly slower","The right shard key keeps most of them on one shard"]));

ask("min","Write concern majority with wtimeout 5000 reports a timeout. What about the change?",["It was taken back","It may well be saved, and may still reach the majority","It was never sent","It's in the rollback file"],1,"The timeout only ends the waiting. So check, or repeat in a way that does no harm.");
ask("min","How does a secondary know that it's new enough for your session?",["It asks you","The driver sends the time of your last operation, and the secondary waits until it has reached it","It never knows","By the size of the oplog"],1,"The field is called afterClusterTime.");
ask("mongo","An order and its items must always fit together. What's the simplest solution?",["A transaction over two collections","One document with an array of items","Two databases","A nightly check"],1,"Changes to one document are always all or nothing.");
