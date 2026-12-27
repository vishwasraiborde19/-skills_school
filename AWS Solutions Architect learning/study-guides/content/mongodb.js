(()=>{
// seq(): sequence diagram helper. actors: names; msgs: [from,to,text,step,flowClass]; from===to draws a note.
const seq=(S,act,msgs,label)=>{const W=820,n=act.length,x=i=>W/n*(i+.5),bw=Math.min(176,W/n-12),H=74+msgs.length*40;
const e=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");const all=[...new Set(msgs.map(m=>m[3]))].join(" ");
const st=i=>[...new Set(msgs.filter(m=>m[0]===i||m[1]===i).map(m=>m[3]))].join(" ")||all;
const T=(tx,y,t,s)=>`<g data-s="${s}"><text x="${tx}" y="${y}" class="t-xs" text-anchor="middle" style="paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;font-size:11.5px">${e(t)}</text></g>`;
return S.svg(W,H,act.map((_,i)=>S.line([[x(i),52],[x(i),H-8]],"wire",st(i),true)).join("")+act.map((a,i)=>{const p=a.split("|");return S.box(x(i)-bw/2,8,bw,44,p[0],p[1]||"",["node-blue","node-acc","node-teal","node-vio","node-gold"][i%5],st(i));}).join("")+
msgs.map((m,k)=>{const y=90+k*40;if(m[0]===m[1]){const w=m[2].length*6.3+20,cx=Math.max(w/2+4,Math.min(W-w/2-4,x(m[0])));return S.raw(`<rect x="${cx-w/2}" y="${y-17}" width="${w}" height="25" rx="7" class="node-gold"/><text x="${cx}" y="${y}" class="t-xs" text-anchor="middle" style="font-size:11.5px">${e(m[2])}</text>`,String(m[3]));}
const d=m[1]>m[0]?1:-1;return S.line([[x(m[0])+d*3,y],[x(m[1])-d*3,y]],m[4]||"flow",String(m[3]))+T((x(m[0])+x(m[1]))/2,y-6,m[2],m[3]);}).join(""),label);};
// CRC16-XMODEM, the hash Redis Cluster uses for key slots
const crc16=s=>{let c=0;for(const b of new TextEncoder().encode(s)){c^=b<<8;for(let i=0;i<8;i++)c=c&0x8000?((c<<1)^0x1021)&0xffff:(c<<1)&0xffff;}return c;};

window.GUIDE={
id:"mongodb-guide",title:"MongoDB Visual Study Guide",brand:"MongoDB Kit",mark:"MDB",
search:"A visual study guide to MongoDB. Learners watch step-by-step animations of documents and indexes, the WiredTiger cache, B-trees, journal and checkpoints, the oplog and elections, read and write concerns, the query planner, sharding, chunks and the balancer. They read real defaults, tune queries with explain, run commands in a practice container and take scenario tests.",
railTitle:"MongoDB modules",conceptsTitle:"MongoDB A–Z",
conceptsLede:"Every key term in plain words, many with a command or a setting. Type a word or a problem.",
practiceTitle:"MongoDB practice test",practiceLede:"Scenario questions, from the first steps to internals and operations.",
domains:{"mongo":"Using MongoDB","min":"Architecture & internals","mop":"Configuration & operations"},
conceptCats:{"mongo":"Using MongoDB","min":"Architecture & internals","mop":"Configuration & operations"},
modules:[
{id:"overview",title:"MongoDB: the filing cabinet for documents",short:"Overview",
lede:"MongoDB keeps together what belongs together: a whole order in one document. You start with documents and queries, then you open the lid: pages in memory, the journal, the oplog, elections, query plans and shards. At the end, you can configure and run a cluster.",
blocks:[
{facts:[["0","modules, from first steps to expert"],["0","step-by-step animations"],["0","practice questions"],["every","module ends with commands to type"]]},
{h:"Big ideas"},
{decoder:[["Model for your questions","Store together what you read together."],["An index is a sorted list","Without one, the database reads everything."],["Memory first, disk later","Changes happen in the cache. The journal makes them safe."],["The oplog is the heart of copying","The other servers replay a list of changes."],["The majority decides","Who's in charge, and what counts as saved."],["Sharding is a decision about one key","It decides whether a question goes to one shard or to all."]]},
{h:"Your route"},{roadmap:true},
{cards:[{"h":"Builds on","c":"accent","p":"A little JSON is enough. Containers help you to run it yourself."},{"h":"Certifications","c":"teal","li":["MongoDB Associate Developer","MongoDB Associate Database Administrator","Check the official site for the current exam format"]},{"h":"Practise","c":"blue","li":["Every module ends with commands to type","Read the oplog","Watch the cache fill up","Compare plans with explain"]}]}
]},

{id:"mongo",title:"MongoDB: documents, indexes and aggregation",short:"MongoDB basics",blurb:"Embed or reference, the ESR rule, explain plans.",
lede:"MongoDB stores JSON-like documents of up to 16 MB in a binary format called BSON. Good design starts from your queries: embed what you read together, reference what grows without end, and build indexes that match how you filter and sort.",
tags:["BSON","embedding","compound index","ESR","aggregation","explain"],
analogy:{icon:"🗂️",t:"A patient folder",p:"A relational database keeps names, visits and prescriptions in separate cabinets and walks between them. MongoDB keeps one folder per patient, so a single grab gives the doctor everything. Ten years of heart-monitor readings don't belong in that folder, though: link to them."},
blocks:[
{fig:{t:"How an index answers a query",sub:"find({status:\"paid\", total:{$gt:100}}).sort({date:-1})",steps:["The query has an <b>equality</b> (status), a <b>sort</b> (date) and a <b>range</b> (total).","With no index, MongoDB reads all 2,000,000 orders. That's a <code>COLLSCAN</code>, followed by a sort in memory.","Build the index in <b>ESR</b> order: Equality, Sort, Range: <code>{status:1, date:-1, total:1}</code>.","MongoDB jumps straight to \"paid\" in the B-tree. Entries there are already in date order, so no sort is needed. It checks total inside the index.","Only matching documents are fetched: for 20 results, 26 keys and 20 documents instead of two million."],
svg:S=>S.svg(820,300,
S.box(15,20,250,80,"Query","status = paid · total > 100\nsort by date, limit 20","node","1")+S.box(15,185,250,90,"COLLSCAN","docsExamined: 2,000,000\n+ sort in memory","node-red","2")+
S.box(310,20,230,80,"Index { status, date, total }","Equality → Sort → Range","node-acc","3")+S.zone(310,125,230,160,"B-tree, sorted entries","zn-teal","4")+S.box(325,152,200,34,"paid · 17 Dec · 240","","node-teal","4")+S.box(325,196,200,34,"paid · 16 Dec · 80  ✗","","node-ghost","4")+S.box(325,240,200,34,"paid · 16 Dec · 310","","node-teal","4")+
S.box(590,125,215,90,"FETCH 20 documents","keysExamined: 26\nabout 2 ms","node-blue","5")+
S.line("M140,100 L140,183","flow flow-red","2")+S.line([[265,60],[308,60]],"flow","3")+S.line("M425,100 L425,123","flow flow-teal","4")+S.line([[540,170],[588,170]],"flow flow-blue","5"),
"A compound index in equality, sort, range order avoiding a collection scan and in-memory sort")}},
{code:{t:"Check your index with explain, then aggregate",lang:"javascript",src:`db.orders.createIndex({ status: 1, date: -1, total: 1 })

db.orders.find({ status: "paid", total: { $gt: 100 } }).sort({ date: -1 }).limit(20)
  .explain("executionStats")
// Good: stage IXSCAN, totalKeysExamined close to nReturned, no SORT stage

// Revenue per city for the last 30 days. $match goes first so it can use the index
db.orders.aggregate([
  { $match: { status: "paid", date: { $gte: new Date(Date.now() - 30*864e5) } } },
  { $group: { _id: "$shipping.city", revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
  { $sort: { revenue: -1 } },
  { $limit: 10 }
])

// Safe update: one document is always updated atomically
db.stock.updateOne({ _id: "sku-9", qty: { $gte: 2 } }, { $inc: { qty: -2 } })`}},
{table:{head:["Relationship","Model","Why"],rows:[["One to few (addresses of a user)","Embed an array","One read, and updates are atomic"],["One to many (a product's 5,000 reviews)","Reference: store productId on the review, index it","The array would grow without end"],["Product page with the 10 newest reviews","Both: embed 10, reference the rest (<b>subset pattern</b>)","Fast page, small document"],["Sensor readings","Time series collection","Stored in compressed buckets per sensor and time"],["Order lines","Embed, <b>copying</b> the price at purchase","Later price changes must not alter old orders"]]}},
{cards:[{h:"Index types",c:"teal",li:["<b>Compound</b>: also serves queries on its first fields","<b>Multikey</b>: one entry per array element","<b>TTL</b>: deletes expired documents, checked every 60 s","<b>Partial</b>: indexes only the documents that match a filter"]},{h:"Hard limits",c:"gold",li:["16 MB per document; GridFS splits bigger files","100 levels of nesting","64 indexes per collection, 32 fields per index","100 MB of memory per aggregation stage before using disk"]},{h:"Schemas still matter",c:"blue",li:["Add <code>$jsonSchema</code> validation to collections","Keep a <code>schemaVersion</code> field and upgrade documents as you touch them","Use Decimal128 for money, never doubles"]}]}
],
remember:["Data read together belongs together. Arrays that grow forever belong elsewhere.","Index order: Equality, Sort, Range.","Compare keys and documents examined with the number returned."],
traps:["Copying a relational schema and joining everything with <code>$lookup</code>.","Adding an index per query. Each one slows every write and uses memory."],
qc:[{q:"explain shows COLLSCAN, 3,000,000 documents examined, 12 returned. What now?",o:["Add memory","Create an index matching the filter and sort","Split the database","Raise the 16 MB limit"],a:1,e:"An index lets MongoDB read about 12 documents instead of 3 million."},{q:"Where do you store millions of comments on a popular post?",o:["In an array in the post document","In a comments collection with an indexed postId","In the post's _id","In one document per year"],a:1,e:"An unbounded array hits the 16 MB limit, and every update gets slower."}]},

{id:"mongoscale",title:"MongoDB: replica sets and sharding",short:"MongoDB at scale",blurb:"Elections, write concern, shard keys, transactions.",
lede:"A replica set keeps copies of your data and elects a new primary by itself. Sharding splits a collection over several replica sets. Start with the first, and add the second only when one machine is no longer enough.",
tags:["replica set","election","write concern","read preference","shard key","mongos"],
analogy:{icon:"🛳️",t:"A captain and two officers",p:"The captain (primary) gives every order and the officers copy them into their own logbooks. If the captain goes silent for ten seconds, the officers vote for a new one. An order only counts once most logbooks contain it."},
blocks:[
{fig:{t:"A primary fails during a write",sub:"Three members in three availability zones",steps:["The app writes with <code>w: \"majority\"</code>. The primary records the change in its <b>oplog</b>.","Secondaries copy the oplog. When 2 of 3 have it, the write is confirmed.","The primary goes down. Members send a heartbeat every 2 s and wait 10 s before calling an <b>election</b>.","A secondary with a recent oplog wins a majority of votes. The driver finds it and <b>retries the write once</b> by itself.","The old primary returns as a secondary. Writes that never reached a majority are <b>rolled back</b>, which is why majority matters."],
svg:S=>S.svg(820,310,
S.box(15,115,140,80,"App + driver","retryWrites: true\nw: majority","node","1 2 4")+S.box(270,20,230,80,"mongo-a: primary","AZ a · oplog 1,204","node-acc","1 2 3")+S.box(270,120,230,80,"mongo-b: secondary","AZ b · wins the election","node-teal","2 3 4")+S.box(270,220,230,80,"mongo-c: secondary","AZ c · votes for b","node-teal","2 3 4")+
S.box(580,20,225,80,"No heartbeat for 10 s","election starts","node-red","3")+S.box(580,120,225,80,"mongo-b is primary","usually within 12 s","node-gold","4")+S.box(580,220,225,80,"mongo-a returns","unconfirmed writes roll back","node-vio","5")+
S.line([[130,115],[268,60]],"flow","1")+S.line("M340,100 L340,118","flow flow-teal","2")+S.line("M502,80 C535,130 535,220 502,255","flow flow-teal","2")+S.line([[500,60],[578,60]],"flow flow-red","3")+S.line([[500,160],[578,160]],"flow flow-gold","4")+S.line([[155,160],[268,160]],"flow flow-gold","4")+S.line("M692,200 L692,218","flow flow-vio","5"),
"Replica set election after the primary fails, with majority writes and rollback of unconfirmed writes")}},
{fig:{t:"A sharded cluster",sub:"Orders collection split by a hashed customer ID",steps:["Apps connect to <b>mongos</b>, a router that stores no data.","mongos gets the map of which key range lives where from the <b>config servers</b>.","The query includes the shard key, so it goes to <b>one shard</b>. This is a targeted query.","A query without the shard key is sent to <b>every shard</b> and merged. That's scatter-gather, and it doesn't scale.","The <b>balancer</b> moves ranges (128 MB by default) between shards to even out the data."],
svg:S=>S.svg(820,290,
S.box(15,100,120,70,"App","","node","1 3 4")+S.box(190,100,140,70,"mongos","router, no data","node-acc","1 2 3 4")+S.box(190,210,140,64,"Config servers","map of ranges","node-gold","2 5")+
[0,1,2].map(i=>S.box(470,15+i*92,230,72,"Shard "+"ABC"[i],"replica set of 3",i===1?"node-teal":"node-blue",i===1?"3 4 5":"4 5")).join("")+
S.line([[135,135],[188,135]],"flow","1")+S.line("M260,170 L260,208","flow flow-gold","2")+S.line([[330,135],[468,143]],"flow flow-teal","3")+S.line([[330,115],[468,55]],"flow flow-red","4")+S.line([[330,155],[468,230]],"flow flow-red","4")+S.line("M702,50 C760,90 760,200 702,235","flow flow-vio","5"),
"mongos routing targeted and scatter-gather queries to three shards using metadata from config servers")}},
{table:{head:["Shard key","Result"],rows:[["{ createdAt: 1 }","Bad: all new writes hit the last range on one shard"],["{ country: 1 }","Bad: few values, and one country can't be split further"],["{ customerId: \"hashed\" }","Even writes and targeted lookups, but no range queries"],["<b>{ customerId: 1, createdAt: 1 }</b>","Good: spreads customers and supports a customer's date ranges"]]}},
{cards:[{h:"Write and read settings",c:"accent",li:["<code>w: \"majority\"</code> is the default on normal replica sets","<code>readPreference: secondary</code> can return old data","<code>readConcern: \"majority\"</code> only returns data that can't roll back","Causal sessions let you read your own writes, guaranteed only if reads <b>and</b> writes use \"majority\""]},{h:"Transactions",c:"violet",li:["Work across documents and shards","Stopped after 60 seconds by default","Slower than single-document writes, so model first and use them rarely"]},{h:"Running it",c:"teal",li:["Use an odd number of voting members, at most 7","Avoid arbiters: they vote but hold no data","The oplog window must be longer than your longest outage, or a member needs a full resync"]}]}
],
remember:["Three data-bearing members in three zones, writes with majority.","A good shard key has many values, spreads writes and appears in your queries.","Sharding is for size and write volume. Replicas are for availability."],
traps:["Reading from secondaries straight after a write and expecting to see it.","Sharding early with a weak key. Resharding works, but it's heavy work on a large collection."],
qc:[{q:"A cluster is sharded on createdAt ascending and one shard is always busy. Why?",o:["Too many indexes","All new documents fall in the highest range, on one shard","The balancer is off","mongos caches writes"],a:1,e:"Keys that always increase send every insert to the same range."},{q:"What does w: \"majority\" protect you from?",o:["Slow queries","A confirmed write being rolled back after a failover","Large documents","Network costs"],a:1,e:"A new primary can only be elected by a majority, so it has the confirmed write."}]}
],
concepts:[
["BSON","mongo","Binary JSON with extra types such as dates, ObjectId and Decimal128.",""],
["ObjectId","mongo","12-byte ID: 4 bytes time, 5 random, 3 counter. Sorts roughly by creation time.","ObjectId().getTimestamp()"],
["Embedding","mongo","Storing related data inside the same document so one read gets it all.",""],
["Compound index","mongo","An index on several fields. Order them Equality, Sort, Range.","{status:1,date:-1,total:1}"],
["Covered query","mongo","A query answered by the index alone, without fetching documents.","totalDocsExamined: 0"],
["COLLSCAN","mongo","Reading the whole collection because no index fits.","explain('executionStats')"],
["Aggregation pipeline","mongo","A series of stages that filter, reshape and group documents.","$match → $group → $sort"],
["Replica set","mongo","A group of servers with the same data that elects one primary.","rs.status()"],
["Oplog","mongo","A fixed-size log of changes that secondaries copy and replay.","rs.printReplicationInfo()"],
["Write concern","mongo","How many members must have a write before it's confirmed.","{w:'majority'}"],
["Read concern","mongo","Which data a read may return: local, majority, snapshot or linearizable.",""],
["Shard key","mongo","The fields that decide which shard a document lives on.","sh.shardCollection('shop.orders',{customerId:1,createdAt:1})"],
["mongos","mongo","The router that sends queries to the right shards.",""],
["Scatter-gather","mongo","A query without the shard key that must ask every shard.",""],
["Change stream","mongo","A resumable feed of changes, read from the oplog.","db.orders.watch()"]
],
bank:[
{d:"mongo",q:"A query filters by tenantId, sorts by createdAt and has a range on amount. Which index is best?",o:["{amount:1, tenantId:1}","{tenantId:1, createdAt:-1, amount:1}","{createdAt:-1}","Three single-field indexes"],a:1,e:"Equality, Sort, Range."},
{d:"mongo",q:"Blog posts embed all comments. Popular posts now fail to save. Why?",o:["The document passed 16 MB","The oplog is full","A missing shard key","The TTL expired"],a:0,e:"Unbounded arrays run into the document limit. Move comments to their own collection."},
{d:"mongo",q:"Which shard key suits a multi-tenant app that always queries by tenant and recent date?",o:["{createdAt:1}","{tenantId:1, createdAt:1}","{status:1}","{_id:1} with ObjectIds"],a:1,e:"Queries go to the right shard, and big tenants can still be split by date."},
{d:"mongo",q:"After a failover, a write confirmed with w:1 has disappeared. Why?",o:["The TTL index removed it","It hadn't reached a majority, so it was rolled back","The index was missing","mongos lost it"],a:1,e:"w:1 only guarantees the old primary had it."},
{d:"mongo",q:"A replica set has 2 data members. How do you make elections safe?",o:["Remove one member","Add a third data-bearing member","Use w:0","Add an index"],a:1,e:"With 2 votes, losing one leaves no majority. A third data member is better than an arbiter."},
{d:"mongo",q:"Users save their profile and then see the old version. Reads go to secondaries. Fix?",o:["Read from the primary, or use a causally consistent session","Add indexes","Use a bigger cache","Turn off journaling"],a:0,e:"Secondaries copy changes with a delay."},
{d:"mongo",q:"Stock must never go below zero when two buyers order at once. Simplest correct way?",o:["Read the stock, then write it","updateOne with the filter qty ≥ n and $inc: −n","A nightly check","A distributed lock in Redis"],a:1,e:"Updates to a single document are atomic, so the check and the change happen together."},
{d:"mongo",q:"How should an app react in real time to changes in a collection?",o:["Poll every second","Open a change stream and store its resume token","Read the log files","Use $lookup"],a:1,e:"The resume token lets the app continue where it stopped."},
{d:"mongo",q:"Which field type should hold money?",o:["Double","Decimal128","String","Date"],a:1,e:"Doubles can't represent 0.1 exactly."}
]
};
window.GUIDE.concepts.push(
["WiredTiger","mongo","MongoDB's storage engine: B-trees, compression, and locks per document.",""]
);
window.GUIDE.bank.push(
{d:"mongo",q:"Reads became slow once the data grew past memory. \"pages read into cache\" is climbing. What does it mean?",o:["The working set no longer fits in the WiredTiger cache","The oplog is too small","The shard key is hashed","The journal is off"],a:0,e:"Reads now wait for disk. Add memory, trim indexes or shard."}
);
})();
