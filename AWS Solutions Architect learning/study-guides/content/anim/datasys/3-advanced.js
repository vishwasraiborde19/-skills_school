// ===== ADVANCED =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
into("kafkatopo",
anim("Three rooms, three brokers","How a cluster is spread out",`
zone a 0,0.2,3.8,3.2 Zone A | | b
zone b 4,0.2,3.8,3.2 Zone B | | v
zone c 8,0.2,3.8,3.2 Zone C | | g
box l 0.3,1,3.2 P0 | | x
box m 4.3,1,3.2 P0 | | x
box n1 8.3,1,3.2 P0 | | x
box x1 0.3,2.2,3.2 Controller 1 | | x
box x2 4.3,2.2,3.2 Controller 2 | | x
box x3 8.3,2.2,3.2 Controller 3 | | x
note n 0,3.9,11.8 One topic, one partition, three copies. Where do they go? | | x
# One in each room | broker.rack tells Kafka which zone a broker is in. It spreads the copies out itself.
l: leader | a
m: copy | t
n1: copy | t
n: | t | | Without broker.rack, all three could end up in the same room
# The controllers | They keep the list: who's leading which partition? One is active, the others copy.
x1: active | v
x2: copies | x
x3: copies | x
x1>x2 list | v
n: | v | | Up to version 3, ZooKeeper did that. Since 4.0, only KRaft exists
# Zone A goes dark | Broker and controller gone. First, a new controller is elected: 2 of 3 are still there.
a: | r
l: gone | r
x1: gone | r
x2: active | v
x2>x3 I'm the boss | v
n: | g | | A majority of the controllers must remain. That's why there are three or five
# Then the partitions | The new controller makes a copy from the list the leader.
x2>m you're leading | v
m: leader | a
n: | t | | A few seconds. The producers get an error, ask who's leading now, and go on
# Who pays for all that? | Every message goes through two zone borders. In the cloud, that costs money.
m>n1 copy | g
n: | g | | Reading in your own zone helps: client.rack and the replica selector
`),
anim("How does a client find its broker?","Bootstrap and advertised listeners",`
box c 0,1.3,2.6 Program | | b
box b1 5,0,3 Broker 1 | | t
box b2 5,1.3,3 Broker 2 | leads P0 | a
box b3 5,2.6,3 Broker 3 | | t
box m 9.2,1.3,2.6 Address list | | x
note n 0,4,11.8 The most common "it won't connect" fault with Kafka | | x
# Knock | bootstrap.servers is only the first door. Any broker will do.
c>b1 who's leading P0? | b
# The answer is an address | Broker 1 says: "Broker 2, reachable at …". This text is in <b>advertised.listeners</b>.
b1>c b2:9092 | t
m: P0: b2:9092 | t
# Go there directly | From now on, the client talks to broker 2 without going through anyone.
c>b2 order | t
n: | t | | No load balancer in between: the client must reach every single broker
# The classic with Docker | The answer is "localhost:9092". For your program, localhost is itself!
m: P0: localhost:9092 | r
b1>c localhost:9092 | r
c: looks in the wrong place | r
n: | r | | The first contact works, and then it hangs. That's how you recognise it
# Two doors | One for inside the Docker network, one for outside. Each with an address that's right for that side.
m: inside: kafka:9092, outside: localhost:29092 | t
c: found it | t
$ advertised.listeners=IN://kafka:9092,OUT://localhost:29092
n: | t | | Remember: it's the client that has to understand the advertised address, not the broker
`),
anim("How many may fail?","Count it through",`
box b1 0,0.3,2.1 Broker 1 | | t
box b2 2.4,0.3,2.1 Broker 2 | | t
box b3 4.8,0.3,2.1 Broker 3 | | t
box w 7.6,0.3,4.2 Write | works | t
box r 7.6,1.5,4.2 Read | works | t
box i 0,1.5,6.9 In step (ISR) | 3 | t
note n 0,3,11.8 Three copies, min.insync.replicas = 2, acks = all | | x
# One broker is gone | Two are still in step. Everything goes on.
b1: gone | r
i: 2 | g
n: | t | | Even during an update, when you restart one after the other
# A second one | Only one left. Reading still works, writing is refused.
b2: gone | r
i: 1 | r
w: refused | r
n: | g | | Rather no new orders than ones that may disappear
# The third one | Now nothing works. But the data is on the disks.
n: | r | | Nobody can read or write now. But nothing's been deleted
b3: gone | r
i: 0 | r
r: stopped | r
# Who may come back first? | If the one that comes back is an old one with gaps: wait, or lose something?
b1: back, 200 behind | g
n: | r | | unclean.leader.election.enable=false (default): wait for one that has everything
# The formula | Losses that you don't notice when writing: copies minus min.insync. Here 3 - 2 = 1.
b1: caught up | t
b2: back | t
b3: back | t
i: 3 | t
w: works | t
r: works | t
n: | t | | Copies 3 and min 3? Then even a single restart stops all writing
`));

into("kafkastrat",
anim("One customer buys everything","The hot partition",`
box p 0,1.3,2.6 Orders | key: shop | b
box a 4.6,0.1,7.2 Partition 0 | | x | 0
box b 4.6,1.3,7.2 Partition 1 | | x | 0
box c 4.6,2.5,7.2 Partition 2 | | x | 0
note n 0,4,11.8 A marketplace with 5,000 shops. The key is the shop | | x
# Looks fair | Thousands of keys, nicely spread.
p>a | b
&p>b | b
&p>c | b
a: 33% | t | 33
b: 34% | t | 34
c: 33% | t | 33
# Until a giant comes | One shop makes 70% of all the orders. One key, so one partition.
p>b*6 giant shop | r
a: 15% | x | 15
b: 70% | r | 70
c: 15% | x | 15
n: | r | | More partitions or workers are no help: this one key stays in one piece
# A finer key | Does the order really have to be right for the whole shop? For one <b>order</b> is enough.
p: key: order | t
p>a | t
&p>b | t
&p>c | t
a: 33% | t | 33
b: 34% | t | 34
c: 33% | t | 33
n: | t | | First ask: for whom must the order be right? Often less than you think
# Or: only split up the giant | shop-1#0 to shop-1#7. The order is then right only within each eighth.
p: key: shop#0…7 | g
n: | g | | Then somebody has to put it together again behind it. So only if there's no other way
`),
anim("Everybody stop!","Rebalancing, old and new",`
box a 0,0.2,3.6 Worker 1 | P0, P1 | t
box b 4.1,0.2,3.6 Worker 2 | P2, P3 | t
box? c 8.2,0.2,3.6 Worker 3 | | x
box z 0,1.8,11.8 Processing | 100% | t | 100
note n 0,3.3,11.8 Two workers, four partitions. A third one is started | | x
# The old way | Everyone gives everything back. Then it's shared out again.
+c
a: nothing | r
b: nothing | r
z: 0%, for seconds | r | 0
n: | r | | "Stop the world". With every update, with every restart
# Then it goes on | Although hardly anything has changed.
n: | g | | A few seconds for nothing. With 100 workers, it can take minutes
a: P0, P1 | t
b: P2 | t
c: P3 | t
z: 100% | t | 100
# Cooperative | Only what really moves is given back: P3. Everyone else goes on working.
b: P2 (gives back P3) | g
a: P0, P1, carries on | t
z: 75% for a moment | g | 75
$ partition.assignment.strategy=cooperative-sticky
n: | t | | "Sticky": keep what you have, if possible
# The newest way | With group.protocol=consumer (Kafka 4), the broker shares out, and each one gets its change on its own.
c: P3 | t
b: P2 | t
z: 100% | t | 100
n: | t | | KIP-848. No waiting for the slowest one in the group any more
# For planned restarts | A fixed name for each worker. If it's back within 45 seconds, nothing is shared out.
a: group.instance.id = w1 | v
n: | v | | Static membership. Ideal for Kubernetes StatefulSets
`),
anim("Frankfurt is gone","Two clusters in two regions",`
box p 0,1.3,2.4 Shop | | b
zone z1 3.4,0.1,3.8,3 Frankfurt | | b
zone z2 8,0.1,3.8,3 Dublin | | v
box a 3.7,1.2,3.2 Cluster A | orders: 1,000 | t
box b 8.3,1.2,3.2 Cluster B | copy: 990 | t
note n 0,3.6,11.8 A whole region can fail. It's rare, but it happens | | x
# Copy continuously | MirrorMaker 2 reads in A and writes in B. Always a moment behind.
p>a | b
a>b copy | t
n: | t | | Like any follower: the gap is the distance, plus a bit
# The region is gone | 10 orders hadn't made it across yet. That's your RPO.
n: | r | | 10 orders exist only in Frankfurt
z1: | r
a: unreachable | r
p/a
n: | r | | "At most 10 seconds of orders": can the business live with that? Ask beforehand
# Switch over | The programs now point to B. The bookmarks have to fit, too: offsets are different there!
p>b | t
b: leads | a
n: | g | | MirrorMaker translates the bookmarks. Expect a few messages twice
# Frankfurt is back | A has 10 orders that B doesn't know. And B has 500 new ones.
z1: | b
a: 10 on its own | r
b>a copy back | v
n: | r | | Coming back is harder than leaving. Write it down and practise it
# Without loss? | One cluster over three sites that are close to each other: under about 10 ms apart, say.
a: stretched cluster | v
b: the same cluster | v
n: | v | | Then acks=all waits for the other site. RPO 0, but every write is slower
`));

into("kafkaeco",
anim("Count while it flows","Stream processing with a window",`
box e 0,1.3,2.8 Orders | | b
box w1 4.4,0.2,3.2 12:00 – 12:05 | 0 | x
box w2 4.4,1.3,3.2 12:05 – 12:10 | 0 | x
box s 4.4,2.4,3.2 Notebook | | x
box o 9,1.3,2.8 Dashboard | | x
note n 0,3.9,11.8 "Orders per five minutes", always up to date | | x
# Each one into its window | What counts is the time <b>in the event</b>, not when it arrives.
e>w1 12:01 | b
e>w1 12:03 | b
w1: 2 | t
e>w2 12:06 | b
w2: 1 | t
w1>o 2 | t
o: 12:00: 2 | t
# A latecomer | A phone was in a tunnel. The 12:04 event arrives at 12:08.
e>w1 12:04 | g
w1: 3 | t
w1>o 3 | t
o: 12:00: 3 (corrected) | t
n: | g | | How long do you wait for latecomers? That's called the grace period
# At some point, it's over | An hour later, nobody takes any more. The window is closed.
e/w1 12:02
w1: closed: 3 | x
n: | r | | Longer waiting: more right, more memory, later finished. There's no free lunch
# Where are the numbers? | In a notebook on the disk (state store). And every change also goes into a topic.
s: 12:05 = 1 | v
w2>s | v
n: | v | | If the machine dies, another one reads the changelog topic and carries on
`),
anim("Move data without programming","Kafka Connect",`
disk d 0,1.3,2.4 PostgreSQL | | b
box c1 3,1.3,2.4 Source | Debezium | x
box k 6,1.3,2.2 Kafka | | t
box c2 8.8,0.2,3 Sink | Elasticsearch | x
box c3 8.8,2.4,3 Sink | S3 | x
note n 0,3.9,11.8 The hundredth program that reads a table and writes it somewhere else? | | x
# Source | A ready-made part reads the change log of the database. You only write a configuration.
d>c1 changes | b
c1>k | t
c1: running | t
# Sink | Another ready-made part writes it to the destination.
k>c2 | t
&k>c3 | t
c2: running | t
c3: running | t
$ POST /connectors {"name":"orders-to-es","config":{"connector.class":"…","topics":"orders","tasks.max":"3"}}
n: | t | | It remembers how far it's got, starts again after a crash, and shares work among several machines
# The trap: a broken message | By default, the task stops. The connector says RUNNING, the task FAILED.
c2: task FAILED | r
n: | r | | So watch the state of the tasks, not of the connector
# Put it aside | errors.tolerance=all <b>and</b> a dead letter topic. Never the first without the second.
c2: running + DLQ | t
n: | t | | Otherwise the broken ones just disappear without a word
`),
anim("A queue after all","Share groups",`
box t 0,1.3,3 Partition 0 | jobs 1 to 6 | b
box a 5,0,3 Worker 1 | | x
box b 5,1.3,3 Worker 2 | | x
box c 5,2.6,3 Worker 3 | | x
box s 9.4,1.3,2.4 Done | | x
note n 0,4,11.8 Resize pictures: some take 1 second, some 5 minutes. The order doesn't matter | | x
# As a normal group | One partition, one worker. The other two aren't allowed to help.
t>a 1 to 6 | r
a: all of them | r
b: bored | r
c: bored | r
n: | r | | And one slow picture holds up all the ones behind it
# As a share group | Everyone takes from the same partition. Each job is lent out for 30 seconds.
n: | t | | More workers than partitions, and all of them have something to do
t>a 1 | t
&t>b 2 | t
&t>c 3 | t
a: 1 | t
b: 2 | t
c: 3 | t
# Confirm one by one | Finished? Get the next. Nobody waits for the slow one.
n: | t | | No common bookmark any more, but a tick for each message
b>s 2 | t
&c>s 3 | t
s: 2, 3 | t
b: 4 | t
c: 5 | t
# One falls over | No confirmation within 30 seconds: job 1 goes to another one. After 5 attempts, it's given up.
a: dead | r
t>c 1 again | g
c: 1 | t
n: | g | | So here too: a job can be done twice
# Which one do I take? | Order important, or read it again later: normal group. A pile of independent work: share group.
n: | t | | Ready for production since Kafka 4.2. Before that, people took RabbitMQ or SQS for it, and that's still fine
`));

into("mongodeep",
anim("Let the database tell you","Change streams",`
box p 0,1.3,2.6 Shop | | b
disk o 3.8,1.3,2.8 orders | | t
box c 7.8,0.2,4 Mail service | watch() | x
box t 7.8,2.4,4 Bookmark | | x
note n 0,3.9,11.8 When an order is paid, a mail should go out | | x
# Ask all the time? | Every second: "Anything new?" Mostly not. And what if two things changed in between?
c>o new? | r
o>c no | r
n: | r | | That's called polling. Easy, but either late or expensive
# Listen in | The database reports every change by itself, in the right order.
n: | t | | Without asking, and only when something really happens
c: watch() | t
p>o status = paid | b
o>c 4711: paid | t
c: sends the mail | t
mongo> const cs = db.orders.watch([ { $match: { operationType: "update" } } ]); db.orders.insertOne({ _id: 4711, status: "open" }); db.orders.updateOne({ _id: 4711 }, { $set: { status: "paid" } }); let e; for (let i = 0; i < 50 && !(e = cs.tryNext()); i++) sleep(20); [e.documentKey._id, e.updateDescription.updatedFields]
~ [ 4711, { status: 'paid' } ]
# Remember where you were | With each event, there's a resume token. Store it.
n: | g | | The token is a bookmark, as in Kafka
c>t token | g
t: after 4711 | g
c: crashes | r
# Go on from there | Nothing is missed, as long as it's still in the oplog.
t>c after 4711 | g
c: carries on | t
n: | g | | If you're away for longer than the oplog reaches back (hours to days), you have to begin from scratch
`),
anim("Pack it by the hour","Buckets and time series",`
box s 0,1.3,2.4 Sensor | 1 a second | b
box a 3.6,0.2,8.2 One document per value | | x | 0
box b 3.6,2.2,8.2 One document per hour | | x | 0
note n 0,3.8,11.8 1,000 sensors, one value each per second | | x
# One by one | 86 million documents a day. Each with its own _id, its own field names, its own index entries.
s>a*5 | r
a: 86,400,000 a day | r | 100
n: | r | | The packaging is heavier than the contents
# Into boxes | All values of one hour in one document.
s>b*3 | t
b: 24,000 a day | t | 1
n: | t | | 3,600 times fewer. And the average is already written on the outside
# It does it by itself | A time series collection looks like normal documents, but packs in the background.
mongo> db.createCollection("m", { timeseries: { timeField: "t", metaField: "sensor", granularity: "seconds" } }).ok
~ 1
mongo> db.m.insertMany(Array.from({ length: 1000 }, (_, i) => ({ t: new Date(1.8e12 + i * 1000), sensor: "s1", v: i % 10 }))).acknowledged
~ true
mongo> [db.m.countDocuments(), db.getCollection("system.buckets.m").countDocuments()]
~ [ 1000, 1 ]
n: | t | | First number: values. Second: boxes on the disk
# Ask as usual | Nothing of the boxes can be seen.
n: | t | | The query doesn't know anything about the boxes
mongo> db.m.aggregate([ { $group: { _id: "$sensor", avg: { $avg: "$v" } } } ])
~ [ { _id: 's1', avg: 4.5 } ]
# And throw away | With an expiry time. Whole boxes at once, that's cheap.
b: expireAfterSeconds: 90 days | g
n: | g | | A sensible metaField: the sensor. Not something that changes all the time
`),
anim("Rules for a free-form database","Schema validation",`
box a 0,0.2,3.4 {total: 40} | | b
box b 0,1.3,3.4 {total: "40"} | | r
box c 0,2.4,3.4 {totl: 40} | | r
box v 5,1.3,2.8 Check | | x
disk o 9,1.3,2.8 orders | | t
note n 0,3.9,11.8 MongoDB takes any document. Really any | | x
# Without rules | A text instead of a number, a typing error in the name. All of it accepted.
a>o | r
&b>o | r
&c>o | r
o: 3 kinds of orders | r
n: | r | | $sum quietly leaves out texts. Your turnover is wrong, and nobody gets an error
# With rules | Which fields, which types, which limits.
n: | t | | Only the fields that matter. Others can still be added freely
v: $jsonSchema | t
mongo> db.createCollection("orders", { validator: { $jsonSchema: { required: ["total"], properties: { total: { bsonType: "number", minimum: 0 } } } } }).ok
~ 1
# Right goes through | Wrong doesn't.
n: | t | | The error comes when saving, where you can still do something about it
a>v | t
v>o | t
b/v
c/v
o: only good ones | t
mongo> db.orders.insertOne({ total: 40 }).acknowledged
~ true
mongo> try { db.orders.insertOne({ total: "40" }) } catch (e) { print(e.message) }
~ Document failed validation
# Introduce it gently | For existing data: first only warn, then clean up, then be strict.
v: validationAction: warn | g
n: | t | | And a field schema: 2 in every document. Then your program knows which form it has in front of it
`));

into("redisdeep",
anim("Ten per minute, no more","A rate limiter in Lua",`
box a 0,0.2,2.6 Server A | | b
box b 0,2.4,2.6 Server B | | v
box r 4.6,1.3,3.4 Redis | 9 of 10 | t
box e 9.4,1.3,2.4 Let through | 9 | t
note n 0,3.9,11.8 User 7 may ask 10 times a minute. There are two servers | | x
# Read, check, write | Both see 9. Both think: one more is fine.
r>a 9 | r
&r>b 9 | r
a>r 10 | r
b>r 10 | r
e: 11 | r
n: | r | | Always the same mistake: between reading and writing, somebody gets in
# Everything in one go | A small script runs inside Redis. While it's running, nobody else gets a turn.
r: 9 of 10 | t
e: 9 | t
a>r script | t
r: 10 of 10 | g
r>a yes | t
b>r script | v
r>b no, wait 41 s | r
e: 10 | t
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 1
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 1
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 0
n: | t | | Here with a limit of 2: the third one gets a 0
# At the change of minute | 10 at 12:00:59 and 10 at 12:01:00: twenty in two seconds.
e: 20 in 2 s | r
n: | g | | If that hurts: a sliding window (sorted set with times), or a token bucket
# Keep it short | While the script is running, everyone waits. No loops over a million keys.
r: scripts under 1 ms | t
n: | t | | And if Redis is down: let everyone through, or nobody? Decide that beforehand
`),
anim("The lock that wasn't one","Distributed lock and fencing token",`
box a 0,0.2,2.8 Worker A | | b
box b 0,2.4,2.8 Worker B | | v
box r 4.8,1.3,3 Lock | free | x
disk d 9.2,1.3,2.6 Invoice 7 | | t
note n 0,3.9,11.8 Only one may write invoice 7. So take a lock | | x
# Take it | With an expiry time, in case A dies. Otherwise it would be locked for ever.
a>r SET NX EX 10 | b
r: A, 10 s | b
b/r
redis> SET lock:7 A NX EX 10
~ OK
redis> SET lock:7 B NX EX 10
~ (nil)
# A freezes | 15 seconds: garbage collection, a slow disk, the laptop closed. A doesn't notice it.
a: asleep, 15 s | r
r: expired: free | g
b>r SET NX EX 10 | v
r: B, 10 s | v
b>d writes | v
# A wakes up | It thinks it still has the lock.
a: "I've got the lock" | r
a>d writes too | r
d: mixed up | r
n: | r | | No lock in the world can prevent that on its own
# A rising number | Each time, the lock gives out a number. The storage only takes the highest.
r: A = 33, B = 34 | t
d: last: 34 | t
a/d 33
n: | t | | That's a fencing token. The storage has to join in, not only the lock
# And when letting go | Only delete it if it's still yours. Otherwise A opens B's lock.
redis> SET lock:7 B EX 10
~ OK
redis> DELEX lock:7 IFEQ A
~ (integer) 0
n: | g | | DELEX exists since Redis 8.4. Before that: a small Lua script that compares and deletes
`),
anim("A diary in Redis","Streams and consumer groups",`
box p 0,1.3,2.4 Shop | | b
box s 3.4,1.3,3.4 Stream jobs | | t
box a 8.4,0.1,3.4 Worker 1 | | x
box b 8.4,1.3,3.4 Worker 2 | | x
box w 8.4,2.5,3.4 Waiting (pending) | 0 | x
note n 0,4,11.8 Like a small Kafka: jobs that must not get lost | | x
# Write | Each entry gets a number made of time and counter.
p>s resize 1 | b
p>s resize 2 | b
s: 2 entries | t
redis> XADD jobs 1-1 pic cat
~ "1-1"
redis> XADD jobs 1-2 pic dog
~ "1-2"
redis> XGROUP CREATE jobs g 0
~ OK
# Share out | Each worker gets others. What's been handed out is remembered as "waiting".
s>a 1-1 | t
s>b 1-2 | t
w: 2 | g
redis> XREADGROUP GROUP g w1 COUNT 1 STREAMS jobs >
~ 1) 1) "jobs"
~    2) 1) 1) "1-1"
~          2) 1) "pic"
~             2) "cat"
redis> XREADGROUP GROUP g w2 COUNT 1 STREAMS jobs >
~ 1) 1) "jobs"
~    2) 1) 1) "1-2"
~          2) 1) "pic"
~             2) "dog"
# Confirm | Only now is it regarded as done.
n: | t | | XPENDING shows what has been waiting for a long time, and with whom
a>w done | t
w: 1 | g
redis> XACK jobs g 1-1
~ (integer) 1
# Worker 2 dies | Its job is still "waiting". Worker 1 takes it over.
b: dead | r
w>a 1-2 | g
a: 1-2 | t
redis> XAUTOCLAIM jobs g w1 0 0 JUSTID
~ 1) "0-0"
~ 2) 1) "1-2"
~ 3) (empty array)
n: | t | | In real life, not 0, but a minimum waiting time, for example 60000 ms
# And Kafka? | Streams lie in memory. Good for thousands of jobs, not for weeks of history.
s: MAXLEN ~ 100000 | g
n: | g | | Set a limit, or the stream grows until the memory is full
`));

into("elasticdeep",
anim("Words and meaning","Vector search",`
box q 0,1.3,3 "light for reading" | | b
box w 4.4,0.1,3.4 By word | | x
box v 4.4,2.5,3.4 By meaning | | x
box r 9.2,1.3,2.6 Result | | x
note n 0,4,11.8 The shop sells a "desk lamp". Not one word is the same | | x
# By word | "light", "for", "reading". The text says "desk lamp". Nothing.
q>w | b
w: 0 hits | r
r: empty | r
# Text becomes numbers | A model turns each text into a list of numbers. Similar meaning, similar numbers.
q: [0.9, 0.1] | v
n: | v | | Really, it's several hundred numbers. Here, two are enough to understand it
# By meaning | Which product is nearest?
n: | t | | Found, although not one word is the same
q>v | v
v: desk lamp: very near | t
r: desk lamp | t
es> PUT /v1 {"mappings":{"properties":{"n":{"type":"keyword"},"v":{"type":"dense_vector","dims":2,"similarity":"cosine"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"v1"}
es> PUT /v1/_bulk?refresh=true&filter_path=errors {"index":{}} {"n":"desk lamp","v":[0.8,0.2]} {"index":{}} {"n":"oak desk","v":[0.1,0.9]}
~ {"errors":false}
es> GET /v1/_search?filter_path=hits.hits._source.n {"knn":{"field":"v","query_vector":[0.9,0.1],"k":1,"num_candidates":10}}
~ {"hits":{"hits":[{"_source":{"n":"desk lamp"}}]}}
# But | "Model XC-4711" has no meaning. Here, searching by words is far better.
n: | g | | For numbers, names and part codes, words win
q: "XC-4711" | b
v: anything at all | r
w: exactly one hit | t
# Both together | Two lists of results, merged by rank. It's called RRF.
w: rank 1, 2, 3 | t
v: rank 1, 2, 3 | t
w>r | t
&v>r | t
r: the best of both | t
n: | t | | Hybrid search. It's also the basis of RAG, where a language model gets the hits as its source
`),
anim("From a line to fields","The ingest pipeline",`
box l 0,1.3,3 Log line | one long text | b
box a 4,0.1,3.6 Take apart | | x
box b 4,1.3,3.6 Convert | | x
box c 4,2.5,3.6 Throw away | | x
box i 9,1.3,2.8 Index | | x
note n 0,4,11.8 "10.0.0.7 GET /cart 503 812ms". How many errors per page? | | x
# As a text | You can search for "503". But counting, averages, drawing: not possible.
!l
i: text only | r
# Take it apart | Each piece gets a name.
i: . | x
l>a | b
a: ip, method, path, status | t
# Convert | "503" becomes a number. And the time becomes a real point in time.
n: | t | | Now "errors per page" and "average of ms" are one query
a>b | t
b: status: 503, ms: 812 | t
es> POST /_ingest/pipeline/_simulate?filter_path=docs.doc._source {"pipeline":{"processors":[{"dissect":{"field":"m","pattern":"%{ip} %{method} %{path} %{status} %{ms}ms"}},{"convert":{"field":"status","type":"integer"}},{"remove":{"field":"m"}}]},"docs":[{"_source":{"m":"10.0.0.7 GET /cart 503 812ms"}}]}
~ {"docs":[{"doc":{"_source":{"path":"/cart","method":"GET","ms":"812","ip":"10.0.0.7","status":503}}}]}
# Throw away what you don't need | And everything personal. What isn't stored can't get out.
b>c | t
c: IP shortened | g
c>i | t
i: ready to count | t
# If a line looks different | on_failure: put it into an index of its own, with the reason. Don't lose it.
n: | t | | Better still: have your program write JSON straight away. Then there's nothing to take apart
`),
anim("A list inside a document","object and nested",`
box d 0,1.3,3.4 Shirt | red S, blue L | b
box o 5,0.1,3.4 As object | | x
box e 5,2.5,3.4 As nested | | x
box r 9.6,1.3,2.2 Red in L? | | x
note n 0,4,11.8 One shirt: red in S, blue in L. Is there a red one in L? No! | | x
# The normal way | The list is flattened: all the colours in one pot, all the sizes in another.
d>o | r
o: colours: red, blue. Sizes: S, L | r
# The question | Is red in there? Yes. Is L in there? Yes. Hit!
o>r | r
r: "yes" (wrong) | r
es> PUT /n1/_doc/1?refresh=true&filter_path=result {"v":[{"c":"red","s":"S"},{"c":"blue","s":"L"}]}
~ {"result":"created"}
es> GET /n1/_count?q=v.c:red+AND+v.s:L&filter_path=count
~ {"count":1}
n: | r | | The pairs have got lost
# nested | Each pair is stored as a small document of its own, hidden next to it.
n: | t | | Now the pairs stay together
d>e | t
e: (red, S) and (blue, L) | t
# The same question | Is there a pair with red <b>and</b> L? No.
n: | t | | 0 hits, and that's right
e>r | t
r: "no" (right) | t
es> PUT /n2 {"mappings":{"properties":{"v":{"type":"nested","properties":{"c":{"type":"keyword"},"s":{"type":"keyword"}}}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"n2"}
es> PUT /n2/_doc/1?refresh=true&filter_path=result {"v":[{"c":"red","s":"S"},{"c":"blue","s":"L"}]}
~ {"result":"created"}
es> GET /n2/_count?filter_path=count {"query":{"nested":{"path":"v","query":{"bool":{"filter":[{"term":{"v.c":"red"}},{"term":{"v.s":"L"}}]}}}}}
~ {"count":0}
# The price | 1 shirt with 50 variants = 51 documents inside. And each change writes all of them again.
e: 51 documents | g
n: | g | | Only take nested if several fields of a list entry must fit together
`));

mod("elasticdeep","es",{id:"relevance",title:"Good search: why the right thing isn't at the top",short:"Search quality",blurb:"Fields with weight, typing errors, search-as-you-type, filters with counts, and how you measure whether it's got better.",
lede:"The search works technically, and still everyone complains: \"I type in <b>lamp</b>, and the first thing I get is a lampshade cleaner.\" A good search is not one setting, but a series of small decisions. And you need a <b>way of measuring</b>, otherwise you make one search better and ten others worse without noticing.",
tags:["multi_match","boost","fuzziness","completion","facets","synonyms","judgment list","nDCG"],
analogy:{icon:"🛍️",t:"The good shop assistant",p:"Someone asks for a \"lamp\". A bad assistant reads out everything that has the word \"lamp\" in it. A good one looks at the <b>name</b> first, understands a slip of the tongue, knows that a <b>luminaire</b> is the same thing, and shows what's in stock and what many people buy."},
remember:["Title counts for more than description. Say so with weights.","Collect 50 real searches with the right answers. Then measure every change.","Zero hits is the worst answer. Look at that list every week."],
traps:["Adjusting things for one single complaint. Afterwards, ten others are worse.","Fuzzy search on everything. Then \"cat\" finds \"car\"."],
qc:[{q:"You want the number of products per brand next to the hits. What do you use?",o:["A second index","A terms aggregation on brand (keyword)","A script in the browser","fuzziness"],a:1,e:"It comes with the same answer as the hits."},{q:"\"in stock\" should only filter, not change the order. Where does it go?",o:["must","should","filter","must_not"],a:2,e:"filter doesn't give any points, and can be cached."}]},`
Relevance: How well a hit fits what the person meant.
Precision: How many of the hits shown are right.
Recall: How many of the right ones were found.
Boost: A factor that gives a field more weight: name^3.
Fuzziness: How many letters may be wrong.
Synonym: Another word for the same thing: lamp, luminaire.
Facet: Filters with counts at the side: Black (12), White (7).
Judgment list: Searches with the right answers, as a measuring tape.
Edge n-gram: The beginnings of a word, stored in advance: l, la, lam, lamp.`,
{h:"Watch it happen"},
anim("The name counts for more","Fields with weight",`
box q 0,1.3,2.4 lamp | | b
box a 4,0.1,4.6 Desk lamp | | x
box b 4,1.3,4.6 Lamp oil, for lamp and lamp | | x
box c 4,2.5,4.6 Vase | goes well with a lamp | x
box r 9.6,1.3,2.2 First | | x
note n 0,4,11.8 Three products contain the word "lamp" | | x
# Everything thrown together | One field "all". The word is in the vase's description, too.
q>a | r
&q>b | r
&q>c | r
r: more or less by chance | r
# Several fields | Name counts three times, the category twice, the description once.
n: | t | | The vase is still found, but further down
a: name | t
b: name | t
c: only in the text | g
q: name^3, category^2, text | b
# And what people buy | The lamp is bought 500 times a month, the oil 3 times. A little push for popular things.
a: name + often bought | t
r: Desk lamp | t
es> PUT /r1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"lamp"}} {"name":"Desk lamp","text":"black","sold":500} {"index":{"_id":"oil"}} {"name":"Lamp oil","text":"for lamp and lamp","sold":3} {"index":{"_id":"vase"}} {"name":"Vase","text":"goes well with a lamp","sold":90}
~ {"errors":false}
es> GET /r1/_search?filter_path=hits.hits._id {"query":{"function_score":{"query":{"multi_match":{"query":"lamp","fields":["name^3","text"]}},"field_value_factor":{"field":"sold","modifier":"log1p"}}}}
~ {"hits":{"hits":[{"_id":"lamp"},{"_id":"oil"},{"_id":"vase"}]}}
n: | t | | log1p dampens it: 500 sales shouldn't count for 100 times more than 5
# Don't exaggerate | With too strong a push, the bestseller is at the top for every search.
a: bestseller, always at the top | r
n: | r | | Popularity decides between similar hits. It doesn't replace fitting
`),
anim("Slip of the finger","Typing errors and suggestions",`
box q 0,1.3,2.6 "lmap" | | b
box a 4.6,0.1,3 Exact | | x
box b 4.6,1.3,3 Fuzzy | | x
box c 4.6,2.5,3 While typing | | x
box r 9,1.3,2.8 Found | | x
note n 0,4,11.8 About one search in ten contains a typing error | | x
# Exact | There's no word "lmap".
q>a | r
a: 0 hits | r
r: nothing | r
# One or two wrong letters | lmap to lamp: two letters swapped. That counts as one mistake.
q>b | t
b: lamp (1 mistake) | t
r: lamp | t
es> PUT /f1/_doc/1?refresh=true&filter_path=result {"name":"lamp"}
~ {"result":"created"}
es> GET /f1/_count?filter_path=count {"query":{"match":{"name":{"query":"lmap","fuzziness":"AUTO"}}}}
~ {"count":1}
n: | t | | AUTO: up to 2 letters, none may be wrong. 3 to 5: one. From 6: two
# Too generous | "cat" also finds "car". So the first letter must be right, and exact hits stay at the top.
b: prefix_length: 1 | g
n: | g | | Or: only search fuzzily if there were too few exact hits
# Already while typing | After "la", the suggestions should be there. In under 50 ms, or it feels sluggish.
q: "la" | b
q>c | t
c: lamp, ladder | t
r: 2 suggestions | t
es> PUT /f2 {"mappings":{"properties":{"name":{"type":"search_as_you_type"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"f2"}
es> PUT /f2/_bulk?refresh=true&filter_path=errors {"index":{}} {"name":"desk lamp"} {"index":{}} {"name":"oak table"}
~ {"errors":false}
es> GET /f2/_search?filter_path=hits.hits._source.name {"query":{"multi_match":{"query":"desk la","type":"bool_prefix","fields":["name","name._2gram","name._3gram"]}}}
~ {"hits":{"hits":[{"_source":{"name":"desk lamp"}}]}}
n: | t | | The beginnings are calculated when storing. That makes the index larger and the typing fast
`),
anim("Black (12), white (7)","Facets",`
box q 0,1.3,2.8 lamp | | b
box h 4.4,0.2,3 Hits | | x
box f 4.4,2.4,3 Counts per colour | | x
box s 9,1.3,2.8 Page | | x
note n 0,3.9,11.8 At the side: filters with numbers. Everyone knows that from shops | | x
# Hits and counts at once | One question, two answers.
q>h | t
&q>f | t
h: 3 lamps | t
f: black 2, white 1 | t
h>s | t
&f>s | t
s: complete | t
es> PUT /c1/_bulk?refresh=true&filter_path=errors {"index":{}} {"n":"lamp","c":"black"} {"index":{}} {"n":"lamp","c":"black"} {"index":{}} {"n":"lamp","c":"white"}
~ {"errors":false}
es> GET /c1/_search?filter_path=aggregations.c.buckets {"size":0,"query":{"match":{"n":"lamp"}},"aggs":{"c":{"terms":{"field":"c.keyword"}}}}
~ {"aggregations":{"c":{"buckets":[{"key":"black","doc_count":2},{"key":"white","doc_count":1}]}}}
# Click on black | If you filter normally, "white" disappears from the side. The person can't switch over.
n: | r | | The number for white is just what the person wanted to know
q: lamp + black | b
h: 2 lamps | t
f: black 2 (white gone) | r
# Filter later | post_filter: first count, then sort out the hits.
f: black 2, white 1 | t
h: 2 lamps | t
es> GET /c1/_search?filter_path=hits.total.value,aggregations.c.buckets.key {"size":0,"track_total_hits":true,"query":{"match":{"n":"lamp"}},"aggs":{"c":{"terms":{"field":"c.keyword"}}},"post_filter":{"term":{"c.keyword":"black"}}}
~ {"hits":{"total":{"value":2}},"aggregations":{"c":{"buckets":[{"key":"black"},{"key":"white"}]}}}
n: | t | | Hits: 2. And the side still shows both colours
# The numbers are sometimes estimates | With many shards, each reports only its own top 10.
f: about | g
n: | g | | With doc_count_error_upper_bound, you see how inexact it can be at most
`),
anim("Better, or only different?","Measuring search quality",`
box l 0,0.2,3.8 50 real searches | with the right hits | b
box a 5,0.2,3 Search today | | x
box b 5,1.5,3 New idea | | x
box r 9,0.2,2.8 Points | | x
box s 9,1.5,2.8 Points | | x
note n 0,3.1,11.8 "I've improved the search." How do you know? | | x
# The measuring tape | From the log: the most frequent searches, and the ones without a hit. Someone who knows the products marks what's right.
l: 50 searches | t
# Today's value | How often is something right among the first ten?
l>a | b
a>r | b
r: 0.61 | g
# The idea | Synonyms: lamp = luminaire. Sounds good. Measure it.
l>b | t
b: + synonyms | t
b>s | t
s: 0.68 | t
n: | t | | 0.61 to 0.68. And you see which 4 searches have got worse
# The next idea | fuzziness on everything. "It finds more now!"
b: + fuzzy everywhere | r
b>s | r
s: 0.52 | r
n: | r | | It finds more, but more wrong things. Without measuring, you'd have put it live
# Built in | _rank_eval calculates it for you. And in the end, real people decide: A/B test, clicks, purchases.
es> PUT /e1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"1"}} {"n":"desk lamp"} {"index":{"_id":"2"}} {"n":"lamp shade cleaner spray for every lamp"}
~ {"errors":false}
es> GET /e1/_rank_eval?filter_path=metric_score {"requests":[{"id":"q1","request":{"query":{"match":{"n":"lamp"}}},"ratings":[{"_index":"e1","_id":"1","rating":1},{"_index":"e1","_id":"2","rating":0}]}],"metric":{"precision":{"k":2,"relevant_rating_threshold":1}}}
~ {"metric_score":0.5}
n: | t | | 0.5: of the first two hits, one is right. (nDCG also counts at which place)
`),
table(["The complaint","Look here first"],["\"I can't find it, but it's there\"","<code>_analyze</code> with both texts: do the same words come out?"],["\"The wrong thing is at the top\"","<code>_explain</code> or <code>\"explain\": true</code>: which field gives the points?"],["\"0 hits\"","Typing error, missing synonym, or \"operator\": \"and\" with too many words"],["\"Too many hits\"","<code>minimum_should_match</code>, fewer fields"],["\"The new product is missing\"","Refresh, or is the synchronisation stuck?"],["\"Page 500 is slow\"","<code>search_after</code> with a point in time, instead of from/size"]),
cards(["Order of work","teal","1. Look at the search log","2. Weights for the fields","3. Synonyms and typing errors","4. A push for popular and available things","5. Only then vectors"],["Synonyms","blue","Apply when searching (synonym_graph), not when storing","Then they can be changed without re-indexing","Maintain them together with the people who sell"],["In the interface","gold","Never show an empty page: suggestions, bestsellers","Say what you've corrected: \"Results for lamp\"","Remember filters in the address"])
);
ask("es","After adding fuzziness to all fields, there are more hits, but customers buy less through the search. What do you do?",["Increase fuzziness","Measure with a list of real searches, and only use it if there are too few exact hits","Switch the search off","More shards"],1,"More hits aren't better hits.");
ask("es","Clicking the filter \"black\" makes all the other colours disappear from the side. What helps?",["A second page","Put the colour filter into post_filter","More replicas","A larger size"],1,"Then the aggregation counts before the filter is applied.");

mod("relevance","gen",{id:"sync",title:"Keeping copies in step: outbox, CDC and sagas",short:"Keeping in step",blurb:"One change, four systems. Why writing to two places always goes wrong at some point, and what does work.",
lede:"Your order is in MongoDB, the search copy in Elasticsearch, the cache in Redis and the event in Kafka. Who makes sure that all four say <b>the same thing</b>? If your program writes to all four, it will crash between the second and the third one day. This module shows how professionals solve that.",
tags:["dual write","outbox","CDC","Debezium","idempotent consumer","saga","rebuild"],
analogy:{icon:"📬",t:"The outgoing mail tray",p:"You don't run to the post office after every letter. You put it into the <b>tray</b> on your desk, together with your entry in the register. Someone comes by regularly, takes everything in it, and only ticks it off when it's been handed in. If they're ill for a day, the letters are still there."},
remember:["Never write to two systems one after the other and hope.","The change and the event in one transaction: outbox.","Every copy must be able to be thrown away and built again."],
traps:["Sending the event first and then saving. Then you tell of things that never happened.","Not being able to rebuild the search index because nobody knows how any more."],
qc:[{q:"What's the core of the outbox pattern?",o:["Two databases","The event is written in the same transaction as the change, and is sent afterwards","Kafka is written to first","A nightly job"],a:1,e:"Either both are there or neither. Sending can then be repeated as often as you like."},{q:"Change events can arrive twice. How does the search copy stay right?",o:["Impossible","Write by ID with a version: the same event twice gives the same result","Ignore everything","Delete it daily"],a:1,e:"Overwriting document 4711 with the same contents does no harm."}]},`
Dual write: Writing to two systems one after the other, without a safety net.
Outbox: A table of events that still have to be sent.
CDC: Change data capture: reading the change log of the database.
Debezium: A widely used CDC tool that runs in Kafka Connect.
Idempotent: Can be done twice without harm.
Saga: A process over several services, with an undo step for each step.
Source of truth: The original. All the others are copies.
Backfill: Filling a copy afterwards with everything that's older.`,
{h:"Watch it happen"},
anim("First here, then there","The dual write",`
box s 0,1.3,2.4 Shop | | b
disk d 4.6,0.1,3.4 Database | | t
box k 4.6,2.5,3.4 Kafka | | v
box w 9.4,1.3,2.4 Warehouse | | x
note n 0,4,11.8 Save the order, then send the event. Two lines of code | | x
# Works | For weeks.
s>d save | t
d: order 7 | t
s>k event | t
k: event 7 | t
k>w | t
w: packs 7 | t
# The crash in between | Saved, but not sent.
s>d save | t
d: order 7, 8 | t
s: crashes | r
w: knows nothing of 8 | r
n: | r | | Ana has paid. And waits. And there's no error in any log
# Then the other way round! | First send, then save. And the saving fails.
s: sends first | r
s>k event 9 | r
k: event 9 | r
k>w | r
w: packs 9 | r
s/d
d: no order 9 | r
n: | r | | Now the warehouse is sending something nobody has ordered
# Try and catch? | If the crash comes, no catch is run any more either.
n: | r | | There's no order in which it's right. Two systems, no common transaction: that doesn't go well
`),
anim("Into the tray","The outbox",`
box s 0,1.3,2.2 Shop | | b
zone z 3.2,0.2,4.2,3 Database, one transaction | | t
box o 3.6,1,3.4 orders | | x
box x 3.6,2.1,3.4 outbox | | x
box r 8.2,2.1,1.6 Sender | | v
box k 10.2,2.1,1.6 Kafka | | x
note n 0,3.7,11.8 The same task, but with one more table | | x
# Both together | Order and event in one transaction. Either both or neither.
s>o order 8 | t
&s>x event 8 | t
o: order 8 | t
x: 8: open | g
n: | t | | From here on, nothing can get lost any more
# A second program sends | It looks into the tray, and sends what's open.
n: | t | | It may be a second behind. That doesn't matter
x>r 8 | v
r>k 8 | v
k: 8 | t
x: 8: sent | t
# It crashes before ticking off | Then it sends once more. Twice instead of never.
x: 9: open | g
x>r 9 | v
r>k 9 | v
r: crashes | r
r>k 9 again | r
k: 8, 9, 9 | g
n: | g | | So whoever receives it has to cope with duplicates. Give each event a number
# In MongoDB | Two collections, one transaction. Exactly the same.
mongo> db.createCollection("orders"); db.createCollection("outbox"); const s = db.getMongo().startSession(), t = s.getDatabase(db.getName()); s.withTransaction(() => { t.orders.insertOne({ _id: 8 }); t.outbox.insertOne({ _id: "e8", type: "OrderPlaced", order: 8 }) }); [db.orders.countDocuments(), db.outbox.countDocuments()]
~ [ 1, 1 ]
x: 9: sent | t
r: . | v
n: | t | | It's the simplest reliable recipe. You don't need any new system for it
`),
anim("Read along in the diary","CDC with Debezium",`
box s 0,1.3,2.2 Shop | | b
disk d 3.2,1.3,2.6 Database | | t
box l 3.2,2.7,2.6 Change log | | x
box c 6.8,1.3,2.2 Debezium | | v
box e 9.8,0.1,2 Search | | x
box r 9.8,1.3,2 Cache | | x
box w 9.8,2.5,2 Reports | | x
note n 0,4.1,11.8 Every database already writes down each change for itself | | x
# The shop only writes to one place | It knows nothing of the others.
s>d price 17 | b
d>l | t
l: price: 19 to 17 | t
# Somebody reads along | WAL in PostgreSQL, oplog in MongoDB. Everything's in there, in the right order.
l>c | v
c: read up to 88 | v
# And tells everyone | (Kafka in between has been left out here.)
c>e | t
&c>r | t
&c>w | t
e: 17 | t
r: deleted | t
w: 17 | t
n: | t | | Changes made by hand or by an old program are noticed as well. No code can forget it
# If it stands still | PostgreSQL keeps the log until it's been read. And the disk fills up.
c: down for 2 days | r
l: 400 GB | r
n: | r | | So: an alarm, and max_slot_wal_keep_size as a limit
# What you tell | Table rows are your private inner life. If you rename a column, all the readers break.
c: outbox + CDC | t
l: only the outbox table | t
n: | t | | The best of both: write neat events into the outbox, and have Debezium read only that
`),
anim("Throw it away and build it again","Rebuilding a copy",`
disk d 0,1.3,2.6 Original | 5 million | t
box a 4.6,0.1,3.4 Search, old | wrong in places | r
box? b 4.6,2.5,3.4 Search, new | 0 | x
box s 9.4,1.3,2.4 Shop | | b
note n 0,4,11.8 The search copy is wrong. For how long, and where? Nobody knows | | x
# Compare | Count both, and take random samples. Every night, automatically.
d>a 5,000,000 or 4,998,112? | r
n: | r | | If you never compare, you only find out from your customers
# Build a new one next to it | First note where the change log is. Then copy everything.
n: | g | | The shop goes on using the old one meanwhile
+b
d>b*5 everything | t
b: 4.9 million | g
s>a still the old one | x
# Then catch up | Everything that has changed since then. From the bookmark you noted.
d>b changes | t
b: 5 million, up to date | t
n: | t | | Old changes may come twice. Since you write by ID and version, that does no harm
# Switch over | Turn the alias. Nobody notices anything.
s>b | t
a: . | x
n: | t | | Practise this while nothing is burning. If it takes 3 days, you need to know that
# A late, old event | "Price 19" arrives after "price 17". Compare the version, and don't let the old one in.
es> PUT /w1/_doc/lamp?version=8&version_type=external&filter_path=result {"price":17}
~ {"result":"created"}
es> PUT /w1/_doc/lamp?version=7&version_type=external {"price":19}
~ {"error":{…"type":"version_conflict_engine_exception",…"status":409}
n: | t | | The version comes from the original, not from the search
`),
anim("Flight, hotel, and no car","The saga",`
box s 4.4,0.1,3 Trip 7 | | b
box a 0,1.6,3.4 Flight | | x
box b 4.2,1.6,3.4 Hotel | | x
box c 8.4,1.6,3.4 Car | | x
note n 0,3.2,11.8 Three services, three databases. No common transaction | | x
# Step 1 and 2 | Booked, and booked.
s>a book | b
a: booked | t
s>b book | b
b: booked | t
# Step 3 fails | No car left. What about the flight and the hotel?
s>c book | b
c: sold out | r
n: | r | | You can't simply "roll back". They're already booked, with somebody else
# Undo | For each step, there's a counterpart. Backwards.
s: undo | g
s>b cancel | g
b: cancelled | x
s>a cancel | g
a: cancelled | x
n: | g | | That's not the same as "never happened": there's a cancellation in the statement
# If cancelling fails? | Keep on trying. So it must be possible to repeat it without harm.
s: steps written down | t
n: | t | | The state of the trip is in a database, so that it goes on after a crash. Temporal or Step Functions do that for you
# Put the risky one first | What can't be undone comes last: send the mail, take the money.
n: | t | | And ask: must it really be three services? In one database, it would be one transaction
`),
table(["Method","Safe?","Effort","Take it when"],["Write to both","no","small","never, if it matters"],["Nightly copy","yes, but a day old","small","reports"],["Outbox + sender","yes, at least once","medium","your services send events"],["CDC","yes, at least once","needs operating","copies for search and reports, old programs"],["Outbox + CDC","yes, at least once","the most","many teams, a lot of traffic"]),
code("Receive without being afraid of duplicates","python",`# The reader: do each event only once, although it may come twice
def handle(event, db):
    with db.transaction():
        # The number is unique. If it's already there, we've done it.
        new = db.execute("INSERT INTO done(event_id) VALUES (%s) ON CONFLICT DO NOTHING",
                         [event["id"]]).rowcount
        if new == 0:
            return                                  # seen before: nothing to do
        db.execute("UPDATE stock SET n = n - %s WHERE sku = %s",
                   [event["qty"], event["sku"]])
    # Only now move the bookmark in Kafka on.
    # Crash before that? The event comes again and is recognised.

# For copies, it's even simpler: always write the whole state under the same ID
#   PUT /products/_doc/lamp?version=8&version_type=external   {"price": 17}`),
cards(["Four questions for each copy","teal","Where's the original?","How far may it be behind?","How do I notice that it's wrong?","How do I build it again, and how long does that take?"],["Watch","gold","Age of the oldest unsent outbox row","Lag of the CDC reader","Difference in the number, every night"],["Keep it small","blue","The best copy is the one you don't need","Ask first whether the database can do it itself"])
);
ask("choose","A shop saves the order and then sends it to Kafka. Now and then, events are missing. What's the best cure?",["A longer timeout","Outbox: write the event in the same transaction, and send it afterwards","Send first, then save","acks=0"],1,"The crash between two systems can't be prevented, but it can be made harmless.");
ask("choose","In a saga, step 3 of 4 fails. What happens?",["The database rolls everything back","The counterparts of steps 2 and 1 are run","Everything starts again","Nothing"],1,"Each step has a compensation, and they're run backwards.");
