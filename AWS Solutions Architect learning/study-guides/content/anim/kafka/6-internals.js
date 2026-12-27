mod("kafkarepl","kin",{id:"kafkagroup",title:"The consumer inside: fetching, coordinator, bookmarks",short:"Consumer internals",blurb:"Long polling, the offsets topic, and the new way of sharing out partitions.",
lede:"A consumer asks for messages in a loop. That sounds simple, but behind it are <b>a waiting trick</b>, <b>a topic full of bookmarks</b> and <b>a coordinator</b> who shares out the work. This is where most of the trouble comes from in practice, so it's worth a close look.",
tags:["fetch","long polling","group coordinator","__consumer_offsets","KIP-848","assignor"],
analogy:{icon:"🎼",t:"A choir",p:"The <b>group</b> is the choir, the <b>partitions</b> are the voices. The <b>coordinator</b> (one of the brokers) has the list: who sings what. In the old days, everyone stopped when somebody new came, and the parts were shared out from the beginning. With the <b>new protocol</b>, only the one who hands over a part is quiet for a moment."},
remember:["The broker holds a fetch for up to 500 ms if there's nothing new. So nobody has to ask again and again.","Bookmarks are messages in the topic __consumer_offsets. The leader of the partition is the coordinator.","group.protocol=consumer: the broker shares out the partitions, step by step, without stopping everyone."],
traps:["A new group.id at every start. Then the bookmarks are never found again.","Committing after each message. Each commit is a message in Kafka, too."],
qc:[{q:"Which broker is the coordinator of the group billing?",o:["The one with the lowest number","The leader of the partition hash(group) % 50 of __consumer_offsets","The controller","Each consumer chooses one"],a:1,e:"If it fails, the next leader of this partition reads the bookmarks and carries on."},{q:"A group has been switched off for 8 days. On restarting, it begins at the newest message. Why?",o:["Kafka deleted the topic","The bookmarks were deleted after 7 days without members (offsets.retention.minutes)","The key is missing","A bug"],a:1,e:"Then auto.offset.reset counts. Its default is latest: everything in between is skipped."}]},`
Fetch: The request with which a consumer gets messages.
Long polling: The server waits with the answer until there's something, or time is over.
Group coordinator: The broker that looks after a group.
Commit: Writing the bookmark into Kafka.
Assignor: The rule for sharing out the partitions.
Heartbeat: The regular sign of life to the coordinator.
Member epoch: The number that says which version of the plan a member knows.`,
{h:"Watch it happen"},
anim("Asking without being a nuisance","fetch.min.bytes and fetch.max.wait.ms",`
box c 0,1.3,2.6 Consumer | poll() | b
box v 0,2.7,2.6 In stock | 0 | x
box l 5,1.3,2.8 Leader P0 | up to 100 | t
box w 9,1.3,2.8 Waiting room | | x
note n 0,4.1,11.8 The consumer has read everything. What now? Ask again every millisecond? | | x
# Ask | "Anything from 101?" There isn't. The leader doesn't say no. It keeps the request.
c>l from 101 | b
l>w | g
w: up to 500 ms | g
n: | g | | fetch.max.wait.ms = 500. It costs nobody any CPU
# There's something! | The first message is enough, as fetch.min.bytes is 1. Off with it.
l: up to 101 | t
w: . | x
l>c 101 | t
n: | t | | So the delay is a few milliseconds, although the consumer only "asks"
# And if there's plenty? | A whole portion comes: up to 1 MB per partition, 50 MB altogether.
l: up to 9,000 | t
c>l from 102 | b
l>c 5,000 messages | t
v: 5,000 | t
# poll() gives you 500 at most | The rest stays in stock. The next poll() is served from there, without the network.
v: 4,500 | b
n: | t | | max.poll.records changes only this last step, not what goes over the network
# For more throughput | Let the broker wait until 100 KB have come together. Fewer, larger answers.
$ fetch.min.bytes=100000
$ fetch.max.wait.ms=500
n: | g | | If little comes in, you now wait up to half a second. Good for statistics, bad for alarms
`),
anim("Where are the bookmarks?","The topic __consumer_offsets",`
box c 0,0.4,2.6 billing | read up to 41 | b
box h 3.6,0.4,2.8 hash % 50 | | x
box k 7.6,0.4,4.2 __consumer_offsets-9 | led by broker 3 | x
box m 7.6,1.7,4.2 In memory | | x
box o 0,2.7,5.6 Written | | x
note n 0,4.1,11.8 The group billing wants to save where it is | | x
# Who's responsible? | The name of the group decides. Always the same partition, so always the same broker.
c>h billing | b
h: billing: 9 | v
h>k | v
n: | v | | Calculated as in Java: "billing".hashCode() is -109829509. Without the sign, modulo 50: 9
# A message like any other | The key says who and what, the value says how far.
c>k commit | b
k: + 1 message | t
o: key: billing, orders, 0 / value: 42 | t
n: | t | | The number is the NEXT one to read: 42, not 41
# And in memory | So that a question for the bookmark is answered at once.
k>m | t
m: billing, orders-0: 42 | t
# Only the newest counts | The topic is compacted. A million commits, and in the end only the last one per partition is left.
o: compacted: one per key | t
# Look at your group | LAG is the difference between the end and the bookmark.
kafka$ kafka-topics.sh $BS --create --topic grp-a --partitions 1 | tail -1; seq 1 10 | kafka-console-producer.sh $BS --topic grp-a; kafka-console-consumer.sh $BS --topic grp-a --group billing --from-beginning --max-messages 6 2>/dev/null | tr '\\n' ' '; echo; kafka-consumer-groups.sh $BS --describe --group billing 2>/dev/null | awk 'NF>5{print $1,$2,$3,$4,$5,$6}'
~ Created topic grp-a.
~ 1 2 3 4 5 6
~ GROUP TOPIC PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
~ billing grp-a 0 6 10 4
# If the coordinator falls over | Another copy becomes leader, reads the partition into memory, and goes on.
k: led by broker 1 | g
m: being read … | g
m: billing, orders-0: 42 | t
n: | g | | For a second or two, consumers see COORDINATOR_LOAD_IN_PROGRESS. The client repeats it by itself
`),
anim("Sharing out without stopping everyone","The new group protocol (KIP-848)",`
box a 0,0.2,2.6 Worker A | P0 P1 P2 | b
box b 0,2.6,2.6 Worker B | not here yet | x
box k 5,1.4,3 Coordinator | plan 1 | a
box p 9.2,0.2,2.6 Plan for A | P0 P1 P2 | x
box q 9.2,2.6,2.6 Plan for B | | x
note n 0,4,11.8 group.protocol=consumer. A works alone and has all three partitions | | x
# B comes along | It says hello with a heartbeat. The coordinator makes a new plan by itself.
b: hello! | v
b>k heartbeat | v
k: plan 2 | a
p: P0 P1 | g
q: P2 | g
n: | v | | In the old protocol, one of the clients calculated the plan, and all the others waited for it
# First hand over | With the next heartbeat, A learns: give P2 back. P0 and P1 simply go on.
a>k heartbeat | b
k>a without P2 | a
a: P0 P1, saving P2 | g
# Handed over | A saves the bookmark of P2 and reports it.
a>k P2 is free | t
a: P0 P1 | t
p: P0 P1 | t
# Only now take over | B gets P2. At no time did two have the same partition.
k>b take P2 | t
b: P2 | t
q: P2 | t
n: | t | | P0 and P1 never stopped. In the old protocol (eager), all three would have stood still
# What can you set? | Heartbeat and session time are now with the broker, no longer with each client.
kafka$ kafka-configs.sh $BS --entity-type brokers --entity-name 1 --describe --all | grep -oE '^ +group.consumer.(assignors|heartbeat.interval.ms|session.timeout.ms)=[^ ]*' | tr -d ' '
~ group.consumer.assignors=uniform,range
~ group.consumer.heartbeat.interval.ms=5000
~ group.consumer.session.timeout.ms=45000
n: | g | | Clients still use the classic protocol by default in 4.2. You have to switch it on
`),
table(["","classic","consumer (KIP-848)"],
["Who makes the plan?","One of the consumers","The coordinator, on the broker"],
["What does everyone else do?","Eager: stand still. Cooperative: two rounds","Go on. Only the affected partition stops for a moment"],
["Assignors","<code>range</code>, <code>roundrobin</code>, <code>sticky</code>, <code>cooperative-sticky</code> in the client","<code>uniform</code>, <code>range</code> on the broker"],
["Heartbeat / session","3 s / 45 s, in the client","5 s / 45 s, on the broker"],
["Switching on","The default","<code>group.protocol=consumer</code>. A rolling restart is enough"],
["Turned off by","","<code>session.timeout.ms</code> in the client is then no longer allowed"]),
table(["Setting of the consumer","Default","Meaning"],
["<code>fetch.min.bytes</code>","1","Answer as soon as this much is there"],
["<code>fetch.max.wait.ms</code>","500","… or when this time is over"],
["<code>max.partition.fetch.bytes</code>","1 MB","Per partition and answer"],
["<code>max.poll.records</code>","500","Per poll()"],
["<code>max.poll.interval.ms</code>","300,000","Longer without poll(): out of the group"],
["<code>enable.auto.commit</code>","true, every 5 s","Convenient, but can commit something you haven't finished"],
["<code>auto.offset.reset</code>","latest","Without a bookmark: from the end. <code>earliest</code>: from the beginning"],
["<code>isolation.level</code>","read_uncommitted","<code>read_committed</code> for transactions"],
["<code>group.instance.id</code>","none","A fixed name: a short restart causes no new sharing out"]),
code("Read, work, save","python",`from confluent_kafka import Consumer          # pip install confluent-kafka
c = Consumer({"bootstrap.servers": "localhost:9092", "group.id": "billing",
              "group.protocol": "consumer", "auto.offset.reset": "earliest",
              "enable.auto.commit": False})
c.subscribe(["orders"])
try:
    while True:
        msg = c.poll(1.0)
        if msg is None: continue
        if msg.error(): print(msg.error()); continue
        save(msg.key(), msg.value())             # must cope with a repetition
        c.commit(msg, asynchronous=False)        # simple. Faster: every 100 messages
finally:
    c.close()                                    # says goodbye: partitions are free at once`),
cards(["How many consumers?","accent","At most as many as there are partitions. The others sit around","Rule: partitions = target throughput / throughput of one consumer, rounded up generously"],["Reset the bookmark","gold","<code>kafka-consumer-groups.sh … --reset-offsets --to-datetime 2027-01-15T09:00:00.000 --topic orders --dry-run</code>","First with <code>--dry-run</code>, then with <code>--execute</code>","The group must be stopped for it"]));

ask("kin","A consumer asks for messages, and there's nothing new. What does the broker do by default?",["Answers at once with nothing","Holds the request for up to 500 ms and answers as soon as something comes","Closes the connection","Sends the last message again"],1,"Long polling: little traffic, and still quick.");
ask("kin","In which topic are the bookmarks of all groups?",["__transaction_state","__consumer_offsets","__cluster_metadata","In a file at the consumer"],1,"50 partitions by default, compacted.");
ask("kop","Every deployment of your 20 consumers causes a long standstill. What helps most?",["Fewer partitions","group.protocol=consumer, or a fixed group.instance.id with a short restart","A larger heap","acks=0"],1,"The new protocol only moves what's needed. With a fixed name, the partition waits for its owner to come back.");

mod("kafkacode","kin",{id:"kafkatxn",title:"Transactions step by step",short:"Transactions",blurb:"Read, calculate, write and move the bookmark on: all of it or nothing.",
lede:"A program reads an order, writes an invoice, and moves its bookmark on. If it crashes in between, there are two invoices, or none. With a <b>transaction</b>, all three count together. You watch how Kafka does that, although the messages lie on different brokers.",
tags:["transactional.id","coordinator","epoch","fencing","markers","LSO","read_committed"],
analogy:{icon:"🔏",t:"The notary",p:"Several contracts are to become valid together. Everybody signs, but they stay in the notary's drawer. Only when the <b>notary</b> (transaction coordinator) puts the date in his book are they valid, all at once. Then he puts a <b>stamp</b> on each contract. Whoever reads properly (<code>read_committed</code>) only believes contracts with a stamp."},
remember:["The messages are in the log at once. Only the stamp (marker) at the end says whether they count.","The decision is one single record in __transaction_state: PREPARE_COMMIT.","transactional.id: the fixed name. Whoever comes later under this name locks out the older one."],
traps:["Believing that it covers your database or an e-mail. It only holds inside Kafka.","Forgetting isolation.level=read_committed. Then the reader sees aborted messages as well."],
qc:[{q:"A transaction stays open for 50 seconds. What do read_committed consumers of the topic notice?",o:["Nothing","They wait: they only read up to the first open transaction (LSO)","They get everything twice","They crash"],a:1,e:"Keep transactions short: 100 ms to a few seconds."},{q:"An old copy of your service wakes up after a long pause and wants to commit. A new one with the same transactional.id is running already. What happens?",o:["Both commit","The old one is refused: its epoch is out of date","The new one is stopped","Kafka stops"],a:1,e:"ProducerFencedException. That's how a zombie is kept from doing damage."}]},`
Transactional ID: The fixed name of a producer that survives restarts.
Transaction coordinator: The broker that keeps the book on transactions.
Marker: A tiny message in every partition: committed, or aborted.
LSO: Last stable offset: up to here, no transaction is open.
Zombie: A program believed dead that wakes up again.
Fencing: Locking out the zombie with a higher number.`,
{h:"Watch it happen"},
anim("The whole way of a transaction","From begin to the stamp",`
box p 0,1.3,2.6 Service | pay-1 | b
box k 4.4,0,3.2 Coordinator | | a
disk t 9,0,2.8 Its book | | x
box a 4.4,1.3,3.2 invoices-0 | | x
box b 4.4,2.6,3.2 stock-2 | | x
box o 9,2.6,2.8 Bookmark | orders: 41 | x
note n 0,4,11.8 One order read (number 41). Two messages to write, and the bookmark to move on | | x
# Introduce yourself | The service says its name. It gets a producer ID and an epoch.
p>k pay-1 | b
k: ID 77, epoch 3 | a
k>t | a
t: pay-1: 77, 3 | v
n: | v | | Epoch 2 is locked out from now on. If there was still something open from it, it's aborted
# Write | The messages are in the log at once, on both brokers. But marked as "belongs to a transaction".
p>a invoice | b
&p>b stock -1 | b
a: invoice (open) | g
b: stock -1 (open) | g
n: | g | | A read_committed reader doesn't get them yet
# The bookmark too | It's only a message in a topic. So it can be part of the transaction.
p>k bookmark: 42 | b
o: 42 (open) | g
# Commit! | One single record in the book. From this moment on, it's decided, whatever crashes.
p>k commit | b
k>t | a
t: PREPARE_COMMIT | t
n: | t | | If the coordinator dies now, the next one reads the book and finishes the job
# The stamps | The coordinator writes a marker into every partition involved.
k>a | t
k>b | t
k>o | t
a: invoice, valid | t
b: stock -1, valid | t
o: 42 | t
t: COMPLETE_COMMIT | t
n: | t | | Each marker takes up an offset. That's why there are gaps in the numbers that consumers see
`),
anim("What does the reader see?","LSO and read_committed",`
box m0 0,0.2,1.8 0 | normal | b
box m1 2,0.2,1.8 1 | tx A | g
box m2 4,0.2,1.8 2 | normal | b
box m3 6,0.2,1.8 3 | tx B | v
box? m4 8,0.2,1.8 4 | | x
box? m5 10,0.2,1.8 5 | | x
box u 0,1.8,5.6 read_uncommitted | | x
box c 6.2,1.8,5.6 read_committed | | x
note n 0,3.2,11.8 Two transactions, A and B, are open. In between, normal messages | | x
# Read everything | The default setting. The reader also gets what may be withdrawn.
u: 0 1 2 3 | r
# Read properly | Only up to just before the first open transaction. Even the normal message 2 has to wait!
c: 0 | t
n: | g | | The boundary is called LSO. Here it's 1. Otherwise the order would be mixed up later
# B aborts | A stamp comes: "aborted". But A is still open, so nothing changes for the reader.
+m4
m4: B: abort | r
m3: tx B, void | r
c: 0 | g
# A commits | Now nothing's open. The boundary jumps to the end.
+m5
m5: A: commit | t
m1: tx A, valid | t
c: 0 1 2 | t
n: | t | | The broker delivers 3 as well, with a list of aborted transactions. The client leaves it out
# So: keep it short | A transaction that hangs holds up everybody. After 60 seconds, the coordinator aborts it.
n: | g | | transaction.timeout.ms, set in the producer. Kafka Streams uses 10 seconds
`),
anim("The zombie","Fencing with the epoch",`
box a 0,0.2,3 Copy 1 | pay-1, epoch 3 | b
box b 0,2.6,3 Copy 2 | | x
box k 5,1.4,3 Coordinator | pay-1: epoch 3 | a
box l 9.4,1.4,2.4 invoices | | x
note n 0,4,11.8 Copy 1 is working on an order | | x
# It freezes | A long clean-up in memory (garbage collection). 40 seconds of silence.
a: frozen … | r
n: | r | | Kubernetes thinks it's dead and starts another one
# The replacement | It has the same name. The coordinator counts up: 4. It aborts what copy 1 had open.
b: pay-1 | v
b>k pay-1 | v
k: pay-1: epoch 4 | a
k>l abort | r
k>b epoch 4 | t
b: pay-1, epoch 4 | t
# It does the work again | From the last valid bookmark. One invoice.
b>l invoice | t
l: 1 invoice | t
# Copy 1 wakes up | It hasn't noticed anything, and wants to finish.
a: awake, epoch 3 | g
a>k commit | g
k>a fenced! | r
a: must stop | r
n: | t | | 3 is less than 4. No second invoice. Your program should end at this error, and not try again
`),
code("Read, calculate, write","java",`p.put("transactional.id", "pay-" + instanceNumber);   // fixed per copy, different between copies
c.put("isolation.level", "read_committed");
c.put("enable.auto.commit", "false");

producer.initTransactions();                          // locks out older copies
while (true) {
  var records = consumer.poll(Duration.ofMillis(200));
  if (records.isEmpty()) continue;
  try {
    producer.beginTransaction();
    for (var r : records) producer.send(new ProducerRecord<>("invoices", r.key(), invoice(r.value())));
    producer.sendOffsetsToTransaction(nextOffsets(records), consumer.groupMetadata());
    producer.commitTransaction();
  } catch (ProducerFencedException e) { break; }      // somebody else has taken over: stop
    catch (KafkaException e)          { producer.abortTransaction(); resetToCommitted(consumer); }
}`),
table(["State in __transaction_state","Meaning","If the coordinator fails now"],
["Empty","Name known, nothing going on","Nothing to do"],
["Ongoing","Messages are being written","Goes on, or is aborted after the time limit"],
["PrepareCommit","<b>Decided</b>: it counts","The next one writes the missing markers"],
["PrepareAbort","Decided: it doesn't count","The next one writes the abort markers"],
["CompleteCommit / CompleteAbort","All markers written","Nothing to do"]),
cards(["What does it cost?","gold","A few extra messages per transaction, no matter how many messages are in it","So: put 100 ms worth of messages into one","Readers wait until it's finished"],["What else is there?","teal","Kafka Streams: <code>processing.guarantee=exactly_once_v2</code>, and it does all of this for you","To a database: store the offset in the same database transaction","Often simpler: processing that copes with repetition"],["Find what's stuck","red","<code>kafka-transactions.sh $BS find-hanging --broker-id 1</code>","<code>kafka-transactions.sh $BS list</code>"]));

ask("kin","At which moment is a Kafka transaction decided?",["When the last message is written","When PREPARE_COMMIT is in the coordinator's log","When all markers are written","When the consumer reads it"],1,"After that, it's always finished, even if a broker fails.");
ask("kin","Aborted messages are still in the log. Who makes sure that a read_committed consumer doesn't see them?",["The cleaner deletes them at once","The client leaves them out, with the help of the list of aborted transactions","Nobody","The producer overwrites them"],1,"The broker sends the list along with the data.");
ask("kin","Your service reads from Kafka and writes to PostgreSQL. Does a Kafka transaction give you exactly once?",["Yes","No: store the offset in the same database transaction, or make writing repeatable","Only with acks=all","Only with one partition"],1,"The coordinator knows nothing about PostgreSQL.");

mod("kafkastrat","kop",{id:"kafkaconf",title:"Configuration: which setting, where, and why",short:"Configuration",blurb:"Where a value comes from, what you must change for production, and how to work out the size.",
lede:"Kafka 4.2 has over 200 settings for a broker alone. You need about <b>twenty</b>. Here you learn where a value comes from when it's set in four places, which defaults are dangerous, and how to work out the number of partitions, disks and machines.",
tags:["server.properties","dynamic config","topic config","sizing","page cache","file handles"],
analogy:{icon:"🌡️",t:"The heating",p:"There's a factory setting, a dial for the whole house, one for each floor, and one on each radiator. <b>The nearest one wins.</b> If a room is cold, first look which dial is really in charge, before turning any of them."},
remember:["Topic beats broker, dynamic beats file, file beats default.","For production, change: replication factor 3, min.insync.replicas 2, auto.create.topics.enable=false.","Memory: 6 GB of heap, the rest for the page cache."],
traps:["Increasing message.max.bytes and forgetting the topic, producer and consumer.","Setting num.partitions to 100 \"to be on the safe side\". Every partition costs files, memory and time in a failover."],
qc:[{q:"In server.properties, it says log.retention.hours=168. The topic has retention.ms=3600000. What counts?",o:["168 hours","1 hour: the topic's own setting wins","Whichever is longer","Both added up"],a:1,e:"The setting of the topic is the nearest one."},{q:"A machine has 64 GB of memory. How much heap does the broker get?",o:["60 GB","About 6 GB","512 MB","32 GB"],a:1,e:"The rest is used by Linux as page cache. That's where consumers read from."}]},`
Static setting: It's in server.properties and needs a restart.
Dynamic setting: It's changed with kafka-configs.sh while running, and is kept in the metadata log.
Topic setting: Counts only for this topic.
Quota: An upper limit for a client.
Sizing: Working out how many machines, disks and partitions are needed.
File handle: An open file or connection. Kafka needs many of them.`,
{h:"Watch it happen"},
anim("Which value counts?","Four places for the same setting",`
box d 0,0.1,5 Default | 7 days | x
box s 0,1.2,5 server.properties | | x
box c 0,2.3,5 Dynamic, all brokers | | x
box t 0,3.4,5 Topic | | x
box r 8,1.7,3.8 In force for orders | 7 days | t
note n 0,4.7,11.8 How long does the topic orders keep its messages? | | x
# Nothing set | The factory value: log.retention.hours = 168, so 7 days.
d>r | t
# In the file | The administrator wants 3 days for everything. A restart is needed.
s: log.retention.hours=72 | b
s>r | b
r: 3 days | b
# While running | A dynamic value beats the file. No restart, and all brokers know it at once.
c: log.retention.ms=2 days | v
c>r | v
r: 2 days | v
n: | v | | Changed with: --entity-type brokers --entity-default --alter
# For this topic only | The nearest one wins.
t: retention.ms=1 day | a
t>r | t
r: 1 day | t
# Where does it come from? | "synonyms" lists all the places, the winner first.
kafka$ kafka-topics.sh $BS --create --topic cfg-a --partitions 1 | tail -1; kafka-configs.sh $BS --alter --entity-type topics --entity-name cfg-a --add-config retention.ms=86400000; kafka-configs.sh $BS --describe --entity-type topics --entity-name cfg-a
~ Created topic cfg-a.
~ Completed updating config for topic cfg-a.
~ Dynamic configs for topic cfg-a are:
~   retention.ms=86400000 sensitive=false synonyms={DYNAMIC_TOPIC_CONFIG:retention.ms=86400000}
n: | t | | DYNAMIC_TOPIC_CONFIG: from the topic. With --all, you see every other setting and where it's from
`),
anim("How big must it be?","From the load to the machines",`
box a 0,0.1,3.6 Coming in | 50 MB/s | b
box b 0,1.3,3.6 Kept for | 7 days | b
box c 0,2.5,3.6 Copies | 3 | b
box s 4.6,0.1,3.4 Disk space | | x
box w 4.6,1.3,3.4 Writing to disk | | x
box o 4.6,2.5,3.4 Going out | | x
box m 9,1.3,2.8 Brokers | | x
note n 0,3.9,11.8 50 MB per second, already compressed. Five groups read everything | | x
# How much space? | 50 MB/s × 604,800 s × 3 copies = 90.7 TB. And 30% air.
a>s | b
s: 130 TB | g
n: | g | | 90.7 / 0.7 = 129.6. A full disk is the worst thing that can happen to a broker
# How much writing? | Each byte is written three times.
b>w | b
w: 150 MB/s | t
# How much goes out? | Five groups, plus two followers: 7 × 50 MB/s.
c>o | b
o: 350 MB/s | t
n: | t | | The network is usually tight before the disk is
# How many machines? | With 6 brokers: 22 TB each, 25 MB/s writing, 58 MB/s out. That's comfortable.
w>m | t
m: 6 | t
n: | t | | And if one falls over? 5 do the work of 6. It must still fit: plan for that case
# And how many partitions? | One consumer manages 5 MB/s? Then at least 50 / 5 = 10. Take 12: divisible by 2, 3, 4 and 6.
m: 6, 12 partitions | t
n: | t | | You can add partitions later, but then the keys land elsewhere. So a little more from the start
`),
anim("A message of 5 MB","Four doors, one after the other",`
box p 0,1.3,2.4 Producer | 1 MB | x
box t 3.2,1.3,2.4 Topic | 1 MB | x
box f 6.4,1.3,2.4 Follower | 1 MB | x
box c 9.4,1.3,2.4 Consumer | 1 MB | x
note n 0,2.8,11.8 max.request.size, max.message.bytes, replica.fetch.max.bytes, max.partition.fetch.bytes | | x
# Refused at the first door | The producer doesn't even send it: RecordTooLargeException.
p: 5 MB: no | r
# Open the first one | Now the broker refuses it: MESSAGE_TOO_LARGE.
p: 6 MB allowed | t
p/t 5 MB | r
t: 5 MB: no | r
# Open the second one | For this topic only, not for the whole cluster.
$ kafka-configs.sh $BS --alter --entity-type topics --entity-name images --add-config max.message.bytes=6291456
t: 6 MB allowed | t
p>t 5 MB | t
t>f 5 MB | t
t>c 5 MB | t
f: 1 batch: goes through | t
c: 1 batch: goes through | t
n: | t | | The other two give way: a single batch that's too large is delivered anyway, or it would be stuck for ever
# But do you want that? | 100 of them at once are 500 MB in the memory of the consumer.
n: | g | | Better: put the picture into object storage, and only send the address through Kafka
`),
table(["Setting","Default","For production","Why"],
["<code>default.replication.factor</code>","1","3","Otherwise a new topic exists only once"],
["<code>min.insync.replicas</code>","1","2","With 1, acks=all means almost nothing"],
["<code>auto.create.topics.enable</code>","true","false","A typing error makes a new topic"],
["<code>num.partitions</code>","1","3 to 12","Only for topics made without a number"],
["<code>offsets.topic.replication.factor</code>","3 (the practice image: 1)","3","The bookmarks of all groups"],
["<code>num.network.threads</code>","3","8 with TLS or many clients","If NetworkProcessorAvgIdlePercent is below 0.3"],
["<code>num.io.threads</code>","8","At least the number of disks, often = CPU cores","If RequestHandlerAvgIdlePercent is below 0.3"],
["<code>num.replica.fetchers</code>","1","2 to 4","If followers can't keep up"],
["<code>num.recovery.threads.per.data.dir</code>","2","CPU cores / number of disks","Quicker start after a crash"],
["<code>log.retention.bytes</code>","-1 (no limit)","A limit per topic","A topic that suddenly grows fills the disk"],
["<code>controlled.shutdown.enable</code>","true","true","Leaders move away before the broker stops"]),
table(["Around Kafka","Value","Why"],
["Heap","<code>KAFKA_HEAP_OPTS=\"-Xms6g -Xmx6g\"</code>","Kafka needs little Java memory"],
["File handles","<code>nofile</code> 100,000 or more","Each segment has 3 open files, plus one per connection"],
["<code>vm.max_map_count</code>","262,144 or more","Indexes are mapped into memory: 2 per segment"],
["<code>vm.swappiness</code>","1","Never push Kafka out to the swap file"],
["File system","XFS or ext4, <code>noatime</code>","Don't note down each reading"],
["Disks","Several, listed in <code>log.dirs</code>, no network drive","NFS causes trouble when files are deleted"]),
code("Change it while running","bash",`# See: everything that isn't default, for one broker
kafka-configs.sh $BS --describe --entity-type brokers --entity-name 1

# For all brokers, without a restart
kafka-configs.sh $BS --alter --entity-type brokers --entity-default --add-config num.io.threads=16

# Back to the previous value
kafka-configs.sh $BS --alter --entity-type brokers --entity-default --delete-config num.io.threads

# An upper limit for a noisy program: 10 MB/s per broker
kafka-configs.sh $BS --alter --entity-type clients --entity-name report-job --add-config consumer_byte_rate=10485760`),
cards(["Three ready-made mixtures","accent","<b>Never lose anything</b>: RF 3, min.insync 2, acks=all, enable.auto.commit=false","<b>As much as possible</b>: linger.ms=50, batch.size=262144, zstd, fetch.min.bytes=100000","<b>As quick as possible</b>: linger.ms=0, fetch.min.bytes=1, few partitions, same zone"],["How many partitions at most?","gold","About 4,000 per broker is a sensible limit","Each one: a folder, open files, a place in every fetch","With KRaft, a cluster can cope with hundreds of thousands"]));

ask("kop","You set num.io.threads dynamically to 16, and in server.properties it says 8. What counts after a restart?",["8","16: dynamic values are in the metadata log and beat the file","24","The default"],1,"To go back to the file, delete the dynamic value.");
ask("kop","20 MB/s come in, 3 days are kept, 3 copies. How much disk space without reserve?",["5.2 TB","15.6 TB","1.7 TB","60 TB"],1,"20 MB/s × 259,200 s = 5.18 TB, times 3 = 15.6 TB.");
ask("kop","Which default do you change first on a new production cluster?",["linger.ms","min.insync.replicas (1 → 2), with replication factor 3","log.index.interval.bytes","socket.listen.backlog.size"],1,"With the default 1, a single copy is enough for acks=all, as soon as the others are out of the ISR.");

mod("kafkaeco","kop",{id:"kafkaops",title:"Running Kafka: watch, move, repair",short:"Operations",blurb:"What to measure, how to move partitions without hurting anyone, and what to do when the disk is full.",
lede:"A Kafka cluster runs quietly for months. And then a disk is full on a Sunday, or a broker has to be replaced. Whoever knows <b>five numbers</b> and <b>three procedures</b> stays calm.",
tags:["JMX","under-replicated","reassignment","throttle","disk full","upgrade"],
analogy:{icon:"🚚",t:"Moving house while living in it",p:"Moving a partition is like moving house without a day off: first you furnish the <b>new flat</b> completely, then you change the address, and only then you give up the old one. If you carry everything at once, the staircase is blocked for the neighbours. That's what the <b>throttle</b> is for."},
remember:["Five numbers: under-replicated, offline, idle of the handlers, disk, lag.","Moving = copy, wait, switch, delete. Always with a throttle, and take it off with --verify.","One broker after the other, and only go on when nothing is under-replicated."],
traps:["Deleting files in the data folder by hand. Then the indexes and the log don't fit together any more.","Forgetting the --verify at the end. The throttle stays on, and at some point the followers can't keep up."],
qc:[{q:"Which number is allowed to be above 0 for a while during a restart, but not longer?",o:["OfflinePartitionsCount","UnderReplicatedPartitions","ActiveControllerCount","Consumer lag must always be 0"],a:1,e:"The restarted broker has to catch up first. Then it goes back to 0."},{q:"The disk of a broker is 95% full. What's the first quick step?",o:["Delete .log files with rm","Shorten the retention of the largest topic for a while","Reinstall Kafka","Increase the heap"],a:1,e:"Kafka then deletes closed segments by itself, within about five minutes."}]},`
Reassignment: Moving copies of partitions to other brokers.
Throttle: A speed limit for moving.
JMX: The interface through which Java programs give out their numbers.
Preferred leader: The first in the list of copies. It should lead.
Offline partition: A partition without a leader. Nobody can read or write.
Rolling restart: One after the other, without interruption.`,
{h:"Watch it happen"},
anim("Move a partition","Reassignment with a throttle",`
box a 0,0.2,3.2 Broker 1 | P0, P3, P6, P9 | b
box b 4.2,0.2,3.2 Broker 2 | P1, P4, P7, P10 | b
box c 8.4,0.2,3.2 Broker 4 | new, empty | x
box s 0,2,5.6 Copies of P9 | 1, 2, 3 | t
box v 6.2,2,5.4 Network for moving | | x | 0
note n 0,3.4,11.8 A new broker has been added. Nothing moves to it by itself | | x
# Make a plan | The tool writes a file with a proposal. You read it before you use it.
$ kafka-reassign-partitions.sh $BS --generate --topics-to-move-json-file topics.json --broker-list 1,2,3,4
c: P9 is planned | g
# Go, but slowly | 50 MB/s, so that the customers don't notice.
$ kafka-reassign-partitions.sh $BS --execute --reassignment-json-file plan.json --throttle 50000000
s: 1, 2, 3 + 4 | g
v: 50 MB/s | g | 50
a>c copying … | g
c: P9: 40% | g
n: | g | | 100 GB at 50 MB/s: about 33 minutes. All that time, it runs with four copies
# In step | Now 4 is in the ISR. Only now is 1 dropped.
c: P9 | t
s: 4, 2, 3 | t
a: P0, P3, P6 | b
v: . | x | 0
# Check, and take the brake off | --verify says whether it's finished, and removes the throttle.
$ kafka-reassign-partitions.sh $BS --verify --reassignment-json-file plan.json
n: | t | | Large clusters let Cruise Control do that: it measures the load and moves by itself
`),
anim("The disk is full","And what you'd better not do",`
box b 0,0.2,3.4 Broker 2 | runs | t
disk d 0,1.6,3.4 Disk | 82% | g | 82
box t 4.6,0.2,3.6 clicks | 600 GB, 7 days | x
box o 4.6,1.6,3.6 orders | 40 GB, 30 days | x
box x 9.2,0.2,2.6 Other brokers | run | t
note n 0,3.2,11.8 A colleague has doubled the traffic of clicks | | x
# 100% | Kafka can't append any more. It takes the folder out of service. If it's the only one, the broker stops.
d: 100% | r | 100
b: stopped | r
x: do its work | g
n: | r | | The others now get more traffic. Their disks fill faster, too
# Not with rm! | If you delete files by hand, the index, the checkpoints and the copies no longer fit.
n: | r | | The one exception: a whole copy that's fine on other brokers. Then it's fetched again
# Make room | Which topic is it? Shorten its retention. A little space must be free for the start.
$ kafka-log-dirs.sh $BS --describe --topic-list clicks,orders
$ kafka-configs.sh $BS --alter --entity-type topics --entity-name clicks --add-config retention.ms=86400000
t: 90 GB, 1 day | t
d: 30% | t | 30
b: runs, catching up | g
# So that it doesn't happen again | A limit per partition, and an alarm at 70%.
$ kafka-configs.sh $BS --alter --entity-type topics --entity-name clicks --add-config retention.bytes=20000000000
b: runs | t
x: run | t
n: | t | | Size × partitions × copies must fit on the disks, even if everybody writes like mad
`),
anim("The doctor's round","Five numbers in a minute",`
box a 0,0.1,5.4 Offline partitions | 0 | t
box b 0,1.3,5.4 Under-replicated | 0 | t
box c 0,2.5,5.4 Active controllers | 1 | t
box d 6.4,0.1,5.4 Handlers idle | 80% | t | 80
box e 6.4,1.3,5.4 Disk | 55% | t | 55
box f 6.4,2.5,5.4 Lag of the groups | stable | t
note n 0,3.9,11.8 From the most important to the least important | | x
# Offline: more than 0? | Wake somebody up. Somewhere, nobody can read or write.
!a
a: 3: at once! | r
# Under-replicated: more than 0? | A broker is missing or too slow. Still nothing lost, but one step nearer.
a: 0 | t
b: 214: today | g
n: | g | | All on one broker? It's him. Spread over all? The network, or a load that's too high
# Controllers: not exactly 1? | Added up over all of them, it must be 1.
b: 0 | t
c: 0: at once! | r
# Handlers idle: below 30%? | The next peak won't fit any more.
c: 1 | t
d: 22%: plan | g | 22
n: | g | | Then look at who's sending: often a client with linger.ms=0 and tiny batches
# Lag: growing? | Not the number counts, but the direction. And better in minutes than in messages.
d: 80% | t | 80
f: + 5 min per hour | r
n: | r | | This is the number that the users notice first
`),
table(["JMX name (shortened)","Normal","Alarm"],
["<code>ReplicaManager,name=UnderReplicatedPartitions</code>","0","&gt; 0 for 5 minutes"],
["<code>KafkaController,name=OfflinePartitionsCount</code>","0","&gt; 0 at once"],
["<code>KafkaController,name=ActiveControllerCount</code>","1 altogether","not 1"],
["<code>ReplicaManager,name=UnderMinIsrPartitionCount</code>","0","&gt; 0 at once"],
["<code>KafkaRequestHandlerPool,name=RequestHandlerAvgIdlePercent</code>","&gt; 0.5","&lt; 0.3"],
["<code>RequestMetrics,name=TotalTimeMs,request=Produce</code>","A few ms (p99)","Doubling compared with last week"],
["<code>ReplicaManager,name=IsrShrinksPerSec</code>","0","Again and again: a broker is on the brink"]),
code("Restart and upgrade, without a break","bash",`# For each broker, one after the other:
kafka-topics.sh $BS --describe --under-replicated-partitions     # must print nothing
systemctl stop kafka            # controlled shutdown: hands its leaders over first
#   … install the new version …
systemctl start kafka
until [ -z "$(kafka-topics.sh $BS --describe --under-replicated-partitions)" ]; do sleep 10; done

# When ALL run the new version, and have done so for a few days:
kafka-features.sh $BS upgrade --release-version 4.2             # switches on the new formats
# Before this last step, you can still go back. After it, usually not`),
cards(["Backup","violet","Copies are not a backup: a deleted topic is deleted everywhere","Second cluster with MirrorMaker 2","Or everything into object storage with Kafka Connect"],["Who may do what?","red","Without ACLs, everyone who gets to the port may delete everything","TLS + SASL + ACLs, see “Kafka ecosystem”"],["Test yourself","teal","Switch off one broker on a quiet morning","Watch the five numbers","Write down how long it took"]));

ask("kop","After a reassignment, followers keep dropping out of the ISR at peak times. What was forgotten?",["A new topic","--verify, which removes the throttle","The consumer restart","A larger heap"],1,"The speed limit also applies to normal copying of these partitions.");
ask("kop","In which order do you upgrade?",["All brokers at once","One broker after the other, then the feature level with kafka-features.sh","First the feature level, then the brokers","Only the controller"],1,"The feature level is the point after which going back is hardly possible.");
ask("kop","ActiveControllerCount, added up over the cluster, is 0. What does that mean?",["Everything's normal","No controller is in charge: no new leaders, no new topics","Kafka is being upgraded","The disks are full"],1,"Check the controllers and the network between them. A majority is probably missing.");
