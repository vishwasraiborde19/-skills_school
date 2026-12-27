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
id:"datasys-guide",title:"Choosing & Combining Data Systems Visual Study Guide",brand:"Data Systems Kit",mark:"DATA",
search:"A visual study guide to choosing and combining data systems. Learners compare Kafka, MongoDB, Redis and Elasticsearch, see how copies and majorities work, keep several systems in step with outbox, change data capture and sagas, look at the tricks all of them share, work through incidents and design tasks, and take scenario practice tests.",
railTitle:"Data system modules",
conceptsTitle:"Data systems A–Z",
conceptsLede:"Every key term with a command or setting. Search for example for <b>outbox</b>, <b>quorum</b> or <b>saga</b>.",
practiceTitle:"Data systems practice test",
practiceLede:"Scenario questions in the style of backend, data platform and architecture interviews.",
domains:{choose:"Choosing",copies:"Copies & majorities",sync:"Keeping in step",int:"What they share",trouble:"Incidents"},
conceptCats:{gen:"Data systems"},
modules:[
{id:"overview",title:"Four systems, one application: choosing and combining",short:"Overview",
lede:"Kafka moves events, MongoDB stores documents, Redis answers in under a millisecond and Elasticsearch finds things. Each of them has <b>a guide of its own</b> in this library, from the first command to the inside. Here it's about what lies <b>between</b> them: which one for what, how copies work, and how several systems stay in step.",
blocks:[
{facts:[["4","systems compared and combined"],["9","modules with animated diagrams"],["45","practice questions"],["2","calculators: partitions and hash slots"]]},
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
qc:[{q:"Five teams each need every order event, and one wants to re-read last week. Best fit?",o:["Redis Pub/Sub","Kafka","RabbitMQ with one queue","Elasticsearch"],a:1,e:"Kafka keeps events and each group has its own position, so replay is just moving an offset."},{q:"Where should the official order record live?",o:["In the Redis cache","In the search index","In one database chosen as the source of truth","Equally in all of them"],a:2,e:"Caches and indexes should be rebuildable from the source of truth."}]}
],
concepts:[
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
{d:"choose",q:"What is the safest way to rebuild a broken search index?",o:["Edit documents by hand","Replay or re-read the source of truth into a new index, then switch the alias","Restore the Redis snapshot","Restart the cluster"],a:1,e:"Derived data should always be rebuildable."}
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
S.line([[340,130],[418,130]],"flow flow-gold","2")+S.line([[418,152],[342,178]],"flow flow-gold","3")+S.line([[340,200],[418,215]],"flow","3")+S.line([[590,222],[648,222]],"flow flow-teal","4"),
"Kafka segment, index and timeindex files, sparse index lookup and zero-copy transfer from page cache")}},
{table:{head:["System","How a write becomes durable","Data structure on disk"],rows:[["Kafka","Copied to the memory of several brokers. Linux flushes to disk later, so replication is the safety net","Append-only segment files"],["MongoDB (WiredTiger)","Journal flushed every 100 ms, or at once for a majority write. Checkpoint every 60 s","B-tree pages, compressed with snappy"],["Redis","AOF flushed every second, plus RDB snapshots","None for reads: everything is served from memory"],["Elasticsearch (Lucene)","Translog flushed on every request by default","Immutable segments, merged in the background"],["Cassandra, RocksDB","Commit log and a sorted table in memory","LSM tree: sorted files, merged by compaction"]]}},
{table:{head:["Detail","Exact value or layout","Why you care"],rows:[["Kafka record batch (v2)","61-byte header: base offset, leader epoch, magic 2, CRC-32C, producer ID, epoch, sequence, count","Compression works per batch, so bigger batches compress better"],["Kafka group coordinator","<code>hash(group.id) % 50</code> picks a partition of <code>__consumer_offsets</code>; its leader runs the group","One slow broker can affect only some groups"],["Kafka maximum record","About 1 MB by default","Put large files in S3 and send a link"],["WiredTiger cache","The larger of 256 MB or 50% of (RAM − 1 GB)","When the working set doesn't fit, every read waits for disk"],["WiredTiger concurrency","Locks per document, with several versions kept (MVCC)","Readers don't block writers. Clashing writes are retried"],["Redis small values","Short strings (up to about 40 bytes) sit in one allocation. Small sorted sets (≤ 128 entries of ≤ 64 bytes) use a compact <b>listpack</b>","One longer value converts the whole key and can multiply its memory"],["Redis sorted set","Large sets: skip list for order plus a hash table for lookups. Since Redis 8.12: a B+ tree plus a compact hash index","Rank in O(log N), score in O(1)"],["Redis expiry","Checked on access, plus samples of 20 keys about 10 times a second","Expired keys may use memory for a while"],["Lucene postings","Document IDs stored as differences, packed in blocks, with skip data","AND queries jump over blocks that can't match"],["Lucene doc values","Column storage beside the inverted index","Powers sorting and aggregations without using the heap"]]}},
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
["Page cache","gen","File data the operating system keeps in free memory. Kafka and Elasticsearch depend on it.","free -h"],
["Write-ahead log","gen","Write the change to a log first, then to the main files. Makes crash recovery possible.","journal, translog, AOF"],
["LSM tree","gen","Collects writes in memory, writes sorted files, and merges them later.","RocksDB, Cassandra"],
["Split brain","gen","Two nodes both think they lead. A majority requirement prevents it.",""]
);
})();
