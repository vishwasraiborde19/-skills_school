// ===== ARCHITECTURE AND INTERNALS =====   Lines with kafka$ are run by content/anim/dbtest.js
mod("kafka","kin",{id:"kafkaarch",title:"Architecture: what a Kafka cluster is made of",short:"Architecture",blurb:"Brokers, controllers, the metadata log, and the way of a request through a broker.",
lede:"You've sent a message and read it again. But who took it? Who decided where it goes? Here you walk once <b>through the whole building</b>: from the network door to the file, and up to the controllers who look after everything.",
tags:["broker","controller","KRaft","metadata log","request queue","purgatory"],
analogy:{icon:"🏢",t:"A post office with branches",p:"The <b>brokers</b> are the branches: they accept, keep and hand out parcels. The <b>controllers</b> are the head office: they carry no parcels, but keep the list of which branch looks after which shelf. If a branch burns down, the head office names another one, and tells everybody."},
remember:["Brokers move the data, controllers only the list of who does what.","All decisions are records in one small log: __cluster_metadata.","Few threads do the work. Requests that must wait lie in the purgatory and block nobody."],
traps:["Letting clients talk to the controllers. They only ever need the brokers.","Running controllers with 2 or 4 machines. The fourth doesn't let you lose any more than the third."],
qc:[{q:"All controllers fail for a minute, the brokers run on. What happens?",o:["All data is lost","Reading and writing go on, but no new leader can be chosen and no topic created","Nothing works any more","The brokers choose a new controller among themselves"],a:1,e:"The brokers still have their copy of the metadata. Only changes aren't possible."},{q:"A produce request with acks=all is waiting for two followers. Which thread is blocked by that?",o:["A network thread","A request handler thread","None: the request lies in the purgatory","The controller"],a:2,e:"Otherwise 8 slow requests would bring the whole broker to a halt."}]},`
Broker: A Kafka server. It stores partitions and answers clients.
Controller: Looks after the cluster: topics, leaders, who's alive.
KRaft: The way controllers agree with each other. It replaced ZooKeeper.
Metadata log: A tiny Kafka topic with one partition. Every change to the cluster is a record in it.
Active controller: The one of the controllers who's allowed to write.
Fenced: A broker that's registered, but isn't allowed to lead anything.
Purgatory: The waiting room for requests that can't be answered yet.`,
{h:"Watch it happen"},
anim("Who's who in the building","Clients, brokers, controllers",`
box p 0,0.1,2.4 Producer | writes | b
box c 0,2.5,2.4 Consumer | reads | b
box b1 4,0.1,3 Broker 1 | | x
box b2 4,1.3,3 Broker 2 | | x
box b3 4,2.5,3 Broker 3 | | x
box k1 9,0.1,2.8 Controller 1 | | x
box k2 9,1.3,2.8 Controller 2 | | x
box k3 9,2.5,2.8 Controller 3 | | x
note n 0,3.8,11.8 Two kinds of servers with two very different jobs | | x
# Brokers | They have the disks and the data. Each one leads some partitions and copies others.
b1: leads P0 | t
b2: leads P1 | t
b3: leads P2 | t
p>b1 write | b
b3>c read | t
# Controllers | They have no messages. They keep the list: topics, copies, leaders, settings.
k1: active | a
k2: ready | v
k3: ready | v
n: | v | | Three or five. One is active, the others have the same list and take over in about a second
# How does the list get to the brokers? | They fetch it, as if it were a normal topic. The new entries only, all the time.
b1>k1 what's new? | v
k1>b1 leader P1: 2 | a
n: | t | | That's why every broker can tell every client where a partition is
# Broker 2 falls over | No sign of life for 9 seconds. The active controller writes down new leaders.
b2: silent | r
k1: P1: now broker 1 | a
k1>b1 | a
&k1>b3 | a
b1: leads P0 and P1 | t
n: | t | | One entry in the list per partition. The others read it, and that's the whole change
# On a small cluster | Both jobs in one process: process.roles=broker,controller. Good for learning.
kafka$ kafka-configs.sh $BS --entity-type brokers --entity-name 1 --describe --all | grep -oE '^ +(process.roles|broker.heartbeat.interval.ms|broker.session.timeout.ms)=[^ ]*' | tr -d ' '
~ broker.heartbeat.interval.ms=2000
~ broker.session.timeout.ms=9000
~ process.roles=broker,controller
n: | g | | In production: separate, so that a busy broker can't slow down the head office
`),
anim("The way through a broker","Network threads, queue, request handlers, purgatory",`
box a 0,1.3,2 Client | | b
box n1 2.8,1.3,2.2 Network | 3 threads | x
box q 5.8,1.3,2 Queue | at most 500 | x | 0
box h 8.6,1.3,3.2 Handlers | 8 threads | x
disk l 9,0,2.4 Log file | | x
box w 5.4,2.6,2.8 Purgatory | waiting room | x
note n 0,4,11.8 One broker, 5,000 connections, and only a dozen threads. How does that work? | | x
# In through the door | A network thread only reads bytes and puts the finished request into the queue.
a>n1 produce | b
n1: has read it | t
n1>q | b
q: 1 waiting | b | 10
# A handler takes it | It checks: may this client do that? Is the batch in one piece? Then it appends.
q>h | b
h: appends | t
h>l | t
l: + 1 batch | t
q: empty | x | 0
# acks=all: not finished yet | Two copies are missing. The thread doesn't stand around. It lays the request in the waiting room.
h>w | g
w: waits for 2 copies | g
h: free again | t
n: | g | | The room is called purgatory. Reads with nothing new to deliver wait there, too: at most 500 ms
# The copies are there | Now the answer goes out, the same way back.
w>n1 | t
w: empty | x
n1>a offset 4711 | t
# What if it's too much? | The queue fills. When it's full, the network threads stop reading.
q: 500 waiting | r | 100
n1: stops | r
h: 100% busy | r
n: | r | | Watch: RequestHandlerAvgIdlePercent. Under 0.3 the broker is close to its limit
# The three settings | More handlers help if the disks can still cope.
kafka$ kafka-configs.sh $BS --entity-type brokers --entity-name 1 --describe --all | grep -oE '^ +(num.network.threads|num.io.threads|queued.max.requests)=[^ ]*' | tr -d ' '
~ num.io.threads=8
~ num.network.threads=3
~ queued.max.requests=500
`),
anim("A topic is born","Six steps from the command to the folder",`
box y 0,1.3,2.2 You | --create | b
box b 3,1.3,2.4 Any broker | | x
box k 6.4,1.3,2.6 Controller | | a
disk m 6.2,2.7,3 Metadata log | | x
box b1 9.8,0.1,2 Broker 1 | | x
box b2 9.8,1.3,2 Broker 2 | | x
box b3 9.8,2.5,2 Broker 3 | | x
note n 0,4.4,11.8 orders: 1 partition, 3 copies | | x
# Ask anyone | The broker passes the order on to the active controller.
y>b orders | b
b>k | b
# Decide | Where do the copies go? The first in the list is the preferred leader.
k: copies: 2, 3, 1 | a
n: | v | | It spreads them over the racks, and starts at a different broker each time
# Write it down | Two records: "there's a topic" and "partition 0 has these copies". Once most controllers have them, it's decided.
k>m 2 records | a
m: Topic, Partition | t
# The brokers read along | Everyone sees the new entries, and those who are meant do something.
k>b1 | v
&k>b2 | v
&k>b3 | v
b1: copies P0 | v
b2: leads P0 | t
b3: copies P0 | v
# On the disk | A folder is made, with empty files.
kafka$ kafka-topics.sh $BS --create --topic arch-a --partitions 1 | tail -1; sleep 1; ls /tmp/*/arch-a-0
~ Created topic arch-a.
~ 00000000000000000000.index
~ 00000000000000000000.log
~ 00000000000000000000.timeindex
~ leader-epoch-checkpoint
~ partition.metadata
n: | t | | All of that takes a few tens of milliseconds
# Read the metadata log yourself | It's an ordinary log file. The tool decodes it.
kafka$ kafka-dump-log.sh --cluster-metadata-decoder --files /tmp/kraft-combined-logs/__cluster_metadata-0/00000000000000000000.log | grep -A1 'TOPIC_RECORD.*arch-a' | grep -oE '"type":"[A-Z_]+"' | tail -2
~ "type":"TOPIC_RECORD"
~ "type":"PARTITION_RECORD"
n: | v | | Every 20 MB or every hour, a snapshot is made, so that a restart needn't read everything
`),
table(["Part","What's in it","Setting and default"],
["Acceptor","One thread per listener. Takes new connections and hands them out","<code>listeners</code>"],
["Network threads","Read requests, send answers","<code>num.network.threads=3</code> per listener"],
["Request queue","Finished requests waiting for a handler","<code>queued.max.requests=500</code>"],
["Request handlers","Check, append, read, answer","<code>num.io.threads=8</code>"],
["Purgatory","Requests waiting for copies or for new data","<code>replica.fetch.wait.max.ms=500</code>"],
["Replica fetchers","Copy from other leaders","<code>num.replica.fetchers=1</code> per source broker"],
["Log cleaner","Compacts topics","<code>log.cleaner.threads=1</code>"],
["Group coordinator","Looks after groups and bookmarks","<code>group.coordinator.threads=4</code>"],
["Controller","Topics, leaders, broker heartbeats","Heartbeat every 2 s, given up after 9 s"]),
code("Set up a server from nothing","bash",`# 1. Every cluster has an ID
KAFKA_CLUSTER_ID=$(bin/kafka-storage.sh random-uuid)

# 2. Prepare the disk. --standalone: this one is the first controller
bin/kafka-storage.sh format --standalone -t $KAFKA_CLUSTER_ID -c config/server.properties

# 3. Start
bin/kafka-server-start.sh config/server.properties

# config/server.properties, the lines that matter
process.roles=broker,controller
node.id=1
listeners=PLAINTEXT://:9092,CONTROLLER://:9093
advertised.listeners=PLAINTEXT://kafka1.example.com:9092
controller.listener.names=CONTROLLER
controller.quorum.bootstrap.servers=kafka1.example.com:9093
log.dirs=/data/kafka`),
cards(["What's kept where","accent","<b>Messages</b>: files on the brokers","<b>Bookmarks</b>: topic <code>__consumer_offsets</code>","<b>Transactions</b>: topic <code>__transaction_state</code>","<b>Everything about the cluster</b>: <code>__cluster_metadata</code>, only on controllers and as a copy on brokers"],["Who chooses a leader?","violet","Among the controllers: they vote themselves (KRaft)","For a partition: the active controller simply decides, from the list of in-sync copies","So a failover of 10,000 partitions is only 10,000 small records"]));

ask("kin","How does a broker learn that partition 7 has a new leader?",["A client tells it","It reads the metadata log, which it fetches from the controller all the time","It asks ZooKeeper","It scans the network"],1,"The metadata is a log like any other. The brokers read along.");
ask("kin","You run 3 controllers. How many may fail so that new leaders can still be chosen?",["0","1","2","3"],1,"A majority of 3 is 2. So one may be missing.");
ask("kop","RequestHandlerAvgIdlePercent is at 0.05. What does it tell you?",["The broker has nothing to do","The request handlers are almost always busy: the broker is at its limit","5% of the messages are lost","The network is down"],1,"It's the share of time in which the handler threads are idle. 5% is nearly nothing.");

mod("kafkaarch","kin",{id:"kafkalog",title:"The storage engine: segments, indexes and compaction",short:"Storage engine",blurb:"What's in the folder of a partition, byte by byte, and how old data disappears.",
lede:"Kafka has no database underneath. It has <b>files, and nothing else</b>. If you know the five kinds of file in a partition's folder, you understand why Kafka is so fast, why old messages sometimes stay longer, and how a topic can keep only the newest value of each key.",
tags:["segment","index","timeindex","batch header","log cleaner","tombstone","tiered storage"],
analogy:{icon:"📚",t:"Diaries on a shelf",p:"You only ever write in the newest diary. When it's full, you take a new one and write the <b>first page number</b> on its back. At the front of each is a small <b>register</b>. Clearing out means: throw away the oldest book, not single pages. <b>Compacting</b> is copying the old books into a new one, with only the latest entry about each person."},
remember:["A partition is a folder. A segment is a set of files with the same name: its first offset.","Only the newest segment is written to, and it's neither deleted nor compacted.","Compaction keeps at least the newest value of each key. The order and the offsets stay the same."],
traps:["Expecting retention.ms to the minute. Whole segments go, and only when the newest message in them is old enough.","Compacting a topic without keys. The broker refuses such messages."],
qc:[{q:"A topic gets 1 MB a day. retention.ms is 1 day. After 5 days, everything's still there. Why?",o:["Kafka is broken","The active segment isn't full and not yet 7 days old, so it hasn't been closed","1 MB is too small to delete","The consumer is missing"],a:1,e:"segment.ms is 7 days by default. Set it to a few hours for such topics."},{q:"How do you delete a key in a compacted topic?",o:["kafka-delete-key.sh","Send a message with this key and the value null","Delete the segment","You can't"],a:1,e:"It's called a tombstone. The cleaner removes the old values, and the tombstone itself after 24 hours."}]},`
Segment: A piece of the partition, up to 1 GB. The newest one is called active.
Offset index: From the message number to the place in the file. One entry about every 4 KB.
Time index: From the time to the message number.
Record batch: Several messages in one packet. It's stored exactly as the producer sent it.
Page cache: Files that Linux still has in memory. Kafka relies on it.
Log cleaner: The thread that compacts.
Tombstone: A message with a key and no value: "forget this key".
Tiered storage: Closed segments move to cheap object storage.`,
{h:"Watch it happen"},
firstLook,
anim("One folder, five files","What's inside a partition",`
box p 0,1.3,2.4 New batch | | b
box l 4,0.1,3.4 …0.log | the messages | x
box i 4,1.3,3.4 …0.index | number to place | x
box t 4,2.5,3.4 …0.timeindex | time to number | x
box z 8.6,0.1,3.2 Next segment | not yet there | x
box s 8.6,1.3,3.2 .snapshot | producer numbers | x
box e 8.6,2.5,3.2 leader-epoch | who led from when | x
note n 0,4,11.8 The folder orders-0. Every file has one job | | x
# The messages | A batch comes in, and is appended as it is. Still compressed. The broker doesn't unpack it.
p>l append | b
l: 16 KB | t
n: | t | | The broker only fills in the offsets at the front and checks the checksum
# Every 4 KB: an entry | 8 bytes: 4 for the number, 4 for the place in the file.
p>i | v
i: 0: 0, 41: 4,102 … | v
n: | v | | 10 MB of index is enough for 5 GB of log. It's in memory all the time
# And one with the time | 12 bytes. So you can ask: "Give me everything from 9 o'clock".
p>t | g
t: 09:00 is 118,204 | g
kafka$ kafka-topics.sh $BS --create --topic seg-t --partitions 1 | tail -1; printf 'a\\nb\\nc\\n' | kafka-console-producer.sh $BS --topic seg-t; kafka-get-offsets.sh $BS --topic seg-t --time earliest; kafka-get-offsets.sh $BS --topic seg-t --time latest
~ Created topic seg-t.
~ seg-t:0:0
~ seg-t:0:3
# Rolling | 1 GB full, or 7 days old, or the index full: this one is closed, and a new one begins.
l: closed: 1 GB | x
z: active, from 2,000,000 | t
s: written now | t
n: | t | | Its name is its first offset, always with 20 digits
# After a crash | Only the last segment is checked, batch by batch. The closed ones are known to be good.
z: checking | g
e: compares with the leader | g
n: | g | | Shut down cleanly, and even that isn't necessary: a file .kafka_cleanshutdown says so
`),
anim("Inside a batch","61 bytes, and then the messages",`
box a 0,0.1,2.8 Base offset | 8 bytes | b
box b 3,0.1,2.8 Length | 4 bytes | b
box c 6,0.1,2.8 Leader epoch | 4 bytes | b
box d 9,0.1,2.8 Magic | 1 byte: 2 | b
box e 0,1.3,2.8 CRC-32C | 4 bytes | v
box f 3,1.3,2.8 Attributes | 2 bytes | v
box g 6,1.3,2.8 Times | 8 + 8 bytes | v
box h 9,1.3,2.8 Last offset delta | 4 bytes | v
box i 0,2.5,2.8 Producer ID | 8 bytes | g
box j 3,2.5,2.8 Producer epoch | 2 bytes | g
box k 6,2.5,2.8 First sequence | 4 bytes | g
box m 9,2.5,2.8 Count | 4 bytes | g
box? r 0,3.7,11.8 Records | small numbers: only the difference to the front | t
note n 0,5,11.8 This is the header of every batch, on the network and on the disk alike | | x
# Where does it belong? | The broker writes these fields. They're outside the checksum, so it needn't recalculate it.
!a b c d
a: 1,000,000 | t
c: 7 | t
n: | b | | "Magic" is the version of the format: 2, since Kafka 0.11
# Is it in one piece? | The checksum covers everything from the attributes on. In the attributes: compression, transaction, kind of time.
!e f
f: zstd, transactional | t
n: | v | | A flipped bit on the disk is noticed, and the batch isn't handed out
# Has it been here before? | Who sent it, and which number is it? That's how the broker recognises duplicates.
i: 77 | t
j: 0 | t
k: 15 | t
m: 42 | t
n: | g | | You'll meet these three in the chapter about the producer
# The messages themselves | Only the first one has the full offset and time. All the others: "+1, +3 ms".
+r
n: | t | | Tiny numbers take 1 byte instead of 8 (varint). A message has only a few bytes of overhead
# Look at it | Count the bytes yourself: three messages, one batch.
kafka$ kafka-topics.sh $BS --create --topic seg-b --partitions 1 | tail -1; printf 'a\\nb\\nc\\n' | kafka-console-producer.sh $BS --topic seg-b; kafka-dump-log.sh --files /tmp/kraft-combined-logs/seg-b-0/00000000000000000000.log | grep baseOffset | grep -oE '(baseOffset|lastOffset|count|partitionLeaderEpoch|size|magic|compresscodec): [^ ]*'
~ Created topic seg-b.
~ baseOffset: 0
~ lastOffset: 2
~ count: 3
~ partitionLeaderEpoch: 0
~ size: 85
~ magic: 2
~ compresscodec: none
n: | t | | 85 bytes. Take away the 61: 24 for three messages, so 8 each. One of the 8 is your letter
`),
anim("Only the newest counts","The log cleaner at work",`
box a 0,0.1,2.2 0 | ana: Lisbon | b
box b 2.4,0.1,2.2 1 | ben: Rome | v
box c 4.8,0.1,2.2 2 | ana: Porto | b
box d 7.2,0.1,2.2 3 | ben: null | v
box e 9.6,0.1,2.2 4 | ana: Faro | b
box m 0,1.6,5.6 Notebook of the cleaner | | x
box o 6.4,1.6,5.4 New segment | | x
note n 0,3.2,11.8 cleanup.policy=compact: for every key, the last value must remain | | x
# When does it start? | When at least half of the closed part is "dirty", meaning not compacted yet.
n: | g | | min.cleanable.dirty.ratio = 0.5. The active segment is never touched
# First pass: only read | For each key, it notes the highest offset. 24 bytes per key: a fingerprint and the number.
m: ana: 4, ben: 3 | t
a>m | b
&c>m | b
!e
n: | v | | The notebook has 128 MB. That's enough for about 5 million different keys per pass
# Second pass: copy | Is there a higher number for this key in the notebook? Then leave it out.
a: 0 < 4: out | r
b: 1 < 3: out | r
c: 2 < 4: out | r
o: 3 ben: null, 4 ana: Faro | t
e>o | t
&d>o | t
n: | t | | The offsets remain 3 and 4. Gaps are allowed: readers simply jump over them
# Swap | The new file takes the place of the old ones, in one move.
a: . | x
b: . | x
c: . | x
o: now in use | t
# And ben? | His tombstone stays for 24 hours, so that all readers learn of it. Then it goes, too.
d: goes after 24 h | g
n: | g | | A reader who's away for longer never hears that ben was deleted: delete.retention.ms
# Your own test | Compaction runs in the background, so you never know exactly when.
kafka$ kafka-configs.sh $BS --entity-type brokers --entity-name 1 --describe --all | grep -oE '^ +(log.cleaner.min.cleanable.ratio|log.cleaner.dedupe.buffer.size|log.cleaner.delete.retention.ms|log.cleaner.backoff.ms)=[^ ]*' | tr -d ' '
~ log.cleaner.backoff.ms=15000
~ log.cleaner.dedupe.buffer.size=134217728
~ log.cleaner.delete.retention.ms=86400000
~ log.cleaner.min.cleanable.ratio=0.5
`),
table(["File","Contents","Good to know"],
["<code>…0.log</code>","The batches, one after the other","<code>segment.bytes</code> = 1 GB, <code>segment.ms</code> = 7 days"],
["<code>…0.index</code>","8 bytes per entry: offset (relative) and position","One entry per 4 KB of log. At most 10 MB"],
["<code>…0.timeindex</code>","12 bytes per entry: time and offset (relative)","Used by <code>offsetsForTimes</code> and time-based retention"],
["<code>…0.snapshot</code>","Per producer: ID, epoch, last sequence number","Recognises duplicates even after a restart"],
["<code>leader-epoch-checkpoint</code>","From which offset on was which leader in charge?","Decides what's cut off after a failover"],
["<code>partition.metadata</code>","The ID of the topic","A topic deleted and created again has a different ID"],
["<code>…0.txnindex</code>","Aborted transactions","Only if there are any"]),
code("Clear out: the settings of a topic","bash",`# Time and size: whatever is reached first. Size counts PER PARTITION
kafka-configs.sh $BS --alter --entity-type topics --entity-name clicks \\
  --add-config retention.ms=86400000,retention.bytes=10737418240,segment.ms=3600000

# Only the newest per key, for master data and states
kafka-configs.sh $BS --alter --entity-type topics --entity-name customers \\
  --add-config cleanup.policy=compact,min.cleanable.dirty.ratio=0.2,max.compaction.lag.ms=3600000

# Both: the newest per key, and nothing older than 30 days
#   cleanup.policy=[compact,delete],retention.ms=2592000000

# Tiered storage (the broker needs a plugin for the storage):
#   remote.storage.enable=true, local.retention.ms=86400000   1 day here, the rest in S3`),
cards(["Why no fsync?","gold","By default, Kafka never tells Linux to write to the disk at once","Safety comes from <b>copies on several machines</b>, not from one disk","All copies lose power together? Then the last seconds can be gone. So: different zones"],["Tiered storage","blue","Closed segments are copied to object storage","Brokers only keep hours instead of weeks","Moving a partition becomes much faster","Reading old data takes a little longer. Compacted topics aren't supported"],["What's faster: hard disk or SSD?","teal","Reading and writing in order is quick on both","SSDs win with many partitions and readers that lag behind","Several disks: list them in <code>log.dirs</code>"]));

ask("kin","A consumer asks for all messages from 9 o'clock on. Which file does the broker look in first?",[".log",".timeindex",".snapshot","leader-epoch-checkpoint"],1,"Time to offset. After that, .index gives the position in the .log file.");
ask("kin","What does the cleaner never touch?",["The oldest segment","The active segment","Segments with keys","Compressed segments"],1,"It's still being written to. That's why the newest value may appear several times for a while.");
ask("kop","A topic with 12 partitions has retention.bytes=10 GB. How large can one copy of the topic get, roughly?",["10 GB","120 GB","1.2 GB","Without limit"],1,"The limit is per partition: 12 × 10 GB. With three copies, 360 GB in the cluster.");

mod("kafkalog","kin",{id:"kafkaprod",title:"The producer inside: batches, partitioner and sequence numbers",short:"Producer internals",blurb:"What happens between send() and the answer, and why nothing is stored twice.",
lede:"<code>send()</code> looks like one step. In fact, your message goes through <b>five stations</b> before it even touches the network. If you know them, you know where to turn when it's too slow, when memory runs out, or when a message arrives twice.",
tags:["serializer","partitioner","accumulator","linger.ms","batch.size","idempotence","in-flight"],
analogy:{icon:"🚌",t:"The bus stop",p:"Messages are passengers. For each <b>partition</b>, there's a stop with a bus. The bus leaves when it's <b>full</b> (batch.size) or when the <b>waiting time</b> is over (linger.ms). A full bus costs hardly more petrol than an empty one. That's why Kafka likes waiting for 5 milliseconds."},
remember:["send() only puts the message into memory. A second thread does the sending.","Larger batches = more messages per second and better compression, for a few milliseconds of waiting.","Producer ID + sequence number: the broker recognises a repeated batch and doesn't store it again."],
traps:["Not looking at the result of send(). Then you never learn that a message was lost.","Calling flush() after every message. Then every bus drives with a single passenger."],
qc:[{q:"Your producer blocks in send() for 60 seconds and then reports a TimeoutException. What's the likely reason?",o:["The message is too large","buffer.memory is full, because the brokers are slower than your program","The topic has too many partitions","The key is missing"],a:1,e:"32 MB are waiting to be sent. max.block.ms is how long send() waits for room."},{q:"The answer of the broker is lost, and the producer sends the batch again. What does the broker do with idempotence on?",o:["Stores it twice","Recognises producer ID and sequence number, and only answers","Deletes the first one","Stops the partition"],a:1,e:"It remembers the last five batches of each producer per partition."}]},`
Serializer: Turns your object into bytes.
Partitioner: Chooses the partition.
Accumulator: The buffer with the batches that aren't sent yet.
Sender: The thread in the background that talks to the brokers.
Linger: How long to wait for more messages, 5 ms by default.
In flight: Sent, but not confirmed yet.
Producer ID: The number a producer gets from the broker when it starts.
Sequence number: The running number of the messages, per partition.`,
{h:"Watch it happen"},
anim("Five stations before the network","What send() really does",`
box a 0,1.3,2.2 Program | send(order) | b
box s 2.9,1.3,2.2 Serializer | | x
box p 5.8,1.3,2.2 Partitioner | | x
box q0 8.8,0.1,3 Batch for P0 | | x | 0
box q1 8.8,1.3,3 Batch for P1 | | x | 0
box q2 8.8,2.5,3 Batch for P2 | | x | 0
box t 2.9,2.8,2.6 Sender | own thread | x
box k 0,2.8,2.2 Broker | | x
note n 0,4.2,11.8 One message with the key ana | | x
# To bytes | The key and the value are turned into bytes. Interceptors may add headers before that.
a>s | b
s: 214 bytes | t
# Which partition? | Is there a key? murmur2(key) modulo the number of partitions.
s>p | b
p: ana: P1 | t
n: | v | | Without a key: stick to one partition until about 16 KB are full, then the next one
# Into the buffer | The message is put with the others for the same partition. And send() is finished!
p>q1 | b
q1: 214 B of 16 KB | t | 5
a: goes on working | t
n: | t | | It returned after a few microseconds. Nothing has been sent yet
# More come along | The batch fills up. The whole batch is compressed, not each message.
p>q1*4 | b
q1: 16 KB: full | g | 100
q0: 3 KB | b | 20
q2: 1 KB | b | 8
# Off it goes | Full, or 5 ms over. The sender takes the batches of all partitions that live on this broker.
q1>t | t
t>k 1 request | t
q1: . | x | 0
q0: . | x | 0
q2: . | x | 0
k: saved | t
k>t ok | t
n: | t | | Now your callback is called: partition, offset, or the error
`),
anim("Waiting makes it faster","linger.ms and batch.size, measured",`
box a 0,0.3,3.6 Every message at once | linger.ms=0 | x
box b 0,1.6,3.6 Wait 5 ms | linger.ms=5 (default) | x
box c 0,2.9,3.6 Wait 50 ms | + 128 KB + lz4 | x
box ra 4.6,0.3,7.2 Work for the broker | | x | 0
box rb 4.6,1.6,7.2 Work for the broker | | x | 0
box rc 4.6,2.9,7.2 Work for the broker | | x | 0
note n 0,4.3,11.8 100,000 messages of 200 bytes, sent at an even pace of 20,000 a second | | x
# Without waiting | Many tiny requests. Each one costs a header, a system call, a place in the queue.
ra: many small requests | r | 95
# 5 milliseconds | At 20,000 a second, about 100 messages come together in this time.
rb: about 100 per batch | t | 25
n: | t | | 5 ms × 20 messages per ms = 100 messages. Since Kafka 4.0, that's the default
# 50 milliseconds | Larger batches are easier to compress: similar data is close together.
rc: about 650 per batch, compressed | t | 8
n: | g | | 128 KB / 200 bytes = 655: here the batch is full before the 50 ms are over
# Try it | The tool measures by itself. Your numbers will be different.
$ kafka-producer-perf-test.sh --topic perf --num-records 100000 --record-size 200 \\
$   --throughput -1 --command-property bootstrap.servers=localhost:9092 linger.ms=50 batch.size=131072 compression.type=lz4
n: | t | | Compare records/sec and the 99th percentile, not only the average
# When is waiting wrong? | If a person waits for each message. And if only one comes a minute, linger costs 5 ms for nothing.
n: | g | | Even then: 5 ms. A person notices from about 100 ms on
`),
anim("Has this one been here before?","Producer ID and sequence numbers",`
box p 0,1.3,2.8 Producer | ID 77 | b
box l 5,1.3,3 Leader P1 | last: none | t
box d 9.2,1.3,2.6 Log | | x
note n 0,2.8,11.8 enable.idempotence=true is the default | | x
# First batch | Messages 0 to 9. The broker notes: from 77, up to 9.
p>l seq 0 | b
l: 77: up to 9 | t
l>d | t
d: 0–9 | t
l>p ok | t
# Second batch: the answer is lost | It's saved, but the producer doesn't know that.
p>l seq 10 | b
l: 77: up to 19 | t
l>d | t
d: 0–19 | t
l/p ok | r
p: ID 77, waiting … | g
# Once more | The same batch with the same number. 10? I've had that already!
p>l seq 10 | g
l: 10: known | g
l>p ok, duplicate | t
p: ID 77 | b
n: | t | | It answers "ok" with the old offset, and writes nothing
# A gap | Batch 30 comes, but 20 is missing. The broker refuses it.
p>l seq 30 | r
l: expected 20 | r
l>p OUT_OF_ORDER | r
n: | r | | The producer sends 20 first, then 30. So the order remains right, even with 5 requests on the way
# The limits | It remembers the last 5 batches. That's why at most 5 may be in flight.
l: last 5 batches | v
n: | g | | A restarted producer gets a new ID. If it sends again what it sent before the crash, it's stored twice. For that, there are transactions
`),
table(["Setting","Default (4.2)","What it does"],
["<code>acks</code>","all","How many copies must confirm"],
["<code>enable.idempotence</code>","true","No duplicates through repeating"],
["<code>linger.ms</code>","5","Waiting for more messages"],
["<code>batch.size</code>","16,384 bytes","Largest batch per partition. For throughput: 65,536 to 262,144"],
["<code>compression.type</code>","none","<code>lz4</code> is quick, <code>zstd</code> is smaller. Almost always worth it"],
["<code>buffer.memory</code>","32 MB","All waiting batches together"],
["<code>max.block.ms</code>","60,000","How long <code>send()</code> waits when the buffer is full"],
["<code>max.in.flight.requests.per.connection</code>","5","More isn't allowed with idempotence"],
["<code>request.timeout.ms</code>","30,000","Waiting for one answer"],
["<code>delivery.timeout.ms</code>","120,000","Waiting altogether, all repeats included. After that: an error"],
["<code>max.request.size</code>","1,048,576 bytes","The topic's <code>max.message.bytes</code> must fit it"]),
code("A producer that reports its errors","java",`var p = new Properties();
p.put("bootstrap.servers", "kafka1:9092,kafka2:9092");
p.put("key.serializer",   "org.apache.kafka.common.serialization.StringSerializer");
p.put("value.serializer", "org.apache.kafka.common.serialization.StringSerializer");
p.put("compression.type", "lz4");
p.put("linger.ms", "20");
p.put("batch.size", "65536");

try (var producer = new KafkaProducer<String, String>(p)) {
  producer.send(new ProducerRecord<>("orders", "ana", json), (meta, err) -> {
    if (err != null) log.error("not saved: {}", json, err);          // after 2 minutes at the latest
    else             log.debug("{}-{} @ {}", meta.topic(), meta.partition(), meta.offset());
  });
}   // close() sends what's still in the buffer. Without it, the last messages are lost`),
cards(["Partition for a key","accent","<code>(murmur2(key) &amp; 0x7fffffff) % partitions</code>","More partitions: the same key suddenly lands somewhere else","Other languages (librdkafka) use CRC32 by default: set <code>partitioner=murmur2_random</code> if Java also writes to the topic"],["Which errors does it repeat?","gold","<b>Repeated</b>: leader has moved, timeout, not enough copies","<b>Not repeated</b>: message too large, no permission, unknown format","For these, your program must decide: log, dead letter topic, stop"]));

ask("kin","Your program crashes right after send() returned. Is the message safe?",["Yes, always","Not necessarily: it may still be in the buffer","Yes, because acks=all","Only with a key"],1,"send() returns as soon as the message is in the buffer. Only the callback says that it's saved.");
ask("kin","A Java service and a Python service (librdkafka) write to the same topic with the same keys. The order per key is wrong. Why?",["Python is too slow","They use different hash functions, so the same key goes to different partitions","Kafka forbids two languages","The key is too long"],1,"Java: murmur2. librdkafka: CRC32. Set the same partitioner everywhere.");
ask("kop","You want more throughput, and 30 ms more waiting is fine. Where do you start?",["acks=0","linger.ms and batch.size up, compression.type=lz4 or zstd","More brokers","max.in.flight=100"],1,"Large, compressed batches relieve the network, the disk and the CPU of the brokers.");

mod("kafkasafe","kin",{id:"kafkarepl",title:"The replication protocol: high watermark, leader epoch, ISR",short:"Replication internals",blurb:"How copies stay the same, what readers may see, and what's cut off after a failover.",
lede:"Three copies of a partition, and at any moment one may fall over. How do they all know <b>up to where</b> everything's safe? With two numbers and a simple rule. Follow them step by step: it's the heart of Kafka.",
tags:["LEO","high watermark","ISR","leader epoch","truncation","ELR","unclean election"],
analogy:{icon:"✍️",t:"Dictation",p:"The teacher (<b>leader</b>) writes on the board, the pupils (<b>followers</b>) copy. Each says which line they're on. The teacher draws a mark under the last line that <b>everyone</b> has: the high watermark. Only what's above the mark may be read out. If the teacher falls ill, a pupil who had everything goes on."},
remember:["High watermark = what all in-sync copies have. Consumers only see that far.","A follower's fetch request at offset 8 also says: \"I've got everything up to 7\".","After a failover, everybody first finds the place where they last agreed, and cuts off what comes after it."],
traps:["min.insync.replicas = replication factor. Then every restart of a broker stops the writing.","Turning on unclean leader election to get going again, without knowing that confirmed messages disappear."],
qc:[{q:"The leader has offset 0–9, follower A 0–9, follower B 0–7, all in sync. Up to where may a consumer read?",o:["Up to 9","Up to 7","Up to 8","Nothing"],a:1,e:"The high watermark is 8: the first offset that not everyone has. So 7 is the last visible message."},{q:"A follower is 40 seconds behind. What happens?",o:["Nothing","After 30 seconds, it's taken out of the ISR, and the high watermark no longer waits for it","It's deleted","It becomes leader"],a:1,e:"replica.lag.time.max.ms = 30 s. When it has caught up, it's added again."}]},`
LEO: Log end offset: the number the next message will get. Each copy has its own.
High watermark (HW): Up to here, all in-sync copies have everything.
In-sync replica: A copy that was level with the leader within the last 30 seconds.
Leader epoch: The number of the term of office. Each new leader counts up by 1.
Truncate: Cutting off the end of the log because it doesn't agree with the new leader.
ELR: Eligible leader replicas: not in the ISR any more, but guaranteed to have everything confirmed.
Unclean election: Making a copy the leader although something's missing in it.`,
{h:"Watch it happen"},
anim("Two numbers per copy","LEO and high watermark",`
box p 0,1.3,2 Producer | acks=all | b
box l 3.2,0.1,4 Leader | end 5 | t
box a 3.2,1.3,4 Follower A | end 5 | t
box b 3.2,2.5,4 Follower B | end 5 | t
box h 8.6,0.1,3.2 High watermark | 5 | v
box c 8.6,1.9,3.2 Consumer | sees 0–4 | b
note n 0,3.9,11.8 Everyone has the messages 0 to 4. The next one will be number 5 | | x
# A new message | The leader appends it. Its end is now 6. The mark stays at 5.
p>l | b
l: end 6 | g
c>l from 5? | b
n: | g | | The consumer asks for number 5 and has to wait. It isn't safe yet
# The followers fetch | They're readers like any other: "Give me everything from 5".
a>l from 5 | v
l>a message 5 | t
a: end 6 | t
# The clever bit | On the next fetch, A asks from 6. That tells the leader: A has got 5.
a>l from 6 | v
l: A has 5 | g
n: | v | | No separate confirmation. The question itself is the receipt
# B as well | Now everyone in the ISR has 5. The mark moves on.
b>l from 5 | v
l>b message 5 | t
b: end 6 | t
b>l from 6 | v
h: 6 | t
# Now it counts | The producer gets its answer, and the consumer its message.
l>p ok | t
c: sees 0–5 | t
n: | t | | The followers learn the new mark with the next answer. So theirs is always a tiny bit behind
`),
anim("Who's still keeping up?","The ISR shrinks and grows",`
box l 0,0.1,3.6 Leader (1) | | t
box a 0,1.3,3.6 Follower 2 | | t
box b 0,2.5,3.6 Follower 3 | | t
box i 5,0.1,3 ISR | 1, 2, 3 | t
box e 5,1.3,3 ELR | empty | x
box w 9,0.1,2.8 Writing | acks=all | t
box r 9,2.5,2.8 min.insync | 2 | v
note n 0,3.9,11.8 Three copies, two of them must confirm | | x
# Follower 3 is slow | Its disk is dying. It's been behind for 30 seconds.
b: 40 s behind | r
i: 1, 2 | g
n: | g | | From now on, nobody waits for 3 any more. Writing goes on. Under-replicated: 1
# Follower 2 falls over | Only the leader is left. One is less than min.insync.replicas.
a: gone | r
i: 1 | r
e: 2 | g
w: NOT_ENOUGH_REPLICAS | r
n: | r | | Nothing new is accepted with acks=all. And the high watermark stands still
# The leader falls over, too | The ISR is empty. But the controller remembers: 2 had everything that was ever confirmed.
l: gone | r
i: nobody | r
n: | g | | Before, you'd have had to wait for 1, or risk losing something. That's what the ELR is for
# 2 comes back | It's in the ELR, so it may take over, without any loss.
a: leader | t
i: 2 | t
e: empty | x
n: | t | | Eligible leader replicas: on by default in new clusters since Kafka 4.1
# And if only 3 comes back? | It's missing messages. By default, Kafka waits instead of losing them.
kafka$ kafka-configs.sh $BS --entity-type brokers --entity-name 1 --describe --all | grep -oE '^ +(unclean.leader.election.enable|replica.lag.time.max.ms|min.insync.replicas)=[^ ]*' | tr -d ' '
~ min.insync.replicas=1
~ replica.lag.time.max.ms=30000
~ unclean.leader.election.enable=false
n: | r | | unclean.leader.election.enable=true would let it. Then the confirmed messages are gone for good
`),
anim("Who's right after the failover?","Leader epoch and truncation",`
box a 0,0.1,2.4 Broker 1 | leader, epoch 4 | t
box a1 2.8,0.1,2 5 | epoch 4 | b
box a2 5,0.1,2 6 | epoch 4 | b
box a3 7.2,0.1,2 7 | epoch 4 | g
box b 0,1.7,2.4 Broker 2 | follower | v
box b1 2.8,1.7,2 5 | epoch 4 | b
box b2 5,1.7,2 6 | epoch 4 | b
box? b3 7.2,1.7,2 7 | epoch 5 | t
box k 9.7,0.9,2.1 Controller | | a
note n 0,3.2,11.8 Message 7 has only reached the leader. It hasn't been confirmed to anyone | | x
# The leader falls over | The controller makes broker 2 the leader and counts up: epoch 5.
a: gone | r
k>b epoch 5 | a
b: leader, epoch 5 | t
# Life goes on | A new message comes. It also gets the number 7, but epoch 5.
+b3
n: | g | | Now there are two different messages with the number 7!
# Broker 1 comes back | It's a follower now. First it asks: "Where did epoch 4 end for you?"
a: follower | v
a>b epoch 4: till where? | v
b>a up to 6 | t
# Cut off | Everything after 6 goes. Then it copies from the new leader.
a3: cut off | r
a3: . | x
b3>a3 | t
a3: epoch 5 | t
n: | t | | Both have the same again. The old 7 was never confirmed, so nobody was promised anything
# Where's that written? | In a small file in the folder of the partition: epoch and first offset.
kafka$ kafka-topics.sh $BS --create --topic epo --partitions 1 | tail -1; echo a | kafka-console-producer.sh $BS --topic epo; cat /tmp/kraft-combined-logs/epo-0/leader-epoch-checkpoint
~ Created topic epo.
~ 0
~ 1
~ 0 0
n: | v | | Read: version 0, 1 entry, epoch 0 begins at offset 0
`),
sq("One write with acks=all, message by message","What goes over the network",`Producer ; Leader ; Follower A ; Follower B
1>2 1 Produce, offset 5 | b
2! 1 append, end = 6
3>2 2 Fetch from 5 | v
2>3 2 record 5, HW 5 | t
4>2 2 Fetch from 5 | v
2>4 2 record 5, HW 5 | t
3>2 3 Fetch from 6 | v
4>2 3 Fetch from 6 | v
2! 3 both have it: HW = 6
2>1 4 ok, offset 5 | t
2>3 5 nothing new, HW 6 | t
1. The leader writes first and doesn't answer yet.
2. Both followers fetch the record. They still get the old high watermark with it.
3. Their next request asks from 6. That's how the leader knows that 5 has arrived.
4. Only now does the producer get its answer.
5. The followers learn of the new mark. If a leader fails before that, the new one works it out again.`),
table(["Situation (3 copies, min.insync 2)","Reading","Writing with acks=all","What to do"],
["All in sync","Yes","Yes","Nothing"],
["One copy missing","Yes","Yes","Repair it today. Alarm: UnderReplicatedPartitions &gt; 0"],
["Two copies missing","Yes, up to the high watermark","<b>No</b>: NOT_ENOUGH_REPLICAS","At once. Alarm: UnderMinIsrPartitionCount &gt; 0"],
["All three missing","No","No","OfflinePartitionsCount &gt; 0. Bring back the one that was last in the ISR or is in the ELR"]),
code("Look at the state","bash",`kafka-topics.sh $BS --describe --topic orders
# Topic: orders  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2  Elr:   LastKnownElr:

kafka-topics.sh $BS --describe --under-replicated-partitions    # one copy or more is missing
kafka-topics.sh $BS --describe --under-min-isr-partitions       # writing isn't possible
kafka-topics.sh $BS --describe --unavailable-partitions         # no leader

# After a restart: give the leadership back to the preferred leaders
kafka-leader-election.sh $BS --election-type preferred --all-topic-partitions`),
cards(["How much later is a follower?","blue","Usually a few milliseconds","It asks as soon as it has the last answer. With nothing new, the leader holds the request for up to 500 ms","Different zones: add 1 to 2 ms"],["Reading from the nearest copy","teal","Consumers can also read from a follower: <code>client.rack</code> plus <code>replica.selector.class=…RackAwareReplicaSelector</code>","Saves money for traffic between zones","Costs a little delay: the follower learns the high watermark later"]));

ask("kin","Why does a consumer never see a message that later disappears in a clean failover?",["Consumers are slow","It only sees up to the high watermark, and every possible new leader has that much","Kafka never loses anything","Because of the timestamps"],1,"That's exactly what the mark is for.");
ask("kin","Broker 1 was leader, crashes and comes back. Its last two messages were never copied. What happens to them?",["They're sent to the others","They're cut off, since the new leader doesn't have them","They become a new topic","The cluster stops"],1,"With acks=all, nobody had a confirmation for them. With acks=1, someone did, and that's the danger.");
ask("kop","Which combination survives the loss of one broker without stopping, and never confirms with fewer than two copies?",["RF 3, min.insync.replicas 3","RF 3, min.insync.replicas 2, acks=all","RF 2, min.insync.replicas 2","RF 3, acks=1"],1,"The usual setting for important data.");
