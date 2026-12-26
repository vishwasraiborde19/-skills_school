// ===== BEGINNER =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
into("zero",
anim("A file, and then two people","Why there are databases at all",`
box a 0,0.3,2.6 Ana | sells a lamp | b
box b 0,2.3,2.6 Ben | sells a lamp | v
disk f 5,1.3,3 stock.txt | lamps: 10 | x
box r 9.4,1.3,2.4 In reality | 10 lamps | t
note n 0,3.8,11.8 A small shop writes its stock into a file | | x
# Alone, it's fine | Read, subtract 1, write back.
a>f read | b
f>a 10 | b
a>f write 9 | b
f: lamps: 9 | t
r: 9 lamps | t
n: | t | | For a shopping list, a file is still the right choice
# Both at the same moment | Each one reads 9. Each one writes 8.
f>a 9 | b
&f>b 9 | v
a>f 8 | r
b>f 8 | r
f: lamps: 8 | r
r: 7 lamps | r
n: | r | | One sale has got lost. The next customer buys a lamp that doesn't exist
# And if the power goes out? | In the middle of writing. Half a file is worse than none.
f: lam | r
n: | r | | Also: find one line among 10 million? Read from the front to the back
# So: a program that looks after it | Everyone asks it, instead of touching the file themselves.
f: database | t | | Stock
r: matches | t
a>f sell 1 | t
b>f sell 1 | t
n: | t | | One after the other, nothing gets lost, quickly found, survives a power cut. That's what a database is for
`),
anim("Four specialists","The same shop, four questions",`
box q 0,1.6,3 Shop | | b
disk k 5,0,3.2 Kafka | the diary | x
disk m 5,1.1,3.2 MongoDB | the filing cabinet | x
disk r 5,2.2,3.2 Redis | the sticky notes | x
disk e 5,3.3,3.2 Elasticsearch | the index in the back | x
box w 9.2,1.6,2.6 Takes about | | x
note n 0,4.7,11.8 Why four systems? One could do all of it, couldn't it? | | x
# "Show me order 4711" | Everything about one thing, in one piece. That's what the filing cabinet is good at.
q>m order 4711 | t
m: a whole document | t
w: a few ms | t
# "Is Ana still logged in?" | Asked thousands of times a second. The answer must be there at once: from memory.
q>r session ana? | t
r: from memory | t
w: under 1 ms | t
# "Something with lamp and desk" | Search in texts, with typing errors, the best one first.
q>e desk lmap | t
e: 214 hits, sorted | t
w: about 10 to 50 ms | t
# "An order has come in!" | Billing, warehouse and mail all want to know. And the statistics want to read it again tomorrow.
q>k order placed | t
k: written down, for everyone | t
w: 2 to 10 ms | t
n: | t | | The times are rough guides. What matters is the order of size
# And one for everything? | It's possible at the beginning. PostgreSQL can do a bit of all four.
k: later | x
m: later | x
r: later | x
e: later | x
n: | g | | Each further system has to be run, backed up and kept in step. Only add one if it really hurts
`),
anim("Try it out in a minute","Your first commands",`
box y 0,1.2,2.6 You | | b
disk r 5,0.1,3 Redis | empty | x
disk m 5,1.4,3 MongoDB | empty | x
disk e 5,2.7,3 Elasticsearch | empty | x
note n 0,4.1,11.8 With Docker, each of them starts with one line | | x
# Start | Nothing is installed on your computer. When you stop it, it's gone.
$ docker run -d --rm --name redis redis:8
$ docker exec -it redis redis-cli
r: running | t
# Redis: a name and a value | The simplest of all.
y>r SET | b
redis> SET greeting "hello"
~ OK
redis> GET greeting
~ "hello"
r: greeting: hello | t
# MongoDB: a whole document | Looks like JSON. Nobody has to create a table first.
y>m insertOne | b
m: 1 customer | t
mongo> db.customers.insertOne({ _id: 1, name: "Ana", city: "Lisbon" }).acknowledged
~ true
mongo> db.customers.find({ city: "Lisbon" })
~ [ { _id: 1, name: 'Ana', city: 'Lisbon' } ]
# Elasticsearch: put in and search | It speaks HTTP. So curl or your browser will do.
y>e PUT, then search | b
e: 1 product | t
es> PUT /shop/_doc/1?refresh=true&filter_path=result {"name":"Desk lamp, black"}
~ {"result":"created"}
es> GET /shop/_search?q=name:lamp&filter_path=hits.hits._source
~ {"hits":{"hits":[{"_source":{"name":"Desk lamp, black"}}]}}
n: | t | | You've just used three databases. Kafka comes in its own module
`));

into("choose",
anim("Ask before you choose","Five questions",`
box a 0,0.2,3.6 1 How do I search? | | x
box b 0,1.2,3.6 2 How much, how often? | | x
box c 0,2.2,3.6 3 May I lose any? | | x
box d 0,3.2,3.6 4 How old may it be? | | x
box r 6,1.7,5.8 Fits | | x
note n 0,4.7,11.8 "Which database is the best?" is the wrong question | | x
# How do I look for it? | By a number, by words, by time? That decides more than anything else.
a: by order number | t
r: MongoDB, PostgreSQL | t
# How much and how often? | 50,000 times a second always the same: that belongs into memory.
b: 50,000 reads a second | g
r: + Redis in front | g
# May something be lost? | A click: yes. A payment: never.
c: payments: never | r
r: a real database, majority confirms | t
n: | r | | Redis alone can lose the last second. Fine for a cart, not for money
# How old may it be? | Search results from two seconds ago? Nobody notices. A bank balance?
d: search: 2 s old is fine | t
r: + Elasticsearch, as a copy | t
n: | t | | Copies are always a little behind. So: where's the original?
# Then write down one sentence | "We take X because we ask by Y, and we accept Z."
r: 1 original, the rest are copies | t
n: | t | | If the copy breaks, you build it again from the original. That's the most important rule in this guide
`),
anim("One order, four stations","How they work together",`
box c 0,1.6,2 Customer | | b
box s 2.8,1.6,2 Shop | | t
disk m 5.8,0.2,2.4 MongoDB | the original | x
disk r 5.8,3,2.4 Redis | cart | g
disk k 9.2,0.2,2.6 Kafka | orders | x
disk e 9.2,3,2.6 Elasticsearch | "my orders" | x
note n 0,4.4,11.8 Ana buys a lamp | | x
# The cart | It's looked at all the time, and if it's lost, that's annoying, but not a drama.
c>s lamp in cart | b
s>r HSET cart:ana | g
r: cart: 1 lamp | t
# The order | Now it's getting serious. Into the original, confirmed by the majority.
c>s buy | b
s>m order 4711 | t
m: order 4711 | t
s>c thank you! | t
# Tell the others | A change in the original becomes an event.
m>k order placed | v
k: order 4711 | t
n: | v | | Not from the shop directly, but from the database's change log. Why? That comes in "Keeping copies in step"
# Everyone takes what they need | The search updates its copy, half a second later.
k>e copy | v
e: order 4711 found | t
n: | t | | The mail service and the warehouse read the same event, each at their own speed
# And if the search is down? | People can still buy. When it's back, it reads on from where it stopped.
e: down | r
k: remembers where e was | g
n: | t | | One failure isn't everyone's failure. That's the point of the exercise
`),
anim("When you don't need it","The cost of one more system",`
box s 4.6,1.4,2.8 Shop | 200 orders a day | t
disk p 0,1.4,3 PostgreSQL | | t
disk r 9,0.1,2.8 Redis | | x
disk k 9,1.4,2.8 Kafka | | x
disk e 9,2.7,2.8 Elasticsearch | | x
note n 0,4.1,11.8 A new shop with two developers. What does it need? | | x
# At the beginning | One database. Backed up, understood, easy to search for faults in.
s>p everything | t
p: orders, search, sessions | t
n: | t | | PostgreSQL has text search, JSON and tables as queues. That goes a long way
# "Netflix does it too" | Three more systems. Who gets up when Kafka is down at 3 in the morning?
r: who backs it up? | r
k: who updates it? | r
e: who notices faults? | r
n: | r | | Each one: updates, backups, access rights, monitoring, and a copy that can differ
# First pain: slow | The start page is asked for 500 times a second. Now Redis is worth it.
r: caches the start page | t
k: . | x
e: . | x
s: 20,000 orders a day | t
n: | t | | You know the reason and can measure the result
# Second pain: search | "desk lmap" finds nothing. Now a search engine is worth it.
n: | t | | A second system, again for a reason you can name
e: product search | t
# Third pain: seven teams | Everyone wants to know about every order. Now Kafka is worth it.
k: 7 teams read | t
n: | t | | One at a time, each because of a real problem. Not all at once because of a diagram
`));

into("kafka",
anim("A diary, not a mailbox","The log and its offsets",`
box p 0,0.4,2.2 Shop | writes | b
box a 3,0.4,1.7 0 | order A | x
box b 4.9,0.4,1.7 1 | order B | x
box? c 6.8,0.4,1.7 2 | order C | t
box? d 8.7,0.4,1.7 3 | order D | t
box m 3,1.9,2 Mail | next: 0 | g
box s 3,3,2 Statistics | next: 0 | v
note n 0,4.4,11.8 A topic is a diary. You only ever write at the end | | x
# Write | Every entry gets the next number: its <b>offset</b>. Nothing is changed or crossed out.
p>a | b
kafka$ kafka-topics.sh $BS --create --topic diary-a --partitions 1
~ Created topic diary-a.
+c d
n: | b | | $BS stands for: --bootstrap-server localhost:9092
# Read | The mail service reads along, and remembers how far it's got. The entries stay.
m @6.8,1.9
m: next: 2 | g
kafka$ seq 0 3 | kafka-console-producer.sh $BS --topic diary-a; kafka-console-consumer.sh $BS --topic diary-a --from-beginning --max-messages 2
~ 0
~ 1
~ Processed a total of 2 messages
n: | g | | In a mailbox, the letter would be gone now. Here it isn't
# A second reader | Statistics starts at the beginning, at its own speed. They don't disturb each other.
s @4.9,3
s: next: 1 | v
n: | v | | Each group has its own bookmark
# Made a mistake? | Put the bookmark back and read everything again.
m @3,1.9
m: next: 0 | g
n: | t | | That's the big difference from a classic queue: you can repeat history
# Not for ever | After 7 days (default), the oldest pages are thrown out, whether read or not.
a: deleted | x
b: deleted | x
m: too late! | r
n: | r | | Anyone who sleeps for longer than that misses something. So watch how far behind the readers are
`),
anim("Which lane?","Key and partition",`
box p 0,1.6,2.6 Order events | | b
box h 3.6,1.6,2.4 hash(key) | mod 3 | v
box p0 7.4,0.2,4.4 Partition 0 | | x
box p1 7.4,1.6,4.4 Partition 1 | | x
box p2 7.4,3,4.4 Partition 2 | | x
note n 0,4.5,11.8 One diary is too slow for a million customers. So split it into three | | x
# The key decides | Same key, same partition. Always.
p>h key: ana | b
h>p1 | v
p1: ana: ordered | t
# Again Ana | "Paid" comes to the same place, behind "ordered". The order is right.
p>h key: ana | b
h>p1 | v
p1: ana: ordered, ana: paid | t
n: | t | | Within a partition, the order is guaranteed. Between partitions, it isn't
# Somebody else | Ben may land somewhere else. Then both can be worked on at the same time.
n: | t | | Ben's messages don't have to wait for Ana's. That's where the speed comes from
p>h key: ben | b
h>p2 | v
p2: ben: ordered | t
# Without a key | Spread out, nicely even. But "paid" may be read before "ordered".
p>h no key | r
h>p0 | r
p0: paid?? | r
n: | r | | So ask: for whom must the order be right? That's your key
# More partitions later | From 3 to 6: now hash mod 6. Ana lands somewhere else from today on.
h: mod 6 | r
p1: ana: old events | g
p0: ana: new events | r
n: | r | | So plan a few more partitions from the beginning, for example 12
`),
anim("Share the work","The consumer group",`
box p0 0,0.1,3 Partition 0 | | b
box p1 0,1.3,3 Partition 1 | | b
box p2 0,2.5,3 Partition 2 | | b
box a 6,0.1,3 Worker 1 | | t
box? b 6,1.3,3 Worker 2 | | t
box? c 6,2.5,3 Worker 3 | | t
box? d 6,3.7,3 Worker 4 | | x
note n 0,5,11.8 One team, the "mail" group, sends the confirmations | | x
# One worker | Takes all three partitions.
p0>a | b
&p1>a | b
&p2>a | b
a: 0, 1 and 2 | g
# A second and a third join | Kafka shares them out again. Each partition has exactly <b>one</b> reader in the group.
+b c
p0>a | b
&p1>b | b
&p2>c | b
a: 0 | t
b: 1 | t
c: 2 | t
n: | t | | That way, nobody sends a mail twice, and the order stays right
# A fourth | There's no partition left. It sits on the bench.
+d
d: has nothing to do | r
n: | r | | The number of partitions is the upper limit for the workers in a group
# One falls over | After a while without a sign of life, its partition is given to another one.
b: dead | r
p1>d | b
d: 1 | t
n: | t | | The bench wasn't quite useless after all. The new one starts at the saved bookmark
`),
anim("How far behind are you?","Consumer lag",`
box p 0,1,2.6 Producers | 1,000 a second | b
disk t 3.6,1,3 Topic | 6 partitions | x
box c 8,1,3.8 Mail service | reads 1,000 a second | t
box l 0,2.5,11.8 Lag | 0 | t | 0
note n 0,3.9,11.8 End of the diary minus bookmark: that's the lag | | x
# In balance | What comes in goes out again.
p>t*3 | b
t>c*3 | t
l: about 200 | t | 2
# Sale! | Three times as much comes in. The mail service manages the same as always.
p: 3,000 a second | r
p>t*6 | r
t>c*3 | g
l: + 2,000 every second | g | 40
n: | g | | Nothing breaks, nothing is lost. Kafka is the buffer. But the mails arrive later and later
# Look at it | LAG, for each partition. Here: 5 written, nobody has read yet.
n: | b | | The bookmark is at 0, the end at 5: five are still waiting
kafka$ kafka-topics.sh $BS --create --topic lag-a --partitions 1
~ Created topic lag-a.
kafka$ seq 5 | kafka-console-producer.sh $BS --topic lag-a; kafka-consumer-groups.sh $BS --group mail-a --topic lag-a --reset-offsets --to-earliest --execute | grep -v '^$' | awk '{print $1,$2,$3,$4}'
~ GROUP TOPIC PARTITION NEW-OFFSET
~ mail-a lag-a 0 0
kafka$ kafka-consumer-groups.sh $BS --describe --group mail-a 2>/dev/null | grep lag-a | awk '{print "end:",$5,"bookmark:",$4,"LAG:",$6}'
~ end: 5 bookmark: 0 LAG: 5
# More workers | Five instead of one, as long as there are enough partitions.
c: 5 workers: 5,000 a second | t
t>c*6 | t
l: getting less | t | 15
n: | t | | The alarm belongs on "lag has been growing for 10 minutes", not on a fixed number
`));

into("mongo",
anim("One folder instead of five tables","The document",`
box o 0,0.2,3 orders | id 4711 | x
box k 0,1.2,3 customers | Ana | x
box i 0,2.2,3 items | 2 lines | x
box a 0,3.2,3 addresses | Lisbon | x
box d 6,0.9,5.6 Order 4711 | | x
note n 0,4.6,11.8 "Show order 4711." How many places do you have to look in? | | x
# In tables | Four tables, put together again for every question.
o>d | b
&k>d | b
&i>d | b
&a>d | b
d: put together from 4 parts | g
n: | g | | Nothing is stored twice. That's also good: it's what relational databases were made for
# As a document | It's stored the way it's shown.
n: | t | | Five drawers become one folder
o: . | x
k: . | x
i: . | x
a: . | x
d: customer, items, address inside | t
mongo> db.orders.insertOne({ _id: 4711, customer: { id: 7, name: "Ana" }, items: [ { sku: "lamp", qty: 2, price: 19 } ], city: "Lisbon" }).insertedId
~ 4711
# One look | Everything there, in a single read.
n: | t | | One read instead of five
mongo> db.orders.findOne({ _id: 4711 }, { "items.sku": 1, city: 1 })
~ { _id: 4711, items: [ { sku: 'lamp' } ], city: 'Lisbon' }
n: | t | | What's read together is stored together
# Search inside | The dot goes into the document, and lists are searched through as well.
mongo> db.orders.countDocuments({ "items.sku": "lamp", "customer.name": "Ana" })
~ 1
# The price of it | Ana gets married and has a new name. It's in 300 old orders.
d: old name | r
n: | r | | Here that's even right: a bill shows the name of that day. But always decide it deliberately
`),
anim("The index at the back of the book","How an index speeds up a query",`
box q 0,1.2,2.8 Query | customer = 77 | b
box i 4.2,0.2,3 Index | sorted | x
disk c 8.4,1.2,3.4 100,000 orders | | x
box z 4.2,2.2,3 Looked at | | x
note n 0,3.8,11.8 Find all orders of customer 77 | | x
# Without an index | Look at every single document. It's called COLLSCAN.
q>c*4 | r
z: 100,000 | r
mongo> db.o.insertMany(Array.from({ length: 100000 }, (_, i) => ({ customer: i % 1000, total: i % 500 }))).acknowledged
~ true
mongo> const s = db.o.find({ customer: 77 }).explain("executionStats").executionStats; [s.nReturned, s.totalDocsExamined]
~ [ 100, 100000 ]
n: | r | | 100 found, 100,000 looked at. That's the ratio you always look for
# With an index | A sorted list of customer numbers, each with a pointer to the document.
i: customer: 1 | t
mongo> db.o.createIndex({ customer: 1 })
~ customer_1
q>i | t
i>c 100 pointers | t
z: 100 | t
mongo> const s = db.o.find({ customer: 77 }).explain("executionStats").executionStats; [s.nReturned, s.totalDocsExamined]
~ [ 100, 100 ]
n: | t | | 100 found, 100 looked at. Perfect
# Not for free | When writing, each index has to be updated too. And it wants to be in memory.
i: 12 indexes | r
n: | r | | So: one for each important question, not one for each field
# Look at your slowest queries | explain shows IXSCAN (good) or COLLSCAN (a warning sign with large collections).
i: customer: 1 | t
mongo> db.o.find({ customer: 77 }).explain().queryPlanner.winningPlan.inputStage.stage
~ IXSCAN
n: | t | | The habit: no new query without a look at explain
`),
anim("A conveyor belt for questions","The aggregation pipeline",`
disk o 0,1.2,2.2 orders | 4 | b
box m 3,1.2,2.2 $match | | x
box g 5.8,1.2,2.2 $group | | x
box s 8.6,1.2,3.2 $sort | | x
note n 0,2.9,11.8 Turnover per city, only paid orders, the highest first | | x
# The data | Four orders, three of them paid.
mongo> db.orders.insertMany([ { city: "Lisbon", total: 30, paid: true }, { city: "Oslo", total: 50, paid: true }, { city: "Lisbon", total: 40, paid: true }, { city: "Oslo", total: 99, paid: false } ]).acknowledged
~ true
# Station 1: sort out | Only the paid ones go on. Always first, because then the rest has less to do.
o>m 4 | b
m: 3 left | t
# Station 2: make heaps | One heap per city, and add up the total.
m>g 3 | t
g: Lisbon 70, Oslo 50 | t
# Station 3: sort | And out it comes.
g>s 2 | t
s: Lisbon, Oslo | t
mongo> db.orders.aggregate([ { $match: { paid: true } }, { $group: { _id: "$city", sum: { $sum: "$total" } } }, { $sort: { sum: -1 } } ])
~ [ { _id: 'Lisbon', sum: 70 }, { _id: 'Oslo', sum: 50 } ]
n: | t | | It's like GROUP BY in SQL, only written as a series of steps
# In the wrong order | First group, then sort out: all 4 million have to go through. And no index helps any more.
m: at the end | r
g: 4 million | r
n: | r | | A $group may use 100 MB of memory, after that it writes to the disk and gets slow
`),
anim("Change without losing anything","Updates in one step",`
box a 0,0.2,2.6 Ana | buys 1 | b
box b 0,2.2,2.6 Ben | buys 1 | v
disk l 5.4,1.2,3.4 lamp | stock: 1 | t
box r 9.6,1.2,2.2 Result | | x
note n 0,3.7,11.8 One lamp is left. Two people click on "buy" at the same time | | x
# Read, calculate, write | Both read 1. Both write 0. Both get a confirmation.
l>a 1 | r
&l>b 1 | r
a>l stock = 0 | r
b>l stock = 0 | r
r: sold twice | r
n: | r | | The same mistake as with the file, only with a database
# Say what's to happen | $inc instead of a new number. And only if there's still one there.
l: stock: 1 | t
r: . | x
a>l -1 if >= 1 | t
l: stock: 0 | g
b/l -1 if >= 1
r: Ana yes, Ben no | t
mongo> db.stock.insertOne({ _id: "lamp", stock: 1 }).acknowledged
~ true
mongo> db.stock.updateOne({ _id: "lamp", stock: { $gte: 1 } }, { $inc: { stock: -1 } }).modifiedCount
~ 1
mongo> db.stock.updateOne({ _id: "lamp", stock: { $gte: 1 } }, { $inc: { stock: -1 } }).modifiedCount
~ 0
n: | t | | One document is always changed as a whole. Nobody gets in between
# Create it if it's missing | upsert: change it, or create it. Practical for counters.
mongo> db.views.updateOne({ _id: "page1" }, { $inc: { n: 1 } }, { upsert: true }).upsertedCount
~ 1
mongo> db.views.findOneAndUpdate({ _id: "page1" }, { $inc: { n: 1 } }, { returnDocument: "after" })
~ { _id: 'page1', n: 2 }
n: | t | | Two readers of page 1 at the same moment? The counter still counts both
# The beginner's mistake | Fetch the whole document, change one field, and put it all back.
a>l whole document | r
b>l whole document | r
l: only Ben's change | r
r: Ana's is gone | r
n: | r | | So: updateOne with $set for exactly the field that changes, not replaceOne
`));

into("redis",
anim("The sticky note on the screen","Cache-aside",`
box s 0,1.3,2.6 Shop | | b
disk r 5,0.1,3 Redis | empty | x
disk d 5,2.5,3 Database | 40 ms | v
box t 9.4,1.3,2.4 Took | | x
note n 0,4,11.8 The product page of the lamp is asked for 5,000 times a minute | | x
# First time | Not on the note. So look it up in the database, and write it down.
s>r GET lamp | b
r>s nothing | g
s>d lamp? | v
d>s 19 $ | v
s>r SET, 60 s | t
r: lamp: 19 $, 60 s | t
t: 41 ms | g
# From then on | Straight from the note. The database doesn't notice anything.
s>r GET lamp | t
r>s 19 $ | t
t: under 1 ms | t
redis> SET product:lamp 19 EX 60
~ OK
redis> GET product:lamp
~ "19"
redis> TTL product:lamp
~ (integer) …
d: rests | x
# The price changes | The database has 17. The note still says 19.
d: 17 $ | r
r: lamp: 19 $ (old) | r
n: | r | | Two copies, two truths. That's the price of every cache
# So: tear off the note | After changing the original, delete the note. The next one writes a new one.
s>r DEL lamp | t
r: empty | x
redis> DEL product:lamp
~ (integer) 1
n: | t | | And the 60 seconds are the safety net, in case the deleting is ever forgotten
`),
anim("The right drawer","Five data types, five jobs",`
box q 0,1.6,3 I need … | | b
box s 4.6,0,3.4 String | | x
box h 4.6,1,3.4 Hash | | x
box l 4.6,2,3.4 List | | x
box e 4.6,3,3.4 Set | | x
box z 4.6,4,3.4 Sorted set | | x
box r 9,1.6,2.8 Example | | x
note n 0,5.4,11.8 Redis isn't only name and value. The value can be a small tool | | x
# Count | INCR reads, adds and writes in one step. Even with a thousand at the same time.
q: a counter | b
s: one value | t
r: visits | t
redis> INCR visits
~ (integer) 1
redis> INCRBY visits 9
~ (integer) 10
# A thing with fields | Change one field without rewriting the whole thing.
q: a small record | b
h: fields and values | t
r: a cart | t
redis> HSET cart:ana lamp 2 bulb 4
~ (integer) 2
redis> HINCRBY cart:ana lamp 1
~ (integer) 3
# One after the other | Put in at the back, take out at the front: a simple queue.
q: a queue | b
l: front and back | t
r: jobs | t
redis> RPUSH jobs a b c
~ (integer) 3
redis> LPOP jobs
~ "a"
# Is it in there? | Each one only once.
q: belongs to it, or not | b
e: each one once | t
r: who has voted? | t
redis> SADD voted ana ben ana
~ (integer) 2
redis> SISMEMBER voted eva
~ (integer) 0
# A ranking | Each entry has a number, and it's always sorted by it.
q: a leaderboard | b
z: sorted by points | t
r: top 2 | t
redis> ZADD game 310 ana 280 ben 455 eva
~ (integer) 3
redis> ZRANGE game 0 1 REV WITHSCORES
~ 1) "eva"
~ 2) "455"
~ 3) "ana"
~ 4) "310"
n: | t | | The top 10 of a million players in under a millisecond. In SQL, you'd have to sort each time
`),
anim("One cook, very fast","Why a single thread is enough",`
box a 0,0.1,2.4 Shop 1 | | b
box b 0,1.3,2.4 Shop 2 | | v
box c 0,2.5,2.4 Shop 3 | | g
box k 5,1.3,3 Redis | one cook | t
box q 9.2,1.3,2.6 Waiting | | x
note n 0,4,11.8 Redis works through its commands one after another. Isn't that slow? | | x
# Everyone orders | Each dish takes about a millionth of a second. So nobody waits noticeably.
a>k INCR | b
&b>k GET | v
&c>k SET | g
k: 100,000 or more a second | t
q: 0.0001 s | t
n: | t | | No locks, no getting in each other's way. That's why INCR never miscounts
# One orders for 10 million | KEYS * looks at every single key. All the others wait.
a>k KEYS * | r
k: busy for 5 s | r
b/k
c/k
q: everyone, 5 s | r
n: | r | | The whole shop is standing still because of one curious command
# In small portions | SCAN brings a few at a time, and lets the others in between.
k: 100 at a time | t
q: 0.0001 s | t
redis> MSET user:1 a user:2 b other:1 c
~ OK
redis> SCAN 0 MATCH user:* COUNT 100
~ 1) "0"
~ 2) 1) "user:…"
~    2) "user:…"
n: | t | | A 0 at the top means: that was all. Otherwise, ask again with that number
# The same with large things | HGETALL with a million fields, DEL on a giant list. Better: HSCAN, UNLINK.
q: watch the slow ones | g
redis> UNLINK user:1
~ (integer) 1
n: | t | | SLOWLOG GET 10 shows you who was too slow
`),
anim("Gone after a minute","Expiry and a full memory",`
box a 0,0.2,3.4 session:ana | | x
box b 0,1.3,3.4 code:ben | | x
box c 0,2.4,3.4 cart:eva | | x
box m 5.4,1.3,6.4 Memory | | x | 0
note n 0,3.8,11.8 Memory is expensive. So most things get an expiry date | | x
# With a clock | 30 minutes after the last visit, the session disappears.
a: 1800 s left | t
b: 300 s left | t
m: 40% | t | 40
redis> SET code:ben 8841 EX 300
~ OK
redis> EXPIRE code:ben 60
~ (integer) 1
# SET takes the clock off | A new SET without EX, and it stays for ever.
b: no expiry any more | r
redis> SET code:ben 1234
~ OK
redis> TTL code:ben
~ (integer) -1
n: | r | | -1 means: never. -2 means: doesn't exist. A favourite trap (KEEPTTL keeps the clock)
# Full | What happens when maxmemory is reached? By default: every writing command gets an error.
m: 100% | r | 100
c/m OOM
n: | r | | noeviction is the default. For a cache, that's the wrong setting
# Make room | allkeys-lru: throw out whatever hasn't been used for longest.
c>m | t
a: thrown out | x
m: stays at 100% | t | 97
redis> CONFIG SET maxmemory-policy allkeys-lru
~ OK
redis> CONFIG SET maxmemory-policy noeviction
~ OK
n: | t | | Cache: allkeys-lru or -lfu. Sessions, queues, locks: a separate Redis with noeviction. Never mix them
`));

into("elastic",
anim("The index at the back of the book, for words","The inverted index",`
box d1 0,0.2,3.6 1: Black desk lamp | | b
box d2 0,1.3,3.6 2: Desk made of oak | | v
box w1 5.4,0,3 black | | x
box w2 5.4,0.9,3 desk | | x
box w3 5.4,1.8,3 lamp | | x
box w4 5.4,2.7,3 oak | | x
box q 9.6,1.3,2.2 Search | | x
note n 0,4,11.8 Two products. How do you find "desk" without reading every text? | | x
# Cut up the first text | For each word, write down where it occurs.
d1>w1 | b
&d1>w2 | b
&d1>w3 | b
w1: in 1 | b
w2: in 1 | b
w3: in 1 | b
# And the second one | "made" and "of" are in it too. We leave them out of the picture.
d2>w2 | v
&d2>w4 | v
w2: in 1 and 2 | t
w4: in 2 | v
# Search | Look up one word: straight to the list.
q: desk | t
q>w2 | t
w2: in 1 and 2 | t
n: | t | | It doesn't matter whether there are 2 or 200 million texts: look up a word, read a list
# Two words | Take both lists. Whoever is in both is right at the top.
q: desk lamp | t
q>w2 | t
&q>w3 | t
es> PUT /s1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"1"}} {"name":"Black desk lamp"} {"index":{"_id":"2"}} {"name":"Desk made of oak"}
~ {"errors":false}
es> GET /s1/_search?q=name:(desk+lamp)&filter_path=hits.hits._id
~ {"hits":{"hits":[{"_id":"1"},{"_id":"2"}]}}
n: | t | | Both are hits, but number 1 fits better, so it's at the front
`),
anim("Running, runs, RUN","The analyzer",`
box t 0,1.2,3 "The Running Shoes!" | your text | b
box a 4,0.1,3.6 Cut up | | x
box b 4,1.2,3.6 Small letters | | x
box c 4,2.3,3.6 Word stems | | x
box i 8.8,1.2,3 Index | | x
note n 0,3.8,11.8 Someone searches for "shoe" and should find "Shoes!" | | x
# Cut up | At spaces and punctuation marks.
t>a | b
a: The, Running, Shoes | t
# Everything small | So that Shoes and shoes are the same.
a>b | b
b: the, running, shoes | t
# Back to the stem | Endings off. And words that say nothing are left out.
b>c | b
c: run, shoe | t
c>i | t
i: run, shoe | t
es> GET /_analyze?filter_path=tokens.token {"analyzer":"english","text":"The Running Shoes!"}
~ {"tokens":[{"token":"run"},{"token":"shoe"}]}
# The search goes through the same mill | "shoe" becomes "shoe", "runs" becomes "run". They meet.
t: "runs" | b | | Somebody searches
c: run | t
i: hit! | t
n: | t | | When storing and when searching: the same analyzer. Otherwise they talk past each other
# When it mustn't happen | An e-mail address, a status, an order number: leave it as it is. Type <b>keyword</b>.
c: skipped | x
t: "ana@shop.example" | b | | An address
i: exactly as it is | t
es> GET /_analyze?filter_path=tokens.token {"analyzer":"standard","text":"ana@shop.example"}
~ {"tokens":[{"token":"ana"},{"token":"shop.example"}]}
n: | g | | As text, it falls apart. text = for searching, keyword = for filtering, sorting and counting
`),
anim("Who's at the top?","The score (BM25)",`
box q 0,1.2,2.8 Search | desk lamp | b
box a 4,0.1,4.4 A: Desk lamp | | x
box b 4,1.2,4.4 B: long text, "lamp" once | | x
box c 4,2.3,4.4 C: Desk, desk, desk, desk | | x
box r 9.4,1.2,2.4 First | | x
note n 0,3.8,11.8 Three hits. Which one does the person want to see first? | | x
# How rare is the word? | "lamp" is in few products, "desk" in many. So lamp counts for more.
a: lamp (rare) + desk | t
b: lamp (rare) | g
c: only desk (common) | g
# How often? | Four times "desk" is better than once, but not four times better. It levels off.
c: 4 x desk: hardly more | g
# How long is the text? | One hit in two words says more than one in five hundred.
b: diluted | r
a: short and to the point | t
r: A | t
# Really | See for yourself: the order comes from exactly these three rules.
es> PUT /s2/_bulk?refresh=true&filter_path=errors {"index":{"_id":"A"}} {"t":"Desk lamp"} {"index":{"_id":"B"}} {"t":"A long text about our shop and its history with one lamp in it and nothing more"} {"index":{"_id":"C"}} {"t":"Desk desk desk desk"} {"index":{"_id":"D"}} {"t":"Desk"} {"index":{"_id":"E"}} {"t":"Oak desk"}
~ {"errors":false}
es> GET /s2/_search?q=t:(desk+lamp)&filter_path=hits.hits._id,hits.hits._score
~ {"hits":{"hits":[{"_id":"A","_score":1.5544913},{"_id":"C","_score":0.50710064},{"_id":"B","_score":0.4540056},{"_id":"D","_score":0.4296453},{"_id":"E","_score":0.3844723}]}}
n: | t | | This formula is called BM25. If a hit surprises you: "explain": true shows the calculation
# Yes or no needs no points | Only in stock, only under 50 $: that's a filter. No calculating, and it's remembered.
q: + filter: in stock | t
n: | t | | bool with must (with points) and filter (without). Filters make the search quicker
`),
anim("Why can't I find it yet?","Near real time",`
box y 0,1.2,2.4 You | | b
box b 4,1.2,3 Buffer | in memory | x
disk s 8.8,1.2,3 Segments | searchable | t
box q 0,2.6,2.4 Search | | x
note n 0,4.1,11.8 You store a product and search for it at once. Nothing! | | x
# Store | It's accepted, and safely noted down. But only in the buffer.
y>b lamp | b
b: 1 new | g
es> PUT /s3 {"settings":{"refresh_interval":"-1","number_of_replicas":0}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"s3"}
es> PUT /s3/_doc/1?filter_path=result {"name":"lamp"}
~ {"result":"created"}
# Search | The search only looks into finished segments. There's nothing there yet.
q>s lamp? | r
q: 0 hits | r
es> GET /s3/_count?q=name:lamp&filter_path=count
~ {"count":0}
n: | r | | Not lost, only not visible yet
# Refresh | Once a second, a new small segment is made out of the buffer. Now it's visible.
n: | t | | Now it's in the search. About a second after saving, by default
b>s refresh | t
b: empty | x
q>s lamp? | t
q: 1 hit | t
es> POST /s3/_refresh?filter_path=_shards.successful
~ {"_shards":{"successful":1}}
es> GET /s3/_count?q=name:lamp&filter_path=count
~ {"count":1}
# By ID, it works at once | Fetching a document by its number doesn't need the search.
y>s GET /_doc/1 | t
es> GET /s3/_doc/1?filter_path=found
~ {"found":true}
n: | t | | In tests: ?refresh=wait_for. In real life, plan for the second, and don't force it on every write
`));
