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
