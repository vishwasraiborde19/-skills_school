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
id:"kafka-guide",title:"Apache Kafka Visual Study Guide",brand:"Kafka Kit",mark:"KFK",
search:"A visual study guide to Apache Kafka. Learners watch step-by-step animations of brokers and KRaft controllers, log segments and indexes, producer batches, replication with high watermarks and leader epochs, consumer groups, transactions and compaction. They plan partitions, read real broker defaults, run commands in a practice container and take scenario tests.",
railTitle:"Kafka modules",conceptsTitle:"Kafka A–Z",
conceptsLede:"Every key term in plain words, many with a command or a setting. Type a word or a problem.",
practiceTitle:"Kafka practice test",practiceLede:"Scenario questions, from the first steps to internals and operations.",
domains:{"kafka":"Using Kafka","kin":"Architecture & internals","kop":"Configuration & operations"},
conceptCats:{"kafka":"Using Kafka","kin":"Architecture & internals","kop":"Configuration & operations"},
modules:[
{id:"overview",title:"Apache Kafka: the diary that a whole company reads",short:"Overview",
lede:"Kafka writes down what happened, in order, and lets everyone read it as often as they like. You start with the idea, then you open the lid: files, indexes, batches, copies and elections. At the end, you can configure a cluster and explain every setting.",
blocks:[
{facts:[["0","modules, from first steps to expert"],["0","step-by-step animations"],["0","practice questions"],["every","module ends with commands to type"]]},
{h:"Big ideas"},
{decoder:[["A log, not a queue","Reading doesn't delete anything. Each group remembers how far it has read."],["The partition is everything","Order, speed, copies and sharing of work: all of it happens per partition."],["Append only","Kafka only ever writes at the end. That's why simple disks are fast enough."],["The leader decides, the others copy","A message counts once all in-sync copies have it."],["Controllers look after the cluster","Their own small log knows every topic and every leader."],["Clients are clever","They batch, compress, choose the partition and find the right broker themselves."]]},
{h:"Your route"},{roadmap:true},
{cards:[{"h":"Builds on","c":"accent","p":"Containers, so that you can run it yourself, and Networking for the listeners."},{"h":"Certifications","c":"teal","li":["Confluent Certified Developer for Apache Kafka","Confluent Certified Administrator for Apache Kafka","Check the official site for the current exam format"]},{"h":"Practise","c":"blue","li":["Every module ends with commands to type","Take a segment file apart","Read the cluster's own metadata log","Reset a group and read everything again"]}]}
]},

{id:"kafka",title:"Kafka: topics, partitions and consumer groups",short:"Kafka basics",blurb:"The log, keys, offsets, rebalances and lag.",
lede:"A topic is split into partitions, and each partition is a file you can only append to. Order is guaranteed inside a partition, never across the whole topic. The partition count also limits how many consumers can share the work.",
tags:["topic","partition","offset","consumer group","lag","rebalance"],
analogy:{icon:"📚",t:"Diaries with bookmarks",p:"Each partition is a diary that's only ever written at the end. Each reading club (consumer group) keeps its own bookmark in every diary. Moving one club's bookmark doesn't affect any other club."},
blocks:[
{fig:{t:"From producer to consumer group",sub:"Topic payments, 4 partitions",steps:["The producer hashes the key: <code>murmur2(\"cust-48\") % 4</code> = partition 2. Every event of that customer lands there, in order, as long as the number of partitions stays the same.","Each record gets the next <b>offset</b> in its partition. Records stay until retention ends (7 days by default), whether or not anyone read them.","Group <b>fraud</b> has 2 consumers, so each gets 2 partitions. One partition is read by only one consumer of a group.","Group <b>ledger</b> has 1 consumer, so it reads all 4 partitions: the same records, with its own offsets. Adding a group never takes data from another one.","After processing, a consumer commits its next offset to the internal topic <code>__consumer_offsets</code>. <b>Lag</b> = end offset − committed offset: 1,007 − 1,002 = 5 records behind."],
svg:S=>S.svg(820,330,
S.box(15,125,130,70,"Producer","key: cust-48","node","1")+S.zone(200,15,290,300,"topic: payments","zn-blue","1 2")+
[0,1,2,3].map(p=>S.box(215,45+p*66,260,52,"partition "+p,p===2?"… 1004 · 1005 · 1006 | next: 1007":"… 876 · 877 · 878",p===2?"node-acc":"node",p===2?"1 2 3 4 5":"2 3 4")).join("")+
S.zone(560,15,245,135,"group: fraud","zn-teal","3 5")+S.box(575,45,215,42,"consumer A: p0, p1","","node-teal","3")+S.box(575,97,215,42,"consumer B: p2, p3","p2: committed 1002","node-teal","3 5")+
S.zone(560,180,245,135,"group: ledger","zn-vio","4")+S.box(575,215,215,62,"consumer C: p0–p3","alone, so it reads all four","node-vio","4")+
S.line([[145,160],[213,200]],"flow","1")+S.line([[475,71],[573,58]],"flow flow-teal","3")+S.line([[475,137],[573,76]],"flow flow-teal","3")+S.line([[475,203],[573,110]],"flow flow-teal","3 5")+S.line([[475,269],[573,128]],"flow flow-teal","3")+S.line([[492,290],[573,254]],"flow flow-vio","4")+S.txt(528,306,"all 4","t-xs","middle"),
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
S.box(550,20,255,75,"High watermark 1007","consumers read below it: up to 1006","node-gold","3")+S.box(550,120,255,75,"KRaft controller quorum","3 controllers · Raft log","node-vio","4")+S.box(550,220,255,75,"Duplicate check","(77, 15) already stored: skip","node-blue","5")+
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
qc:[{q:"RF=3, min.insync.replicas=2, acks=all. Two brokers holding the partition are down. What happens to writes?",o:["They succeed on one broker","They fail with NotEnoughReplicas until a replica returns","Kafka deletes the topic","They go to another topic"],a:1,e:"Kafka refuses the write instead of keeping a single copy."},{q:"A consumer commits its offset before processing, then crashes. Result?",o:["Records are processed twice","Those records are never processed","Kafka resends them","The producer retries"],a:1,e:"That's at-most-once delivery. Commit after the work is done."}]}
],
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
["High watermark","kafka","The first offset that not all in-sync replicas have yet. Consumers only read below it.",""],
["Idempotent producer","kafka","Adds a producer ID and sequence number so that retries don't create duplicates.","enable.idempotence=true"],
["Transactional producer","kafka","Writes to several partitions and commits offsets as one unit.","transactional.id=pay-1"],
["KRaft","kafka","Kafka's own Raft-based controller quorum. It replaced ZooKeeper.","process.roles=controller"],
["Log compaction","kafka","Keeps at least the latest value for every key.","cleanup.policy=compact"],
["Tombstone","kafka","A record with a null value that deletes its key in a compacted topic.",""],
["Share group","kafka","Queue-style consuming: several consumers share a partition and acknowledge each record.",""],
["Schema Registry","kafka","Stores message schemas and rejects changes that would break consumers.","BACKWARD compatibility"],
["Kafka Connect","kafka","Framework of ready-made connectors that move data in and out of Kafka.",""],
["Tiered storage","kafka","Keeps old segments in object storage such as S3, so brokers need less disk.","remote.storage.enable=true"]
],
bank:[
{d:"kafka",q:"Consumers are repeatedly removed from their group while processing large batches, and the same records come back. What should you change? Choose 2.",o:["Lower max.poll.records","Raise max.poll.interval.ms","Set acks=0","Reduce the replication factor"],a:[0,1],e:"The poll interval is being exceeded. Take less work per poll, or allow more time."},
{d:"kafka",q:"A topic has replication factor 3 and min.insync.replicas 2. One broker is restarted for patching. What do producers with acks=all notice?",o:["All writes fail","A brief leader change, then writes continue","Data loss","The topic becomes read-only"],a:1,e:"Two in-sync replicas are still available."},
{d:"kafka",q:"A keyed topic goes from 6 to 12 partitions. What is the risk?",o:["Old data is deleted","New records of a key may go to another partition, which breaks their order","Consumers stop for good","Compression stops working"],a:1,e:"hash % 6 and hash % 12 give different results. Old records aren't moved."},
{d:"kafka",q:"You need a topic that always holds the latest address of every customer. Which setting?",o:["cleanup.policy=compact","retention.ms=1000","acks=1","linger.ms=0"],a:0,e:"Compaction keeps the newest value per key."},
{d:"kafka",q:"What does the idempotent producer prevent?",o:["Duplicates caused by producer retries","Duplicates caused by a consumer crash","Slow consumers","Schema changes"],a:0,e:"The broker uses the producer ID and sequence number to drop repeated batches."},
{d:"kafka",q:"A payment consumer saves to PostgreSQL. How do you get an effectively-once result?",o:["Commit offsets first","Process at least once and make the database write idempotent, with a unique event ID","Use acks=all only","Use more partitions"],a:1,e:"Kafka transactions don't include PostgreSQL. A unique key makes repeats harmless."},
{d:"kafka",q:"What replaced ZooKeeper in Kafka 4?",o:["etcd","KRaft controllers","Consul","Redis Sentinel"],a:1,e:"Metadata is now a Raft-replicated Kafka log."},
{d:"kafka",q:"One partition has far more lag than the others. What is the likely cause?",o:["A hot key","Too many replicas","The wrong port","Compression"],a:0,e:"A very busy key sends most traffic to one partition. Consider a composite key."},
{d:"kafka",q:"A new consumer group starts and sees none of the existing records. Why?",o:["auto.offset.reset is latest by default","The topic is compacted","It needs a transaction ID","acks is wrong"],a:0,e:"Without committed offsets, the group starts at the end. Use earliest to read from the start."},
{d:"kafka",q:"Throughput is low and the producer sends many tiny requests. What helps most?",o:["Increase linger.ms and batch.size, and enable compression","acks=0","One partition","Shorter retention"],a:0,e:"Batching spreads network and disk overhead over many records."}
]
};
window.GUIDE.concepts.push(
["Zero-copy","kafka","Sending data from the page cache to the network without copying it through the application.","sendfile(2)"]
);
window.GUIDE.bank.push(
{d:"kafka",q:"A broker has 64 GB of memory. How should it be used?",o:["60 GB of Java heap","A modest heap (about 6 GB), leaving the rest as page cache","All of it for ZooKeeper","A RAM disk"],a:1,e:"Kafka serves reads from the operating system's page cache."}
);
})();
