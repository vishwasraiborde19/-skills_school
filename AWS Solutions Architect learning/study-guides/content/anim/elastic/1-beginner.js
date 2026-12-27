into("elastic",
anim("The index at the back of the book, for words","The inverted index",`
box d1 0,0.2,3.6 1: Black desk lamp | | b
box d2 0,1.3,3.6 2: Desk made of oak | | v
box w1 5.4,0,3 black | | x
box w2 5.4,0.9,3 desk | | x
box w3 5.4,1.8,3 lamp | | x
box w4 5.4,2.7,3 oak | | x
box q 9.6,1.3,2.2 Search | | x
note n 0,4,11.8 Two products. How do you find "desk" without reading every text? | | x
# Cut up the first text | For each word, write down where it occurs.
d1>w1 | b
&d1>w2 | b
&d1>w3 | b
w1: in 1 | b
w2: in 1 | b
w3: in 1 | b
# And the second one | "made" and "of" are in it too. We leave them out of the picture.
d2>w2 | v
&d2>w4 | v
w2: in 1 and 2 | t
w4: in 2 | v
# Search | Look up one word: straight to the list.
q: desk | t
q>w2 | t
w2: in 1 and 2 | t
n: | t | | It doesn't matter whether there are 2 or 200 million texts: look up a word, read a list
# Two words | Take both lists. Whoever is in both is right at the top.
q: desk lamp | t
q>w2 | t
&q>w3 | t
es> PUT /s1/_bulk?refresh=true&filter_path=errors {"index":{"_id":"1"}} {"name":"Black desk lamp"} {"index":{"_id":"2"}} {"name":"Desk made of oak"}
~ {"errors":false}
es> GET /s1/_search?q=name:(desk+lamp)&filter_path=hits.hits._id
~ {"hits":{"hits":[{"_id":"1"},{"_id":"2"}]}}
n: | t | | Both are hits, but number 1 fits better, so it's at the front
`),
anim("Running, runs, RUN","The analyzer",`
box t 0,1.2,3 "The Running Shoes!" | your text | b
box a 4,0.1,3.6 Cut up | | x
box b 4,1.2,3.6 Small letters | | x
box c 4,2.3,3.6 Word stems | | x
box i 8.8,1.2,3 Index | | x
note n 0,3.8,11.8 Someone searches for "shoe" and should find "Shoes!" | | x
# Cut up | At spaces and punctuation marks.
t>a | b
a: The, Running, Shoes | t
# Everything small | So that Shoes and shoes are the same.
a>b | b
b: the, running, shoes | t
# Back to the stem | Endings off. And words that say nothing are left out.
b>c | b
c: run, shoe | t
c>i | t
i: run, shoe | t
es> GET /_analyze?filter_path=tokens.token {"analyzer":"english","text":"The Running Shoes!"}
~ {"tokens":[{"token":"run"},{"token":"shoe"}]}
# The search goes through the same mill | "shoe" becomes "shoe", "runs" becomes "run". They meet.
t: "runs" | b | | Somebody searches
c: run | t
i: hit! | t
n: | t | | When storing and when searching: the same analyzer. Otherwise they talk past each other
# When it mustn't happen | An e-mail address, a status, an order number: leave it as it is. Type <b>keyword</b>.
c: skipped | x
t: "ana@shop.example" | b | | An address
i: exactly as it is | t
es> GET /_analyze?filter_path=tokens.token {"analyzer":"standard","text":"ana@shop.example"}
~ {"tokens":[{"token":"ana"},{"token":"shop.example"}]}
n: | g | | As text, it falls apart. text = for searching, keyword = for filtering, sorting and counting
`),
anim("Who's at the top?","The score (BM25)",`
box q 0,1.2,2.8 Search | desk lamp | b
box a 4,0.1,4.4 A: Desk lamp | | x
box b 4,1.2,4.4 B: long text, "lamp" once | | x
box c 4,2.3,4.4 C: Desk, desk, desk, desk | | x
box r 9.4,1.2,2.4 First | | x
note n 0,3.8,11.8 Three hits. Which one does the person want to see first? | | x
# How rare is the word? | "lamp" is in few products, "desk" in many. So lamp counts for more.
a: lamp (rare) + desk | t
b: lamp (rare) | g
c: only desk (common) | g
# How often? | Four times "desk" is better than once, but not four times better. It levels off.
c: 4 x desk: hardly more | g
# How long is the text? | One hit in two words says more than one in five hundred.
b: diluted | r
a: short and to the point | t
r: A | t
# Really | See for yourself: the order comes from exactly these three rules.
es> PUT /s2/_bulk?refresh=true&filter_path=errors {"index":{"_id":"A"}} {"t":"Desk lamp"} {"index":{"_id":"B"}} {"t":"A long text about our shop and its history with one lamp in it and nothing more"} {"index":{"_id":"C"}} {"t":"Desk desk desk desk"} {"index":{"_id":"D"}} {"t":"Desk"} {"index":{"_id":"E"}} {"t":"Oak desk"}
~ {"errors":false}
es> GET /s2/_search?q=t:(desk+lamp)&filter_path=hits.hits._id,hits.hits._score
~ {"hits":{"hits":[{"_id":"A","_score":1.5544913},{"_id":"C","_score":0.50710064},{"_id":"B","_score":0.4540056},{"_id":"D","_score":0.4296453},{"_id":"E","_score":0.3844723}]}}
n: | t | | This formula is called BM25. If a hit surprises you: "explain": true shows the calculation
# Yes or no needs no points | Only in stock, only under 50 $: that's a filter. No calculating, and it's remembered.
q: + filter: in stock | t
n: | t | | bool with must (with points) and filter (without). Filters make the search quicker
`),
anim("Why can't I find it yet?","Near real time",`
box y 0,1.2,2.4 You | | b
box b 4,1.2,3 Buffer | in memory | x
disk s 8.8,1.2,3 Segments | searchable | t
box q 0,2.6,2.4 Search | | x
note n 0,4.1,11.8 You store a product and search for it at once. Nothing! | | x
# Store | It's accepted, and safely noted down. But only in the buffer.
y>b lamp | b
b: 1 new | g
es> PUT /s3 {"settings":{"refresh_interval":"-1","number_of_replicas":0}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"s3"}
es> PUT /s3/_doc/1?filter_path=result {"name":"lamp"}
~ {"result":"created"}
# Search | The search only looks into finished segments. There's nothing there yet.
q>s lamp? | r
q: 0 hits | r
es> GET /s3/_count?q=name:lamp&filter_path=count
~ {"count":0}
n: | r | | Not lost, only not visible yet
# Refresh | Once a second, a new small segment is made out of the buffer. Now it's visible.
n: | t | | Now it's in the search. About a second after saving, by default
b>s refresh | t
b: empty | x
q>s lamp? | t
q: 1 hit | t
es> POST /s3/_refresh?filter_path=_shards.successful
~ {"_shards":{"successful":1}}
es> GET /s3/_count?q=name:lamp&filter_path=count
~ {"count":1}
# By ID, it works at once | Fetching a document by its number doesn't need the search.
y>s GET /_doc/1 | t
es> GET /s3/_doc/1?filter_path=found
~ {"found":true}
n: | t | | In tests: ?refresh=wait_for. In real life, plan for the second, and don't force it on every write
`));
