// ===== ARCHITECTURE AND INTERNALS =====   Lines with es> are run by content/anim/dbtest.js
mod("elastic","ein",{id:"esarch",title:"Architecture: nodes, roles and the cluster state",short:"Architecture",blurb:"Who does what in a cluster, how a document finds its shard, and the one map that everybody has to know.",
lede:"An Elasticsearch cluster is a group of servers that look <b>like one</b> from outside. You can ask any of them. Inside, they've split up the work: one keeps <b>the map</b>, several keep <b>the data</b>, others receive guests. Here you see who does what, and how a document finds its place.",
tags:["node roles","master","data","ingest","coordinating","cluster state","routing","9200/9300"],
analogy:{icon:"🏛️",t:"The library with several houses",p:"You can go to <b>any counter</b>. The librarian there looks at <b>the plan</b> (which shelf is in which house?), sends messengers to all the houses concerned, and puts together one answer. There's exactly one person who may <b>change the plan</b>: the head (master). They never carry a book themselves."},
remember:["The master looks after the map, not the data. Requests don't go through it.","Every node knows the whole map, so any node can take any request.","Shard = hash(ID) modulo number of shards. That's why the number can't simply be changed."],
traps:["Data, master and everything else on three overloaded machines. If the heap is full of searches, the master drops out as well.","Thousands of tiny indices. Each one makes the map larger, and the map is on every node."],
qc:[{q:"An index has 5 primary shards. Why can't you simply set 6?",o:["Because of the licence","The place is calculated from the number: nearly all documents would suddenly belong elsewhere","6 isn't a prime number","The disk is too small"],a:1,e:"You need a new index: with _split (a multiple) or _reindex."},{q:"The master fails. What happens to searches that are running?",o:["All of them stop","They go on: data nodes answer by themselves, with the last map","They go to the backup","The data's lost"],a:1,e:"Without a master, only changes to the map are impossible, and by default, writing is refused too."}]},`
Node: One running Elasticsearch, normally one per server.
Role: What a node is allowed to do: master, data, ingest, ml …
Cluster state: The map: which indices, which fields, which shard is where.
Coordinating node: The one that received your request and gathers the answers.
Shard: A piece of an index. Inside, it's a complete Lucene search engine.
Primary and replica: The first copy of a shard, and further ones.
Routing: Calculating which shard a document belongs to.`,
{h:"Watch it happen"},
anim("One request, three kinds of node","Who does what?",`
box c 0,1.3,2.2 Shop | GET /products | b
box k 3.2,1.3,2.8 Node 5 | coordinating | v
box m 3.2,0,2.8 Node 1 | master | g
box d1 7.4,0,4.2 Node 2: data | P0, R1 | t
box d2 7.4,1.3,4.2 Node 3: data | P1, R2 | t
box d3 7.4,2.6,4.2 Node 4: data | P2, R0 | t
note n 0,3.9,11.8 The index products has 3 primary shards (P) and one replica each (R) | | x
# The map | The master has sent it to everyone: P0 is on node 2, R0 on node 4 …
m>d1 map | g
m>k map | g
n: | g | | Each change to the map gets a number. It's only sent as the difference to the last one
# A question comes | To whichever node. This one is now the coordinator for this one request.
c>k search: lamp | b
k: needs 0, 1, 2 | v
# One copy of each shard | It chooses the one that answered fastest lately, primary or replica.
k>d1 0 | v
&k>d2 1 | v
&k>d3 2 | v
n: | v | | That's called adaptive replica selection
# Put it together | Three lists become one, the best ten of all.
d1: 10 hits | t
d2: 10 hits | t
d3: 10 hits | t
d2>k 3 × 10 | t
k: 30 become 10 | v
k>c 10 hits | t
n: | t | | The master had nothing to do with it. So it stays calm even when there's a lot going on
`),
anim("Where does document p2 belong?","Routing",`
box d 0,1.3,2.4 Document | _id: p2 | b
box h 3.4,1.3,2.8 hash("p2") | Murmur3 | v
box a 7.6,0,1.9 Shard 0 | | x
box b 9.9,0,1.9 Shard 1 | | x
box e 7.6,1.3,1.9 Shard 2 | | x
box f 9.9,1.3,1.9 Shard 3 | | x
box g 7.6,2.6,1.9 Shard 4 | | x
note n 0,3.9,11.8 An index with 5 primary shards. No directory, only arithmetic | | x
# Make the index | The number of primaries is fixed from now on.
es> PUT /rt {"settings":{"number_of_shards":5,"number_of_replicas":0}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"rt"}
# Calculate | A large number from the ID, and what's left when dividing.
d>h | b
h: … modulo 5 = ? | v
# Ask it | This request only calculates. It searches for nothing.
es> GET /rt/_search_shards?routing=p1&filter_path=shards.shard
~ {"shards":[[{"shard":2}]]}
es> GET /rt/_search_shards?routing=p2&filter_path=shards.shard
~ {"shards":[[{"shard":2}]]}
es> GET /rt/_search_shards?routing=p3&filter_path=shards.shard
~ {"shards":[[{"shard":0}]]}
e: p1, p2 | t
a: p3 | t
# When reading, the same again | GET /rt/_doc/p2 goes straight to this one shard.
n: | t | | But a search for "lamp" has to ask all five, because words could be anywhere
# With your own routing | All orders of customer 77 into the same shard: then the search only asks one.
$ PUT /orders/_doc/1?routing=customer-77
$ GET /orders/_search?routing=customer-77
n: | g | | Quick, but a very large customer makes one shard very large
`),
anim("A new field, and everyone has to know","How the map is changed",`
box w 0,1.3,2.8 New document | has a field colour | b
box d 4,1.3,3.2 Data node | field unknown | g
box m 8.6,0,3.2 Master | map 41 | v
box a 8.6,1.3,3.2 Node 2 | map 41 | x
box b 8.6,2.6,3.2 Node 3 | map 41 | x
note n 0,3.9,11.8 Nobody has said what the field colour is. Now it's in a document | | x
# Never seen | The data node stops at this document. It mustn't decide by itself.
w>d | b
d>m colour: text? | g
# The master decides | Changes to the map go through its queue, one after the other.
m: map 42, draft | g
# First phase: send it out | The majority of the masters-to-be must have written it down.
m>a 42 | v
a: 42 received | g
b: 42 received | g
# Second phase: valid | Only now does it take effect everywhere.
m: map 42, valid | t
a: map 42 | t
b: map 42 | t
d: field known | t
n: | t | | Two phases, so that a cut-off master can't change anything by itself
# Have a look | The field was made by itself, in two versions: for searching and for counting.
es> PUT /colours/_doc/1?refresh=true&filter_path=result {"colour":"dark red"}
~ {"result":"created"}
es> GET /colours/_mapping
~ {"colours":{"mappings":{"properties":{"colour":{"type":"text","fields":{"keyword":{"type":"keyword","ignore_above":256}}}}}}}
n: | r | | With 5,000 different field names in logs, the master does nothing but this. That's called mapping explosion
`),
table(["Role","Task","How many?"],
["<code>master</code>","Map, elections, distributing shards","3, no more. Small machines are enough"],
["<code>data_hot</code>, <code>_warm</code>, <code>_cold</code>, <code>_frozen</code>","Data by age: from fast and expensive to slow and cheap","As much as needed"],
["<code>data_content</code>","Data that doesn't age, such as products","At least 2"],
["<code>ingest</code>","Change documents before saving","With a lot of processing: separate ones"],
["none (<code>node.roles: [ ]</code>)","Only coordinating: receives, distributes, gathers","For very many or very heavy searches"],
["<code>ml</code>, <code>transform</code>, <code>remote_cluster_client</code>","Machine learning, converting, other clusters","As required"]),
table(["Port","Who with whom?","Protocol"],["9200","Programs, Kibana, curl","HTTP with JSON"],["9300","Nodes with each other","Binary, over connections that stay open. Never open to the outside"]),
code("Look at the architecture","bash",`E=http://localhost:9200
curl "$E/_cat/nodes?v&h=name,node.role,master,heap.percent,cpu,disk.used_percent"   # * = the current master
curl "$E/_cat/shards/products?v&h=index,shard,prirep,state,docs,store,node"
curl "$E/_cluster/health?pretty"                         # green, yellow, red
curl "$E/_cat/pending_tasks?v"                           # what's in the master's queue?
curl "$E/_cluster/stats?human&filter_path=indices.count,indices.shards.total,nodes.count"`),
cards(["How many nodes?","blue","1: for learning. No replica possible","3, each with all roles: small production","3 masters + data nodes: from about 6 nodes on","In 3 availability zones, with <code>cluster.routing.allocation.awareness.attributes: zone</code>"],["What's in one node?","teal","HTTP and transport layer (Netty)","Thread pools: search, write, get, management …","Per shard: a Lucene index and a translog","Everything in one Java process"]));

ask("ein","Which node takes your search request?",["Always the master","Any one you ask: it coordinates this request","Only the one with the primary","Kibana"],1,"So clients spread their requests over several nodes.");
ask("ein","Why are there three nodes with the role master, although only one is master at a time?",["Three times the speed","So that a majority of two is left if one fails","One per shard","For reading, writing and deleting"],1,"Two of three can elect a new one.");
ask("eop","GET _cat/pending_tasks shows thousands of put-mapping tasks. What's the likely cause?",["A full disk","Documents with ever-changing field names. Limit it: dynamic false or strict, or type flattened","Too few replicas","A slow network"],1,"Each new field is a change to the cluster state.");

mod("esarch","ein",{id:"eslucene",title:"Inside a segment: Lucene's data structures",short:"Lucene",blurb:"The word list, the number lists, the columns and the trees. With real sizes from a small index.",
lede:"Elasticsearch distributes and organises. The searching itself is done by <b>Lucene</b>, a library. For every field, it builds <b>different structures for different questions</b>: one for \"which documents contain lamp?\", one for \"sort by price\", one for \"between 20 and 50\". If you know them, you understand why a mapping is so important.",
tags:["inverted index","term dictionary","FST","postings","doc values","BKD tree","_source","norms"],
analogy:{icon:"📚",t:"Four helpers for one book",p:"The <b>index at the back</b> (lamp: pages 3, 17, 90). A <b>table with one column</b> that lists the price of each page, for sorting and adding up. A <b>map with squares</b>, for \"everything from here to there\". And <b>the book itself</b>, to read out what you've found. Each helper needs space, and each is only good for its own question."},
remember:["Inverted index: from the word to the documents. For searching.","Doc values: from the document to the value, stored in columns. For sorting, counting, adding up.","A segment is never changed. Everything else about Elasticsearch follows from that."],
traps:["Sorting or counting by a text field. It has no doc values. Use the keyword version.","Indexing every field. If you never search for it: \"index\": false."],
qc:[{q:"Average price per brand. Which structure does Elasticsearch use for that?",o:["The inverted index","Doc values: the columns price and brand","_source","The translog"],a:1,e:"It walks through the columns from document to document, without reading the JSON."},{q:"A field is only to be displayed, never searched or sorted. What do you set?",o:["type: text","index: false and doc_values: false. It's in _source anyway","type: nested","Nothing helps"],a:1,e:"Saves disk space and time when writing."}]},`
Lucene: The Java library that really does the searching in Elasticsearch.
Segment: A small, finished index that's never changed again.
Term: One entry in the word list, usually a word in lower case.
Posting list: The numbers of the documents in which a term occurs.
Doc values: The values of a field, stored as a column.
BKD tree: A tree for numbers, dates and places. Finds ranges quickly.
_source: The original JSON, compressed.
Norms: One byte per text field and document: how long is the text?`,
{h:"Watch it happen"},
anim("From the word to the documents","The inverted index",`
box q 0,1.3,2.2 Search | red lamp | b
box i 3,1.3,2.4 Signpost | beginnings of words | v
box t1 6.2,0,2.4 desk | in 2 documents | x
box t2 6.2,1.3,2.4 lamp | in 2 documents | x
box t3 6.2,2.6,2.4 red | in 1 document | x
box p1 9.4,0,2.4 1, 3 | | x
box p2 9.4,1.3,2.4 1, 2 | | x
box p3 9.4,2.6,2.4 1 | | x
note n 0,3.9,11.8 1: Red desk lamp. 2: Blue lamp. 3: Oak desk | | x
# Turned round | Instead of "what's in document 1?", the question is "where does lamp occur?"
n: | v | | The words are sorted, so a word can be found without reading them all
# Find the word | A tiny signpost in memory (FST) says in which block of the list to look.
q>i | b
i>t2 la… | v
t2: lamp: found | t
t3: red: found | t
n: | v | | With millions of words, that's one look into memory and one block from the disk
# Fetch the lists | Numbers only, sorted and packed tightly.
t2>p2 | t
t3>p3 | t
# Both words? | Lay the lists side by side: only document 1 is in both.
p2: 1, 2: overlap at 1 | t
p3: 1: overlap | t
q: document 1 | t
n: | t | | With long lists, whole blocks are skipped. That's why AND is quicker than OR
# See the words of a document | term_freq: how often. position: in which place, for searching for exact phrases.
es> PUT /l1/_doc/1?refresh=true&filter_path=result {"name":"Red desk lamp"}
~ {"result":"created"}
es> GET /l1/_termvectors/1?fields=name&offsets=false&filter_path=term_vectors.name.terms
~ {"term_vectors":{"name":{"terms":{"desk":{"term_freq":1,"tokens":[{"position":1}]},"lamp":{"term_freq":1,"tokens":[{"position":2}]},"red":{"term_freq":1,"tokens":[{"position":0}]}}}}}
`),
anim("Four questions, four structures","What Lucene builds per field",`
box a 0,0,3.4 Contains lamp? | text | b
box b 0,1,3.4 Average price? | integer | b
box c 0,2,3.4 Price 20 to 50? | integer | b
box d 0,3,3.4 Show the document | | b
box a2 5,0,3 Inverted index | | x
box b2 5,1,3 Doc values | | x
box c2 5,2,3 BKD tree | | x
box d2 5,3,3 _source | | x
box s 9,1,2.8 One segment | everything in it | v
note n 0,4.1,11.8 One product: name, sku, price. Stored four times, each time differently | | x
# Searching | From the word to the documents.
a>a2 | t
a2: lamp: 1, 2 | t
# Adding up and sorting | A column: only the prices, one after the other, without all the rest.
b>b2 | t
b2: 30, 20, 200 | t
# Ranges | The numbers are sorted into boxes of up to 512. Boxes that are quite inside or outside needn't be opened.
c>c2 | t
c2: box 20–50: all | t
# Showing | The original JSON. It's only fetched for the ten hits that are really shown.
d>d2 | t
d2: { "name": … } | t
n: | g | | It's usually the largest part. Compressed in blocks, best_compression makes it even smaller
# The choice is up to you | Each structure can be switched off.
es> PUT /l2 {"mappings":{"properties":{"name":{"type":"text"},"sku":{"type":"keyword"},"price":{"type":"integer"},"photo_url":{"type":"keyword","index":false,"doc_values":false}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"l2"}
es> PUT /l2/_doc/1?refresh=true&filter_path=result {"name":"Red desk lamp","sku":"L1","price":30,"photo_url":"/img/1.jpg"}
~ {"result":"created"}
es> GET /l2/_search?filter_path=error.root_cause.reason {"query":{"term":{"photo_url":"/img/1.jpg"}}}
~ {"error":{…"reason":"failed to create query: Cannot search on field [photo_url] since it is not indexed nor has doc values."…
es> GET /l2/_search?filter_path=error.root_cause.type {"sort":["name"]}
~ {"error":{…"reason":"Fielddata is disabled on [name] in [l2]…Please use a keyword field instead…
n: | r | | Not searchable, not sortable. That's exactly what you asked for
`),
anim("How big is what?","A look into the files",`
box n1 0,0,3.4 name (text) | | x
box s1 0,1.1,3.4 sku (keyword) | | x
box p1 0,2.2,3.4 price (integer) | | x
box o1 0,3.3,3.4 _source | | x
box n2 4.2,0,7.6 | | x | 0
box s2 4.2,1.1,7.6 | | x | 0
box p2 4.2,2.2,7.6 | | x | 0
box o2 4.2,3.3,7.6 | | x | 0
note n 0,4.4,11.8 A tiny index with three products, measured with _disk_usage | | x
# Text | The word list, and one byte per document for the length (norms).
n2: words 84 B, norms 4 B | b | 39
# Keyword | A word list with whole values, plus the column.
s2: words 31 B, column 11 B | t | 19
# Number | Tree and column. Three small numbers need a single byte in the column!
p2: tree 25 B, column 1 B | t | 12
n: | t | | Doc values store the difference to the smallest value or the common divisor, with as few bits as possible
# The original | The largest of them all.
o2: 224 B | g | 100
# And the files? | Small segments are packed into a single one. With large ones, you see each structure.
$ ls data/indices/<uuid>/0/index
~ _2.cfe  _2.cfs  _2.si  segments_3  write.lock
n: | v | | .cfs = everything in one. Large ones: .tim words, .doc numbers, .dvd columns, .kdd trees, .fdt _source
# For your index | It reads everything, so not at the busiest hour.
$ curl -XPOST "$E/products/_disk_usage?run_expensive_tasks=true&human"
`),
table(["File","What's in it","For"],
["<code>.tip</code>, <code>.tim</code>","Signpost (FST) and word list","Find a term"],
["<code>.doc</code>, <code>.pos</code>, <code>.pay</code>","Document numbers and counts, positions, offsets","Search, exact phrases, highlighting"],
["<code>.dvd</code>, <code>.dvm</code>","Doc values and their description","Sorting, aggregations, scripts"],
["<code>.kdd</code>, <code>.kdi</code>, <code>.kdm</code>","BKD tree: leaves, inner nodes, description","Ranges of numbers, dates, geo"],
["<code>.nvd</code>, <code>.nvm</code>","Norms: length of the text","Scoring"],
["<code>.fdt</code>, <code>.fdx</code>","Stored fields, above all <code>_source</code>","Showing the hits"],
["<code>.vec</code>, <code>.vex</code>","Vectors and the HNSW graph","Similarity search"],
["<code>.liv</code>","Which documents are still alive","Leaving out deleted ones"],
["<code>segments_N</code>","The list of valid segments","Commit point"]),
table(["Type","Inverted index","Doc values","Good for"],
["<code>text</code>","Yes, taken apart into words","No","Full-text search"],
["<code>keyword</code>","Yes, as a whole","Yes","Filter, sort, count, exact values"],
["<code>integer</code>, <code>long</code>, <code>double</code>, <code>date</code>","BKD tree","Yes","Ranges, sums, histograms"],
["<code>wildcard</code>","Pieces of 3 letters","Yes","<code>*error*</code> in long log lines"],
["<code>flattened</code>","One field for a whole object","Yes","Unknown field names without explosion"],
["<code>dense_vector</code>","HNSW graph","—","Similarity of meaning"]),
code("Look inside","bash",`curl "$E/_cat/segments/products?v&h=shard,prirep,segment,docs.count,docs.deleted,size,committed,searchable"
curl "$E/products/_termvectors/1?fields=name"                 # how was this text taken apart?
curl -XPOST "$E/products/_disk_usage?run_expensive_tasks=true"  # bytes per field and structure
curl "$E/products/_field_usage_stats"                         # which fields are ever used?`),
cards(["Why never change?","blue","No locks when reading","Linux can keep the files in memory for ever","Compressing once is enough","Price: deleting is only marking, and there must be merging"],["Page cache","gold","Lucene reads through the memory of Linux, not the Java heap","So leave at least half of the memory free","If everything that's often needed fits in there, it's fast"]));

ask("ein","Why can't you sort by a text field?",["It's forbidden for no reason","A text field has no doc values, only the word list. There's no column with one value per document","Text is too long","Only with a licence"],1,"The solution is a multi-field: name for searching, name.keyword for sorting.");
ask("ein","Which structure answers price between 20 and 50?",["Inverted index","BKD tree","Norms","_source"],1,"It skips whole boxes that lie completely outside.");
ask("eop","An index is 2 TB, 60% of it _source. What may help without losing anything?",["Delete the replicas","index.codec: best_compression","Turn off doc values everywhere","More shards"],1,"It compresses the stored fields more strongly. It takes effect with new segments, or after a force merge.");

mod("eslucene","ein",{id:"eswrite",title:"The way of a write: buffer, translog, replicas, merge",short:"Write path",blurb:"What happens between your PUT and 201, when it can be found, and why updating costs more than you think.",
lede:"A document is <b>safe</b> long before it can be <b>found</b>. Between them lie the translog, the refresh, and the copy to the replicas. You see here the whole way, with real segment numbers, and how Elasticsearch prevents two people from overwriting each other.",
tags:["refresh","translog","fsync","flush","merge","_seq_no","primary term","global checkpoint","bulk"],
analogy:{icon:"📬",t:"The post office",p:"Your parcel is entered into <b>the incoming book</b> at once (translog): now it can't get lost. But it's only on the shelf where people can <b>find</b> it when the trolley is pushed over, once a second (refresh). In the evening, everything's properly stored, and a new book is begun (flush). And now and then, half-empty shelves are <b>put together</b> (merge)."},
remember:["Safe: after the translog has been written to the disk, on the primary and all in-sync replicas.","Findable: after the next refresh, normally one second.","Updating = marking the old one as deleted + writing a whole new one."],
traps:["refresh=true after each write. Thousands of tiny segments are the result.","Single requests instead of _bulk. With an import, it's easily 10 to 50 times slower."],
qc:[{q:"PUT returned 201. GET /products/_doc/7 finds it, the search doesn't. Is that a bug?",o:["Yes","No: GET by ID looks into the translog or memory, the search only sees refreshed segments","The replica is missing","The mapping is wrong"],a:1,e:"After a second at the latest, the search finds it as well. In tests: ?refresh=wait_for."},{q:"Two programs change the same document at once. How do you notice?",o:["You can't","With if_seq_no and if_primary_term: the second one gets 409","With refresh=true","With more replicas"],a:1,e:"Read, change, write back only if nobody else was quicker."}]},`
Translog: The log on the disk, for whatever isn't in a segment for certain yet.
Refresh: Making a new small segment, so that new documents can be found.
Flush: Writing everything properly to the disk and starting a new translog.
Merge: Making a few large segments from many small ones.
Sequence number: Each change in a shard gets a consecutive number.
Primary term: The number of the reign: counts up when a new primary takes over.
In-sync copies: Replicas that have everything. Only they may become primary.
Bulk: Many changes in one request.`,
{h:"Watch it happen"},
firstLook,
anim("201 Created: who's nodded?","From the client to all copies",`
box c 0,1.3,2.2 Shop | PUT /products/_doc/7 | b
box k 3,1.3,2.2 Any node | | v
box p 6.2,1.3,2.6 Primary P2 | | t
box r1 9.6,0.1,2.2 Replica A | | b
box r2 9.6,2.5,2.2 Replica B | | b
box m 6.2,0,2.6 Master | | x
note n 0,3.9,11.8 One index with 2 replicas, so three copies of each shard | | x
# To the right shard | hash("7") modulo 3 = shard 2. On to its primary, never to a replica.
c>k | b
k>p shard 2 | v
# The primary first | Does it fit the mapping? Into the buffer and the translog. It gets number 41.
p: no. 41, term 1 | t
# To all at once | Same document, same number. Whoever gets 41 before 40 can put it right.
p>r1 41 | b
&p>r2 41 | b
r1: 41 | t
r2: 41 | t
# All must nod | Not the majority: all of those in sync! Each has written the translog to its disk (fsync).
r1>p ok | t
r2>p ok | t
p>k ok | t
k>c 201 | t
n: | t | | As slow as the slowest copy. But any of them can take over afterwards without a gap
# And if one hangs? | The primary reports it to the master: "Strike B off the list."
r2: doesn't answer | r
p>m strike off B | r
m: in sync: P2, A | g
p>k ok | t
n: | g | | Only then comes 201. Later, a new B is built up. Until then, the cluster is yellow
`),
anim("Watch the segments","Refresh, update, merge: with real numbers",`
box b 0,0.2,2.6 Buffer | empty | x
box s0 4,0.2,3.4 _0 | | x
box s1 8.2,0.2,3.4 _1 | | x
box? s2 4,1.8,7.6 _2 | | t
box t 0,1.8,2.6 Translog | | x
note n 0,3.2,11.8 An index without automatic refresh, so that we can follow it by hand | | x
# Write and refresh | One document. After the refresh, there's segment _0.
es> PUT /w1 {"settings":{"number_of_replicas":0,"refresh_interval":"-1"}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"w1"}
es> PUT /w1/_doc/1?filter_path=result,_seq_no {"name":"Red lamp"}
~ {"result":"created","_seq_no":0}
b: 1 | b
t: 1 change | b
es> GET /w1/_count?filter_path=count
~ {"count":0}
n: | g | | Saved, but the search counts 0
es> POST /w1/_refresh?filter_path=_shards.successful
~ {"_shards":{"successful":1}}
es> GET /_cat/segments/w1?h=segment,docs.count,docs.deleted,committed
~ _0 1 0 false
b: empty | x
s0: 1 alive | t
# Update it | Not in place! The old one is crossed out, the new one goes into segment _1.
es> PUT /w1/_doc/1?refresh=true&filter_path=result,_seq_no,_version {"name":"Red lamp, large"}
~ {"_version":2,"result":"updated","_seq_no":1}
es> GET /_cat/segments/w1?h=segment,docs.count,docs.deleted,committed
~ _0 0 1 false
~ _1 1 0 false
s0: 0 alive, 1 dead | r
s1: 1 alive | t
t: 2 changes | b
n: | r | | A segment that contains only dead ones is soon thrown away
# Merge | Both segments become one. What's crossed out isn't copied.
es> POST /w1/_forcemerge?max_num_segments=1&filter_path=_shards.successful
~ {"_shards":{"successful":1}}
+s2
s0: gone | x
s1: gone | x
s2: 1 alive | t
# Flush | Now it's safely on the disk, even without the translog.
es> POST /w1/_flush?filter_path=_shards.successful
~ {"_shards":{"successful":1}}
s2: 1 alive, committed | t
t: empty | x
n: | t | | By itself, Elasticsearch merges whenever about 10 of a similar size have come together. Up to 5 GB per segment
`),
anim("Two editors, one price","Conflict with sequence numbers",`
box a 0,0.2,2.8 Ana | | b
box b 0,2.4,2.8 Ben | | v
box d 5.4,1.3,3 Lamp | price 30, no. 0 | t
box x 9.6,1.3,2.2 Result | | x
note n 0,3.7,11.8 Both open the same product. Ana wants to raise the price, Ben to change the name | | x
# Both read | And note down the number: 0, term 1.
es> PUT /w2/_doc/7?filter_path=result,_seq_no,_primary_term {"name":"Lamp","price":30}
~ {"result":"created","_seq_no":0,"_primary_term":1}
d>a price 30, no. 0 | b
d>b price 30, no. 0 | v
# Ana saves | "Only if it's still number 0." It is.
es> PUT /w2/_doc/7?if_seq_no=0&if_primary_term=1&filter_path=result,_seq_no {"name":"Lamp","price":35}
~ {"result":"updated","_seq_no":1}
a>d 35, if no. 0 | b
d: price 35, no. 1 | t
# Ben saves | He still has the old price 30 in his form. Without a check, it would be back to 30!
es> PUT /w2/_doc/7?if_seq_no=0&if_primary_term=1&filter_path=error.type,status {"name":"Desk lamp","price":30}
~ {"error":{…"type":"version_conflict_engine_exception"…current document has seqNo [1] and primary term [1]"…"status":409}
b>d 30, if no. 0 | r
x: 409 Conflict | r
# Read again, then again | Only change what's yours. _update does it on the server, and repeats if needed.
es> POST /w2/_update/7?retry_on_conflict=3&filter_path=result,_seq_no {"doc":{"name":"Desk lamp"}}
~ {"result":"updated","_seq_no":2}
es> GET /w2/_doc/7?filter_path=_source
~ {"_source":{"name":"Desk lamp","price":35}}
d: Desk lamp, 35, no. 2 | t
x: both kept | t
n: | t | | Why the term as well? After a failover, a new primary could give out the same number once more
`),
table(["Step","What happens?","Default"],
["Buffer","New documents in the heap","10% of the heap for all shards together"],
["Translog","Written and fsync'd before the answer","<code>index.translog.durability: request</code>. With <code>async</code>: every 5 s"],
["Refresh","Buffer becomes a segment, still in the page cache","1 s. Pauses if nobody has searched for 30 s"],
["Flush","fsync for all segments, new translog","By itself, at 10 GB of translog at the latest"],
["Merge","In the background, throttled by itself","10 segments per level, at most 5 GB, up to 20% dead ones"],
["Copying","To all in-sync replicas at the same time","1 replica. <code>wait_for_active_shards: 1</code>"]),
code("Quick import","bash",`# Before
curl -XPUT "$E/products/_settings" -H 'Content-Type: application/json' -d '
{"index":{"refresh_interval":"-1","number_of_replicas":0}}'

# _bulk: one line says what to do, the next is the document. 5 to 15 MB per request, several at the same time
curl -XPOST "$E/products/_bulk?filter_path=errors,items.*.error" \\
     -H 'Content-Type: application/x-ndjson' --data-binary @products.ndjson
# ATTENTION: 200 OK doesn't mean that everything worked. Look at "errors": true!
# 429 = queue full: wait, then send it again (with growing pauses)

# Afterwards
curl -XPUT "$E/products/_settings" -H 'Content-Type: application/json' -d '
{"index":{"refresh_interval":"1s","number_of_replicas":1}}'
curl -XPOST "$E/products/_forcemerge?max_num_segments=1"     # only if nothing more will be written`),
cards(["How do you write faster?","teal","<code>_bulk</code>, with several threads","<code>refresh_interval</code> 30s for logs","No replicas during the first import","Let Elasticsearch choose the IDs: then it needn't check whether they exist already","Fast local SSDs"],["What if a node crashes?","blue","Segments since the last flush weren't safe","On starting, the translog is replayed","A replica is brought up to date with the missing numbers"]));

ask("ein","From which moment on is a write safe, if one node burns down?",["After the refresh","When 201 comes: it's in the translog on the primary and all in-sync replicas","After the merge","After 30 seconds"],1,"Precondition: there's at least one replica in sync.");
ask("ein","Why does an index not get smaller right after deleting half of the documents?",["Deleting doesn't work","They're only marked. Merging throws them out later","Because of the replicas","The translog keeps them for ever"],1,"docs.deleted in _cat/segments shows them. If you delete whole days of logs: better delete the whole index.");
ask("eop","_bulk returns 200, but documents are missing. What was overlooked?",["The refresh","The errors field in the answer: each line can fail on its own","The port","The cluster name"],1,"For instance because of a mapping that doesn't fit, or 429 for some of the lines.");

mod("eswrite","ein",{id:"essearch",title:"The way of a search: phases, scoring, aggregations",short:"Search path",blurb:"What happens in which order on 40 shards, how BM25 calculates, and why some counts are only nearly right.",
lede:"A search over 40 shards is <b>a small project with several phases</b>: who can have something at all? Who has the best hits? Then fetch only these. You see each phase here, calculate a score by hand, and find out why page 1,000 is so expensive.",
tags:["can_match","query phase","fetch phase","BM25","idf","search_after","shard_size","request cache","profile"],
analogy:{icon:"🏅",t:"Finding the ten fastest in the country",p:"You don't invite all the runners. Each of the 40 clubs reports <b>its own ten best</b>, only with names and times (query phase). You sort 400 lines, and only invite <b>the ten winners</b> (fetch phase). If you want places 9,991 to 10,000, though, every club has to report <b>10,000 names</b>."},
remember:["Query phase: only IDs and scores. Fetch phase: the documents of the winners.","BM25: rare words count more, repeating counts less and less, short texts count more.","Filters don't score and can be remembered. So everything that's only yes or no belongs in filter."],
traps:["from: 9990 for scrolling. Use search_after with a point in time.","Trusting the counts of a terms aggregation blindly. Look at doc_count_error_upper_bound."],
qc:[{q:"size 10, from 990, on 40 shards. How many entries does the coordinating node have to sort?",o:["10","1,000","40,000","990"],a:2,e:"Each shard must report 1,000, as all of the first 1,000 could be on one. 40 × 1,000."},{q:"Which of these belongs in filter instead of must?",o:["The search word","in_stock: true","A description","None"],a:1,e:"Yes or no. It shouldn't change the score, and the result can be cached."}]},`
can_match: A quick question beforehand: can this shard have any hits at all?
Query phase: Each shard finds its best hits, but only reports IDs and scores.
Fetch phase: The documents of the final winners are fetched.
BM25: The formula for how well a document fits.
idf: How rare a word is. Rare words count for more.
Aggregation: Counting and calculating over the hits.
search_after: "Go on after this one", instead of counting from the beginning again.
Point in time (PIT): A frozen view, so that nothing moves while you're turning pages.`,
{h:"Watch it happen"},
anim("Three phases","A log search over 30 days",`
box c 0,1.3,2.2 Kibana | errors, last 24 h | b
box k 3.2,1.3,2.8 Coordinating | | v
box a 7.4,0,4.4 Day 30, 2 shards | today | x
box b 7.4,1.3,4.4 Day 29, 2 shards | yesterday | x
box d 7.4,2.6,4.4 Days 1 to 28, 56 shards | older | x
note n 0,3.9,11.8 60 shards. The index pattern is logs-*, so all of them | | x
# 0. can_match: who may drop out? | Each shard knows its smallest and largest date. Without searching.
c>k | b
k>a possible? | v
&k>b possible? | v
&k>d possible? | v
a: yes | t
b: yes | t
d: no: skipped | x
n: | t | | In the answer: _shards: total 60, skipped 56
# 1. Query phase | The four search, and each reports only 10 IDs with a score or sorting value.
k>a search | v
&k>b search | v
a: 2 × 10 IDs | t
b: 2 × 10 IDs | t
a>k | t
&b>k | t
k: 40 become 10 | v
# 2. Fetch phase | Only now is JSON read, and only for ten documents.
k>a fetch 7 | g
&k>b fetch 3 | g
a>k 7 documents | t
&b>k 3 documents | t
k>c 10 hits | t
n: | t | | Large documents or highlighting make this phase slow. _source filtering helps
# What does yours do? | skipped, and how long.
es> PUT /logs1/_doc/1?refresh=true&filter_path=result {"msg":"disk error","at":"2027-01-15"}
~ {"result":"created"}
es> GET /logs1/_search?filter_path=_shards,hits.total {"query":{"range":{"at":{"gte":"2030-01-01"}}}}
~ {"_shards":{"total":1,"successful":1,"skipped":0,"failed":0},"hits":{"total":{"value":0,"relation":"eq"}}}
`),
anim("Calculate a score yourself","BM25 in three steps",`
box q 0,0.1,3 Search: lamp | | b
box d1 0,1.3,3 1: Red desk lamp | 3 words | x
box d2 0,2.5,3 2: Blue lamp | 2 words | x
box i 4,0.1,3.6 How rare is it? | | x
box t 4,1.3,3.6 How often in here? | | x
box l 4,2.5,3.6 How long is the text? | | x
box e1 8.6,1.3,3.2 Score 1 | | x | 0
box e2 8.6,2.5,3.2 Score 2 | | x | 0
note n 0,3.9,11.8 Three products. The third one is Oak desk, without a lamp | | x
# How rare? (idf) | N = 3 documents, n = 2 with lamp: ln(1 + (3 − 2 + 0.5) / (2 + 0.5)) = ln 1.6
i: ln(1.6) = 0.470 | v
n: | v | | A word in every document hardly counts for anything. One in a million counts for a lot
# How often? (tf) | Once in each. A second time would count for less, a tenth time for hardly anything.
t: 1 × in both | v
n: | v | | k1 = 1.2 decides how quickly it levels off
# How long? | On average, the texts have (3 + 2 + 2) / 3 = 2.33 words. Shorter ones get a bonus.
l: 3 and 2, average 2.33 | v
n: | v | | b = 0.75 decides how much the length counts
# Multiply | 2.2 × idf × 1 / (1 + 1.2 × (0.25 + 0.75 × length / 2.33))
e1: 0.421 | b | 42
e2: 0.500 | t | 50
n: | t | | Blue lamp wins, because lamp is half of its text
# Check it | Elasticsearch calculates the same.
es> PUT /lamps1 {"settings":{"number_of_replicas":0}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"lamps1"}
es> PUT /lamps1/_bulk?refresh=true&filter_path=errors {"index":{"_id":1}} {"name":"Red desk lamp"} {"index":{"_id":2}} {"name":"Blue lamp"} {"index":{"_id":3}} {"name":"Oak desk"}
~ {"errors":false}
es> GET /lamps1/_search?filter_path=hits.hits._id,hits.hits._score {"query":{"match":{"name":"lamp"}}}
~ {"hits":{"hits":[{"_id":"2","_score":0.49917626},{"_id":"1","_score":0.42081726}]}}
n: | g | | Always with explain: true, if you don't understand an order
`),
anim("Page 1,000 is expensive","from and search_after",`
box c 0,1.3,2.4 Client | hits 9,991 to 10,000 | b
box k 3.6,1.3,2.8 Coordinating | | v
box a 8,0,3.8 Shard 1 | | x | 0
box b 8,1.3,3.8 Shard 2 | | x | 0
box d 8,2.6,3.8 Shards 3 to 40 | | x | 0
note n 0,3.9,11.8 from: 9990, size: 10, over 40 shards | | x
# Everyone must report 10,000 | Because all of the first 10,000 could be on this one shard.
c>k | b
k>a | v
&k>b | v
&k>d | v
a: 10,000 | r | 100
b: 10,000 | r | 100
d: 38 × 10,000 | r | 100
# Sort 400,000 | To throw 399,990 of them away.
k: sorts 400,000 | r
n: | r | | That's why it's cut off at 10,000 (index.max_result_window)
es> PUT /pages1/_doc/1?refresh=true&filter_path=result {"n":1}
~ {"result":"created"}
es> GET /pages1/_search?from=10000&filter_path=error.root_cause.type,status
~ {"error":{…"reason":"Result window is too large, from + size must be less than or equal to: [10000] but was [10010]…"status":400}
# Go on after this one | search_after: "give me 10 that come after 2027-01-15 08:14, ID 99123".
c>k after … 99123 | t
a: 10 | t | 2
b: 10 | t | 2
d: 38 × 10 | t | 2
k: sorts 400 | t
n: | t | | The same speed on every page. But only forwards, without jumping
# So that nothing moves | A point in time freezes the view. Without it, new documents push the others along.
es> POST /pages1/_pit?keep_alive=1m&filter_path=_shards.successful
~ {"_shards":{"successful":1}}
`),
anim("Why is 9 wrong here?","Counting over several shards",`
box a 0,0.1,3.4 Shard 1 | Leaf 50, Clay 30, Oak 9 | b
box b 0,1.4,3.4 Shard 2 | Leaf 40, Oak 35, Clay 8 | b
box r1 4.4,0.1,3 reports the top 2 | | x
box r2 4.4,1.4,3 reports the top 2 | | x
box k 8.6,0.7,3.2 Together | | v
note n 0,2.9,11.8 The two brands with the most products, counted over two shards | | x
# Everyone reports their best | Not everything: with a million brands, that would be far too much.
a>r1 | b
r1: Leaf 50, Clay 30 | b
b>r2 | b
r2: Leaf 40, Oak 35 | b
# Add up | Oak had 9 in shard 1 as well, but nobody reported that.
r1>k | v
r2>k | v
k: Leaf 90, Oak 35 | r
n: | r | | The truth: Oak 44, Clay 38. The order is right here, but the number is 9 too small
# The remedy: ask for more | By default, each one reports size × 1.5 + 10. For the top 10, that's 25.
r1: + Oak 9 | t
r2: + Clay 8 | t
k: Leaf 90, Oak 44 | t
n: | t | | It's nearly always right, then. And the answer says how wrong it could be at most
# Look at the error | 0 means: certainly right.
es> PUT /brands1 {"settings":{"number_of_shards":2,"number_of_replicas":0},"mappings":{"properties":{"brand":{"type":"keyword"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"brands1"}
es> PUT /brands1/_bulk?refresh=true&filter_path=errors {"index":{}} {"brand":"Leaf"} {"index":{}} {"brand":"Leaf"} {"index":{}} {"brand":"Oak"}
~ {"errors":false}
es> GET /brands1/_search?size=0&filter_path=aggregations {"aggs":{"b":{"terms":{"field":"brand","size":2}}}}
~ {"aggregations":{"b":{"doc_count_error_upper_bound":0,"sum_other_doc_count":0,"buckets":[{"key":"Leaf","doc_count":2},{"key":"Oak","doc_count":1}]}}}
n: | g | | For different values (cardinality), it estimates with HyperLogLog++, exact up to about 3,000
`),
anim("A question as a pipe","ES|QL: from left to right",`
box a 0,1.2,2.6 FROM sales | 4 rows | b
box b 3,1.2,2.6 WHERE | | x
box c 6,1.2,2.6 STATS … BY | | x
box d 9,1.2,2.8 SORT, LIMIT | | x
note n 0,2.8,11.8 Nested JSON gets long quickly. ES|QL is written like a pipe in Linux | | x
# The data | Four sales. Which brand brought in the most, not counting the small ones?
es> PUT /sales1/_bulk?refresh=true&filter_path=errors {"index":{}} {"brand":"Leaf","price":30} {"index":{}} {"brand":"Oak","price":200} {"index":{}} {"brand":"Leaf","price":45} {"index":{}} {"brand":"Clay","price":5}
~ {"errors":false}
# Throw out first | Whatever goes early needn't be calculated later. This part runs on the data nodes.
a>b | b
b: price > 10: 3 rows | t
# Group | Each data node adds up its own part, the coordinating node puts them together.
b>c | b
c: Leaf 75, Oak 200 | t
# Sort | And only now the result, as a table.
c>d | b
d: Oak, Leaf | t
es> POST /_query?format=csv {"query":"FROM sales1 | WHERE price > 10 | STATS total = SUM(price), n = COUNT(*) BY brand.keyword | SORT total DESC | LIMIT 10"}
~ total,n,brand.keyword
~ 200,1,Oak
~ 75,2,Leaf
n: | t | | It doesn't work through the JSON of each hit, but through columns, block by block. In Kibana: Discover, then ES|QL
`),
table(["Cache","What's in it?","Size","When is it emptied?"],
["Page cache (Linux)","Parts of the segment files","All the free memory","By itself"],
["Node query cache","Which documents fit a filter (as bits)","10% of the heap","When segments disappear"],
["Shard request cache","Whole answers with <code>size: 0</code>, so aggregations","1% of the heap","With each refresh that brings something new"],
["Fielddata","Text fields for sorting (off by default)","Up to 40% breaker","Hardly ever. Avoid it"]),
table(["Limit","Default","Instead"],
["<code>index.max_result_window</code>","10,000 (from + size)","search_after + PIT"],
["<code>track_total_hits</code>","Counts exactly up to 10,000, then \"gte\"","<code>true</code>, only if you need it"],
["<code>indices.query.bool.max_clause_count</code>","4,096 on this node, depends on memory","terms query instead of 5,000 × should"],
["<code>max_concurrent_shard_requests</code>","5 per node","Fewer, larger shards"],
["Terms aggregation <code>size</code>","10, at most 65,536 buckets in all","composite aggregation: page by page"]),
code("Where does the time go?","bash",`# profile: which part of the query costs how much, per shard
curl "$E/products/_search?human" -H 'Content-Type: application/json' -d '
{"profile":true,"size":10,"query":{"bool":{
   "must":  [{"match":{"name":"desk lamp"}}],
   "filter":[{"term":{"in_stock":true}},{"range":{"price":{"lte":50}}}]}}}'

# Turning pages properly
curl -XPOST "$E/products/_pit?keep_alive=2m"                      # gives an id
curl "$E/_search" -H 'Content-Type: application/json' -d '
{"size":100,"pit":{"id":"<id>","keep_alive":"2m"},
 "sort":[{"price":"asc"}],                                        # _shard_doc is added by itself
 "search_after":[19.9, 4711]}'                                    # sort values of the last hit`),
cards(["Quick searches","teal","Everything that's yes or no: <code>filter</code>","Dates rounded: <code>now/m</code> instead of <code>now</code>, so that the cache works","No <code>*word</code> with an asterisk in front","Only the <code>_source</code> fields you need","Fewer, larger shards: 10 to 50 GB"],["Scores differ slightly?","gold","Each shard calculates with its own word counts","With few documents, that's visible","Tests: one shard, or <code>search_type=dfs_query_then_fetch</code>"]));

ask("ein","What's sent to the coordinating node in the query phase?",["Complete documents","Only IDs and sorting values of the best hits per shard","The word lists","Nothing"],1,"The documents only follow in the fetch phase, for the final winners.");
ask("es","Which document gets the higher BM25 score for lamp, if both contain it once?",["The longer one","The shorter one","The older one","They're always equal"],1,"In a short text, the word has more weight. b = 0.75 controls it.");
ask("eop","An export needs all 3 million hits. What do you take?",["from/size in a loop","search_after with a point in time","size: 3000000","More replicas"],1,"Same effort per page, and a frozen view.");
