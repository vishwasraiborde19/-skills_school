// ===== ADVANCED =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
into("kafkatopo",
anim("=Rack awareness over three zones","How a cluster is spread out",`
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
anim("=MirrorMaker 2: failover to a second region","Two clusters in two regions",`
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
anim("=Kafka Streams with a window","Stream processing with a window",`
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
