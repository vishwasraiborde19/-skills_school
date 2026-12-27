mod("elasticops","ein",{id:"escluster",title:"Cluster internals: elections, distributing shards, recovery",short:"Cluster internals",blurb:"How a master is elected, why a shard goes to exactly this node, and what happens when a server drops out.",
lede:"Servers fail. An Elasticsearch cluster <b>repairs itself</b>: it elects a new master, makes replicas into primaries, and builds up missing copies. You see here in which order that happens, with the real waiting times, and why it sometimes <b>waits on purpose</b>.",
tags:["quorum","voting configuration","discovery","allocation deciders","delayed allocation","recovery","retention lease","awareness"],
analogy:{icon:"🚢",t:"The crew of a ship",p:"The captain falls ill. The officers <b>vote</b>, and more than half must agree, so that there are never two captains. The new one looks at <b>the duty list</b>: who's missing? Whoever knows the job takes over <b>at once</b> (replica becomes primary). A replacement is only hired <b>after a minute</b>: perhaps the colleague has just been to the toilet."},
remember:["Master: elected by a majority of the nodes that may vote. Three are the right number.","A failed primary is replaced in seconds. A lost replica only after 1 minute.","Red = a primary is missing. Yellow = only replicas are missing. Green = everything's there."],
traps:["Leaving cluster.initial_master_nodes in the configuration after the first start. It can create a second cluster.","Restarting two of three master nodes at once."],
qc:[{q:"Three nodes, one network fault: node 1 can't see nodes 2 and 3 any more. Which side has a master?",o:["Both","Only nodes 2 and 3: they're the majority","Only node 1","Neither"],a:1,e:"Node 1 alone has one of three votes. It steps down and refuses writing."},{q:"A server restarts and is away for 40 seconds. Are its shards copied elsewhere?",o:["Yes, at once","No: it waits for 1 minute (delayed allocation), and then only what's missing is brought up to date","Yes, after 10 seconds","Never"],a:1,e:"Otherwise hundreds of GB would be copied for a short restart."}]},`
Quorum: More than half of the votes. Two majorities at the same time are impossible.
Voting configuration: The list of nodes whose vote counts.
Term: The number of the reign of a master. The higher one wins.
Allocation: Deciding which shard goes to which node.
Decider: A rule with a right of veto: disk full, copy already there, wrong tier …
Recovery: Filling a shard copy, completely or only with what's missing.
Retention lease: "Please keep these changes for me, I'll be back soon."
Awareness: Never putting copies into the same rack or the same zone.`,
{h:"Watch it happen"},
anim("The master fails","Election by majority",`
box a 0,0.1,3.2 Node 1 | master, term 6 | t
box b 4.4,0.1,3.2 Node 2 | may vote | b
box c 8.6,0.1,3.2 Node 3 | may vote | b
box s 0,1.9,5.4 Searches | | t
box w 6.4,1.9,5.4 Writing | | t
note n 0,3.3,11.8 Three master-eligible nodes. So the majority is 2 | | x
# The heartbeat | Every second, the master asks its nodes, and they ask it. 10 s without an answer, three times: gone.
a>b there? | t
b>a yes | b
n: | g | | If the connection is closed (process dead), it's noticed at once
# Gone | Nodes 2 and 3 notice it. Searches go on, writing waits.
a: gone | r
w: waits | g
# Who'd like to? | Each one waits for a random time first (from 100 ms), so that not all start at once.
b: candidate, term 7 | g
b>c term 7, for me? | g
# The vote | Node 3 agrees if node 2 knows a map that's at least as new as its own.
c>b yes | t
b: master, term 7 | t
n: | t | | Two of three votes. Usually done in under a second
# The first task | Which primaries were on node 1? Make replicas into primaries, and send out the new map.
b>c map 43 | t
w: works again | t
n: | t | | If node 1 comes back, it sees term 7, and simply joins in
# Look at yours | With one node, there's exactly one vote.
es> GET /_cluster/state/metadata?filter_path=metadata.cluster_coordination.last_committed_config
~ {"metadata":{"cluster_coordination":{"last_committed_config":["…"]}}}
`),
anim("Where does this shard go?","Deciders say no, the rest is weighed up",`
box s 0,1.4,2.6 Replica R0 | needs a place | v
box a 4,0,3.4 Node 1 | has P0 | x
box b 4,1.4,3.4 Node 2 | disk 91% | x
box c 4,2.8,3.4 Node 3 | 40 shards | x
box d 8.4,2.8,3.4 Node 4 | 25 shards | x
box m 8.4,0,3.4 Master | | v
note n 0,4.1,11.8 The master goes through about 20 rules. One no is enough | | x
# Node 1? | same_shard: the original is already there. A copy beside it would be useless.
s/a no | r
a: no: same_shard | r
# Node 2? | disk_threshold: over 85% full, so nothing new.
s/b no | r
b: no: disk_threshold | r
# Nodes 3 and 4 | Both allowed. Now it's about balance: number of shards, load from writing, size.
c: allowed | g
d: allowed, emptier | t
m: takes node 4 | t
c>d emptier | t
# On your computer | One node, one replica wanted. It can't work: yellow for ever.
es> PUT /y1?filter_path=index {"settings":{"number_of_replicas":1}}
~ {"index":"y1"}
es> GET /_cluster/health/y1?filter_path=status,unassigned_shards
~ {"status":"yellow","unassigned_shards":1}
es> GET /_cluster/allocation/explain?filter_path=can_allocate,node_allocation_decisions.deciders.decider {"index":"y1","shard":0,"primary":false}
~ {"can_allocate":"no","node_allocation_decisions":[{"deciders":[{"decider":"same_shard"}]}]}
n: | t | | allocation/explain is the most important command for yellow and red. It names the rule
`),
anim("A server is away for 40 seconds","And another one for ever",`
box a 0,0.1,3.2 Node 1 | P0 | t
box b 4.3,0.1,3.2 Node 2 | R0 | t
box c 8.6,0.1,3.2 Node 3 | | x
box t 0,1.6,5.4 Waiting time | | x | 0
box h 6.4,1.6,5.4 Health | green | t
note n 0,3,11.8 Shard 0 is 50 GB, P0 is on node 1, R0 on node 2 | | x
# Node 1 falls over | The replica has everything. It becomes the primary, in one move.
a: gone | r
b: P0 | t
h: yellow | g
n: | g | | A copy is missing, but everything works
# Wait first | index.unassigned.node_left.delayed_timeout: 1 minute. Perhaps it'll be back.
t: 40 s of 60 s | g | 67
b: P0, + 300 changes | t
# It's back | "I have everything up to number 9,000." Node 2 has kept the changes since then for it.
a: R0, up to no. 9,000 | g
b>a 9,001 to 9,300 | t
a: R0 | t
t: . | x | 0
h: green | t
n: | t | | 300 changes instead of 50 GB. That's what the retention lease is for (up to 12 hours)
# And if it never comes back? | After 60 seconds, the replica is built up on node 3. All the files are copied.
a: gone | r
t: 60 s | r | 100
b>c 50 GB, 40 MB/s | g
h: yellow | g
c: R0 | t
h: green | t
n: | g | | 50,000 MB / 40 MB/s ≈ 21 minutes. indices.recovery.max_bytes_per_sec can be raised with fast disks
`),
table(["Setting","Default","Meaning"],
["<code>discovery.seed_hosts</code>","127.0.0.1","Whom do I ask when starting?"],
["<code>cluster.initial_master_nodes</code>","empty","Only for the very first start of a new cluster. Then delete it"],
["<code>cluster.fault_detection.*.interval / timeout / retry_count</code>","1 s / 10 s / 3","When is somebody considered dead?"],
["<code>cluster.publish.timeout</code>","30 s","So long may sending out the map take"],
["<code>index.unassigned.node_left.delayed_timeout</code>","1 min","Before a planned restart, better 5 min"],
["<code>cluster.routing.allocation.node_concurrent_recoveries</code>","2","Copies per node at the same time"],
["<code>indices.recovery.max_bytes_per_sec</code>","40 MB/s","Brake, so that searches don't suffer"],
["<code>index.soft_deletes.retention_lease.period</code>","12 h","So long are changes kept for absent copies"],
["<code>cluster.max_shards_per_node</code>","1,000","Protection against too many small shards"]),
code("When it's yellow or red","bash",`curl "$E/_cluster/health?pretty"
curl "$E/_health_report?pretty"                                  # says what's wrong and what to do
curl "$E/_cat/shards?v&h=index,shard,prirep,state,unassigned.reason,node&s=state"
curl "$E/_cluster/allocation/explain?pretty"                     # the first unassigned shard: why?
curl "$E/_cat/recovery?v&active_only=true&h=index,shard,stage,source_node,target_node,bytes_percent"

# After 5 failed attempts, it gives up. Repair the cause, then:
curl -XPOST "$E/_cluster/reroute?retry_failed=true"`),
cards(["The deciders you'll meet","gold","<code>same_shard</code>: two copies on one node","<code>disk_threshold</code>: too full","<code>max_retry</code>: failed 5 times","<code>data_tier</code>, <code>filter</code>: wrong kind of node","<code>awareness</code>: same zone"],["Two rooms, one tie-breaker","blue","Two data centres: masters 1 + 1 isn't enough","The third, a small <code>voting_only</code> node, somewhere else","Data in both, by awareness on <code>zone</code>"]));

ask("ein","A cluster has 2 master-eligible nodes, and one of them fails. What happens?",["The other one carries on without any restriction","Usually no majority is possible any more: no master, so no writing","Two masters","Nothing"],1,"That's why three. With two, you're hardly better off than with one.");
ask("ein","Why does Elasticsearch wait a minute before building up a lost replica again?",["It's slow","Often the node soon comes back, and then copying would have been in vain","For the election","For the licence"],1,"The replacement of a primary by its replica doesn't wait, though.");
ask("eop","The cluster is red. What does that mean, and what do you do first?",["Replicas are missing: add nodes","At least one primary is missing: _cluster/allocation/explain, and don't delete anything","The disk is encrypted","A slow search"],1,"Red means that some data can't be reached. Perhaps the node with it only has to be started again.");

mod("elasticdeep","eop",{id:"esmapping",title:"Configuring an index: analyzers, mapping, changing without a break",short:"Mapping & analysis",blurb:"How text becomes words, which field types you should take, and how you change a mapping while customers are searching.",
lede:"90% of \"it doesn't find that!\" is decided <b>before the first search</b>: when the text is taken apart. Here you build an analyzer from its parts, choose the right types, and learn the trick with the <b>alias</b> that lets you rebuild everything without anybody noticing.",
tags:["analyzer","tokenizer","token filter","synonyms","multi-fields","dynamic","alias","reindex","template"],
analogy:{icon:"🥕",t:"Kitchen preparation",p:"First <b>peel</b> (character filter: remove HTML). Then <b>chop</b> (tokenizer: split into words). Then <b>season</b> (token filters: lower case, stems, synonyms). And most important: whatever you do with the vegetables in the pot, you must also do with <b>the ones on the order</b>, or they'll never match."},
remember:["Analyzer = character filters → one tokenizer → token filters. The same for the text and for the question.","text for searching, keyword for filtering, sorting and counting. Often both.","An existing field can't be changed. So: new index, reindex, switch over the alias."],
traps:["Programs that talk to products_v1 directly instead of to an alias.","A term query on a text field: term isn't taken apart, but the text was."],
qc:[{q:"term: { name: \"Lamp\" } on a text field finds nothing, although \"Red Lamp\" is in there. Why?",o:["A bug","The index only has lamp in lower case, and term doesn't change the question","The refresh is missing","term is forbidden"],a:1,e:"Use match for text. term is for keyword, numbers, true/false."},{q:"price was recognised as text by mistake. How do you put it right?",o:["PUT mapping with integer","A new index with the right mapping, _reindex, move the alias","Restart","_refresh"],a:1,e:"The structures already on the disk can't be converted."}]},`
Analyzer: The machine that makes search words out of a text.
Tokenizer: Splits the text into pieces, usually words.
Token filter: Changes, adds or removes words: lower case, stems, synonyms.
Stemming: Cutting words back: running and runs become run.
Multi-field: The same value stored in several ways, such as name and name.keyword.
Dynamic mapping: Elasticsearch guesses the type from the first value.
Alias: A second name that can point to a different index at any time.
Reindex: Copying all documents into a new index, inside the cluster.`,
{h:"Watch it happen"},
anim("From text to words","An analyzer, station by station",`
box a 0,0.2,3.4 <b>Café</b> Müller XC-4711 | from the shop | b
box c 4.2,0.2,3.4 Peel | character filter | x
box t 8.4,0.2,3.4 Chop | tokenizer | x
box f 8.4,2,3.4 Season | token filters | x
box i 4.2,2,3.4 Word list | | x
box q 0,2,3.4 Search: cafe muller | | v
note n 0,3.4,11.8 Will somebody who types without accents find this? | | x
# Peel | html_strip removes the tags.
a>c | b
c: Café Müller XC-4711 | b
# Chop | standard splits at spaces and punctuation. Also inside XC-4711!
c>t | b
t: Café, Müller, XC, 4711 | b
n: | g | | If part numbers matter, give them a keyword field of their own as well
# Season | lowercase, then asciifolding: é becomes e, ü becomes u.
t>f | b
f: cafe, muller, xc, 4711 | t
f>i | t
i: cafe, muller, xc, 4711 | t
# The question, too | It goes through the same machine. So they match.
q>i | v
!i
es> GET /_analyze?filter_path=tokens.token {"tokenizer":"standard","char_filter":["html_strip"],"filter":["lowercase","asciifolding"],"text":"<b>Café</b> Müller XC-4711"}
~ {"tokens":[{"token":"cafe"},{"token":"muller"},{"token":"xc"},{"token":"4711"}]}
# With grammar | english also cuts back to the stem, and throws away the.
es> GET /_analyze?filter_path=tokens.token {"analyzer":"english","text":"The running shoes of Anna"}
~ {"tokens":[{"token":"run"},{"token":"shoe"},{"token":"anna"}]}
n: | t | | _analyze is your best friend when something isn't found
`),
anim("Elasticsearch guesses","And gets it wrong",`
box a 0,0.1,3.4 Document 1 | zip: "04109" | b
box b 0,1.4,3.4 Document 2 | size: 42 | b
box c 0,2.7,3.4 Document 3 | size: "42 EU" | b
box m 5,0.8,6.8 Mapping | empty | x
note n 0,4,11.8 Nobody wrote a mapping. It's guessed from the first document | | x
# The first value decides | In quotation marks: text plus keyword. Without: a number.
a>m | b
b>m | b
m: zip: text + keyword, size: long | g
# Try it | Two values, two guesses.
es> PUT /g1/_doc/1?filter_path=result {"zip":"04109","size":42}
~ {"result":"created"}
es> GET /g1/_mapping?filter_path=*.mappings.properties.*.type
~ {"g1":{"mappings":{"properties":{"size":{"type":"long"},"zip":{"type":"text"}}}}}
# Doesn't fit any more | "42 EU" isn't a number. The whole document is refused!
c>m | r
m: size: long: refused | r
es> PUT /g1/_doc/2?filter_path=error.type,status {"size":"42 EU"}
~ {"error":{…"reason":"[1:9] failed to parse field [size] of type [long] in document with id '2'. Preview of field's value: '42 EU'"…"status":400}
n: | r | | In a _bulk, you only notice if you look at errors
# Say it yourself | strict: unknown fields are refused. false: saved, but not searchable. runtime: only calculated when searching.
m: yours, dynamic: strict | t
es> PUT /g2?filter_path=index {"mappings":{"dynamic":"strict","properties":{"zip":{"type":"keyword"},"size":{"type":"keyword"},"name":{"type":"text","fields":{"raw":{"type":"keyword"}}}}}}
~ {"index":"g2"}
es> PUT /g2/_doc/1?filter_path=result {"zip":"04109","size":"42 EU","name":"Running shoe"}
~ {"result":"created"}
n: | t | | Rule: would you ever calculate with it? No (zip, IDs, phone)? Then keyword
`),
anim("Rebuild without closing the shop","Alias and reindex",`
box s 0,1.3,2.4 Shop | only knows "products" | b
box a 3.6,1.3,2.8 Alias: products | | v
box o 8,0.1,3.8 products_v1 | price is text | g
box? w 8,2.5,3.8 products_v2 | price is integer | x
note n 0,3.9,11.8 The type of price is wrong, and 5 million products are in there | | x
# The first name is only a sign | The shop talks to the alias, never directly to the index.
s>a | b
a>o | v
es> PUT /products_v1?filter_path=index {"aliases":{"products":{}},"mappings":{"properties":{"price":{"type":"text"}}}}
~ {"index":"products_v1"}
es> PUT /products_v1/_doc/1?refresh=true&filter_path=result {"price":"30"}
~ {"result":"created"}
# Build the new one | With the right mapping. Nobody sees it yet.
+w
es> PUT /products_v2?filter_path=index {"mappings":{"properties":{"price":{"type":"integer"}}}}
~ {"index":"products_v2"}
# Copy | Inside the cluster, in the background, with several workers.
o>w _reindex | t
es> POST /_reindex?refresh=true&filter_path=total,created {"source":{"index":"products_v1"},"dest":{"index":"products_v2"}}
~ {"total":1,"created":1}
w: 5 million, level | t
n: | g | | What changes in the meantime? Write to both, or copy the changed ones again afterwards
# Turn the sign round | Both in one step. There's no moment in between.
es> POST /_aliases?filter_path=acknowledged {"actions":[{"remove":{"index":"products_v1","alias":"products"}},{"add":{"index":"products_v2","alias":"products"}}]}
~ {"acknowledged":true}
a>w | t
o: old, still there | x
es> GET /products/_search?filter_path=hits.hits._index {"query":{"range":{"price":{"gte":20}}}}
~ {"hits":{"hits":[{"_index":"products_v2"}]}}
n: | t | | If something's wrong: turn the sign back. Only delete v1 after a week
`),
table(["Station","Examples","What for?"],
["Character filter","<code>html_strip</code>, <code>mapping</code>, <code>pattern_replace</code>","Remove tags, turn & into and"],
["Tokenizer (exactly one)","<code>standard</code>, <code>whitespace</code>, <code>keyword</code>, <code>path_hierarchy</code>, <code>edge_ngram</code>","Words, by spaces, not at all, /a/b/c, beginnings of words"],
["Token filter","<code>lowercase</code>, <code>asciifolding</code>, <code>stop</code>, <code>stemmer</code>, <code>synonym_graph</code>, <code>word_delimiter_graph</code>","Case, accents, filler words, stems, synonyms, XC-4711"]),
table(["You want to …","Type"],
["Search in text","<code>text</code> with a suitable analyzer (<code>english</code>, <code>german</code>)"],
["Filter, group, sort","<code>keyword</code>. For very long values: <code>ignore_above</code>"],
["Calculate money","<code>scaled_float</code> with factor 100, or <code>long</code> in cents"],
["Times","<code>date</code>; <code>date_nanos</code> if necessary"],
["Objects whose parts belong together","<code>nested</code>. Otherwise a normal <code>object</code>"],
["Unknown labels","<code>flattened</code>"],
["Suggestions while typing","<code>search_as_you_type</code> or <code>completion</code>"],
["Search in log lines with *","<code>wildcard</code> or <code>match_only_text</code>"]),
code("An index for a shop","json",`PUT /products_v3
{ "settings": {
    "number_of_shards": 1, "number_of_replicas": 1,
    "analysis": {
      "filter": {
        "my_synonyms": { "type": "synonym_graph", "synonyms_set": "shop-synonyms", "updateable": true },
        "en_stem":     { "type": "stemmer", "language": "light_english" } },
      "analyzer": {
        "shop_index":  { "tokenizer": "standard", "filter": ["lowercase","asciifolding","en_stem"] },
        "shop_search": { "tokenizer": "standard", "filter": ["lowercase","asciifolding","my_synonyms","en_stem"] } } } },
  "mappings": {
    "dynamic": "strict",
    "properties": {
      "name":  { "type": "text", "analyzer": "shop_index", "search_analyzer": "shop_search",
                 "fields": { "raw": { "type": "keyword" } } },
      "sku":   { "type": "keyword", "normalizer": "lowercase" },
      "price": { "type": "scaled_float", "scaling_factor": 100 },
      "photo": { "type": "keyword", "index": false, "doc_values": false } } } }`),
cards(["Synonyms: at the search","teal","sofa = couch, only in the search analyzer","Then you can change them without a reindex","Keep them in the cluster with the _synonyms API"],["Templates","blue","<code>_index_template</code>: valid for all new indices with this name","<code>_component_template</code>: building blocks for several templates","Existing indices aren't changed"]));

ask("eop","Customers search for \"couch\" and don't find any sofas. What's the best way?",["Change all the texts","A synonym filter in the search analyzer","More replicas","A larger refresh interval"],1,"At search time, it can be changed without a reindex.");
ask("eop","Why should programs always talk to an alias?",["It's faster","So that the index behind it can be exchanged in one step","It's compulsory","For encryption"],1,"Mapping changes, larger number of shards, return to the old state: all without touching the program.");
ask("es","A field country is used for filtering and for counting. Which type?",["text","keyword","integer","nested"],1,"Exact values, as a whole, with doc values.");

mod("esmapping","eop",{id:"esconf",title:"Configuration: elasticsearch.yml, heap, life cycle",short:"Configuration",blurb:"The few settings that matter, how large heap and shards should be, and how old logs clear themselves away.",
lede:"Elasticsearch works well with its default values. What you do have to decide: <b>who talks to whom</b>, <b>how much memory</b>, <b>how large the shards</b> are, and <b>how long</b> data lives. The rest you only touch if a measurement tells you to.",
tags:["elasticsearch.yml","heap","compressed oops","circuit breaker","ILM","data stream","rollover","shard sizing","security"],
analogy:{icon:"🗓️",t:"Newspapers in the café",p:"Today's paper hangs <b>at the front on the hook</b> (hot). Last week's is <b>on the shelf</b> (warm). Last month's is <b>in the cellar</b> (cold), and what's older than a year goes into the <b>paper bin</b> (delete). Nobody decides that anew each day: there's a rule on the wall."},
remember:["Heap: at most half of the memory, and below about 30 GB. The other half belongs to the page cache.","Shards of 10 to 50 GB. Not hundreds of tiny ones.","Logs: data stream + life cycle. Then nobody has to delete anything by hand."],
traps:["A 64 GB heap on a large machine. Above about 32 GB, all addresses become twice as long, and pauses get longer.","One index per customer and day. 200 customers × 365 days = 73,000 indices."],
qc:[{q:"A server has 64 GB. How much heap?",o:["64 GB","About 30 GB or a bit less","1 GB","48 GB"],a:1,e:"Half would be 32, but stay below the limit for short addresses. Without a setting, Elasticsearch chooses by itself."},{q:"300 GB of logs a day, kept for 30 days. How do you delete the old ones?",o:["_delete_by_query every night","A life cycle that deletes whole indices","By hand","Not at all"],a:1,e:"Deleting an index removes the files. Deleting documents only marks them, and causes a lot of merging."}]},`
elasticsearch.yml: The configuration file of a node.
Heap: The memory for the Java program itself.
Circuit breaker: The fuse: refuses a request before memory runs out.
Data stream: A name for a series of indices for data with a time.
Rollover: Starting a new index when the current one is large or old enough.
ILM: Index lifecycle management: rules from hot to deleted.
Tier: A group of nodes for data of one age: hot, warm, cold, frozen.
Keystore: The encrypted store for passwords in the configuration.`,
{h:"Watch it happen"},
anim("64 GB: how to divide it up?","Heap and page cache",`
box g 0,0,11.8 Server with 64 GB | | x
box h 0,1.2,5.6 Heap | 30 GB | b
box p 6.2,1.2,5.6 Page cache | 34 GB | t
box a 0,2.5,1.7 Buffers | 10% | x
box b 1.95,2.5,1.7 Filters | 10% | x
box c 3.9,2.5,1.7 Requests | rest | x
box l 6.2,2.5,5.6 Lucene files | word lists, columns, vectors | x
note n 0,3.9,11.8 Elasticsearch has two memories. Many only know the first one | | x
# The heap | Buffers for new documents, results, the map of the cluster.
!h
a: 3 GB | b
b: 3 GB | b
c: 24 GB | b
# The page cache | Linux keeps the files of Lucene there. The searching itself happens here.
l: hot data in memory | t
n: | t | | If all the often-used data fits in, a search hardly ever touches the disk
# "More heap must be better" | 60 GB heap? Then only 4 GB are left for the files. And addresses need 8 bytes instead of 4.
h: 60 GB | r
p: 4 GB | r
l: must read from the disk | r
n: | r | | Slower than before, with longer pauses for the garbage collection
# What's set? | true = short addresses. That's what you want.
h: 30 GB | t
p: 34 GB | t
l: hot data in memory | t
es> GET /_nodes?filter_path=nodes.*.jvm.using_compressed_ordinary_object_pointers
~ {"nodes":{"…":{"jvm":{"using_compressed_ordinary_object_pointers":"true"}}}}
`),
anim("The fuse blows","Circuit breaker",`
box q 0,1.3,3 Heavy query | 5 million buckets | r
box p 4.4,0.1,3.2 Breaker: request | limit 60% | x | 0
box t 4.4,2.5,3.2 Breaker: total | limit 95% | x | 40
box h 9,1.3,2.8 Node | | t
note n 0,3.9,11.8 In the past, such a query brought down the whole node: OutOfMemoryError | | x
# Estimate first | Before memory is taken, it's entered in the book.
q>p | g
p: 20% | g | 33
t: 60% | g | 60
# It grows and grows | Each portion is entered. The heap really in use counts for the total.
p: 45% | g | 75
t: 90% | g | 90
# Stop! | The next portion would go over 95%. The request is refused, everything it had taken is given back.
q/h 429 | r
t: too much | r | 100
q: circuit_breaking_exception | r
# The node lives | One request has failed, and all the others go on.
p: free | t | 0
t: 40% | t | 40
h: works | t
n: | t | | Seeing this often? Smaller aggregations, fewer shards, more nodes. Not: raise the limit
es> GET /_nodes/stats/breaker?filter_path=nodes.*.breakers.*.tripped
~ {"nodes":{"…":{"breakers":{…"parent":{"tripped":0}}}}}
`),
anim("Logs clear themselves away","Data stream with a life cycle",`
box w 0,1.3,2.2 App logs | logs-shop | b
box h 3,1.3,2.6 Hot | fast SSDs | r
box m 6.2,1.3,2.6 Warm | cheap disks | g
box c 9.4,1.3,2.4 Gone | | x
box s 3,0,8.8 Data stream logs-shop: one name for everything | | v
note n 0,2.8,11.8 300 GB of logs a day. Kept for 30 days | | x
# Set the rule | New index at 50 GB per shard or after a day. Warm after 7 days, gone after 30.
es> PUT /_ilm/policy/logs30 {"policy":{"phases":{"hot":{"actions":{"rollover":{"max_primary_shard_size":"50gb","max_age":"1d"}}},"warm":{"min_age":"7d","actions":{"forcemerge":{"max_num_segments":1}}},"delete":{"min_age":"30d","actions":{"delete":{}}}}}}
~ {"acknowledged":true}
es> PUT /_index_template/logs30 {"index_patterns":["applogs-*"],"data_stream":{},"priority":500,"template":{"settings":{"index.lifecycle.name":"logs30","number_of_replicas":0},"mappings":{"properties":{"@timestamp":{"type":"date"},"level":{"type":"keyword"}}}}}
~ {"acknowledged":true}
# Write | To the name. The index behind it is made by itself.
w>h | b
h: 000001 | r
es> POST /applogs-shop/_doc?refresh=true&filter_path=result {"@timestamp":"2027-01-15T08:00:00Z","level":"error"}
~ {"result":"created"}
# Rollover | Large enough: a new one begins. The old one is only read from now on.
h: 000002 | r
es> POST /applogs-shop/_rollover?filter_path=rolled_over
~ {"rolled_over":true}
es> GET /_data_stream/applogs-shop?filter_path=data_streams.generation
~ {"data_streams":[{"generation":2}]}
# After 7 days | It moves to cheaper disks, and is merged into one segment.
h>m 000001 | g
m: 000001, 1 segment | g
h: 000009 | r
# After 30 days | The whole index is deleted. It takes milliseconds, and the space is free at once.
m>c 000001 | t
c: deleted | x
n: | t | | Searching simply goes on over the name: GET logs-shop/_search
`),
table(["Setting in elasticsearch.yml","Example","Comment"],
["<code>cluster.name</code>","shop-prod","Different for test and production!"],
["<code>node.name</code>, <code>node.roles</code>","es-1, <code>[master, data_hot]</code>","Who am I, what may I do?"],
["<code>path.data</code>, <code>path.logs</code>","/var/lib/elasticsearch","A disk of its own for data"],
["<code>network.host</code>","<code>_site_</code>","As soon as it isn't local, the strict start-up checks apply"],
["<code>discovery.seed_hosts</code>","[es-1, es-2, es-3]","Whom to ask"],
["<code>cluster.initial_master_nodes</code>","[es-1, es-2, es-3]","Only for the very first start"],
["<code>xpack.security.enabled</code>","true (default)","Login and TLS. Leave it on"],
["<code>path.repo</code>","/mnt/backup","Needed for snapshots to a shared folder"],
["<code>bootstrap.memory_lock</code>","true","Never move the heap to the swap file"]),
table(["How much?","Rule of thumb"],
["Shard size","10 to 50 GB. Time data: up to 50 GB"],
["Documents per shard","At most 2,147,483,519 (limit of Lucene). Better below 200 million"],
["Primary shards","Expected size / 30 GB. For products up to 30 GB: 1"],
["Replicas","1 as a rule. More for more searches or more safety"],
["Shards per node","Below 1,000, and the fewer the better"],
["Memory to disk","Hot 1:30, warm 1:160, as a starting point. Then measure"],
["Machine","<code>vm.max_map_count</code> ≥ 262,144 (better 1,048,576), 65,535 open files, no swap"]),
code("Three nodes with Docker Compose (extract)","yaml",`services:
  es1:
    image: docker.elastic.co/elasticsearch/elasticsearch:9.2.0
    environment:
      - node.name=es1
      - cluster.name=shop
      - discovery.seed_hosts=es2,es3
      - cluster.initial_master_nodes=es1,es2,es3   # remove after the first start
      - bootstrap.memory_lock=true
      - ES_JAVA_OPTS=-Xms2g -Xmx2g                 # both the same. Without it: chosen automatically
      - ELASTIC_PASSWORD=\${ELASTIC_PASSWORD}        # from .env, never in here
    mem_limit: 4g                                  # twice the heap
    ulimits: { memlock: { soft: -1, hard: -1 } }
    volumes: [ "es1:/usr/share/elasticsearch/data" ]
  # es2 and es3 are the same, with their own names and volumes`),
cards(["Where does a setting belong?","teal","Same for the whole life of a node: <code>elasticsearch.yml</code>","Cluster-wide, while running: <code>PUT _cluster/settings</code>, <code>persistent</code>","One index: <code>PUT index/_settings</code>","Passwords: <code>elasticsearch-keystore add</code>"],["Security in five steps","red","Leave security on, change the password of elastic","A separate API key per program, only with its rights","TLS for 9200 and 9300","9300 never to the outside","Audit log, if you must prove who read what"]));

ask("eop","How many primary shards for a product index that will grow to about 20 GB?",["50, for the speed","1","20","One per customer"],1,"One shard manages 20 GB easily. Each additional one costs memory and work with every search.");
ask("eop","circuit_breaking_exception appears now and then with one dashboard. What's the right reaction?",["Set the breaker to 100%","Make this query smaller: fewer buckets, a shorter period, filters","Turn off the replicas","Ignore it"],1,"The breaker has just saved the node.");
ask("eop","Why does a data stream need @timestamp in each document?",["For beauty","It's meant for time data: life cycle and leaving out shards depend on it","It's the ID","For the replicas"],1,"For data that's changed later, such as products, take a normal index with an alias.");

mod("esconf","eop",{id:"esops",title:"Running Elasticsearch: full disks, slow searches, backups",short:"Operations",blurb:"The three water marks, how to hunt for slow requests, snapshots that only copy what's new, and a rolling restart.",
lede:"Most Elasticsearch emergencies have <b>one of four causes</b>: the disk is full, a request is too heavy, there are too many shards, or a node is missing. For each, there's a clear way. And for everything else, there's the <b>snapshot</b>, if you've tested it.",
tags:["watermark","flood stage","slow log","hot threads","rejected","snapshot","SLM","rolling restart"],
analogy:{icon:"🌊",t:"The water marks on the river",p:"At the <b>first mark</b>, nobody new may build there. At the <b>second</b>, people are moved to higher ground. At the <b>third</b>, everything's closed: you may only leave, not bring anything. When the water falls, it opens again <b>by itself</b>."},
remember:["85%: nothing new. 90%: shards move away. 95%: only reading. Set the alarm at 80%.","429 means: too much at the moment. Wait and try again, with growing pauses.","A snapshot copies only new segments. A replica is no backup."],
traps:["Copying the data folder as a backup. It doesn't work while running.","Restarting nodes one after the other without waiting for green."],
qc:[{q:"All writing fails with TOO_MANY_REQUESTS/12 … flood-stage watermark. What do you do?",o:["Restart everything","Make room: delete old indices, or add disks. The lock then disappears by itself","More shards","Raise the refresh interval"],a:1,e:"Deleting whole indices is still allowed. That's why the lock is called read_only_allow_delete."},{q:"A snapshot of 2 TB has been taken. The next one comes an hour later. How much is copied?",o:["2 TB","Only the new segments since then","Nothing","Half"],a:1,e:"Segments are never changed, so an old one needn't be copied again."}]},`
Watermark: A limit for how full a disk may be, with a consequence.
Flood stage: 95%: indices on this node become read-only.
Slow log: Notes requests that take longer than your limit.
Hot threads: A photo of what the processor is doing right now.
Rejected: The queue was full, so a request was turned away.
Snapshot: A consistent backup into a repository, such as S3.
SLM: Snapshots on a timetable, with deletion of old ones.
Rolling restart: One node after the other, while the cluster works.`,
{h:"Watch it happen"},
anim("The water rises","Three marks on the disk",`
box a 0,0.2,3.6 Node 1 | 70% | t | 70
box b 4.1,0.2,3.6 Node 2 | 55% | t | 55
box c 8.2,0.2,3.6 Node 3 | 60% | t | 60
box w 0,1.8,5.6 New logs | | b
box s 6.2,1.8,5.6 What's still possible? | everything | t
note n 0,3.2,11.8 Somebody has turned on debug logs | | x
# 85%: low | This node gets no new replicas and no shards from others.
a: 86% | g | 86
s: no new shards on node 1 | g
n: | g | | New primaries of a new index are still allowed
# 90%: high | Shards are moved away to nodes with more room.
a: 91% | g | 91
a>b shard | v
b: 60% | t | 60
a: 86% | g | 86
# 95%: flood | If it goes too fast: every index with a shard on this node becomes read-only.
a: 95% | r | 95
s: read and delete | r
w: 429 | r
es> PUT /flood1?filter_path=index {"settings":{"number_of_replicas":0}}
~ {"index":"flood1"}
es> PUT /flood1/_settings?filter_path=acknowledged {"index.blocks.read_only_allow_delete":true}
~ {"acknowledged":true}
es> POST /flood1/_doc?filter_path=status {"a":1}
~ {"error":{…"reason":"index [flood1] blocked by: [TOO_MANY_REQUESTS/12/disk usage exceeded flood-stage watermark, index has read-only-allow-delete block…"status":429}
# Make room | Delete the debug index. Below 90%, the lock is taken off by itself.
a: 62% | t | 62
s: everything | t
w: flows again | t
es> DELETE /flood1
~ {"acknowledged":true}
n: | t | | On disks of several TB, the free space counts as well: 200, 150 and 100 GB at most
`),
anim("Which search is so slow?","From the alarm to the cause",`
box u 0,0.2,3 Shop | p99: 4 s | r
box t 4.4,0.2,3 Search threads | 25 of 25 busy | r
box q 8.8,0.2,3 Queue | 1,800 waiting | r
box l 0,2,3 Slow log | | x
box p 4.4,2,3 Profile | | x
box f 8.8,2,3 Repair | | x
note n 0,3.4,11.8 Since the last release, all searches have been slow, even simple ones | | x
# 1. Are they stuck? | active = number of threads, and the queue is growing.
$ curl "$E/_cat/thread_pool/search?v&h=node_name,active,queue,rejected"
n: | r | | Simple searches only wait until the heavy ones have finished
# 2. Who's heavy? | Write down everything over 1 second. It can be set per index, while running.
es> PUT /slow1?filter_path=index {"settings":{"index.search.slowlog.threshold.query.warn":"1s"}}
~ {"index":"slow1"}
l: name: *lamp*: 3.8 s | r
# 3. Why? | An asterisk in front: every word in the list has to be looked at.
p: WildcardQuery: 96% | r
$ curl "$E/_tasks?actions=*search*&detailed&human"
n: | g | | _tasks shows what's running right now. POST _tasks/<id>/_cancel stops it
# 4. Repair it | A field with parts of words, or search_as_you_type. The work's done when writing.
f: search_as_you_type | t
l: empty | t
p: 12 ms | t
t: 3 of 25 | t
q: 0 | t
u: p99: 60 ms | t
n: | t | | And forbid it for the future: search.allow_expensive_queries: false
`),
anim("The second backup is small","How snapshots work",`
box i 0,0.2,3.4 Monday | segments A, B, C | b
box j 0,1.9,3.4 Tuesday | segments A, D | b
box r 5,0.9,3 S3 | empty | x
box s1 9,0.2,2.8 Snapshot 1 | | x
box s2 9,1.9,2.8 Snapshot 2 | | x
note n 0,3.3,11.8 Tuesday: B and C were merged with new data to make D | | x
# Monday | Everything's new, so everything's copied. The cluster goes on working.
i>r A, B, C | b
r: A, B, C | t
r>s1 | t
s1: = A, B, C | t
# Tuesday | A is already there. Only D has to be copied.
j>r D | b
r: A, B, C, D | t
r>s2 | t
s2: = A, D | t
n: | t | | Each snapshot is complete in itself, although only the new part was copied
# Delete snapshot 1 | B and C are no longer needed by anyone. A stays, because of snapshot 2.
s1: deleted | x
r: A, D | t
n: | g | | So never delete files in the bucket by hand!
# Restore | Under a new name, so that nothing's overwritten. Practise it once a quarter.
$ POST _snapshot/s3/snap-2/_restore
$ { "indices": "products_v2", "rename_pattern": "(.+)", "rename_replacement": "restored-$1" }
r>j | t
n: | t | | It's also the only way back after an upgrade that went wrong
`),
sq("Rolling restart: one after the other","New version or new setting, without a break",`You ; Cluster ; Node 1
1>2 1 allocation.enable: primaries | g
1>2 2 POST _flush | b
1>3 3 stop, change, start | r
3>2 4 I'm back | t
1>2 5 allocation.enable: null | t
2>3 6 missing changes | t
2>1 7 green | t
1. No copying of replicas now: the node will soon be back. (Or let the 1-minute wait do it.)
2. Everything properly on the disk, so that the node starts more quickly.
3. For an upgrade: install the new version now. First data nodes from frozen to hot, the master nodes last.
4. It joins the cluster again. Look at _cat/nodes.
5. null takes the setting away, so the default applies again.
6. Only what has been added in the meantime.
7. Wait for green. Only then the next node. A newer node can't give shards to an older one, so don't take days over it.`),
table(["Look at","Good","Do something"],
["Disk","&lt; 80%","&gt; 80%: alarm. &gt; 85%: it's already having an effect"],
["Heap (old generation)","&lt; 75%","Always &gt; 85%: too many shards or heavy aggregations"],
["<code>rejected</code> for search and write","0","Rising: too much at once"],
["Unassigned shards","0","allocation/explain"],
["Shards per node","Hundreds","Near 1,000: larger or fewer indices"],
["Pending tasks","0","Constantly &gt; 0: the master is overloaded"],
["Last successful snapshot","&lt; 24 h","Alarm at once"]),
code("Snapshots on a timetable","bash",`# Register a store (S3 access comes from the role of the machine, not from this file)
curl -XPUT "$E/_snapshot/s3" -H 'Content-Type: application/json' -d '
{"type":"s3","settings":{"bucket":"shop-es-backup","base_path":"prod"}}'

# Every night at 1:30, keep for 30 days, at least 7, at most 60
curl -XPUT "$E/_slm/policy/nightly" -H 'Content-Type: application/json' -d '
{"schedule":"0 30 1 * * ?","name":"<nightly-{now/d}>","repository":"s3",
 "config":{"indices":["*"],"include_global_state":true},
 "retention":{"expire_after":"30d","min_count":7,"max_count":60}}'

curl -XPOST "$E/_slm/policy/nightly/_execute"            # try it now
curl "$E/_cat/snapshots/s3?v&h=id,status,end_time,duration,failed_shards"`),
cards(["Before an upgrade","gold","Read the list of breaking changes","Go to the last 8.19 first, then to 9.x","Upgrade Assistant in Kibana","Take a snapshot: there's no way back otherwise"],["Quick help","red","<code>GET _health_report</code>","<code>GET _nodes/hot_threads</code>","<code>POST _cache/clear</code>: only treats the symptoms","Delete old indices instead of documents"]));

ask("eop","At which fill level does Elasticsearch start to move shards away from a node by default?",["70%","90%","95%","100%"],1,"85% nothing new, 90% moving away, 95% read-only.");
ask("eop","Write requests get 429 es_rejected_execution_exception. What does a good program do?",["Send at once again, with more threads","Wait and repeat, with growing pauses, and smaller or fewer parallel bulks","Throw the data away","Change the port"],1,"The queue is full. More pressure only makes it worse.");
ask("eop","Someone has deleted an index by mistake. You have 2 replicas and nightly snapshots. What helps?",["The replicas","The snapshot","The translog","The master"],1,"Replicas are deleted along with it at once.");

ask("ein","GET /products/_doc/7 is quick even with 40 shards. Why?",["It's cached for ever","The shard is calculated from the ID, so only one is asked","The master knows it by heart","IDs are sorted"],1,"hash(ID) modulo number of shards. A search for words has to ask all of them.");
ask("es","A filter in_stock: true and a search word. Where does each belong in a bool query?",["Both in must","The word in must, in_stock in filter","Both in should","in_stock in must_not"],1,"Filters don't change the score and can be cached.");
ask("eop","A cluster has 60,000 shards of 50 MB each. What's the problem, and what helps?",["None","Far too many small shards: heap, map and searches suffer. Longer rollover periods, fewer primaries, merge old ones","Too few shards","The replicas are too large"],1,"3 TB in all: 60 to 100 shards of 30 to 50 GB would do.");
ask("es","Why is Elasticsearch usually not the only place where a shop keeps its products?",["It's too slow for reading","No transactions over several documents, and the index often has to be rebuilt. The truth lives in a database","It can't store numbers","It forgets everything on a restart"],1,"The index is a copy that's made for searching.");
ask("ein","An index hasn't been searched for a minute. What happens to its refresh?",["It gets quicker","It pauses, and catches up with the next search","The index is closed","The replica is deleted"],1,"After 30 s without a search, if you haven't set refresh_interval yourself. It saves work while writing.");
ask("eop","Which setting belongs in the configuration only for the very first start?",["path.data","cluster.initial_master_nodes","node.name","network.host"],1,"Left in, it could cause a second cluster to be founded later.");
