into("elasticops",
anim("Green, yellow, red","Shards and their copies",`
box a 0,0.2,3.6 Node 1 | | x
box b 4.1,0.2,3.6 Node 2 | | x
box c 8.2,0.2,3.6 Node 3 | | x
box h 0,2.6,11.8 Health | | x
box p 0.4,1.2,1.4 P0 | | t
box? r 4.5,1.2,1.4 R0 | | b
box q 2,1.2,1.4 P1 | | t
box? s 8.6,1.2,1.4 R1 | | b
note n 0,4.1,11.8 An index with two parts (P0, P1), each with one copy (R0, R1) | | x
# Only the originals | They're there, so everything can be found. But no copy.
h: yellow: works, but without a safety net | g
b: off | x
c: off | x
n: | g | | On your laptop, always yellow: a copy never goes onto the same node as its original
# Copies are created | On other nodes.
n: | t | | Now any one node may fail
b: . | x
c: . | x
+r s
h: green: everything is there twice | t
# Node 1 falls over | The two originals are gone. The copies become originals, within seconds.
n: | g | | Nothing is lost, and the search goes on working
a: gone | r
-p q
r: | t | | P0
s: | t | | P1
h: yellow: all data there, copies missing | g
# New copies | After a minute of waiting, they're created again on the nodes that are left.
p @10.2,1.2
q @6,1.2
+p q
p: | b | | R0
q: | b | | R1
h: green | t
n: | t | | A minute, because the node may just be restarting. Copying takes longer than waiting
# Red | An original without a copy is gone. Part of your data can't be found.
-p r
h: red: part of the data is missing | r
n: | r | | Now act: bring the node back, or fetch the part from a snapshot
`),
anim("Five shards for 200 MB","How many parts?",`
box d 0,1.2,2.6 200 MB | per day | b
box a 4,0.1,7.8 1 shard a day | 1 | t | 1
box b 4,1.2,7.8 5 shards + copies a day | 10 | g | 5
box c 4,2.3,7.8 After a year | | x | 0
note n 0,3.9,11.8 Logs, a new index every day. How many shards? | | x
# "More is faster" | Five originals, five copies. Every day.
b: 10 a day | g | 5
# After a year | 3,650 shards, each 40 MB. Every one of them costs memory and administration.
c: 3,650 shards of 40 MB | r | 100
n: | r | | By default, at most 1,000 shards per node. After that, no new index can be created
# One day, one search | "Last 90 days" now asks 450 shards and puts the answers together.
c: 450 answers per search | r | 100
n: | r | | Slower, not faster
# Go by size | 10 to 50 GB per shard. New ones by size, not by calendar.
b: . | x | 0
c: 73 GB a year: 2 to 4 shards | t | 1
es> GET /_cluster/settings?include_defaults=true&filter_path=defaults.cluster.max_shards_per_node
~ {"defaults":{"cluster":{"max_shards_per_node":"1000"}}}
n: | t | | Data streams with ILM do that by themselves: new part at 50 GB or 30 days, then warm, cold, delete
# Changing it later | The number of originals is fixed. Changing it means copying everything.
n: | g | | _split, _shrink or _reindex. The number of copies, though, can be changed at any time
`),
anim("Move without closing","Alias and reindex",`
box s 0,1.2,2.6 Shop | searches "products" | b
box a 4.4,1.2,2.8 Alias | products | v
box v1 9,0.1,2.8 products-v1 | price: text | x
box? v2 9,2.3,2.8 products-v2 | price: number | t
note n 0,3.8,11.8 "price" was created as text. A type can't be changed any more | | x
# The way things are | The shop doesn't know the real name, only the alias.
s>a | b
a>v1 | v
es> PUT /m1 {"mappings":{"properties":{"price":{"type":"keyword"}}},"aliases":{"m":{}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"m1"}
es> PUT /m1/_doc/1?refresh=true&filter_path=result {"price":"19"}
~ {"result":"created"}
# Build a new one next to it | With the right type. Nobody notices anything.
+v2
es> PUT /m2 {"mappings":{"properties":{"price":{"type":"double"}}}}
~ {"acknowledged":true,"shards_acknowledged":true,"index":"m2"}
# Copy over | While that's going on, the old one keeps on working.
v1>v2 _reindex | t
es> POST /_reindex?refresh=true&filter_path=created,failures {"source":{"index":"m1"},"dest":{"index":"m2"}}
~ {"created":1,"failures":[]}
n: | g | | What's changed in the meantime has to go over as well: write to both, or copy again what's new
# Switch over | In one step: take the alias off the old one, and put it on the new one.
a>v2 | t
es> POST /_aliases?filter_path=acknowledged {"actions":[{"remove":{"index":"m1","alias":"m"}},{"add":{"index":"m2","alias":"m"}}]}
~ {"acknowledged":true}
es> GET /m/_search?filter_path=hits.total.value {"query":{"range":{"price":{"gt":10}}}}
~ {"hits":{"total":{"value":1}}}
n: | t | | No gap, not even for a millisecond
# If it goes wrong | Turn the alias back. Only delete the old one a week later.
a>v1 back | g
n: | t | | So never let a program use the real index name. That one word saves you a night
`));
