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
ask("es","Article number AB-1234 must be found exactly, but descriptions by meaning. What do you choose?",["Only vectors","Hybrid: words plus vectors","Only wildcards","Two clusters"],1,"Vectors are weak with numbers and names, words are weak with meaning.");
