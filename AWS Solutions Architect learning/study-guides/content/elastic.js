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
id:"elastic-guide",title:"Elasticsearch Visual Study Guide",brand:"Elasticsearch Kit",mark:"ES",
search:"A visual study guide to Elasticsearch. Learners watch step-by-step animations of analyzers and the inverted index, BM25 ranking, Lucene segments, doc values, the write path with buffer, translog, refresh, flush and merge, the two search phases, shard allocation, master elections, circuit breakers and lifecycle policies. They read real defaults, run requests in a practice container and take scenario tests.",
railTitle:"Elasticsearch modules",conceptsTitle:"Elasticsearch A–Z",
conceptsLede:"Every key term in plain words, many with a command or a setting. Type a word or a problem.",
practiceTitle:"Elasticsearch practice test",practiceLede:"Scenario questions, from the first steps to internals and operations.",
domains:{"es":"Using Elasticsearch","ein":"Architecture & internals","eop":"Configuration & operations"},
conceptCats:{"es":"Using Elasticsearch","ein":"Architecture & internals","eop":"Configuration & operations"},
modules:[
{id:"overview",title:"Elasticsearch: the index at the back of the book",short:"Overview",
lede:"Elasticsearch finds words in millions of texts and puts the best hit first. You start with analyzers and queries, then you open the lid: Lucene files, segments, the translog, the two phases of a search, shards and the master. At the end, you can configure and run a cluster.",
blocks:[
{facts:[["0","modules, from first steps to expert"],["0","step-by-step animations"],["0","practice questions"],["every","module ends with commands to type"]]},
{h:"Big ideas"},
{decoder:[["From the word to the document","The inverted index is turned round, like the index of a book."],["What isn't in the index can't be found","The analyzer decides what gets in."],["Segments never change","Updating means: cross out the old one, write a new one."],["A shard is a whole Lucene index","It costs memory, even if it's nearly empty."],["Every search asks all shards","First: who has the best? Then: fetch them."],["It isn't the source of truth","Keep the original somewhere else, and you can rebuild the index at any time."]]},
{h:"Your route"},{roadmap:true},
{cards:[{"h":"Builds on","c":"accent","p":"JSON and a little HTTP. Containers help you to run it yourself."},{"h":"Certifications","c":"teal","li":["Elastic Certified Engineer","Elastic Certified Observability Engineer","Check the official site for the current exam format"]},{"h":"Practise","c":"blue","li":["Every module ends with requests to send","Look at segments as they merge","Read a search profile","Break a mapping and repair it"]}]}
]},

{id:"elastic",title:"Elasticsearch: from text to ranked results",short:"Search basics",blurb:"Analyzers, inverted index, mappings, BM25, vectors.",
lede:"Elasticsearch breaks text into terms and stores, for each term, the list of documents that contain it. A search looks up terms and adds up scores, so it doesn't need to read every document.",
tags:["inverted index","analyzer","mapping","BM25","keyword","vector search"],
analogy:{icon:"📖",t:"The index at the back of a book",p:"To find \"photosynthesis\" you don't read 600 pages. You look the word up in the index and jump to pages 41, 88 and 203. Elasticsearch builds that index for every word of every document."},
blocks:[
{fig:{t:"Indexing and searching \"Running Shoes\"",sub:"Products index",steps:["A document arrives: <code>{name: \"Red Running Shoes\"}</code>.","The <b>analyzer</b> splits it into words, lowercases them and reduces them to stems: red, run, shoe.","Each term goes into the <b>inverted index</b> with its list of documents and positions.","The query \"shoes for running\" goes through the <b>same analyzer</b>. Matching terms are looked up directly. If both sides were analysed differently, nothing would match.","<b>BM25</b> scores each hit: rare terms count more, repeated terms count less each time, and short fields score higher."],
svg:S=>S.svg(820,300,
S.box(15,25,200,70,"Document 7","Red Running Shoes","node","1")+S.box(260,25,200,70,"Analyzer","split · lowercase · stem","node-gold","2 4")+S.zone(505,15,300,175,"Inverted index","zn-blue","3 4")+S.box(520,42,270,40,"red → 3, 7","","node-blue","3")+S.box(520,90,270,40,"run → 7, 12, 40","","node-acc","3 4")+S.box(520,138,270,40,"shoe → 7, 9, 12","","node-acc","3 4")+
S.box(15,205,200,70,"Query","shoes for running","node-vio","4")+S.box(505,215,300,65,"1. doc 7 · 4.8   2. doc 12 · 4.1","BM25: k1 = 1.2, b = 0.75","node-teal","5")+
S.line([[215,60],[258,60]],"flow","1 2")+S.line([[460,60],[503,60]],"flow","3")+S.line("M215,240 C330,240 340,160 350,97","flow flow-vio","4")+S.line("M655,192 L655,213","flow flow-teal","5"),
"Text analysed into terms, stored in an inverted index, and matched and scored with BM25")}},
{code:{t:"Map, index, search",lang:"json",src:`PUT /products
{ "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": { "dynamic": "strict", "properties": {
    "name":  { "type": "text", "analyzer": "english",
               "fields": { "raw": { "type": "keyword" } } },
    "brand": { "type": "keyword" },
    "price": { "type": "scaled_float", "scaling_factor": 100 },
    "added": { "type": "date" } } } }

GET /products/_search
{ "query": { "bool": {
    "must":   [ { "match": { "name": "running shoes" } } ],
    "filter": [ { "term":  { "brand": "acme" } },
                { "range": { "price": { "lte": 120 } } } ],
    "should": [ { "range": { "added": { "gte": "now-30d" } } } ] } },
  "aggs": { "brands": { "terms": { "field": "brand" } } } }

GET /products/_analyze
{ "field": "name", "text": "Running Shoes" }      # see the actual terms: run, shoe`}},
{table:{head:["Type","Stored as","Use for"],rows:[["text","Analysed terms","Searching sentences and names"],["keyword","The exact value","Filters, sorting, aggregations, IDs"],["dense_vector","Numbers from an AI model, HNSW graph","Meaning-based search. Quantised by default to save memory"],["semantic_text","Text plus embeddings made for you","Semantic search with little setup"],["nested","A hidden document per array item","Arrays of objects whose fields must match together"],["flattened","One field for a whole object","Unknown or huge numbers of keys"]]}},
{cards:[{h:"Query or filter?",c:"blue",li:["<b>must / should</b>: how well does it match? Adds to the score","<b>filter / must_not</b>: yes or no. No score, can be cached","Put dates, brands and status in <code>filter</code>"]},{h:"Hybrid search",c:"violet",li:["Keywords find exact names and codes. Vectors find meaning","Combine the two rankings with <b>RRF</b> (reciprocal rank fusion)","This is the usual retrieval step in RAG"]},{h:"Paging deep",c:"gold",li:["<code>from + size</code> stops at 10,000 results","Use <code>search_after</code> with a point in time (PIT)","Nobody reads page 500. Offer better filters"]}]}
],
remember:["text for searching, keyword for filtering, sorting and grouping.","Use the same analyzer for indexing and searching. Check it with <code>_analyze</code>.","Yes/no conditions go in <code>filter</code>: faster, and no effect on the score."],
traps:["Running a <code>term</code> query on a text field: \"Shoes\" was stored as \"shoe\", so nothing matches.","Letting dynamic mapping create thousands of fields (a mapping explosion; the default limit is 1,000)."],
qc:[{q:"A term query for \"Acme Corp\" on a text field finds nothing. Why?",o:["The cluster is red","The field was split into acme and corp, so the exact value doesn't exist","BM25 is off","Too few replicas"],a:1,e:"Query a keyword field for exact values, or use match on the text field."},{q:"Where do you put status = active, which shouldn't change the ranking?",o:["must","should","filter","aggs"],a:2,e:"Filters don't score, and they can be cached."}]},

{id:"elasticops",title:"Elasticsearch: shards, writes and operations",short:"Search at scale",blurb:"Shard sizing, refresh, ILM, cluster health.",
lede:"An index is divided into primary shards, each a complete Lucene search engine, with replicas on other nodes. Most production trouble comes from having too many small shards, or a few huge ones.",
tags:["shard","replica","refresh","ILM","cluster health","heap"],
analogy:{icon:"📦",t:"Moving house in boxes",p:"Three giant boxes can't be lifted. Three thousand matchboxes take forever to label and find. Good-sized boxes (10–50 GB per shard) are easy to carry and stack evenly across the vans."},
blocks:[
{fig:{t:"What happens when you index a document",sub:"3 data nodes, 2 primary shards, 1 replica each",steps:["Any node can take the request and becomes the <b>coordinating node</b>. It picks the shard from a hash of the document ID.","The <b>primary shard</b> puts the document in a memory buffer and in the <b>translog</b>, which is flushed to disk before the answer.","The primary sends it to its <b>replica</b>. The client gets its answer when all in-sync copies have it.","A <b>refresh</b> (every second on indices being searched) turns the buffer into a new segment. Only now can a search find the document.","<b>Merges</b> join small segments in the background and drop deleted documents. A <b>flush</b> writes a Lucene commit and empties the translog."],
svg:S=>S.svg(820,310,
S.box(15,110,125,75,"Client","PUT /orders/_doc/9","node","1 3")+S.box(190,110,150,75,"Node 1","coordinates\nhash(_id) → shard 0","node-gold","1 3")+S.zone(390,15,200,280,"Node 2: primary 0","zn-teal","2 4 5")+S.box(405,42,170,48,"Memory buffer","","node-teal","2 4")+S.box(405,100,170,48,"Translog","fsync","node-acc","2 5")+S.box(405,175,170,48,"Segments","searchable","node-blue","4 5")+S.box(405,235,170,48,"Merged segment","","node-vio","5")+
S.box(640,100,165,90,"Node 3: replica 0","same steps","node-teal","3")+
S.line([[140,147],[188,147]],"flow","1")+S.line([[340,135],[403,80]],"flow","2")+S.line([[575,125],[638,140]],"flow flow-teal","3")+S.line("M578,66 C600,100 600,170 578,195","flow flow-blue","4")+S.line("M490,223 L490,233","flow flow-vio","5"),
"Indexing path: coordinating node, primary shard buffer and translog, replica, refresh into segments and merge")}},
{table:{head:["Health","Meaning","First check"],rows:[["Green","All primaries and replicas are assigned","–"],["Yellow","All data is available, but a replica has no home","Single-node cluster? A node is missing? <code>GET _cluster/allocation/explain</code>"],["Red","A primary is missing, so some data can't be searched or written","Bring the node back, or restore that index from a snapshot"]]}},
{code:{t:"Look after a cluster",lang:"bash",src:`GET _cluster/health
GET _cat/shards?v&s=store:desc          # biggest shards first
GET _cat/nodes?v&h=name,heap.percent,disk.used_percent,cpu
GET _cluster/allocation/explain         # why is this shard unassigned?

# Load a lot of data quickly, then go back to normal
PUT /products/_settings
{ "index": { "refresh_interval": "-1", "number_of_replicas": 0 } }
POST _bulk                              # batches of about 5-15 MB
PUT /products/_settings
{ "index": { "refresh_interval": null, "number_of_replicas": 1 } }

# Change a mapping with no downtime: new index, copy, move the alias
POST _reindex { "source": {"index":"products-v1"}, "dest": {"index":"products-v2"} }
POST _aliases { "actions": [
  { "remove": { "index": "products-v1", "alias": "products" } },
  { "add":    { "index": "products-v2", "alias": "products" } } ] }`}},
{cards:[{h:"Sizing rules of thumb",c:"accent",li:["10–50 GB per shard, under about 200 million documents","Java heap: half the memory at most, and below about 31 GB","The other half is file cache, which makes search fast","A node accepts 1,000 shards by default. Aim for far fewer"]},{h:"Logs: data streams + ILM",c:"teal",li:["<b>Hot</b>: fast disks, rolls over at 50 GB or 30 days","<b>Warm / cold</b>: cheaper nodes, fewer replicas","<b>Frozen</b>: searchable snapshots in S3","<b>Delete</b> after your retention period"]},{h:"Disk watermarks",c:"red",li:["85%: no new shards on the node","90%: shards are moved away","95%: indices become <b>read-only</b>, and writes fail","Alert at 75–80%"]}]}
],
remember:["Near real time: a document is searchable after the next refresh, about 1 second.","The number of primary shards is fixed when an index is created. Use aliases so you can reindex.","Yellow means no spare copy. Red means missing data."],
traps:["One index per customer per day: thousands of tiny shards fill the heap.","Calling refresh after every write. It creates tiny segments and slows everything down."],
qc:[{q:"A single-node cluster is yellow. Why?",o:["Data is lost","Replicas can't sit on the same node as their primary","The heap is full","A wrong mapping"],a:1,e:"Add a second node, or set replicas to 0 on a test system."},{q:"You need to change a field from text to keyword in production. How?",o:["Edit the mapping in place","Create a new index, reindex, then switch the alias","Restart the node","Delete the field"],a:1,e:"A field's type can't change. An alias switch makes the move invisible to apps."}]}
],
concepts:[
["Inverted index","es","A map from each term to the documents that contain it.",""],
["Analyzer","es","Turns text into terms: character filters, a tokenizer, then token filters.","GET _analyze"],
["Mapping","es","The schema: each field's type and how it's indexed.","GET products/_mapping"],
["BM25","es","The default relevance score, based on term rarity, frequency and field length.","k1=1.2, b=0.75"],
["keyword","es","A field type that keeps the exact value for filters, sorting and grouping.",""],
["Shard (Elasticsearch)","es","A complete Lucene index holding part of the data. Aim for 10–50 GB.","GET _cat/shards?v"],
["Refresh","es","Makes new documents searchable by writing a segment. Every second by default on active indices.","refresh_interval"],
["Segment","es","A small read-only index file. Updates write a new one and mark the old document deleted.",""],
["Translog","es","A write-ahead log that protects documents not yet in a Lucene commit.",""],
["ILM","es","Index lifecycle management: moves indices through hot, warm, cold, frozen and delete.",""],
["Alias","es","A second name for an index, so you can swap indices without changing apps.","POST _aliases"],
["RRF","es","Reciprocal rank fusion: combines keyword and vector rankings without comparing scores.",""],
["HNSW","es","A layered graph for finding the nearest vectors quickly and approximately.",""]
],
bank:[
{d:"es",q:"The cluster has 40,000 shards of 50 MB each, and master nodes struggle. What is the fix?",o:["More replicas","Fewer, larger shards: roll over by size and merge small indices","A shorter refresh interval","More fields"],a:1,e:"Each shard costs memory and cluster state. Aim for 10–50 GB."},
{d:"es",q:"All writes suddenly fail with a read-only block. What is the first check?",o:["Disk usage, because 95% is the flood-stage watermark","The analyzer","BM25 settings","The TLS version"],a:0,e:"Free or add disk space. The block lifts once usage drops."},
{d:"es",q:"A search for \"run\" should find \"running\". What do you configure?",o:["A keyword field","An analyzer with stemming, such as english","More shards","A filter query"],a:1,e:"Stemming reduces both words to the same term."},
{d:"es",q:"A document was indexed, but a search right after doesn't find it. GET by ID does. Why?",o:["The document is lost","No refresh has happened yet","The replica is missing","The mapping is wrong"],a:1,e:"Search sees documents after a refresh. GET by ID can read from the translog."},
{d:"es",q:"You must load 500 million documents quickly. Which settings help? Choose 2.",o:["Use _bulk and set refresh_interval to -1","Set replicas to 0 during the load","Refresh after every document","Use one shard per document"],a:[0,1],e:"Fewer refreshes and no replica work. Restore both settings afterwards."},
{d:"es",q:"An orders array has {item, qty} objects. A search for item=pen AND qty=10 matches an order with 1 pen and 10 cups. Fix?",o:["Use the nested type","Use a keyword field","Add a replica","Use BM25"],a:0,e:"Plain object arrays are flattened, so the link between the fields is lost."},
{d:"es",q:"What can you NOT change on an existing index?",o:["Number of replicas","Number of primary shards","Refresh interval","Aliases"],a:1,e:"Documents are routed by it. Use the split or shrink API, or reindex."},
{d:"es",q:"Users search with exact part numbers and also with vague descriptions. Best approach?",o:["Vectors only","Hybrid: BM25 and vectors combined with RRF","Keyword filters only","Regular expressions"],a:1,e:"Keywords find the codes and vectors find the meaning."},
{d:"es",q:"Why keep the Java heap below about 31 GB?",o:["Licensing","Above that, the JVM can't use compressed object pointers, so memory is wasted","Lucene is 32-bit","Disks are too slow"],a:1,e:"And the rest of the memory is needed for the file system cache."}
]
};
window.GUIDE.concepts.push(
["Doc values","es","Column storage on disk, used for sorting and aggregations.",""]
);
})();
