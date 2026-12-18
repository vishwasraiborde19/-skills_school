const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","An online shop uses all four",`
u 0,1 Customer | | b
a 1,1 Shop app | | a
r 2,0 Redis | cart, login: in under 1 ms | r
m 2,1 MongoDB | products, orders: the truth | t
e 2,2 Elasticsearch | search "lamp" | g
k 3,1 Kafka | "order 77 was placed" | v
w 4,0 Mail, invoice | | x
s 4,1 Warehouse | | x
x 4,2 Analysis | | x
u>a 1
a>r 2 | r
a>m 3 | t
a>e 4 | g
m>k 5 | v
k>w 6 | v
k>s 6 | v
k>x 6 | v
1. A customer uses the shop.
2. What must be fast and may be lost if need be is in <b>Redis</b>.
3. What must stay is in the database, here <b>MongoDB</b>.
4. Searching for words is <b>Elasticsearch</b>'s job. It gets a copy of the products.
5. If something happens, a message goes to <b>Kafka</b>.
6. Any number of others read it there, each at their own speed. The shop doesn't have to know them.`));
zero("gen",{title:"Start from zero: why isn't one database enough?",blurb:"What databases do, where data lives, and four tools with four jobs.",
lede:"No previous knowledge needed. First: what does a database do that a file can't? Then you'll see what each of the four systems is for, with an everyday picture for each. After that, the details in the other modules are much easier.",
tags:["memory","disk","key","document","event"],
analogy:{icon:"🏢",t:"An office",p:"<b>Redis</b> is the note on your desk: at hand, but it might be gone tomorrow. <b>MongoDB</b> is the filing cabinet: one folder per customer, with everything in it. <b>Elasticsearch</b> is the index at the back of a thick book: it tells you at once on which pages a word appears. <b>Kafka</b> is the logbook: everything that happens is written down in order, and nobody crosses anything out."},
remember:["One system holds the truth. The others have copies.","Memory is fast and forgets. Disk is slower and remembers.","Start with one database. Add others only when you have a real reason."],
traps:["Using all four from the start because large companies do.","Using Redis or Elasticsearch as the only place for important data."],
qc:[{q:"Where does the truth about orders belong?",o:["In Redis only","In a database that stores safely on disk","In Elasticsearch only","In the browser"],a:1,e:"If the cache or the search index is lost, you can rebuild them from it."},{q:"What is an event in Kafka?",o:["A party","A note that something has happened, such as \"order 77 was placed\"","A table","An error"],a:1,e:"Events describe the past, so they're never changed."}]},`
Database: A program that stores data safely and finds it again, for many users at once.
Key: The name under which you find something, such as cart:7.
Document: One record with all its fields, written as JSON.
Event: A note that something has happened.
Memory (RAM): Very fast, but empty after a power cut.
Cluster: Several machines that work as one.
Replica: A copy on another machine.`,
fig("Why not simply a file?","Two people sell the last ticket",`
[0,0,2,0]:1,2 A file | r
[0,1,3,1]:3,4 A database | t
a 0,0 Ana reads: 1 left | Ben reads: 1 left | b
b 1,0 Both write: 0 left | at the same time | g
c 2,0 2 tickets sold | one seat | r
d 0,1 Ana: take one | if there is one | b
e 1,1 Done, 0 left | one after the other | t
f 2,1 Ben: take one | if there is one | b
g 3,1 "Sold out" | correct | t
a>b 1
b>c 2 | r
d>e 3 | t
e>f 3
f>g 4 | t
1. Both programs read the file and see one ticket.
2. Both write, and the ticket is sold twice.
3. A database carries out such steps <b>one after the other</b>, or checks before writing.
4. It also finds one record among millions, survives power cuts and knows who may read what. That's why we have databases.`),
fig("The same shop, four ways to store","What does the data look like?",`
r 0,0 Redis | key → value | r
r2 1,0,3 cart:7 → { lamp: 1, bulb: 2 } | by name, at once | x
m 0,1 MongoDB | document | t
m2 1,1,3 { _id: 77, name: "Ana", items: [ lamp, bulb ], total: 65 } | all in one place | x
e 0,2 Elasticsearch | word → documents | g
e2 1,2,3 "lamp" → product 3, 18, 42 · "blue" → product 18, 90 | backwards, like an index | x
k 0,3 Kafka | log, in order | v
k2 1,3,3 0: placed 77 · 1: paid 77 · 2: placed 78 · 3: sent 77 | only append at the end | x
r>r2 1 | r
m>m2 2 | t
e>e2 3 | g
k>k2 4 | v
1. <b>Redis</b>: you know the name and get the value. Nothing is faster.
2. <b>MongoDB</b>: a whole document with lists inside it. Good if you need it together.
3. <b>Elasticsearch</b>: turned around. From the word to the documents that contain it.
4. <b>Kafka</b>: a list that only grows. Readers remember how far they've got.`),
fig("Which one do I take?","Four questions, one after the other",`
q 0,0 Is it the truth that must stay? | | b
d 0,1 Database | PostgreSQL or MongoDB | t
s 1,0 Do people search for words? | | b
e 1,1 + Elasticsearch | as a copy | g
c 2,0 Is it read very often? | | b
r 2,1 + Redis | as a cache | r
k 3,0 Must many others know? | | b
f 3,1 + Kafka | for events | v
q>d 1 yes | t
q>s 2
s>e 2 yes | g
s>c 3
c>r 3 yes | r
c>k 4
k>f 4 yes | v
1. Every system begins with one database. For most projects, that's enough for a long time.
2. If searching in the database isn't good enough, put a search engine next to it.
3. If the database has too much to read, add a cache.
4. If more and more systems want to know what happened, events help. Each additional system must be looked after, updated and monitored.`),
code("Try them out with Docker","bash",`docker run -d --name redis redis            # a note on the desk
docker exec -it redis redis-cli
  SET hello "world"
  GET hello
  INCR visits            # 1, then 2, 3 …

docker run -d --name mongo mongo            # a filing cabinet
docker exec -it mongo mongosh
  db.orders.insertOne({ customer: "Ana", items: ["lamp"], total: 40 })
  db.orders.find({ customer: "Ana" })

docker rm -f redis mongo                    # clean up`),
table(["System","Good at","Not good at","Everyday picture"],["Redis","Speed, counters, rankings","Large amounts, safe storage","A note on the desk"],["MongoDB","Whole records with changing fields","Many links between records","A folder in a cabinet"],["Elasticsearch","Searching text, filtering logs","Being the only copy","The index of a book"],["Kafka","Passing on events, replaying","Finding a single record","A logbook"]));
add("choose","gen",`
Source of truth: The one system whose data counts.
Transaction: All steps together, or none.
Schema: The rules about which fields a record has.
Access pattern: How you'll ask for the data. Think of this first.`,
fig("Keeping copies up to date","The price of a lamp changes",`
[0,0,2,0]:1,2 Writing to both yourself | r
[0,1,3,1]:3,4 Change log | t
a 0,0 App: new price | | b
b 1,0 Database: 29 € | worked | t
c 2,0 Search: still 35 € | was just restarting | r
d 0,1 App: new price | | b
e 1,1 Database: 29 € | notes every change | t
f 2,1 Kafka | reads the notes | v
g 3,1 Search: 29 € | a moment later | g
a>b 1
b>c 2 fails | r
d>e 3
e>f 3 | v
f>g 4 | g
1. The app writes first to the database and then to the search.
2. If the second step fails, they say different things, for good.
3. Better: write only to the database. A tool reads its change log and passes everything on. That's <b>change data capture</b>.
4. If the search is down, the changes wait in Kafka. It catches up later.`));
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
b 2,1 Partition 1 | 0 1 2 3 4 5 ← new | v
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
add("mongo","mongo",`
Collection: A drawer full of documents, like a table.
Field: One piece of data in a document, such as name.
Embed: Store it directly inside the document.
Reference: Only store the number of another document.
Index: A sorted list, so that not every document must be read.`,
fig("Embed or reference?","A blog post, its comments and its author",`
p 0,1 Post | title, text | t
q 1,0 Read together and few? | | b
r 1,2 Grows without end, or shared by many? | | b
e 2,0 Embed | tags: ["tea", "home"] | g
f 2,2 Reference | author_id: 12 | v
x 3,0 One question is enough | fast | t
y 3,2 Author changes the name | one place only | t
z 3,1 A million comments? | limit: 16 MB per document | r
p>q 1
p>r 2
q>e 1 yes | g
r>f 2 yes | v
e>x 3 | t
f>y 4 | t
z>f 5 | r
1. Tags always belong to the post, and there are few. So put them in.
2. The author has written many posts. Store only the number.
3. Embedded data comes with one question.
4. Referenced data is changed in only one place.
5. Comments can become many. A document may have at most 16 MB, so they get their own collection.`));
add("mongoscale","mongo",`
Primary: The server that accepts all writes.
Secondary: A server with a copy.
Replica set: A primary and its copies.
Election: The choice of a new primary.
Shard key: The field that decides on which server a document lives.`,
fig("The main server fails","A replica set with three members",`
a 0,0 Primary | accepts writes | t
b 1,0 Secondary 1 | copy | b
c 1,1 Secondary 2 | copy | b
x 0,1 Primary fails | | r
v 2,0 Election | 2 of 3 votes = majority | g
n 3,0 Secondary 1 | is now primary | t
o 3,1 Old server returns | becomes a secondary | x
a>b 1 copies
a>c 1
a>x 2 | r
b>v 3 vote | g
c>v 3 vote | g
v>n 4 | t
n-o 5 | w
1. Every change goes to the primary. The copies follow.
2. It fails. The others notice, because the regular sign of life is missing for 10 seconds.
3. They vote. For that they need a <b>majority</b>, hence three servers and not two.
4. Usually within about 12 seconds there's a new primary. The driver finds it by itself.
5. If the old one comes back, it catches up and stays a copy.`));
add("redis","redis",`
String: One value under one name.
Hash: Several fields under one name, like a small record.
List: Values in order, such as a waiting line.
Set: Each value only once.
Sorted set: Each value has a number and is kept in order.
TTL: After how many seconds a key disappears by itself.
Atomic: Nobody can get in between.`,
fig("The right drawer for each job","Five kinds of data in Redis",`
a 0,0 Count visits | | b
b 0,1 User profile | | b
c 0,2 Waiting line | | b
d 0,3 Who was here today? | | b
e 0,4 High scores | | b
a1 1,0 String | INCR visits | r
b1 1,1 Hash | HSET user:7 name Ana | r
c1 1,2 List | LPUSH and RPOP | r
d1 1,3 Set | SADD today 7 | r
e1 1,4 Sorted set | ZADD score 950 Ana | r
a2 2,0 1842 | never counts wrongly | t
b2 2,1 One field at a time | | t
c2 2,2 First in, first out | | t
d2 2,3 Doubles don't count | | t
e2 2,4 Top 10 at once | always sorted | t
a>a1 1
a1>a2 1 | t
b>b1 2
b1>b2 2 | t
c>c1 3
c1>c2 3 | t
d>d1 4
d1>d2 4 | t
e>e1 5
e1>e2 5 | t
1. A string can also be a number. <code>INCR</code> adds one, and even with a thousand users at once, none is lost.
2. A hash holds a small record. You can read or change single fields.
3. A list is a waiting line: in at the front, out at the back.
4. A set contains each value only once. Ideal for "how many different visitors?"
5. A sorted set is always in order. Rankings need no calculation.`));
add("redisprod","redis",`
Persistence: Writing memory to disk as well, so that it survives a restart.
RDB: A photo of everything, every few minutes.
AOF: A diary of every change.
maxmemory: How much memory Redis may use.
Eviction: Deleting old entries when it's full.
Sentinel: Watches the servers and appoints a new one after a failure.`,
fig("How much may you lose?","The power fails at 12:04:30",`
n 0,0 Nothing saved | | r
r 0,1 RDB: a photo every 5 min | last one at 12:00 | g
a 0,2 AOF: diary, saved every second | last one at 12:04:29 | t
n1 1,0 Everything gone | starts empty | r
r1 1,1 4½ minutes gone | starts quickly | g
a1 1,2 About 1 second gone | starts more slowly | t
n2 2,0 Fine for a pure cache | it fills up again | x
r2 2,1 Good as a backup | small file | x
a2 2,2 For logins and carts | both together is common | x
n>n1 1 | r
n1-n2 1 | w
r>r1 2 | g
r1-r2 2 | w
a>a1 3 | t
a1-a2 3 | w
1. Without saving, Redis starts empty. That's all right for a pure cache. But be careful: all requests then hit the database at once.
2. <b>RDB</b> takes a photo from time to time. Everything since the last photo is lost.
3. <b>AOF</b> writes down every change. At most about a second is missing. Many use both.`));
add("elastic","es",`
Inverted index: From the word to the documents.
Token: One word after the text has been cut up.
Analyzer: Cuts up text and tidies it, such as Running → run.
Score: How well a document fits. The best ones come first.
Mapping: Which field has which type.
Shard: One part of the index.`,
fig("What happens to a sentence","\"The Blue Lamps are GREAT!\"",`
a 0,0 "The Blue Lamps are GREAT!" | | b
b 1,0 Cut up | The · Blue · Lamps · are · GREAT | v
c 2,0 Lower case | the · blue · lamps … | v
d 3,0 Tidy up | blue · lamp · great | v
i 3,1 Index | lamp → doc 5, doc 9 | g
s 1,1 Search "lamp" | goes through the same steps | a
t 2,1 doc 5 and doc 9 | best one first | t
a>b 1
b>c 2
c>d 3
d>i 4
s>t 5
t-i 5 | w
1. The text is cut into words.
2. All letters become small, so Lamp and lamp are the same.
3. An English analyzer also drops words like "the" and shortens plurals. The standard one only does steps 1 and 2.
4. For every word, the index notes in which documents it appears.
5. Your search goes through the same steps. So "lamp" also finds "Lamps".`));
add("elasticops","es",`
Primary shard: The original of one part of the index.
Replica shard: A copy on another machine.
Green, yellow, red: All copies there, some copies missing, some data missing.
ILM: Rules for how old indexes move and are deleted.
Heap: The memory of the Java program behind Elasticsearch.`,
fig("What does the colour mean?","An index with two shards and one copy each",`
[0,0,2,0]:1 Green | t
[0,1,2,1]:2 Yellow | g
[0,2,2,2]:3 Red | r
a 0,0 Node 1: P1, R2 | | t
b 1,0 Node 2: P2, R1 | | t
c 2,0 All there | one machine may fail | x
d 0,1 Node 1: P1, P2 | P2 took over | g
e 1,1 Node 2 is gone | | r
f 2,1 Everything can be found | but the copies are missing | x
g 0,2 Node 1 is gone too | | r
h 1,2 Node 2 is gone | | r
i 2,2 Data is missing | act now | x
a-b 1 | w
b-c 1 | w
d-e 2 | w
e-f 2 | w
g-h 3 | w
h-i 3 | w
1. <b>P</b> is an original, <b>R</b> its copy. They're never on the same machine.
2. One machine fails. The copy R2 becomes an original, and all searches still work. Yellow is a hint, not a disaster. With a single machine, it's always yellow.
3. If the second fails as well, parts are missing. The cluster is <b>red</b>.`));
add("internals","gen",`
Append: Write at the end, without changing anything. The fastest way to write.
Segment: A file that isn't changed any more.
Merge: Make one large file out of several small ones.
Page cache: The operating system keeps files in memory.
Bloom filter: Says quickly "definitely not in here" or "perhaps".`,
fig("The trick that many systems share","Collect, sort, write, merge",`
w 0,0 Writes | in any order | b
l 1,0 Log | append at once, for safety | g
m 1,1 Collect in memory | sorted | v
f 2,1 File 1, file 2, file 3 | never changed again | a
g 3,1 One large file | old versions are dropped | t
r 2,0 Read | memory first, then files | x
w>l 1 | g
w>m 2 | v
m>f 3 full
f>g 4 merge | t
r-m 5 | w
r-f 5 | w
1. First each change goes to the end of a log. If the power fails, nothing is lost.
2. At the same time it's collected in memory.
3. When enough has come together, it's written to disk as one sorted file. One large piece is much faster than many small ones.
4. In the background, files are merged and old versions thrown away.
5. Reading must look in several places. So these systems write quickly and have to make an effort when reading. Elasticsearch works nearly like this, and many databases too.`));
ask("choose","Your small shop has 200 customers. What do you start with?",["All four systems","One ordinary database","Kafka and Elasticsearch","Only Redis"],1,"Add others when you can name the problem that they solve.");
ask("kafka","Why do all events of one customer get the same key?",["To save space","So they land in the same partition and stay in order","So they can be deleted","Because Kafka doesn't accept others"],1,"Order is only guaranteed within a partition.");
ask("redis","A counter is used by 1,000 users at once. Why <code>INCR</code> and not GET, +1, SET?",["INCR is shorter","INCR is one step that nobody can get in between","GET is forbidden","SET is slower"],1,"Otherwise two users read the same number, and one count is lost.");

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
b1>b3 3 | b
b3>b5 3 | t
1. The <b>controllers</b> store no orders or payments. They keep the list of brokers, topics and leaders. One is active, and the others hold the same list.
2. The <b>brokers</b> store the events and talk to producers and consumers. Two stand in each zone.
3. Every partition has three copies, <b>one per zone</b>. Writing goes to the leader, and the copies fetch from it.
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
d 0,1 Brokers | leader | b
e 1,1 Brokers | copy | t
f 2,1 Brokers | copy | v
a-b 1 | w
b-c 1 | w
d>e 2 < 10 ms | b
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
