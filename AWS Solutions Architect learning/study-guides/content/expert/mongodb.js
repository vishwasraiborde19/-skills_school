mod("mongoscale","mongo",{id:"mongodeep",title:"MongoDB: patterns, special indexes and consistency",short:"MongoDB in depth",blurb:"Bucket pattern, validation, text, geo and partial indexes, read and write concerns, Atlas.",
lede:"Beginners ask what MongoDB can do. Experts ask how the data will be read. From that follow the shape of the documents, the index and the question of how many copies must confirm.",
tags:["patterns","validation","text","2dsphere","read concern","write concern"],
analogy:{icon:"📦",t:"Packing for a move",p:"You don't pack each spoon into its own box (<b>one document per measurement</b>). You also don't put the whole flat into one box (<b>one giant document</b>). You pack by room, until the box is full (<b>bucket</b>). And you write on the outside what's in it, so you don't have to open it (<b>index</b>)."},
remember:["Data that's read together is stored together, as long as it doesn't grow without limit.","Majority for writing and reading: what you see can't be rolled back.","Indexes for special questions: partial, TTL, text, geo, wildcard."],
traps:["Arrays that grow for ever. A document may be at most 16 MB, and it gets slow long before that.","Reading from a secondary and expecting your own write to be there at once."],
qc:[{q:"A sensor sends one value per second. What's a good design?",o:["One document per value, for ever","One document per sensor and hour, or a time series collection","One document for all sensors","One collection per second"],a:1,e:"The bucket pattern makes far fewer documents and smaller indexes. Time series collections do it for you."},{q:"You write with w:1, and the primary fails immediately afterwards. What can happen?",o:["Nothing","The write may be rolled back, because no other member had it","The cluster deletes itself","All reads fail for ever"],a:1,e:"With w: \"majority\", a confirmed write survives the election."}]},`
Write concern: How many members must confirm a write.
Read concern: How certain the data you read must be.
Read preference: Which member you read from: primary, or a nearby one.
Multikey index: An index on an array field, with one entry per element.
Partial index: An index for only some documents, for example open orders.
Change stream: A live feed of all changes.
GridFS: Stores files above 16 MB in pieces. Object storage such as S3 is usually better.
Atlas: MongoDB as a managed service from the vendor, with search and vectors built in.`,
fig("The bucket pattern","One sensor, one value per second",`
[0,0,2,0]:1 One document per value | r
[0,1,2,1]:2,3 One document per hour | t
a 0,0 { t: 12:00:01, v: 21.4 } | one value | r
b 1,0 86,400 documents a day | per sensor | r
c 2,0 The index is larger | than the data | r
d 0,1 { hour: 12, n: 3600, values: […] } | a box per hour | t
e 1,1 24 documents a day | per sensor | t
f 2,1 + min, max, average | calculated in advance | g
a>b 1 | r
b>c 1 | r
d>e 2 | t
e>f 3 | g
1. One document per measurement is simple, but the index and the overhead explode.
2. Put everything from one hour into one document: 3,600 times fewer.
3. If you also store the sum and the maximum, most questions are answered without opening the box. Since version 5, <b>time series collections</b> do the packing automatically.`),
table(["Pattern","The idea","Example"],["Embed","Keep together what you read together","Order with its items"],["Reference","Only the ID, if it's large or used by many","Order → customer"],["Extended reference","The ID plus the two fields you always need","Customer ID + name in the order"],["Bucket","Many small things in one box","Measurements, chat messages"],["Subset","Only the latest 10, the rest elsewhere","Product with its newest reviews"],["Computed","Calculate once when writing","Number and average of the stars"],["Outlier","Treat the rare giant separately","A star with 50 million followers"],["Schema versioning","A version number in each document","Change old documents when you next touch them"]),
code("Validation and special indexes","javascript",`// Rules: no order without a customer, no negative total
db.createCollection("orders", { validator: { $jsonSchema: {
  bsonType: "object", required: ["customer", "total", "status"],
  properties: { total:  { bsonType: ["int", "double", "decimal"], minimum: 0 },
                status: { enum: ["open", "paid", "sent"] } } } } })

// Partial: only open orders (2% of them). Small and fast
db.orders.createIndex({ created: 1 }, { partialFilterExpression: { status: "open" } })

// TTL: sessions disappear by themselves after an hour
db.sessions.createIndex({ lastUsed: 1 }, { expireAfterSeconds: 3600 })

// Text index: simple search. For more, use Atlas Search or Elasticsearch
db.products.createIndex({ name: "text", description: "text" }, { weights: { name: 10 } })
db.products.find({ $text: { $search: "desk lamp" } }, { score: { $meta: "textScore" } })
           .sort({ score: { $meta: "textScore" } })

// Geo: shops within 2 km. Longitude first, then latitude!
db.shops.createIndex({ place: "2dsphere" })
db.shops.find({ place: { $near: {
  $geometry: { type: "Point", coordinates: [13.40, 52.52] }, $maxDistance: 2000 } } })`),
fig("How certain must it be?","Three members, one write",`
[1,0,3,0] Replica set | x
c 0,0 App writes | total: 40 | b
p 1,0 Primary | has it | a
s 2,0 Secondary 1 | has it after 5 ms | t
z 3,0 Secondary 2 | after 80 ms | g
w1 0,1:1 w: 1 | fast, can be lost | r
w2 1,1,2:2 w: "majority" | confirmed once 2 of 3 have it, survives an election | t
r 3,1:3 Reading here | may be 80 ms behind | g
c>p 1
p>s 2 | t
s-z 3 | w
1. With <code>w: 1</code>, only the primary confirms. If it fails before copying, the write is gone.
2. <code>w: "majority"</code> has been the default since version 5. Together with <code>readConcern: "majority"</code>, you see only what can't be rolled back.
3. <code>secondaryPreferred</code> takes work off the primary but may return older data. If a user must see their own change, use a session with <b>causal consistency</b>, or read from the primary.`),
table(["Read concern","You see","Use it for"],["local","The newest state on this member, might be rolled back","The normal case"],["majority","Only what a majority has","Important decisions"],["linearizable","Certainly the latest confirmed state, slow","Locks, very rarely"],["snapshot","One moment in time, for a whole transaction","Transactions, reports"])
);
ask("mongo","97% of orders are closed. You only ever search the open ones by date. Which index is best?",["A partial index for open orders","A text index","An index on every field","No index"],0,"It contains only 3% of the documents, so it's small and cheap to maintain.");
