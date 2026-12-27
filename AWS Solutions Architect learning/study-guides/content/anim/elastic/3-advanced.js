into("elasticdeep",
anim("Words and meaning","Vector search",`
box q 0,1.3,3 "light for reading" | | b
box w 4.4,0.1,3.4 By word | | x
box v 4.4,2.5,3.4 By meaning | | x
box r 9.2,1.3,2.6 Result | | x
note n 0,4,11.8 The shop sells a "desk lamp". Not one word is the same | | x
# By word | "light", "for", "reading". The text says "desk lamp". Nothing.
q>w | b
w: 0 hits | r
r: empty | r
# Text becomes numbers | A model turns each text into a list of numbers. Similar meaning, similar numbers.
q: [0.9, 0.1] | v
n: | v | | Really, it's several hundred numbers. Here, two are enough to understand it
# By meaning | Which product is nearest?
n: | t | | Found, although not one word is the same
q>v | v
v: desk lamp: very near | t
r: desk lamp | t
es> PUT /v1 {"mappings":{"properties":{"n":{"type":"keyword"},"v":{"type":"dense_vector","dims":2,"similarity":"cosine"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"v1"}
es> PUT /v1/_bulk?refresh=true&filter_path=errors {"index":{}} {"n":"desk lamp","v":[0.8,0.2]} {"index":{}} {"n":"oak desk","v":[0.1,0.9]}
~ {"errors":false}
es> GET /v1/_search?filter_path=hits.hits._source.n {"knn":{"field":"v","query_vector":[0.9,0.1],"k":1,"num_candidates":10}}
~ {"hits":{"hits":[{"_source":{"n":"desk lamp"}}]}}
# But | "Model XC-4711" has no meaning. Here, searching by words is far better.
n: | g | | For numbers, names and part codes, words win
q: "XC-4711" | b
v: anything at all | r
w: exactly one hit | t
# Both together | Two lists of results, merged by rank. It's called RRF.
w: rank 1, 2, 3 | t
v: rank 1, 2, 3 | t
w>r | t
&v>r | t
r: the best of both | t
n: | t | | Hybrid search. It's also the basis of RAG, where a language model gets the hits as its source
`),
anim("From a line to fields","The ingest pipeline",`
box l 0,1.3,3 Log line | one long text | b
box a 4,0.1,3.6 Take apart | | x
box b 4,1.3,3.6 Convert | | x
box c 4,2.5,3.6 Throw away | | x
box i 9,1.3,2.8 Index | | x
note n 0,4,11.8 "10.0.0.7 GET /cart 503 812ms". How many errors per page? | | x
# As a text | You can search for "503". But counting, averages, drawing: not possible.
!l
i: text only | r
# Take it apart | Each piece gets a name.
i: . | x
l>a | b
a: ip, method, path, status | t
# Convert | "503" becomes a number. And the time becomes a real point in time.
n: | t | | Now "errors per page" and "average of ms" are one query
a>b | t
b: status: 503, ms: 812 | t
es> POST /_ingest/pipeline/_simulate?filter_path=docs.doc._source {"pipeline":{"processors":[{"dissect":{"field":"m","pattern":"%{ip} %{method} %{path} %{status} %{ms}ms"}},{"convert":{"field":"status","type":"integer"}},{"remove":{"field":"m"}}]},"docs":[{"_source":{"m":"10.0.0.7 GET /cart 503 812ms"}}]}
~ {"docs":[{"doc":{"_source":{"path":"/cart","method":"GET","ms":"812","ip":"10.0.0.7","status":503}}}]}
# Throw away what you don't need | And everything personal. What isn't stored can't get out.
b>c | t
c: IP shortened | g
c>i | t
i: ready to count | t
# If a line looks different | on_failure: put it into an index of its own, with the reason. Don't lose it.
n: | t | | Better still: have your program write JSON straight away. Then there's nothing to take apart
`),
anim("A list inside a document","object and nested",`
box d 0,1.3,3.4 Shirt | red S, blue L | b
box o 5,0.1,3.4 As object | | x
box e 5,2.5,3.4 As nested | | x
box r 9.6,1.3,2.2 Red in L? | | x
note n 0,4,11.8 One shirt: red in S, blue in L. Is there a red one in L? No! | | x
# The normal way | The list is flattened: all the colours in one pot, all the sizes in another.
d>o | r
o: colours: red, blue. Sizes: S, L | r
# The question | Is red in there? Yes. Is L in there? Yes. Hit!
o>r | r
r: "yes" (wrong) | r
es> PUT /n1/_doc/1?refresh=true&filter_path=result {"v":[{"c":"red","s":"S"},{"c":"blue","s":"L"}]}
~ {"result":"created"}
es> GET /n1/_count?q=v.c:red+AND+v.s:L&filter_path=count
~ {"count":1}
n: | r | | The pairs have got lost
# nested | Each pair is stored as a small document of its own, hidden next to it.
n: | t | | Now the pairs stay together
d>e | t
e: (red, S) and (blue, L) | t
# The same question | Is there a pair with red <b>and</b> L? No.
n: | t | | 0 hits, and that's right
e>r | t
r: "no" (right) | t
es> PUT /n2 {"mappings":{"properties":{"v":{"type":"nested","properties":{"c":{"type":"keyword"},"s":{"type":"keyword"}}}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"n2"}
es> PUT /n2/_doc/1?refresh=true&filter_path=result {"v":[{"c":"red","s":"S"},{"c":"blue","s":"L"}]}
~ {"result":"created"}
es> GET /n2/_count?filter_path=count {"query":{"nested":{"path":"v","query":{"bool":{"filter":[{"term":{"v.c":"red"}},{"term":{"v.s":"L"}}]}}}}}
~ {"count":0}
# The price | 1 shirt with 50 variants = 51 documents inside. And each change writes all of them again.
e: 51 documents | g
n: | g | | Only take nested if several fields of a list entry must fit together
`));

mod("elasticdeep","es",{id:"relevance",title:"Good search: why the right thing isn't at the top",short:"Search quality",blurb:"Fields with weight, typing errors, search-as-you-type, filters with counts, and how you measure whether it's got better.",
lede:"The search works technically, and still everyone complains: \"I type in <b>lamp</b>, and the first thing I get is a lampshade cleaner.\" A good search is not one setting, but a series of small decisions. And you need a <b>way of measuring</b>, otherwise you make one search better and ten others worse without noticing.",
tags:["multi_match","boost","fuzziness","completion","facets","synonyms","judgment list","nDCG"],
analogy:{icon:"🛍️",t:"The good shop assistant",p:"Someone asks for a \"lamp\". A bad assistant reads out everything that has the word \"lamp\" in it. A good one looks at the <b>name</b> first, understands a slip of the tongue, knows that a <b>luminaire</b> is the same thing, and shows what's in stock and what many people buy."},
remember:["Title counts for more than description. Say so with weights.","Collect 50 real searches with the right answers. Then measure every change.","Zero hits is the worst answer. Look at that list every week."],
traps:["Adjusting things for one single complaint. Afterwards, ten others are worse.","Fuzzy search on everything. Then \"cat\" finds \"car\"."],
qc:[{q:"You want the number of products per brand next to the hits. What do you use?",o:["A second index","A terms aggregation on brand (keyword)","A script in the browser","fuzziness"],a:1,e:"It comes with the same answer as the hits."},{q:"\"in stock\" should only filter, not change the order. Where does it go?",o:["must","should","filter","must_not"],a:2,e:"filter doesn't give any points, and can be cached."}]},`
Relevance: How well a hit fits what the person meant.
Precision: How many of the hits shown are right.
Recall: How many of the right ones were found.
Boost: A factor that gives a field more weight: name^3.
Fuzziness: How many letters may be wrong.
Synonym: Another word for the same thing: lamp, luminaire.
Facet: Filters with counts at the side: Black (12), White (7).
Judgment list: Searches with the right answers, as a measuring tape.
Edge n-gram: The beginnings of a word, stored in advance: l, la, lam, lamp.`,
{h:"Watch it happen"},
anim("The name counts for more","Fields with weight",`
box q 0,1.3,2.4 lamp | | b
box a 4,0.1,4.6 Desk lamp | | x
box b 4,1.3,4.6 Lamp oil, for lamp and lamp | | x
box c 4,2.5,4.6 Vase | goes well with a lamp | x
box r 9.6,1.3,2.2 First | | x
note n 0,4,11.8 Three products contain the word "lamp" | | x
# Everything thrown together | One field "all". The word is in the vase's description, too.
q>a | r
&q>b | r
&q>c | r
r: more or less by chance | r
# Several fields | Name counts three times, the category twice, the description once.
n: | t | | The vase is still found, but further down
a: name | t
b: name | t
c: only in the text | g
q: name^3, category^2, text | b
# And what people buy | The lamp is bought 500 times a month, the oil 3 times. A little push for popular things.
a: name + often bought | t
r: Desk lamp | t
es> PUT /r1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"lamp"}} {"name":"Desk lamp","text":"black","sold":500} {"index":{"_id":"oil"}} {"name":"Lamp oil","text":"for lamp and lamp","sold":3} {"index":{"_id":"vase"}} {"name":"Vase","text":"goes well with a lamp","sold":90}
~ {"errors":false}
es> GET /r1/_search?filter_path=hits.hits._id {"query":{"function_score":{"query":{"multi_match":{"query":"lamp","fields":["name^3","text"]}},"field_value_factor":{"field":"sold","modifier":"log1p"}}}}
~ {"hits":{"hits":[{"_id":"lamp"},{"_id":"oil"},{"_id":"vase"}]}}
n: | t | | log1p dampens it: 500 sales shouldn't count for 100 times more than 5
# Don't exaggerate | With too strong a push, the bestseller is at the top for every search.
a: bestseller, always at the top | r
n: | r | | Popularity decides between similar hits. It doesn't replace fitting
`),
anim("Slip of the finger","Typing errors and suggestions",`
box q 0,1.3,2.6 "lmap" | | b
box a 4.6,0.1,3 Exact | | x
box b 4.6,1.3,3 Fuzzy | | x
box c 4.6,2.5,3 While typing | | x
box r 9,1.3,2.8 Found | | x
note n 0,4,11.8 About one search in ten contains a typing error | | x
# Exact | There's no word "lmap".
q>a | r
a: 0 hits | r
r: nothing | r
# One or two wrong letters | lmap to lamp: two letters swapped. That counts as one mistake.
q>b | t
b: lamp (1 mistake) | t
r: lamp | t
es> PUT /f1/_doc/1?refresh=true&filter_path=result {"name":"lamp"}
~ {"result":"created"}
es> GET /f1/_count?filter_path=count {"query":{"match":{"name":{"query":"lmap","fuzziness":"AUTO"}}}}
~ {"count":1}
n: | t | | AUTO: up to 2 letters, none may be wrong. 3 to 5: one. From 6: two
# Too generous | "cat" also finds "car". So the first letter must be right, and exact hits stay at the top.
b: prefix_length: 1 | g
n: | g | | Or: only search fuzzily if there were too few exact hits
# Already while typing | After "la", the suggestions should be there. In under 50 ms, or it feels sluggish.
q: "la" | b
q>c | t
c: lamp, ladder | t
r: 2 suggestions | t
es> PUT /f2 {"mappings":{"properties":{"name":{"type":"search_as_you_type"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"f2"}
es> PUT /f2/_bulk?refresh=true&filter_path=errors {"index":{}} {"name":"desk lamp"} {"index":{}} {"name":"oak table"}
~ {"errors":false}
es> GET /f2/_search?filter_path=hits.hits._source.name {"query":{"multi_match":{"query":"desk la","type":"bool_prefix","fields":["name","name._2gram","name._3gram"]}}}
~ {"hits":{"hits":[{"_source":{"name":"desk lamp"}}]}}
n: | t | | The beginnings are calculated when storing. That makes the index larger and the typing fast
`),
anim("Black (12), white (7)","Facets",`
box q 0,1.3,2.8 lamp | | b
box h 4.4,0.2,3 Hits | | x
box f 4.4,2.4,3 Counts per colour | | x
box s 9,1.3,2.8 Page | | x
note n 0,3.9,11.8 At the side: filters with numbers. Everyone knows that from shops | | x
# Hits and counts at once | One question, two answers.
q>h | t
&q>f | t
h: 3 lamps | t
f: black 2, white 1 | t
h>s | t
&f>s | t
s: complete | t
es> PUT /c1/_bulk?refresh=true&filter_path=errors {"index":{}} {"n":"lamp","c":"black"} {"index":{}} {"n":"lamp","c":"black"} {"index":{}} {"n":"lamp","c":"white"}
~ {"errors":false}
es> GET /c1/_search?filter_path=aggregations.c.buckets {"size":0,"query":{"match":{"n":"lamp"}},"aggs":{"c":{"terms":{"field":"c.keyword"}}}}
~ {"aggregations":{"c":{"buckets":[{"key":"black","doc_count":2},{"key":"white","doc_count":1}]}}}
# Click on black | If you filter normally, "white" disappears from the side. The person can't switch over.
n: | r | | The number for white is just what the person wanted to know
q: lamp + black | b
h: 2 lamps | t
f: black 2 (white gone) | r
# Filter later | post_filter: first count, then sort out the hits.
f: black 2, white 1 | t
h: 2 lamps | t
es> GET /c1/_search?filter_path=hits.total.value,aggregations.c.buckets.key {"size":0,"track_total_hits":true,"query":{"match":{"n":"lamp"}},"aggs":{"c":{"terms":{"field":"c.keyword"}}},"post_filter":{"term":{"c.keyword":"black"}}}
~ {"hits":{"total":{"value":2}},"aggregations":{"c":{"buckets":[{"key":"black"},{"key":"white"}]}}}
n: | t | | Hits: 2. And the side still shows both colours
# The numbers are sometimes estimates | With many shards, each reports only its own top 10.
f: about | g
n: | g | | With doc_count_error_upper_bound, you see how inexact it can be at most
`),
anim("Better, or only different?","Measuring search quality",`
box l 0,0.2,3.8 50 real searches | with the right hits | b
box a 5,0.2,3 Search today | | x
box b 5,1.5,3 New idea | | x
box r 9,0.2,2.8 Points | | x
box s 9,1.5,2.8 Points | | x
note n 0,3.1,11.8 "I've improved the search." How do you know? | | x
# The measuring tape | From the log: the most frequent searches, and the ones without a hit. Someone who knows the products marks what's right.
l: 50 searches | t
# Today's value | How often is something right among the first ten?
l>a | b
a>r | b
r: 0.61 | g
# The idea | Synonyms: lamp = luminaire. Sounds good. Measure it.
l>b | t
b: + synonyms | t
b>s | t
s: 0.68 | t
n: | t | | 0.61 to 0.68. And you see which 4 searches have got worse
# The next idea | fuzziness on everything. "It finds more now!"
b: + fuzzy everywhere | r
b>s | r
s: 0.52 | r
n: | r | | It finds more, but more wrong things. Without measuring, you'd have put it live
# Built in | _rank_eval calculates it for you. And in the end, real people decide: A/B test, clicks, purchases.
es> PUT /e1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"1"}} {"n":"desk lamp"} {"index":{"_id":"2"}} {"n":"lamp shade cleaner spray for every lamp"}
~ {"errors":false}
es> GET /e1/_rank_eval?filter_path=metric_score {"requests":[{"id":"q1","request":{"query":{"match":{"n":"lamp"}}},"ratings":[{"_index":"e1","_id":"1","rating":1},{"_index":"e1","_id":"2","rating":0}]}],"metric":{"precision":{"k":2,"relevant_rating_threshold":1}}}
~ {"metric_score":0.5}
n: | t | | 0.5: of the first two hits, one is right. (nDCG also counts at which place)
`),
table(["The complaint","Look here first"],["\"I can't find it, but it's there\"","<code>_analyze</code> with both texts: do the same words come out?"],["\"The wrong thing is at the top\"","<code>_explain</code> or <code>\"explain\": true</code>: which field gives the points?"],["\"0 hits\"","Typing error, missing synonym, or \"operator\": \"and\" with too many words"],["\"Too many hits\"","<code>minimum_should_match</code>, fewer fields"],["\"The new product is missing\"","Refresh, or is the synchronisation stuck?"],["\"Page 500 is slow\"","<code>search_after</code> with a point in time, instead of from/size"]),
cards(["Order of work","teal","1. Look at the search log","2. Weights for the fields","3. Synonyms and typing errors","4. A push for popular and available things","5. Only then vectors"],["Synonyms","blue","Apply when searching (synonym_graph), not when storing","Then they can be changed without re-indexing","Maintain them together with the people who sell"],["In the interface","gold","Never show an empty page: suggestions, bestsellers","Say what you've corrected: \"Results for lamp\"","Remember filters in the address"])
);
ask("es","After adding fuzziness to all fields, there are more hits, but customers buy less through the search. What do you do?",["Increase fuzziness","Measure with a list of real searches, and only use it if there are too few exact hits","Switch the search off","More shards"],1,"More hits aren't better hits.");
ask("es","Clicking the filter \"black\" makes all the other colours disappear from the side. What helps?",["A second page","Put the colour filter into post_filter","More replicas","A larger size"],1,"Then the aggregation counts before the filter is applied.");
