// ===== BEGINNER =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
into("zero",
anim("A file, and then two people","Why there are databases at all",`
box a 0,0.3,2.6 Ana | sells a lamp | b
box b 0,2.3,2.6 Ben | sells a lamp | v
disk f 5,1.3,3 stock.txt | lamps: 10 | x
box r 9.4,1.3,2.4 In reality | 10 lamps | t
note n 0,3.8,11.8 A small shop writes its stock into a file | | x
# Alone, it's fine | Read, subtract 1, write back.
a>f read | b
f>a 10 | b
a>f write 9 | b
f: lamps: 9 | t
r: 9 lamps | t
n: | t | | For a shopping list, a file is still the right choice
# Both at the same moment | Each one reads 9. Each one writes 8.
f>a 9 | b
&f>b 9 | v
a>f 8 | r
b>f 8 | r
f: lamps: 8 | r
r: 7 lamps | r
n: | r | | One sale has got lost. The next customer buys a lamp that doesn't exist
# And if the power goes out? | In the middle of writing. Half a file is worse than none.
f: lam | r
n: | r | | Also: find one line among 10 million? Read from the front to the back
# So: a program that looks after it | Everyone asks it, instead of touching the file themselves.
f: database | t | | Stock
r: matches | t
a>f sell 1 | t
b>f sell 1 | t
n: | t | | One after the other, nothing gets lost, quickly found, survives a power cut. That's what a database is for
`),
anim("=Kafka, MongoDB, Redis, Elasticsearch: one shop","The same shop, four questions",`
box q 0,1.6,3 Shop | | b
disk k 5,0,3.2 Kafka | the diary | x
disk m 5,1.1,3.2 MongoDB | the filing cabinet | x
disk r 5,2.2,3.2 Redis | the sticky notes | x
disk e 5,3.3,3.2 Elasticsearch | the index in the back | x
box w 9.2,1.6,2.6 Takes about | | x
note n 0,4.7,11.8 Why four systems? One could do all of it, couldn't it? | | x
# "Show me order 4711" | Everything about one thing, in one piece. That's what the filing cabinet is good at.
q>m order 4711 | t
m: a whole document | t
w: a few ms | t
# "Is Ana still logged in?" | Asked thousands of times a second. The answer must be there at once: from memory.
q>r session ana? | t
r: from memory | t
w: under 1 ms | t
# "Something with lamp and desk" | Search in texts, with typing errors, the best one first.
q>e desk lmap | t
e: 214 hits, sorted | t
w: about 10 to 50 ms | t
# "An order has come in!" | Billing, warehouse and mail all want to know. And the statistics want to read it again tomorrow.
q>k order placed | t
k: written down, for everyone | t
w: 2 to 10 ms | t
n: | t | | The times are rough guides. What matters is the order of size
# And one for everything? | It's possible at the beginning. PostgreSQL can do a bit of all four.
k: later | x
m: later | x
r: later | x
e: later | x
n: | g | | Each further system has to be run, backed up and kept in step. Only add one if it really hurts
`),
anim("=First commands for all four systems","Your first commands",`
box y 0,1.2,2.6 You | | b
disk r 5,0.1,3 Redis | empty | x
disk m 5,1.4,3 MongoDB | empty | x
disk e 5,2.7,3 Elasticsearch | empty | x
note n 0,4.1,11.8 With Docker, each of them starts with one line | | x
# Start | Nothing is installed on your computer. When you stop it, it's gone.
$ docker run -d --rm --name redis redis:8
$ docker exec -it redis redis-cli
r: running | t
# Redis: a name and a value | The simplest of all.
y>r SET | b
redis> SET greeting "hello"
~ OK
redis> GET greeting
~ "hello"
r: greeting: hello | t
# MongoDB: a whole document | Looks like JSON. Nobody has to create a table first.
y>m insertOne | b
m: 1 customer | t
mongo> db.customers.insertOne({ _id: 1, name: "Ana", city: "Lisbon" }).acknowledged
~ true
mongo> db.customers.find({ city: "Lisbon" })
~ [ { _id: 1, name: 'Ana', city: 'Lisbon' } ]
# Elasticsearch: put in and search | It speaks HTTP. So curl or your browser will do.
y>e PUT, then search | b
e: 1 product | t
es> PUT /shop/_doc/1?refresh=true&filter_path=result {"name":"Desk lamp, black"}
~ {"result":"created"}
es> GET /shop/_search?q=name:lamp&filter_path=hits.hits._source
~ {"hits":{"hits":[{"_source":{"name":"Desk lamp, black"}}]}}
n: | t | | You've just used three databases. Kafka comes in its own module
`));

into("choose",
anim("=Five questions before you choose a system","Five questions",`
box a 0,0.2,3.6 1 How do I search? | | x
box b 0,1.2,3.6 2 How much, how often? | | x
box c 0,2.2,3.6 3 May I lose any? | | x
box d 0,3.2,3.6 4 How old may it be? | | x
box r 6,1.7,5.8 Fits | | x
note n 0,4.7,11.8 "Which database is the best?" is the wrong question | | x
# How do I look for it? | By a number, by words, by time? That decides more than anything else.
a: by order number | t
r: MongoDB, PostgreSQL | t
# How much and how often? | 50,000 times a second always the same: that belongs into memory.
b: 50,000 reads a second | g
r: + Redis in front | g
# May something be lost? | A click: yes. A payment: never.
c: payments: never | r
r: a real database, majority confirms | t
n: | r | | Redis alone can lose the last second. Fine for a cart, not for money
# How old may it be? | Search results from two seconds ago? Nobody notices. A bank balance?
d: search: 2 s old is fine | t
r: + Elasticsearch, as a copy | t
n: | t | | Copies are always a little behind. So: where's the original?
# Then write down one sentence | "We take X because we ask by Y, and we accept Z."
r: 1 original, the rest are copies | t
n: | t | | If the copy breaks, you build it again from the original. That's the most important rule in this guide
`),
anim("One order, four stations","How they work together",`
box c 0,1.6,2 Customer | | b
box s 2.8,1.6,2 Shop | | t
disk m 5.8,0.2,2.4 MongoDB | the original | x
disk r 5.8,3,2.4 Redis | cart | g
disk k 9.2,0.2,2.6 Kafka | orders | x
disk e 9.2,3,2.6 Elasticsearch | "my orders" | x
note n 0,4.4,11.8 Ana buys a lamp | | x
# The cart | It's looked at all the time, and if it's lost, that's annoying, but not a drama.
c>s lamp in cart | b
s>r HSET cart:ana | g
r: cart: 1 lamp | t
# The order | Now it's getting serious. Into the original, confirmed by the majority.
c>s buy | b
s>m order 4711 | t
m: order 4711 | t
s>c thank you! | t
# Tell the others | A change in the original becomes an event.
m>k order placed | v
k: order 4711 | t
n: | v | | Not from the shop directly, but from the database's change log. Why? That comes in "Keeping copies in step"
# Everyone takes what they need | The search updates its copy, half a second later.
k>e copy | v
e: order 4711 found | t
n: | t | | The mail service and the warehouse read the same event, each at their own speed
# And if the search is down? | People can still buy. When it's back, it reads on from where it stopped.
e: down | r
k: remembers where e was | g
n: | t | | One failure isn't everyone's failure. That's the point of the exercise
`),
anim("=When PostgreSQL alone is enough","The cost of one more system",`
box s 4.6,1.4,2.8 Shop | 200 orders a day | t
disk p 0,1.4,3 PostgreSQL | | t
disk r 9,0.1,2.8 Redis | | x
disk k 9,1.4,2.8 Kafka | | x
disk e 9,2.7,2.8 Elasticsearch | | x
note n 0,4.1,11.8 A new shop with two developers. What does it need? | | x
# At the beginning | One database. Backed up, understood, easy to search for faults in.
s>p everything | t
p: orders, search, sessions | t
n: | t | | PostgreSQL has text search, JSON and tables as queues. That goes a long way
# "Netflix does it too" | Three more systems. Who gets up when Kafka is down at 3 in the morning?
r: who backs it up? | r
k: who updates it? | r
e: who notices faults? | r
n: | r | | Each one: updates, backups, access rights, monitoring, and a copy that can differ
# First pain: slow | The start page is asked for 500 times a second. Now Redis is worth it.
r: caches the start page | t
k: . | x
e: . | x
s: 20,000 orders a day | t
n: | t | | You know the reason and can measure the result
# Second pain: search | "desk lmap" finds nothing. Now a search engine is worth it.
n: | t | | A second system, again for a reason you can name
e: product search | t
# Third pain: seven teams | Everyone wants to know about every order. Now Kafka is worth it.
k: 7 teams read | t
n: | t | | One at a time, each because of a real problem. Not all at once because of a diagram
`));
