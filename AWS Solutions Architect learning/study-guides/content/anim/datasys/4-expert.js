// ===== EXPERT =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
into("internals",
anim("Where's message 4,711,000?","Kafka on the disk",`
box q 0,1.3,2.6 Reader | from 4,711,000 | b
box a 4,0.1,3.6 000…0.log | 0 – 1,999,999 | x
box b 4,1.3,3.6 000…2000000.log | 2,000,000 – 4,699,999 | x
box c 4,2.5,3.6 000…4700000.log | from 4,700,000 | x
box i 8.6,2.5,3.2 .index | | x
note n 0,4,11.8 A partition is a folder with files. 1 GB each, by default | | x
# Which file? | The name says where it begins. So: the third one.
q>c | b
c: here! | t
n: | t | | These files are called segments. Kafka only ever appends to the newest one
# Where in the file? | The index has an entry for about every 4 KB: "4,710,950 is at byte 38,114,207".
c>i | v
i: 4,710,950: byte 38,114,207 | v
n: | v | | It's tiny and lies completely in memory
# Jump and read on | Jump to there, and read the last few forwards.
i>c jump | t
c>q | t
q: found | t
n: | t | | It takes the same time whether there's 1 GB or 1 TB
# See for yourself | There's a tool that takes a segment apart.
n: | t | | The file name is the first offset: 0 here, because the topic is new
kafka$ kafka-topics.sh $BS --create --topic seg-a --partitions 1 | tail -1
~ Created topic seg-a.
kafka$ echo "lamp" | kafka-console-producer.sh $BS --topic seg-a; kafka-dump-log.sh --files $(ls -d /tmp/*/seg-a-0 | head -1)/00000000000000000000.log --print-data-log | grep -o 'payload: .*'
~ payload: lamp
q: . | b
# Deleting | Whole files, never single messages. That's why it's so cheap.
a: older than 7 days: gone | r
n: | g | | And why old messages sometimes live longer than 7 days: the newest segment is never deleted
# Why is it so fast? | Read one after the other, in batches, and send straight from the operating system's memory to the network.
c>q straight through | t
n: | t | | It's called zero copy (sendfile). With TLS, that shortcut doesn't work: more CPU
`),
anim("Saved, and yet not in the file","WiredTiger in MongoDB",`
box w 0,1.3,2.4 Write | total: 40 | b
box c 3.8,0.1,3.6 Cache in memory | | x
disk j 3.8,2.5,3.6 Journal | | x
disk f 9,1.3,2.8 Data file | total: 20 | t
note n 0,4,11.8 The change should be quick and still survive a power cut | | x
# Two places at once | The page in memory is changed, and a short note goes into the journal.
w>c | b
&w>j | b
c: total: 40 | t
j: total = 40 | t
n: | t | | Appending a note is quick. Rebuilding the data file would be slow
# The data file knows nothing yet | It still says 20. That's all right.
n: | g | | Whoever reads gets the 40 from memory
f: total: 20 | g
# Every 60 seconds | A checkpoint: everything changed goes neatly into the data file.
c>f | t
f: total: 40 | t
j: can be tidied up | x
n: | t | | Nothing is overwritten: the new version is written next to it, and then the pointer is moved
# Power cut in between | The memory is gone. The file has the state of the last checkpoint.
n: | r | | The 40 is only in the notes now
c: empty | r
f: last checkpoint | g
j: 35 seconds of notes | t
# Rebuild | Checkpoint plus notes. After that, everything's there.
j>f replay | t
f: total: 40 | t
n: | t | | PostgreSQL does it the same way (WAL). Redis has the AOF, Elasticsearch the translog. One idea, four names
# How large is the cache? | Half of the memory minus 1 GB, at least 256 MB. In a container, check that it knows the limit.
c: 50% of (RAM - 1 GB) | v
n: | g | | If your working set no longer fits, everything is read from the disk. You notice it at once
`),
anim("One cook, 100,000 orders","The event loop in Redis",`
box a 0,0.2,2.4 Client 1 | GET a | b
box b 0,1.4,2.4 Client 2 | INCR n | b
box c 0,2.6,2.4 Client 3 | KEYS * | b
box q 3.8,1.4,2.6 Queue | | x
box r 7.6,1.4,2 One thread | | t
box t 10.2,1.4,1.6 Waiting | 0 | t
note n 0,4,11.8 Redis executes commands with one single thread. How can that be fast? | | x
# One after the other | Every command only takes about a microsecond, as everything's in memory.
a>q | b
&b>q | b
q: GET a, INCR n | b
q>r | t
r: 1 µs each | t
n: | t | | No waiting for each other, no locks. That's why INCR is always exact
# And then KEYS * | It looks at all 10 million keys. In one go.
c>q | r
q: GET, INCR, GET … | r
r: KEYS *: 4 s | r
t: everybody, 4 s | r
n: | r | | Sentinel may even think that Redis is dead, and switch over
# In small portions | SCAN gets a few at a time. In between, the others have their turn.
c: SCAN 0 | t
r: 1 µs each | t
t: 0 | t
q: . | x
redis> CONFIG GET io-threads
~ 1) "io-threads"
~ 2) "1"
n: | t | | Reading and writing on the network can have more threads. Executing remains one
# What's slow? | The slow log remembers it. The time counts without the network and without waiting.
redis> CONFIG GET slowlog-log-slower-than
~ 1) "slowlog-log-slower-than"
~ 2) "10000"
n: | t | | In microseconds: so everything over 10 ms. Then: SLOWLOG GET 10
# Small things are packed | A small hash is a compact list. If it gets large, it becomes a real table.
redis> HSET u name ana
~ (integer) 1
redis> OBJECT ENCODING u
~ "listpack"
redis> SET n 42
~ OK
redis> OBJECT ENCODING n
~ "int"
n: | t | | Up to 512 fields of at most 64 bytes, it stays compact. Many small hashes save a lot of memory
`),
anim("Written, but not to be found yet","Segments in Lucene",`
box w 0,1.3,2.2 New product | | b
box b 3.2,0.1,2.8 In memory | | x
disk t 3.2,2.5,2.8 Translog | | x
box s1 7,0.1,2.2 Segment 1 | 1000 | t
box s2 9.6,0.1,2.2 Segment 2 | 800 | t
box? s3 7,1.3,2.2 Segment 3 | 1 | t
box? s4 9.6,1.3,2.2 Segment 4 | 1801 | t
note n 0,4,11.8 Elasticsearch: saved with 201, and the search finds nothing? | | x
# Arrives | Into memory, and as a safeguard into the translog on the disk.
w>b | b
&w>t | b
b: 1 product | b
t: + 1 | t
n: | g | | Safe, but not searchable yet
# Once a second: refresh | From memory, a small, finished segment is made. Now it can be found.
+s3
b>s3 | t
b: . | x
n: | t | | "Near real time". For tests: ?refresh=wait_for. Not on every write, that's expensive
# Never changed | Update? The old one is marked as deleted, and the new one is written.
s1: 1000, 1 crossed out | g
s3: 2 | t
n: | g | | That's why deleting doesn't make anything smaller at first
# Merge | Many small ones become one large one, in the background. What's crossed out drops out.
+s4
s1>s4 | v
s1: gone | x
s2: gone | x
s3: gone | x
n: | v | | It's here that memory is really freed. It costs a lot of disk work
# Flush | Now and then, everything goes properly onto the disk, and the translog is emptied.
t: empty | x
n: | t | | For a large import: refresh_interval = -1, and back to 1s afterwards. Much quicker
`));

mod("internals","gen",{id:"trouble",title:"When it's burning: five incidents and how to put them out",short:"Incidents",blurb:"The lag grows, Redis is full, MongoDB has no connections, Elasticsearch only reads, and everyone retries at once.",
lede:"It's 3 o'clock in the morning, and the phone is ringing. At such a moment, nobody thinks up clever solutions. You need an <b>order</b>: look, stop the damage, find the cause, and only then repair it properly. Here are the five incidents that nearly everyone who runs these systems experiences at some point.",
tags:["lag","OOM","eviction","connection storm","watermark","retry storm","runbook"],
analogy:{icon:"🚒",t:"The fire brigade",p:"First they <b>look</b> where it's burning. Then they stop it <b>spreading</b>. Then they put it out. And only the next day does somebody look for the <b>cause</b>. Nobody repairs the wiring while the roof is on fire."},
remember:["What has changed? In most cases, it's the last deployment or the last configuration.","First stop the damage, then look for the cause.","An alarm must come before it hurts: at 75% full, not at 100%."],
traps:["Restarting everything at once. Then the traces are gone, and the cache is empty as well.","Deleting something in a hurry to make space."],
qc:[{q:"Consumer lag grows, but the consumers' CPU is at 5%. What's most likely?",o:["Too few partitions","They're waiting for something slow, such as a database or an external service","Kafka is broken","The network is too fast"],a:1,e:"Little CPU and slow means: waiting. More consumers would only make the slow thing slower."},{q:"Elasticsearch suddenly refuses all writes to an index, but searching works. What do you check first?",o:["The password","The disk space","The number of shards","The Kibana version"],a:1,e:"At 95% full (flood stage), the indices on this node are set to read only."}]},`
Incident: Something is broken, and people are noticing it.
Mitigate: Limit the damage, even without knowing the cause.
Watermark: A limit for how full something may be.
Eviction: Redis throws out keys to make room.
Backpressure: "Slower, I can't keep up."
Retry storm: Everyone tries again at the same time, and so everything stays down.
Runbook: Written steps for one particular incident.
Post-mortem: The calm look back, without looking for someone to blame.`,
{h:"Watch it happen"},
anim("The backlog is growing","Kafka lag",`
box k 0,1.3,2.4 Topic | 1,000/s in | b
box c 4,1.3,3 Worker | 400/s out | r
box d 8.8,1.3,3 Database | | x
box l 0,2.7,11.8 Lag | 600 more every second | g | 20
note n 0,4.1,11.8 "The mails are coming an hour late." | | x
# Look | Is more coming in than usual, or is less going out? Those are two different illnesses.
l: 2.1 million | r | 60
n: | b | | Here: normal amount in, less out than yesterday. So it's the worker
# One partition or all of them? | One: hot key or a broken message. All: something behind it is slow.
kafka$ kafka-topics.sh $BS --create --topic tr-a --partitions 2 | tail -1
~ Created topic tr-a.
kafka$ seq 6 | kafka-console-producer.sh $BS --topic tr-a; kafka-consumer-groups.sh $BS --reset-offsets --to-earliest --group tr-g --topic tr-a --execute >/dev/null 2>&1; kafka-consumer-groups.sh $BS --describe --group tr-g 2>/dev/null | awk '$2=="tr-a"{s+=$6} END{print "LAG in total:", s}'
~ LAG in total: 6
c: CPU 5% | g
n: | g | | All of them are behind, and the worker is hardly doing anything. So it's waiting
# What for? | For the database. An index was deleted yesterday, and each query takes 40 ms instead of 2.
c>d 40 ms | r
d: no index | r
n: | r | | More workers would have made it worse: even more slow queries
# Put it out | Index back. Then catch up: the backlog also has to go.
d: index back | t
c: 4,000/s out | t
c>d 2 ms | t
l: 3,000 fewer every second | t | 30
n: | t | | 2.1 million / 3,000 = 700 seconds, about 12 minutes. Say so to those who are waiting
# So that it doesn't happen again | Don't raise the alarm at "lag > 10,000", but at "older than 5 minutes".
l: small | t | 2
n: | t | | A number means nothing on its own. The age is what people notice. And check that lag stays below the storage period!
`),
anim("OOM command not allowed","Redis is full",`
box s 0,1.3,2.4 Shop | | b
box r 4,1.3,3.4 Redis | 2 GB max | t
box m 4,2.7,7.8 Memory | 70% | t | 70
box e 9,1.3,2.8 Shop says | | x
note n 0,4.1,11.8 Friday evening. The carts can't be saved any more | | x
# Full | By default, Redis then refuses every write. Reading goes on.
m: 100% | r | 100
s>r SET | r
r>s OOM | r
e: error 500 | r
redis> CONFIG GET maxmemory-policy
~ 1) "maxmemory-policy"
~ 2) "noeviction"
n: | r | | noeviction: right for a queue, wrong for a cache
# Who's taking up the space? | redis-cli --bigkeys, or MEMORY USAGE for single ones.
r: 1.4 GB: log:clicks | r
n: | r | | A list without an end that someone added on Tuesday. No TTL, no limit
# Get some air | maxmemory a bit higher, if the machine has it. That works without a restart.
m: 80% | g | 80
s>r SET | t
e: works | t
redis> CONFIG SET maxmemory 100mb
~ OK
n: | g | | Don't use DEL on the giant: that blocks. UNLINK frees the memory in the background
# Clear up | Limit the list, and give everything a TTL.
n: | t | | Only the last three stay. In real life: the last 10,000
redis> RPUSH log a b c d e
~ (integer) 5
redis> LTRIM log -3 -1
~ OK
redis> LRANGE log 0 -1
~ 1) "c"
~ 2) "d"
~ 3) "e"
r: 0.6 GB | t
m: 30% | t | 30
# Two kinds, two Redis | A cache may throw things out. Carts may not. So don't put them into the same one.
r: cache: allkeys-lru | t
e: carts: a Redis of their own | t
n: | t | | And an alarm at 75%. On the way there, you still have time
`),
anim("Too many at the door","MongoDB has run out of connections",`
box p 0,1.3,2.8 Pods | 40, pool of 100 each | b
box d 4.8,1.3,3 MongoDB | | t
box c 4.8,2.7,7 Connections | 300 | t | 10
box e 9,1.3,2.8 Shop | | t
note n 0,4.1,11.8 Lunchtime, and a new version is being rolled out | | x
# A slow query | Each request holds its connection for longer. So the pools fetch more.
d: one query without an index | r
c: 1,500 | g | 40
# It gets worse | 40 times 100 is 4,000. Each connection needs memory (up to about 1 MB) and is a thread.
c: 4,000 | r | 100
d: only managing connections | r
p>d*5 | r
e: slow, then down | r
n: | r | | Autoscaling adds pods because everything's slow. And each one brings 100 more
# Stop it | Roll back. Autoscaling off for the moment. And look at what's running.
p: 20, old version | g
mongo> typeof db.currentOp({ active: true, secs_running: { $gt: 5 } }).inprog.length
~ number
mongo> db.serverStatus().connections.current > 0
~ true
n: | g | | db.killOp(id) stops a single query. Only for your own queries, never for internal operations
# Repair | Index for the query, and smaller pools.
d: index is there | t
p: 40, pool of 20 each | t
c: 300 | t | 10
e: fast | t
$ mongodb://…/?maxPoolSize=20&waitQueueTimeoutMS=2000
n: | t | | 40 × 20 = 800. Calculate: pods (at most!) × pool must be well below what the server can take
# Better to say no | Whoever doesn't get a connection within 2 seconds gets an error, instead of waiting for ever.
n: | t | | And maxTimeMS on each query: the database stops it itself when nobody is waiting for it any more
`),
anim("Only reading now","Elasticsearch: the disk is full",`
box l 0,1.3,2.6 Logs | 200 GB a day | b
box a 4.2,0.1,3.2 Node 1 | 84% | t | 84
box b 4.2,1.3,3.2 Node 2 | 83% | t | 83
box c 4.2,2.5,3.2 Node 3 | 82% | t | 82
box h 9,1.3,2.8 Dashboard | up to date | t
note n 0,4,11.8 Somebody has switched on debug logs | | x
# From 85% | Low watermark: no new copies are put here any more.
a: 86% | g | 86
b: 87% | g | 87
c: 85% | g | 85
n: | g | | Yellow. Hardly anyone looks
# From 90% | High watermark: it tries to move shards somewhere else. But the others are full, too.
n: | r | | Now it's moving shards about as well. That makes the full disks even busier
a: 92% | r | 92
b: 91% | r | 91
c: 91% | r | 91
# From 95% | Flood stage: all indices with a shard on this node become read only.
a: 95%: read only | r | 95
l/a
h: stands still | r
n: | r | | It protects itself: a completely full disk could destroy data
es> GET /_cluster/settings?include_defaults=true&filter_path=defaults.cluster.routing.allocation.disk.watermark.low,defaults.cluster.routing.allocation.disk.watermark.high,defaults.cluster.routing.allocation.disk.watermark.flood_stage
~ {"defaults":{"cluster":{"routing":{"allocation":{"disk":{"watermark":{"flood_stage":"95%","high":"90%","low":"85%"}}}}}}}
# Get some air | Delete old log indices as a whole (after asking!), or add disk space.
a: 78% | t | 78
b: 77% | t | 77
c: 77% | t | 77
l>a | t
h: catching up | g
n: | t | | Not _delete_by_query: that first writes even more. When it's below 90%, the lock comes off by itself
# So that it doesn't happen again | ILM deletes by itself, debug off, alarm at 75%.
h: up to date | t
n: | t | | And when red: GET /_cluster/allocation/explain tells you in words why a shard isn't being placed
`),
anim("Everyone tries again","The retry storm",`
box u 0,1.3,2.4 App | 1,000/s | b
box s 3.6,1.3,2.4 Shop | 3 attempts | b
box a 7.2,1.3,2.2 Service | 3 attempts | b
box d 10,1.3,1.8 DB | | t
box l 0,2.7,11.8 Load on the database | 1,000 a second | t | 11
note n 0,4.1,11.8 The database had a hiccup for 10 seconds. And it stays down for an hour | | x
# The hiccup | Errors. The service tries it 3 times.
d: hiccup | r
a>d 3 x | r
l: 3,000 a second | g | 33
# And the shop, too | Each of its 3 attempts becomes 3 in the service.
s>a 3 x | r
a>d 9 x | r
l: 9,000 a second | r | 100
n: | r | | 3 × 3 = 9. With one more layer, it would be 27
# It can't get up again | The hiccup is long over. But with nine times the load, it falls over again and again.
d: down | r
n: | r | | The attempts are now the cause, not the cure
# Turn off the tap | Let through only a tenth. Then half. Then everything.
n: | g | | Switch off retries, or let through less at the very front. Then a little more every minute
u: 100/s through | g
d: recovering | g
l: 100 a second | t | 2
# Do it right | Only repeat in one place. With growing pauses and chance. And a budget: at most 10% extra.
s: no retries | t
a: 1 s, 2 s, 4 s + chance | t
u: 1,000/s | t
d: running | t
l: 1,100 a second at most | t | 12
n: | t | | And a circuit breaker: after many errors, don't ask at all for 30 seconds
`),
table(["You see","Look at","First aid"],["Kafka: lag grows","<code>kafka-consumer-groups --describe</code>: one partition or all?","put the cause right; more workers only if they're at 100% CPU"],["Kafka: under-replicated partitions","broker logs, disk, network","get the broker back, don't restart a second one"],["Redis: OOM","<code>INFO memory</code>, <code>--bigkeys</code>","more maxmemory, UNLINK the giant"],["Redis: slow","<code>SLOWLOG GET</code>, <code>INFO commandstats</code>","stop KEYS, large HGETALL, long Lua"],["MongoDB: slow","<code>currentOp</code>, profiler","killOp, index, roll back"],["MongoDB: secondary behind","<code>rs.printSecondaryReplicationInfo()</code>","reduce the write load, before the oplog runs out"],["Elasticsearch: red","<code>_cluster/allocation/explain</code>","node back, otherwise snapshot"],["Elasticsearch: 429","<code>_nodes/stats/thread_pool</code>","smaller bulks, pauses, fewer shards"]),
cards(["The first five minutes","red","1. Who's affected, since when?","2. What has changed? Roll it back","3. Say that you're on it","4. Only then look for the cause"],["Alarms that are worth it","gold","Kafka: age of the oldest unread message","Redis: memory over 75%, evictions, hit rate","MongoDB: replication lag, oplog window","Elasticsearch: disk over 75%, status, 429"],["Afterwards","teal","Timeline, cause, what helped","Not \"who?\", but \"how was that possible?\"","At most three tasks, with a name and a date"])
);
ask("kafka","Lag is growing on only one of 12 partitions. What's most likely?",["The whole cluster is overloaded","A hot key or a message that keeps failing","Too many consumers","The retention period is too short"],1,"If everything were slow, all the partitions would be behind.");
ask("es","A node is at 95% full. What happens by default?",["Nothing","Elasticsearch deletes old data","Indices with a shard on this node become read only","The node switches off"],2,"The flood stage. As soon as there's room again below the high watermark, the lock is taken off.");
ask("mongo","50 pods each have maxPoolSize 100. How many connections must the database be prepared for?",["100","500","5,000","50"],2,"50 × 100. And with autoscaling, count the maximum number of pods.");

mod("trouble","gen",{id:"puzzles",title:"Think it through: five tasks as in an interview",short:"Design tasks",blurb:"Counters, leaderboards, orders, chat and search: step by step from the simplest solution to the one that holds.",
lede:"In an interview, nobody asks \"What's a partition?\" They ask: \"<b>How would you build it?</b>\" The best way is always the same: start with the <b>simplest</b> solution, find out where it breaks, and only then add something. Whoever begins with four systems straight away hasn't understood the task.",
tags:["interview","trade-offs","simplest first","estimates"],
analogy:{icon:"🔧",t:"One screwdriver first",p:"A good craftsperson doesn't carry the whole workshop to the customer. They bring <b>one screwdriver</b>, look, and fetch the drill when it's really needed. And they can say <b>why</b> they need it."},
remember:["First ask how much, how fast, and how wrong it may be.","Start with one database. Say at what point it's no longer enough.","Name the price of every addition."],
traps:["Naming technologies before you've understood the task.","Answering \"exactly once\" with \"Kafka can do that\"."],
qc:[{q:"What's the best first sentence for a design task?",o:["\"I'd take Kafka\"","\"How many users are there, and what may never go wrong?\"","\"Microservices\"","\"That's easy\""],a:1,e:"The numbers and the most important promise decide everything else."},{q:"What's a good reason for a second data system?",o:["It's modern","The first one measurably can't do this one job, and we can keep the copy in step","The team wants to try it out","The other company has it as well"],a:1,e:"Each additional system also has to be monitored, updated and backed up."}]},`
Trade-off: You get something, and pay for it with something else.
Estimate: Roughly calculated: people × actions ÷ 86,400 seconds.
Bottleneck: The place that gives way first.
Hot spot: One place that gets nearly everything.
Fan-out on write: Work at the time of writing: put a copy into every mailbox.
Fan-out on read: Work at the time of reading: gather it when someone asks.`,
{h:"Watch it happen"},
anim("A million likes","The counter",`
box u 0,1.3,2.6 Viewers | | b
box r 4.4,0.1,3.2 Redis | | x
disk d 4.4,2.5,3.2 Database | | t
box z 9,1.3,2.8 Shows | | x
note n 0,4,11.8 "A video gets 50,000 likes a second. How do you count them?" | | x
# The simplest | UPDATE … SET likes = likes + 1. It's right, and enough for a long time.
u>d | b
d: likes + 1 | t
z: 1,204 | t
n: | t | | Say so: "For 100 a second, I'd leave it at that"
# Where it breaks | All 50,000 want to change the <b>same row</b>. They queue up behind its lock.
u>d*6 | r
d: one row, one queue | r
n: | r | | It isn't the amount, it's the same place. That's the hot spot
# Collect first | Count in Redis, and write the sum into the database once a second.
u>r INCR | t
r: 50,000 | t
r>d +50,000 | t
d: 1 change a second | t
z: 1,254,204 | t
redis> INCRBY likes:v7 50000
~ (integer) 50000
redis> GETDEL likes:v7
~ "50000"
n: | t | | GETDEL: read and set to zero in one go. Nothing falls through in between
# What does it cost? | If Redis falls over, up to one second of likes is missing.
r: 1 s at risk | g
n: | g | | For likes: no matter. For money: never like this
# And: nobody may like twice? | Then you need to know <b>who</b>. A set per video, or a unique key in the database.
r: SADD video:7 user | v
redis> SADD video:7 ana
~ (integer) 1
redis> SADD video:7 ana
~ (integer) 0
n: | v | | 0: already there, so don't count. That question changes the whole solution. So ask it first!
`),
anim("Your place: 48,213th","The leaderboard",`
box u 0,1.3,2.6 Player | 2,450 points | b
disk d 4.4,2.5,3.2 Database | | t
box r 4.4,0.1,3.2 Redis | | x
box z 9,1.3,2.8 Place | | x
note n 0,4,11.8 "10 million players. Everyone should see their place straight away." | | x
# The simplest | Count how many have more points.
u>d | b
d: count 48,212 | g
d>z | g
z: 48,213 | t
n: | b | | With an index, it's fine for the top 10. But for a place in the middle, it counts every row above
# Where it breaks | For someone in place 6 million, it counts 6 million. For each page view.
n: | r | | And that for each of 10 million players, all evening
d: count 5,999,999 | r
z: after 2 s | r
# A list that's always sorted | The sorted set knows the place without counting: a few dozen steps, even with 10 million.
u>r ZADD | t
r: sorted set | t
r>z | t
z: 48,213, 1 ms | t
redis> ZADD board 2450 ana 3100 ben 900 cleo
~ (integer) 3
redis> ZREVRANK board ana WITHSCORE
~ 1) (integer) 1
~ 2) "2450"
n: | t | | It counts from 0. So 1 means: second place
# What's the truth? | The points are in the database. Redis can be rebuilt from it at any time.
d: the original | t
d>r rebuild | v
n: | t | | 10 million × about 100 bytes is roughly 1 GB. It fits on one machine
# The follow-up question | "And one per country, per week, per friends' circle?"
r: board:PT:2026-W51 | v
n: | v | | A sorted set of its own for each country and week, with an expiry time. For friends: fetch their points and sort them yourself
`),
anim("Buy only once","The order",`
box u 0,1.3,2.4 Ana | presses twice | b
box s 3.4,1.3,2.4 Shop | | b
disk d 7,1.3,2.4 Database | | t
box k 10.2,1.3,1.6 Kafka | | x
note n 0,3.1,11.8 "Orders must never be lost and never be doubled." | | x
# Which promise is it? | Two: never lost <b>and</b> never doubled. The first one needs repeating, the second needs recognising.
u>s order | b
u>s order | r
s>d 2 orders | r
d: 2 orders | r
n: | r | | "Exactly once" on the network doesn't exist. What does exist: at least once, plus recognising it
# A number from the start | The app makes up a number before sending. Pressed twice: the same number.
u: number: k-81 | t
u>s k-81 | t
s>d k-81 | t
d: k-81: order 7 | t
u>s k-81 | t
s>u already there: order 7 | t
mongo> db.orders.createIndex({ key: 1 }, { unique: true })
~ key_1
mongo> db.orders.insertOne({ key: "k-81" }).acknowledged
~ true
mongo> try { db.orders.insertOne({ key: "k-81" }) } catch (e) { print(e.code) }
~ 11000
n: | t | | 11000: already there. The database checks, not your program. Then two servers are no problem either
# And the others? | Mail, warehouse, invoice. Order and event in one transaction (outbox).
d>k OrderPlaced | t
k: 1 event | t
n: | t | | Each reader remembers the number as well. So the whole chain copes with duplicates
# And the payment? | The provider also takes your number (idempotency key).
s: number to the provider, too | v
n: | v | | If the answer doesn't come: ask with the same number. Never simply charge again
# What did we leave out? | Kafka isn't necessary at first. With 5 orders a second, a table and a small sender are enough.
k: later | g
n: | t | | Saying that makes a better impression than any diagram with ten boxes
`),
anim("Who gets the message?","The group chat",`
box a 0,1.3,2.2 Ana | "Hello!" | b
box s 3.2,1.3,2.4 Chat service | | b
disk d 6.8,1.3,2 Messages | | x
box b 9.8,0.1,2 Ben | online | t
box c 9.8,1.3,2 Cleo | offline | x
box e 9.8,2.5,2 The others | | x
note n 0,3.9,11.8 "Groups of up to 200, and a few with 100,000 members." | | x
# First keep it | Save it, and then deliver it. Never the other way round.
a>s | b
s>d | t
d: no. 88 | t
s>a tick | t
n: | t | | Together by chat, sorted by number. That's exactly how you want to read it, too
# Who's connected where? | Ben hangs on server 4, Ana on server 1. Redis Pub/Sub tells all the servers.
s>b no. 88 | t
b: sees it | t
redis> PUBLISH chat:7 88
~ (integer) 0
n: | t | | 0 listeners in this test. Pub/Sub forgets at once, and here that's fine: it's already been saved
# And Cleo? | She comes back in an hour, and says: "I've got up to 85."
c: up to 85 | g
d>c 86, 87, 88 | t
c: sees everything | t
n: | t | | One number per person instead of 200 ticks. Like a bookmark in Kafka
# 100,000 members | Put it into each mailbox? 100,000 copies for one "Hello".
s>e*8 | r
e: 100,000 copies | r
n: | r | | Writing the work (fan-out on write) is good for small groups, and bad for giants
# Both ways | Small groups: deliver. Giants: save once, and everyone fetches it when they look.
e: fetch it themselves | t
s: small: deliver, large: fetch | t
n: | t | | That's exactly how the big social networks do it with celebrities
`),
anim("Do we need all four?","Growing step by step",`
box s 0,1.3,2.4 Shop | | b
disk p 3.6,1.3,2.6 PostgreSQL | everything | t
box? r 7.4,0,4.4 Redis | | x
box? e 7.4,1.3,4.4 Elasticsearch | | x
box? k 7.4,2.6,4.4 Kafka | | x
note n 0,4,11.8 "Design a shop." How many systems do you need? | | x
# Day 1: one | Orders, products, search, queue: PostgreSQL can do all of that quite well.
s>p | t
p: 5 orders a minute | t
n: | t | | One backup, one update, one alarm. That's worth a lot
# 1,000 visitors a second | The product pages are read all the time, and hardly ever change.
p: 80% busy with reading | r
+r
s>r | t
r: product pages, 60 s | t
p: 15% | t
n: | t | | First check: does an index help? Only then the cache. Price: it may be 60 seconds old
# "I can't find anything" | Typing errors, synonyms, filters with counts. Here LIKE isn't enough any more.
+e
p>e | t
e: copy of the products | t
n: | g | | Price: a copy that has to be kept in step, and three more machines
# Five teams | Mail, warehouse, fraud, reports, partners. All of them want to know about orders.
+k
p>k | t
k: orders as events | t
n: | g | | Price: a new way of thinking (twice, later, in what order?), and somebody who looks after it
# The answer | Each one came because of a <b>measured</b> problem. If you can say which, you've passed.
n: | t | | And if someone asks "Why not straight away?": because you'd be running four systems for five orders a minute
`),
table(["Asked for","First thought","Where it breaks","Then"],["Counter","UPDATE + 1","same row, thousands/s","INCR and collect"],["Ranking","ORDER BY + index","place in the middle","sorted set"],["Order","unique number","several receivers","outbox + event"],["Search","LIKE or full text in the database","typing errors, relevance, facets","Elasticsearch"],["Who's online?","column last_seen","write on every click","Redis key with TTL"],["Last 100 events","table with index","billions of rows","time series, partitions"]),
cards(["The five steps","teal","1. Ask: how much, how fast, what may never happen?","2. Estimate roughly","3. The simplest solution","4. Where does it break first?","5. One addition, with its price"],["Numbers to remember","gold","1 day: about 100,000 seconds","1 million a day: about 12 a second","At peak: 3 to 10 times as much","Memory 100 ns, SSD 100 µs, other continent 100 ms"],["Good sentences","blue","\"That depends on whether …\"","\"For this amount, … is enough. From … on, I'd …\"","\"That costs us …\"","\"I'd measure that first\""])
);
ask("choose","\"How often has this article been read?\" 20,000 a second, and a few missing are no problem. What fits?",["A transaction for each reading","INCR in Redis, and write the sums regularly to the database","A Kafka topic for each article","Count the log files every time"],1,"The hot row disappears, and the small risk is allowed by the task.");
ask("choose","In an interview, you're to design a system for 200 orders a day. What makes the best impression?",["Kafka, Redis, Elasticsearch and MongoDB","One relational database, with a reason and a statement of when it's no longer enough","A blockchain","Refusing the question"],1,"200 a day is one every 7 minutes.");

into("handson",
anim("Four boxes on your laptop","This is how you practise",`
box l 0,1.3,2.6 Your laptop | Docker | b
box k 4.4,0,3.2 Kafka | 9092 | x
box m 4.4,1.05,3.2 MongoDB | 27017 | x
box r 4.4,2.1,3.2 Redis | 6379 | x
box e 4.4,3.15,3.2 Elasticsearch | 9200 | x
box u 9.2,1.3,2.6 You | | v
note n 0,4.5,11.8 All the commands under the stages come from real databases. Yours can do the same | | x
# Start one, not all four | Redis is the smallest: ready in a second.
l>r docker run | t
r: running | t
$ docker run -d --rm --name redis -p 6379:6379 redis:8
$ docker exec -it redis redis-cli
n: | t | | --rm: when you stop it, everything's gone. Exactly right for practising
# Copy a stage | Play an animation. Stop. Type in the command yourself before you look at the answer.
n: | t | | Is the answer different? Good! Find out why
u>r INCR | v
redis> INCR visits
~ (integer) 1
# Next, MongoDB | Without a user and password, so only for practising on your own machine.
n: | g | | 127.0.0.1 in front: only your own machine can get in
l>m | t
m: running | t
$ docker run -d --rm --name mongo -p 127.0.0.1:27017:27017 mongo:8
$ docker exec -it mongo mongosh
# Then Kafka and Elasticsearch | Elasticsearch needs the most memory: plan 1 to 2 GB for it.
l>k | t
&l>e | t
k: running | t
e: running | t
$ docker run -d --rm --name kafka -p 9092:9092 apache/kafka:4.2.1
$ docker run -d --rm --name es -p 127.0.0.1:9200:9200 -e discovery.type=single-node -e xpack.security.enabled=false -e ES_JAVA_OPTS="-Xms700m -Xmx700m" docker.elastic.co/elasticsearch/elasticsearch:9.2.0
n: | t | | Security off is only for practice. 127.0.0.1 makes sure nobody else gets in
# Clear up | At the end, stop them. Nothing is left.
n: | t | | Check with: docker ps
$ docker stop redis mongo kafka es
k: | x
m: | x
r: . | x
e: . | x
`),
anim("Break it on purpose","The best exercise",`
box p 0,1.3,2.6 Writer | 1, 2, 3 … | b
box a 4.6,0.1,3 Copy A | leader | a
box b 4.6,1.3,3 Copy B | | t
box c 4.6,2.5,3 Copy C | | t
box z 9.2,1.3,2.6 Missing | 0 | t
note n 0,4,11.8 You only understand a system once you've seen it break | | x
# Write numbers | One number a second, and write down which ones were confirmed.
p>a 1, 2, 3 | b
a>b | t
&a>c | t
z: 0 | t
# Now pull the plug | docker kill, right in the middle.
a: killed | r
p/a
n: | r | | Before that, write down: how long will it take? Will something be missing? Guess first, then look
# Watch | Who becomes the new leader? How long can you not write?
b: leader | a
p>b 9, 10 … | t
n: | t | | Usually a few seconds. If your program doesn't recover by itself, you've found a fault
# Count | Are all the confirmed numbers there?
z: 0 | t
n: | t | | With acks=all or w: majority: yes. Now the same again with acks=1
# And again with 1 | Pull the plug at the right moment, and one is missing.
z: no. 14! | r
n: | r | | Nobody reported an error. Once you've seen that, you'll never forget the setting again
# Write it down | What did you expect, what happened? Three lines are enough.
z: understood | t
n: | t | | In companies, this is called a game day or chaos engineering
`));

levels([["Beginner",["zero","choose","kafka","mongo","redis","elastic"]],["Intermediate",["copies","kafkasafe","kafkacode","mongomodel","mongoscale","cachepat","redisprod","elasticops"]],["Advanced",["kafkatopo","kafkastrat","kafkaeco","mongodeep","redisdeep","elasticdeep","relevance","sync"]],["Expert",["internals","trouble","puzzles"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[3]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
