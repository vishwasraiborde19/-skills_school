// ===== INTERMEDIATE =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
mod("elastic","gen",{id:"copies",title:"Several copies: who's right, and who may write?",short:"Copies & majority",blurb:"Leader and follower, majorities, falling behind, split brain and CAP. The ideas that all four systems share.",
lede:"All four systems store your data on <b>several computers</b>, so that one may break. That sounds simple, until the copies say different things. This module explains the four ideas behind it <b>once</b>. After that, you'll recognise them in Kafka, MongoDB, Redis and Elasticsearch under different names.",
tags:["leader","follower","quorum","replication lag","split brain","CAP","RPO"],
analogy:{icon:"👩‍🏫",t:"The class register",p:"Only the <b>teacher</b> writes in the register. Three pupils copy it. If the teacher is ill, the class elects a substitute, but only if <b>more than half</b> of the class is there. Otherwise, two rooms could each elect their own, and in the evening, there'd be two different registers."},
remember:["One writes, the others copy. If it fails, a majority elects a new one.","Confirmed by the majority means: survives the loss of one.","Copies are always a little behind. Decide who may see that."],
traps:["Reading from a copy and expecting to find what you've just written.","Two or four voters. Two don't survive anything, and four no more than three."],
qc:[{q:"How many of 5 voters may fail so that one can still be elected?",o:["1","2","3","4"],a:1,e:"The majority of 5 is 3. So 2 may be missing."},{q:"A copy is regarded as a backup. What's wrong with that?",o:["Nothing","A mistaken delete is copied too, within milliseconds","Copies are too slow","Copies are encrypted"],a:1,e:"Copies help against broken machines, not against mistakes. You need backups as well."}]},`
Leader: The copy that everyone writes to. Called leader in Kafka, primary in MongoDB and Elasticsearch, master in Redis.
Follower: A copy that reads along. Also called replica or secondary.
Quorum: The majority that must agree: 2 of 3, 3 of 5.
Replication lag: How far a copy is behind.
Failover: Another copy takes over.
Split brain: Two that both think they're the leader.
CAP: If the network is cut, you have to choose: answer, or be certainly right.
RPO: How much data you may lose at most. For example: 5 seconds.
RTO: How long it may be down at most.`,
{h:"Watch it happen"},
anim("When does it count as saved?","One copy or the majority",`
box c 0,1.4,2.2 Shop | | b
box l 3.6,1.4,2.6 Leader | | a
box f1 8.6,0.2,3.2 Copy 1 | | x
box f2 8.6,2.6,3.2 Copy 2 | | x
note n 0,4.1,11.8 "Order 4711 is saved." When may the shop say that? | | x
# As soon as one has it | Quick. The copies come a moment later.
c>l 4711 | b
l: 4711 | t
l>c OK | t
c: says thank you | t
# And right then, it breaks | Before it was copied. A copy takes over and knows nothing about it.
l: dead | r
f1: new leader, no 4711 | r
c: order gone! | r
n: | r | | The customer has a confirmation, but there's no order
# As soon as the majority has it | Wait until one more has it. A few milliseconds longer.
n: | t | | Two of three have it. Only then does the shop say thank you
l: 4711 | t
c: waiting | g
f1: . | x
l>f1 | t
f1: 4711 | t
l>c OK | t
c: says thank you | t
# The same accident | Now the new leader knows the order.
l: dead | r
f1: new leader, has 4711 | t
n: | t | | Kafka: acks=all. MongoDB: w: "majority" (default). Redis: WAIT, with limits. Elasticsearch: writes to all copies in sync
`),
anim("Who's the boss?","Electing with a majority",`
box a 0,0.3,3.2 Server A | leader | a
box b 4.3,0.3,3.2 Server B | | t
box c 8.6,0.3,3.2 Server C | | t
box t 0,1.9,11.8 Term | 7 | x
note n 0,3.3,11.8 Three servers. A sends a sign of life every second | | x
# All's well | "I'm still here."
a>b still here | a
&a>c still here | a
# Silence | A no longer reports. After a few seconds, B gets nervous.
a: . | r
b: anyone there? | g
c: anyone there? | g
n: | g | | How long should they wait? Too short: elections for every hiccup. Too long: longer downtime
# Stand for election | "I'd like to lead term 8. Do I have your vote?"
n: | t | | A majority is 2 of 3. B's own vote counts as well
t: 8 | v
b>c vote for me? | v
c>b yes | t
b: 2 of 3 votes: leader | a
n: | t | | Each has one vote per term. And nobody votes for someone who knows less than they do
# A comes back | It still believes it's in term 7. The others: "We're already at 8."
a: leader of term 7 | r
a/b term 7
a: steps back, copies | t
n: | t | | The number of the term prevents an old boss from interfering
# Called Raft | Kafka (KRaft) and MongoDB work according to this idea. Elasticsearch in a similar way.
n: | t | | Redis Sentinel and Cluster vote too, but the copying itself has no majority. That's the difference
`),
anim("The cable between the rooms","Split brain and CAP",`
zone z1 0,0.2,5.4,2.6 Room 1 | | b
zone z2 6.4,0.2,5.4,2.6 Room 2 | | v
box a 0.3,1,2.4 Server A | leader | a
box b 2.8,1,2.4 Server B | | t
box c 7.8,1,2.6 Server C | | t
note n 0,3.3,11.8 The cable between the two rooms breaks. All the servers are running! | | x
# Without a rule | C hears nobody any more, and makes itself leader. Now there are two.
c: also leader! | r
a: leader | r
n: | r | | Both accept orders. When the cable is repaired, you have two truths: split brain
# With a majority | Room 1 has 2 of 3. Room 2 has 1 of 3.
a: leader, 2 of 3 | t
c: only 1 of 3: read only | g
n: | t | | The minority may not write. There can never be two majorities
# That's CAP | With a cut, room 2 has a choice: give no answer, or one that may be wrong.
c: refuses, or old data | g
n: | g | | You can't choose away the cut. It just happens. So you only choose how it behaves
# Why an odd number? | With 4, the majority is 3. So one may fail, exactly as with 3. The fourth is no use.
z2: . | g
n: | t | | 3 survive one, 5 survive two. And put them in three rooms, not two
# With two rooms only | If the room with the majority fails, everything stands still.
z1: dark | r
a: off | r
b: off | r
c: 1 of 3: may do nothing | r
n: | r | | That's why there are three availability zones in the cloud
`),
anim("But I've just saved it!","Reading from a copy",`
box u 0,1.4,2.4 Ana | | b
box l 4.8,0.2,3 Leader | name: Ana | a
box f 4.8,2.6,3 Copy | name: Ana | t
box s 9.2,1.4,2.6 Sees | | x
note n 0,4.1,11.8 Ana changes her name, and the page is loaded again straight away | | x
# Write to the leader | Fine: "Anna".
u>l Anna | b
l: name: Anna | t
# Read from the copy | It's 80 milliseconds behind.
u>f name? | b
f>s Ana | r
s: Ana (old) | r
n: | r | | She types it in again. And again. And then she rings your support
# A moment later | The copy has caught up. Nobody can reproduce the fault.
l>f | t
f: name: Anna | t
s: . | x
n: | g | | It's called eventual consistency: at some point, everyone's the same
# Read your own things from the leader | Everybody else may read from the copy.
u>l name? | t
l>s Anna | t
s: Anna | t
n: | t | | Or pass on a bookmark: "I want at least state 88". MongoDB calls that a causally consistent session
# When is old all right? | A product page, a counter, a report: yes. Stock when buying, or a balance: no.
f: reports, product page | t
n: | t | | Decide it for each page, not for the whole system
`),
table(["Idea","Kafka","MongoDB","Redis","Elasticsearch"],["Who writes?","partition leader","primary","master","primary shard"],["Copy","follower","secondary","replica","replica shard"],["Safely saved","acks=all + min.insync.replicas=2","w: \"majority\"","WAIT (without a guarantee after a failover)","all in-sync copies"],["Who elects?","KRaft controllers","the members themselves","Sentinel, or the masters in the cluster","master-eligible nodes"],["If only a minority is left","NotEnoughReplicas when writing","no primary, read only","cluster stops for these slots (default)","no master: no changes to the cluster"]),
cards(["The arithmetic of majorities","teal","1 voter: survives 0","3 voters: survive 1","5 voters: survive 2","2 or 4: no better than 1 or 3"],["Copies aren't backups","red","DROP is copied as well","A backup is somewhere else and from an earlier time","Practise restoring it once a quarter"],["Two numbers for every system","gold","RPO: how much may be lost?","RTO: how long may it take?","Ask the business. The answer decides the price"])
);
ask("choose","Your system has 3 copies, and you write with \"one is enough\". The leader dies immediately after confirming. What can happen?",["Nothing, there are 3 copies","The confirmed write may be lost","All data is lost","The other two refuse"],1,"It may not have been copied yet. That's why there's acks=all and w: majority.");
ask("choose","Why three availability zones rather than two?",["It's cheaper","With two, one of them always holds the majority, and if it fails, everything stands still","Two are forbidden","For speed"],1,"With one voter in each of three zones, any one may fail.");

into("kafkasafe",
anim("Confirmed by whom?","acks and min.insync.replicas",`
box p 0,1.4,2.4 Shop | acks=all | b
box l 4,1.4,2.6 Leader | | a
box f1 8.8,0.2,3 Copy 1 | in step | t
box f2 8.8,2.6,3 Copy 2 | in step | t
box i 4,3,2.6 In step (ISR) | 3 of 3 | t
note n 0,4.4,11.8 Three copies of partition 0, on three brokers | | x
# acks=all | The leader only answers once everyone who's in step has it.
p>l order | b
l>f1 | t
&l>f2 | t
l>p OK | t
# One gets slow | After 30 seconds without catching up, it's taken off the list. "All" now means two.
f2: too slow | r
i: 2 of 3 | g
p>l order | b
l>f1 | t
l>p OK | t
# And another one | Now "all" means only the leader. That would be as risky as acks=1!
f1: gone | r
i: 1 of 3 | r
n: | r | | acks=all alone isn't enough
# The lower limit | min.insync.replicas=2: with fewer than two in step, writing is refused.
p/l
p: NotEnoughReplicas | g
n: | g | | An error now is better than a missing order tomorrow. The client keeps trying
# The three together | Three copies, at least two in step, acks=all. One broker may fail without anyone noticing.
f1: in step | t
i: 2 of 3 | t
p: acks=all | t
p>l order | t
kafka$ kafka-topics.sh $BS --create --topic safe-a --config min.insync.replicas=1 | tail -1
~ Created topic safe-a.
kafka$ kafka-configs.sh $BS --describe --all --topic safe-a | grep -o 'min.insync.replicas=[0-9]*' | head -1
~ min.insync.replicas=1
n: | t | | The default is 1! So set it to 2 yourself. (This test cluster has only one broker)
`),
anim("Twice in the diary","Repeating without duplicates",`
box p 0,1.2,3 Shop | number 7 | b
box l 6,1.2,3 Leader | last: 6 | a
box t 9.6,1.2,2.2 In the log | | x
note n 0,2.9,11.8 The confirmation gets lost on the way. What does the shop do? | | x
# Stored, but nobody knows | The answer disappears in the network.
p>l order | b
l: last: 7 | t
t: order x 1 | t
l/p OK
# So: again | Without protection, it's now in there twice.
p>l order | r
t: order x 2 | r
n: | r | | Repeating is right. Not repeating would lose orders. But the customer pays twice
# With a number | Every producer has an ID, and counts its messages. The leader knows: I've already got 7.
t: order x 1 | t
p>l order, no. 7 | t
l: 7? Got it | t
l>p OK | t
n: | t | | enable.idempotence, on by default since Kafka 3.0. It costs next to nothing
# What it doesn't cover | If your program itself sends the order twice, those are two different messages for Kafka.
p: sends it twice itself | r
t: order x 2 | r
n: | g | | So put an order number inside, and let the reader check it
`),
anim("Bookmark before or after?","At most once, at least once",`
box k 0,1.2,2.6 Kafka | mail for order 7 | b
box c 4.4,1.2,3 Mail service | | x
box u 9,0.2,2.8 Customer | | x
box o 9,2.2,2.8 Bookmark | 7 | g
note n 0,3.8,11.8 Read, work, move the bookmark on. In what order? | | x
# Bookmark first | Move it to 8, and then send the mail.
k>c 7 | b
c>o 8 | g
o: 8 | g
c: crashes | r
u: no mail | r
n: | r | | After starting again, it reads on from 8. Mail 7 is never sent: at most once
# Work first | Send the mail, and then move the bookmark on.
n: | g | | Fine so far. But there's a gap between the mail and the bookmark
o: 7 | g
k>c 7 | b
c: sends | t
c>u mail | t
u: 1 mail | t
# And now it crashes | Before the bookmark was moved on. So 7 again.
c: crashes | r
k>c 7 | b
c: sends | t
c>u mail | r
u: 2 mails | r
o: 8 | g
n: | g | | At least once. Nothing is missing, but sometimes something comes twice
# Make "twice" harmless | Remember which numbers have already been done.
c: 7 already done? Skip | t
u: 1 mail | t
n: | t | | At least once plus a check: that's the everyday recipe. Then it doesn't matter how often it comes
`),
anim("All or nothing, in Kafka","Transactions",`
box a 0,1.3,2.4 Topic orders | | b
box s 3.6,1.3,2.6 Converter | | x
box b 7.8,0.1,4 Topic invoices | | x
box o 7.8,1.3,4 Bookmark | 7 | g
box r 7.8,2.5,4 Reader | read_committed | v
note n 0,4,11.8 Read an order, write an invoice, move the bookmark on. Three steps, one crash | | x
# Without | The invoice has been written, but the bookmark hasn't been moved. After the restart: a second one.
n: | r | | Two invoices for one order, because the crash came between two steps
a>s 7 | b
s>b invoice | r
s: crashes | r
b: invoice 7, invoice 7 | r
# With a transaction | Everything together gets one stamp.
n: | v | | A provisional message is in the topic, but it doesn't count yet
b: . | x
s: begins | v
a>s 7 | b
s>b invoice, provisional | v
b: invoice 7 (provisional) | g
# Finished: stamp | Invoice and bookmark become valid at the same moment.
s>o 8 | v
o: 8 | t
b: invoice 7 | t
s: commit | t
b>r | t
r: sees invoice 7 | t
# A crash in between | No stamp. The reader skips it, and the converter begins again.
b: invoice 8 (void) | r
r: doesn't see it | t
n: | t | | "Exactly once", with isolation.level=read_committed
# But only inside Kafka | A mail or a payment outside can't be taken back by any stamp.
n: | r | | So outside, you need the check for "already done?" all the same
`));

mod("kafkasafe","kafka",{id:"kafkacode",title:"Kafka in your program: the everyday faults",short:"Kafka in code",blurb:"Polling, poison messages, retry topics, dead letters, schemas, and why a slow consumer gets thrown out.",
lede:"The cluster runs, now you write the program that reads. It has ten lines. And then it's thrown out of the group every five minutes, a single broken message holds up everything, or a colleague renames a field and four services fall over. Here are the faults that <b>everyone</b> makes once.",
tags:["poll loop","max.poll.interval","poison pill","DLQ","retry topic","Schema Registry","compatibility"],
analogy:{icon:"🏭",t:"At the conveyor belt",p:"You take parcels from the belt. If you don't reach out for five minutes, the foreman thinks you've fainted, and gives your place to someone else. If a parcel is <b>broken</b>, you don't stop the belt: you put it on the table for <b>problem cases</b> and go on."},
remember:["Poll regularly. Whoever is silent for more than 5 minutes is thrown out.","One bad message mustn't hold up the good ones: dead letter topic.","A schema is a contract. Only change it in such a way that old readers can still read."],
traps:["Catching every error and simply going on. Then messages disappear quietly.","Repeating for ever in the same place. The partition stands still."],
qc:[{q:"A consumer works for 8 minutes on one batch, with the default settings. What happens?",o:["Nothing","It's regarded as dead, its partition goes to another one, and the work is done twice","Kafka waits","The topic is deleted"],a:1,e:"max.poll.interval.ms is 5 minutes. Fetch less at a time (max.poll.records) or increase it."},{q:"Which change to a schema can old consumers cope with?",o:["Renaming a field","Adding a new field with a default value","Making a number out of a text","Deleting a required field"],a:1,e:"Old readers ignore what they don't know."}]},`
Poll: Fetching the next batch. It's also a sign of life.
Rebalance: The partitions in the group are shared out again.
Poison message: A message that your program fails on every time.
Dead letter topic (DLQ): The place where such messages are put aside.
Retry topic: A place for "try again later".
Schema Registry: Keeps the shape of the messages and checks changes.
Avro: A compact format with a schema. Protobuf and JSON Schema are alternatives.
Backward compatible: The new reader can read old messages.`,
{h:"Watch it happen"},
anim("Thrown out for being slow","The poll loop",`
box k 0,1.2,2.4 Partition 0 | | b
box a 4,0.2,3.4 Worker 1 | | x
box b 4,2.2,3.4 Worker 2 | | x
box t 8.8,1.2,3 Since last poll | 0 min | t | 0
note n 0,3.8,11.8 Worker 1 fetches 500 orders. Each one takes a second | | x
# Fetch | That's 500 seconds of work, more than 8 minutes.
k>a 500 | b
a: working | t
t: 2 min | g | 40
# Five minutes | The group hears nothing. It must have fallen over!
t: 5 min | r | 100
a: thrown out | r
k>b the same 500 | r
b: working | t
# Worker 1 finishes | It wants to move the bookmark on, and isn't allowed to any more.
a: CommitFailedException | r
b: does everything again | r
n: | r | | And worker 2 is thrown out in 5 minutes as well. Round and round, and the lag grows
# Smaller portions | Fetch 50 instead of 500. After 50 seconds, it reports again.
a: 50 at a time | t
b: ready | x
t: 50 s | t | 17
k>a 50 | t
$ max.poll.records=50
n: | t | | Or max.poll.interval.ms higher. Or hand slow work over to threads. First: why does it take a second?
`),
anim("The broken parcel","Poison message and dead letter topic",`
box m0 0,0.3,1.9 5 | good | b
box m1 2.1,0.3,1.9 6 | broken | r
box m2 4.2,0.3,1.9 7 | good | b
box m3 6.3,0.3,1.9 8 | good | b
box c 0,1.7,1.9 Worker | | t
box d 9.2,0.3,2.6 orders-dlq | | x
note n 0,3.2,11.8 In message 6, the price is "abc" | | x
# Fall over, start again | It reads 6, crashes, starts, reads 6, crashes …
c @2.1,1.7
c: crash no. 214 | r
m2: waiting | r
m3: waiting | r
n: | r | | One message holds up all the others in this partition. For hours, usually at the weekend
# Just catch it? | Then it goes on, but nobody finds out that an order is missing.
c: except: pass | r
n: | r | | The quietest way of losing data
# Put it aside | Into a topic of its own, together with the reason and where it came from.
n: | g | | With the error and the exact place: topic, partition, offset
c: 6 to the side | g
c>d 6 + reason | g
d: 1: "price isn't a number" | g
c @4.2,1.7
m2: done | t
# And go on | The belt is running again.
c @6.3,1.7
c: goes on | t
m3: done | t
n: | t | | And an alarm as soon as anything arrives there. A dead letter topic that nobody looks at is a waste-paper basket
`),
anim("Broken, or only unlucky?","Which errors do you repeat?",`
box c 0,1.4,2.6 Worker | | t
box p 4.4,0.1,3 Payment service | | v
box r 4.4,1.4,3 orders-retry-5m | | x
box d 4.4,2.7,3 orders-dlq | | x
box n1 9,1.4,2.8 Others | | b
note n 0,4.1,11.8 An error has occurred. Try again, or put it aside? | | x
# The message is broken | It'll still be broken the hundredth time. Straight to the side.
c>d "abc" | r
d: 1 | g
n: | g | | Repeating is no use here
# The other side is down | Then the next message will fail as well. So wait, and don't use up all the messages.
p: down | r
c/p
c: pause, 1 s, 2 s, 4 s … | g
n: | g | | pause() the partition, and go on polling. Otherwise you're thrown out
# Only this one is unlucky | "Customer locked for a moment." Park it, and the others go on.
n: | t | | The others don't have to wait for Ana's locked account
p: running | t
c>r order 9 | v
r: order 9, in 5 minutes | g
c>n1 goes on | t
n1: done | t
c: goes on | t
# Try it later | A second worker reads the retry topic. After three attempts: to the dead letters.
r>c 2nd attempt | t
r: empty | x
n: | r | | The price: order 9 is overtaken by order 10 of the same customer. If the order matters, you have to wait instead
# And afterwards | Repair the program, then send the dead letters back in.
d>c repaired | t
d: empty | t
n: | t | | Build this way back from the beginning. You'll need it at the worst possible moment
`),
anim("Somebody has renamed a field","Schema and compatibility",`
box p 0,1.2,2.8 Shop | {customer, total} | b
box s 4.4,0.1,3.2 Schema Registry | | x
box k 4.4,1.2,3.2 Topic orders | | b
box a 9,0.1,2.8 Billing | reads total | t
box b 9,1.2,2.8 Warehouse | reads customer | t
box c 9,2.3,2.8 Statistics | reads total | t
note n 0,3.8,11.8 Seven teams read this topic. Do you know all of them? | | x
# "total" is now called "amount" | A small tidy-up on Friday afternoon.
p: {customer, amount} | r
p>k | r
k>a | r
&k>c | r
a: total? crash | r
c: total = 0! | r
n: | r | | Statistics is worse than the crash: it calculates wrongly in silence
# With a contract | The registry checks each new form <b>before</b> anything is sent.
a: reads total | t
c: reads total | t
s: v1: customer, total | t
p/s amount?
p: refused | g
n: | t | | Best of all already in CI, not only on the server
# What's allowed | Something new with a default value. Old readers simply don't look at it.
n: | t | | New with a default value, or remove something optional: old readers don't notice
p: + currency = "EUR" | t
p>s v2 | t
s: v2: compatible | t
p>k | t
k>a | t
&k>b | t
&k>c | t
# If it has to be renamed | Send both for a while: total and amount. When nobody reads total any more, remove it.
p: total and amount | g
n: | t | | Only the message's schema number is sent along, not the whole schema: 5 extra bytes with the Confluent format
`),
code("A consumer that survives everyday life","python",`# pip install confluent-kafka
import json, signal
from confluent_kafka import Consumer, Producer

c = Consumer({
    "bootstrap.servers": "localhost:9092",
    "group.id": "mail",
    "enable.auto.commit": False,          # we move the bookmark on ourselves
    "auto.offset.reset": "earliest",      # new group: from the beginning
    "partition.assignment.strategy": "cooperative-sticky",
})
dlq = Producer({"bootstrap.servers": "localhost:9092"})
running = True
def stop(*_):
    global running
    running = False
signal.signal(signal.SIGTERM, stop)       # leave politely: others take over at once

c.subscribe(["orders"])
try:
    while running:
        msg = c.poll(1.0)                 # also the sign of life
        if msg is None: continue
        if msg.error(): raise RuntimeError(msg.error())
        try:
            order = json.loads(msg.value())
            if not already_done(order["id"]):     # your own check, e.g. a unique key in the database
                send_mail(order)
        except (ValueError, KeyError) as e:       # broken: put it aside, with the reason
            dlq.produce("orders-dlq", msg.value(), msg.key(),
                        headers={"error": repr(e), "from": f"{msg.topic()}/{msg.partition()}/{msg.offset()}"})
            dlq.flush()                           # only when it's safely over there …
        c.commit(msg, asynchronous=False)         # … move the bookmark on. (Quicker: every 100 messages)
finally:
    c.close()`),
table(["Setting","Default","Change it when"],["<code>max.poll.records</code> (Java)","500","your work per message is slow: less"],["<code>max.poll.interval.ms</code>","300,000 (5 min)","a batch honestly takes longer"],["<code>session.timeout.ms</code>","45,000","crashes must be noticed sooner"],["<code>enable.auto.commit</code>","true","you want to be certain that it's been processed: false"],["<code>auto.offset.reset</code>","latest","a new group shouldn't miss anything: earliest"],["<code>group.instance.id</code>","none","restarts shouldn't cause a rebalance"]),
cards(["Before it goes live","teal","What happens if a message comes twice?","What happens with a broken one?","What happens if the database is down?","Who's alarmed when the lag grows?"],["What belongs in a message","blue","An ID of its own, for checking","When it happened (not: when it was sent)","What happened: OrderPlaced, not UpdateOrder","No passwords, as little personal data as possible"],["Large things","gold","The limit is about 1 MB per message","Pictures and PDFs: into S3, and send only the link"])
);
ask("kafka","A consumer crashes on the same message again and again. What's the best permanent solution?",["Delete the topic","Put the message with the reason into a dead letter topic, go on, and raise an alarm","Add more partitions","Catch the error and ignore it"],1,"The good messages go on, and nothing disappears quietly.");
ask("kafka","A new consumer group with default settings is started on a topic with a million old messages. What does it read?",["All million","Only what arrives from now on","Nothing ever","The last 100"],1,"auto.offset.reset is latest by default. For the old ones: earliest.");

mod("mongo","mongo",{id:"mongomodel",title:"MongoDB: shaping documents and tuning queries",short:"MongoDB modelling",blurb:"Inside or beside it, growing arrays, the right order in an index (ESR), covered queries, and the slow query step by step.",
lede:"In MongoDB, nobody forces you to design tables. That's pleasant, and it's the reason why many projects get slow after a year. There are only two questions that decide everything: <b>What do I read together?</b> And: <b>What keeps growing?</b> After that, you need the right index, and it has to be in the right order.",
tags:["embed","reference","ESR","covered query","explain","unbounded array","$lookup"],
analogy:{icon:"🧳",t:"Packing a suitcase",p:"What you need on the first evening goes <b>together</b> into one bag, even if it comes from different cupboards at home. But you don't pack your whole book collection: for that, a <b>note</b> saying which shelf it's on is enough."},
remember:["Read together, store together, as long as it doesn't grow without limit.","Index order: equal, sort, range (ESR).","Documents looked at divided by documents found should be close to 1."],
traps:["Arrays without an upper limit: comments, log entries, clicks.","Building an index for each field. MongoDB nearly always uses only one per query."],
qc:[{q:"Query: status = \"paid\", total > 100, sorted by date. Which index?",o:["{ total: 1, status: 1, date: 1 }","{ status: 1, date: 1, total: 1 }","{ date: 1 }","three single ones"],a:1,e:"Equality first, then the sort, then the range."},{q:"A post can have 200,000 comments. Where do they go?",o:["As an array in the post","Into a collection of their own with post_id. The post holds the newest 3","Into the file name","Into a field as text"],a:1,e:"A document may be at most 16 MB, and every new comment would touch it as a whole."}]},`
Embed: Put it inside the document.
Reference: Only store the ID.
Unbounded array: A list that keeps on growing.
Compound index: An index over several fields. The order matters.
ESR: Equality, Sort, Range: the order of the fields in the index.
Covered query: The answer is completely in the index. No document has to be opened.
Selectivity: How much a condition sorts out.
Working set: What you use regularly. It should fit into memory.`,
{h:"Watch it happen"},
anim("Inside, or beside it?","One question decides",`
box p 0,1.2,3 Post | title, text | b
box a 5,0,3.2 3 tags | | x
box b 5,1.2,3.2 200,000 comments | | x
box c 5,2.4,3.2 Author | | x
box r 9.4,1.2,2.4 Where to? | | x
note n 0,4,11.8 A blog. What goes into the post document? | | x
# Few, always read with it | Tags belong inside. Nobody asks for them alone.
a>p | t
a: inside | t
r: inside | t
# Many, and more all the time | At 16 MB, it's over. And each new comment would touch the whole giant thing.
b/p
b: a collection of its own | r
r: beside it | g
n: | r | | The most common fault in MongoDB projects: the array that keeps growing
# But the first three | The page always shows the newest three. So they may go inside, as a copy.
b>p newest 3 | t
p: + 3 comments + number | t
mongo> db.posts.insertOne({ _id: 1, title: "Lamps", latest: [], n: 0 }).acknowledged
~ true
mongo> for (const t of ["a", "b", "c", "d"]) db.posts.updateOne({ _id: 1 }, { $push: { latest: { $each: [t], $slice: -3 } }, $inc: { n: 1 } }); db.posts.findOne({ _id: 1 })
~ { _id: 1, title: 'Lamps', latest: [ 'b', 'c', 'd' ], n: 4 }
n: | t | | $slice: -3 keeps the last three. The array can't grow any more
# Used by many | The author has 500 posts. ID, plus the name, because you always show it.
c>p ID + name | v
c: a collection of its own | t
r: ID + name | t
n: | t | | If the name changes, you have to update 500 posts. Does that happen rarely? Then it's a good bargain
`),
anim("Sorted like a phone book","The order in the index",`
box q 0,0.3,11.8 Question | paid orders over 100 $, newest first | b
box a 0,1.6,3.6 status | equal | x
box b 4.1,1.6,3.6 date | sort | x
box c 8.2,1.6,3.6 total | range | x
note n 0,3.1,11.8 A phone book is sorted by surname, then first name. Find everyone called "Ana"! | | x
# The wrong order | total first: all totals over 100 are far apart, and the dates in there are mixed up.
c @0,1.6
a @4.1,1.6
b @8.2,1.6
c: 1st: large range | r
b: 3rd: has to be sorted | r
mongo> db.o.insertMany(Array.from({ length: 20000 }, (_, i) => ({ status: i % 4 ? "paid" : "open", date: i * 7919 % 20000, total: i % 200 }))).acknowledged
~ true
mongo> db.o.createIndex({ total: 1, status: 1, date: 1 }, { name: "wrong" })
~ wrong
mongo> const s = db.o.find({ status: "paid", total: { $gt: 100 } }).sort({ date: -1 }).limit(10).explain("executionStats"); [s.executionStats.totalKeysExamined, JSON.stringify(s).includes('"SORT"')]
~ [ 7524, true ]
# E: equal to the front | All the paid ones are now next to each other.
a @0,1.6
c @8.2,1.6
b @4.1,1.6
a: 1st: E | t
b: 2nd: S | t
c: 3rd: R | t
n: | t | | Equality, Sort, Range: ESR
# S: then the sorting | Within "paid", they're already in the right order. Read ten and stop.
mongo> db.o.createIndex({ status: 1, date: -1, total: 1 }, { name: "right" })
~ right
mongo> const s = db.o.find({ status: "paid", total: { $gt: 100 } }).sort({ date: -1 }).limit(10).hint("right").explain("executionStats"); [s.executionStats.totalKeysExamined, JSON.stringify(s).includes('"SORT"')]
~ [ 22, false ]
n: | t | | First number: entries looked at. Second: did it still have to be sorted?
# The front is needed | This index also helps for "status" alone, and "status + date". For "total" alone, it doesn't.
a: is needed | t
c: on its own: no help | r
n: | g | | So { status: 1 } is superfluous if { status: 1, date: -1, … } exists
`),
anim("The slow page","A query, step by step",`
box a 0,0.2,3.6 Slow page | 3.2 s | r
box b 0,1.4,3.6 explain | | x
box c 0,2.6,3.6 Index | | x
box z 5,0.2,6.8 Looked at per hit | | x | 0
box t 5,1.4,6.8 Time | 3.2 s | r | 100
note n 0,4,11.8 "The customer page takes three seconds." What do you do? | | x
# Find it | The profiler writes down everything over 100 ms.
$ db.setProfilingLevel(1, { slowms: 100 })
$ db.system.profile.find().sort({ millis: -1 }).limit(3)
a: orders of a customer | g
n: | b | | Atlas and Compass show the same thing with a click
# Look inside | 2 million looked at, 40 found.
n: | r | | COLLSCAN: every document was opened. That's the sign for a missing index
b: COLLSCAN | r
z: 50,000 to 1 | r | 100
# The right index | Customer (equal), then date (sort).
n: | t | | 500 times faster, without a new server
c: { customer: 1, date: -1 } | t
b: IXSCAN | t
z: 1 to 1 | t | 2
t: 6 ms | t | 3
# Still quicker? | If the index contains everything that's asked for, no document is opened at all.
mongo> db.o.insertMany(Array.from({ length: 1000 }, (_, i) => ({ customer: i % 50, date: i, total: i }))).acknowledged
~ true
mongo> db.o.createIndex({ customer: 1, date: -1, total: 1 })
~ customer_1_date_-1_total_1
mongo> const s = db.o.find({ customer: 7 }, { _id: 0, date: 1, total: 1 }).explain("executionStats").executionStats; [s.nReturned, s.totalDocsExamined]
~ [ 20, 0 ]
z: 0 documents | t | 0
n: | t | | 20 found, 0 opened: a covered query. Without _id: 0, it doesn't work
# Afterwards, tidy up | Every index costs with each write. Throw out the ones nobody uses.
$ db.orders.aggregate([ { $indexStats: {} } ])      // accesses.ops: 0 since weeks?
$ db.orders.hideIndex("old_1")                       // hide first, delete later
n: | t | | Hiding is the safe rehearsal: if something gets slow, show it again at once
`),
anim("Putting it together after all","$lookup",`
box o 0,0.3,3.2 orders | customer: 7 | b
box c 0,2.3,3.2 customers | _id: 7, Ana | v
box l 4.8,1.3,3 $lookup | | x
box r 9.4,1.3,2.4 Result | | x
note n 0,3.9,11.8 Order and customer are in two collections, and you need both | | x
# Ask twice | First the order, then the customer. Fine for one.
o>r | b
c>r | v
r: 2 questions | g
# In one go | $lookup fetches the matching ones from the other collection. As a list.
o>l | b
c>l | v
l: join | t
l>r | t
r: 1 question | t
mongo> db.customers.insertOne({ _id: 7, name: "Ana" }).acknowledged && db.orders.insertOne({ _id: 1, customer: 7, total: 40 }).acknowledged
~ true
mongo> db.orders.aggregate([ { $lookup: { from: "customers", localField: "customer", foreignField: "_id", as: "c" } }, { $set: { name: { $first: "$c.name" } } }, { $unset: "c" } ])
~ [ { _id: 1, customer: 7, total: 40, name: 'Ana' } ]
# For 100,000 orders | It looks in the other collection 100,000 times. Without an index there: a disaster.
l: 100,000 times | r
r: slow | r
n: | r | | So: first $match and $limit, then $lookup. And an index on the foreignField
# If you do that everywhere | Then either the form of your documents is wrong, or you'd be better off with PostgreSQL.
l: in every query? | g
n: | g | | That's no shame. "It's all relationships" is a very good reason for a relational database
`),
table(["Relationship","Number","Put it"],["Order → items","up to about 100","inside"],["Customer → addresses","2 to 5","inside"],["Post → comments","unlimited","collection of its own, newest 3 inside"],["Order → customer","many to one","ID + the name"],["Student ↔ course","many to many","list of IDs on the smaller side"],["Sensor → values","endless","time series collection"]),
cards(["Reading explain","teal","<code>IXSCAN</code> good, <code>COLLSCAN</code> check","<code>SORT</code>: sorted in memory, at most 100 MB","<code>totalDocsExamined / nReturned</code> close to 1"],["Paging","gold","<code>skip(100000)</code> reads and throws away 100,000","Better: where date &lt; the last one shown","With _id as a tie-breaker"],["Types","blue","Money: <code>Decimal128</code> or cents as a whole number","Dates as Date, never as text","The same field always the same type"])
);
ask("mongo","explain shows nReturned: 12, totalDocsExamined: 840,000. What does that mean?",["Everything's fine","A suitable index is missing","The server is broken","There are too few documents"],1,"70,000 documents opened for each hit.");
ask("mongo","You have the index { country: 1, city: 1, age: 1 }. Which query can't use it well?",["country = PT","country = PT, city = Lisbon","age > 30","country = PT, sorted by city"],2,"Without the front field, it's like searching the phone book by first name.");

into("mongoscale",
anim("The primary falls over","What your program notices",`
box a 0,1.4,2.4 Shop | | b
box p 4.4,0.1,3.2 Server A | primary | a
box s 4.4,1.4,3.2 Server B | secondary | t
box t 4.4,2.7,3.2 Server C | secondary | t
box z 9,1.4,2.8 Time | 0 s | x
note n 0,4.1,11.8 A replica set with three members, in three zones | | x
# Normal | Written to the primary, and the others copy its oplog.
a>p order | b
p>s | t
&p>t | t
# Power cut in zone 1 | A doesn't answer any more.
p: gone | r
a/p
a: error or waiting | r
z: 3 s | g
# Election | After about 10 seconds without a sign of life, B stands, C votes for it.
s>t vote? | v
t>s yes | t
s: primary | a
z: about 12 s | g
n: | g | | Reading from secondaries has gone on working the whole time
# The driver looks after it | It notices the change and repeats the write once by itself (retryWrites).
a>s order | t
a: goes on | t
$ mongodb://a,b,c/?replicaSet=rs0&retryWrites=true&w=majority
n: | t | | All three in the address. With only one in there, you wouldn't find the new one after a restart
# A comes back | It copies what it's missing, and is a secondary from now on.
p: secondary | t
s>p | t
z: . | x
n: | t | | Practise that: rs.stepDown() on a quiet morning, and watch what your program does
`),
anim("Which shelf?","The shard key",`
box r 0,1.4,2.6 mongos | the way in | b
box a 4.8,0.1,3.4 Shard 1 | | x
box b 4.8,1.4,3.4 Shard 2 | | x
box c 4.8,2.7,3.4 Shard 3 | | x
box z 9.4,1.4,2.4 Asked | | x
note n 0,4.1,11.8 10 TB no longer fit on one server. Split up, but by what? | | x
# By date | All today's orders go to the last shard. The other two are bored.
r>c*5 today | r
c: everything new | r
a: 2024 | x
b: 2025 | x
n: | r | | A hot spot. Three servers paid for, one is working
# By country | 60% come from one country. And you can't split a country any further.
r>a*4 DE | r
a: DE: 60% | r
b: FR: 30% | g
c: PT: 10% | x
n: | r | | Too few different values
# By customer | Millions of values, evenly spread. And Ana's orders are together.
n: | t | | Many different values, evenly spread, and it's in the most frequent question
r>a | t
&r>b | t
&r>c | t
a: customers a…h | t
b: customers i…q | t
c: customers r…z | t
# Ask with the key | Ana's orders: exactly one shard.
n: | t | | One shard answers. The other two have time for others
r>a customer = ana | t
z: 1 shard | t
# Ask without it | "All orders over 1,000 $": everyone has to look.
r>a | r
&r>b | r
&r>c | r
z: all of them | r
n: | g | | So choose the key by your most frequent question. It can be changed later (resharding), but that's heavy work
`),
anim("Money from A to B","Transactions over several documents",`
box a 0,0.3,3 Account Ana | 100 | b
box b 0,2.1,3 Account Ben | 20 | v
box t 5,1.2,3 Transaction | | x
box s 9.4,1.2,2.4 Total | 120 | t
note n 0,3.7,11.8 Move 30 from Ana to Ben. Two documents, one crash in between | | x
# Without | Ana's money has gone, Ben doesn't have it.
a: 70 | r
b: 20 | r
s: 90! | r
n: | r | | One document alone is always safe. Two aren't
# With a bracket round it | Both changes are provisional until the commit.
n: | v | | Nobody outside sees the half-finished state
a: 100 | b
b: 20 | v
t: running | v
a>t -30 | b
b>t +30 | v
s: 120 | t
# Commit | Both become visible at the same moment.
n: | t | | The total is right at every moment
t>a | t
&t>b | t
a: 70 | t
b: 50 | t
t: commit | t
mongo> db.acc.insertMany([ { _id: "ana", v: 100 }, { _id: "ben", v: 20 } ]).acknowledged
~ true
mongo> const s = db.getMongo().startSession(), c = s.getDatabase(db.getName()).acc; s.withTransaction(() => { c.updateOne({ _id: "ana" }, { $inc: { v: -30 } }); c.updateOne({ _id: "ben" }, { $inc: { v: 30 } }) }); db.acc.find()
~ [ { _id: 'ana', v: 70 }, { _id: 'ben', v: 50 } ]
# An error in between | Everything back to the beginning.
t: abort | r
mongo> const s = db.getMongo().startSession(), c = s.getDatabase(db.getName()).acc; s.startTransaction(); c.updateOne({ _id: "ana" }, { $inc: { v: -70 } }); s.abortTransaction(); db.acc.findOne({ _id: "ana" }).v
~ 70
n: | t | | As if nothing had happened
# Rarely needed | It costs time, and may take at most 60 seconds (default). If you need it all the time, the documents are cut wrongly.
t: the exception | g
n: | g | | What must change together belongs in one document, if at all possible
`));

mod("redis","redis",{id:"cachepat",title:"Caching without surprises",short:"Caching patterns",blurb:"What belongs in a cache, how it stays correct, and why it brings the database down when it fails.",
lede:"A cache is the simplest way to make something fast, and the easiest way to show people <b>wrong numbers</b>. Phil Karlton said that there are only two hard things in computer science: cache invalidation and naming things. Here you see the four classic accidents and the cure for each.",
tags:["cache-aside","TTL","jitter","stampede","penetration","write-through","hot key"],
analogy:{icon:"📋",t:"The board at the station",p:"The departure board is a copy of the timetable. It's quick to read, but somebody has to <b>change</b> it when a train is late. If everybody ran to the information desk at the same moment because the board has gone blank, the desk would <b>collapse</b>."},
remember:["First change the original, then delete the copy.","Every entry gets an expiry time, with a bit of chance in it.","Ask: what happens if the cache is empty? The database has to survive that."],
traps:["Caching without an expiry date. An error then stays for ever.","Caching personal things under a general key. Then Ben sees Ana's data."],
qc:[{q:"Why do you delete the entry after a change instead of overwriting it?",o:["It's shorter","With two changes at the same time, the older value could end up in the cache","Redis can't overwrite","It saves memory"],a:1,e:"Deleting is harmless in any order. The next one reads the original."},{q:"All 10,000 entries were written at 8 o'clock with 1 hour TTL. What happens at 9?",o:["Nothing","They all expire together, and the database gets 10,000 queries at once","Redis stops","They're extended"],a:1,e:"Add a random bit to each: 3,600 s plus 0 to 600 s."}]},`
Cache-aside: The program looks in the cache itself, and otherwise in the database.
Hit rate: Share of the questions that the cache could answer.
Invalidation: Making an old entry invalid.
Stampede: Everyone finds the cache empty at the same time and runs to the database.
Cache penetration: Questions for something that doesn't exist, which always go through.
Jitter: A small random bit, so that not everything happens at the same time.
Write-through: Writes go to the cache and the database at once.
Hot key: One key that everybody wants.`,
{h:"Watch it happen"},
anim("Everyone runs at once","The stampede",`
box u 0,1.3,2.6 5,000 people | | b
disk r 4.8,0.1,3 Redis | start page | t
disk d 4.8,2.6,3 Database | 5% busy | t
box t 9.2,1.3,2.6 Answer | 1 ms | t
note n 0,4.1,11.8 The start page takes 2 seconds to calculate, and is cached for 60 seconds | | x
# Second 59 | Everything's calm.
u>r*5 | t
# Second 60 | The entry has expired. In the next 2 seconds, everyone finds nothing.
r: expired | r
u>r*5 | r
u>d*8 calculate! | r
d: 5,000 times the same thing | r
t: 30 s, errors | r
n: | r | | The database collapses, so nobody can fill the cache. And it stays like that
# Only one may go | Whoever gets the lock calculates. The others wait briefly, or get the old version.
d: 5% busy | t
u>r lock? | g
r: 1 is calculating, old version for the rest | g
u>d 1 time | t
d>r | t
r: start page | t
t: 1 ms | t
redis> SET lock:start worker-7 NX EX 10
~ OK
redis> SET lock:start worker-9 NX EX 10
~ (nil)
n: | t | | NX: only if it doesn't exist yet. The second one gets (nil), so: "someone else is doing it"
# Better still: before it expires | Renew it in the background at second 50. Then there's never a gap.
r: renewed at 50 s | t
n: | t | | And a random bit on every expiry time, so that not everything expires together
`),
anim("Delete in the wrong order","Why old data stays in the cache",`
box a 0,0.2,2.6 Writer | price 17 | b
box b 0,2.4,2.6 Reader | | v
disk r 5,0.2,3 Redis | 19 | t
disk d 5,2.4,3 Database | 19 | t
box s 9.4,1.3,2.4 Page shows | 19 | x
note n 0,3.9,11.8 The price drops from 19 to 17. Two copies want to be changed | | x
# First delete the cache | And before the database has the 17, a reader comes along.
a>r DEL | b
r: empty | x
b>d price? | v
d>b 19 | r
b>r SET 19 | r
r: 19 | r
a>d 17 | b
d: 17 | t
s: 19, for hours | r
n: | r | | The cache now has the old price, and nobody will delete it any more
# First the original | Then the cache. That's the right order.
r: 19 | t
d: 19 | t
a>d 17 | t
d: 17 | t
a>r DEL | t
r: empty | x
b>d price? | t
d>b 17 | t
b>r SET 17 | t
r: 17 | t
s: 17 | t
n: | t | | There's still a tiny gap: whoever read the 19 just before and only writes it now
# If the DEL gets lost | The program crashes in between. That's why there's an expiry time.
r: 19, 60 s left | g
s: wrong for 60 s at most | g
n: | g | | The expiry time is your guarantee: this is how long it can be wrong at most
# If that isn't enough | Have it deleted by the change log of the database, not by the program.
r: 17 | t
s: 17 | t
n: | t | | Then every change is noticed, even one that somebody makes by hand
`),
anim("Asked for something that isn't there","Cache penetration",`
box u 0,1.3,2.6 Robot | product 99999999? | r
disk r 4.8,0.1,3 Redis | | t
disk d 4.8,2.6,3 Database | | t
box z 9.2,1.3,2.6 Queries | 0 a second | t
note n 0,4.1,11.8 Someone asks for numbers that don't exist. Thousands of them | | x
# It isn't in the cache | It isn't in the database either. So nothing is ever remembered.
u>r | r
r>u no | r
u>d*5 | r
d: searches in vain | r
z: 8,000 a second | r
n: | r | | The cache is no help at all. Every question goes through
# Remember "doesn't exist" | With a short expiry time.
u>r | t
r: 99999999: none, 30 s | t
d: rests | t
z: 1 per number | g
redis> SET product:99999999 "" EX 30
~ OK
redis> GET product:99999999
~ ""
n: | t | | An empty text is something different from (nil)
# Always another number | Then even that doesn't help. A Bloom filter says "definitely not" with very little memory.
n: | v | | The filter is a bit field: about 1.2 MB for a million products
r: Bloom filter | v
z: almost 0 | t
redis> BF.RESERVE products 0.01 1000000
~ OK
redis> BF.ADD products lamp
~ (integer) 1
redis> BF.EXISTS products 99999999
~ (integer) 0
# Better questions from the start | A number that can't exist (too long, wrong check digit) doesn't even get as far as the cache.
u/r
r: asked by real people only | t
n: | v | | 0 is certain. 1 means "probably": about 1% wrong here, and then you simply look
`),
anim("The cache is gone","What if Redis falls over?",`
box s 0,1.3,2.6 Shop | 10,000/s | b
disk r 4.8,0.1,3 Redis | 95% hits | t
disk d 4.8,2.6,3 Database | gets 500/s | t
box t 9.2,1.3,2.6 Shop is | fast | t
note n 0,4.1,11.8 95% are answered by the cache. The database is built for 1,000 a second | | x
# Redis is down | Now all 10,000 go to the database.
r: down | r
s>d*8 | r
d: 10,000/s, max. 1,000 | r
t: down | r
n: | r | | "It's only a cache" isn't true any more. Without it, nothing works
# Restarted, but empty | The same flood once more.
r: empty | g
s>d*6 | r
n: | r | | That's called a cold cache. Also after every update without copies
# Have a copy ready | A replica takes over within seconds, with a full memory.
n: | t | | A replica costs a second machine. Cheaper than a dead Friday
r: replica takes over | t
s>r*4 | t
d: gets 500/s | t
t: fast | t
# And a valve | Let at most 800 a second through to the database. The rest gets a simple version or "please wait".
s: at most 800 to the DB | t
t: slower, but there | g
n: | t | | Try it out: switch off Redis in a test under load. Better now than on Black Friday
# Time limits | If Redis hangs, don't wait 30 seconds for it, but 50 ms.
s: timeout 50 ms | t
n: | t | | A cache that's slower than the database isn't one
`),
table(["Pattern","This is how it works","Good for","Price"],["Cache-aside","The program asks the cache, then the database","nearly everything","first question is slow"],["Read-through","The cache fetches it itself","simple programs","needs a library"],["Write-through","Write to both","read soon after writing","writing takes longer"],["Write-behind","First the cache, later the database","counters, statistics","can lose data"],["Refresh-ahead","Renew before it expires","few, very popular things","sometimes calculated in vain"]),
cards(["Does it belong in the cache?","teal","Read often, changed rarely","Expensive to calculate","May be a bit old","All three? Then yes"],["A good key","blue","<code>shop:v2:product:4711:de</code>","Version inside: changing the form = new keys","Everything the answer depends on: language, currency, <b>user</b>"],["Measure","gold","Hit rate: <code>keyspace_hits / (hits + misses)</code>","Below about 80%? Ask whether it's worth it","Share of the time saved, not only the rate"])
);
ask("redis","A user suddenly sees somebody else's cart. What's the most likely reason in the cache?",["Redis is full","The key doesn't contain the user","The TTL is too short","AOF is switched off"],1,"Everything that the answer depends on belongs in the key.");
ask("redis","What's the safest order when a price changes?",["Delete cache, then change database","Change database, then delete cache, with a TTL as a safety net","Change only the cache","Delete both"],1,"Otherwise a reader can put the old value back in between.");

into("redisprod",
anim("Power off","RDB and AOF",`
box r 0,1.3,2.8 Redis | 5 values in memory | t
disk a 5,0.1,3.4 Snapshot (RDB) | | x
disk b 5,2.5,3.4 Diary (AOF) | | x
box z 9.4,1.3,2.4 Lost | | x
note n 0,4.1,11.8 Redis keeps everything in memory. And then somebody pulls the plug | | x
# Nothing set up | Memory without power is empty.
r: empty | r
z: everything | r
n: | g | | For a pure cache, that's all right
# Now and then a photo | A copy of everything on the disk, for example every 5 minutes.
r: 5 values in memory | t
r>a | b
a: 12:00, 3 values | b
z: up to 5 minutes | g
n: | b | | Small file, quick to load. Good as a backup
# Write everything down | Each command into a diary. Once a second, it's really put onto the disk.
r>b SET … | t
b: every command | t
z: up to 1 second | t
redis> CONFIG GET appendfsync
~ 1) "appendfsync"
~ 2) "everysec"
redis> CONFIG GET appendonly
~ 1) "appendonly"
~ 2) "no"
n: | t | | It's switched off by default! appendonly yes
# The diary gets thick | A thousand times INCR is the same as one SET 1000. So it's rewritten now and then.
b: tidied up: SET n 1000 | t
n: | g | | For this and for snapshots, Redis splits itself (fork). While writing, it can need up to double the memory
# Both together | The diary for the last second, the photo for the backup in another building.
a: backup, off-site | t
z: up to 1 second | t
n: | t | | And if not even one second may be lost? Then it doesn't belong only in Redis
`),
anim("Copied, but not confirmed","Failover with Redis",`
box s 0,1.3,2.4 Shop | | b
box m 4.4,0.2,3 Master | | a
box r 4.4,2.4,3 Replica | | t
box w 9,1.3,2.8 3 Sentinels | watching | v
note n 0,3.9,11.8 Master and copy, and three guards who keep an eye on them | | x
# Write | The master says OK at once. The copy gets it a moment later.
s>m order 7 | b
m: order 7 | t
m>s OK | t
# Breaks too soon | Before the copy had it.
m: dead | r
w: 2 of 3: it's gone | r
n: | v | | The guards agree so that a single one with a bad connection doesn't decide alone
# The copy takes over | It doesn't know order 7. Nobody gets an error message.
w>r you're master | v
r: master, without order 7 | r
s: thinks it's saved | r
n: | r | | That's how Redis is built: fast, but with a small gap
# Wait for a copy | WAIT 1 100: until one copy has it, at most 100 ms.
redis> SET order:7 lamp
~ OK
redis> WAIT 1 100
~ (integer) 0
s: WAIT says 0 | g
n: | g | | The answer is the number of copies that have it. 0 here, because this test Redis has none
# And the old master? | It comes back and becomes a copy. What only it had is thrown away.
m: replica | t
r: master | a
n: | r | | So orders and payments don't belong only in Redis. Caches, sessions and counters: gladly
`),
anim("16,384 drawers","Redis Cluster",`
box c 0,1.3,2.6 Shop | | b
box a 5,0.1,3.4 Node A | slots 0 – 5460 | t
box b 5,1.3,3.4 Node B | 5461 – 10922 | v
box d 5,2.5,3.4 Node C | 10923 – 16383 | g
box k 9.6,1.3,2.2 Key | | x
note n 0,4,11.8 One server isn't enough any more. Who has which key? | | x
# From the key to the drawer | A checksum (CRC16) modulo 16,384. Always the same result.
k: foo | b
c: foo: slot 12182 | b
c>d GET foo | b
n: | b | | 12182 lies between 10923 and 16383. So: node C
# Asked the wrong one? | It knows who has it, and says so.
c>a GET foo | r
a>c MOVED 12182 C | g
c>d GET foo | t
c: remembers the map | t
n: | t | | A good client library keeps the map and asks the right one straight away
# Two keys, two nodes | MGET over both? Refused: CROSSSLOT.
k: cart:ana, order:ana | r
c: slots differ | r
n: | r | | Transactions, Lua and MGET only work within one slot
# Tie them together | Only what's in the curly brackets is counted.
k: {ana}:cart, {ana}:order | t
c: the same slot | t
n: | t | | But don't tie everything to one: {shop}:… for everything, and one node does all the work
# A new node | Drawers move over, one at a time, while everything keeps running.
a: slots 0 – 4095 | t
n: | t | | That's why there are fixed drawers: only their owner changes, not the calculation
`));

into("elasticops",
anim("Green, yellow, red","Shards and their copies",`
box a 0,0.2,3.6 Node 1 | | x
box b 4.1,0.2,3.6 Node 2 | | x
box c 8.2,0.2,3.6 Node 3 | | x
box h 0,2.6,11.8 Health | | x
box p 0.4,1.2,1.4 P0 | | t
box? r 4.5,1.2,1.4 R0 | | b
box q 2,1.2,1.4 P1 | | t
box? s 8.6,1.2,1.4 R1 | | b
note n 0,4.1,11.8 An index with two parts (P0, P1), each with one copy (R0, R1) | | x
# Only the originals | They're there, so everything can be found. But no copy.
h: yellow: works, but without a safety net | g
b: off | x
c: off | x
n: | g | | On your laptop, always yellow: a copy never goes onto the same node as its original
# Copies are created | On other nodes.
n: | t | | Now any one node may fail
b: . | x
c: . | x
+r s
h: green: everything is there twice | t
# Node 1 falls over | The two originals are gone. The copies become originals, within seconds.
n: | g | | Nothing is lost, and the search goes on working
a: gone | r
-p q
r: | t | | P0
s: | t | | P1
h: yellow: all data there, copies missing | g
# New copies | After a minute of waiting, they're created again on the nodes that are left.
p @10.2,1.2
q @6,1.2
+p q
p: | b | | R0
q: | b | | R1
h: green | t
n: | t | | A minute, because the node may just be restarting. Copying takes longer than waiting
# Red | An original without a copy is gone. Part of your data can't be found.
-p r
h: red: part of the data is missing | r
n: | r | | Now act: bring the node back, or fetch the part from a snapshot
`),
anim("Five shards for 200 MB","How many parts?",`
box d 0,1.2,2.6 200 MB | per day | b
box a 4,0.1,7.8 1 shard a day | 1 | t | 1
box b 4,1.2,7.8 5 shards + copies a day | 10 | g | 5
box c 4,2.3,7.8 After a year | | x | 0
note n 0,3.9,11.8 Logs, a new index every day. How many shards? | | x
# "More is faster" | Five originals, five copies. Every day.
b: 10 a day | g | 5
# After a year | 3,650 shards, each 40 MB. Every one of them costs memory and administration.
c: 3,650 shards of 40 MB | r | 100
n: | r | | By default, at most 1,000 shards per node. After that, no new index can be created
# One day, one search | "Last 90 days" now asks 450 shards and puts the answers together.
c: 450 answers per search | r | 100
n: | r | | Slower, not faster
# Go by size | 10 to 50 GB per shard. New ones by size, not by calendar.
b: . | x | 0
c: 73 GB a year: 2 to 4 shards | t | 1
es> GET /_cluster/settings?include_defaults=true&filter_path=defaults.cluster.max_shards_per_node
~ {"defaults":{"cluster":{"max_shards_per_node":"1000"}}}
n: | t | | Data streams with ILM do that by themselves: new part at 50 GB or 30 days, then warm, cold, delete
# Changing it later | The number of originals is fixed. Changing it means copying everything.
n: | g | | _split, _shrink or _reindex. The number of copies, though, can be changed at any time
`),
anim("Move without closing","Alias and reindex",`
box s 0,1.2,2.6 Shop | searches "products" | b
box a 4.4,1.2,2.8 Alias | products | v
box v1 9,0.1,2.8 products-v1 | price: text | x
box? v2 9,2.3,2.8 products-v2 | price: number | t
note n 0,3.8,11.8 "price" was created as text. A type can't be changed any more | | x
# The way things are | The shop doesn't know the real name, only the alias.
s>a | b
a>v1 | v
es> PUT /m1 {"mappings":{"properties":{"price":{"type":"keyword"}}},"aliases":{"m":{}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"m1"}
es> PUT /m1/_doc/1?refresh=true&filter_path=result {"price":"19"}
~ {"result":"created"}
# Build a new one next to it | With the right type. Nobody notices anything.
+v2
es> PUT /m2 {"mappings":{"properties":{"price":{"type":"double"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"m2"}
# Copy over | While that's going on, the old one keeps on working.
v1>v2 _reindex | t
es> POST /_reindex?refresh=true&filter_path=created,failures {"source":{"index":"m1"},"dest":{"index":"m2"}}
~ {"created":1,"failures":[]}
n: | g | | What's changed in the meantime has to go over as well: write to both, or copy again what's new
# Switch over | In one step: take the alias off the old one, and put it on the new one.
a>v2 | t
es> POST /_aliases?filter_path=acknowledged {"actions":[{"remove":{"index":"m1","alias":"m"}},{"add":{"index":"m2","alias":"m"}}]}
~ {"acknowledged":true}
es> GET /m/_search?filter_path=hits.total.value {"query":{"range":{"price":{"gt":10}}}}
~ {"hits":{"total":{"value":1}}}
n: | t | | No gap, not even for a millisecond
# If it goes wrong | Turn the alias back. Only delete the old one a week later.
a>v1 back | g
n: | t | | So never let a program use the real index name. That one word saves you a night
`));
