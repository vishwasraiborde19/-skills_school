mod("kafkastrat","kafka",{id:"kafkaeco",title:"Kafka: processing, security and quotas",short:"Kafka ecosystem",blurb:"Kafka Streams, ksqlDB, share groups, ACLs, SASL, quotas and monitoring.",
lede:"Storing events is the beginning. Now you want to calculate with them while they flow, decide who may read what, and make sure that one team doesn't slow down all the others.",
tags:["Streams","ksqlDB","state store","ACL","quota","share group"],
analogy:{icon:"🏭",t:"The conveyor belt",p:"The topic is a conveyor belt. <b>Kafka Streams</b> is a worker at the belt who counts, sorts and puts new parcels on a second belt. In a notebook they keep the running totals (<b>state store</b>). <b>ACLs</b> are the door with a list of names, and <b>quotas</b> make sure that nobody blocks the belt."},
remember:["Stream = what happened. Table = the latest state. You can turn one into the other.","Streams keeps its state locally and saves every change in a changelog topic.","Security has three layers: TLS (nobody listens), SASL (who are you?), ACL (what may you do?)."],
traps:["Joining two topics with different partition counts. Equal keys then aren't with the same worker.","Monitoring only the brokers. Users notice consumer lag first."],
qc:[{q:"A Kafka Streams app crashes and starts on another machine. Where does its state come from?",o:["It's lost","From the changelog topic in Kafka","From ZooKeeper","From the producer"],a:1,e:"Every change of the local store is also written to a compacted topic."},{q:"What does a share group do differently from a consumer group?",o:["Several consumers can work on the same partition and confirm each event separately","It encrypts","It has no offsets and loses data","It needs a key"],a:0,e:"It behaves like a classic queue. There's no guaranteed order for that."}]},`
Stream processing: Calculating while the events arrive, not at night.
State store: The notebook of a stream app, usually RocksDB on the local disk.
Window: A period over which you count, such as 5 minutes.
ksqlDB: Stream processing written as SQL, by Confluent.
ACL: A rule such as "Ana may read topic orders".
SASL: The login procedure at the broker, for example SCRAM or OAuth.
Quota: An upper limit per user, such as 10 MB/s.`,
fig("Orders per minute, live","A Kafka Streams app",`
t 0,0 Topic orders | 3 partitions | b
a 1,0:1,2 App, copy 1 | partitions 0 and 1 | a
b 1,1:1 App, copy 2 | partition 2 | a
s 2,0:2 State store | Berlin, 12:00 → 17 | g
o 3,0 Topic per-minute | result | t
c 2,1:4 Changelog topic | copy of the notebook | v
d 3,1 Dashboard, alarm | | x
t>a 1
t>b 1
a>s 2 | g
s>o 3 | t
s>c 4 | v
c>b 5 | r
o>d 3 | t
1. A Streams app is an ordinary Java program. Start it twice, and the copies share the partitions, like any consumer group.
2. For counting, it needs a memory. It's on the local disk, so it's fast.
3. Results go into a new topic, and others can use them.
4. Each change is also stored in Kafka.
5. If copy 1 dies, copy 2 rebuilds the notebook from there and goes on. With <code>processing.guarantee=exactly_once_v2</code>, nothing is counted twice within Kafka.`),
code("The same task in three languages","sql",`-- ksqlDB: a table that keeps itself up to date
CREATE STREAM orders (city VARCHAR, total DOUBLE)
  WITH (KAFKA_TOPIC='orders', VALUE_FORMAT='JSON');

CREATE TABLE per_minute AS
  SELECT city, COUNT(*) AS n, SUM(total) AS revenue
  FROM orders WINDOW TUMBLING (SIZE 1 MINUTE)
  GROUP BY city EMIT CHANGES;

-- Kafka Streams (Java):
--   orders.groupBy((k, o) -> o.city())
--         .windowedBy(TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(1)))
--         .count().toStream().to("per-minute");

-- Flink SQL: stronger with large state and late events
--   SELECT city, window_start, COUNT(*)
--   FROM TUMBLE(TABLE orders, DESCRIPTOR(ts), INTERVAL '1' MINUTES)   -- older versions: TABLE(TUMBLE(...))
--   GROUP BY city, window_start, window_end;`),
table(["Tool","What it is","Take it when"],["Plain consumer","Your own loop","Each event stands alone"],["Kafka Streams","A Java library in your app","Counting and joining, without another cluster"],["ksqlDB","SQL on top of Streams","Quick results without Java"],["Flink","Its own cluster","Large state, many sources, late events"],["Kafka Connect","Ready-made connectors","Only moving data in or out"]),
fig("Three questions at the door","A consumer wants to read",`
c 0,0 Consumer | team analysis | b
t 1,0 TLS | nobody can listen in | t
s 2,0 SASL | who are you? | g
a 3,0 ACL | may you do it? | r
k 4,0 Topic orders | | v
q 3,1 Quota | at most 20 MB/s | x
n 1,1 No rule? Refused | if super.users and authorizer are set | x
c>t 1
t>s 2
s>a 3
a>k 4 | t
k-q 5 | w
1. Everything runs through TLS.
2. SASL checks the identity: SCRAM (password), OAUTHBEARER (token), GSSAPI (Kerberos) or client certificates with mTLS.
3. The ACL decides: this user may <b>read</b> topic orders with group analysis. A consumer needs both: the topic <b>and</b> the group.
4. Only then does data flow.
5. The quota slows down clients that are too greedy. They get no error, only answers with a delay.`),
code("Rights and limits","bash",`# Analysis may read orders, with groups that begin with "analysis-"
kafka-acls.sh --bootstrap-server b1:9092 --command-config admin.properties --add \\
  --allow-principal User:analysis --operation Read --topic orders
kafka-acls.sh --bootstrap-server b1:9092 --command-config admin.properties --add \\
  --allow-principal User:analysis --operation Read \\
  --group analysis- --resource-pattern-type prefixed

# At most 20 MB/s reading
kafka-configs.sh --bootstrap-server b1:9092 --command-config admin.properties --alter \\
  --entity-type users --entity-name analysis --add-config 'consumer_byte_rate=20971520'`),
table(["Watch this","Healthy","If not"],["Under-replicated partitions","0","A broker is missing or too slow"],["Offline partitions","0","Act immediately: data isn't reachable"],["Active controllers in the cluster","Exactly 1","Check the quorum"],["Consumer lag","Stays about the same","Consumers too slow or stuck"],["Request handler idle","Above about 30%","Broker overloaded"],["Disk usage","Below about 80%","Shorten retention, tiered storage, more brokers"])
);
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
mod("redisprod","redis",{id:"redisdeep",title:"Redis: Lua, bitmaps, geo and caching in the client",short:"Redis in depth",blurb:"Atomic scripts, rate limiters, special data types, client-side caching, locks and ACLs.",
lede:"Redis looks like a table of keys and values. Its real power is in the operations that happen inside the server: count, sort, find places nearby, and several steps at once without anyone getting in between.",
tags:["Lua","bitmap","HyperLogLog","geo","client-side caching","ACL"],
analogy:{icon:"👨‍🍳",t:"The cook with a recipe",p:"Instead of calling \"Salt!\", waiting, \"Stir!\", waiting, you give the cook a whole <b>recipe</b> (Lua script). They work through it without interruption. No other order gets in between, and you walk to the kitchen only once."},
remember:["A Lua script or function runs as a whole: nobody gets in between.","Bitmaps: yes/no for millions. HyperLogLog: how many different ones, about. Geo: what's nearby.","A lock needs an expiry time and an owner, and you may only release your own."],
traps:["Long Lua scripts. They block everyone.","<code>KEYS *</code> in production. Use <code>SCAN</code>."],
qc:[{q:"You want to check and count in one step, with 500 servers at the same time. What do you use?",o:["GET, then SET","A Lua script","Two connections","KEYS"],a:1,e:"The script runs completely before the next command."},{q:"How many different visitors came today, with 1% error allowed and almost no memory?",o:["A list","HyperLogLog","A stream","A lock"],a:1,e:"PFADD and PFCOUNT need at most 12 KB, even for billions."}]},`
Lua script: A small program that runs inside the server, without interruption.
Bitmap: A long row of zeros and ones, one per user.
HyperLogLog: Estimates how many different things there were, in at most 12 KB.
Geo: Stores places and finds those nearby.
Client-side caching: The client keeps values itself, and Redis tells it when they change.
Pipeline: Sending many commands at once without waiting for each answer.
Fencing token: A rising number that tells late lock holders apart from the current one.`,
sq("Rate limiter: at most 10 requests per minute","Why one script instead of three commands",`Server A|shop ; Redis| ; Server B|shop
0>1 1 GET n → 9 | r
2>1 1 GET n → 9 | r
0>1 1 both write 10: 11 get through | r
0>1 2 EVAL script(user:7) | b
1! 2 INCR → 10, set expiry, check
1>0 2 allowed
2>1 3 EVAL script(user:7) | b
1>2 3 refused, 41 s left
1. With separate commands, both servers read 9 and both let their request through.
2. The script counts, sets the expiry time and checks, all in one go.
3. The next one gets a clear answer. No race is possible any more.`),
code("The script, and the special data types","bash",`# Rate limiter: 10 per 60 s. Returns 1 = allowed, 0 = refused
redis-cli EVAL "
  local n = redis.call('INCR', KEYS[1])
  if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
  if n > tonumber(ARGV[1]) then return 0 end
  return 1" 1 rate:user:7 10 60

# Bitmap: was user 4711 here today? 10 million users = 1.25 MB
redis-cli SETBIT seen:2026-12-18 4711 1
redis-cli BITCOUNT seen:2026-12-18                        # how many today
redis-cli BITOP AND both seen:2026-12-17 seen:2026-12-18  # here on both days

# HyperLogLog: different visitors, roughly
redis-cli PFADD visitors ana ben ana
redis-cli PFCOUNT visitors                                # 2

# Geo: shops within 2 km (longitude, latitude)
redis-cli GEOADD shops 13.40 52.52 berlin1 13.45 52.51 berlin2
redis-cli GEOSEARCH shops FROMLONLAT 13.41 52.52 BYRADIUS 2 km ASC WITHDIST

# A lock: only if free (NX), 10 s at most (PX), with an owner
redis-cli SET lock:order:77 server-a-91c NX PX 10000`),
fig("Client-side caching","Even faster than 1 ms",`
a 0,0 App | own small memory | b
r 1,0 Redis | remembers who read what | r
b 2,0 Another app | changes the price | g
a2 0,1:1 Second read | 0 ms, no network | t
i 1,1 "product:3 changed" | message to the app | v
a-a2 1 | w
a>r 2 CLIENT TRACKING | b
b>r 3 SET | g
r>i 4 | v
i>a2 4 | v
1. The app keeps values it has read in its own memory. The second time, there's no request at all.
2. With <code>CLIENT TRACKING ON</code>, Redis remembers who has which key.
3. If somebody changes the value …
4. … Redis tells the app, and it throws its copy away. Good for hot keys that everyone reads constantly.`),
table(["Problem","How to find it","Remedy"],["One key is read constantly (hot key)","<code>redis-cli --hotkeys</code> (needs an LFU policy)","Client-side caching, copies under several names"],["One value is huge (big key)","<code>redis-cli --bigkeys</code>","Divide it up, delete with <code>UNLINK</code>"],["One command is slow","<code>SLOWLOG GET 10</code>","SCAN instead of KEYS, smaller ranges"],["Memory is full","<code>INFO memory</code>, <code>maxmemory-policy</code>","TTL on everything that's a cache"]),
cards(["Who may do what? ACL","teal","<code>ACL SETUSER shop on >secret ~cart:* +@read +@write -@dangerous</code>","Only keys beginning with cart:, and no dangerous commands","Never open Redis to the internet without TLS and a password"],["Valkey","blue","A free continuation of Redis 7.2 under the Linux Foundation, since 2024","The same commands for almost everything","AWS ElastiCache offers it, usually cheaper"],["Is a Redis lock safe?","red","Good enough to avoid double work","Not for money: a pause in your program can outlast the lock","If it must be right: fencing token, or a lock in the database"])
);
mod("elasticops","es",{id:"elasticdeep",title:"Elasticsearch: ingest, fuzzy search, vectors and Kibana",short:"Search in depth",blurb:"Pipelines, Logstash, synonyms, typos, kNN, paging, data streams and cluster roles.",
lede:"A good search forgives typing errors, knows that a sofa is a couch, and understands what you mean. Before that, the data must get in cleanly. And behind it all, the cluster must not choke on a single bad query.",
tags:["ingest","Logstash","Kibana","synonyms","fuzziness","kNN","data stream"],
analogy:{icon:"🧑‍🏫",t:"The good librarian",p:"You say \"blu coutch\". A bad computer finds nothing. A good librarian thinks: you mean <b>blue</b> (typo), a couch is also a <b>sofa</b> (synonym), and perhaps you'd also like an armchair (<b>vectors: similar meaning</b>)."},
remember:["Beats or Elastic Agent collect, Logstash transforms, Elasticsearch searches, Kibana shows.","Words (BM25) for exact terms, vectors for meaning, and both together are usually best.","Page through results with search_after, not with a large from."],
traps:["Synonyms at index time: after each change you must index everything again. Better at search time.","Letting users write free wildcard queries such as *a*. They can bring the cluster to its knees."],
qc:[{q:"A user types \"lampp\" and finds nothing. What helps?",o:["More shards","fuzziness: \"AUTO\" in the match query","A larger heap","A new index every day"],a:1,e:"It also finds words with one or two different letters."},{q:"Someone opens page 5,000 of the results, and the cluster gets slow. Why?",o:["Every shard must sort all hits up to there and send them","The network is slow","Kibana is open","Too few synonyms"],a:0,e:"That's why 10,000 is the limit. Use search_after with a point in time."}]},`
Ingest pipeline: Small steps that change a document before it's stored.
Logstash: A program that takes in data from many sources, transforms it and passes it on.
Beats and Elastic Agent: Small collectors on each server.
Kibana: The interface: dashboards, search, administration.
Synonym: Another word with the same meaning: sofa = couch.
Fuzziness: How many letters may be wrong.
kNN: Finds the nearest vectors, that is, things with a similar meaning.
Data stream: One name for many indexes over time, for logs.
Percolator: Search turned around: you store queries and ask which ones match a new document.`,
fig("From the log line to the dashboard","What each part does",`
s 0,0 Server | 1 line of text | b
b 1,0 Beats / Agent | collects, buffers | t
l 2,0 Logstash | many sources, complex | g
i 2,1 Ingest pipeline | in the cluster, simple | g
e 3,0 Elasticsearch | data stream logs-shop | v
k 4,0 Kibana | chart, alarm | a
h 3,1 Hot → warm → delete | ILM | x
s>b 1
b>l 2 | g
b>i 2 | g
l>e 3 | v
i>e 3 | v
e>k 4
e-h 5 | w
1. A small program collects new lines. If the cluster is down, it waits.
2. The text becomes fields: time, IP, status. Simple things are done by an <b>ingest pipeline</b>, complex ones with several targets by <b>Logstash</b>.
3. It's stored in a <b>data stream</b>. Behind the name are many indexes, always with one that's written to.
4. <b>Kibana</b> shows it and raises alarms.
5. Index lifecycle management moves old indexes to cheaper machines and deletes them in the end.`),
code("Pipeline, synonyms, typos","json",`PUT _ingest/pipeline/web
{ "processors": [
    { "grok":  { "field": "message", "patterns": ["%{IP:client} %{WORD:method} %{URIPATH:path} %{NUMBER:status:int}"] } },
    { "geoip": { "field": "client" } },
    { "remove":{ "field": "message" } } ] }

PUT products
{ "settings": { "analysis": {
    "filter":   { "syn": { "type": "synonym_graph", "synonyms": ["sofa, couch", "tv, television"] } },
    "analyzer": { "find": { "tokenizer": "standard", "filter": ["lowercase", "syn"] } } } },
  "mappings": { "properties": {
    "name":   { "type": "text", "search_analyzer": "find" },
    "vector": { "type": "dense_vector", "dims": 384, "similarity": "cosine" } } } }

GET products/_search
{ "query": { "match": { "name": { "query": "blu coutch", "fuzziness": "AUTO", "prefix_length": 1 } } } }`),
fig("Words and meaning together","Hybrid search for 'something to sit on outside'",`
q 0,0 Question | something to sit on outside | b
t 1,0 Words: BM25 | finds "outside light" | g
v 1,1 Meaning: kNN | finds "garden chair" | v
r 2,0 Put together: RRF | rank counts, not points | a
e 3,0 Result | garden chair, bench | t
m 0,1 Model | text → 384 numbers | x
q>t 1 | g
q>m 2 | w
m>v 2 | v
t>r 3
v>r 3
r>e 4 | t
1. Classic search needs the same words. "Garden chair" has none in common with the question.
2. A model turns texts into vectors. Similar meaning = small distance. kNN finds the nearest, usually with the HNSW procedure: a little inexact, but very fast.
3. The points of the two can't be compared. <b>Reciprocal rank fusion</b> adds 1 ÷ (60 + rank) from both lists.
4. Article numbers and names are found by words, descriptions by meaning.`),
table(["Cluster detail","What you need to know"],["Master nodes","3 that only look after the cluster. They elect a leader by majority"],["Data nodes","Hot (fast disks), warm, cold. Set through node roles"],["Ingest and coordinating nodes","Transform data, and collect partial results"],["Circuit breaker","Stops a query before memory runs out: <code>CircuitBreakingException</code>. The query is too large, not the cluster too small"],["Deep paging","<code>from + size</code> up to 10,000. After that, <code>search_after</code> with a point in time"],["Cross-cluster search / replication","Search in several clusters, or keep a copy in another region"],["OpenSearch","A separate development of Elasticsearch 7.10, since 2021. AWS offers it as a service"])
);
ask("kafka","A consumer gets <code>GroupAuthorizationException</code> although it may read the topic. What's missing?",["The right to read the consumer group","More partitions","A key","A larger heap"],0,"A consumer needs Read on the topic and on the group.");
ask("mongo","97% of orders are closed. You only ever search the open ones by date. Which index is best?",["A partial index for open orders","A text index","An index on every field","No index"],0,"It contains only 3% of the documents, so it's small and cheap to maintain.");
ask("redis","Why does a lock in Redis need an expiry time?",["So that it isn't held for ever if its owner crashes","To save memory","Because NX demands it","For encryption"],0,"Without PX, nobody could continue after a crash.");
ask("es","Article number AB-1234 must be found exactly, but descriptions by meaning. What do you choose?",["Only vectors","Hybrid: words plus vectors","Only wildcards","Two clusters"],1,"Vectors are weak with numbers and names, words are weak with meaning.");
lab({title:"Hands-on lab: all four on your laptop",blurb:"Start, use, kill and repair Kafka, MongoDB, Redis and Elasticsearch.",lede:"Start only one system at a time if your computer has less than 16 GB of memory. The Kafka part needs three brokers: the Apache Kafka repository contains ready-made Docker Compose examples for that (docker/examples).",
remember:["You only believe in fail-over after you've pulled the plug yourself."],traps:["Trying this with real data.","Leaving containers open to the network without a password."],
qc:[{q:"You stop one of three brokers (RF 3, min ISR 2). What should you see?",o:["Writes continue, and some partitions are under-replicated","Everything stops","Topics are deleted","Nothing changes in --describe"],a:0,e:"Two copies are enough. After the restart, the third catches up."}]},
[["Kafka: start 3 brokers, create a topic with 6 partitions and RF 3, look at <code>--describe</code>","Leaders are spread over the brokers","Topology, live"],["Write with a key, read with two consumers in one group","Each gets 3 partitions, equal keys stay together","Keys, groups"],["<code>docker stop</code> one broker while writing","A short pause, then it goes on. ISR shows only 2","Election, ISR"],["Stop a second one","<code>NOT_ENOUGH_REPLICAS</code>: one copy is left, and 2 are required","min.insync.replicas protects you"],["MongoDB: insert 1 million orders, run <code>explain(\"executionStats\")</code> before and after an index","COLLSCAN becomes IXSCAN, and docsExamined falls from 1,000,000 to a few","Indexes"],["MongoDB: validate a wrong document","<code>Document failed validation</code>","Rules in the database"],["Redis: run the rate limiter script 12 times","10 times 1, then 0","Atomic scripts"],["Redis: <code>CONFIG SET maxmemory 5mb</code>, policy allkeys-lru, write 100,000 keys","Old keys disappear, <code>evicted_keys</code> rises","Eviction"],["Elasticsearch: index 20 products, search for \"coutch\" with and without fuzziness","First 0 hits, then 1","Typing errors"],["Elasticsearch: <code>_analyze</code> with your analyzer and the word \"couch\"","The words sofa and couch","What's really searched for"]]);
