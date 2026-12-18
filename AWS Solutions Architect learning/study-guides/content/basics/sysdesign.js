const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","A typical large website, and the module for each part",`
u 0,1 Users | phone, browser | b
d 1,0 CDN | pictures nearby | g
l 1,1 Load balancer | spreads requests | a
a 2,1 App servers | many, all the same | t
c 2,0 Cache | fast, small | g
b 3,1 Database | the truth | v
r 4,1 Replicas | copies for reading | v
q 2,2 Queue | work for later | r
w 3,2 Workers | send mail, resize | r
u>d 1 | g
u>l 2
l>a 2
a>c 3 | g
a>b 4 | v
b>r 5 | v
a>q 6 | r
q>w 6 | r
1. Pictures and videos come from a <b>CDN</b>: servers close to the user.
2. Everything else goes through the <b>load balancer</b>, which picks one of many equal app servers.
3. The app first looks in the <b>cache</b>. Most answers are already there.
4. If not, it asks the <b>database</b>. That's slower, but it holds the truth.
5. The database has <b>copies</b>, for reading and in case it fails.
6. What doesn't have to be done at once goes into a <b>queue</b>. Workers do it later, and the user doesn't wait.`));
zero("fund",{title:"Start from zero: client, server, request",blurb:"What happens when you open a website, and which words you need.",
lede:"System design sounds grand, but it starts with a simple question: what happens between a click and the answer? Here you'll learn the basic words, see which parts are fast and slow, and why one server isn't enough at some point.",
tags:["client","server","latency","throughput","bottleneck"],
analogy:{icon:"🍕",t:"A pizzeria that grows",p:"At first you do everything yourself. Then more guests come, so you hire a second cook (<b>scaling</b>). Somebody at the door shows guests to a table (<b>load balancer</b>). Popular pizzas are ready in advance (<b>cache</b>). Orders hang on a rail, so nobody has to shout (<b>queue</b>). And there are two ovens, in case one breaks (<b>redundancy</b>)."},
remember:["Find the bottleneck first. Speeding up anything else doesn't help.","Memory is fast, the network is slow, and far away is very slow.","Every solution costs something. Say what."],
traps:["Starting with 20 microservices for 100 users.","Naming products (\"we'll take Kafka\") before the problem is clear."],
qc:[{q:"What is latency?",o:["How many requests per second are possible","How long one request takes","The price of a server","The size of the database"],a:1,e:"The number of requests per second is throughput."},{q:"The database is at 100%, the app servers at 10%. What helps?",o:["More app servers","Relieving the database, for example with an index or cache","A faster load balancer","A new programming language"],a:1,e:"The database is the bottleneck. More app servers would only burden it more."}]},`
Client: The one who asks: your browser or an app.
Server: The one who answers: a program on a computer in a data centre.
Request and response: The question and the answer.
Latency: How long one request takes, in milliseconds (ms).
Throughput: How many requests are possible per second.
Bottleneck: The slowest part. It decides how fast the whole is.`,
sq("What happens when you open shop.example?","About 200 milliseconds in slow motion","Browser|client ; DNS|phone book ; App server|program ; Database|memory"+`
0>1 1 where is shop.example? | v
1>0 1 at 203.0.113.10 | t
0>2 2 please give me product 42 | b
2>3 3 look for product 42 | a
3>2 3 lamp, 29 €, 12 left | t
2! 4 build the answer (JSON or HTML)
2>0 5 here it is, 200 OK | t
0! 5 draw the page
1. Computers find each other by number. <b>DNS</b> translates the name. The browser remembers the answer for a while.
2. The browser sends a <b>request</b> to this address.
3. The app server doesn't know the product by heart. It asks the database.
4. It builds an answer from the data.
5. The browser receives it and draws the page. It then often loads another 50 pictures and files.`),
fig("How slow is slow?","If one step of the processor took one second …",`
a 0,0:1 Memory | 100 ns → about 5 minutes | t
b 1,0:2 SSD | 100 µs → about 4 days | b
c 2,0:3 Same data centre | 0.5 ms → about 19 days | g
d 3,0:4 Other continent | 150 ms → about 16 years | r
e 0,1,2:5 Cache: keep it in memory | | t
f 2,1,2:5 CDN: keep it nearby | | g
a>b 2
b>c 3
c>d 4
a-e 5 | w
d-f 5 | w
1. The real times are tiny. So imagine one processor step (about 0.3 ns) took a whole second. Then memory takes about 5 minutes.
2. An SSD is about a thousand times slower than memory.
3. A question to another computer in the same building takes even longer.
4. And around half the world it's endless, because light isn't faster.
5. Many of the tricks in this guide come from this: keep things <b>in memory</b>, keep them <b>nearby</b>, and ask <b>less often</b>.`),
fig("When one server isn't enough","Bigger or more?",`
s 0,1 One server | 500 requests per second | b
u 1,0 Scale up | a bigger machine | g
o 1,2 Scale out | more machines | t
u2 2,0 Simple | but there's a largest one, and if it fails, all is gone | r
o2 2,2 Nearly no limit | one may fail | t
c 3,2 But | who remembers the login? | a
s>u 1 | g
u>u2 2 | r
s>o 3 | t
o>o2 3 | t
o2>c 4
1. The easiest way is a bigger machine. Often that's enough for years.
2. But at some point there's no bigger one, and it stays a single point of failure.
3. Several equal servers share the work. If one fails, the others carry on.
4. The price: no server may keep something only for itself. Otherwise the second request doesn't know you any more. Servers that keep nothing are called <b>stateless</b>.`),
table(["Number to remember","Why"],["1 day ≈ 100,000 seconds (exactly 86,400)","1 million requests a day are only about 12 per second"],["Peak ≈ 2 to 5 times the average","Plan for the evening, not for the night"],["1 character ≈ 1 byte, a photo ≈ 2 MB","For estimating storage"],["1 million × 1 KB = 1 GB","So the profiles of 1 million users fit in memory"],["99.9% available","Almost 9 hours of failure per year"]),
cards(["Functional or not?","accent","<b>Functional</b>: what does it do? \"Shorten a link\"","<b>Non-functional</b>: how well? \"In under 100 ms, even at 10,000 requests per second\"","The second kind decides the architecture"],["Your first design","teal","Draw client, server, database","Follow one request with your finger","Ask at each box: what if it's slow? What if it's gone?"]));
add("framework","fund",`
Requirement: What the system must be able to do.
Estimate: A rough calculation with round numbers.
QPS: Queries per second.
Trade-off: You gain one thing and give up another.
API: The list of questions that a system answers.`,
fig("From users to numbers","A photo app with 10 million users a day",`
u 0,0 10 million users | each looks at 20 photos | b
r 1,0 200 million views a day | divide by 100,000 s | v
q 2,0 2,000 per second | peak: about 6,000 | a
d 3,0 Reading matters | cache and CDN | t
w 0,1 1 in 10 uploads one | 1 million photos a day | b
s 1,1 × 2 MB | 2 TB a day | v
y 2,1 730 TB a year | without copies | a
e 3,1 Object storage | not the database | t
u>r 1
r>q 2
q>d 3 | t
w>s 4
s>y 4
y>e 5 | t
1. Multiply users by what each one does.
2. A day has almost 100,000 seconds. So divide by that and take three times as much for the peak.
3. The number gives you a decision: far more reading than writing, so a cache pays off.
4. Do the same for storage.
5. Hundreds of terabytes of pictures don't belong in a database. Rough is enough. It's about whether you need one server or a thousand.`));
add("scaling","scale",`
Horizontal scaling: More machines.
Vertical scaling: A bigger machine.
Load balancer: Spreads requests over several servers.
Stateless: The server remembers nothing between two requests.
Session: Who is logged in, and what's in the cart.`,
fig("Why stateless servers matter","Ana puts a lamp in the cart",`
[0,0,3,0]:1,2 Cart in the server's memory | r
[0,1,3,1]:3,4 Cart in shared storage | t
a 0,0 Request 1 | to server A | b
b 1,0 Server A | remembers: lamp | g
c 2,0 Request 2 | to server B | b
d 3,0 Cart is empty | B knows nothing | r
e 0,1 Request 1 | to server A | b
f 1,1 Redis | cart of Ana: lamp | v
g 2,1 Request 2 | to server B | b
h 3,1 Lamp is there | B looks in Redis | t
a>b 1
b>c 2
c>d 2 | r
e>f 3 | t
f>g 4 | t
g>h 4 | t
1. Server A keeps the cart in its own memory.
2. The load balancer sends the next request to B. The cart is gone.
3. Better: the cart is in a place that all servers can reach.
4. Now it doesn't matter who answers. You can add and remove servers at any time.`));
add("caching","cache",`
Cache: A small, fast storage for answers you'll soon need again.
Hit and miss: Found in the cache, or not found.
TTL: How long an entry may stay, in seconds.
Eviction: What's thrown out when the cache is full.
Stale: Out of date. The original has changed already.`,
fig("What does a cache bring?","10,000 requests per second, 95% hits",`
r 0,0 10,000 per second | | b
c 1,0 Cache | answers in 1 ms | g
h 2,0 9,500 are hits | done | t
m 1,1 500 are misses | | r
d 2,1 Database | answers in 20 ms | v
a 3,0 Average | 0.95 × 1 + 0.05 × 21 = 2 ms | a
r>c 1
c>h 2 95% | t
c>m 3 5% | r
m>d 3 | r
d>c 4 | g
h>a 5
1. All requests go to the cache first.
2. Most find their answer there.
3. Only 500 reach the database, instead of 10,000.
4. The answer is put in the cache for the next one, with a <b>TTL</b>.
5. The average falls from 20 ms to about 2 ms. The price: for a short time, an answer may be out of date. Ask each time whether that matters. For a product picture no, for an account balance yes.`));
add("databases","data",`
Table, row, column: Like a spreadsheet. One row is one customer.
Primary key: The unique number of a row.
Index: Like the index of a book. It finds rows without reading all of them.
Transaction: Several changes that happen together or not at all.
Replica: A copy of the database.
Shard: One part of the data on its own server.`,
fig("What an index does","SELECT * FROM users WHERE email = …",`
[0,0,2,0]:1 Without an index | r
[0,1,3,1]:2,3 With an index | t
q 0,0 Looking for ana@… | 10 million rows | b
s 1,0 Reads every row | 10 million steps | r
t 2,0 Seconds | | r
q2 0,1 Looking for ana@… | | b
i 1,1 Index on email | sorted, about 4 steps | g
p 2,1 "Row 7,341,022" | | v
o 3,1 A few ms | | t
q>s 1 | r
s>t 1 | r
q2>i 2 | t
i>p 2 | t
p>o 3 | t
1. Without an index the database must read the whole table, as you'd have to read a whole book.
2. The index is a sorted tree. From the top, about four steps lead to the right place.
3. There it finds where the row is. The price: each write must also update the index. So don't index everything, only what you search by.`));
add("consistency","cons",`
Replication: Keeping several copies of the same data.
Replication lag: How far a copy is behind.
Strong consistency: After a write, everyone sees the new value at once.
Eventual consistency: After a short time, all copies are the same.
Partition: The network between the servers is interrupted.
Quorum: A majority that must agree.`,
fig("\"I just changed it, and it's gone!\"","Reading from a copy that's behind",`
u 0,0 Ana edits the name | to "Anna" | b
p 1,0 Primary | Anna | v
r 2,0 Replica | still Ana, 200 ms behind | g
x 3,0 Ana reloads the page | sees the old name | r
s 3,1 Solution | read your own changes from the primary | t
w 2,1 Other people | may see it a bit later | x
u>p 1 write
p>r 2 copy
r>x 3 | r
x>s 4 | t
s-w 4 | w
1. Writes go to the <b>primary</b>.
2. It sends the change to its copies. That takes a moment.
3. If Ana's next request lands on a copy, the old name appears, and it looks like a bug.
4. A common solution: for a few seconds after a write, that user reads from the primary. For others, the delay doesn't matter.`));
add("messaging","msg",`
Queue: A waiting line for work. Each message is meant for one worker.
Producer and consumer: The one who puts something in, and the one who takes it out.
Asynchronous: You don't wait for the result.
Idempotent: Doing it twice has the same effect as doing it once.
Dead-letter queue: The place for messages that fail again and again.`,
fig("Don't make the user wait","Ordering in a shop",`
[0,0,3,0]:1 All at once | r
[0,1,3,1]:2,3,4 With a queue | t
a 0,0 Order | | b
b 1,0 Save | 50 ms | g
c 2,0 Invoice, mail, stock | 3 seconds | g
d 3,0 Mail server is down | order fails | r
e 0,1 Order | | b
f 1,1 Save | + message, 60 ms | g
g 2,1 "Thank you!" | the user is happy | t
h 3,1 Workers | do the rest, and retry | v
a>b 1
b>c 1
c>d 1 | r
e>f 2
f>g 3 | t
f>h 4 | v
1. The user waits for things that they don't need right now. And if the mail server is down, the whole order fails.
2. Better: save the order and put a message in the queue.
3. The user gets their answer at once.
4. Workers write the invoice and send the mail. If it fails, they try again. A message can arrive <b>twice</b>, so the worker must be able to cope with that.`));
add("reliability","rel",`
Single point of failure: One part whose failure stops everything.
Redundancy: Two or more of everything that's important.
Timeout: How long you wait at most.
Retry: Try again, with growing pauses.
Circuit breaker: After many errors, stop asking for a while.
Failover: The spare takes over.`,
fig("How a small fault becomes a big one","And where you stop it",`
a 0,0 Reviews are slow | 30 s instead of 50 ms | r
b 1,0 Shop waits | all connections are busy | g
c 2,0 Shop is down | because of reviews! | r
t 1,1 Timeout: 300 ms | wait no longer | t
k 2,1 Circuit breaker | don't ask for 30 s | t
f 3,1 Page without reviews | but the shop sells | t
a>b 1 | r
b>c 2 | r
b>t 3 | t
t>k 4 | t
k>f 5 | t
1. A side service becomes slow. Not broken, only slow. That's often worse.
2. Every request waits for it. Soon all connections are in use, and the whole shop stands still.
3. A <b>timeout</b> limits the waiting.
4. After several errors the <b>circuit breaker</b> opens: for a while nobody asks at all, and the sick service can recover.
5. The page shows up without reviews. That's called <b>graceful degradation</b>.`));
add("url","id",`
Short code: The seven characters in short.example/aB3xK9q.
Redirect: "What you're looking for is over there" (301 or 302).
Base62: Counting with 62 characters: 0-9, a-z, A-Z.
Collision: Two links get the same code by accident.`,
fig("How many links fit in 7 characters?","Counting with 62 characters",`
a 0,0:1 1 character | 62 | x
b 1,0:1 2 characters | 62 × 62 = 3,844 | x
c 2,0:2 7 characters | 3.5 trillion | t
d 0,1:3 Number 125 | from a counter | b
e 1,1:3 125 = 2 × 62 + 1 | | v
f 2,1:3 "21" | the short code | a
g 0,2,3:4 100 million new links a day? Enough for about 96 years | | g
a>b 1
b>c 2
d>e 3
e>f 3
1. Each additional character makes 62 times as many.
2. With seven there are 62⁷ = 3,521,614,606,208.
3. The simplest way: a counter gives each link a number, and you write it in base 62. So there are never collisions.
4. 3.5 trillion divided by 100 million a day are about 35,000 days. In an interview, exactly this calculation counts.`));
add("feed","msg",`
Feed: The list of new posts from people you follow.
Fan-out: One post goes to many recipients.
WebSocket: A connection that stays open, so the server can send at any time.
Push and pull: The server delivers, or the client fetches.`,
fig("Deliver or fetch?","Ana posts, and 200 friends want to see it",`
[0,0,3,0]:1,2 Push: deliver when writing | t
[0,1,3,1]:3,4 Pull: fetch when reading | b
a 0,0 Ana posts | | b
b 1,0 Copy into 200 feeds | work now | g
c 2,0 Ben opens the app | feed is ready | t
d 3,0 Star with 50 million | 50 million copies! | r
e 0,1 Star posts | stored once | b
f 1,1 Ben opens the app | | b
g 2,1 Ask everyone Ben follows | slow to read | g
h 3,1 Solution: mix both | stars by pull | t
a>b 1
b>c 1 | t
c>d 2 | r
e>f 3
f>g 3
g>h 4 | t
1. With push, every friend gets a copy at once. Reading is then very fast.
2. For someone with 50 million followers it's far too much work.
3. With pull, the post is stored once, and each reader collects it. That's cheap to write and slow to read.
4. In practice both are mixed: normal people by push, stars by pull.`));
add("storage","data",`
Page: A block of 4 to 16 KB that's read or written as one piece.
B-tree: A sorted tree on disk. Good for reading.
LSM tree: Collect in memory, then write sorted files. Good for writing.
Write-ahead log (WAL): First note it in a diary, then change the data.
Compaction: Merging several files into one.`,
fig("Why isn't anything lost in a power cut?","The diary comes first",`
w 0,0 "Balance = 80" | | b
l 1,0 Log on disk | append at the end, fast | g
o 2,0 "Saved!" | only now | t
m 1,1 In memory | 80 | v
d 2,1 Table on disk | still 100, will be written later | x
x 3,1 Power cut | memory is empty | r
r 3,0 Restart | reads the log: 80 | t
w>l 1
l>o 2 | t
l>m 3
m>d 3 later
d>x 4 | r
x>r 5 | t
1. The change is first written to the end of the <b>log</b>. Appending is the fastest way to write.
2. Only when it's safely on the disk does the database say "saved".
3. The table itself is changed in memory first, and on disk later together with many other changes.
4. The power fails. The table on the disk is out of date.
5. At the start, the database reads the log and repeats what's missing.`));
add("distributed","cons",`
Node: One computer in the group.
Leader: The one that decides for all.
Consensus: All agree on one value, even if some fail.
Split brain: Two think they're the leader. Dangerous.
Logical clock: Counts events instead of seconds, because clocks go wrong.`,
fig("Electing a leader with a majority","Five nodes, the network breaks in two",`
[0,0,1,0]:1,2 Group 1: 2 nodes | r
[2,0,4,0]:1,3,4 Group 2: 3 nodes | t
a 0,0 A | was the leader | g
b 1,0 B | | x
c 2,0 C | | x
d 3,0 D | new leader | t
e 4,0 E | | x
m 0,1,2 2 of 5: no majority | may not write | r
n 2,1,3 3 of 5: majority | goes on working | t
a>m 2 | r
d>n 3 | t
n-m 4 | w
c>d 3 vote | t
e>d 3 vote | t
1. A cable breaks. A and B see each other, and so do C, D and E.
2. A was the leader, but now reaches only 2 of 5 nodes. It can't confirm any new writes.
3. The other group has 3 of 5 and elects D.
4. Two majorities at the same time aren't possible. So there's never a <b>split brain</b>. When the cable works again, A and B take over what they missed.`));
ask("fund","An app has 5 million requests a day, evenly spread. Roughly how many per second?",["5","58","5,000","500,000"],1,"5,000,000 ÷ 86,400 ≈ 58. Then take a few times that for the peak.");
ask("scale","Why should app servers be stateless?",["They need less power","Any server can answer any request, and one may fail","They're written faster","Because databases require it"],1,"The state is in shared storage, such as a database or Redis.");
ask("async","A worker gets the message \"charge order 77\" twice. What must it do?",["Charge twice","Recognise that 77 is already done, and do nothing","Delete the queue","Stop"],1,"This is called idempotent.");
