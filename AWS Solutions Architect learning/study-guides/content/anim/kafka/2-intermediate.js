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
