mod("mongomodel","min",{id:"mongoplan",title:"The query planner: how a plan is chosen",short:"Query planner",blurb:"A race between plans, a notebook of winners, and how to read explain like an expert.",
lede:"You have five indexes. Which one does MongoDB take? It doesn't calculate for long. It lets the candidates <b>race against each other</b> for a short time, and remembers the winner. That's clever, and sometimes it's wrong. Here you see when.",
tags:["query shape","trial","works","plan cache","replanning","explain","covered query","blocking sort"],
analogy:{icon:"🏇",t:"A test drive",p:"You don't know which way to work is quicker, so you send out three friends for ten minutes. <b>Whoever has got furthest</b> wins, and from then on you take that way. If there are roadworks one day and it takes <b>ten times as long</b>, you do the test again."},
remember:["The planner lets all suitable indexes run for a short time, and compares the results.","The winner is in the plan cache, for all questions of the same shape.","In explain: keys, documents and results should be about equally many."],
traps:["Looking only at IXSCAN. An index scan that reads 500,000 keys for 10 results is a bad plan, too.","Forcing hint() for ever. When the data changes, the forced plan may be the wrong one."],
qc:[{q:"explain: nReturned 20, totalKeysExamined 20, totalDocsExamined 0. What's that?",o:["An error","A covered query: everything was in the index","A collection scan","An empty result"],a:1,e:"The quickest there is. All the fields asked for are in the index, and _id is switched off."},{q:"A query has a SORT step, and fails above 100 MB, or writes to the disk. What helps?",o:["More threads","An index that already has the order asked for","A smaller oplog","limit(0)"],a:1,e:"Equality, Sort, Range: ESR."}]},`
Query shape: The form of a question without the values: country = ?, age > ?, sorted by date.
Candidate: A plan that could work.
Works: The unit of work: one step in a plan, such as reading one key.
Plan cache: The notebook with the winners, per shape.
Replanning: Racing again, because the remembered plan suddenly takes ten times as much work.
Covered query: The answer is in the index alone.
Blocking sort: Everything must be collected and sorted before the first result comes.`,
{h:"Watch it happen"},
anim("The race","Two indexes, one question",`
box q 0,1.3,3 country PT, | age > 70, total < 20 | b
box a 4.2,0.1,4 Index country, age | | x | 0
box b 4.2,2.5,4 Index total | | x | 0
box r 9.2,1.3,2.6 Judge | | v
note n 0,3.9,11.8 20,000 customers. Both indexes could help. Which one is better? | | x
# Ready, steady … | Both start, and take turns: one step each.
q>a | b
&q>b | b
a: running | t | 40
b: running | g | 40
# When does it end? | As soon as one is finished, or has 101 results, or after 10,000 steps.
a: 667 steps: finished! | t | 100
b: 667 steps: not finished | r | 60
# Count | Both have done the same amount of work. What have they got for it?
a>r 26 results | t
b>r 13 results | g
r: score 2.04 : 1.02 | v
n: | t | | These are real numbers from a MongoDB 8.3. Finished gives one extra point, and that decides here
# Remember the winner | The next question of this shape doesn't race any more.
r: note: country, age | t
n: | v | | The shape counts, not the values. PT and 70 can be different the next time
# Do it yourself | allPlansExecution shows the losers, too.
mongo> db.o.insertMany([...Array(20000)].map((_, i) => ({ _id: i, country: ["PT", "DE", "FR"][i % 3], age: 18 + i % 60, total: i % 500 }))).acknowledged
~ true
mongo> db.o.createIndex({ country: 1, age: 1 }); db.o.createIndex({ total: 1 }); db.o.find({ country: "PT", age: { $gt: 70 }, total: { $lt: 20 } }).explain("allPlansExecution").executionStats.allPlansExecution.forEach(p => print(p.nReturned, "results,", p.totalKeysExamined, "keys, score", p.score.toFixed(2)))
~ 26 results, 666 keys, score 2.04
~ 13 results, 667 keys, score 1.02
`),
anim("The notebook is wrong","Plan cache and replanning",`
box q 0,1.3,2.6 status = ? | sorted by date | b
box c 3.8,0.1,3.6 Plan cache | empty | x
box e 3.8,2.5,3.6 Execution | | x
box s 9,1.3,2.8 Work | | x | 0
note n 0,3.9,11.8 99% of the orders are "closed", 1% are "open" | | x
# First question: open | The race is won by the index on status: 100 hits, sorted quickly.
q: status = open | b
q>c | b
c: index status, 200 works | t
c>e | t
s: 200 steps | t | 5
# Second question: closed | The same shape! So the notebook says: index status.
q: status = closed | b
q>c | b
c>e index status | g
e: reads 990,000 keys | r
s: 2,000 steps … | r | 50
# Stop! | Ten times as much work as noted down. Something's wrong. The race is held again.
s: 10 × 200: stop | r | 50
e: race | v
c: index date | t
s: 120 steps | t | 4
n: | t | | It repairs itself. But now the question "open" has the wrong plan. It goes back and forth
# What really helps | An index that fits both: first equality, then the order.
c: index status, date | t
e: reads what's needed | t
n: | t | | One good index beats a clever planner
# Look into the notebook | And empty it if you want to test.
$ db.orders.aggregate([{ $planCacheStats: {} }])
$ db.orders.getPlanCache().clear()
`),
anim("Read explain from the inside to the outside","Three bills for the same question",`
box a 0,0.1,3.6 Without an index | COLLSCAN | x
box b 0,1.3,3.6 Index on city | IXSCAN + SORT | x
box c 0,2.5,3.6 Index on city, date | IXSCAN | x
box a1 4.4,0.1,3.4 Read | | x | 0
box b1 4.4,1.3,3.4 Read | | x | 0
box c1 4.4,2.5,3.4 Read | | x | 0
box a2 8.4,0.1,3.4 Time | | x
box b2 8.4,1.3,3.4 Time | | x
box c2 8.4,2.5,3.4 Time | | x
note n 0,3.9,11.8 The 10 newest orders from Porto. There are 1,000,000 orders, 40,000 of them from Porto | | x
# Without an index | Every document is taken in hand. All of them.
a1: 1,000,000 documents | r | 100
a2: seconds | r
# Index on city | Only Porto. But then 40,000 must be fetched and sorted, just to show 10.
b1: 40,000 + sorting | g | 25
b2: around 100 ms | g
n: | g | | The word SORT in the plan is the sign: the index doesn't supply the order
# City, then date | In the index, the Porto orders are already sorted by date. Go to the end, take ten, finished.
c1: 10 keys, 10 documents | t | 2
c2: about 1 ms | t
n: | t | | Read explain from the inside to the outside: the innermost step is the first one
# The three numbers | results : keys : documents. The closer to 1 : 1 : 1, the better.
mongo> db.p.insertMany([...Array(5000)].map((_, i) => ({ city: i % 25 ? "Lisbon" : "Porto", day: i }))).acknowledged
~ true
mongo> const bill = () => { const e = db.p.find({ city: "Porto" }).sort({ day: -1 }).limit(10).explain("executionStats"); const s = e.executionStats; print(s.nReturned, ":", s.totalKeysExamined, ":", s.totalDocsExamined) }; bill(); db.p.createIndex({ city: 1 }); bill(); db.p.createIndex({ city: 1, day: 1 }); bill()
~ 10 : 0 : 5000
~ 10 : 200 : 200
~ 10 : 10 : 10
`),
table(["Step in explain","Meaning","Good or bad?"],
["<code>COLLSCAN</code>","Read everything","Bad, except in tiny collections"],
["<code>IXSCAN</code>","Go through a piece of the index","Good, if the piece is small"],
["<code>FETCH</code>","Get the document for the key","Normal. With a <code>filter</code> in it: the index is missing a field"],
["<code>SORT</code>","Collect and sort everything","Avoid it with the right index. Limit: 100 MB, then to the disk"],
["<code>PROJECTION_COVERED</code>","Answer from the index alone","Excellent"],
["<code>EXPRESS_IXSCAN</code>, <code>EXPRESS_CLUSTERED_IXSCAN</code>","Short cut for searching by _id or a unique key","Excellent"],
["<code>OR</code>, <code>SORT_MERGE</code>","Several index pieces put together","Usually good"],
["<code>SHARD_MERGE</code>","All shards were asked","The shard key was missing"]),
table(["Setting","Value","Meaning"],
["<code>internalQueryPlanEvaluationMaxResults</code>","101","The race ends with this many results"],
["<code>internalQueryPlanEvaluationWorks</code>","10,000","… or after this many steps (or 30% of the collection, if that's more)"],
["<code>planCacheSize</code>","5% of memory","For all notebooks together"],
["<code>allowDiskUseByDefault</code>","true","Large sorting goes to the disk instead of failing"],
["Number of indexes","At most 64 per collection","Each one costs with every write. Over 10: tidy up"]),
code("Find and drop what nobody uses","javascript",`// Which index has been used how often since the start?
db.orders.aggregate([{ $indexStats: {} }]).forEach(i => print(i.accesses.ops, i.name))

// Hide first, delete later: a hidden index is still kept up to date
db.orders.hideIndex("old_1")       // is something slower now? unhideIndex, and it's back at once
db.orders.dropIndex("old_1")       // after a week without complaints

// Always this plan, for all programs, without changing the code (since 8.0)
db.adminCommand({ setQuerySettings: { find: "orders", filter: { city: "" }, $db: "shop" },
                  settings: { indexHints: { ns: { db: "shop", coll: "orders" }, allowedIndexes: ["city_1_day_1"] } } })`),
cards(["ESR, with a reason","accent","<b>E</b>quality first: it narrows down to one piece","<b>S</b>ort next: this piece is then in order","<b>R</b>ange last: otherwise it would mix up the order"],["When isn't an index used?","red","<code>/porto/i</code>: capital or small letters don't matter","<code>$ne</code>, <code>$nin</code>: nearly everything matches","Another type: \"42\" isn't 42","Another collation than the index has"]));

ask("min","Two plans have done 667 steps each. One has 26 results and is finished, the other has 13. Who wins?",["The second","The first: more results for the same work, and finished","Neither, a full scan is done","Whichever has the older index"],1,"That's how the score is calculated.");
ask("min","A cached plan suddenly needs far more steps than noted. What does MongoDB do?",["Aborts with an error","Stops at ten times the noted work, and lets the plans race again","Restarts the server","Nothing"],1,"It's called replanning. If you see it often in the log, a better index is missing.");
ask("mop","You want to get rid of an index, but aren't sure. What's the safest way?",["dropIndex at once","hideIndex, watch for a while, then dropIndex","Restart the server","reIndex"],1,"A hidden index is no longer used, but still kept up to date. You can bring it back at once.");

mod("mongotxn","min",{id:"mongoshard",title:"Sharding inside: ranges, balancer, moving",short:"Sharding internals",blurb:"How the data is divided, how a range moves without anyone noticing, and how to choose the key.",
lede:"With sharding, a collection is cut up and spread over several replica sets. The cut follows <b>one key</b>, and it decides about everything. Here you see how the ranges come about, how they move, and why some keys ruin a cluster.",
tags:["shard key","range","chunk","balancer","migration","critical section","orphaned documents","hashed","zones","resharding"],
analogy:{icon:"📚",t:"An encyclopaedia in several volumes",p:"Volume 1: A to F, volume 2: G to M. The <b>key</b> is the word on the spine. If you know the word, you go straight to the right volume. If volume 1 gets too thick, one part of it is moved to a new volume, and the <b>directory</b> is changed. If you look for \"all entries with a picture\", you have to go through every volume."},
remember:["Shard as late as possible, but before the disk is half full.","A good key: many different values, evenly spread, and part of most questions.","The balancer moves ranges when a shard has 3 × 128 MB more than another one."],
traps:["A key that only ever goes up (date, ObjectId): all new documents land on the last shard.","A key with few values, such as country. You can't cut Portugal into pieces."],
qc:[{q:"The shard key is {createdAt: 1}. All shards are equally full, but one is at 100% CPU. Why?",o:["It's broken","All new documents have the highest date, so they all go to the last range","The balancer is off","Too many indexes"],a:1,e:"Solution: a hashed key, or a compound key with something like customerId in front."},{q:"What helps the question \"all orders of customer 77\" the most?",o:["Shard key {_id: \"hashed\"}","Shard key starting with customerId","Shard key {status: 1}","More mongos"],a:1,e:"Then only one shard has to work."}]},`
Shard key: The field, or fields, by which the documents are divided up.
Range (chunk): A piece of the key's values, from … to …. It belongs to exactly one shard.
Balancer: Moves ranges until all shards have about the same amount.
Jumbo chunk: A range that can't be divided, because it only has one value.
Critical section: The short moment when the responsibility changes.
Orphaned document: A leftover from moving. It's deleted later.
Hashed: A checksum is formed from the key. So neighbours are spread out.
Resharding: Changing the key later on. It copies the collection.`,
{h:"Watch it happen"},
anim("A range moves","Without the program noticing",`
box m 0,1.3,2.4 mongos | | b
box a 4,0.1,3.6 Shard 1 | has range 40–50 | t
box b 4,2.5,3.6 Shard 2 | | x
box k 9,1.3,2.8 Config servers | 40–50: shard 1 | v
note n 0,3.9,11.8 Shard 1 has 900 MB, shard 2 has 400 MB. The difference is more than 384 MB | | x
# The balancer decides | "Range 40–50 goes to shard 2." At most one move at a time per shard.
k>a give 40–50 | v
# Copy | Shard 2 gets the documents. Shard 1 goes on working as usual, for reading and writing.
a>b documents | g
b: 60% copied | g
m>a still here | b
# Copy what's changed in the meantime | During the copying, something was changed. That's sent on.
a>b changes | g
b: nearly level | g
# The critical moment | Writing to this range stops for a few milliseconds. The last changes, and then the map is changed.
a: writing: one moment | r
a>b the rest | r
a>k now shard 2! | v
k: 40–50: shard 2 | t
# The porter finds out | It asks shard 1, and gets "not me any more". It fetches the new map.
m>a 45? | b
a>m old map | r
m>k | v
m>b 45? | t
b: has 40–50 | t
n: | t | | All of that happens inside. Your program only gets the answer
# Clear up later | Shard 1 keeps the copy for a while: an old query may still be reading there.
a: deletes later | g
mongo> db.adminCommand({ getParameter: 1, orphanCleanupDelaySecs: 1 }).orphanCleanupDelaySecs
~ 3600
n: | g | | In seconds: so an hour in this version
`),
anim("Three keys, three fates","createdAt, hashed, customerId",`
box k 0,1.3,2.8 Key | | b
box a 5,0.1,3 Shard 1 | | x | 0
box b 5,1.3,3 Shard 2 | | x | 0
box c 5,2.5,3 Shard 3 | | x | 0
box q 9,1.3,2.8 Question | orders of Ana | x
note n 0,3.9,11.8 10,000 new orders a minute | | x
# createdAt | Now is always later than before. So always the last range.
k: createdAt | r
k>c 10,000 | r
c: all new ones | r | 100
q: asks all 3 | r
n: | r | | You pay for three, and one works
# _id, hashed | The checksum mixes everything up. Evenly spread, wonderful.
k: _id: hashed | g
k>a | t
&k>b | t
&k>c | t
a: 3,333 | t | 33
b: 3,333 | t | 33
c: 3,333 | t | 33
q: asks all 3 | r
n: | g | | But Ana's orders are scattered everywhere. Every question goes to all
# customerId, orderId | Ana's orders are together, and different customers are spread.
k: customerId, orderId | t
q>b only there | t
q: asks 1 | t
n: | t | | And if Ana is a giant? The second field makes it possible to cut her range as well
# Check before | MongoDB works it out from your real data.
$ db.orders.analyzeShardKey({ customerId: 1, orderId: 1 })
n: | t | | It tells you how many different values there are, how they're spread, and how your questions would run
`),
anim("Ask one, or ask all","Targeted and scatter-gather",`
box p 0,1.3,2.4 Program | | b
box m 3.4,1.3,2.4 mongos | | x
box a 7.4,0,4.4 Shard 1 | 5 ms | x
box b 7.4,1.3,4.4 Shard 2 | 5 ms | x
box c 7.4,2.6,4.4 Shard 3 | 400 ms (busy) | r
note n 0,4,11.8 One of the shards is just making a backup | | x
# With the key | Goes to shard 1 only. The slow one doesn't matter.
p>m customerId: 7 | b
m>a | t
a>m | t
m>p 6 ms | t
# Without the key | All are asked, and the answer is complete only when the last one has replied.
p>m total > 100 | g
m>a | g
&m>b | g
&m>c | r
m: waits for shard 3 | r
m>p 401 ms | r
n: | r | | With 3 shards bad, with 50 worse: one of them is always slow at the moment
# Sorted, the first 10 | Each shard gives its best 10. The porter merges them.
m: 30 in, 10 out | g
n: | g | | skip(10000) is really expensive: every shard has to deliver 10,010
# So | The questions that come most often must contain the key. Rare ones may go to all.
m: 95% to one | t
n: | t | | Watch in explain: SINGLE_SHARD is good, SHARD_MERGE means several
`),
table(["What","Value","Comment"],
["Size of a range","128 MB","<code>chunkSize</code>. Larger ones are only divided when they have to move"],
["Balancer threshold","3 × range size = 384 MB","Compared per collection, by amount of data"],
["Balancer window","Always","Limit it to the night: <code>activeWindow</code>"],
["Length of the shard key","No limit since 4.4","But short is quicker"],
["Unique index","Only if it begins with the shard key","\"unique email\" doesn't work with customerId as a key"],
["Changing a document's key value","Possible","It may then move to another shard: needs a transaction or retryWrites"],
["Transactions over several shards","Possible","Two-phase commit, clearly slower"],
["Collections without sharding","Live on their primary shard","<code>moveCollection</code> since 8.0"]),
code("Set up sharding","javascript",`sh.enableSharding("shop")                                       // not needed any more since 6.0, does no harm
db.orders.createIndex({ customerId: 1, orderId: 1 })            // the index must be there first
sh.shardCollection("shop.orders", { customerId: 1, orderId: 1 })

db.orders.getShardDistribution()                                // is it even?
sh.status()                                                     // shards, ranges, balancer

// Chosen the wrong key? Copies the collection, with a short pause for writing at the end (at most 2 s)
db.adminCommand({ reshardCollection: "shop.orders", key: { region: 1, customerId: 1 } })
// Spread quickly over new shards: the same key again with forceRedistribution (since 8.0)
db.adminCommand({ reshardCollection: "shop.orders", key: { customerId: 1, orderId: 1 }, forceRedistribution: true })

// Zones: European customers stay in Europe
sh.addShardToZone("shard-eu", "EU")
sh.updateZoneKeyRange("shop.orders", { region: "EU", customerId: MinKey }, { region: "EU", customerId: MaxKey }, "EU")`),
cards(["Do you need sharding?","gold","More memory and a better index first","Several terabytes, or more writing than one machine can do: yes","3 shards × 3 servers + 3 config servers = 12 machines"],["Resharding needs room","red","1.2 × the size of the collection must be free","All indexes are built anew","Plan for hours or days"]));

ask("min","Why does a moved range stay on the old shard for a while?",["It's a bug","A query that's already running may still be reading there","For the backup","Because deleting isn't possible"],1,"After orphanCleanupDelaySecs, the leftovers are deleted in the background.");
ask("min","During the critical section of a migration, what stops for a few milliseconds?",["The whole cluster","Writing to this one range","All reading","The config servers"],1,"That's why hardly anybody notices it.");
ask("mop","The balancer disturbs at midday. What do you do?",["Remove a shard","Set an activeWindow for the night","Delete the config servers","Turn off replication"],1,"It then only moves within this time.");

mod("mongodeep","mop",{id:"mongoconf",title:"Configuration: mongod.conf and everything around it",short:"Configuration",blurb:"A commented file for production, users and roles, Linux settings, and the size of the machine.",
lede:"An empty configuration is enough for trying out. For production, you need <b>one page of settings</b>: where the data is, who may get in, how much memory, what's logged. Here's the page, with a reason for every line.",
tags:["mongod.conf","setParameter","authorization","keyFile","bindIp","FCV","ulimit","XFS"],
analogy:{icon:"🔑",t:"The new flat",p:"Before you move in, you check: does the door <b>lock</b> (authentication)? Who has a <b>key</b> (roles)? Is the electricity enough (memory, file handles)? You only do that once, but if you forget the lock, you'll remember it for ever: thousands of open MongoDB servers have been emptied by strangers."},
remember:["authorization: enabled, bindIp only on internal addresses, TLS on. Never without.","Some settings go in the file and need a restart, others can be changed with setParameter while running.","In a container: check that the cache fits the limit of the container."],
traps:["bindIp: 0.0.0.0 without a password. It takes robots minutes to find you.","Several mongod on one machine, each with 50% of the memory as cache."],
qc:[{q:"A program only has to read and write in the database shop. Which role does it get?",o:["root","readWrite on shop","dbAdminAnyDatabase","clusterAdmin"],a:1,e:"As little as possible. Then a stolen password only opens one drawer."},{q:"You've upgraded all servers from 7.0 to 8.0. What's still missing?",o:["Nothing","setFeatureCompatibilityVersion 8.0, after a few days of watching","A new oplog","Deleting the indexes"],a:1,e:"Until then, new formats aren't used, and you can still go back."}]},`
mongod.conf: The configuration file, in YAML.
setParameter: Changes a setting while running, or in the file.
Role: A bundle of permissions, such as readWrite on one database.
Key file: The shared secret with which the servers of a replica set recognise each other.
FCV: Feature compatibility version: which formats may be used.
Profiler: Writes slow queries into a collection.
ulimit: The limit of Linux for open files and connections.`,
{h:"Watch it happen"},
anim("Three doors to the data","Network, login, role",`
box x 0,0.1,2.8 A stranger | from the internet | r
box p 0,1.3,2.8 Shop | user: shop | b
box r 0,2.5,2.8 Report | user: report | v
box n1 4,1.3,2.2 bindIp + TLS | | x
box n2 6.8,1.3,2.2 Login | SCRAM-SHA-256 | x
box n3 9.6,1.3,2.2 Role | | x
note n 0,3.9,11.8 Three doors, one after the other. Each of them must be closed | | x
# Door 1: the network | The server only listens on the internal address. The stranger doesn't even get a connection.
x/n1 | r
n1: 10.0.0.5 only | t
p>n1 | b
# Door 2: who are you? | The password itself never goes over the line. Only a proof that you know it.
n1>n2 | b
n2: shop: correct | t
n: | v | | The server stores no password either, only a salted, 15,000-fold calculated checksum
# Door 3: what may you do? | readWrite on shop. So: yes to orders, no to deleting users.
n2>n3 | b
n3: readWrite@shop | t
# The report | It gets in, too, but can only read.
r>n1 | v
n1>n2 | v
n2>n3 | v
n3: read@shop | v
n: | t | | If its password is stolen, nobody can delete anything with it
# Create the users | The first one is made before you turn on authorization, on the machine itself.
mongo> db.createUser({ user: "report", pwd: "only-for-practice", roles: [{ role: "read", db: db.getName() }] }).ok
~ 1
mongo> const u = db.getUser("report", { showCredentials: true }); print(Object.keys(u.credentials), u.credentials["SCRAM-SHA-256"].iterationCount); db.dropUser("report").ok
~ [ 'SCRAM-SHA-1', 'SCRAM-SHA-256' ] 15000
~ 1
`),
anim("Where does the memory go?","A machine with 64 GB",`
box r 0,0.1,11.8 64 GB of memory | | x
box w 0,1.4,5.6 WiredTiger cache | 31.5 GB | t
box c 5.8,1.4,2.4 Connections | 1 GB | b
box s 8.4,1.4,1.7 Sorting | up to 2 GB | g
box f 10.3,1.4,1.5 Files | the rest | v
note n 0,2.9,11.8 50% of (64 − 1). And the other half isn't "free" | | x
# The cache | Pages, unpacked and ready for use.
!w
# Connections | Each one has a thread. 1,000 connections are around 1 GB if they're all busy.
!c
# Sorting and grouping | Up to 100 MB for each step. 20 large reports at the same time: 2 GB.
!s
# The rest: the file cache of Linux | The same pages, still compressed. So this memory holds even more than the cache.
f: compressed pages | v
n: | v | | If it isn't in the cache, it's often here. That's 100 times quicker than the disk
# In a container with 8 GB | MongoDB recognises the limit of the container: 3.5 GB of cache.
r: Container: 8 GB | g
w: 3.5 GB | t
n: | g | | If it doesn't, it takes half of the whole machine, and the container is killed. So better set cacheSizeGB
# What does yours have? | The rule, checked on a real server.
mongo> const gb = db.hostInfo().system.memLimitMB / 1024, c = db.serverStatus().wiredTiger.cache["maximum bytes configured"] / 2 ** 30; print("half of (limit - 1 GB)?", Math.abs(c - (gb - 1) / 2) < 0.1)
~ half of (limit - 1 GB)? true
`),
code("/etc/mongod.conf, commented","yaml",`storage:
  dbPath: /var/lib/mongodb            # a disk of its own, XFS
  oplogMinRetentionHours: 48          # so that a server may be away for two days
  wiredTiger:
    engineConfig:
      cacheSizeGB: 24                 # only if other programs run here, or in a container

systemLog:
  destination: file
  path: /var/log/mongodb/mongod.log
  logAppend: true
  logRotate: reopen                   # works together with logrotate

net:
  port: 27017
  bindIp: localhost,10.0.0.5          # never 0.0.0.0 without a firewall
  maxIncomingConnections: 20000
  tls:
    mode: requireTLS
    certificateKeyFile: /etc/ssl/mongo.pem
    CAFile: /etc/ssl/ca.pem

security:
  authorization: enabled
  keyFile: /etc/mongo-keyfile         # chmod 400, the same on all servers. Better: x.509

replication:
  replSetName: rs0

operationProfiling:
  slowOpThresholdMs: 100              # slower than this: into the log

setParameter:
  ttlMonitorSleepSecs: 60`),
table(["Setting","Default","When do you change it?"],
["<code>cacheSizeGB</code>","50% of (memory − 1 GB)","Containers, or several programs on one machine"],
["<code>net.maxIncomingConnections</code>","1,000,000 (Linux: limited by ulimit)","Protect the server from being flooded"],
["<code>operationProfiling.slowOpThresholdMs</code>","100","50 for quick applications"],
["<code>transactionLifetimeLimitSeconds</code>","60","Rather lower than higher"],
["<code>cursorTimeoutMillis</code>","600,000 (10 min)","Rarely"],
["<code>minSnapshotHistoryWindowInSeconds</code>","300","If you want to read further into the past with atClusterTime"],
["<code>ttlMonitorSleepSecs</code>","60","TTL deletes once a minute, not to the second"],
["<code>notablescan</code>","false","true on a test server: finds missing indexes"],
["<code>defaultMaxTimeMS</code>","none","Since 8.0: a time limit for all reading"]),
table(["Around MongoDB","Value","Why"],
["File system","XFS","ext4 had pauses at checkpoints"],
["<code>nofile</code>","64,000","Each connection and each file counts"],
["<code>vm.max_map_count</code>","At least 2 × the connections","Otherwise no new threads"],
["Swap","A little, <code>vm.swappiness=1</code>","Better slow for a moment than killed"],
["Huge pages (THP)","<b>On</b> since 8.0, off before that","The new memory management likes them"],
["Read ahead","8 to 32 sectors","Random access: don't read half a megabyte for one page"],
["Clocks","chrony / NTP","Clocks that are far apart disturb the cluster time"]),
code("Change things while running","javascript",`db.adminCommand({ getParameter: 1, transactionLifetimeLimitSeconds: 1 })
db.adminCommand({ setParameter: 1, transactionLifetimeLimitSeconds: 30 })          // until the restart
db.adminCommand({ setParameter: 1, wiredTigerEngineRuntimeConfig: "cache_size=20G" })
db.adminCommand({ setClusterParameter: { defaultMaxTimeMS: { readOperations: 5000 } } })   // for the whole cluster, stays

// Upgrade, the last step: only when everything has run well for a few days
db.adminCommand({ setFeatureCompatibilityVersion: "8.0", confirm: true })`),
cards(["Checklist before going live","red","Login, TLS, internal network","3 servers in 3 zones","Backup restored once, as a test","Alarms: lag, dirty cache, disk, connections","maxPoolSize × pods calculated"],["Atlas takes over","teal","Installation, updates, backups, alarms","It's left to you: the model, the indexes, the pool, the roles, the network rules"]));

ask("mop","Three mongod run on a machine with 64 GB, all with default settings. What's the danger?",["None","Each one takes 31.5 GB of cache: together, more than there is","They share the cache","The oplog gets too large"],1,"Set cacheSizeGB for each one. Better: one per machine.");
ask("mop","Where do you set a value that's to be valid for all servers of the cluster and survive a restart?",["setParameter while running","setClusterParameter, or the same line in every mongod.conf","In the driver","In the oplog"],1,"setParameter while running only applies to this server until it restarts.");
ask("mop","TTL index: expire after 3,600 s. Some documents are still there after 3,630 s. Why?",["The index is broken","The cleaner only comes by once a minute","The clock is wrong","TTL only works on secondaries"],1,"ttlMonitorSleepSecs = 60. If there's a lot to delete, it takes even longer.");

mod("mongoconf","mop",{id:"mongoops",title:"Running MongoDB: find, back up, maintain",short:"Operations",blurb:"Hunting slow queries, indexes without interruption, backups you can restore, and maintenance in turn.",
lede:"\"The database is slow\", says the message on your phone. That can mean <b>one bad query</b>, a missing index, a full cache or a lock. With a fixed order of steps, you find it in minutes.",
tags:["currentOp","profiler","slow log","index build","mongodump","point in time","rolling maintenance","mongostat"],
analogy:{icon:"🩺",t:"In the emergency room",p:"The doctor doesn't begin with an operation. First: <b>what's happening right now</b> (currentOp)? Then: <b>what happened last night</b> (log, profiler)? Then <b>measure</b> (cache, disk, lag). And only then: one treatment, and see whether it helps."},
remember:["currentOp for now, slow log for earlier, explain for the reason.","Maintain in turn: first the secondaries, at the end the primary with stepDown.","A backup is only one when you've restored it once."],
traps:["Turning on the profiler at level 2 on a busy server. It logs every single operation.","mongodump of a terabyte. It takes hours, and drives everything useful out of the cache."],
qc:[{q:"The server's at 100% CPU. What's the first command?",o:["db.dropDatabase()","db.currentOp() with everything that's been running for more than a few seconds","rs.stepDown()","reIndex"],a:1,e:"Often it's a single query without an index, started 200 times by impatient users."},{q:"Somebody deleted a collection at 14:05. The last snapshot is from 02:00. How do you get to 14:04?",o:["Impossible","Restore the snapshot, and replay the oplog up to just before the deletion","From the secondary","With an index"],a:1,e:"Point-in-time restore. For that, the oplog must be saved continuously."}]},`
currentOp: Everything the server is working on at this moment.
Slow log: Lines with "Slow query" in the log file, from 100 ms on.
Profiler: Writes operations into the collection system.profile.
Index build: Building an index while everything goes on running.
Snapshot: A photo of the whole disk, in seconds.
Point-in-time restore: Snapshot + changes up to an exact moment.
Rolling maintenance: One server after the other, so that the service is always there.`,
{h:"Watch it happen"},
anim("Who's slowing everything down?","From the phone call to the index",`
box s 0,0.1,3.6 Server | CPU 100% | r | 100
box o 0,1.6,3.6 currentOp | | x
box l 4.6,0.1,3.4 Slow log | | x
box e 4.6,1.6,3.4 explain | | x
box i 8.8,0.1,3 Index | | x
box k 8.8,1.6,3 Customers | waiting | r
note n 0,3.1,11.8 "The shop is slow!" It's 11:42 | | x
# What's running now? | Everything that takes longer than 3 seconds. There are 180 copies of the same query!
$ db.currentOp({ active: true, secs_running: { $gt: 3 } }).inprog.map(o => [o.secs_running, o.ns, o.planSummary])
o: 180 × orders, COLLSCAN | r
n: | r | | planSummary: COLLSCAN. No index
# Since when? | The log knows: since the release at 11:30.
$ grep "Slow query" mongod.log | jq -r '.attr.ns + " " + .attr.planSummary + " " + (.attr.durationMillis|tostring)'
l: from 11:31 on | g
# Get some air | Stop the ones that are running. And they get a time limit in the program.
$ db.killOp(12345)
s: CPU 60% | g | 60
n: | g | | maxTimeMS(2000) in every query of the website. Better an error than an endless queue
# The reason | It searches by coupon. That's a new field, without an index.
e: 1,000,000 documents for 3 | r
i: { coupon: 1 } | b
$ db.orders.createIndex({ coupon: 1 })
# Breathe again | The new index is used at once, by every program.
s: CPU 15% | t | 15
o: empty | t
e: 3 : 3 : 3 | t
k: happy | t
n: | t | | The lesson: look at the plans of new queries before the release. notablescan on the test server helps
`),
anim("Building an index while the shop is open","The hybrid index build",`
box w 0,0.2,3 Orders | coming in all the time | b
box c 0,2.5,3 Collection | 50 million | x
box s 4.4,2.5,3 Sorter | 200 MB, then disk | x
box x 8.8,2.5,3 New index | | x | 0
box t 4.4,0.2,3 Table on the side | | x
box q 8.8,0.2,3 Queries | don't see it yet | x
note n 0,3.9,11.8 createIndex on a large collection in full operation | | x
# A short lock | Only for a moment at the start, to announce it.
w: a moment … | g
# Read everything and sort | In the meantime, orders go on coming in. They're noted down on the side.
c>s 50 million | v
w>t new orders | b
t: 41,000 noted | g
s: sorting | v
# Write it in order | Sorted entries, page by page. That's the quickest way to build a tree.
s>x | t
x: 90% | g | 90
# Add what was noted | In several rounds, until almost nothing's left.
t>x | t
x: 99% | g | 99
# The vote | The others in the replica set have built it as well. Only when enough report "ready" is it valid everywhere.
x: ready | t | 100
q: use it | t
t: gone | x
n: | t | | commitQuorum: all voting members by default. If one of them is down, the build waits!
`),
anim("Back to 14:04","Snapshot and oplog",`
box s 0,0.2,2.8 Snapshot | 02:00 | v
box o 3.2,0.2,5.6 Oplog, saved all the time | 02:00 … 14:30 | b
box x 9.2,0.2,2.6 14:05 | drop orders | r
box r 0,2.2,5 New server | | x | 0
box p 6.2,2.2,5.6 Production | orders is missing | r
note n 0,3.6,11.8 A script has run on the wrong database | | x
# Copies don't help | The deletion was in the oplog, so within milliseconds it was gone everywhere.
!p
n: | r | | Three copies protect against broken machines, not against people
# The photo from the night | Never onto production, but onto a new, empty server.
s>r | v
r: state 02:00 | g | 30
# Play the changes | From 02:00 on, up to just before the mistake.
o>r up to 14:04:59 | t
r: state 14:04:59 | t | 100
x: left out | x
$ mongorestore --oplogReplay --oplogLimit=1798380299:1 backup/
# Bring back only what's missing | And keep what has been added in the meantime.
r>p orders | t
p: complete | t
n: | t | | Practise it once a quarter, and note how long it takes. That's your real recovery time
`),
table(["Kind of backup","Good for","Watch out"],
["<code>mongodump</code>","Up to about 100 GB, single collections, moving to another version","Reads through everything, slow to restore since the indexes are built anew. <code>--oplog</code> for one exact point"],
["Snapshot of the disk","Large databases","Journal and data on the same disk, or <code>db.fsyncLock()</code> first"],
["Ops Manager, Atlas, Percona Backup","Point in time, sharded clusters","Run it regularly, restore it regularly"],
["Delayed secondary","Quick help after mistakes","One hour behind. It isn't a replacement for a backup"]),
table(["Number","From","Alarm at"],
["Lag of the secondaries","<code>rs.printSecondaryReplicationInfo()</code>","&gt; 10 s"],
["Oplog window","<code>rs.printReplicationInfo()</code>","&lt; 24 h"],
["Dirty cache","<code>serverStatus().wiredTiger.cache</code>","&gt; 10% for some time"],
["Queue","<code>serverStatus().globalLock.currentQueue</code>","Permanently &gt; 0"],
["Connections","<code>serverStatus().connections</code>","&gt; 80% of what's allowed"],
["Documents examined / returned","<code>metrics.queryExecutor</code> and <code>metrics.document</code>","&gt; 100 : 1"],
["Disk","Operating system","&gt; 80% full, or waiting time &gt; 10 ms"]),
code("Maintenance in turn","bash",`# For each secondary, one after the other:
mongosh --host mongo-c --eval 'db.shutdownServer()'          # writes a clean checkpoint first
#   … new version, new disk, new kernel …
systemctl start mongod
mongosh --host mongo-c --eval 'rs.status().members.map(m => m.name + " " + m.stateStr)'   # wait for SECONDARY
mongosh --host mongo-c --eval 'rs.printSecondaryReplicationInfo()'                        # wait for 0 s behind

# The primary comes last
mongosh --host mongo-a --eval 'rs.stepDown(120)'             # hands over in a second or so
mongosh --host mongo-a --eval 'db.shutdownServer()'

mongostat --host mongo-a 5        # every 5 s: inserts, queries, dirty, used, queues, connections
mongotop  --host mongo-a 5        # which collection takes the time?`),
cards(["The profiler, used with care","gold","<code>db.setProfilingLevel(1, { slowms: 50, sampleRate: 0.1 })</code>","Level 0: off. 1: slow ones. 2: everything","<code>db.system.profile.find().sort({ts: -1})</code>","It only has 1 MB, then it overwrites itself"],["Deleting a lot","red","<code>deleteMany</code> of 100 million: hours, oplog full, lag","Better: a TTL index from the start","Or a collection per month, and <code>drop()</code>"]));

ask("mop","A createIndex has been at 100% for an hour, but doesn't finish. One secondary is down. What's the connection?",["None","The build waits for all voting members (commitQuorum)","The index is too large","The primary is broken"],1,"Bring the server back, or reduce it with setIndexCommitQuorum.");
ask("mop","Why isn't a replica set a backup?",["It's too slow","A mistaken deletion is copied to all members in milliseconds","It's compressed","It has only one copy"],1,"Backups must be separate, and go back in time.");
ask("mop","In which order do you upgrade a replica set?",["Primary first","Secondaries one by one, then stepDown and the former primary, then FCV","All at once","FCV first"],1,"The service is only interrupted for the moment of the stepDown.");

ask("mongo","You always show an order together with its 5 items. How do you store that?",["Two collections and a join","The items as an array inside the order","One document per item","In a file"],1,"What's read together is stored together.");
ask("mongo","A post can have 200,000 comments. Do they belong inside the document of the post?",["Yes, always","No: a document may have at most 16 MB, and each new comment would rewrite a huge document","Yes, with an index","Only on Atlas"],1,"Keep the latest few inside, and all of them in a collection of their own.");
ask("min","What does a dirty page mean?",["It has an error","It's been changed in memory and not yet written to the data file","It's encrypted","It belongs to another shard"],1,"The journal already makes the change safe. The checkpoint, or eviction, writes the page.");
