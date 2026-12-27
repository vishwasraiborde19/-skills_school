window.GUIDE={
id:"sysdesign-guide",title:"System Design Visual Study Guide",brand:"System Design Study Kit",mark:"SD",
search:"A visual study guide to system design for interviews and real architecture work. Learners follow animated diagrams of an interview framework, scaling web tiers, load balancing, caching, databases with replication and sharding, CAP and consistency, queues and event-driven design, rate limiting and resilience, and full case studies (URL shortener, news feed, chat). They use a capacity estimator and a consistent hashing ring simulator, browse a searchable glossary, and take practice tests.",
railTitle:"System design modules",
conceptsTitle:"System design concepts A–Z",
conceptsLede:"Building blocks, patterns and numbers every engineer should know, each with a real-world example. Search by problem, for example <b>hot key</b> or <b>duplicate payments</b>.",
practiceTitle:"System design practice test",
practiceLede:"Trade-off and scenario questions in the style of system design interviews at large tech companies.",
domains:{fund:"Fundamentals & estimation",scale:"Scaling & caching",data:"Data & consistency",async:"Messaging & reliability",case:"Case studies"},
modules:[
{id:"overview",title:"System design: trade-offs, made visible",short:"Overview",
lede:"System design is the craft of turning vague requirements into an architecture that is scalable, reliable and affordable. There's no single right answer, only trade-offs you can explain. This guide gives you the building blocks, the numbers, and a repeatable way to put them together.",
blocks:[
{facts:[["~45 min","typical interview; one framework fits all"],["9","modules with animated diagrams"],["3","worked case studies"],["38","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Everything is a trade-off","Consistency vs availability, latency vs cost, simplicity vs flexibility. Say what you're giving up."],["Start simple, then scale","One server and a database first. Add caches, replicas, queues and shards only when numbers demand them."],["Numbers drive design","A back-of-envelope estimate (QPS, storage, bandwidth) tells you which problems are real."],["Stateless services scale","Keep session data out of servers, so any server can handle any request and you can add more."],["Reads and writes differ","Most systems read far more than they write; cache and replicate for reads, queue and partition for writes."],["Design for failure","Every component fails eventually. Redundancy, timeouts, retries with idempotency, and graceful degradation."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"How to study",c:"accent",li:["Learn the building blocks (modules 4–13)","Practise the framework (module 3) on the case studies","Then design 10+ systems out loud, timed"]},{h:"Classic questions",c:"teal",li:["URL shortener, paste bin","News feed, chat, notifications","Rate limiter, web crawler, ride-hailing, video streaming"]},{h:"Pairs well with",c:"blue",p:"The AWS guide maps each building block here to a managed service: load balancer → ALB, cache → ElastiCache, queue → SQS, and so on."}]}
]},

{id:"framework",title:"A framework for any design question",short:"Framework",blurb:"Requirements → estimates → API → data → design → deep dive.",
lede:"Interviewers grade your process as much as your diagram. Use the same six steps every time, and always make the trade-offs explicit.",
tags:["requirements","estimation","API","data model","deep dive"],
analogy:{icon:"🧭",t:"Planning a road trip",p:"Before choosing a car you ask: how many people, how far, what budget? (requirements and estimates). Then plan the route (high-level design) and only then worry about tyre pressure (deep dives)."},
blocks:[
{fig:{t:"The six steps (≈45 minutes)",sub:"Spend time where the signal is",steps:["Clarify requirements (5 min): functional (what it does) and non-functional (scale, latency, availability, consistency). Agree on scope.","Estimate (5 min): users, QPS (average and peak), storage, bandwidth. Identify read- vs write-heavy.","Define the API (5 min): the key endpoints or events, with inputs and outputs.","Data model (5 min): entities, access patterns, choice of storage (SQL, key-value, document, blob).","High-level design (10 min): clients, load balancer, services, caches, databases, queues. Walk one request end to end.","Deep dive and trade-offs (15 min): bottlenecks, scaling, failure modes, consistency; what you'd monitor."],
svg:S=>{const R=[["1 Requirements","functional ·\nnon-functional","node-acc"],["2 Estimates","QPS · storage ·\nbandwidth","node-gold"],["3 API","endpoints ·\nrequests","node-blue"],["4 Data model","entities ·\naccess patterns","node-vio"],["5 High-level","boxes + arrows\nend-to-end flow","node-teal"],["6 Deep dive","bottlenecks ·\nfailures · trade-offs","node-red"]];let o="";
R.forEach((r,i)=>{const x=20+(i%3)*270,y=i<3?40:170;o+=S.box(x,y,240,80,r[0],r[1],r[2],String(i+1));});
o+=S.line([[260,80],[288,80]],"flow","2")+S.line([[530,80],[558,80]],"flow","3")+S.line("M680,120 C680,150 140,140 140,168","flow","4")+S.line([[260,210],[288,210]],"flow","5")+S.line([[530,210],[558,210]],"flow","6");
return S.svg(820,270,o,"Six steps: requirements, estimates, API, data model, high-level design, deep dive");}}},
{widget:{t:"Capacity estimator",sub:"Back-of-envelope numbers for any service. Change the inputs and watch the design implications.",
html:`<div class="wg-row"><label>Daily active users <input id="ceU" type="number" value="10000000" min="1" style="width:130px"></label><label>Actions / user / day <input id="ceA" type="number" value="20" min="1" style="width:80px"></label><label>Read : write <input id="ceR" type="number" value="10" min="1" style="width:70px"> : 1</label></div><div class="wg-row"><label>Bytes per write <input id="ceB" type="number" value="1000" min="1" style="width:100px"></label><label>Peak factor × <input id="ceP" type="number" value="3" min="1" style="width:60px"></label><label>Retention (years) <input id="ceY" type="number" value="5" min="1" style="width:60px"></label></div><div class="out" id="ceOut"></div>`,
init(root,{$,$$}){const f=n=>n>=1e12?(n/1e12).toFixed(1)+" T":n>=1e9?(n/1e9).toFixed(1)+" G":n>=1e6?(n/1e6).toFixed(1)+" M":n>=1e3?(n/1e3).toFixed(1)+" K":n.toFixed(n<10?1:0);
const draw=()=>{const U=+$("#ceU",root).value,A=+$("#ceA",root).value,R=+$("#ceR",root).value,B=+$("#ceB",root).value,P=+$("#ceP",root).value,Y=+$("#ceY",root).value;
const req=U*A/86400,w=req/(R+1),r=req-w,peak=req*P,stor=w*86400*365*Y*B,bw=(r+w)*B;
const notes=[];if(peak>50000)notes.push("Peak above ~50K QPS: many stateless app servers behind load balancers, plus a cache tier.");if(r/Math.max(w,1e-9)>=5)notes.push("Read-heavy: cache hot data, add read replicas or a CDN.");if(w*P>10000)notes.push("Write peak above ~10K/s: partition (shard) the database and buffer writes with a queue.");if(stor>10e12)notes.push("Over 10 TB stored: shard the data, tier cold data to object storage.");if(!notes.length)notes.push("A single primary database with a replica and a few app servers is likely enough. Keep it simple.");
$("#ceOut",root).innerHTML=`<b>Average QPS</b> ${f(req)}/s (reads ${f(r)}, writes ${f(w)}) · <b>Peak</b> ${f(peak)}/s<br><b>New data</b> ${f(w*86400*B)}B/day · <b>Total storage</b> ${f(stor)}B over ${Y} yr (×3 with replication: ${f(stor*3)}B)<br><b>Bandwidth</b> ~${f(bw)}B/s average<br><br>${notes.map(n=>"• "+n).join("<br>")}<br><span class="t-mut" style="font-size:13px">Rule of thumb: 1 day ≈ 86,400 s ≈ 10⁵ s, so 1M requests/day ≈ 12/s.</span>`;};
$$("input",root).forEach(i=>i.addEventListener("input",draw));draw();}}},
{table:{head:["Numbers worth memorizing","Approx."],rows:[["L1 cache / main memory reference","1 ns / 100 ns"],["Read 1 MB sequentially from memory","~3 µs"],["SSD random read","~16–100 µs"],["Round trip within a data centre","~0.5 ms"],["Read 1 MB from SSD / network (1 Gbps)","~50 µs / ~10 ms"],["Disk seek (HDD)","~2–10 ms"],["Round trip US ↔ Europe","~80–150 ms"],["Availability 99.9% / 99.99%","8.8 h / 53 min downtime per year"]]}}
],
remember:["Clarify before designing; write down the non-functional requirements.","1M requests/day ≈ 12 QPS; peak ≈ 2–5× average.","Walk one request end-to-end, then go deep where the bottleneck is."],
traps:["Jumping straight to microservices and Kafka for a 100-QPS problem.","Never stating trade-offs or alternatives."],
qc:[{q:"100 million requests per day is roughly how many per second on average?",o:["~120","~1,200","~12,000","~120,000"],a:1,e:"100M / 86,400 ≈ 1,157 per second."},{q:"Which is a non-functional requirement?",o:["Users can post a photo","Feed loads in under 200 ms at p99","Users can follow others","Users can like posts"],a:1,e:"Latency, availability, durability and scale are non-functional."}]},

{id:"scaling",title:"Scaling the web tier",short:"Scaling",blurb:"Vertical vs horizontal, load balancers, stateless services, CDN.",
lede:"Most systems evolve the same way: one server, then a separate database, then many stateless app servers behind a load balancer, with a CDN in front for static content.",
tags:["load balancer","horizontal scaling","stateless","CDN","DNS"],
analogy:{icon:"🏪",t:"Opening more checkout lanes",p:"Buying a faster cashier (vertical scaling) only goes so far. Opening more lanes (horizontal scaling) with a greeter directing customers (load balancer) scales much further, as long as any cashier can serve any customer (stateless)."},
blocks:[
{fig:{t:"A horizontally scaled web application",sub:"The architecture behind most production sites",steps:["DNS (with health-checked, latency-based routing) sends the user to the nearest region.","A CDN serves images, JS and CSS from edge locations near the user. Only dynamic requests go on.","The load balancer spreads requests across healthy app servers (round robin, least connections) and terminates TLS.","App servers are stateless: sessions live in a shared cache (Redis), so any server can handle any request, and autoscaling can add or remove servers freely.","Servers read from a cache first and fall back to the database; writes go to the primary database."],
svg:S=>S.svg(820,330,
S.box(20,140,100,56,"Users","browser / app","node-ghost","1 2")+
S.box(150,40,120,50,"DNS","geo / latency","node-vio","1")+
S.box(150,240,120,56,"CDN edge","static assets","node-gold","2")+
S.box(310,140,130,60,"Load balancer","TLS · health checks","node-acc","3")+
S.zone(480,40,140,260,"Auto-scaling app tier","zn-teal","4")+
[0,1,2].map(i=>S.box(500,70+i*72,100,52,"app "+(i+1),"stateless","node-teal","4")).join("")+
S.box(660,40,140,56,"Session / cache","Redis","node-red","4 5")+
S.box(660,150,140,56,"Primary DB","writes","node-blue","5")+
S.box(660,250,140,50,"Read replica","reads","node-blue","5")+
S.line("M70,140 C70,70 110,65 148,65","flow flow-vio","1")+S.line("M70,196 C70,260 110,268 148,268","flow flow-gold","2")+
S.line([[120,168],[308,170]],"flow","3")+
S.line("M440,160 C460,160 470,96 498,96","flow flow-teal","3")+S.line([[440,170],[498,168]],"flow flow-teal","3")+S.line("M440,180 C460,180 470,240 498,240","flow flow-teal","3")+
S.line("M600,96 C630,96 630,68 658,68","flow flow-red","4")+S.line([[600,170],[658,178]],"flow flow-blue","5")+S.line("M600,240 C630,240 630,275 658,275","flow flow-blue","5")+
S.pk("M120,168 L308,170 L440,170 L498,168",2,"pkt","3"),
"DNS and CDN in front of a load balancer distributing to stateless app servers backed by cache and databases")}},
{table:{head:["","Vertical scaling (scale up)","Horizontal scaling (scale out)"],rows:[["How","Bigger machine: more CPU/RAM","More machines behind a load balancer"],["Limit","Hardware ceiling; one point of failure","Nearly unlimited; needs stateless design"],["Complexity","Simple","Load balancing, distributed state"],["Good first step for","Databases, early-stage apps","Web/app tiers, workers"]]}},
{cards:[{h:"Load balancing algorithms",c:"accent",li:["Round robin / weighted","Least connections / least response time","IP hash or consistent hashing (stickiness)","L4 (TCP, fast) vs L7 (HTTP, path routing)"]},{h:"CDN",c:"gold",li:["Caches static (and some dynamic) content at the edge","Cuts latency and origin load","Cache-Control headers and versioned file names for invalidation"]},{h:"Stateless rule",c:"teal",p:"No local sessions, uploads or caches that matter. Put state in shared stores (Redis, DB, S3) so servers are disposable."}]}
],
remember:["Scale out stateless app servers behind a load balancer.","CDN for static assets; cache for hot data; replicas for reads.","Health checks let the LB route around failed servers."],
traps:["Sticky sessions as a crutch: uneven load and lost sessions when a server dies.","Forgetting the load balancer itself must be redundant."],
qc:[{q:"Why must app servers be stateless to autoscale well?",o:["Stateless servers are faster","Any server can handle any request, so servers can be added or removed without losing user data","It's required by HTTP","To avoid using a database"],a:1,e:"State in shared stores makes servers interchangeable."},{q:"What reduces latency for users worldwide loading images and JavaScript?",o:["Bigger database","CDN","More replicas","Sharding"],a:1,e:"A CDN serves static content from edge locations near users."}]},

{id:"caching",title:"Caching",short:"Caching",blurb:"Where to cache, patterns, eviction, invalidation, pitfalls.",
lede:"A cache keeps hot data in fast memory so most requests never touch the database. It's the cheapest big performance win, and the source of the hardest bugs: stale data.",
tags:["cache-aside","write-through","TTL","LRU","thundering herd"],
analogy:{icon:"📝",t:"A sticky note on your monitor",p:"Instead of opening the filing cabinet (database) every time someone asks for a phone number, you keep the popular ones on a sticky note (cache). Fast, but if the number changes and you forget to update the note, you give out the wrong one."},
blocks:[
{fig:{t:"Cache-aside (lazy loading)",sub:"The most common pattern: GET /product/42",steps:["The app checks the cache for product:42.","Cache hit: return it in about a millisecond. The database isn't touched. (Aim for a 90%+ hit ratio.)","Cache miss: read from the database (~10 ms+).","Write the result into the cache with a TTL (e.g. 10 minutes), then return it.","On update: write to the database, then DELETE the cache key, so the next read reloads fresh data."],
svg:S=>S.svg(820,280,
S.box(20,110,140,60,"App server","GET product 42","node-acc","1 3 5")+
S.box(300,30,180,70,"Cache (Redis)","product:42\nTTL 600 s","node-red","1 2 4 5")+
S.box(300,190,180,70,"Database","source of truth","node-blue","3 5")+
S.box(600,110,200,60,"Client","~1 ms on hit","node-ghost","2")+
S.line("M160,125 C220,110 240,70 298,65","flow flow-red","1")+S.lab(230,82,"GET",1,1)+
S.line("M480,65 C560,70 560,120 598,130","flow flow-teal","2")+S.lab(560,90,"hit ✓",2,2)+
S.line("M160,155 C220,170 240,220 298,225","flow flow-blue","3")+S.lab(230,206,"miss → read",3,3)+
S.line("M390,190 L390,102","flow flow-gold","4")+S.lab(415,146,"SET + TTL",4,4)+
S.raw(S.txt(390,276,"update: write DB, then DEL product:42","t-s t-red"),"5")+S.lab(250,140,"",5,5),
"Cache-aside: check the cache, on miss read the database and populate the cache; on update invalidate the key")}},
{table:{head:["Pattern","How","Trade-off"],rows:[["Cache-aside","App reads cache, falls back to DB, populates cache","Simple; first read is slow; possible staleness"],["Read-through","Cache library loads from DB itself","Cleaner app code"],["Write-through","Write to cache and DB together","Fresh cache; slower writes"],["Write-behind","Write to cache; flush to DB later","Fast writes; risk of loss"],["Write-around","Write only to DB","Cache only holds what's read"]]}},
{cards:[{h:"Eviction",c:"accent",li:["LRU: least recently used (most common)","LFU: least frequently used","TTL: expire after a time","Size cap with maxmemory policy"]},{h:"Pitfalls",c:"red",li:["<b>Thundering herd / stampede</b>: a hot key expires and thousands hit the DB. Fix: request coalescing, locks, early refresh, jittered TTLs","<b>Hot key</b>: one key overloads a shard. Fix: replicate it, local in-process cache","<b>Stale data</b>: invalidate on write, short TTLs"]},{h:"Cache layers",c:"teal",li:["Browser and CDN","API gateway / reverse proxy","In-process (fast, per server)","Distributed (Redis, Memcached)","Database buffer cache"]}]}
],
remember:["Cache-aside: read cache → miss → DB → set with TTL; on write, invalidate.","Measure the hit ratio; it decides how much the cache helps.","Protect against stampedes with coalescing and jittered TTLs."],
traps:["Caching without a TTL or invalidation plan.","Updating the cache before the DB write succeeds."],
qc:[{q:"A popular cached item expires and 10,000 requests hit the database at once. What is this called?",o:["Cache hit","Thundering herd / cache stampede","Write-behind","Sharding"],a:1,e:"Mitigate with request coalescing, locking, early refresh or jittered TTLs."},{q:"With cache-aside, what's the safest action after updating a record in the database?",o:["Do nothing","Delete (invalidate) the cache key so the next read reloads it","Increase TTL","Flush the whole cache"],a:1,e:"Invalidation avoids serving stale data without a cache-wide flush."}]},

{id:"databases",title:"Databases: choosing, replicating, sharding",short:"Databases",blurb:"SQL vs NoSQL, indexes, replication, partitioning.",
lede:"Pick storage by access pattern, then scale it in a predictable order: indexes, caching, read replicas, and finally sharding when one primary can't take the writes or hold the data.",
tags:["SQL","NoSQL","index","replication","sharding","consistent hashing"],
analogy:{icon:"📚",t:"A growing library",p:"First you add a catalogue (index). Then photocopies of popular books in several reading rooms (replicas). When one building can't hold everything, you split the collection across buildings by author A–M and N–Z (shards)."},
blocks:[
{fig:{t:"Replication and sharding together",sub:"A users database at 50K writes/s",steps:["A router (or the app with a shard map) hashes user_id to pick the shard. Each shard owns a slice of users.","Each shard has one primary that accepts writes.","Writes replicate to read replicas, asynchronously (fast, may lag) or synchronously (safer, slower).","Reads that can tolerate slight staleness go to replicas; read-your-own-writes go to the primary.","If a primary fails, a replica is promoted (failover). Cross-shard queries and joins become expensive, so choose the shard key carefully."],
svg:S=>S.svg(820,328,
S.box(20,125,130,60,"App","user_id = 8812","node-ghost","1")+
S.box(190,125,140,60,"Shard router","hash(user_id) % 3","node-acc","1")+
[0,1,2].map(i=>{const y=20+i*100;return S.zone(380,y,420,84,"Shard "+(i+1)+(i===0?"  (users A)":i===1?"  (users B)":"  (users C)"),"zn-blue","2")+S.box(400,y+24,130,48,"primary","writes",i===1?"node-acc":"node-blue","2 5")+S.box(560,y+24,105,48,"replica","reads","node-teal","3 4")+S.box(680,y+24,105,48,"replica","reads","node-teal","3 4");}).join("")+
S.line([[150,155],[188,155]],"flow","1")+S.line("M330,145 C350,145 360,68 398,68","flow","1")+S.line([[330,155],[398,168]],"flow flow-gold","2")+S.line("M330,165 C350,165 360,268 398,268","flow","1")+
S.line([[530,168],[558,168]],"flow flow-teal","3")+S.line("M530,150 C570,126 650,126 690,143","flow flow-teal","3")+S.lab(610,120,"async replication",3,3)+
S.lab(355,140,"",1,1)+S.raw(S.txt(590,320,"failover: promote a replica if a primary dies","t-xs t-red"),"5"),
"A router hashes the key to one of three shards, each with a primary and read replicas")}},
{widget:{t:"Consistent hashing ring",sub:"Add or remove a server and compare how many keys move versus simple hash % N.",
html:`<div class="wg-row"><button class="btn" type="button" id="chAdd">+ Add server</button><button class="btn ghost" type="button" id="chRem">− Remove server</button><label><input type="checkbox" id="chV" style="width:18px;height:18px;accent-color:var(--accent)"> Virtual nodes (×20)</label></div><div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center"><svg id="chSvg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="Hash ring with servers and keys"></svg><div class="out" id="chOut" style="flex:1;min-width:240px"></div></div>`,
init(root,{$}){const h=s=>{let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0;}x^=x>>>15;x=Math.imul(x,2246822507)>>>0;x^=x>>>13;return x>>>0;};
const KEYS=[...Array(120)].map((_,i)=>"user:"+(i*7919+13));const C=["var(--accent)","var(--teal)","var(--violet)","var(--blue)","var(--gold)","var(--red)","#888","#3a9","#c6a"];
let n=4,prev=null;
const ring=k=>{const pts=[];for(let s=0;s<k;s++){const v=$("#chV",root).checked?20:1;for(let j=0;j<v;j++)pts.push([h("S"+s+"#"+j)%3600/10,s]);}return pts.sort((a,b)=>a[0]-b[0]);};
const owner=(pts,key)=>{const a=h(key)%3600/10;for(const p of pts)if(p[0]>=a)return p[1];return pts[0][1];};
const assign=k=>{const pts=ring(k);return{pts,ch:KEYS.map(x=>owner(pts,x)),md:KEYS.map(x=>h(x)%k)};};
const xy=(deg,r)=>[150+r*Math.sin(deg*Math.PI/180),150-r*Math.cos(deg*Math.PI/180)];
const draw=()=>{const cur=assign(n);let o='<circle cx="150" cy="150" r="120" fill="none" stroke="var(--line)" stroke-width="6"/>';
KEYS.forEach((k,i)=>{const [x,y]=xy(h(k)%3600/10,104);o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${C[cur.ch[i]%C.length]}"/>`;});
cur.pts.forEach(p=>{const [x,y]=xy(p[0],120);o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${$("#chV",root).checked?4:8}" fill="${C[p[1]%C.length]}" stroke="var(--surface)" stroke-width="2"/>`;});
o+=`<text x="150" y="146" text-anchor="middle" font-weight="800" font-size="20" fill="var(--ink)">${n} servers</text><text x="150" y="168" text-anchor="middle" font-size="12" fill="var(--muted)">${KEYS.length} keys</text>`;
$("#chSvg",root).innerHTML=o;
const counts=[...Array(n)].map((_,s)=>cur.ch.filter(v=>v===s).length);const mx=Math.max(...counts),mn=Math.min(...counts);
let msg=`<b>Keys per server</b> (consistent hashing): ${counts.join(" · ")}<br><span class="t-mut">Max/min spread ${mx}/${mn}${$("#chV",root).checked?" (virtual nodes smooth the load)":" (turn on virtual nodes to even it out)"}</span>`;
if(prev&&prev.n!==n){const mCh=cur.ch.filter((v,i)=>v!==prev.ch[i]).length,mMd=cur.md.filter((v,i)=>v!==prev.md[i]).length;
msg+=`<br><br>Changed ${prev.n} → ${n} servers:<br><span class="pill ok">consistent hashing moved ${mCh} keys (${Math.round(mCh/KEYS.length*100)}%)</span><br><span class="pill bad" style="margin-top:6px">hash % N would move ${mMd} keys (${Math.round(mMd/KEYS.length*100)}%)</span><br><span class="t-mut">Ideal is about 1/N of the keys.</span>`;}
$("#chOut",root).innerHTML=msg;};
const change=d=>{const old=assign(n);const nn=Math.min(9,Math.max(2,n+d));if(nn===n)return;prev={n,ch:old.ch,md:old.md};n=nn;draw();};
$("#chAdd",root).addEventListener("click",()=>change(1));$("#chRem",root).addEventListener("click",()=>change(-1));$("#chV",root).addEventListener("change",()=>{prev=null;draw();});draw();}}},
{table:{head:["Store","Model","Great for","Examples"],rows:[["Relational (SQL)","Tables, joins, ACID transactions","Orders, payments, anything relational","PostgreSQL, MySQL, Aurora"],["Key-value","get/put by key","Sessions, carts, caches, very high scale","DynamoDB, Redis"],["Document","JSON documents","Flexible schemas, catalogs","MongoDB, Firestore"],["Wide-column","Partition key + sorted columns","Time series, huge write volumes","Cassandra, Bigtable"],["Search","Inverted index","Full-text search, logs","Elasticsearch/OpenSearch"],["Object / blob","Files by key","Images, video, backups","S3, GCS"],["Graph","Nodes and edges","Social graphs, recommendations","Neo4j, Neptune"]]}},
{cards:[{h:"Indexes",c:"accent",p:"An index (usually a B-tree) turns a full table scan into a quick lookup. Index the columns you filter and sort on; each index slows writes slightly and uses storage."},{h:"Choosing a shard key",c:"gold",li:["High cardinality, evenly distributed (user_id)","Matches the main access pattern (queries hit one shard)","Avoid hot keys (celebrity accounts, today's date)"]},{h:"Partitioning styles",c:"blue",li:["Range (A–M, N–Z): range scans, risk of hotspots","Hash: even spread, no range scans","Consistent hashing: minimal movement when nodes change","Directory/lookup: flexible, extra hop"]}]}
],
remember:["Order of scaling: index → cache → read replicas → shard.","Replication = copies for reads and failover; sharding = split data for write scale and size.","Consistent hashing moves only ~1/N of keys when nodes change."],
traps:["Sharding too early: cross-shard joins and transactions get hard.","Reading from an async replica right after a write (replication lag)."],
qc:[{q:"Your database's CPU is maxed by reads; writes are low. Best next step?",o:["Shard by user","Add read replicas and/or a cache","Switch to a graph DB","Vertical scale the load balancer"],a:1,e:"Read replicas and caching offload reads cheaply."},{q:"Why prefer consistent hashing over hash(key) % N for distributing keys across cache nodes?",o:["It's cryptographically secure","Adding or removing a node remaps only about 1/N of keys, instead of nearly all","It sorts keys","It needs no hashing"],a:1,e:"With % N, changing N remaps most keys, causing mass cache misses."}]},

{id:"consistency",title:"CAP, consistency and transactions",short:"Consistency",blurb:"CAP/PACELC, strong vs eventual, quorums, ACID vs BASE.",
lede:"When data lives on several machines, the network can split them. You then choose: keep answering (available, maybe stale) or refuse until the copies agree (consistent). Different parts of one system can choose differently.",
tags:["CAP","PACELC","eventual consistency","quorum","ACID"],
analogy:{icon:"📞",t:"Two bank branches that lose their phone line",p:"A customer withdraws money at branch A while A can't reach B. Either A refuses (consistent but unavailable) or allows it and reconciles later (available but possibly inconsistent: an overdraft)."},
blocks:[
{fig:{t:"A network partition forces a choice",sub:"Two replicas of a counter, link broken",steps:["Normally, a write to replica A is copied to replica B; both show balance = 100.","The network between them breaks (a partition). Partitions will happen in distributed systems, so P isn't optional.","CP choice: A refuses writes (or B refuses reads) it can't confirm with a quorum. Correct, but some requests fail. Banking ledgers, inventory, leader election.","AP choice: both keep serving. Users see different values for a while, and conflicts are resolved later (last-write-wins, CRDTs, merges). Social feeds, likes, shopping carts.","PACELC adds: Else (no partition) you still trade Latency against Consistency, e.g. synchronous vs asynchronous replication."],
svg:S=>S.svg(820,290,
S.box(40,90,180,80,"Replica A","balance = 100\n→ write −30","node-blue","1 2 3 4")+
S.box(600,90,180,80,"Replica B","balance = 100","node-blue","1 2 3 4")+
S.line([[220,120],[598,120]],"flow flow-teal","1")+S.lab(410,104,"replicate",1,1)+
S.raw(S.txt(410,150,"✕  network partition  ✕","t-m t-red","middle"),"2")+
S.box(40,200,340,70,"CP: refuse until quorum","\"503, try again\"  ·  always correct","node-red","3")+
S.box(440,200,340,70,"AP: keep serving","A: 70, B: 100 for a while  ·  reconcile later","node-gold","4")+
S.raw(S.txt(410,40,"PACELC: if Partition → A or C;  Else → Latency or Consistency","t-s t-mono","middle"),"5"),
"Two replicas separated by a partition must choose consistency (refuse) or availability (diverge)")}},
{table:{head:["Consistency level","What readers see","Example"],rows:[["Strong / linearizable","Always the latest write","Bank balance, Spanner, single-leader sync reads"],["Read-your-writes","You see your own updates immediately","Profile edits"],["Monotonic reads","Never go back in time","Comment threads"],["Causal","Effects after causes","Replies after posts"],["Eventual","Converges if writes stop","Like counts, DNS, view counters"]]}},
{cards:[{h:"Quorums (N, W, R)",c:"accent",p:"With N replicas, writes wait for W acks and reads query R replicas. If <b>W + R &gt; N</b>, every read overlaps the latest write. N=3, W=2, R=2 is a common balance (Dynamo-style stores)."},{h:"ACID vs BASE",c:"blue",li:["<b>ACID</b>: Atomic, Consistent, Isolated, Durable (relational transactions)","<b>BASE</b>: Basically Available, Soft state, Eventually consistent (many NoSQL stores)"]},{h:"Distributed transactions",c:"violet",li:["Two-phase commit: atomic but blocking and slow","<b>Saga</b>: a chain of local transactions with compensating actions (refund if shipping fails)","Outbox pattern: write the DB row and the event atomically"]}]}
],
remember:["During a partition, choose consistency or availability; outside one, latency vs consistency.","W + R > N gives strongly consistent quorum reads.","Use sagas, not 2PC, across microservices."],
traps:["Saying a system is \"CA\": distributed systems can't opt out of partitions.","Using eventual consistency for money or inventory without compensations."],
qc:[{q:"N = 3 replicas. Which W/R guarantees reads see the latest acknowledged write?",o:["W=1, R=1","W=2, R=2","W=1, R=2","W=0, R=3"],a:1,e:"W + R = 4 > 3, so read and write sets overlap."},{q:"An order service charges a card, then the shipping service fails. What pattern undoes the charge?",o:["Two-phase commit","Saga with a compensating refund","Cache invalidation","Sharding"],a:1,e:"Sagas pair each step with a compensating action."}]},

{id:"messaging",title:"Queues, streams and event-driven design",short:"Messaging",blurb:"Decoupling, pub/sub, Kafka vs queues, idempotency.",
lede:"Queues let a fast producer hand work to slower consumers without waiting, absorb traffic spikes, and keep working when a downstream service is down. Event streams let many services react to the same facts.",
tags:["message queue","pub/sub","Kafka","DLQ","idempotency","outbox"],
analogy:{icon:"🎫",t:"A restaurant ticket rail",p:"Waiters (producers) clip orders on the rail (queue) and go back to customers. Cooks (consumers) take tickets at their own pace. A rush hour just makes the rail longer; nobody is turned away."},
blocks:[
{fig:{t:"Order placed: synchronous core, asynchronous side effects",sub:"E-commerce checkout at peak",steps:["The API validates and writes the order to the database, and in the same transaction writes an OrderPlaced row to an outbox table.","A relay publishes outbox rows to an event stream/topic (Kafka, SNS, EventBridge). The user gets a response immediately.","Each interested service has its own queue/consumer group: email, inventory, analytics. They scale and fail independently.","Consumers process at-least-once, so handlers are idempotent: processing the same event twice has no extra effect (dedupe by event ID).","Messages that keep failing go to a dead-letter queue (DLQ) for inspection, instead of blocking the line."],
svg:S=>S.svg(820,310,
S.box(20,120,120,60,"Checkout API","POST /orders","node-acc","1")+
S.box(180,40,150,60,"Orders DB","order row","node-blue","1")+
S.box(180,200,150,60,"Outbox table","OrderPlaced #e91","node-gold","1 2")+
S.box(380,120,150,60,"Event stream","topic: orders","node-vio","2 3")+
S.box(590,30,210,56,"Email service","queue · idempotent","node-teal","3 4")+
S.box(590,120,210,56,"Inventory service","consumer group","node-teal","3 4")+
S.box(590,210,210,56,"Analytics","stream processing","node-teal","3")+
S.box(380,240,150,50,"DLQ","poison messages","node-red","5")+
S.line("M140,140 C160,140 160,70 178,70","flow flow-blue","1")+S.line("M140,160 C160,160 160,230 178,230","flow flow-gold","1")+S.lab(160,100,"one txn",1,1)+
S.line("M330,230 C360,230 360,160 378,160","flow flow-vio","2")+S.lab(355,200,"relay",2,2)+
S.line("M530,140 C560,140 560,58 588,58","flow flow-teal","3")+S.line([[530,150],[588,148]],"flow flow-teal","3")+S.line("M530,160 C560,160 560,238 588,238","flow flow-teal","3")+
S.line("M590,165 C560,200 560,260 532,265","flow flow-red","5")+
S.raw(S.txt(695,104,"seen e91? skip","t-xs t-acc","middle"),"4")+
S.pk("M530,150 L588,148",1.2,"pkt","3"),
"Checkout writes order and outbox in one transaction, a relay publishes to a stream, services consume idempotently, failures go to a DLQ")}},
{table:{head:["","Message queue (SQS, RabbitMQ)","Log / stream (Kafka, Kinesis)"],rows:[["Consumption","Each message handled by one consumer, then deleted","Many consumer groups read the same retained log"],["Ordering","Best effort (FIFO queues optional)","Ordered within a partition"],["Replay","No","Yes, rewind offsets"],["Best for","Background jobs, work distribution","Event sourcing, analytics, fan-out at scale"]]}},
{cards:[{h:"Delivery guarantees",c:"accent",li:["At-most-once: may lose messages","<b>At-least-once</b>: may duplicate (most common)","Exactly-once: really \"effectively once\" = at-least-once + idempotency"]},{h:"Idempotency keys",c:"teal",p:"Clients send a unique key (e.g. per payment attempt). The server stores results by key and returns the stored result on retries, so double-clicks and retries never double-charge."},{h:"Back-pressure",c:"red",p:"Watch queue depth and age. Autoscale consumers on lag, and shed or delay non-critical work when queues grow too fast."}]}
],
remember:["Queues decouple, buffer spikes and isolate failures.","Assume at-least-once delivery; make consumers idempotent.","Outbox pattern: DB change and event published reliably together."],
traps:["Writing to the DB and publishing an event as two separate steps (one can fail).","No DLQ: one poison message blocks or loops forever."],
qc:[{q:"A payment request is retried after a timeout and the customer is charged twice. What prevents this?",o:["A bigger timeout","An idempotency key checked by the payment service","A CDN","Read replicas"],a:1,e:"The server recognizes the repeated key and returns the original result."},{q:"Analytics, fraud and email services all need every order event, and analytics may need to replay last week's events. Best fit?",o:["A single work queue","A durable log/stream like Kafka with separate consumer groups","Cron jobs","A cache"],a:1,e:"Streams retain events and let many consumer groups read independently, including replays."}]},

{id:"reliability",title:"Reliability and resilience",short:"Reliability",blurb:"Redundancy, timeouts, retries, circuit breakers, rate limiting, observability.",
lede:"Reliable systems assume failure. They remove single points of failure, bound how long they wait, retry carefully, stop calling broken dependencies, and limit how much any one client can ask for.",
tags:["SLO","rate limiting","circuit breaker","retry","bulkhead","multi-AZ"],
analogy:{icon:"⚡",t:"Fuses in a house",p:"A circuit breaker trips when a device misbehaves so the whole house doesn't burn down. Rate limits are the maximum load each socket allows. Redundancy is having a second power line."},
blocks:[
{fig:{t:"Resilience patterns around one dependency",sub:"Checkout calling a slow recommendations service",steps:["The API gateway rate-limits each client with a token bucket (e.g. 100 requests/min, bursts allowed). Excess gets HTTP 429.","Calls to dependencies have timeouts (e.g. 300 ms). Never wait forever.","Retries use exponential backoff with jitter, and only for idempotent or keyed requests.","A circuit breaker opens after repeated failures: calls fail fast for a cool-down, then a few trial calls (half-open) test recovery.","Graceful degradation: when recommendations are unavailable, checkout still works and shows a default list. Bulkheads keep this dependency from using all threads."],
svg:S=>S.svg(820,290,
S.box(20,110,120,60,"Clients","","node-ghost","1")+
S.box(170,100,150,80,"API gateway","token bucket\n100/min → 429","node-acc","1")+
S.box(360,100,150,80,"Checkout","timeout 300 ms\nretry + jitter","node-teal","2 3 5")+
S.box(560,100,110,80,"Circuit\nbreaker","closed → open\n→ half-open","node-red","4")+
S.box(700,100,100,80,"Recs\nservice","slow / down","node-ghost","2 4")+
S.box(360,220,150,56,"Fallback","default list","node-gold","5")+
S.box(170,220,150,56,"Payments","separate pool\n(bulkhead)","node-blue","5")+
S.line([[140,140],[168,140]],"flow","1")+S.line([[320,140],[358,140]],"flow","2")+S.line([[510,140],[558,140]],"flow flow-red","4")+S.line([[670,140],[698,140]],"flow flow-red","2")+
S.line("M435,180 L435,218","flow flow-gold","5")+S.line("M360,165 C330,190 320,220 322,240","flow flow-blue","5")+
S.raw(S.txt(470,40,"backoff: 100 ms → 200 → 400 (+ random jitter)","t-s t-mono","middle"),"3")+S.lab(540,190,"open: fail fast",4,4),
"Gateway rate limiting, timeouts and retries, a circuit breaker in front of a flaky service, fallback and bulkheads")}},
{table:{head:["Term","Meaning","Example"],rows:[["SLI","A measured indicator","% of requests under 300 ms"],["SLO","Target for the SLI","99.9% of requests under 300 ms over 30 days"],["SLA","Contract with penalties","99.9% or service credits"],["Error budget","1 − SLO = allowed failure","0.1% ≈ 43 min/month to spend on risk"],["RTO / RPO","Max downtime / max data loss after disaster","RTO 1 h, RPO 5 min"]]}},
{cards:[{h:"Rate limiting algorithms",c:"accent",li:["<b>Token bucket</b>: allows bursts up to bucket size (most common)","Leaky bucket: smooth constant outflow","Fixed window: simple, bursty at edges","Sliding window log/counter: accurate","Store counters in Redis for a distributed limiter"]},{h:"Redundancy",c:"blue",li:["Multiple instances across availability zones","Replicated databases with automatic failover","Multi-region active-passive or active-active for the strictest RTO"]},{h:"Observability",c:"teal",li:["Metrics: latency (p50/p99), traffic, errors, saturation","Structured logs with request IDs","Distributed tracing across services","Alert on SLO burn rate, not every blip"]}]}
],
remember:["Every remote call needs a timeout; retries need backoff, jitter and idempotency.","Circuit breakers fail fast; fallbacks keep core features working.","Define SLOs and alert on them."],
traps:["Retry storms: every layer retrying 3× multiplies load 27×.","Measuring averages instead of p99 latency."],
qc:[{q:"Which rate-limiting algorithm allows short bursts while enforcing an average rate?",o:["Fixed window","Token bucket","Round robin","LRU"],a:1,e:"Tokens accumulate up to the bucket size, permitting bursts."},{q:"A dependency is failing; your service keeps waiting on it and threads pile up. Which pattern stops calls temporarily and fails fast?",o:["Cache-aside","Circuit breaker","Sharding","CDN"],a:1,e:"The breaker opens after failures and lets a few trial calls through later."}]},

{id:"url",title:"Case study: URL shortener",short:"Case: URL shortener",blurb:"IDs, base62, read-heavy caching, redirects at scale.",
lede:"The classic warm-up: turn long URLs into short links and redirect billions of clicks quickly. It's tiny in features but teaches ID generation, key-value storage, caching and read-heavy scaling.",
tags:["base62","key generation","301 vs 302","KV store","analytics"],
analogy:{icon:"🎟️",t:"A coat check",p:"You hand over a long coat (URL) and get a small numbered ticket (short code). Anyone with the ticket gets the coat back instantly. The hard part is never handing out the same number twice."},
blocks:[
{decoder:[["Requirements","Create short link; redirect; optional custom alias and expiry; analytics. 100M new links/month, 10B redirects/month (100:1 read-heavy), redirect p99 < 50 ms, 99.99% available."],["Estimates","Writes ≈ 40/s; reads ≈ 4,000/s average, ~12K/s peak. 5 years ≈ 6B links × ~500 B ≈ 3 TB."],["API","POST /links {url, alias?, ttl?} → {code}. GET /{code} → 301/302 Location: url."],["Data","links(code PK, long_url, owner, created, expires). Key-value access by code: DynamoDB/Cassandra, or Postgres with sharding."]]},
{fig:{t:"Create and redirect paths",sub:"Short codes: 7 base62 characters = 62⁷ ≈ 3.5 trillion",steps:["Create: the service gets a unique numeric ID from a key generator (pre-allocated ranges per server, or Snowflake-style IDs), so no collisions or DB round trips per ID.","It encodes the ID in base62 (0–9, A–Z, a–z): 2,076,928,458,507 → \"aZ3k9Qx\", and stores code → long URL in the key-value store.","Redirect: GET /aZ3k9Qx hits the CDN/edge and then a stateless redirect service, which checks the cache (~99% hit rate for popular links).","On a miss it reads the KV store and populates the cache, then responds 302 (each click reaches you, good for analytics) or 301 (browsers cache it, less load).","Click events are sent asynchronously to a stream for analytics, never slowing the redirect."],
svg:S=>S.svg(820,320,
S.box(20,40,120,56,"Creator","POST /links","node-ghost","1")+
S.box(180,40,150,56,"Link service","base62(id)","node-acc","1 2")+
S.box(380,20,170,50,"ID generator","this server: 100,000 IDs","node-gold","1")+
S.box(380,90,170,56,"KV store","code → long_url\nsharded by code","node-blue","2 4")+
S.box(20,200,120,56,"Clicker","GET /aZ3k9Qx","node-ghost","3")+
S.box(180,200,150,56,"CDN / edge","","node-vio","3")+
S.box(380,200,170,56,"Redirect service","stateless · autoscaled","node-teal","3 4")+
S.box(600,200,200,56,"Cache","hot codes · 99% hits","node-red","3 4")+
S.box(600,90,200,56,"Click stream","→ analytics store","node-vio","5")+
S.line([[140,68],[178,68]],"flow","1")+S.line("M330,58 C350,45 360,45 378,45","flow flow-gold","1")+S.line("M330,78 C350,100 360,115 378,115","flow flow-blue","2")+
S.line([[140,228],[178,228]],"flow","3")+S.line([[330,228],[378,228]],"flow","3")+S.line([[550,228],[598,228]],"flow flow-red","3")+
S.line("M465,200 L465,148","flow flow-blue","4")+S.lab(490,175,"miss",4,4)+
S.line("M550,210 C575,180 575,140 598,125","flow flow-vio","5")+
S.raw(S.txt(465,300,"302 Location: https://example.com/very/long/path…","t-s t-mono","middle"),"4"),
"Create path through an ID generator and KV store; redirect path through CDN, redirect service and cache, with click events streamed")}},
{cards:[{h:"Deep-dive topics",c:"accent",li:["Hash-and-truncate (MD5 → 7 chars) needs collision checks; counters don't","Custom aliases: conditional put (if not exists)","Expiry: TTL attribute + lazy check on read","Abuse: rate limit creation, scan URLs for malware"]},{h:"Trade-offs to say aloud",c:"teal",li:["301 = less load, lost analytics; 302 = full analytics","Sequential IDs are guessable; add a shuffle or random bits if that matters","KV store over SQL: simple access pattern, easy horizontal scale"]}]}
],
remember:["Read-heavy → CDN + cache in front of a stateless redirect tier.","Unique IDs from a range allocator or Snowflake; encode base62.","Analytics asynchronously, off the hot path."],
traps:["Generating random codes and checking the DB for collisions on every write at scale.","Synchronously writing click analytics during redirects."],
qc:[{q:"How many distinct codes do 7 base62 characters give?",o:["~62 million","~3.5 billion","~3.5 trillion","~62 trillion"],a:2,e:"62⁷ ≈ 3.52 × 10¹²."},{q:"Why might a shortener return 302 instead of 301?",o:["302 is faster","Browsers don't cache 302 permanently, so every click reaches the service for analytics and the target can change","301 is deprecated","302 is required for HTTPS"],a:1,e:"301 is cached by browsers, which reduces load but hides clicks."}]},

{id:"feed",title:"Case study: news feed and chat",short:"Case: feed & chat",blurb:"Fan-out on write vs read, celebrities, WebSockets, delivery.",
lede:"Two systems that appear in almost every interview loop. The feed teaches fan-out trade-offs and ranking; chat teaches persistent connections, ordering and delivery guarantees.",
tags:["fan-out","timeline cache","WebSocket","presence","ordering"],
analogy:{icon:"📰",t:"Newspaper delivery vs newsstand",p:"Fan-out on write is home delivery: print a copy for every subscriber up front (fast reading, expensive for huge audiences). Fan-out on read is the newsstand: assemble the paper when the reader arrives."},
blocks:[
{fig:{t:"News feed: hybrid fan-out",sub:"300M users, average 200 followers, a few with 50M",steps:["A user posts. The post service stores the post (object storage for media, DB for metadata) and emits a PostCreated event.","Fan-out on write: workers push the post ID into each follower's precomputed timeline in a cache (Redis list). Cheap for normal users.","Celebrities (millions of followers) are skipped at write time: fanning out to 50M timelines would be slow and costly.","Reading the feed: fetch the precomputed timeline, then merge in recent posts from the celebrities the user follows (fan-out on read).","A ranking service orders candidates (recency, affinity, engagement); hydration fetches post bodies and media URLs from caches and the CDN."],
svg:S=>S.svg(820,320,
S.box(20,40,120,56,"Author","POST /posts","node-ghost","1")+
S.box(180,40,150,56,"Post service","DB + S3 media","node-acc","1")+
S.box(380,40,150,56,"Fan-out workers","queue-driven","node-vio","2 3")+
S.box(590,20,210,50,"Timeline cache","user:17 → [p9, p7, …]","node-red","2 4")+
S.box(590,90,210,50,"Celebrity posts","pulled at read time","node-gold","3 4")+
S.box(20,220,120,56,"Reader","GET /feed","node-ghost","4")+
S.box(180,220,150,56,"Feed service","merge + paginate","node-teal","4 5")+
S.box(380,220,150,56,"Ranking","ML scoring","node-vio","5")+
S.box(590,220,210,56,"Hydrate","post cache · CDN media","node-blue","5")+
S.line([[140,68],[178,68]],"flow","1")+S.line([[330,68],[378,68]],"flow flow-vio","2")+S.line("M530,58 C560,50 570,45 588,45","flow flow-red","2")+S.line("M530,78 C560,95 570,110 588,115","wire","3")+S.lab(505,110,"skip",3,3)+
S.line([[140,248],[178,248]],"flow","4")+S.line("M255,220 C255,120 545,170 588,62","flow flow-red","4")+S.line("M300,220 C330,170 560,130 588,120","flow flow-gold","4")+
S.line([[330,248],[378,248]],"flow flow-vio","5")+S.line([[530,248],[588,248]],"flow flow-blue","5"),
"Posts fan out to follower timelines in a cache, except celebrities which are merged at read time, then ranked and hydrated")}},
{fig:{t:"Chat: real-time delivery",sub:"1:1 and group messaging",steps:["Each online client keeps a WebSocket to a chat gateway server. A session registry (Redis) records which gateway holds each user's connection.","Ana sends a message. The chat service assigns a per-conversation sequence number and persists it (wide-column store such as Cassandra, partitioned by conversation_id).","It looks up Ben's gateway in the registry and pushes the message through it. Ben's client acks; the server marks it delivered.","If Ben is offline, a push notification is sent instead; on reconnect his client syncs everything after its last seen sequence number."],
svg:S=>S.svg(820,280,
S.box(20,110,110,60,"Ana","WebSocket","node-ghost","1 2")+
S.box(170,110,130,60,"Gateway 1","holds Ana","node-teal","1 2")+
S.box(340,110,150,60,"Chat service","seq #1042","node-acc","2 3")+
S.box(340,220,150,50,"Messages DB","partition: conv_id","node-blue","2 4")+
S.box(340,20,150,50,"Session registry","ben → gateway 7","node-red","1 3")+
S.box(540,110,130,60,"Gateway 7","holds Ben","node-teal","3")+
S.box(710,110,90,60,"Ben","ack ✓✓","node-ghost","3 4")+
S.box(540,220,180,50,"Push service","APNs / FCM if offline","node-gold","4")+
S.line([[130,140],[168,140]],"flow","2")+S.line([[300,140],[338,140]],"flow","2")+S.line("M415,170 L415,218","flow flow-blue","2")+
S.line("M415,110 L415,72","flow flow-red","3")+S.line([[490,140],[538,140]],"flow flow-teal","3")+S.line([[670,140],[708,140]],"flow flow-teal","3")+
S.line("M490,160 C510,200 520,230 538,240","flow flow-gold","4")+S.lab(510,215,"offline",4,4)+
S.pk("M130,140 L168,140 L300,140 L338,140 L490,140 L538,140 L670,140 L708,140",2.4,"pkt","3"),
"Chat message flows over WebSockets through gateways and a chat service, persisted by conversation, delivered via the recipient's gateway or push")}},
{cards:[{h:"Feed trade-offs",c:"accent",li:["Push (fan-out on write): fast reads, heavy writes, wasted work for inactive users","Pull (fan-out on read): cheap writes, slow reads","Hybrid: push for most, pull for celebrities","Cursor-based pagination, not offsets"]},{h:"Chat trade-offs",c:"teal",li:["WebSockets (bi-directional) vs long polling vs SSE","Ordering per conversation via sequence numbers, not clocks","At-least-once delivery + client dedupe by message ID","End-to-end encryption limits server-side features (search)"]}]}
],
remember:["Hybrid fan-out handles celebrities.","Precomputed timelines in a cache make feed reads fast.","Chat: persistent connections, a session registry, per-conversation sequence numbers, offline sync."],
traps:["Fan-out on write for a user with 50M followers.","Ordering messages by client timestamps (clocks drift)."],
qc:[{q:"Why don't feed systems fan out a celebrity's post to all 50M follower timelines at write time?",o:["It's illegal","It would take huge write work and time; merging celebrity posts at read time is cheaper","Celebrities don't post","Caches can't store it"],a:1,e:"Hybrid fan-out pulls high-follower accounts at read time."},{q:"How does a chat server know which gateway holds a recipient's WebSocket?",o:["Broadcast to all servers","A session registry mapping user → gateway (e.g. in Redis)","DNS","The CDN"],a:1,e:"The registry avoids broadcasting and routes directly."}]}
],

conceptCats:{fund:"Fundamentals",scale:"Scaling",cache:"Caching",data:"Data",cons:"Consistency",msg:"Messaging",rel:"Reliability",id:"IDs & misc"},
concepts:[
["Functional vs non-functional","fund","What it does vs how well (latency, availability, scale, durability).",""],
["Back-of-envelope estimate","fund","Rough QPS, storage and bandwidth to size the design.","1M/day ≈ 12 QPS"],
["Latency vs throughput","fund","Time per request vs requests per second.",""],
["p50 / p99 latency","fund","Median vs tail latency; users feel the tail.",""],
["Availability nines","fund","99.9% ≈ 8.8 h/yr down; 99.99% ≈ 53 min/yr.",""],
["Vertical vs horizontal scaling","scale","Bigger machine vs more machines.",""],
["Load balancer","scale","Distributes traffic across healthy servers; L4 or L7.","AWS ALB, NGINX, Envoy"],
["Stateless service","scale","Keeps no client state locally, so instances are interchangeable.",""],
["CDN","scale","Edge caches for static and cacheable content.","CloudFront, Cloudflare"],
["API gateway","scale","Single entry: auth, rate limits, routing, TLS.",""],
["Autoscaling","scale","Add/remove instances by load metrics.",""],
["Reverse proxy","scale","Server-side intermediary: caching, TLS, compression.",""],
["Cache-aside","cache","App loads cache on miss, invalidates on write.",""],
["Write-through / write-behind","cache","Write cache and DB together / write cache now, DB later.",""],
["TTL & eviction (LRU/LFU)","cache","Expire by time; evict least recently/frequently used.",""],
["Cache stampede","cache","Many misses at once overload the DB; fix with coalescing and jitter.",""],
["Hot key","cache","One key gets disproportionate traffic; replicate or local-cache it.",""],
["SQL vs NoSQL","data","Relational/ACID/joins vs flexible models and horizontal scale.",""],
["Index","data","Data structure (B-tree, LSM) for fast lookups; slows writes a little.","CREATE INDEX ON orders(user_id)"],
["Replication","data","Copies of data for reads and failover; sync vs async.",""],
["Sharding / partitioning","data","Splitting data across nodes by key.",""],
["Shard key","data","Attribute deciding placement; must spread load evenly.",""],
["Consistent hashing","data","Hash ring so adding a node moves ~1/N keys; virtual nodes balance load.",""],
["Denormalization","data","Duplicate data to avoid joins on hot read paths.",""],
["Object storage","data","Cheap, durable blobs by key.","S3"],
["Bloom filter","data","Probabilistic \"definitely not / maybe in set\" check in little memory.",""],
["CAP theorem","cons","Under a partition, choose consistency or availability.",""],
["PACELC","cons","Else (no partition), trade latency vs consistency.",""],
["Strong vs eventual consistency","cons","Always latest vs converges over time.",""],
["Quorum (W + R > N)","cons","Overlapping read/write sets for consistency.","N=3, W=2, R=2"],
["ACID / BASE","cons","Transactional guarantees vs availability-first semantics.",""],
["Saga","cons","Sequence of local transactions with compensations.","refund if shipping fails"],
["Leader election","cons","Choose one coordinator (Raft, ZooKeeper, etcd).",""],
["Message queue","msg","Buffer work for consumers; each message processed once.","SQS, RabbitMQ"],
["Pub/sub","msg","Publish once, many subscribers receive.","SNS, Google Pub/Sub"],
["Event stream / log","msg","Durable ordered log with replay and consumer groups.","Kafka, Kinesis"],
["Dead-letter queue","msg","Where repeatedly failing messages go.",""],
["Idempotency","msg","Repeating an operation has no extra effect.","Idempotency-Key header"],
["Transactional outbox","msg","Store event with the DB change, publish after.",""],
["Back-pressure","msg","Slowing producers when consumers fall behind.",""],
["Timeout","rel","Upper bound on waiting for a dependency.",""],
["Retry with backoff + jitter","rel","Spread retries to avoid synchronized storms.",""],
["Circuit breaker","rel","Stop calling a failing dependency for a while.",""],
["Bulkhead","rel","Isolate resources per dependency so one can't sink all.",""],
["Rate limiting / token bucket","rel","Cap request rates; allow controlled bursts.","429 Too Many Requests"],
["Graceful degradation","rel","Serve reduced functionality instead of failing.",""],
["SLI / SLO / SLA","rel","Indicator, target, contract.",""],
["RTO / RPO","rel","Max downtime / max data loss after disaster.",""],
["Health check","rel","Endpoint the LB uses to route around failures.",""],
["Snowflake ID","id","64-bit time-sortable unique IDs: timestamp + machine + sequence.",""],
["Base62 encoding","id","Short URL-safe codes from numbers.","62^7 ≈ 3.5T"],
["Fan-out on write / read","id","Precompute timelines vs assemble at read time.",""],
["WebSocket","id","Persistent bi-directional connection for real-time apps.",""],
["Geohash / quadtree","id","Spatial indexing for nearby searches (ride-hailing).",""]
],

bank:[
{d:"fund",q:"An app has 50M daily active users each making 10 requests per day. Average QPS is about:",o:["~580","~5,800","~58,000","~580,000"],a:1,e:"500M / 86,400 ≈ 5,787."},
{d:"fund",q:"Which belongs in non-functional requirements?",o:["Users can upload videos","99.99% availability and p99 latency under 200 ms","Users can comment","Videos have titles"],a:1,e:"Quality attributes, not features."},
{d:"fund",q:"What's the right first step in a design interview?",o:["Draw Kafka","Clarify requirements and scope","Pick a database","Write code"],a:1,e:"Clarify functional and non-functional requirements first."},
{d:"fund",q:"99.99% availability allows roughly how much downtime per year?",o:["~8.8 hours","~53 minutes","~5 minutes","~3.6 days"],a:1,e:"0.01% of a year ≈ 52.6 minutes."},
{d:"fund",q:"Why track p99 latency rather than only the average?",o:["It's easier","Averages hide slow tail requests that many users experience at scale","p99 is always lower","Required by HTTP"],a:1,e:"At scale, 1% of requests is a lot of users, and requests fan out to many services."},
{d:"fund",q:"Storing 1 KB for each of 100M writes per day for 3 years needs roughly:",o:["~11 GB","~110 GB","~110 TB","~11 PB"],a:2,e:"100 GB/day × ~1,095 days ≈ 110 TB (before replication)."},
{d:"scale",q:"Why make app servers stateless?",o:["Lower memory","Any instance can serve any request, enabling load balancing and autoscaling","Faster CPUs","To avoid databases"],a:1,e:"State moves to shared stores."},
{d:"scale",q:"Which layer best reduces global latency for static images?",o:["Read replica","CDN","Message queue","Sharding"],a:1,e:"Edge caching near users."},
{d:"scale",q:"Which load balancer type can route /api and /images to different services?",o:["L4 (TCP)","L7 (HTTP)","DNS round robin","None"],a:1,e:"L7 understands HTTP paths and headers."},
{d:"scale",q:"With cache-aside, after updating a user's profile in the DB you should:",o:["Leave the cache","Invalidate (delete) the cached profile","Flush all keys","Restart the cache"],a:1,e:"Next read reloads fresh data."},
{d:"scale",q:"A celebrity's profile key overloads a single cache node. Which helps? Choose 2.",o:["Replicate the hot key across nodes or add a local in-process cache","Lower the TTL to 0","Add request coalescing so many concurrent misses become one load","Shard the SQL database"],a:[0,2],e:"Spread or absorb hot-key reads; coalescing prevents simultaneous reloads."},
{d:"scale",q:"Which mitigates a cache stampede when a hot key expires?",o:["Same TTL for all keys","Jittered TTLs plus a lock/coalescing so one request rebuilds the value","Disabling the cache","More DB indexes only"],a:1,e:"Spread expiries and let one request refresh."},
{d:"data",q:"Reads overload the database; writes are modest. Best first steps?",o:["Shard immediately","Add indexes, a cache and read replicas","Move to a graph database","Add a queue"],a:1,e:"Cheapest wins first."},
{d:"data",q:"What does sharding primarily solve?",o:["Read latency only","Write throughput and data size beyond one machine","Network partitions","TLS"],a:1,e:"Partitioning spreads writes and storage."},
{d:"data",q:"Which shard key is worst for a multi-tenant SaaS where one tenant is 40% of traffic?",o:["hash(tenant_id) alone","hash(tenant_id, entity_id)","entity_id","user_id"],a:0,e:"All of the big tenant lands on one shard, creating a hotspot."},
{d:"data",q:"Why do caches use consistent hashing?",o:["Encryption","Adding/removing nodes remaps only ~1/N keys","Sorting","Compression"],a:1,e:"hash % N would remap most keys."},
{d:"data",q:"A user updates their profile and immediately sees the old one. Likely cause?",o:["CDN outage","Reading from an asynchronous replica with replication lag","Disk failure","DNS"],a:1,e:"Route read-your-writes to the primary or use session consistency."},
{d:"data",q:"Which store fits storing billions of images?",o:["Relational table BLOBs","Object storage (S3) with metadata in a DB","Redis","Kafka"],a:1,e:"Object storage is cheap and durable; keep metadata separately."},
{d:"data",q:"What do virtual nodes add to consistent hashing?",o:["Encryption","More even load distribution across physical servers","Fewer keys","Strong consistency"],a:1,e:"Each server appears at many ring positions."},
{d:"data",q:"With N=5 replicas, which W and R give strongly consistent reads?",o:["W=2, R=2","W=3, R=3","W=1, R=3","W=2, R=3"],a:1,e:"W + R must exceed N: 3 + 3 = 6 > 5."},
{d:"data",q:"During a network partition, an AP system will:",o:["Refuse all requests","Keep serving, possibly returning stale or conflicting data","Lose all data","Become CA"],a:1,e:"Availability over consistency, reconciled later."},
{d:"data",q:"Which pattern coordinates a multi-service order without distributed locks?",o:["Two-phase commit across all services","Saga with compensating transactions","Sharding","CDN"],a:1,e:"Sagas are the standard microservice approach."},
{d:"async",q:"What's the main benefit of putting a queue between upload and video transcoding?",o:["Stronger consistency","Decoupling and buffering: uploads return fast, workers process at their own pace and scale independently","Lower storage","Encryption"],a:1,e:"Queues absorb spikes and isolate failures."},
{d:"async",q:"Most queues deliver at-least-once. What must consumers be?",o:["Stateful","Idempotent","Synchronous","Single-threaded"],a:1,e:"Duplicates must have no extra effect."},
{d:"async",q:"Several services must react to every OrderPlaced event, and analytics must replay last month's events. Use:",o:["A single SQS queue","A durable log like Kafka with consumer groups","A cron job","A cache"],a:1,e:"Retained, replayable, multi-consumer."},
{d:"async",q:"What is the transactional outbox pattern for?",o:["Caching","Reliably publishing an event exactly when the DB change commits","Rate limiting","Sharding"],a:1,e:"Avoids the dual-write problem."},
{d:"async",q:"Where do messages go after repeatedly failing processing?",o:["Deleted","Dead-letter queue","Cache","CDN"],a:1,e:"DLQs isolate poison messages for investigation."},
{d:"async",q:"Which rate limiter allows bursts up to a capacity while enforcing an average rate?",o:["Token bucket","Fixed window","Round robin","LRU"],a:0,e:"Tokens refill steadily and accumulate up to the bucket size."},
{d:"async",q:"Why add jitter to exponential backoff?",o:["Security","To stop many clients retrying in sync and overwhelming the recovering service","To make retries faster","Required by TCP"],a:1,e:"Randomization spreads retry load."},
{d:"async",q:"Which TWO patterns stop one failing dependency from taking down your service? Choose 2.",o:["Circuit breaker","Bulkhead (separate pools per dependency)","Infinite retries","Removing timeouts"],a:[0,1],e:"Fail fast and isolate resources."},
{d:"async",q:"What is an error budget?",o:["Money for outages","The allowed unreliability (1 − SLO) a team can spend on risk like releases","A logging tier","A cache size"],a:1,e:"E.g. a 99.9% SLO gives ~43 minutes per month."},
{d:"case",q:"URL shortener: best way to generate unique short codes at high write rates?",o:["Random strings with a DB collision check each time","Unique numeric IDs (range allocation or Snowflake) encoded in base62","Full MD5 hash","Sequential integers in one DB row with locking"],a:1,e:"Collision-free and no central contention."},
{d:"case",q:"Why does a URL shortener put a cache in front of its key-value store?",o:["Writes are heavy","It's extremely read-heavy with a long-tail popularity distribution","Required for redirects","For encryption"],a:1,e:"A small cache serves most redirects."},
{d:"case",q:"Feed design: how are users who follow celebrities handled efficiently?",o:["Fan-out on write to every follower","Hybrid: precomputed timelines plus celebrity posts merged at read time","No caching","Only pull for all users"],a:1,e:"Avoids massive write amplification."},
{d:"case",q:"Chat app: which transport suits instant two-way messaging?",o:["Polling every minute","WebSockets","Email","FTP"],a:1,e:"Persistent bi-directional connections."},
{d:"case",q:"Chat: how do you order messages within a conversation reliably?",o:["Client timestamps","Server-assigned per-conversation sequence numbers","Random IDs","Alphabetically"],a:1,e:"Client clocks drift; a per-conversation sequence is authoritative."},
{d:"case",q:"Ride-hailing: what speeds up \"find drivers within 2 km\"?",o:["Full table scan","Geospatial index (geohash, quadtree, H3)","Sorting by name","CDN"],a:1,e:"Spatial indexing narrows the search to nearby cells."},
{d:"case",q:"A payment API must not double-charge when clients retry after timeouts. Design?",o:["Disable retries","Idempotency keys stored server-side with the result","Bigger timeouts only","Use UDP"],a:1,e:"Repeat requests with the same key return the original result."}
]
};
