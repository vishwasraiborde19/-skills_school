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
