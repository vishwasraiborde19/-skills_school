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
id:"redis-guide",title:"Redis Visual Study Guide",brand:"Redis Kit",mark:"RDS",
search:"A visual study guide to Redis. Learners watch step-by-step animations of data types, caching patterns, the event loop, hash tables and rehashing, compact encodings, the RESP protocol, RDB and AOF persistence, partial resync, Cluster gossip and failover, expiry and eviction. They calculate hash slots, read real defaults, run commands in a practice container and take scenario tests.",
railTitle:"Redis modules",conceptsTitle:"Redis A–Z",
conceptsLede:"Every key term in plain words, many with a command or a setting. Type a word or a problem.",
practiceTitle:"Redis practice test",practiceLede:"Scenario questions, from the first steps to internals and operations.",
domains:{"redis":"Using Redis","rin":"Architecture & internals","rop":"Configuration & operations"},
conceptCats:{"redis":"Using Redis","rin":"Architecture & internals","rop":"Configuration & operations"},
modules:[
{id:"overview",title:"Redis: the sticky notes that answer at once",short:"Overview",
lede:"Redis keeps everything in memory and answers in under a millisecond. You start with the data types, then you open the lid: the event loop, hash tables, packed lists, the wire protocol, snapshots, copies and the cluster. At the end, you can configure it and know what it forgets, and when.",
blocks:[
{facts:[["0","modules, from first steps to expert"],["0","step-by-step animations"],["0","practice questions"],["every","module ends with commands to type"]]},
{h:"Big ideas"},
{decoder:[["One command after the other","That makes each command atomic, and a slow one everybody's problem."],["The right data type does the work","Counters, queues, leaderboards: one command each."],["Small things are packed","A small hash is a compact list and saves a lot of memory."],["Memory is the limit","When it's full, the eviction policy decides."],["Saving is a choice","Snapshot, log, both or nothing at all."],["Copies come a little later","A confirmed write can still be lost in a failover."]]},
{h:"Your route"},{roadmap:true},
{cards:[{"h":"Builds on","c":"accent","p":"Nothing. Redis is the easiest of the four to start with."},{"h":"Where it's used","c":"teal","li":["Cache, sessions, rate limits","Queues and streams","Leaderboards and counters","Valkey is a fork with the same commands"]},{"h":"Practise","c":"blue","li":["Every module ends with commands to type","Speak the wire protocol by hand","Watch an encoding change","Fill the memory and see what goes"]}]}
]},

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
S.line("M150,170 C300,185 400,150 480,98","flow","1")+S.line([[120,110],[228,60]],"flow flow-gold","2")+S.line([[400,58],[428,58]],"flow flow-gold","2 3")+S.line([[600,58],[628,58]],"flow flow-vio","3")+S.line("M545,98 L545,203","flow flow-red","5")+S.line("M150,182 C260,196 400,186 460,203","flow flow-teal","4"),
"Redis Cluster slot routing with a MOVED redirect, gossip, and replica promotion")}},
{table:{head:["","RDB snapshot","AOF log"],rows:[["How","Forks a child process that writes the whole dataset","Appends every write to a file"],["You can lose","Minutes, since the last snapshot","About 1 second with <code>appendfsync everysec</code>"],["Restart","Fast","Slower, though its base file uses RDB format"],["Watch out","Copy-on-write can need much more memory during heavy writes","Grows until rewritten in the background"],["Best for","Backups, copies to a new replica","Data you want to keep"]]}},
{cards:[{h:"Sentinel",c:"violet",li:["Monitors one master and its replicas, and promotes one on failure","Run at least 3 Sentinels, on port 26379","High availability without splitting data"]},{h:"Cluster",c:"accent",li:["High availability and splitting in one","At least 3 masters, best with a replica each","Only database 0 (Valkey 9 allows more)","Multi-key commands need the same slot: use <code>{hash tags}</code>"]},{h:"On AWS",c:"teal",li:["<b>ElastiCache</b>: managed cache, Redis OSS or Valkey","<b>MemoryDB</b>: stores every write in a multi-AZ log, so it can be a main database","Serverless options scale for you"]}]}
],
remember:["RDB for backups, AOF for low data loss. Use both for data that matters.","Cluster: 16,384 slots, CRC16 of the key or of its {tag}.","Replication is asynchronous, so a failover can lose the latest writes."],
traps:["Planning memory without room for the snapshot's copy-on-write. Redis gets killed mid-save.","Putting <code>{tag}</code> on everything, so all the data lands in one slot."],
qc:[{q:"In Redis Cluster, MGET user:1 user:2 fails with CROSSSLOT. Fix?",o:["Use Sentinel","Use a shared hash tag, such as {team7}:user:1 and {team7}:user:2","Increase maxmemory","Turn on AOF"],a:1,e:"Only the text inside {} is hashed, so both keys share a slot."},{q:"You may lose at most about one second of data on a crash. Which setting?",o:["RDB every 15 minutes","AOF with appendfsync everysec","No persistence with a replica","allkeys-lru"],a:1,e:"The AOF is flushed to disk every second."}]}
],
concepts:[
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
["Hash tag","redis","Text in braces that alone decides the slot, keeping related keys together.","{user:1}:cart"]
],
bank:[
{d:"redis",q:"Redis returns OOM errors on writes, although it's only a cache. What is the cause?",o:["maxmemory-policy is noeviction","AOF is off","Too many replicas","The wrong port"],a:0,e:"Choose allkeys-lru or allkeys-lfu so that old keys make room."},
{d:"redis",q:"Latency spikes for all clients every few minutes. SLOWLOG shows KEYS session:*. What do you do?",o:["Use SCAN instead","Add a replica for writes","Increase the TTL","Enable AOF"],a:0,e:"KEYS walks the whole dataset and blocks everything. SCAN works in small steps."},
{d:"redis",q:"An app reads a missing product ID thousands of times, and each request reaches the database. What helps?",o:["Cache the \"not found\" answer with a short TTL","A longer TTL on real products","A bigger connection pool","Pub/Sub"],a:0,e:"That's cache penetration. A Bloom filter also works."},
{d:"redis",q:"You want high availability for a 5 GB dataset, without splitting it. Which is the simplest?",o:["Redis Cluster with 6 nodes","One master, replicas and 3 Sentinels","Two independent servers","RDB on a network disk"],a:1,e:"Sentinel fails over without sharding."},
{d:"redis",q:"In Redis Cluster, which keys are sure to share a slot?",o:["cart:7 and orders:7","{user:7}:cart and {user:7}:orders","user7cart and user7orders","Any two keys with the same TTL"],a:1,e:"Only the text inside the braces is hashed."},
{d:"redis",q:"After a failover, some confirmed writes are missing. Why?",o:["Replication is asynchronous","Slots were lost","The eviction policy","AOF is too slow"],a:0,e:"The master answers before its replicas have the write."},
{d:"redis",q:"Messages must survive while a worker is offline and be acknowledged after processing. Which feature?",o:["Pub/Sub","Streams with a consumer group","Strings","HyperLogLog"],a:1,e:"Streams store entries and track pending ones. Pub/Sub forgets at once."},
{d:"redis",q:"What is the right order when a product price changes?",o:["Delete the cache key, then update the database","Update the database, then delete the cache key","Only update the cache","Wait for the TTL only"],a:1,e:"Deleting first lets another request put the old price back before the update."},
{d:"redis",q:"Count unique visitors per day, roughly, for 50 million users with very little memory. Which type?",o:["Set","HyperLogLog","Sorted set","List"],a:1,e:"About 12 KB per counter with a 0.81% standard error."}
]
};
window.GUIDE.concepts.push(
["Listpack","redis","A compact block of memory for small collections. Larger ones switch to a full structure.","OBJECT ENCODING key"],
["RESP","redis","The simple text-based protocol that Redis clients use.","*1\\r\\n$4\\r\\nPING\\r\\n"]
);
window.GUIDE.bank.push(
{d:"redis",q:"Memory jumps after one field in millions of small sorted sets grows past 64 bytes. Why?",o:["Those keys switched from listpack to the encoding for large sets","AOF doubled","The TTL was removed","Cluster slots moved"],a:0,e:"Compact encodings only apply under the size limits. Check with OBJECT ENCODING."}
);
})();
