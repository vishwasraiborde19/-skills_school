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
id:"datasys-guide",title:"Kafka, MongoDB, Redis & Elasticsearch Visual Study Guide",brand:"Data Systems Kit",mark:"DATA",
search:"A visual study guide to the four data systems behind most modern applications: Apache Kafka, MongoDB, Redis and Elasticsearch. Learners follow animated diagrams of partitions and consumer groups, replication and elections, document modelling, sharding, caching, persistence, inverted indexes and cluster sizing. They plan Kafka partitions, calculate real Redis hash slots, browse a searchable glossary and take scenario practice tests.",
railTitle:"Data system modules",
conceptsTitle:"Kafka, MongoDB, Redis & Elasticsearch A–Z",
conceptsLede:"Every key term with a command or setting. Search by problem, for example <b>consumer lag</b>, <b>cache stampede</b> or <b>too many shards</b>.",
practiceTitle:"Data systems practice test",
practiceLede:"Scenario questions in the style of backend, data platform and architecture interviews.",
domains:{choose:"Choosing & combining",kafka:"Kafka",mongo:"MongoDB",redis:"Redis",es:"Elasticsearch"},
modules:[
{id:"overview",title:"Four systems that sit behind almost every modern app",short:"Overview",
lede:"Kafka moves events, MongoDB stores documents, Redis answers in under a millisecond and Elasticsearch finds things. Learn what each one does inside and you'll know when to use it, and how it breaks.",
blocks:[
{facts:[["4","systems, from first use to internals"],["9","modules with animated diagrams"],["45","practice questions"],["2","calculators: partitions and hash slots"]]},
{h:"Big ideas"},
{decoder:[["Kafka is a log, not a queue","Reading doesn't delete anything. Each consumer remembers how far it has read."],["Model MongoDB for your queries","Store together what you read together. The questions come first, the schema second."],["Redis runs one command at a time","That makes every command atomic, and makes one slow command everybody's problem."],["Elasticsearch looks up words, not rows","It builds a word → documents index, like the index at the back of a book."],["Copies protect you, partitions scale you","All four replicate for safety and split data for size. Don't mix the two up."],["One source of truth","Keep one system in charge of each fact. Feed caches and search indexes from it."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"System Design (caching, consistency) and Containers, so you can run everything locally."},{h:"Certifications",c:"teal",li:["Confluent Certified Developer / Administrator for Apache Kafka","MongoDB Associate Developer / DBA","Elastic Certified Engineer","Check each official site for the current exam format"]},{h:"Practise",c:"blue",li:["Run all four with Docker Compose","Kill a Kafka broker or MongoDB primary while writing","Fill Redis past <code>maxmemory</code> and watch what it evicts","Index 100,000 products and tune one search"]}]}
]},

{id:"choose",title:"Which system for which job",short:"Choosing",blurb:"Compare the four and their alternatives.",
lede:"Each system is fast because it gave something up. Kafka gave up lookups by key, Redis gave up cheap storage, Elasticsearch gave up transactions. Choose by how you need to read the data.",
tags:["access patterns","trade-offs","RabbitMQ","Cassandra","OpenSearch","Valkey"],
analogy:{icon:"🍳",t:"Rooms in a restaurant",p:"Kafka is the order rail: tickets hang in order and every station reads them. MongoDB is the pantry. Redis is the counter beside the stove: tiny, but within reach. Elasticsearch is the menu index that finds every dish containing basil."},
blocks:[
{fig:{t:"One order in an online shop",sub:"Each system does the job it's good at",steps:["The order service saves the order in <b>MongoDB</b> with write concern majority. This is the source of truth.","A change stream connector publishes the change to the <b>Kafka</b> topic <code>orders</code>, keyed by order ID, so events for one order stay in sequence.","A search indexer reads the topic and updates <b>Elasticsearch</b>. Support staff can find the order about a second later.","A cache updater reads the same topic with its own offsets and refreshes <b>Redis</b>, which serves the order status page.","If Elasticsearch is down for an hour, nothing is lost. Its consumer falls behind (lag) and catches up from its last offset."],
svg:S=>S.svg(820,320,
S.box(15,120,125,70,"Order service","POST /orders","node","1")+S.box(185,120,140,70,"MongoDB","source of truth\nw: majority","node-teal","1 2")+S.box(380,110,160,90,"Kafka: orders","12 partitions\nkey = orderId","node-acc","2 3 4 5")+
S.box(610,30,195,70,"Search indexer","group: search","node-blue","3 5")+S.box(610,215,195,70,"Cache updater","group: cache","node-red","4")+S.box(380,15,160,60,"Elasticsearch","orders index","node-blue","3 5")+S.box(380,240,160,60,"Redis","order:42 · TTL 300 s","node-red","4")+
S.line([[140,155],[183,155]],"flow","1")+S.line([[325,155],[378,155]],"flow flow-teal","2")+S.line([[540,135],[640,102]],"flow flow-blue","3 5")+S.line([[540,178],[640,213]],"flow flow-red","4")+S.line([[610,50],[542,45]],"flow flow-blue","3")+S.line([[610,262],[542,268]],"flow flow-red","4"),
"Order saved in MongoDB, streamed through Kafka and fanned out to Elasticsearch and Redis")}},
{table:{head:["System","Great at","Poor at","Close alternatives"],rows:[["Kafka 4.x","Ordered event streams, replay, many independent readers","Per-message priorities or delays, looking up one key","RabbitMQ, Pulsar, Redpanda, Kinesis, SQS"],["MongoDB 8.x","Flexible documents, nested data, scaling out","Heavy many-to-many joins","PostgreSQL JSONB, DynamoDB, DocumentDB"],["Redis 8","Sub-millisecond reads, counters, rankings, locks","Data much larger than memory","Valkey (BSD-licensed fork), Memcached, Dragonfly"],["Elasticsearch 9","Full-text, filters, aggregations, log and vector search","Being the only copy of your data, transactions","OpenSearch (Apache 2.0 fork), Solr, PostgreSQL full-text"]]}},
{cards:[{h:"Kafka or RabbitMQ?",c:"accent",li:["<b>Kafka</b>: keep events, replay them, many teams read them","<b>RabbitMQ</b>: hand out tasks with routing, priorities and per-message acknowledgement","Kafka 4.2 made <b>share groups</b> production-ready, which adds queue-style consuming to Kafka"]},{h:"Also worth knowing",c:"teal",li:["<b>Cassandra</b>: huge write volume, no primary node, query by key only","<b>PostgreSQL</b>: the sensible default until you can name what it can't do","<b>ClickHouse</b>: analytics over billions of rows"]},{h:"Licences",c:"gold",li:["Kafka: Apache 2.0","MongoDB: SSPL","Redis 8: choice of RSALv2, SSPLv1 or AGPLv3","Elasticsearch: choice of ELv2, SSPL or AGPLv3. Ask your legal team before offering any of them as a service"]}]}
],
remember:["Pick by read pattern: in order, by document, by key, or by words.","Keep one source of truth and rebuild everything else from it.","Every extra system must be patched, monitored and backed up. Start with fewer."],
traps:["Using Elasticsearch as the only copy of business data.","Adding Kafka for one producer and one consumer when a simple queue would do."],
qc:[{q:"Five teams each need every order event, and one wants to re-read last week. Best fit?",o:["Redis Pub/Sub","Kafka","RabbitMQ with one queue","Elasticsearch"],a:1,e:"Kafka keeps events and each group has its own position, so replay is just moving an offset."},{q:"Where should the official order record live?",o:["In the Redis cache","In the search index","In one database chosen as the source of truth","Equally in all of them"],a:2,e:"Caches and indexes should be rebuildable from the source of truth."}]},

{id:"kafka",title:"Kafka: topics, partitions and consumer groups",short:"Kafka basics",blurb:"The log, keys, offsets, rebalances and lag.",
lede:"A topic is split into partitions, and each partition is a file you can only append to. Order is guaranteed inside a partition, never across the whole topic. The partition count also limits how many consumers can share the work.",
tags:["topic","partition","offset","consumer group","lag","rebalance"],
analogy:{icon:"📚",t:"Diaries with bookmarks",p:"Each partition is a diary that's only ever written at the end. Each reading club (consumer group) keeps its own bookmark in every diary. Moving one club's bookmark doesn't affect any other club."},
blocks:[
{fig:{t:"From producer to consumer group",sub:"Topic payments, 4 partitions",steps:["The producer hashes the key: <code>murmur2(\"cust-48\") % 4</code> = partition 2. Every event of that customer lands there, in order.","Each record gets the next <b>offset</b> in its partition. Records stay until retention ends (7 days by default), whether or not anyone read them.","Group <b>fraud</b> has 2 consumers, so each gets 2 partitions. One partition is read by only one consumer of a group.","Group <b>ledger</b> reads the same records with its own offsets. Adding a group never takes data from another one.","After processing, a consumer commits its next offset to the internal topic <code>__consumer_offsets</code>. <b>Lag</b> = end offset − committed offset: 1,007 − 1,002 = 5 records behind."],
svg:S=>S.svg(820,330,
S.box(15,125,130,70,"Producer","key: cust-48","node","1")+S.zone(200,15,290,300,"topic: payments","zn-blue","1 2")+
[0,1,2,3].map(p=>S.box(215,45+p*66,260,52,"partition "+p,p===2?"… 1004 · 1005 · 1006":"… 876 · 877 · 878",p===2?"node-acc":"node",p===2?"1 2 3 4 5":"2 3 4")).join("")+
S.zone(560,15,245,135,"group: fraud","zn-teal","3 5")+S.box(575,45,215,42,"consumer A: p0, p1","","node-teal","3")+S.box(575,97,215,42,"consumer B: p2, p3","committed 1002","node-teal","3 5")+
S.zone(560,180,245,135,"group: ledger","zn-vio","4")+S.box(575,215,215,62,"consumer C: p0–p3","own offsets","node-vio","4")+
S.line([[145,160],[213,200]],"flow","1")+S.line([[475,72],[573,66]],"flow flow-teal","3")+S.line([[475,200],[573,120]],"flow flow-teal","3 5")+S.line([[475,210],[573,245]],"flow flow-vio","4"),
"Producer hashing a key to a partition, two consumer groups reading with independent offsets")}},
{widget:{t:"Partition planner",sub:"How many partitions does a topic need, and how long does a backlog take to clear?",
html:`<div class="wg-row"><label>Peak messages/s <input type="number" id="kpM" value="50000" min="1" style="width:110px"></label><label>Size (KB) <input type="number" id="kpK" value="2" min="0.1" step="0.1" style="width:80px"></label></div>
<div class="wg-row"><label>One consumer handles (messages/s) <input type="number" id="kpC" value="4000" min="1" style="width:100px"></label><label>One partition takes (MB/s) <input type="number" id="kpP" value="10" min="1" style="width:80px"></label></div>
<div class="wg-row"><label>Consumers were down for <input type="range" id="kpD" min="0" max="120" value="30"></label><b id="kpDv"></b></div><div class="out" id="kpO"></div>`,
init(root,{$}){const v=i=>Math.max(0,+$("#"+i,root).value||0);const draw=()=>{const m=v("kpM"),mb=m*v("kpK")/1000,c=v("kpC")||1,p=v("kpP")||1,d=v("kpD");$("#kpDv",root).textContent=d+" min";const a=Math.ceil(mb/p),b=Math.ceil(m/c),need=Math.max(1,a,b),plan=Math.ceil(need*1.5),back=m*d*60,spare=plan*c-m;
$("#kpO",root).innerHTML=`Traffic: <b>${mb.toFixed(1)} MB/s</b>, or <b>${(mb*3).toFixed(1)} MB/s</b> written to disk with replication factor 3.<br>Minimum partitions: <b>${need}</b> (${a} for throughput, ${b} for consumers). With 50% room to grow: <b>${plan}</b>.<br>Backlog after ${d} min: <b>${back.toLocaleString("en-US")}</b> messages. ${spare>0?`With ${plan} consumers it clears in about <b>${Math.ceil(back/spare/60)} min</b>.`:'<span class="pill bad">Never clears: consumers are too slow</span>'}`;};root.querySelectorAll("input").forEach(i=>i.addEventListener("input",draw));draw();}}},
{code:{t:"Everyday Kafka commands",lang:"bash",src:`# Create a topic that survives losing one broker
kafka-topics.sh --bootstrap-server b1:9092 --create --topic payments \\
  --partitions 12 --replication-factor 3 --config min.insync.replicas=2

# Who leads each partition, and which replicas are in sync?
kafka-topics.sh --bootstrap-server b1:9092 --describe --topic payments

# How far behind is each consumer?
kafka-consumer-groups.sh --bootstrap-server b1:9092 --describe --group fraud
# PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG  CONSUMER-ID
# 2          1002            1007            5    consumer-B

# Re-read since Monday (stop the group's consumers first)
kafka-consumer-groups.sh --bootstrap-server b1:9092 --group fraud --topic payments \\
  --reset-offsets --to-datetime 2026-12-14T00:00:00.000 --execute`}},
{table:{head:["Consumer setting","Default","What goes wrong"],rows:[["max.poll.interval.ms","5 minutes","Processing a batch takes longer, so the consumer is thrown out and its work is redone elsewhere"],["max.poll.records","500","Lower it when each record is slow to process"],["session.timeout.ms","45 s","No heartbeat for this long means the consumer is considered dead"],["auto.offset.reset","latest","A new group silently skips existing data. Use <code>earliest</code> to read it all"],["enable.auto.commit","true, every 5 s","Offsets can be committed before your work is finished, so a crash loses records"]]}},
{cards:[{h:"Rebalancing",c:"blue",li:["Partitions are handed out again when consumers join or leave","The old protocol could stop the whole group","Kafka 4.0 made the new protocol generally available: set <code>group.protocol=consumer</code> for gradual moves","<code>group.instance.id</code> avoids rebalances on quick restarts"]},{h:"Choosing a key",c:"teal",li:["Use the thing that needs ordering: customer, order, device","No key spreads batches evenly, with no useful order","One giant customer makes a hot partition"]},{h:"Cleaning up old data",c:"gold",li:["<b>delete</b>: drop segments after a time or size","<b>compact</b>: keep the latest value per key, ideal for current state","In a compacted topic, a null value (<b>tombstone</b>) deletes its key"]}]}
],
remember:["Order is guaranteed per partition, so choose the key by what must stay in order.","Consumers in a group beyond the partition count sit idle.","Lag that keeps growing means consumers are slower than producers."],
traps:["Adding partitions to a keyed topic. Keys then hash elsewhere, and their order breaks.","Doing slow work inside the poll loop without changing <code>max.poll.interval.ms</code>."],
qc:[{q:"A topic has 6 partitions and a group has 8 consumers. What happens?",o:["All 8 share the load","2 consumers sit idle","Kafka adds 2 partitions","Records are read twice"],a:1,e:"Within a group, each partition goes to exactly one consumer."},{q:"All events for one account must be handled in order. What do you do?",o:["Use the account ID as the key","Use one topic per account","Sort in the consumer","Turn on compression"],a:0,e:"The same key always reaches the same partition, as long as the partition count stays the same."}]},

{id:"kafkasafe",title:"Kafka: replication and delivery guarantees",short:"Kafka safety",blurb:"ISR, acks, idempotence, transactions and KRaft.",
lede:"Three settings decide whether Kafka can lose your data: replication factor 3, <code>min.insync.replicas=2</code> and <code>acks=all</code>. Together they let you lose a broker without losing a record.",
tags:["ISR","acks","idempotence","transactions","KRaft","exactly-once"],
analogy:{icon:"🧾",t:"A contract signed in triplicate",p:"The clerk (leader) says \"done\" only when a second signed copy is safely filed. If one filing cabinet burns down, a complete contract still exists. If two are gone, the office stops accepting contracts instead of risking a single copy."},
blocks:[
{fig:{t:"A write with acks=all, then a broker failure",sub:"Replication factor 3, min.insync.replicas 2",steps:["The producer sends a batch to the partition <b>leader</b> on broker 1. Each batch carries a producer ID and a sequence number.","The followers fetch the batch. Replicas that keep up form the <b>in-sync replica set</b> (ISR).","All in-sync replicas have it, so the <b>high watermark</b> moves forward and the leader confirms. Consumers only see records below that mark.","Broker 1 dies. The <b>KRaft controller</b> picks a new leader from the ISR. Every confirmed record is there.","If the confirmation was lost, the producer retries. The new leader has already seen that sequence number and drops the duplicate. That's <b>idempotence</b>."],
svg:S=>S.svg(820,310,
S.box(15,115,135,75,"Producer","PID 77 · seq 15\nacks=all","node","1 3 5")+S.box(240,20,220,75,"Broker 1: leader","records 0–1006","node-acc","1 2 3")+S.box(240,120,220,75,"Broker 2: follower","new leader in step 4","node-teal","2 3 4 5")+S.box(240,220,220,75,"Broker 3: follower","in sync","node-teal","2 3 4")+
S.box(550,20,255,75,"High watermark 1006","consumers read up to here","node-gold","3")+S.box(550,120,255,75,"KRaft controller quorum","3 controllers · Raft log","node-vio","4")+S.box(550,220,255,75,"Duplicate check","(77, 15) already stored: skip","node-blue","5")+
S.line([[120,115],[238,60]],"flow","1")+S.line("M300,95 L300,118","flow flow-teal","2")+S.line("M462,75 C500,120 500,220 462,250","flow flow-teal","2")+S.line([[460,50],[548,50]],"flow flow-gold","3")+S.line([[550,157],[462,157]],"flow flow-vio","4")+S.line([[150,160],[238,160]],"flow flow-blue","5"),
"Replicated write with in-sync replicas, leader failover through the KRaft controller, and duplicate detection")}},
{table:{head:["Setting","Meaning","You can lose data when"],rows:[["acks=0","Don't wait for an answer","Anything fails"],["acks=1","Only the leader has it","The leader dies before a follower copies it"],["acks=all, min ISR 1 (the broker default)","All in-sync replicas, which may be just one","The ISR has shrunk to the leader, which then dies"],["<b>acks=all, min ISR 2, RF 3</b>","At least two copies before confirming","Two brokers are lost for good at once"]]}},
{code:{t:"A safe producer and a safe consumer",lang:"java",src:`// Producer. acks=all and idempotence have been the defaults since Kafka 3.0
props.put("acks", "all");
props.put("enable.idempotence", "true");
props.put("delivery.timeout.ms", "120000");   // keep retrying for 2 minutes
props.put("linger.ms", "5");                  // 4.0 default: wait 5 ms to fill a batch
props.put("compression.type", "zstd");

// Consumer: do the work first, commit afterwards = at least once
props.put("enable.auto.commit", "false");
while (running) {
  var records = consumer.poll(Duration.ofMillis(500));
  for (var r : records) saveIdempotently(r.key(), r.value());  // e.g. upsert by event ID
  consumer.commitSync();
}`}},
{cards:[{h:"Delivery guarantees",c:"accent",li:["<b>At most once</b>: commit, then process. A crash loses records","<b>At least once</b>: process, then commit. A crash repeats records","<b>Exactly once</b>: Kafka transactions, from Kafka to Kafka, with <code>isolation.level=read_committed</code>"]},{h:"KRaft replaced ZooKeeper",c:"violet",li:["Metadata lives in a Kafka log run by 3 or 5 controllers","ZooKeeper mode was removed in Kafka 4.0","Still on ZooKeeper? Migrate to KRaft on 3.9 before upgrading to 4.x"]},{h:"Around Kafka",c:"teal",li:["<b>Kafka Connect</b>: ready-made sources and sinks","<b>Schema Registry</b>: stops producers breaking consumers","<b>Kafka Streams / Flink</b>: joins, windows, aggregations","<b>MirrorMaker 2</b>: copy topics to another cluster"]}]}
],
remember:["RF 3 + min ISR 2 + acks=all survives one broker with no data loss and no downtime.","At least once plus idempotent handling is the practical choice for most systems.","Exactly-once covers Kafka to Kafka. An email or an outside API call can still happen twice."],
traps:["Setting min ISR to 3 with replication factor 3: one broker restart blocks all writes.","Turning on unclean leader election for availability and losing confirmed records."],
qc:[{q:"RF=3, min.insync.replicas=2, acks=all. Two brokers holding the partition are down. What happens to writes?",o:["They succeed on one broker","They fail with NotEnoughReplicas until a replica returns","Kafka deletes the topic","They go to another topic"],a:1,e:"Kafka refuses the write instead of keeping a single copy."},{q:"A consumer commits its offset before processing, then crashes. Result?",o:["Records are processed twice","Those records are never processed","Kafka resends them","The producer retries"],a:1,e:"That's at-most-once delivery. Commit after the work is done."}]},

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
qc:[{q:"A cluster is sharded on createdAt ascending and one shard is always busy. Why?",o:["Too many indexes","All new documents fall in the highest range, on one shard","The balancer is off","mongos caches writes"],a:1,e:"Keys that always increase send every insert to the same range."},{q:"What does w: \"majority\" protect you from?",o:["Slow queries","A confirmed write being rolled back after a failover","Large documents","Network costs"],a:1,e:"A new primary can only be elected by a majority, so it has the confirmed write."}]},

{id:"redis",title:"Redis: data types, caching and expiry",short:"Redis basics",blurb:"Structures, cache patterns, stampedes, locks.",
lede:"Redis keeps data in memory and runs commands one at a time. That gives sub-millisecond answers and atomic operations. It's also much more than a cache: counters, rankings, queues, locks and streams are built in.",
tags:["strings","hashes","sorted sets","TTL","cache-aside","stampede"],
analogy:{icon:"🧑‍🍳",t:"One very fast chef",p:"There's one chef, who finishes each order before starting the next. Small orders fly out by the hundred thousand. But if someone orders a ten-course banquet (<code>KEYS *</code>), everyone behind them waits."},
blocks:[
{fig:{t:"Cache-aside, and the stampede problem",sub:"Product page, 5,000 requests per second",steps:["The app asks Redis for <code>product:42</code>. A <b>hit</b> returns in about 0.3 ms.","On a <b>miss</b>, the app reads the database (20 ms) and stores the result with a time to live: <code>SET … EX 300</code>.","The key expires. All 5,000 requests that second miss together and hit the database at once: a <b>stampede</b>.","Fix 1: only one request rebuilds the key, using a short lock: <code>SET lock:42 … NX PX 3000</code>. The others serve the old value or wait briefly.","Fix 2: add random <b>jitter</b> to each TTL, so popular keys don't all expire together. When data changes, update the database first, then delete the key."],
svg:S=>S.svg(820,300,
S.box(15,110,140,80,"App servers","5,000 req/s","node","1 2 3 4")+S.box(290,20,220,80,"Redis","product:42 · TTL 300 s","node-red","1 2 5")+S.box(290,200,220,80,"Database","20 ms per query","node-blue","2 3 4")+
S.box(590,20,215,70,"TTL 300 + random 0–60","spread out the expiry","node-gold","5")+S.box(590,110,215,70,"Stampede","5,000 identical queries","node-ghost","3")+S.box(590,200,215,80,"lock:42 NX PX 3000","1 query, not 5,000","node-teal","4")+
S.line([[130,110],[288,60]],"flow","1")+S.line([[155,165],[288,225]],"flow flow-blue","2 3")+S.line("M400,198 L400,102","flow flow-red","2")+S.line([[590,160],[512,215]],"flow flow-red","3")+S.line([[590,245],[512,245]],"flow flow-teal","4")+S.line([[590,55],[512,55]],"flow flow-gold","5"),
"Cache-aside reads and writes, a cache stampede on expiry, and fixes with a lock and TTL jitter")}},
{table:{head:["Type","Example commands","Typical job"],rows:[["String","<code>SET k v EX 60</code>, <code>INCR</code>","Cached pages, counters, rate limits"],["Hash","<code>HSET user:7 name Ana</code>","Objects. Single fields can expire too (since 7.4)"],["List","<code>LPUSH</code>, <code>BRPOP</code>","Simple queues"],["Set","<code>SADD</code>, <code>SINTER</code>","Unique visitors, tags, common friends"],["Sorted set","<code>ZADD</code>, <code>ZRANGE … REV</code>","Leaderboards, delayed jobs, sliding windows"],["Stream","<code>XADD</code>, <code>XREADGROUP</code>","Event log with consumer groups and acknowledgements"],["HyperLogLog","<code>PFADD</code>, <code>PFCOUNT</code>","Count millions of uniques in 12 KB, ±0.81%"],["Vector set","<code>VADD</code>, <code>VSIM</code>","Similarity search (new in Redis 8)"]]}},
{code:{t:"Patterns you'll reuse",lang:"bash",src:`# Rate limit: 100 requests a minute per user. One script = one atomic step
EVAL "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n" 1 rl:user7:202612171030

# Leaderboard
ZINCRBY board 50 player:9
ZRANGE board 0 9 REV WITHSCORES      # top 10

# Lock with an owner token; release it only if it's still yours
SET lock:invoice-5 8f3c NX PX 10000
EVAL "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0" 1 lock:invoice-5 8f3c

# Look around without blocking production
redis-cli --scan --pattern 'session:*' | head   # SCAN, never KEYS *
redis-cli --bigkeys
redis-cli SLOWLOG GET 10
redis-cli MEMORY USAGE product:42`}},
{cards:[{h:"When memory is full",c:"red",li:["<code>noeviction</code> (default): writes fail with an OOM error","<code>allkeys-lru</code> / <code>allkeys-lfu</code>: good for caches","<code>volatile-*</code>: only removes keys that have a TTL","Always set <code>maxmemory</code>, with room to spare for snapshots"]},{h:"Write strategies",c:"blue",li:["<b>Cache-aside</b>: the app does both. The usual choice","<b>Write-through</b>: write cache and database together","<b>Write-behind</b>: write later. Fast, but a crash loses data"]},{h:"Locks, honestly",c:"gold",li:["A paused process can wake up after its lock expired","Use a <b>fencing token</b>: an increasing number the database checks","Fine for saving work. Not enough alone to protect money"]}]}
],
remember:["Give every cache key a TTL, plus random jitter for the busy ones.","Change the database first, then delete the cached key.","Commands like <code>KEYS</code> on a big dataset block every client."],
traps:["Leaving the <code>noeviction</code> default on a cache and seeing writes fail when it fills.","Deleting a lock without checking that you still own it."],
qc:[{q:"Every night at 00:00 the database is overloaded. All cache keys were loaded at 23:00 with a TTL of 3,600 s. Fix?",o:["Remove the TTL","Add random jitter to each TTL","Use more database replicas only","Switch to Pub/Sub"],a:1,e:"Keys created together expire together. Jitter spreads the reloads."},{q:"You need a live top-100 ranking of players. Which type?",o:["List","Sorted set","String","Set"],a:1,e:"Sorted sets keep members ordered by score, with O(log N) updates."}]},

{id:"redisprod",title:"Redis: persistence, failover and Cluster",short:"Redis in production",blurb:"RDB, AOF, Sentinel, hash slots.",
lede:"Memory forgets when the power goes out, so you choose how much to write to disk. One server can fail, so you add replicas. And when one machine's memory isn't enough, Redis Cluster spreads keys over 16,384 hash slots.",
tags:["RDB","AOF","Sentinel","Cluster","hash slot","replication"],
analogy:{icon:"📷",t:"A photo or a diary",p:"An RDB snapshot is a photo of the whole room every few minutes: quick to look at, but it misses what happened since. The AOF is a diary of every change: complete, but slower to replay. Most people keep both."},
blocks:[
{widget:{t:"Hash slot explorer",sub:"Real CRC16, exactly as Redis Cluster calculates it. Type keys and see which of three nodes stores them.",
html:`<div class="wg-row"><label>Keys (comma separated) <input type="text" id="hsK" value="user:1001, user:1002, {user:1001}:cart, {user:1001}:orders" style="width:min(460px,90%)"></label></div><div class="out" id="hsO"></div>`,
init(root,{$,esc}){const i=$("#hsK",root);const draw=()=>{const ks=i.value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,8);const rows=ks.map(k=>{const a=k.indexOf("{"),b=k.indexOf("}",a+1);const part=a>=0&&b>a+1?k.slice(a+1,b):k;const slot=crc16(part)%16384;return{k,part,slot,n:slot<=5460?"A (0–5460)":slot<=10922?"B (5461–10922)":"C (10923–16383)"};});const same=rows.length>1&&rows.every(r=>r.slot===rows[0].slot);
$("#hsO",root).innerHTML=rows.map(r=>`<code>${esc(r.k)}</code> → hashes <code>${esc(r.part)}</code> → slot <b>${r.slot}</b> → node <b>${r.n}</b>`).join("<br>")+(rows.length>1?`<br>${same?'<span class="pill ok">Same slot: MGET and transactions work</span>':'<span class="pill bad">Different slots: one multi-key command fails with CROSSSLOT</span>'}`:"");};i.addEventListener("input",draw);draw();}}},
{fig:{t:"Redis Cluster: redirect and failover",sub:"3 masters, 3 replicas, 16,384 slots",steps:["The client calculates <code>CRC16(key) % 16384</code> = slot 7,000 and knows from its slot map that node B owns it.","If its map is out of date and it asks node A, the answer is <code>MOVED 7000 10.0.2.10:6379</code>. The client updates its map and goes to B.","Nodes gossip on a second port (6379 + 10,000 = 16379) about who is alive.","Node B stops answering for 15 s (<code>cluster-node-timeout</code>). A majority of masters marks it failed, and its replica B2 takes over slots 5461–10922.","Replication is <b>asynchronous</b>. Writes B confirmed but hadn't copied yet are lost. <code>WAIT 1 100</code> narrows that gap without closing it."],
svg:S=>S.svg(820,300,
S.box(15,110,135,80,"Client","slot map\nslot 7000 → B","node","1 2 4")+
S.box(230,20,170,76,"Master A","slots 0–5460","node-acc","2 3")+S.box(430,20,170,76,"Master B","slots 5461–10922","node-red","1 2 3 4 5")+S.box(630,20,170,76,"Master C","slots 10923–16383","node-blue","3 4")+
S.box(230,205,170,70,"Replica A2","","node-ghost","3")+S.box(430,205,170,70,"Replica B2","becomes master","node-teal","4 5")+S.box(630,205,170,70,"Replica C2","","node-ghost","3")+
S.line("M150,170 C300,185 400,150 480,98","flow","1")+S.line([[120,110],[228,60]],"flow flow-gold","2")+S.line([[400,58],[428,58]],"flow flow-gold","2 3")+S.line([[600,58],[628,58]],"flow flow-vio","3")+S.line("M545,98 L545,203","flow flow-red","5")+S.line([[150,185],[428,240]],"flow flow-teal","4"),
"Redis Cluster slot routing with a MOVED redirect, gossip, and replica promotion")}},
{table:{head:["","RDB snapshot","AOF log"],rows:[["How","Forks a child process that writes the whole dataset","Appends every write to a file"],["You can lose","Minutes, since the last snapshot","About 1 second with <code>appendfsync everysec</code>"],["Restart","Fast","Slower, though its base file uses RDB format"],["Watch out","Copy-on-write can need much more memory during heavy writes","Grows until rewritten in the background"],["Best for","Backups, copies to a new replica","Data you want to keep"]]}},
{cards:[{h:"Sentinel",c:"violet",li:["Monitors one master and its replicas, and promotes one on failure","Run at least 3 Sentinels, on port 26379","High availability without splitting data"]},{h:"Cluster",c:"accent",li:["High availability and splitting in one","At least 3 masters, best with a replica each","Only database 0 (Valkey 9 allows more)","Multi-key commands need the same slot: use <code>{hash tags}</code>"]},{h:"On AWS",c:"teal",li:["<b>ElastiCache</b>: managed cache, Redis OSS or Valkey","<b>MemoryDB</b>: stores every write in a multi-AZ log, so it can be a main database","Serverless options scale for you"]}]}
],
remember:["RDB for backups, AOF for low data loss. Use both for data that matters.","Cluster: 16,384 slots, CRC16 of the key or of its {tag}.","Replication is asynchronous, so a failover can lose the latest writes."],
traps:["Planning memory without room for the snapshot's copy-on-write. Redis gets killed mid-save.","Putting <code>{tag}</code> on everything, so all the data lands in one slot."],
qc:[{q:"In Redis Cluster, MGET user:1 user:2 fails with CROSSSLOT. Fix?",o:["Use Sentinel","Use a shared hash tag, such as {team7}:user:1 and {team7}:user:2","Increase maxmemory","Turn on AOF"],a:1,e:"Only the text inside {} is hashed, so both keys share a slot."},{q:"You may lose at most about one second of data on a crash. Which setting?",o:["RDB every 15 minutes","AOF with appendfsync everysec","No persistence with a replica","allkeys-lru"],a:1,e:"The AOF is flushed to disk every second."}]},

{id:"elastic",title:"Elasticsearch: from text to ranked results",short:"Search basics",blurb:"Analyzers, inverted index, mappings, BM25, vectors.",
lede:"Elasticsearch breaks text into terms and stores, for each term, the list of documents that contain it. A search looks up terms and adds up scores, so it doesn't need to read every document.",
tags:["inverted index","analyzer","mapping","BM25","keyword","vector search"],
analogy:{icon:"📖",t:"The index at the back of a book",p:"To find \"photosynthesis\" you don't read 600 pages. You look the word up in the index and jump to pages 41, 88 and 203. Elasticsearch builds that index for every word of every document."},
blocks:[
{fig:{t:"Indexing and searching \"Running Shoes\"",sub:"Products index",steps:["A document arrives: <code>{name: \"Red Running Shoes\"}</code>.","The <b>analyzer</b> splits it into words, lowercases them and reduces them to stems: red, run, shoe.","Each term goes into the <b>inverted index</b> with its list of documents and positions.","The query \"shoes for running\" goes through the <b>same analyzer</b>. Matching terms are looked up directly. If both sides were analysed differently, nothing would match.","<b>BM25</b> scores each hit: rare terms count more, repeated terms count less each time, and short fields score higher."],
svg:S=>S.svg(820,300,
S.box(15,25,200,70,"Document 7","Red Running Shoes","node","1")+S.box(260,25,200,70,"Analyzer","split · lowercase · stem","node-gold","2 4")+S.zone(505,15,300,175,"Inverted index","zn-blue","3 4")+S.box(520,42,270,40,"red → 3, 7","","node-blue","3")+S.box(520,90,270,40,"run → 7, 12, 40","","node-acc","3 4")+S.box(520,138,270,40,"shoe → 7, 9, 12","","node-acc","3 4")+
S.box(15,205,200,70,"Query","shoes for running","node-vio","4")+S.box(505,215,300,65,"1. doc 7 · 4.8   2. doc 12 · 4.1","BM25: k1 = 1.2, b = 0.75","node-teal","5")+
S.line([[215,60],[258,60]],"flow","1 2")+S.line([[460,60],[503,60]],"flow","3")+S.line("M215,240 C330,240 340,160 350,97","flow flow-vio","4")+S.line("M655,192 L655,213","flow flow-teal","5"),
"Text analysed into terms, stored in an inverted index, and matched and scored with BM25")}},
{code:{t:"Map, index, search",lang:"json",src:`PUT /products
{ "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": { "dynamic": "strict", "properties": {
    "name":  { "type": "text", "analyzer": "english",
               "fields": { "raw": { "type": "keyword" } } },
    "brand": { "type": "keyword" },
    "price": { "type": "scaled_float", "scaling_factor": 100 },
    "added": { "type": "date" } } } }

GET /products/_search
{ "query": { "bool": {
    "must":   [ { "match": { "name": "running shoes" } } ],
    "filter": [ { "term":  { "brand": "acme" } },
                { "range": { "price": { "lte": 120 } } } ],
    "should": [ { "range": { "added": { "gte": "now-30d" } } } ] } },
  "aggs": { "brands": { "terms": { "field": "brand" } } } }

GET /products/_analyze
{ "field": "name", "text": "Running Shoes" }      # see the actual terms: run, shoe`}},
{table:{head:["Type","Stored as","Use for"],rows:[["text","Analysed terms","Searching sentences and names"],["keyword","The exact value","Filters, sorting, aggregations, IDs"],["dense_vector","Numbers from an AI model, HNSW graph","Meaning-based search. Quantised by default to save memory"],["semantic_text","Text plus embeddings made for you","Semantic search with little setup"],["nested","A hidden document per array item","Arrays of objects whose fields must match together"],["flattened","One field for a whole object","Unknown or huge numbers of keys"]]}},
{cards:[{h:"Query or filter?",c:"blue",li:["<b>must / should</b>: how well does it match? Adds to the score","<b>filter / must_not</b>: yes or no. No score, can be cached","Put dates, brands and status in <code>filter</code>"]},{h:"Hybrid search",c:"violet",li:["Keywords find exact names and codes. Vectors find meaning","Combine the two rankings with <b>RRF</b> (reciprocal rank fusion)","This is the usual retrieval step in RAG"]},{h:"Paging deep",c:"gold",li:["<code>from + size</code> stops at 10,000 results","Use <code>search_after</code> with a point in time (PIT)","Nobody reads page 500. Offer better filters"]}]}
],
remember:["text for searching, keyword for filtering, sorting and grouping.","Use the same analyzer for indexing and searching. Check it with <code>_analyze</code>.","Yes/no conditions go in <code>filter</code>: faster, and no effect on the score."],
traps:["Running a <code>term</code> query on a text field: \"Shoes\" was stored as \"shoe\", so nothing matches.","Letting dynamic mapping create thousands of fields (a mapping explosion; the default limit is 1,000)."],
qc:[{q:"A term query for \"Acme Corp\" on a text field finds nothing. Why?",o:["The cluster is red","The field was split into acme and corp, so the exact value doesn't exist","BM25 is off","Too few replicas"],a:1,e:"Query a keyword field for exact values, or use match on the text field."},{q:"Where do you put status = active, which shouldn't change the ranking?",o:["must","should","filter","aggs"],a:2,e:"Filters don't score, and they can be cached."}]},

{id:"elasticops",title:"Elasticsearch: shards, writes and operations",short:"Search at scale",blurb:"Shard sizing, refresh, ILM, cluster health.",
lede:"An index is divided into primary shards, each a complete Lucene search engine, with replicas on other nodes. Most production trouble comes from having too many small shards, or a few huge ones.",
tags:["shard","replica","refresh","ILM","cluster health","heap"],
analogy:{icon:"📦",t:"Moving house in boxes",p:"Three giant boxes can't be lifted. Three thousand matchboxes take forever to label and find. Good-sized boxes (10–50 GB per shard) are easy to carry and stack evenly across the vans."},
blocks:[
{fig:{t:"What happens when you index a document",sub:"3 data nodes, 2 primary shards, 1 replica each",steps:["Any node can take the request and becomes the <b>coordinating node</b>. It picks the shard from a hash of the document ID.","The <b>primary shard</b> puts the document in a memory buffer and in the <b>translog</b>, which is flushed to disk before the answer.","The primary sends it to its <b>replica</b>. The client gets its answer when all in-sync copies have it.","A <b>refresh</b> (every second on indices being searched) turns the buffer into a new segment. Only now can a search find the document.","<b>Merges</b> join small segments in the background and drop deleted documents. A <b>flush</b> writes a Lucene commit and empties the translog."],
svg:S=>S.svg(820,310,
S.box(15,110,125,75,"Client","PUT /orders/_doc/9","node","1 3")+S.box(190,110,150,75,"Node 1","coordinates\nhash(_id) → shard 0","node-gold","1 3")+S.zone(390,15,200,280,"Node 2: primary 0","zn-teal","2 4 5")+S.box(405,42,170,48,"Memory buffer","","node-teal","2 4")+S.box(405,100,170,48,"Translog","fsync","node-acc","2 5")+S.box(405,175,170,48,"Segments","searchable","node-blue","4 5")+S.box(405,235,170,48,"Merged segment","","node-vio","5")+
S.box(640,100,165,90,"Node 3: replica 0","same steps","node-teal","3")+
S.line([[140,147],[188,147]],"flow","1")+S.line([[340,135],[403,80]],"flow","2")+S.line([[575,125],[638,140]],"flow flow-teal","3")+S.line("M578,66 C600,100 600,170 578,195","flow flow-blue","4")+S.line("M490,223 L490,233","flow flow-vio","5"),
"Indexing path: coordinating node, primary shard buffer and translog, replica, refresh into segments and merge")}},
{table:{head:["Health","Meaning","First check"],rows:[["Green","All primaries and replicas are assigned","–"],["Yellow","All data is available, but a replica has no home","Single-node cluster? A node is missing? <code>GET _cluster/allocation/explain</code>"],["Red","A primary is missing, so some data can't be searched or written","Bring the node back, or restore that index from a snapshot"]]}},
{code:{t:"Look after a cluster",lang:"bash",src:`GET _cluster/health
GET _cat/shards?v&s=store:desc          # biggest shards first
GET _cat/nodes?v&h=name,heap.percent,disk.used_percent,cpu
GET _cluster/allocation/explain         # why is this shard unassigned?

# Load a lot of data quickly, then go back to normal
PUT /products/_settings
{ "index": { "refresh_interval": "-1", "number_of_replicas": 0 } }
POST _bulk                              # batches of about 5-15 MB
PUT /products/_settings
{ "index": { "refresh_interval": null, "number_of_replicas": 1 } }

# Change a mapping with no downtime: new index, copy, move the alias
POST _reindex { "source": {"index":"products-v1"}, "dest": {"index":"products-v2"} }
POST _aliases { "actions": [
  { "remove": { "index": "products-v1", "alias": "products" } },
  { "add":    { "index": "products-v2", "alias": "products" } } ] }`}},
{cards:[{h:"Sizing rules of thumb",c:"accent",li:["10–50 GB per shard, under about 200 million documents","Java heap: half the memory at most, and below about 31 GB","The other half is file cache, which makes search fast","A node accepts 1,000 shards by default. Aim for far fewer"]},{h:"Logs: data streams + ILM",c:"teal",li:["<b>Hot</b>: fast disks, rolls over at 50 GB or 30 days","<b>Warm / cold</b>: cheaper nodes, fewer replicas","<b>Frozen</b>: searchable snapshots in S3","<b>Delete</b> after your retention period"]},{h:"Disk watermarks",c:"red",li:["85%: no new shards on the node","90%: shards are moved away","95%: indices become <b>read-only</b>, and writes fail","Alert at 75–80%"]}]}
],
remember:["Near real time: a document is searchable after the next refresh, about 1 second.","The number of primary shards is fixed when an index is created. Use aliases so you can reindex.","Yellow means no spare copy. Red means missing data."],
traps:["One index per customer per day: thousands of tiny shards fill the heap.","Calling refresh after every write. It creates tiny segments and slows everything down."],
qc:[{q:"A single-node cluster is yellow. Why?",o:["Data is lost","Replicas can't sit on the same node as their primary","The heap is full","A wrong mapping"],a:1,e:"Add a second node, or set replicas to 0 on a test system."},{q:"You need to change a field from text to keyword in production. How?",o:["Edit the mapping in place","Create a new index, reindex, then switch the alias","Restart the node","Delete the field"],a:1,e:"A field's type can't change. An alias switch makes the move invisible to apps."}]}
],
conceptCats:{kafka:"Kafka",mongo:"MongoDB",redis:"Redis",es:"Elasticsearch",gen:"General"},
concepts:[
["Topic","kafka","A named stream of records, split into partitions.","kafka-topics.sh --describe --topic orders"],
["Partition","kafka","An append-only log. The unit of order, storage and parallel reading.",""],
["Offset","kafka","A record's position in its partition. Consumers store the next offset to read.",""],
["Consumer group","kafka","Consumers that share a topic's partitions. Each group sees every record.","group.id=fraud"],
["Consumer lag","kafka","How many records a group still has to read. Growing lag means it can't keep up.","kafka-consumer-groups.sh --describe --group fraud"],
["Rebalance","kafka","Handing partitions out again when consumers join, leave or fail.","group.protocol=consumer"],
["ISR","kafka","In-sync replicas: copies that have kept up with the leader (within 30 s by default).","replica.lag.time.max.ms"],
["acks=all","kafka","The leader answers only when all in-sync replicas have the record.","acks=all"],
["min.insync.replicas","kafka","The fewest in-sync copies needed to accept a write with acks=all. Use 2 with three replicas.",""],
["High watermark","kafka","The last offset that all in-sync replicas have. Consumers can't read beyond it.",""],
["Idempotent producer","kafka","Adds a producer ID and sequence number so that retries don't create duplicates.","enable.idempotence=true"],
["Transactional producer","kafka","Writes to several partitions and commits offsets as one unit.","transactional.id=pay-1"],
["KRaft","kafka","Kafka's own Raft-based controller quorum. It replaced ZooKeeper.","process.roles=controller"],
["Log compaction","kafka","Keeps at least the latest value for every key.","cleanup.policy=compact"],
["Tombstone","kafka","A record with a null value that deletes its key in a compacted topic.",""],
["Share group","kafka","Queue-style consuming: several consumers share a partition and acknowledge each record.",""],
["Schema Registry","kafka","Stores message schemas and rejects changes that would break consumers.","BACKWARD compatibility"],
["Kafka Connect","kafka","Framework of ready-made connectors that move data in and out of Kafka.",""],
["Tiered storage","kafka","Keeps old segments in object storage such as S3, so brokers need less disk.","remote.storage.enable=true"],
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
["Change stream","mongo","A resumable feed of changes, read from the oplog.","db.orders.watch()"],
["Cache-aside","redis","The app checks the cache, reads the database on a miss, then fills the cache.",""],
["TTL","redis","Time to live. The key disappears when it runs out.","EXPIRE key 300"],
["Cache stampede","redis","Many requests rebuild the same expired key at once. Prevent it with a lock or jitter.",""],
["Cache penetration","redis","Repeated requests for things that don't exist skip the cache. Cache the empty answer briefly.",""],
["Eviction policy","redis","What to remove when memory is full.","maxmemory-policy allkeys-lfu"],
["Sorted set","redis","Unique members ordered by a score. Used for rankings and delayed jobs.","ZADD board 99 ana"],
["Redis Stream","redis","An append-only log with consumer groups and acknowledgements.","XADD orders * id 42"],
["Pub/Sub","redis","Instant broadcast with no storage. Clients that are offline miss the message.","PUBLISH news hi"],
["Pipelining","redis","Sending many commands without waiting for each answer, which saves round trips.",""],
["RDB","redis","A snapshot of the whole dataset in one file.","BGSAVE"],
["AOF","redis","Append-only file: a log of every write, replayed at restart.","appendfsync everysec"],
["Sentinel","redis","Watches a master and promotes a replica if it fails.","port 26379"],
["Hash slot","redis","One of 16,384 buckets that spread keys across a cluster.","CLUSTER KEYSLOT user:1"],
["Hash tag","redis","Text in braces that alone decides the slot, keeping related keys together.","{user:1}:cart"],
["Inverted index","es","A map from each term to the documents that contain it.",""],
["Analyzer","es","Turns text into terms: character filters, a tokenizer, then token filters.","GET _analyze"],
["Mapping","es","The schema: each field's type and how it's indexed.","GET products/_mapping"],
["BM25","es","The default relevance score, based on term rarity, frequency and field length.","k1=1.2, b=0.75"],
["keyword","es","A field type that keeps the exact value for filters, sorting and grouping.",""],
["Shard (Elasticsearch)","es","A complete Lucene index holding part of the data. Aim for 10–50 GB.","GET _cat/shards?v"],
["Refresh","es","Makes new documents searchable by writing a segment. Every second by default on active indices.","refresh_interval"],
["Segment","es","A small read-only index file. Updates write a new one and mark the old document deleted.",""],
["Translog","es","A write-ahead log that protects documents not yet in a Lucene commit.",""],
["ILM","es","Index lifecycle management: moves indices through hot, warm, cold, frozen and delete.",""],
["Alias","es","A second name for an index, so you can swap indices without changing apps.","POST _aliases"],
["RRF","es","Reciprocal rank fusion: combines keyword and vector rankings without comparing scores.",""],
["HNSW","es","A layered graph for finding the nearest vectors quickly and approximately.",""],
["Quorum","gen","A majority that must agree: 2 of 3, or 3 of 5. Prevents two leaders at once.",""],
["CDC","gen","Change data capture: turning database changes into events.","Debezium"],
["Outbox pattern","gen","Save the event in the same transaction as the data, then publish it from there.",""],
["Backpressure","gen","Slowing the sender when the receiver can't keep up.",""]
],
bank:[
{d:"choose",q:"A shop must show price changes on product pages within seconds, rebuild its search index on demand and let finance replay a month of orders. What belongs in the middle?",o:["Kafka with enough retention","Redis Pub/Sub","A nightly CSV export","Elasticsearch as the source of truth"],a:0,e:"Kafka stores events, lets several groups read independently and supports replay."},
{d:"choose",q:"A team saves an order in MongoDB and then sends a Kafka message. Sometimes the app crashes between the two. What fixes this?",o:["Retry the HTTP request","The outbox pattern or change streams, so the event comes from the saved data","A bigger Kafka cluster","acks=0"],a:1,e:"Writing to two systems separately can't be atomic. Derive the event from the one committed write."},
{d:"choose",q:"Which job does NOT suit Redis as the only store?",o:["Rate limiting","A 20 TB archive of invoices","Session data","A live leaderboard"],a:1,e:"Redis keeps data in memory, which is expensive, and archives are rarely read."},
{d:"choose",q:"You need per-task priorities, complex routing and a dead-letter queue for background jobs, with no replay. Which is the most natural fit?",o:["RabbitMQ","Elasticsearch","Kafka with one partition","MongoDB"],a:0,e:"Task routing and priorities are what traditional message brokers are built for."},
{d:"choose",q:"Search results are a few seconds behind the database. Is that a bug?",o:["Yes, always","No. Derived systems are eventually consistent, so design the screen for it","Only with MongoDB","Yes, replicas are missing"],a:1,e:"Changes travel through a pipeline and a refresh. Read from the source of truth when freshness matters."},
{d:"choose",q:"What is the safest way to rebuild a broken search index?",o:["Edit documents by hand","Replay or re-read the source of truth into a new index, then switch the alias","Restore the Redis snapshot","Restart the cluster"],a:1,e:"Derived data should always be rebuildable."},
{d:"kafka",q:"Consumers are repeatedly removed from their group while processing large batches, and the same records come back. What should you change? Choose 2.",o:["Lower max.poll.records","Raise max.poll.interval.ms","Set acks=0","Reduce the replication factor"],a:[0,1],e:"The poll interval is being exceeded. Take less work per poll, or allow more time."},
{d:"kafka",q:"A topic has replication factor 3 and min.insync.replicas 2. One broker is restarted for patching. What do producers with acks=all notice?",o:["All writes fail","A brief leader change, then writes continue","Data loss","The topic becomes read-only"],a:1,e:"Two in-sync replicas are still available."},
{d:"kafka",q:"A keyed topic goes from 6 to 12 partitions. What is the risk?",o:["Old data is deleted","New records of a key may go to another partition, which breaks their order","Consumers stop for good","Compression stops working"],a:1,e:"hash % 6 and hash % 12 give different results. Old records aren't moved."},
{d:"kafka",q:"You need a topic that always holds the latest address of every customer. Which setting?",o:["cleanup.policy=compact","retention.ms=1000","acks=1","linger.ms=0"],a:0,e:"Compaction keeps the newest value per key."},
{d:"kafka",q:"What does the idempotent producer prevent?",o:["Duplicates caused by producer retries","Duplicates caused by a consumer crash","Slow consumers","Schema changes"],a:0,e:"The broker uses the producer ID and sequence number to drop repeated batches."},
{d:"kafka",q:"A payment consumer saves to PostgreSQL. How do you get an effectively-once result?",o:["Commit offsets first","Process at least once and make the database write idempotent, with a unique event ID","Use acks=all only","Use more partitions"],a:1,e:"Kafka transactions don't include PostgreSQL. A unique key makes repeats harmless."},
{d:"kafka",q:"What replaced ZooKeeper in Kafka 4?",o:["etcd","KRaft controllers","Consul","Redis Sentinel"],a:1,e:"Metadata is now a Raft-replicated Kafka log."},
{d:"kafka",q:"One partition has far more lag than the others. What is the likely cause?",o:["A hot key","Too many replicas","The wrong port","Compression"],a:0,e:"A very busy key sends most traffic to one partition. Consider a composite key."},
{d:"kafka",q:"A new consumer group starts and sees none of the existing records. Why?",o:["auto.offset.reset is latest by default","The topic is compacted","It needs a transaction ID","acks is wrong"],a:0,e:"Without committed offsets, the group starts at the end. Use earliest to read from the start."},
{d:"kafka",q:"Throughput is low and the producer sends many tiny requests. What helps most?",o:["Increase linger.ms and batch.size, and enable compression","acks=0","One partition","Shorter retention"],a:0,e:"Batching spreads network and disk overhead over many records."},
{d:"mongo",q:"A query filters by tenantId, sorts by createdAt and has a range on amount. Which index is best?",o:["{amount:1, tenantId:1}","{tenantId:1, createdAt:-1, amount:1}","{createdAt:-1}","Three single-field indexes"],a:1,e:"Equality, Sort, Range."},
{d:"mongo",q:"Blog posts embed all comments. Popular posts now fail to save. Why?",o:["The document passed 16 MB","The oplog is full","A missing shard key","The TTL expired"],a:0,e:"Unbounded arrays run into the document limit. Move comments to their own collection."},
{d:"mongo",q:"Which shard key suits a multi-tenant app that always queries by tenant and recent date?",o:["{createdAt:1}","{tenantId:1, createdAt:1}","{status:1}","{_id:1} with ObjectIds"],a:1,e:"Queries go to the right shard, and big tenants can still be split by date."},
{d:"mongo",q:"After a failover, a write confirmed with w:1 has disappeared. Why?",o:["The TTL index removed it","It hadn't reached a majority, so it was rolled back","The index was missing","mongos lost it"],a:1,e:"w:1 only guarantees the old primary had it."},
{d:"mongo",q:"A replica set has 2 data members. How do you make elections safe?",o:["Remove one member","Add a third data-bearing member","Use w:0","Add an index"],a:1,e:"With 2 votes, losing one leaves no majority. A third data member is better than an arbiter."},
{d:"mongo",q:"Users save their profile and then see the old version. Reads go to secondaries. Fix?",o:["Read from the primary, or use a causally consistent session","Add indexes","Use a bigger cache","Turn off journaling"],a:0,e:"Secondaries copy changes with a delay."},
{d:"mongo",q:"Stock must never go below zero when two buyers order at once. Simplest correct way?",o:["Read the stock, then write it","updateOne with the filter qty ≥ n and $inc: −n","A nightly check","A distributed lock in Redis"],a:1,e:"Updates to a single document are atomic, so the check and the change happen together."},
{d:"mongo",q:"How should an app react in real time to changes in a collection?",o:["Poll every second","Open a change stream and store its resume token","Read the log files","Use $lookup"],a:1,e:"The resume token lets the app continue where it stopped."},
{d:"mongo",q:"Which field type should hold money?",o:["Double","Decimal128","String","Date"],a:1,e:"Doubles can't represent 0.1 exactly."},
{d:"redis",q:"Redis returns OOM errors on writes, although it's only a cache. What is the cause?",o:["maxmemory-policy is noeviction","AOF is off","Too many replicas","The wrong port"],a:0,e:"Choose allkeys-lru or allkeys-lfu so that old keys make room."},
{d:"redis",q:"Latency spikes for all clients every few minutes. SLOWLOG shows KEYS session:*. What do you do?",o:["Use SCAN instead","Add a replica for writes","Increase the TTL","Enable AOF"],a:0,e:"KEYS walks the whole dataset and blocks everything. SCAN works in small steps."},
{d:"redis",q:"An app reads a missing product ID thousands of times, and each request reaches the database. What helps?",o:["Cache the \"not found\" answer with a short TTL","A longer TTL on real products","A bigger connection pool","Pub/Sub"],a:0,e:"That's cache penetration. A Bloom filter also works."},
{d:"redis",q:"You want high availability for a 5 GB dataset, without splitting it. Which is the simplest?",o:["Redis Cluster with 6 nodes","One master, replicas and 3 Sentinels","Two independent servers","RDB on a network disk"],a:1,e:"Sentinel fails over without sharding."},
{d:"redis",q:"In Redis Cluster, which keys are sure to share a slot?",o:["cart:7 and orders:7","{user:7}:cart and {user:7}:orders","user7cart and user7orders","Any two keys with the same TTL"],a:1,e:"Only the text inside the braces is hashed."},
{d:"redis",q:"After a failover, some confirmed writes are missing. Why?",o:["Replication is asynchronous","Slots were lost","The eviction policy","AOF is too slow"],a:0,e:"The master answers before its replicas have the write."},
{d:"redis",q:"Messages must survive while a worker is offline and be acknowledged after processing. Which feature?",o:["Pub/Sub","Streams with a consumer group","Strings","HyperLogLog"],a:1,e:"Streams store entries and track pending ones. Pub/Sub forgets at once."},
{d:"redis",q:"What is the right order when a product price changes?",o:["Delete the cache key, then update the database","Update the database, then delete the cache key","Only update the cache","Wait for the TTL only"],a:1,e:"Deleting first lets another request put the old price back before the update."},
{d:"redis",q:"Count unique visitors per day, roughly, for 50 million users with very little memory. Which type?",o:["Set","HyperLogLog","Sorted set","List"],a:1,e:"About 12 KB per counter with a 0.81% standard error."},
{d:"es",q:"The cluster has 40,000 shards of 50 MB each, and master nodes struggle. What is the fix?",o:["More replicas","Fewer, larger shards: roll over by size and merge small indices","A shorter refresh interval","More fields"],a:1,e:"Each shard costs memory and cluster state. Aim for 10–50 GB."},
{d:"es",q:"All writes suddenly fail with a read-only block. What is the first check?",o:["Disk usage, because 95% is the flood-stage watermark","The analyzer","BM25 settings","The TLS version"],a:0,e:"Free or add disk space. The block lifts once usage drops."},
{d:"es",q:"A search for \"run\" should find \"running\". What do you configure?",o:["A keyword field","An analyzer with stemming, such as english","More shards","A filter query"],a:1,e:"Stemming reduces both words to the same term."},
{d:"es",q:"A document was indexed, but a search right after doesn't find it. GET by ID does. Why?",o:["The document is lost","No refresh has happened yet","The replica is missing","The mapping is wrong"],a:1,e:"Search sees documents after a refresh. GET by ID can read from the translog."},
{d:"es",q:"You must load 500 million documents quickly. Which settings help? Choose 2.",o:["Use _bulk and set refresh_interval to -1","Set replicas to 0 during the load","Refresh after every document","Use one shard per document"],a:[0,1],e:"Fewer refreshes and no replica work. Restore both settings afterwards."},
{d:"es",q:"An orders array has {item, qty} objects. A search for item=pen AND qty=10 matches an order with 1 pen and 10 cups. Fix?",o:["Use the nested type","Use a keyword field","Add a replica","Use BM25"],a:0,e:"Plain object arrays are flattened, so the link between the fields is lost."},
{d:"es",q:"What can you NOT change on an existing index?",o:["Number of replicas","Number of primary shards","Refresh interval","Aliases"],a:1,e:"Documents are routed by it. Use the split or shrink API, or reindex."},
{d:"es",q:"Users search with exact part numbers and also with vague descriptions. Best approach?",o:["Vectors only","Hybrid: BM25 and vectors combined with RRF","Keyword filters only","Regular expressions"],a:1,e:"Keywords find the codes and vectors find the meaning."},
{d:"es",q:"Why keep the Java heap below about 31 GB?",o:["Licensing","Above that, the JVM can't use compressed object pointers, so memory is wasted","Lucene is 32-bit","Disks are too slow"],a:1,e:"And the rest of the memory is needed for the file system cache."}
]
};
// ---------- Under the hood ----------
window.GUIDE.modules.push({id:"internals",title:"Under the hood: bytes, files and protocols",short:"Internals",blurb:"Segment files, WiredTiger, listpacks, Lucene and wire formats.",
lede:"All four systems use the same handful of tricks: append to a log, sort in memory, write files that never change, and merge them later. See them once and you can predict how any of these systems behaves under pressure.",
tags:["segments","zero-copy","WiredTiger","RESP","Lucene","B-tree vs LSM"],
analogy:{icon:"✍️",t:"Notes first, tidy up later",p:"In a busy meeting you scribble notes in order (a log). Later you write them up neatly (sorted files), and now and then you combine several summaries into one (a merge). Writing stays fast because tidying never happens during the meeting."},
blocks:[
{fig:{t:"How Kafka finds and sends offset 1,004,200",sub:"Files in /data/payments-2/",steps:["A partition is a folder of <b>segments</b> (1 GB each by default), named after their first offset. A binary search picks the file that starts at 1,000,000.","The <b>.index</b> file has one entry per 4 KB of log. It's mapped into memory, and gives the nearest position before your offset.","The broker scans a few KB of the <b>.log</b> file from there. <b>.timeindex</b> does the same job for timestamps.","The data is usually already in the <b>page cache</b>. With <code>sendfile</code> it goes straight from there to the network card, never passing through Java. With TLS, this shortcut is lost.","Retention simply deletes whole old segment files. That's why deleting costs almost nothing, and why records can live longer than <code>retention.ms</code>."],
svg:S=>S.svg(820,300,
S.zone(15,15,340,270,"partition folder payments-2","zn-blue","1 5")+S.box(30,45,310,44,"00000000000000000000.log","old: deleted as a whole","node-ghost","5",{mono:true})+S.box(30,105,310,50,"00000000000001000000.index","entry every 4 KB","node-gold","1 2",{mono:true})+S.box(30,165,310,50,"00000000000001000000.log","record batches","node-acc","1 3",{mono:true})+S.box(30,225,310,48,"00000000000001000000.timeindex","time → offset","node","3",{mono:true})+
S.box(420,100,170,60,"Byte position","nearest entry ≤ offset","node-gold","2")+S.box(420,190,170,64,"Page cache","managed by Linux","node-teal","3 4")+S.box(650,190,155,64,"Network card","sendfile()","node-blue","4")+
S.line([[340,130],[418,130]],"flow flow-gold","2")+S.line([[340,195],[418,215]],"flow","3")+S.line([[590,222],[648,222]],"flow flow-teal","4"),
"Kafka segment, index and timeindex files, sparse index lookup and zero-copy transfer from page cache")}},
{table:{head:["System","How a write becomes durable","Data structure on disk"],rows:[["Kafka","Copied to the memory of several brokers. Linux flushes to disk later, so replication is the safety net","Append-only segment files"],["MongoDB (WiredTiger)","Journal flushed every 100 ms, or at once for a majority write. Checkpoint every 60 s","B-tree pages, compressed with snappy"],["Redis","AOF flushed every second, plus RDB snapshots","None for reads: everything is served from memory"],["Elasticsearch (Lucene)","Translog flushed on every request by default","Immutable segments, merged in the background"],["Cassandra, RocksDB","Commit log and a sorted table in memory","LSM tree: sorted files, merged by compaction"]]}},
{table:{head:["Detail","Exact value or layout","Why you care"],rows:[["Kafka record batch (v2)","61-byte header: base offset, leader epoch, magic 2, CRC-32C, producer ID, epoch, sequence, count","Compression works per batch, so bigger batches compress better"],["Kafka group coordinator","<code>hash(group.id) % 50</code> picks a partition of <code>__consumer_offsets</code>; its leader runs the group","One slow broker can affect only some groups"],["Kafka maximum record","About 1 MB by default","Put large files in S3 and send a link"],["WiredTiger cache","The larger of 256 MB or 50% of (RAM − 1 GB)","When the working set doesn't fit, every read waits for disk"],["WiredTiger concurrency","Locks per document, with several versions kept (MVCC)","Readers don't block writers. Clashing writes are retried"],["Redis small values","Strings up to 44 bytes sit in one allocation. Small sorted sets (≤ 128 entries of ≤ 64 bytes) use a compact <b>listpack</b>","One longer value converts the whole key and can multiply its memory"],["Redis sorted set","Large sets: skip list for order plus a hash table for lookups. Since Redis 8.12: a B+ tree plus a compact hash index","Rank in O(log N), score in O(1)"],["Redis expiry","Checked on access, plus samples of 20 keys about 10 times a second","Expired keys may use memory for a while"],["Lucene postings","Document IDs stored as differences, packed in blocks, with skip data","AND queries jump over blocks that can't match"],["Lucene doc values","Column storage beside the inverted index","Powers sorting and aggregations without using the heap"]]}},
{code:{t:"Look inside for yourself",lang:"bash",src:`# Kafka: decode a segment file
kafka-dump-log.sh --files /data/payments-2/00000000000001000000.log --print-data-log | head
# baseOffset: 1000000 lastOffset: 1000041 count: 42 producerId: 77 baseSequence: 15 ... compresscodec: zstd

# Redis speaks a readable protocol called RESP
printf '*3\\r\\n$3\\r\\nSET\\r\\n$1\\r\\na\\r\\n$1\\r\\n7\\r\\n' | nc localhost 6379     # +OK
redis-cli OBJECT ENCODING board        # listpack, then btree once it grows (skiplist before Redis 8.12)
redis-cli INFO memory | grep fragmentation

# MongoDB: is the working set in memory?
mongosh --eval 'const c=db.serverStatus().wiredTiger.cache;
  print(c["bytes currently in the cache"], c["pages read into cache"])'

# Elasticsearch: segments, deleted documents, and why a document scored as it did
curl -s localhost:9200/_cat/segments/products?v
curl -s localhost:9200/products/_explain/7 -H 'Content-Type: application/json' \\
  -d '{"query":{"match":{"name":"shoes"}}}'`}},
{cards:[{h:"B-tree or LSM?",c:"accent",li:["<b>B-tree</b> (MongoDB, PostgreSQL): updates pages in place. Steady, fast reads","<b>LSM</b> (Cassandra, RocksDB): appends, then merges. Very fast writes","LSM reads may check several files. Bloom filters skip most of them"]},{h:"Write amplification",c:"red",li:["One 1 KB change can cause many KB of disk writes","Sources: journal, data pages, replicas, merges, every index","Each extra index or replica multiplies it"]},{h:"Three majorities",c:"violet",li:["Kafka's KRaft, MongoDB elections and Elasticsearch masters all need a majority","So run 3 or 5 voters, never 2 or 4","Redis Sentinel also needs a majority to fail over"]}]}
],
remember:["Append first, organise later: the idea behind Kafka, journals, AOF and Lucene.","Kafka is fast thanks to sequential files, the page cache and batches, not because it holds data in Java memory.","Files that never change are easy to cache and share. The cost comes later, as merging."],
traps:["Giving a Kafka broker a huge Java heap. It needs page cache: 6 GB of heap is often enough.","Force-merging an Elasticsearch index that's still being written to."],
qc:[{q:"Why can Kafka send data to many consumers with little CPU?",o:["It keeps everything in Java objects","sendfile moves data from the page cache to the network without copying it through the application","It skips replication","It uses UDP"],a:1,e:"This is zero-copy. Turning on TLS disables it, because data must be encrypted first."},{q:"Retention is 7 days, but a 9-day-old record is still there. Why?",o:["A bug","Kafka deletes whole segments, and this one isn't fully expired or closed yet","The consumer is slow","Compression"],a:1,e:"The active segment is never deleted, and others only once their newest record has expired."}]});
window.GUIDE.concepts.push(
["Zero-copy","kafka","Sending data from the page cache to the network without copying it through the application.","sendfile(2)"],
["Page cache","gen","File data the operating system keeps in free memory. Kafka and Elasticsearch depend on it.","free -h"],
["Write-ahead log","gen","Write the change to a log first, then to the main files. Makes crash recovery possible.","journal, translog, AOF"],
["LSM tree","gen","Collects writes in memory, writes sorted files, and merges them later.","RocksDB, Cassandra"],
["WiredTiger","mongo","MongoDB's storage engine: B-trees, compression, and locks per document.",""],
["Listpack","redis","A compact block of memory for small collections. Larger ones switch to a full structure.","OBJECT ENCODING key"],
["RESP","redis","The simple text-based protocol that Redis clients use.","*1\\r\\n$4\\r\\nPING\\r\\n"],
["Doc values","es","Column storage on disk, used for sorting and aggregations.",""],
["Split brain","gen","Two nodes both think they lead. A majority requirement prevents it.",""]
);
window.GUIDE.bank.push(
{d:"kafka",q:"A broker has 64 GB of memory. How should it be used?",o:["60 GB of Java heap","A modest heap (about 6 GB), leaving the rest as page cache","All of it for ZooKeeper","A RAM disk"],a:1,e:"Kafka serves reads from the operating system's page cache."},
{d:"redis",q:"Memory jumps after one field in millions of small sorted sets grows past 64 bytes. Why?",o:["Those keys switched from listpack to the encoding for large sets","AOF doubled","The TTL was removed","Cluster slots moved"],a:0,e:"Compact encodings only apply under the size limits. Check with OBJECT ENCODING."},
{d:"mongo",q:"Reads became slow once the data grew past memory. \"pages read into cache\" is climbing. What does it mean?",o:["The working set no longer fits in the WiredTiger cache","The oplog is too small","The shard key is hashed","The journal is off"],a:0,e:"Reads now wait for disk. Add memory, trim indexes or shard."}
);
})();
