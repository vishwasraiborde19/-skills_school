into("mongo",
anim("One folder instead of four tables","The document",`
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
n: | t | | Four tables become one document
o: . | x
k: . | x
i: . | x
a: . | x
d: customer, items, address inside | t
mongo> db.orders.insertOne({ _id: 4711, customer: { id: 7, name: "Ana" }, items: [ { sku: "lamp", qty: 2, price: 19 } ], city: "Lisbon" }).insertedId
~ 4711
# One look | Everything there, in a single read.
n: | t | | One read instead of four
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
