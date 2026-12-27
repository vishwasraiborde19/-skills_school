// ===== BEGINNER =====
into("zero",
anim("What one click sets off","From the phone to the database and back",`
box u 0,1,2.2 Ana's phone | | b
box d 3.2,0.1,2.4 DNS | the phone book | x
box s 3.2,1.9,2.4 Web server | | x
box a 6.6,1.9,2.4 Application | | x
disk b 9.6,1.9,2.3 Database | | x
box t 0,3.3,11.9 Time so far | 0 ms | b | 0
note n 0,4.7,11.9 Ana opens shop.example and wants to see her orders | | x
# Where is it? | Computers find each other by number. <b>DNS</b> turns the name into an address.
u>d shop.example? | b
d>u 203.0.113.10 | v
t: 20 ms | b | 11
# Say hello | The phone and the server agree on an encrypted line. That takes a few trips there and back.
u>s | b
s>u | t
s: encrypted line | t
t: 80 ms | b | 44
# The question | "Show me my orders." The web server passes it on to the program that knows how.
u>s GET /orders | b
s>a | a
a: who is it? Ana | a
t: 100 ms | b | 55
# The memory of the shop | The program itself remembers nothing. It asks the database.
a>b Ana's orders? | a
b: searching | g
b>a 3 orders | t
b: . | t
t: 120 ms | b | 67
# Back again | The answer takes the same way home.
a>s | t
s>u page | t
u: 3 orders | t
t: 180 ms | t | 100
n: | t | | Most of the time isn't calculating, it's travelling
`),
anim("Slow or overloaded?","Latency, throughput and queueing in a checkout API",`
box g 0,1,2.8 Checkouts | 60 a second | b
box q 3.6,1,2.8 Wait for a worker | empty | x
box b 7.2,0.2,2.6 Pod 1 | 10 workers, 100 ms | t
box? c 7.2,1.8,2.6 Pod 2 | 10 workers, 100 ms | t
box o 10.3,1,1.6 Reply | | t
note n 0,3.3,11.9 One pod with 10 worker processes. Each checkout needs 100 ms, mostly waiting for the payment provider | | x
# Latency: how long does one take? | 100 ms from the start of the work to the reply.
g>q | b
q>b | t
b>o 100 ms | t
n: | b | | Latency = the time for one request. Always look at p95 and p99, not at the average
# Throughput: how many fit through? | 10 workers, 0.1 seconds each: 10 / 0.1 = 100 a second.
b: at most 100/s | t
g>q | b
q>b | t
b>o | t
n: | b | | Little's law: requests in the system = arrivals per second × time. 60 × 0.1 = 6 of the 10 workers are busy
# The sale starts: 120 a second | The code is no slower. But 20 requests a second are left over.
g: 120 a second | r
g>q*4 | r
q: after 60 s: 1,200 | r
n: | r | | The last one in the queue waits 12 seconds. Its customer's browser has long given up, and the work is done for nobody
# A second pod | Each checkout still takes 100 ms. But 200 a second fit through.
+c
q>b | t
&q>c | t
q: empty | t
b: 60 a second | t
c: 60 a second | t
n: | t | | More pods: more throughput, the same latency. If the database behind them is the limit, they don't help at all
# What makes one request faster? | Less work or less waiting: a cache, an index, two calls at the same time instead of one after the other.
b: 10 workers, 50 ms | a
c: 10 workers, 50 ms | a
n: | t | | Half the time per request also doubles the throughput: 10 / 0.05 = 200 a second per pod. First find out whether requests are slow or waiting
`),
anim("The narrowest place","Why a faster server sometimes does nothing",`
box a 0,0.8,2.8 Web server | up to 2,000/s | t
box b 4,0.8,2.8 Application | up to 800/s | t
disk c 8,0.8,3 Database | up to 300/s | t
box r 0,2.4,11.9 What gets through | 300 a second | g | 15
note n 0,3.8,11.9 A chain of three pipes. Which one decides? | | x
# The thinnest pipe | However wide the others are: only 300 get through. This is called the <b>bottleneck</b>.
a>b*3 | b
b>c*3 | b
c: 300/s, full | r
n: | r | | The whole system is as fast as its narrowest place
# The wrong cure | Somebody buys a better web server. It costs a lot and looks good.
a: up to 8,000/s | a
r: 300 a second | r | 15
n: | r | | Nothing has changed. Only the queue in front of the database is longer
# Measure, then widen | An index for the database, and it manages 1,500.
a: up to 8,000/s | t
c: up to 1,500/s | t
r: 800 a second | t | 40
n: | t | | More than twice as much, for one line of SQL
# And now? | The next narrowest place is the application. It never ends, it only moves.
b: 800/s, full | r
n: | g | | Find the bottleneck, widen it, measure again. Stop when it's enough
`));

mod("zero","scale",{id:"growth",title:"Growing: from one server to ten million users",short:"Growing step by step",blurb:"One shop, four sizes: what breaks at each size, and what you add.",
lede:"No large system was built large. It <b>grew</b>, because something broke and had to be repaired. This module is the map for everything that follows: you see one shop at four sizes, what breaks at each one, and which building block helps. In the later modules, you look at each block closely.",
tags:["single server","replica","cache","CDN","queue","sharding"],
remember:["Only add what a measured problem asks for.","The usual order: split off the database, several servers, cache and CDN, replicas, queue, and shards last.","Every new part makes one thing better and the whole thing more complicated."],
traps:["Building for ten million users when you have a hundred.","Sharding before indexes, cache and replicas have been tried."],
qc:[{q:"A shop with one server gets slow. The database uses almost all the processor. What's the first sensible step?",o:["Sharding","Give the database a machine of its own, and check the indexes","Two regions","Event sourcing"],a:1,e:"The simplest step that removes the bottleneck. Sharding comes at the end."},{q:"95% of requests only read. Which two parts bring the most?",o:["Cache and read replicas","Two-phase commit and locks","More disk space","A message queue"],a:0,e:"They take reading away from the main database. A queue helps with writing and slow work."}]},`
Single server: Everything on one machine: website, program and database.
Replica: A copy of the database that answers questions but takes no changes.
CDN: Servers all over the world that keep copies of pictures and files.
Shard: A part of the data with a database of its own.
Single point of failure: A part whose failure brings everything down.
Premature scaling: Building for a size that you don't have yet.`,
{h:"Watch it happen"},
anim("100 users: one machine","The right beginning",`
box u 0,1.2,2.4 100 users | 1 request/s | b
zone z 3.6,0.2,5,3 One server, 20 $ a month | | x
box a 4,0.9,4.2 Shop program | | t
disk b 4,2,4.2 Database | | v
box e 9.6,1.2,2.3 You | sleeping well | t
note n 0,3.7,11.9 Everything on one machine. Is that allowed? | | x
# It's enough | 1 request a second. The machine is bored.
u>a | b
a>b | v
b>a | v
a>u 30 ms | t
n: | t | | Yes! Simple, cheap, and you find every error quickly
# 10,000 users | Now there are 100 a second. Program and database fight over the same memory.
u: 100 requests/s | b | | 10,000 users
u>a*4 | b
a: needs memory | r
b: needs memory | r
n: | r | | First symptom: at lunchtime, everything gets slow
# And if it fails? | One power supply breaks. Shop gone, database gone.
a: off | r
b: off | r
e: awake | r
n: | r | | A single point of failure
# What you should already have | Not two servers. But a copy of the data in another place.
a: running again | t
b: from last night's backup | g
e: tired | g
n: | t | | Even at this size: backups, and one test of restoring them
`),
anim("100,000 users: split and double","Two machines with different jobs, then several of the same kind",`
box u 0,1.4,2 100,000 users | 1,000/s | b
box? l 2.9,1.4,2 Load balancer | | v
box a 5.8,0.3,2.2 Server 1 | | t
box? c 5.8,1.4,2.2 Server 2 | | t
box? d 5.8,2.5,2.2 Server 3 | | t
disk b 9.4,1.4,2.5 Database | same machine | r
note n 0,3.9,11.9 1,000 requests a second are too many for one machine | | x
# Separate what's different | The database moves out. It likes memory and fast disks, the program likes processors.
b: own machine | v
u>a | b
a>b | v
a: at its limit | g
# Several of the same kind | Programs are easy to double. Three servers, and in front of them somebody who shares out the work.
+l c d
u>l*3 | b
l>a | v
&l>c | v
&l>d | v
a: 330/s | t
c: 330/s | t
d: 330/s | t
# One fails | Nobody notices. The load balancer leaves it out.
c: broken | r
u>l | b
l>a 500/s | v
&l>d 500/s | v
n: | t | | The first time that a fault has no effect
# The condition | Ana's shopping basket mustn't be on server 2. Otherwise it's gone.
c: 330/s | t
b: baskets, sessions | v
a>b | v
&d>b | v
n: | g | | Servers must forget (stateless). Memory belongs in one shared place
# The new narrow place | All the servers ask one database.
b: 90% busy | r
n: | r | | You've moved the bottleneck, not removed it. On to the next step
`),
anim("1 million users: relieve the database","Cache, CDN, replicas and a queue",`
box u 0,1.4,2 1 million users | 10,000/s | b
box? p 2.9,0.1,2.2 CDN | pictures | g
box s 2.9,1.4,2.2 Servers | 20 | t
box? c 6.1,0.1,2.4 Cache | Redis | g
disk b 9.4,1.4,2.5 Main database | 100% busy | r
disk? r 9.4,0.1,2.5 2 replicas | | v
box? q 6.1,2.7,2.4 Queue | | v
box? w 9.4,2.7,2.5 Workers | mails, PDFs | t
note n 0,4.1,11.9 10,000 a second, and the database is sweating | | x
# Pictures don't belong here | 8 out of 10 requests are pictures and files. A <b>CDN</b> near the user delivers them.
+p
u>p 8,000/s | g
u>s 2,000/s | b
s>b | r
b: 60% busy | g
# What's asked again and again | The front page is the same for everyone. Keep the answer ready.
+c
s>c front page? | g
c>s 1 ms | g
c: 90% hits | t
b: 25% busy | t
# Let copies answer | Whoever only wants to read asks a <b>replica</b>. Only changes go to the main database.
+r
b>r copy | v
s>r | v
b: 10% busy | t
n: | g | | The catch: copies are a little behind
# Don't make anyone wait | Sending a mail takes two seconds. Put a note in the <b>queue</b>, and answer at once.
+q w
s>q mail to Ana | v
q>w | t
w: sent | t
n: | t | | The customer gets the answer in 50 ms, the mail a moment later
# Counted up | One database, and it's bored again. All without splitting the data.
u: happy | t
n: | t | | Most companies never need more than this
`),
anim("10 million users: cut the data","When one database isn't enough for writing",`
box u 0,1.4,2.2 10 million | 5,000 writes/s | b
box s 3.2,1.4,2.2 Servers | | t
disk a 7,1.4,3.4 Main database | writes: full | r
disk? x 7,0.2,2.4 Shard 1 | customers A-H | t
disk? y 7,1.4,2.4 Shard 2 | customers I-P | t
disk? z 7,2.6,2.4 Shard 3 | customers Q-Z | t
box? q 10,1.4,1.9 Report | all customers | x
note n 0,4,11.9 Cache and copies help with reading. But who helps with writing? | | x
# Every change has to go here | Copies don't help: each copy has to make every change too.
u>s | b
s>a*4 | r
a: 5,000/s, can do 2,000 | r
n: | r | | That's the limit. Now, and only now, is it worth it
# Cut it up | Three databases, each with a third of the customers. That's called <b>sharding</b>.
-a
+x y z
s>x Ana | t
&s>y Ivo | t
&s>z Tom | t
x: 1,700/s | t
y: 1,700/s | t
z: 1,700/s | t
n: | t | | Three times as much space and three times as many writes
# The price | "Turnover of all customers" now has to ask three databases and add it up.
+q
x>q | r
&y>q | r
&z>q | r
q: slow | r
n: | r | | Questions across all shards become laborious
# And one more | Many names begin with S. Shard 3 is full, the others are bored.
q: . | x
z: 3,000/s | r
x: 900/s | x
y: 1,100/s | x
n: | r | | Cutting by first letter was a bad idea. More about this in the databases module
# The whole path | Nobody jumped from the beginning to the end.
z: . | t
z: balanced | t
x: balanced | t
y: balanced | t
q: at night | t
n: | t | | One machine, split, double, cache, copies, queue, shards. In this order
`),
table(["Size","What breaks","What you add"],["up to 1,000 users","nothing","backups, monitoring"],["10,000","program and database fight","database on its own machine, indexes"],["100,000","one server isn't enough, and its failure hurts","load balancer, 2 or more servers without memory"],["1 million","the database, when reading","CDN, cache, replicas, queue"],["10 million","the database, when writing","shards, or a distributed database"],["worldwide","the distance","several regions"]),
cards(["Not exact numbers","gold","The sizes are rough guides","A chat writes far more than a newspaper","That's why you calculate: next module"],["Where it's done for you","teal","Managed databases, load balancers and queues in the cloud","Serverless skips the first steps","You still have to understand the limits"],["A good sentence for the interview","blue","\"I'd start with one database and replicas, and shard when writes go past a few thousand a second.\"","It shows that you know both: the goal and the moment"])
);
ask("fund","A start-up has 500 users and plans microservices, Kafka and three regions. What do you say?",["Good, then it's ready","Start simple: one program, one database, backups. Add parts when numbers ask for them","Better five regions","First of all, shard"],1,"Every part costs time to build and run. At 500 users, speed of development is what counts.");
ask("scale","The database can't keep up with the writes. Why don't more read replicas help?",["They're too expensive","Every replica also has to carry out every write","They're always in another region","They have no index"],1,"Replicas multiply reading, not writing. For that, you need shards, batches or a queue.");

into("framework",
anim("=The six steps of a design interview","The six steps of a design interview",`
box a 0,0.4,1.9 Questions | | x
box b 2,0.4,1.9 Numbers | | x
box c 4,0.4,1.9 API, data | | x
box d 6,0.4,1.9 Sketch | | x
box e 8,0.4,1.9 Depth | | x
box f 10,0.4,1.9 Weak points | | x
box t 0,1.9,11.9 Clock | 0:00 | b | 0
note n 0,3.3,11.9 "Design Instagram." What now? | | x
# Don't draw yet | Ask: what exactly should it do? Upload photos and see a feed. Not: chat, shop, adverts.
a: what's in? | a
t: 5 min | b | 11
n: | a | | Three functions are enough. Say aloud what you leave out
# Calculate roughly | How many users, how many requests, how much space? Round generously.
a: done | t
b: 600 reads/s | a
t: 10 min | b | 22
n: | a | | Now you know whether it's a small or a large problem
# The contract | Which calls are there, and what's in the tables?
b: done | t
c: POST /photos, GET /feed | a
t: 15 min | b | 33
# The large picture | Five to eight boxes: client, load balancer, service, cache, database, storage. It should <b>work</b>, not shine.
c: done | t
d: 6 boxes | a
t: 25 min | b | 56
n: | a | | Follow one request with your finger: does it really get through?
# Into the depths | One or two difficult places. Here: how does the feed arise in 200 ms?
d: done | t
e: building the feed | a
t: 38 min | b | 84
n: | a | | Here you show what you can do. Offer a choice: "Shall I go deeper into the feed?"
# What can break? | What fails first, how do you notice it, and what would you do with ten times as many users?
e: done | t
f: ten times more? | a
t: 45 min | t | 100
n: | t | | An honest "this is the weak point" is worth more than a perfect picture
`),
anim("From users to numbers","The estimate, step by step",`
box u 0,0.4,2.6 Users a day | 10 million | b
box r 3.1,0.4,2.6 Views each | 5 | b
box d 6.2,0.4,2.6 Views a day | ? | x
box s 9.3,0.4,2.6 Per second | ? | x
box p 0,1.9,2.6 Photos a day | 1 million | v
box g 3.1,1.9,2.6 Size | 2 MB | v
box h 6.2,1.9,2.6 Space a day | ? | x
box y 9.3,1.9,2.6 Space a year | ? | x
note n 0,3.4,11.9 You need only four numbers and some multiplying | | x
# How many views? | 10 million people look 5 times each.
u>r | b
r>d | b
d: 50 million | t
# Per second | A day has 86,400 seconds. Take <b>100,000</b>, then you can do it in your head.
d>s / 100,000 | b
s: 500 | t
n: | t | | Exactly it would be 579. For a design, that's the same
# At peak times | In the evening, about three times as many come.
s: 500, peak 1,500 | g
n: | g | | You build for the peak, not for the average
# And the space? | 1 million photos with 2 MB each.
p>g | v
g>h | v
h: 2 TB | t
h>y x 365 | v
y: 730 TB | t
n: | v | | Three copies of it: more than 2 petabytes
# What do the numbers say? | 1,500 views a second: a cache and a few servers do it. 730 TB a year: no database, but <b>object storage</b>.
s: few servers | t
y: object storage | t
n: | t | | You don't calculate for its own sake, but because the result decides something
`),
anim("How slow is slow?","If one nanosecond were one second",`
box a 0,0.2,4 Memory | 100 ns | x
box b 0,1.3,4 SSD | 100 µs | x
box c 0,2.4,4 Same data centre | 500 µs | x
box d 0,3.5,4 USA to Europe and back | 100 ms | x
box w 5.4,1.3,6.4 For people | | b
note n 0,4.9,11.9 Numbers like these tell you nothing? Then let's stretch them | | x
# Reading from memory | If a nanosecond were a second, it would take less than two minutes.
a: 100 ns | t
a>w | t
w: 1 min 40 s | t | | Time for a tea
# From the SSD | A thousand times slower. More than a day.
b: 100 µs | g
b>w | g
w: about 28 hours | g | | A day's journey
n: | g | | That's why databases keep everything they can in memory
# Another server in the same building | Nearly six days. Only for the way, without any work.
c: 500 µs | g
c>w | g
w: about 6 days | g | | A postcard
n: | g | | 20 little questions to the database add up. Better ask one large one
# Across the ocean | Three years. And no money in the world makes light faster.
d: 100 ms | r
d>w | r
w: about 3 years | r | | A long voyage
n: | t | | So: keep it close, ask seldom, ask at the same time
`),
anim("No right answer","A trade-off, spoken aloud",`
box q 0,1.2,2.8 The question | Number of likes | b
box a 4.4,0.2,3.2 Exact | count in the database | x
box b 4.4,2.2,3.2 Fast | count in memory | x
box r 9,1.2,2.9 Decision | ? | x
note n 0,3.7,11.9 A video has 4,812,377 likes. Does the number have to be right? | | x
# Option 1 | Every like changes the same row. Always right, but everybody queues in front of this row.
q>a | b
a: right, 500 likes/s | g
# Option 2 | Count in memory, and write it down every 10 seconds. Fast, but after a crash, a few are missing.
q>b | b
b: about right, 100,000/s | g
# The question behind it | Whom does it hurt if the number is off by 0.01%?
r: likes? nobody | t
b>r | t
n: | t | | Then take the fast one
# The same question, another case | Account balance instead of likes.
q: Account balance | b
r: money? everybody | r
a>r | t
r: exact | t
n: | t | | The technology is the same. The requirement decides
# How to say it | "I choose X, because Y matters more here. The price is Z."
n: | t | | This sentence is the most important tool in any design interview
`));

into("scaling",
anim("A bigger one or more of them?","Vertical and horizontal",`
box u 0,1.4,2.2 Visitors | 1,000/s | b
box a 4,1.4,2.6 1 server | 4 cores, 1,000/s | t
box? b 4,0.2,2.6 Server 2 | 4 cores | t
box? c 4,2.6,2.6 Server 3 | 4 cores | t
box k 8.4,1.4,3.4 Cost a month | 100 $ | x
note n 0,4,11.9 Tomorrow three times as many come | | x
# Bigger | Buy a machine with 16 cores. Nothing in the program changes.
u: 3,000/s | b
a: 16 cores, 3,500/s | a | | 1 large server
u>a*3 | b
k: 400 $ | g
n: | g | | Quick and simple. For databases often the best first step
# Up to the ceiling | At some point, there's no larger one. And if it fails, everything is gone.
a: 128 cores, the largest | r
k: 4,000 $ | r
u>a*3 | r
a: broken | r
n: | r | | One machine stays one machine
# More | Three small ones instead of one large one.
n: | t | | The load balancer in front isn't drawn here
+b c
a: 4 cores | t | | Server 1
u>a | b
&u>b | b
&u>c | b
k: 300 $ | t
# Open at the top | Ten times as many visitors? Thirty servers. And one may break.
b: broken | r
a: 4 cores, carries on | t
c: 4 cores, carries on | t
n: | t | | No ceiling, and no single point of failure
# The price | Something has to share out the work. And no server may keep anything for itself.
b: 4 cores | t
n: | t | | Programs: more of them. Databases: first bigger, then copies, then shards
`),
anim("The lost shopping basket","Why servers should forget",`
box u 0,1.2,2 Ana | | b
box l 3,1.2,2.2 Load balancer | in turn | v
box a 6.4,0.2,2.4 Server 1 | | t
box b 6.4,2.2,2.4 Server 2 | | t
disk? r 10,1.2,1.9 Redis | | g
note n 0,3.6,11.9 Ana puts a lamp in her basket | | x
# It lands on server 1 | It remembers the basket in its own memory.
u>l lamp | b
l>a | v
a: Ana: 1 lamp | g
# Next click | The load balancer sends her to server 2. It has never heard of Ana.
u>l show basket | b
l>b | v
b: Ana? empty | r
b>u 0 items | r
u: where's my lamp? | r
n: | r | | The error comes and goes. These are the worst ones
# The plaster: always the same one | The load balancer remembers: Ana belongs to server 1 (<b>sticky session</b>).
b: . | t
n: | g | | It works. At first
l: Ana = server 1 | g
u>l | b
l>a | v
a>u 1 lamp | t
u: ok | t
# Until it's restarted | A new version is rolled out, and the basket is gone.
a: restarted, empty | r
u: gone again! | r
n: | r | | And the work is badly divided: some servers have all the busy customers
# The cure: a shared memory | Baskets go to Redis or the database. Every server can pick up anybody.
+r
a: no memory of its own | t
b: no memory of its own | t
a>r Ana: 1 lamp | g
l: in turn | v
u>l | b
l>b | v
b>r | g
r: Ana: 1 lamp | g
b>u 1 lamp | t
u: happy | t
n: | t | | Stateless: you can add, restart or throw away any server at any time
`),
anim("Who gets the next one?","How a load balancer divides the work",`
box l 0,1.4,2.6 Load balancer | | v
box a 5,0.2,3 Server 1 | 0 open | t
box b 5,1.4,3 Server 2 | 0 open | t
box c 5,2.6,3 Server 3 | 0 open | t
box q 9.2,1.4,2.7 Report | takes 30 s | x
note n 0,4,11.9 Three servers and a stream of requests | | x
# In turn | 1, 2, 3, 1, 2, 3. Called <b>round robin</b>. Fine if all requests are the same size.
l: in turn | v
l>a | b
l>b | b
l>c | b
a: 1 open | t
b: 1 open | t
c: 1 open | t
# One is heavy | Server 2 gets a report that takes 30 seconds. And still every third request goes there.
q>b | r
l>b | r
b: 9 open, slow | r
n: | r | | In turn doesn't look at how busy somebody is
# Whoever has the least to do | <b>Least connections</b>: the next one goes where the fewest are open.
n: | t | | Good when requests differ a lot
l: fewest open | v
l>a | b
l>c | b
a: 2 open | t
c: 2 open | t
b: 9 open | g
# Is everybody alive? | Every 5 seconds, a question: are you fine? Two wrong answers, and you're out.
l>a /health | x
&l>b /health | x
&l>c /health | x
b: 503 | r
b: taken out | x
n: | t | | The health check
# And who looks after the load balancer? | It's also a single point of failure. So there are always two of them.
l: 2 of them, one name | t
n: | t | | In the cloud, that's built in
`),
anim("The wave at eight o'clock","Autoscaling and why it's always late",`
box u 0,0.5,3 Visitors | 500/s | b
box a 4.6,0.5,3 Autoscaler | target: 60% busy | v
box s 9,0.5,2.9 Servers | 4 | t
box l 0,2.1,11.9 Load | 60% | t | 60
note n 0,3.5,11.9 A show on television mentions your shop | | x
# It jumps | Within a minute, three times as many come.
u: 1,500/s | r
u>s*3 | r
l: 180% of what's possible | r | 100
n: | r | | Everybody waits, and some get an error
# Somebody notices it | After a minute of measuring. Then new machines start.
n: | g | | The measuring alone takes a minute
a: 12 servers needed | a
a>s + 8 | v
s: 4 + 8 are starting | g
# They need time | Start the machine, the program, warm up: two to three minutes.
...
s: 12 | t
l: 60% | t | 60
n: | g | | In total about four minutes. An eternity for a visitor
# Four things that help | Keep some reserve, start faster, plan known peaks, and turn off extras when it's tight.
a: from 7:55 pm: 12 | t
n: | t | | Autoscaling is for waves, not for a sudden blow. For those you need reserve
# Afterwards | Slowly down again. Otherwise it goes up and down all evening.
u: 500/s | b
a: one less every 5 min | v
s: 4 | t
l: 60% | t | 60
n: | t | | Up quickly, down slowly
`));

into("caching",
anim("Keep the answer ready","Cache-aside",`
box a 0,1.2,2.4 Server | | t
box c 4.6,0.2,3 Cache | empty | g
disk d 4.6,2.4,3 Database | 20 ms | v
box r 9,1.2,2.9 Average | 20 ms | x
note n 0,3.9,11.9 1,000 people a second want to see the same product | | x
# First ask the cache | It has nothing yet. That's called a <b>miss</b>.
a>c product 7? | g
c>a no idea | x
# Then the database, and remember it | The answer gets an expiry time: 60 seconds (<b>TTL</b>).
a>d product 7? | v
d>a lamp, 30 $ | v
a>c remember it, 60 s | g
c: product 7, 60 s | g
# The next 999 | They don't touch the database anymore.
a>c*4 product 7? | g
c>a*4 1 ms | t
d: bored | t
n: | t | | A hit: 1 instead of 20 milliseconds
# Calculate it | If 90% are hits: 0.9 x 1 + 0.1 x 21 = 3 ms on average.
r: 3 ms | t
c: 90% hits | g
d: 100 a second | g
n: | t | | And the database gets 100 instead of 1,000 questions
# From 90 to 99 | Sounds like a small difference. For the database, it's ten times less.
c: 99% hits | t
d: 10 a second | t
r: 1.2 ms | t
n: | t | | Conversely: if the cache fails, 1,000 a second hit the database at once
`),
anim("The old price","What happens when something changes",`
box a 0,1.2,2.4 Shop | price: 30 | b
box c 4.6,0.2,3 Cache | 30 $ | g
disk d 4.6,2.4,3 Database | 30 $ | v
box u 9,1.2,2.9 Ana | sees 30 $ | t
note n 0,3.9,11.9 The lamp now costs 25 dollars | | x
# Only the database changes | The cache knows nothing about it.
a>d 25 $ | b
d: 25 $ | t
c>u 30 $ | r
u: sees 30 $ | r
n: | r | | Two truths. For up to 60 seconds, until the entry expires
# The usual way: delete | First change the database, then <b>delete</b> the entry.
a>c delete | r
c: empty | x
u>c ? | b
d>c 25 $ | v
c: 25 $ | g
c>u 25 $ | t
u: sees 25 $ | t
n: | t | | The next one fetches it fresh
# Why not simply overwrite? | Two changes at the same time: 25 and then 24. The messages to the cache overtake each other.
a: 25, then 24 | b
d: 24 $ | t
c: 25 $, wrong! | r
n: | r | | Deleted is deleted, in whichever order. That's safer
# Small gap, small risk | Even with deleting, there's a rare moment in which an old value slips back. So always use an expiry time <b>as well</b>.
c: 24 $, 60 s | t
u: sees 24 $ | t
n: | t | | The TTL is the safety net
# How fresh must it be? | Product picture: a day. Price on the page: a minute. Price when paying: always straight from the database.
n: | t | | Not "cache or no cache", but "how old may it be?"
`),
anim("When everybody asks at once","Cache stampede",`
box u 0,1.2,2.6 2,000 a second | front page | b
box c 4.4,1.2,2.8 Cache | hits | t
disk d 9,1.2,2.8 Database | query: 0.5 s | v
note n 0,3,11.9 The front page is a difficult query, so it's in the cache for a minute | | x
# All's well | The database does nothing at all.
u>c*4 | b
c>u*4 | t
# The minute is over | The entry expires. In the half second until it's back, 1,000 visitors find nothing.
c: expired | r
u>c*4 | r
c>d*4 1,000 at once | r
d: 1,000 x the same query | r
n: | r | | The database collapses, so the query takes longer, so even more come
# Cure 1: only one may | The first one gets a lock and fetches. The others wait briefly, or get the old value.
c: 1 fetches, rest wait | g
c>d 1 query | g
d: 1 query | t
d>c | t
c: fresh | t
n: | t | | Also called request coalescing or single flight
# Cure 2: renew beforehand | After 50 seconds, one request renews the value in the background. Nobody waits.
c: renewed at 50 s | t
c>d | t
d>c | t
u>c*4 | b
# Cure 3: not all at once | If 10,000 entries are made at the same time, they also expire at the same time. Add a bit of chance.
c: 60 s +/- 10 s | t
n: | t | | TTL with jitter: a small random amount on top
`),
anim("The desk is full","What gets thrown out?",`
zone z 0,0.3,8,1.9 Cache: room for four | | g
box a 0.3,1,1.7 A | | t
box b 2.2,1,1.7 B | | t
box c 4.1,1,1.7 C | | t
box d 6,1,1.7 D | | t
box? e 9.6,1,1.9 E | new | a
note n 0,2.7,11.9 Four places, all taken. Now E comes | | x
# Who was used last? | B was just read, then D, then A. C has been lying around for hours.
b: 1 min ago | t
d: 5 min ago | t
a: 20 min ago | t
c: 3 h ago | g
+e
n: | g | | The rule LRU: whoever hasn't been used for longest has to go
# C goes | And E gets its place.
-c
e @4.1,1
e: just now | t
n: | t | | LRU = least recently used. Good for nearly everything
# A trap | A report runs through all the products once. 10,000 things that nobody will need again.
a: report | r | | X1
b: report | r | | X2
d: report | r | | X4
e: report | r | | X3
n: | r | | The popular things have all been pushed out
# Count instead | <b>LFU</b> throws out what's been used the fewest times. The report has no chance.
a: 800 times | t | | A
b: 950 times | t | | B
d: 610 times | t | | D
e: 400 times | t | | E
n: | t | | In Redis: allkeys-lru or allkeys-lfu
# And how large? | Often 20% of the things get 80% of the questions. So 20% is a good first size.
n: | t | | Watch the hit rate. If it hardly rises anymore, it's large enough
`));

into("databases",
anim("The register at the back of the book","What an index does",`
disk t 0,0.3,4 customers | 10 million rows | v
box q 5.4,0.3,3 Where is ana@…? | | b
box r 9.2,0.3,2.7 Rows read | ? | x
box a 0,2.1,2.6 a ... z | level 1 | x
box b 3.2,2.1,2.6 an ... ar | level 2 | x
box c 6.4,2.1,2.6 ana ... anb | level 3 | x
box d 9.6,2.1,2.3 row 4,711 | | x
note n 0,3.6,11.9 You're looking for one person among ten million | | x
# Without an index | The database reads the whole book from front to back.
q>t | r
r: 10,000,000 | r
t: reading everything, 4 s | r
n: | r | | With 100 such questions a second, it's finished
# With an index | A sorted tree. At each level, you choose one of several hundred branches.
r: counting … | x
n: | t | | From 10 million to three steps
t: index on email | v
a: here | g
a>b | g
b: here | g
b>c | g
c: here | g
# Found | Three or four steps, for millions of rows.
c>d | t
d: Ana | t
r: 4 | t
n: | t | | 300 x 300 x 300 = 27 million. Three levels are enough
# The price | Every new customer also has to be entered in the register. With ten indexes: ten times.
t: + 10 indexes | g
r: writing is slower | g
n: | g | | Reading gets faster, writing slower. So only what you really look for
# The order counts | An index on (city, name) helps with city, and with city + name. But not with name alone.
a: . | x
b: . | x
c: . | x
d: . | x
t: index (city, name) | t
r: name alone: 10,000,000 | r
n: | t | | Like a phone book: sorted by surname, you can't look up first names
`),
anim("One writes, many read","Replication and failover",`
box s 0,1.4,2.2 Servers | | b
disk p 4.4,1.4,2.8 Primary | 100 writes/s | v
disk a 9,0.2,2.8 Replica 1 | | t
disk b 9,2.6,2.8 Replica 2 | | t
note n 0,4.1,11.9 1,900 reads and 100 writes a second | | x
# Changes go to one place | The <b>primary</b> takes the order and passes it on.
s>p order 7 | b
p: order 7 | v
p>a | v
&p>b | v
a: order 7 | t
b: order 7 | t
# Everybody may read | The load is divided. Need more? Add another copy.
s>a 950/s | t
&s>b 950/s | t
n: | t | | Good for 95% reading, as in most systems
# The primary fails | Nobody can write anymore. Reading still works.
p: dead | r
s/p
n: | r | | Is it really dead, or is only the line interrupted? That's the difficult question
# A copy takes over | Replica 1 is the furthest along. It becomes the new primary.
a: promoted | a
a: new primary | v
s>a | b
a>b | v
n: | t | | Failover: 30 seconds to two minutes, depending on the system
# What was on the way | If the primary had confirmed something that hadn't arrived at a copy yet, it's gone.
p: order 8, only here | r
n: | g | | Wait for a copy (slower, safe) or not (fast, small risk)? You decide
`),
anim("How do you cut?","The shard key decides everything",`
box i 0,1.4,2.6 Orders | 9,000/s | b
disk a 4.6,0.2,3 Shard 1 | | x
disk b 4.6,1.4,3 Shard 2 | | x
disk c 4.6,2.6,3 Shard 3 | | x
box q 9.2,1.4,2.7 Ana's orders? | | x
note n 0,4,11.9 Three databases. Which order goes where? | | x
# By date | January to April, May to August, September to December. Looks tidy.
a: Jan-Apr, empty | x
b: May-Aug, empty | x
i>c*4 | r
c: Sep-Dec, 9,000/s | r
n: | r | | Today is December. Everything goes to one place: a hot shard
# By chance | A number is made out of the order ID. Nicely even.
n: | t | | Good for writing
i>a | t
&i>b | t
&i>c | t
a: 3,000/s | t
b: 3,000/s | t
c: 3,000/s | t
# But: "Show Ana's orders" | They're scattered everywhere. So all of them have to be asked.
q>a | r
&q>b | r
&q>c | r
q: 3 questions | r
n: | r | | With 100 shards, it's 100 questions for one page
# By customer | Out of the customer number, a number is made, and that chooses the shard.
q>b | t
q: 1 question | t
b: Ana's orders, 3,000/s | t
n: | t | | Evenly divided, and what's asked for together lies together
# The giant customer | One customer makes 40% of all the orders. Their shard is glowing.
c: giant customer, 5,400/s | r
a: 1,800/s | t
b: 1,800/s | t
n: | r | | Split such customers up further: customer + a number from 0 to 9
`),
anim("=Consistent hashing when a server is added","Why modulo moves everything and a ring almost nothing",`
box k 0,0.3,11.9 12 keys: 0 to 11 | | b
box a 0,1.8,2.7 Server 0 | 0, 3, 6, 9 | t
box b 3.1,1.8,2.7 Server 1 | 1, 4, 7, 10 | t
box c 6.2,1.8,2.7 Server 2 | 2, 5, 8, 11 | t
box? d 9.3,1.8,2.6 Server 3 | | a
box m 0,3.3,11.9 Moved | 0 of 12 | t | 0
note n 0,4.7,11.9 Three cache servers. Key number divided by 3, and the remainder says which server | | x
# Simple and even | 7 divided by 3 leaves 1. So key 7 is on server 1.
!b
k: number modulo 3 | b
# A fourth server | Now you divide by 4. Suddenly nearly everything belongs somewhere else.
+d
k: number modulo 4 | r
a: 0, 4, 8 | r
b: 1, 5, 9 | r
c: 2, 6, 10 | r
d: 3, 7, 11 | r
m: 9 of 12 | r | 75
n: | r | | Only 0, 1 and 2 stayed. Three quarters of the cache is empty at one blow
# The other idea: a ring | Servers and keys are put on a circle, like on a clock. Each key goes to the next server clockwise.
k: positions on a clock | b
a: 0, 1, 2, 3 | t
b: 4, 5, 6, 7 | t
c: 8, 9, 10, 11 | t
d: empty | x
m: 0 of 12 | t | 0
n: | v | | Called consistent hashing
# Now the fourth one | It takes a place on the circle, and only takes over the keys in front of it.
c: 10, 11 | g
d: 8, 9 | a
m: 2 of 12 | t | 17
n: | g | | Only those two move. But it relieves only one neighbour
# So that it's fair | Each server takes not one place on the circle but a hundred (<b>virtual nodes</b>). So the new one takes a little from everybody.
a: 1, 2, 3 | t
b: 5, 6, 7 | t
c: 9, 10, 11 | t
d: 0, 4, 8 | t
m: 3 of 12 | t | 25
n: | t | | Used like this by Cassandra and DynamoDB, and by many caches
`),
anim("Which database for what?","Five jobs, five tools",`
box a 0,0.2,3.6 Orders, payments | | x
box b 0,1.2,3.6 Shopping basket, login | | x
box c 0,2.2,3.6 Search: "red lamp" | | x
box d 0,3.2,3.6 Pictures, videos | | x
box e 0,4.2,3.6 Measurements, clicks | | x
disk r 7.6,2.1,4.2 ? | | x
note n 0,5.6,11.9 A shop has five kinds of data | | x
# Belongs together, must be right | Customers, orders and stock: with relations and transactions.
a>r | t
r: rows, relations, transactions | t | | PostgreSQL, MySQL
a: relational | t
# Only by one name | Very simple, very fast, very often.
b>r | g
r: name -> value, under 1 ms | g | | Redis, DynamoDB
b: key-value | t
# Words in texts | With typing errors, synonyms and the best results first.
c>r | b
r: a register of all words | b | | Elasticsearch
c: search engine | t
n: | g | | A copy, not the original. The truth stays in the database
# Large lumps | They don't belong in a table. In the table is only the address.
n: | g | | The large file there, its name and owner in the database
d>r | v
r: cheap, practically endless | v | | S3, object storage
d: object storage | t
# Millions an hour, always added on | Written all the time, evaluated later.
e>r | a
r: for many writes | a | | Cassandra, ClickHouse
e: wide-column, columns | t
n: | g | | Every further database is one more that has to be looked after
# The honest answer | For most projects, a relational one does all five well enough, for a long time.
r: start with it | t | | PostgreSQL
n: | t | | Take another one only when you can say what the first one can't do
`));
