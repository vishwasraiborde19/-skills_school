const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
add("kafka","kafka",`
Topic: A named list of events, such as orders.
Partition: One part of a topic. Order is guaranteed only inside it.
Offset: The number of an event in its partition.
Producer: Writes events.
Consumer: Reads events and remembers the offset.
Consumer group: Several consumers that share the work.
Broker: One Kafka server.`,
fig("How an event finds its place","Topic orders with three partitions",`
p 0,1 Producer | key: customer 7 | b
h 1,1 hash(7) mod 3 | always gives the same | a
a 2,0 Partition 0 | 0 1 2 3 | x
b 2,1 Partition 1 | 0 1 2 3 4 5 · new: 6 | v
c 2,2 Partition 2 | 0 1 2 | x
x 3,0 Reader A | partitions 0 and 1 | t
y 3,2 Reader B | partition 2 | t
p>h 1
h>b 2 | v
a>x 3 | t
b>x 3 | t
c>y 3 | t
z 3,1:4 More readers than partitions? | the rest have nothing to do | g
1. The producer sends an event with a <b>key</b>, here the customer number.
2. The key decides on the partition. So all events of customer 7 land in the same one, in the right order. It's added at the end and gets offset 6.
3. A group shares the partitions. Each one is read by only one reader of the group.
4. So the number of partitions limits how many readers can work at the same time.`));
add("kafkasafe","kafka",`
Leader and follower: One broker accepts events, the others copy them.
ISR: In-sync replicas: the copies that are up to date.
acks: How many copies the producer waits for.
At least once: Nothing is lost, but something may come twice.
Commit: Noting "I've got this far".`,
fig("Commit before or after?","The reader crashes in the middle",`
[0,0,2,0]:1,2 Commit first, then work | r
[0,1,2,1]:3,4 Work first, then commit | t
a 0,0 "Got as far as 5" | commit | g
b 1,0 Crash | mail for 5 not sent | r
c 2,0 Continues with 6 | mail 5 is never sent | r
d 0,1 Mail for 5 is sent | work | b
e 1,1 Crash | commit is missing | r
f 2,1 Starts again with 5 | mail is sent twice | g
g 3,1 Solution | remember the event's ID, skip doubles | t
a>b 1
b>c 2 | r
d>e 3
e>f 4 | g
f>g 5 | t
1. The reader notes its position and only then does the work. It crashes in between.
2. After the restart it goes on with 6. Event 5 is lost: <b>at most once</b>.
3. The other way round: first the work, then the note.
4. After a crash, 5 comes again: <b>at least once</b>. Nothing is lost.
5. Doubles are easier to handle than gaps: remember which IDs are done.`));
ask("kafka","Why do all events of one customer get the same key?",["To save space","So they land in the same partition and stay in order","So they can be deleted","Because Kafka doesn't accept others"],1,"Order is only guaranteed within a partition.");

// ---------- Kafka: cluster topology and strategies ----------
const addAfter=(id,m)=>{const a=window.GUIDE.modules;a.splice(a.findIndex(x=>x.id===id)+1,0,m);};
addAfter("kafkasafe",{id:"kafkatopo",title:"Kafka: cluster topology",short:"Kafka cluster",blurb:"Brokers, controllers, zones, listeners, and what survives a failure.",
lede:"Topology means: which machines are there, what does each one do, and where does it stand? A good layout keeps running when a server fails, and even when a whole data centre does. A bad one has three copies in the same burning building.",
tags:["broker","controller","rack","zones","listeners","quorum"],
analogy:{icon:"🏬",t:"Three branches of one library",p:"Each book exists three times, once in <b>each branch</b> (zone). The shelves are the <b>brokers</b>. The <b>controllers</b> are the small office that knows which branch has the main copy. If one branch burns down, the office names another copy as the main one, and people keep reading."},
blocks:[...words("kafka",`
Cluster: Several Kafka servers that work as one.
Controller: A server that manages the cluster: who is alive, who leads which partition.
Quorum: The majority that must agree. With 3 controllers, that's 2.
Availability zone: A separate data centre in the same region, with its own power.
Rack: Kafka's word for a place that can fail as a whole. In the cloud, that's the zone.
Bootstrap server: The first broker a client calls to ask for the map of the cluster.
Listener: A door of the broker: an address and a port where it accepts connections.
Preferred leader: The first copy in a partition's list. It should lead when everything is well.`),
fig("A production cluster in three zones","3 controllers, 6 brokers, replication factor 3",`
[0,0,0,2] Zone a | b
[1,0,1,2] Zone b | t
[2,0,2,2] Zone c | v
ca 0,0:1 Controller 1 | active: leads the office | a
cb 1,0:1 Controller 2 | ready to take over | x
cc 2,0:1 Controller 3 | ready to take over | x
b1 0,1:2,3 Broker 1 | P0 leader · P1 copy · P2 copy | b
b3 1,1:2,3 Broker 3 | P0 copy · P1 leader · P2 copy | t
b5 2,1:2,3 Broker 5 | P0 copy · P1 copy · P2 leader | v
b2 0,2:2,4 Broker 2 | P3 leader · P4 copy · P5 copy | b
b4 1,2:2,4 Broker 4 | P3 copy · P4 leader · P5 copy | t
b6 2,2:2,4 Broker 6 | P3 copy · P4 copy · P5 leader | v
ca>b1 1
cb-b3 1 | w
cc-b5 1 | w
b3>b1 3 | t
b3>b5 3 | t
1. The <b>controllers</b> store no orders or payments. They keep the list of brokers, topics and leaders. One is active, and the others hold the same list.
2. The <b>brokers</b> store the events and talk to producers and consumers. Two stand in each zone.
3. Every partition has three copies, <b>one per zone</b>. Writing goes to the leader, and the copies fetch from it. The arrows show P1, whose leader is on broker 3.
4. The leaders are spread out evenly. If one broker led everything, it would do all the work while five others watch.`),
fig("Three copies: where do they stand?","Zone a loses power",`
[0,0,3,0]:1,2 Kafka doesn't know the zones | r
[0,1,3,1]:3,4 Every broker has broker.rack set | t
a 0,0 Broker 1 | zone a: copy 1 | r
b 1,0 Broker 2 | zone a: copy 2 | r
c 2,0 Broker 3 | zone b: copy 3 | g
d 3,0 1 of 3 left | writing stops | r
e 0,1 Broker 1 | zone a: copy 1 | r
f 1,1 Broker 3 | zone b: copy 2 | t
g 2,1 Broker 5 | zone c: copy 3 | t
h 3,1 2 of 3 left | everything goes on | t
a-b 1 | w
b-c 1 | w
c>d 2 | r
e-f 3 | w
f-g 3 | w
g>h 4 | t
1. Without information about zones, two copies can end up in the same zone.
2. Zone a fails: only one copy is left. With <code>min.insync.replicas=2</code>, Kafka refuses to write.
3. Set <code>broker.rack</code> on every broker. Kafka then spreads the copies of a new topic across the zones.
4. The same failure, but two copies are left. One of them becomes leader, and producers hardly notice.`),
{widget:{t:"Break the cluster",sub:"Click a broker to switch it off. Which partitions can still be written to?",
html:`<div class="wg-row"><label>Copies (RF) <select id="ktR"><option>1</option><option>2</option><option selected>3</option></select></label><label>min.insync.replicas <select id="ktM"><option>1</option><option selected>2</option><option>3</option></select></label><label><input type="checkbox" id="ktZ" checked> broker.rack is set</label></div>
<div class="wg-row" id="ktB"></div><div class="wg-row"><button class="btn ghost" type="button" data-z="0">Zone a fails</button><button class="btn ghost" type="button" data-z="1">Zone b fails</button><button class="btn ghost" type="button" data-z="-1">Repair all</button></div><div class="out" id="ktO" aria-live="polite"></div>`,
init(root,{$}){const dead=new Set(),zone=b=>Math.floor((b-1)/2),Z="abc";
const draw=()=>{const rf=+$("#ktR",root).value,mi=+$("#ktM",root).value,order=$("#ktZ",root).checked?[1,3,5,2,4,6]:[1,2,3,4,5,6];
$("#ktB",root).innerHTML=[1,2,3,4,5,6].map(b=>`<button class="btn ${dead.has(b)?"":"ghost"}" type="button" data-b="${b}" aria-pressed="${dead.has(b)}">${dead.has(b)?"✕ ":""}Broker ${b} · zone ${Z[zone(b)]}</button>`).join("");
let ok=0,ro=0,off=0;const rows=[0,1,2,3,4,5].map(p=>{const reps=Array.from({length:rf},(_,j)=>order[(p+j)%6]),live=reps.filter(b=>!dead.has(b));let s;if(!live.length){off++;s='<span class="pill bad">offline: no reading, no writing</span>';}else if(live.length<mi){ro++;s='<span class="pill bad">read only: too few copies</span>';}else{ok++;s='<span class="pill ok">works</span>';}
return`<tr><td>P${p}</td><td>${reps.map(b=>dead.has(b)?`<s>${b}${Z[zone(b)]}</s>`:b===live[0]?`<b>${b}${Z[zone(b)]} (leader)</b>`:b+Z[zone(b)]).join(", ")}</td><td>${s}</td></tr>`;}).join("");
$("#ktO",root).innerHTML=`<b>${ok}</b> of 6 partitions work, ${ro} read only, ${off} offline.${mi>rf?" min.insync.replicas is larger than the number of copies, so writing never works.":""}<div class="table-wrap"><table><thead><tr><th>Partition</th><th>Copies on brokers</th><th>With acks=all</th></tr></thead><tbody>${rows}</tbody></table></div>`;};
root.addEventListener("click",e=>{const b=e.target.closest("[data-b]"),z=e.target.closest("[data-z]");if(b){const n=+b.dataset.b;dead.has(n)?dead.delete(n):dead.add(n);draw();const x=root.querySelector(`[data-b="${n}"]`);if(x)x.focus();}else if(z){const n=+z.dataset.z;dead.clear();if(n>=0)[1,2,3,4,5,6].filter(b=>zone(b)===n).forEach(b=>dead.add(b));draw();}});
root.querySelectorAll("select,input").forEach(i=>i.addEventListener("change",draw));draw();}}},
{cards:[{h:"Try this",c:"accent",li:["Zone a fails with 3 copies, min 2 and racks set: all 6 partitions work","Take away the tick at broker.rack: some can no longer be written to","Set copies to 1 and switch off one broker: its partition is gone"]}]},
sq("How a client finds the right broker","The address you configure is only for the first call",`Producer|the shop ; Broker 1|bootstrap ; Broker 3|leader of P1 ; Controller|active
0>1 1 who leads topic orders? | b
1>0 2 map: P1 is on broker 3
0>2 3 write to P1 | b
2>0 3 saved
2! 4 Broker 3 fails
3! 4 P1 gets a new leader: 5
0>1 5 new map, please | b
1>0 5 P1 is now on broker 5
1. The producer knows only one or two addresses: <code>bootstrap.servers=b1:9092,b3:9092</code>.
2. Any broker can answer with the <b>metadata</b>: all brokers and the leader of each partition.
3. From then on, the producer talks <b>directly</b> to the leader. That's why it must be able to reach <b>every</b> broker, not only the first.
4. The controller notices the failure and names a new leader.
5. The client library fetches a new map and tries again. You don't have to write anything for that.`),
fig("Doors of a broker","Why 'it connects, and then it hangs'",`
[1,0,2,2] Broker 1 | x
i 0,0 Other brokers, own apps | inside the network | b
e 0,1 Partner, laptop | from outside | g
c 0,2 Controllers | | v
i1 1,0 INTERNAL :9092 | listener | b
e1 1,1 EXTERNAL :9094 | listener | g
c1 1,2 to port 9093 | on the controllers | v
i2 2,0 says: b1.internal | advertised address | b
e2 2,1 says: b1.shop.example | advertised address | g
c2 2,2 only administration | no events | x
i>i1 1 | b
i1>i2 1 | b
e>e1 2 | g
e1>e2 3 | g
c1>c 4 | v
1. Inside the network, brokers and apps use the internal door.
2. From outside, there's a second door with encryption and login.
3. The broker answers with its <b>advertised address</b>, and the client uses it for everything else. If it says <code>localhost</code> or an internal name there, the first call works and the next one hangs. That's the most common beginner mistake.
4. The brokers fetch news from the controllers through a third way. Clients have no business there.`),
fig("Where do the controllers run?","Combined or separate",`
[0,0,1,0]:1,2 Combined: for learning and testing | g
[0,1,2,1]:3,4 Separate: for production | t
a 0,0 3 servers | each one broker + controller | g
b 1,0 Busy broker | slows its controller too | r
c 0,1 3 controllers | small machines, fast disk | a
d 1,1 3 to 100 brokers | large disks | t
e 2,1 Restart separately | and grow separately | t
a>b 2 | r
c>d 3
d>e 4 | t
1. In combined mode, one program does both jobs: <code>process.roles=broker,controller</code>. That saves machines.
2. But the jobs disturb each other, and you can't restart or grow them separately. The Kafka documentation advises against it for critical systems.
3. Separate: three small controllers, and as many brokers as you need.
4. You add brokers without touching the controllers.`),
table(["Controllers","Majority","How many may fail","Use it for"],["1","1","0","Your laptop"],["2","2","0","Never: no better than 1, and twice as much can fail"],["3","2","1","The normal case: one per zone"],["5","3","2","Large or especially important clusters"]),
table(["Size","Brokers","Controllers","Copies / min ISR","Survives"],["Laptop","1","the same process","1 / 1","Nothing"],["Test","3","combined, 3","3 / 2","One server"],["<b>Production</b>","3 or 6, spread over 3 zones","3 separate","3 / 2","One zone"],["Large","dozens","5 separate","3 / 2","One zone, or two controllers"],["Two regions","two clusters","3 each","3 / 2 each","A whole region"]),
code("The configuration of broker 1","properties",`# Who am I and where do I stand?
process.roles=broker
node.id=1
broker.rack=eu-west-1a
controller.quorum.bootstrap.servers=c1:9093,c2:9093,c3:9093

# The doors
listeners=INTERNAL://0.0.0.0:9092,EXTERNAL://0.0.0.0:9094
advertised.listeners=INTERNAL://b1.internal:9092,EXTERNAL://b1.shop.example:9094
listener.security.protocol.map=INTERNAL:SASL_SSL,EXTERNAL:SASL_SSL,CONTROLLER:SSL
inter.broker.listener.name=INTERNAL
controller.listener.names=CONTROLLER

# Safe defaults for new topics
default.replication.factor=3
min.insync.replicas=2
auto.create.topics.enable=false          # a typing error shouldn't create a topic

# Kafka's own topics need copies too
offsets.topic.replication.factor=3
transaction.state.log.replication.factor=3
transaction.state.log.min.isr=2

# Consumers may read from the copy in their own zone
replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector`),
code("Is the cluster healthy?","bash",`# Which controller is active, and are the others up to date?
kafka-metadata-quorum.sh --bootstrap-server b1:9092 describe --status

# All three should print nothing
kafka-topics.sh --bootstrap-server b1:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server b1:9092 --describe --under-min-isr-partitions
kafka-topics.sh --bootstrap-server b1:9092 --describe --unavailable-partitions

# After a failure: give the preferred leaders their job back
kafka-leader-election.sh --bootstrap-server b1:9092 \\
  --election-type preferred --all-topic-partitions`),
cards(["Reading in your own zone","teal","Cloud providers often charge for traffic between zones","Set <code>client.rack=eu-west-1a</code> on the consumer, and the selector on the brokers","It then reads from a copy in its zone. Writing still goes to the leader"],["On AWS: Amazon MSK","accent","AWS runs brokers and controllers, and spreads brokers over 2 or 3 zones","AWS recommends three zones and three copies","Standard brokers: you choose size and disk. Express brokers always keep 3 copies with min ISR 2"],["On Kubernetes","blue","An operator such as <b>Strimzi</b> sets up brokers and controllers as pods","Every broker needs its own disk and its own address","Spread the pods over nodes and zones"])
],
remember:["Three zones, three copies, three controllers, min ISR 2. That's the standard layout.","Set broker.rack, otherwise Kafka knows nothing about your zones.","Clients must reach every broker under its advertised address."],
traps:["Two controllers \"for safety\": if one fails, there's no majority.","Placing a load balancer in front of all brokers. Clients must reach the leader itself.","Only two zones: the one with two of three controllers must not fail."],
qc:[{q:"A client reaches the bootstrap server, but then it hangs. What do you check first?",o:["The number of partitions","advertised.listeners: can the client reach that address?","The compression","The retention time"],a:1,e:"The first call uses your address, and everything after it uses the one the broker announces."},{q:"You have 3 controllers. How many may fail?",o:["None","One","Two","All of them, for a while"],a:1,e:"Two of three are a majority. With only one left, no new leaders can be chosen."}]});
addAfter("kafkatopo",{id:"kafkastrat",title:"Kafka: strategies for keys, groups, growth and regions",short:"Kafka strategies",blurb:"Partitioners, assignors, rebalancing, reassignment, rolling restarts and multi-cluster patterns.",
lede:"The cluster is running. Now come the decisions: which partition gets an event, who reads what, how do you add brokers without a break, and what if a whole region fails? For each question there are only a few good answers.",
tags:["partitioner","assignor","rebalance","reassignment","MirrorMaker 2","stretch cluster"],
analogy:{icon:"🛒",t:"A supermarket with many tills",p:"Who goes to which till (<b>partitioner</b>)? Which cashier looks after which tills (<b>assignor</b>)? What happens when a cashier goes on a break (<b>rebalance</b>)? How do you open new tills while customers are queuing (<b>reassignment</b>)? And should there be a second shop in another town (<b>multi-cluster</b>)?"},
blocks:[...words("kafka",`
Partitioner: Decides in the producer which partition an event goes to.
Hot partition: One partition gets far more than the others, usually because of one big key.
Assignor: Decides which consumer of a group reads which partitions.
Cooperative rebalancing: Only the partitions that must move are handed over. The rest carry on.
Partition reassignment: Moving copies to other brokers, for example to new ones.
Throttle: A speed limit for copying, so that normal traffic isn't disturbed.
RPO: How much data you may lose in a disaster, measured in time.
RTO: How long it may take until everything works again.`),
{h:"1. Producer strategy: which partition?"},
fig("Which key do I choose?","Three questions",`
q 0,0 Must some events stay in order? | | b
a 1,1 No key | fills one partition's batch, then the next | g
r 1,0 Is one key far too big? | 40% of everything? | b
s 2,1 Key = customer or order | the normal case | t
t 2,0 Must even this key stay in order? | | b
u 3,1 Split the key | customer + order number | v
w 3,0 A topic of its own | or a custom partitioner | r
q>a 1 no | g
q>r 2 yes
r>s 2 no | t
r>t 3 yes
t>u 3 no | v
t>w 4 yes | r
1. If order doesn't matter, leave out the key. The producer fills a batch for one partition, then switches. This spreads the load well.
2. If it does matter, take the thing whose order counts as the key.
3. If one customer sends 40% of all events, one partition overflows. Often it's enough if each <b>order</b> stays in order: use customer + order number.
4. If not even that works, give this customer a topic of their own, or write your own partitioner.`),
{h:"2. Consumer strategy: who reads what?"},
fig("Range or sticky?","2 topics with 4 partitions each, 3 consumers",`
[0,0,2,0]:1 range: topic by topic | g
[0,1,2,1]:2 sticky / uniform: evenly over everything | t
a 0,0:1 Consumer 1 | orders 0, 1 · payments 0, 1 | r
b 1,0:1 Consumer 2 | orders 2 · payments 2 | g
c 2,0:1 Consumer 3 | orders 3 · payments 3 | g
d 0,1:2 Consumer 1 | 3 partitions | t
e 1,1:2 Consumer 2 | 3 partitions | t
f 2,1:2 Consumer 3 | 2 partitions | t
g 0,2,3:3 Range has one advantage: orders 2 and payments 2 are with the same consumer | so it can join both | x
1. <b>Range</b> divides each topic separately. The first consumer gets the extra one every time: 4, 2 and 2.
2. <b>Sticky</b> (in the new protocol: <b>uniform</b>) counts all partitions together: 3, 3 and 2. If something changes, it moves as little as possible.
3. If you join two topics with the same key and the same number of partitions, you want range.`),
{widget:{t:"Assignment simulator",sub:"2 topics (A and B). Then consumer 2 leaves. How many partitions change hands?",
html:`<div class="wg-row"><label>Partitions per topic <input type="range" id="ksP" min="1" max="8" value="4"></label><b id="ksPv"></b><label>Consumers <input type="range" id="ksC" min="2" max="6" value="3"></label><b id="ksCv"></b></div>
<div class="seg" id="ksS"><button type="button" data-v="range" aria-pressed="true">range<small>topic by topic</small></button><button type="button" data-v="rr" aria-pressed="false">round robin<small>deal them out like cards</small></button><button type="button" data-v="sticky" aria-pressed="false">sticky<small>even, and move little</small></button></div><div class="out" id="ksO" aria-live="polite"></div>`,
init(root,{$}){let st="range";
const plan=(s,P,cs)=>{const m={};cs.forEach(c=>m[c]=[]);const all=["A","B"].flatMap(t=>Array.from({length:P},(_,i)=>t+i));
if(s==="range")["A","B"].forEach(t=>{const q=Math.floor(P/cs.length),x=P%cs.length;let k=0;cs.forEach((c,i)=>{for(let j=0;j<q+(i<x?1:0);j++)m[c].push(t+k++);});});
else all.forEach((p,i)=>m[cs[i%cs.length]].push(p));return m;};
const draw=()=>{const P=+$("#ksP",root).value,C=+$("#ksC",root).value;$("#ksPv",root).textContent=P;$("#ksCv",root).textContent=C;
const cs=Array.from({length:C},(_,i)=>i+1),rest=cs.filter(c=>c!==2),a=plan(st,P,cs);let b;
if(st==="sticky"){b={};rest.forEach(c=>b[c]=[...a[c]]);a[2].forEach(p=>{const c=[...rest].sort((x,y)=>b[x].length-b[y].length||x-y)[0];b[c].push(p);});}else b=plan(st,P,rest);
const was={};cs.forEach(c=>a[c].forEach(p=>was[p]=c));let moved=0,extra=0;rest.forEach(c=>b[c].forEach(p=>{if(was[p]!==c){moved++;if(was[p]!==2)extra++;}}));
const n=cs.map(c=>a[c].length);
$("#ksO",root).innerHTML=`<div class="table-wrap"><table><thead><tr><th>Consumer</th><th>Before</th><th>After consumer 2 leaves</th></tr></thead><tbody>${cs.map(c=>`<tr><td>${c}</td><td>${a[c].join(" ")||"idle"}</td><td>${c===2?"gone":b[c].map(p=>was[p]!==c?`<b>${p}</b>`:p).join(" ")||"idle"}</td></tr>`).join("")}</tbody></table></div>
Before: the busiest has <b>${Math.max(...n)}</b>, the idlest <b>${Math.min(...n)}</b>. <b>${moved}</b> partition${moved===1?"":"s"} moved (bold). ${extra?`<span class="pill bad">${extra} of them without need</span>`:'<span class="pill ok">only those that had to move</span>'}`;};
$("#ksS",root).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;st=b.dataset.v;$("#ksS",root).querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));draw();});
root.querySelectorAll("input").forEach(i=>i.addEventListener("input",draw));draw();}}},
fig("Everybody stop, or only what's needed?","A third consumer joins the group",`
[0,0,3,0]:1,2 Eager: the old way | r
[0,1,3,1]:3,4 Cooperative: the new way | t
a 0,0 A and B are reading | 6 partitions | b
b 1,0 Everybody lets go | of all 6 | r
c 2,0 Handed out again | 2 each | g
d 3,0 Pause for all | lag grows | r
e 0,1 A and B are reading | 6 partitions | b
f 1,1 A and B give up one each | 4 carry on | t
g 2,1 C gets these two | | t
h 3,1 Hardly a pause | | t
a>b 1 | r
b>c 2
c>d 2 | r
e>f 3
f>g 4 | t
g>h 4 | t
1. In the old way, every consumer lets go of everything as soon as somebody joins or leaves.
2. Until it's all handed out again, <b>nobody</b> reads. With a large group, that can take a while.
3. The cooperative way moves only what must move. Here that's 2 of 6.
4. In the new protocol (since Kafka 4.0), the broker does the planning. You turn it on in the consumer with <code>group.protocol=consumer</code>.`),
table(["Strategy","How to set it","Good for"],["Range","<code>RangeAssignor</code>, or new: <code>group.remote.assignor=range</code>","Joining two topics"],["Round robin","<code>RoundRobinAssignor</code>","Even, but moves a lot"],["Cooperative sticky","<code>CooperativeStickyAssignor</code>","Old protocol, even and calm"],["<b>Uniform</b>","<code>group.protocol=consumer</code> (the default there)","New projects on Kafka 4"],["Static membership","<code>group.instance.id=reader-1</code>","Quick restarts without a rebalance"]),
{h:"3. Operating strategy: growing and restarting"},
fig("Adding a broker","A new broker is empty, and stays empty",`
a 0,0 3 brokers | disks 80% full | r
b 1,0 Broker 4 starts | 0 partitions | g
c 2,0 Make a plan | who gets what? | b
d 3,0 Copy slowly | with a speed limit | a
e 3,1 Copies in sync | then change leaders | t
f 2,1 Delete old copies | disks 60% full | t
g 1,1 Remove the limit | --verify | v
a>b 1
b>c 2
c>d 3
d>e 4 | t
e>f 4 | t
f>g 5 | v
1. You start a fourth broker. It registers with the controller.
2. Existing partitions <b>don't</b> move on their own. Only new topics use it. This surprises many people.
3. You make a plan and start it with a limit, for example 50 MB/s. Without one, copying can slow down the whole cluster.
4. Only when the new copies have caught up are the old ones deleted. 3 × 80% spread over 4 brokers makes 60%.
5. <code>--verify</code> checks that it's finished and takes the limit away. Tools such as Cruise Control do all this automatically.`),
code("Moving partitions to new brokers","bash",`# 1. Which topics?
echo '{"version":1,"topics":[{"topic":"orders"}]}' > topics.json

# 2. Let Kafka suggest a plan. Save the current one too: it's your way back
kafka-reassign-partitions.sh --bootstrap-server b1:9092 --generate \\
  --topics-to-move-json-file topics.json --broker-list "1,2,3,4"

# 3. Carry out the suggested plan (saved as plan.json), at most 50 MB/s
kafka-reassign-partitions.sh --bootstrap-server b1:9092 --execute \\
  --reassignment-json-file plan.json --throttle 50000000

# 4. Finished? This also removes the limit
kafka-reassign-partitions.sh --bootstrap-server b1:9092 --verify \\
  --reassignment-json-file plan.json`),
fig("Restarting without a break","For updates: one after the other",`
a 0,0 Healthy? | 0 under-replicated | b
b 1,0 Stop broker 1 | it hands over its leaders | g
c 2,0 Update, start | | a
d 3,0 Catching up | copies what it missed | v
e 3,1 Back in sync? | 0 under-replicated | b
f 2,1 Broker 2, then 3 | the same again | t
g 1,1 Leaders back | to the preferred ones | t
a>b 1
b>c 2
c>d 3
d>e 3
e>f 4 yes | t
f>g 5 | t
1. Begin only if all copies are in sync.
2. If you stop it properly, the broker first hands its leaders to others. Never use <code>kill -9</code>.
3. After the start, it fetches what it missed.
4. <b>Wait</b> until it's back in sync. If you stop the next one too early, two copies are missing and writing stops.
5. At the end, every partition gets its preferred leader back. Kafka also does this by itself after a few minutes.`),
{h:"4. Region strategy: one cluster or several?"},
fig("One cluster over three sites","Stretch cluster",`
[0,0,0,1] Site 1 | b
[1,0,1,1] Site 2 | t
[2,0,2,1] Site 3 | v
a 0,0 Controller | | a
b 1,0 Controller | | a
c 2,0 Controller | the third vote | a
d 0,1 Brokers | copy | b
e 1,1 Brokers | leader | t
f 2,1 Brokers | copy | v
a-b 1 | w
b-c 1 | w
e>d 2 < 10 ms | t
e>f 2 < 10 ms | t
1. One cluster, with its controllers spread over three sites. If one fails, two votes are left.
2. <code>acks=all</code> waits for another site, so nothing confirmed is lost. But every write pays for the distance. That's fine between zones of one region (often about 1 ms), and bad between continents (about 80 to 200 ms). If the third site has only a controller and no brokers, people call it <b>2.5 data centres</b>.`),
fig("Two clusters: one works, one waits","Active–passive",`
[0,0,1,1] Region Frankfurt: active | t
[2,0,3,1] Region Dublin: waiting | x
p 0,0 Producers | | b
k 1,0 Cluster main | | t
m 2,0 MirrorMaker 2 | copies all the time | a
s 3,0 Cluster backup | a few seconds behind | g
c 1,1 Consumers | at 1,000 | b
d 3,1 Consumers | start only in an emergency | x
p>k 1
k>c 1
k>m 2 topics
m>s 2
s>d 4 | r
c>d 3 positions too | v
1. Everything normally happens in Frankfurt.
2. <b>MirrorMaker 2</b> reads there and writes to Dublin. This is asynchronous, so writing in Frankfurt isn't slowed down.
3. It also translates the positions of the consumer groups, because the same event has a different offset in the other cluster.
4. If Frankfurt fails, you switch producers and consumers over. The last few seconds may be missing (RPO), and some events come twice. So make your consumers idempotent.`),
fig("Two clusters: both work","Active–active",`
[0,0,0,2] Frankfurt | t
[2,0,2,2] New York | v
a 0,0 orders | written by local apps | t
m 1,0 MirrorMaker 2 | both directions | a
b 2,0 orders | written by local apps | v
a2 0,1 us.orders | copy from New York | x
b2 2,1 eu.orders | copy from Frankfurt | x
c 0,2 Reads both | orders and us.orders | b
d 2,2 Reads both | orders and eu.orders | b
a>m 1 | t
b>m 1 | v
m>a2 2 | v
m>b2 2 | t
a2>c 3
b2>d 3
1. Each region writes into its own topic <code>orders</code>. That's fast for everyone.
2. The copy gets the name of its origin in front: <code>eu.orders</code>. That way, MirrorMaker sees where it comes from and doesn't copy it back in a circle.
3. Whoever needs everything reads both. Beware: if both regions change <b>the same</b> customer, you must decide who wins. It's easier if every customer has a home region.`),
table(["Pattern","Data lost if a region fails","Switching over","Effort","Choose it when"],["<b>One cluster, three zones</b>","Nothing if one zone fails. No help if the region fails","By itself, seconds","Low","Almost always the start"],["Stretch over nearby sites","Nothing that was confirmed","By itself, seconds","Medium","Sites are very close, and nothing may be lost"],["Active–passive","The last seconds","By hand or script, minutes","Medium","You need a plan for disasters"],["Active–active","The last seconds","The other region is already running","High","Users on several continents"],["Collecting centrally (hub and spoke)","Depends on the spoke","Not its purpose","Medium","Many branches, one analysis"]),
code("MirrorMaker 2: Frankfurt to Dublin","properties",`# mm2.properties, start with: connect-mirror-maker.sh mm2.properties
clusters = main, backup
main.bootstrap.servers = main1:9092,main2:9092
backup.bootstrap.servers = backup1:9092,backup2:9092

main->backup.enabled = true
main->backup.topics = orders.*, payments
backup->main.enabled = false

# Bring the positions of the consumer groups across as well
main->backup.sync.group.offsets.enabled = true
replication.factor = 3`),
{h:"5. Which strategy in which situation?"},
table(["Situation","Strategy"],["A payment must never get lost","3 copies, min ISR 2, <code>acks=all</code>, commit after the work"],["Click data, a little loss is fine","<code>acks=1</code>, no key, large batches, compression"],["One broken event blocks the queue","After 3 tries, put it in an error topic (dead letter queue) and go on"],["Keep 2 years of events","Tiered storage: old segments move to S3"],["Always the latest state per customer","<code>cleanup.policy=compact</code>"],["20 teams share a cluster","Quotas and access rights per team, and name rules such as <code>team.area.event</code>"],["Payments must not suffer from analysis","Two clusters, connected by mirroring"]),
cards(["How many partitions?","accent","Work it out with the Partition planner in <b>Kafka basics</b>","Plan for 1 to 2 years: later changes mix up the keys","Too many cost memory, open files and time after a failure"],["How many per broker?","gold","AWS recommends at most 1,000 for a Standard broker of size m5.large, copies included","Example: 100 topics × 12 partitions × 3 copies = 3,600. Over 6 brokers, that's 600 each","Measure your own load: the number is a guide, not a guarantee"],["On AWS","teal","<b>MSK Replicator</b> copies between clusters without servers of your own","<b>MSK Serverless</b> takes the sizing off your hands","Practise switching regions regularly, or it won't work when it counts"])
],
remember:["Choose the key by what must stay in order, then check whether one key is too big.","New brokers stay empty until you move partitions, with a speed limit.","Begin with one cluster over three zones. Add a second region only when you can name the RPO and RTO."],
traps:["Believing that mirroring is a backup. A deletion or a wrong event gets copied too.","Restarting several brokers at once.","Switching over to the other region for the first time in a real emergency."],
qc:[{q:"You add a fourth broker. What happens to the existing partitions?",o:["They spread out at once","They stay where they are until you reassign them","They are deleted","They get a fourth copy"],a:1,e:"Only new partitions use the new broker. Move the others with a plan and a throttle."},{q:"Why does MirrorMaker 2 translate offsets?",o:["For encryption","The same event can have a different offset in the other cluster","To save space","Because Dublin uses another language"],a:1,e:"Each cluster counts for itself. Without translation, consumers would start in the wrong place."}]});
window.GUIDE.concepts.push(
["Stretch cluster","kafka","One Kafka cluster over several nearby sites. Nothing confirmed is lost, but every write pays for the distance.","broker.rack=site-1"],
["MirrorMaker 2","kafka","Copies topics and consumer group positions from one Kafka cluster to another, asynchronously.","connect-mirror-maker.sh mm2.properties"],
["Follower fetching","kafka","Consumers read from a copy in their own zone, which saves traffic between zones.","client.rack=eu-west-1a"],
["Advertised listener","kafka","The address a broker gives to clients. They must be able to reach it.","advertised.listeners"],
["Under-replicated partition","kafka","A partition with copies that are missing or behind. Should be 0.","--describe --under-replicated-partitions"],
["Dead letter queue","kafka","An extra topic for events that couldn't be processed, so the rest can go on.","orders.dlq"]);
ask("kafka","Six brokers stand in three zones, but <code>broker.rack</code> isn't set. What's the danger?",["Kafka won't start","Several copies of a partition can end up in the same zone","Consumers can't log in","Offsets get lost"],1,"Without the setting, Kafka doesn't know which brokers fail together.");
ask("kafka","A company has two data centres and wants a stretch cluster. What's missing?",["More partitions","A third site, at least for a controller, so that a majority is left","A larger heap","ZooKeeper"],1,"With only two sites, one of them holds the majority. If that one fails, no new leaders can be chosen.");
ask("kafka","Two topics are joined by the same key. They have the same number of partitions. Which assignor fits?",["Range","Round robin","None","Sticky"],0,"Range gives the same partition numbers of both topics to the same consumer.");
ask("kafka","A broker was restarted. When may you restart the next one?",["At once","When no partition is under-replicated any more","After exactly 1 minute","Only the next day"],1,"Otherwise a second copy is missing, and writes with min ISR 2 are refused.");
ask("kafka","Frankfurt fails. The cluster in Dublin was fed by MirrorMaker 2. What must you expect?",["Nothing is ever missing","The last events may be missing, and some may be processed twice","All topics are empty","Dublin takes over by itself"],1,"The copying is asynchronous. Clients must be switched over, and consumers should be idempotent.");
