mod("scaling","fund",{id:"apis",title:"How services talk: REST, gRPC, GraphQL, live connections",short:"APIs & discovery",blurb:"Protocols, paging, login, service discovery, gossip and API gateways.",
lede:"You've drawn boxes. Now the interviewer points to an arrow and asks: what exactly travels there? Which protocol, how does one service find the other, and what happens on page 5,000?",
tags:["REST","gRPC","GraphQL","WebSocket","cursor","discovery","gossip"],
analogy:{icon:"🍽️",t:"Three ways to order",p:"<b>REST</b>: a menu with fixed dishes. Everyone understands it. <b>GraphQL</b>: a buffet. You take exactly what you want, but somebody has to keep an eye on those who take everything. <b>gRPC</b>: shorthand between the kitchen and the bar. Very fast, but guests can't read it."},
remember:["Outside: REST. Between services: gRPC. Many different screens: GraphQL.","Cursor instead of page number as soon as data is large or changing.","Services are found by name, never by a fixed IP address."],
traps:["GraphQL without limits on depth and cost. One query can ask for everything.","gRPC behind a layer 4 load balancer: all requests stick to one long connection."],
qc:[{q:"A list changes all the time. Users see entries twice when they turn the page. What helps?",o:["A cursor: \"after ID 4711\"","OFFSET with larger pages","GraphQL","More servers"],a:0,e:"With OFFSET, everything shifts when something new is added at the top."},{q:"Only the server has news, and the browser just displays it. What's the simplest choice?",o:["WebSocket","Server-sent events","gRPC","Polling every 10 ms"],a:1,e:"SSE is ordinary HTTP, in one direction, and reconnects by itself."}]},`
REST: Things have addresses: GET /orders/7. Readable, cacheable, for everyone.
gRPC: Calls functions on another computer. Binary, over HTTP/2, with a fixed contract.
GraphQL: The client says exactly which fields it needs, in a single request.
Long polling: The server holds the request open until there's something new.
WebSocket: A permanently open line in both directions.
Cursor: A bookmark instead of a page number.
Service discovery: How a service finds the current address of another.
Gossip: Servers tell each other news in small random groups, like rumours.
API gateway: One entrance for all: login, limits, routing.`,
table(["","REST","gRPC","GraphQL"],["Format","JSON, readable","Protobuf, binary, often several times smaller","JSON"],["Contract","OpenAPI, optional","<code>.proto</code>, compulsory","Schema, compulsory"],["Cache","Easy, through the URL","Hard","Hard, mostly one address"],["Browser","Yes","Only through gRPC-Web","Yes"],["Live data","Extra (SSE, WebSocket)","Streams in both directions","Subscriptions"],["Typical problem","Too much or too little data per request","Harder to look into","N+1 queries, expensive requests"]),
fig("How does news reach the browser?","Four ways, from simple to powerful",`
a 0,0:1 Polling | ask every 5 s | x
a1 1,0,3:1 new? no · new? no · new? yes | simple, but mostly in vain: 10,000 users = 2,000 requests/s | x
b 0,1:2 Long polling | wait for the answer | b
b1 1,1,3:2 new? …… 25 s …… yes! | works everywhere, one open request per user | b
c 0,2:3 SSE | server → browser | t
c1 1,2,3:3 one open answer: data, data, data | prices, notifications, AI text as it's written | t
d 0,3:4 WebSocket | both directions | a
d1 1,3,3:4 ↔ ↔ ↔ ↔ | chat, games. You must know which server holds which user | a
a>a1 1
b>b1 2 | b
c>c1 3 | t
d>d1 4
1. 10,000 users ÷ 5 seconds = 2,000 requests per second, almost all without news.
2. The server answers only when there's something, or after a time limit.
3. <b>SSE</b>: the first choice if only the server has something to say.
4. <b>WebSocket</b>: for real conversations. If Ana is on server 1 and Ben on server 2, both need a connection, for example through Redis pub/sub.`),
fig("How does the order service find the stock service?","Service discovery",`
s 0,0 Stock, 3 copies | 10.0.1.5, .9, .12 | t
r 1,0 Registry | who's alive? | v
o 2,0 Order service | asks for "stock" | b
n 0,1 A new copy | registers itself | g
h 1,1 No heartbeat for 10 s | struck off the list | r
k 2,1 Kubernetes | Service + DNS do it for you | x
s>r 1 | t
n>r 2 | g
r>o 3 | v
h-r 2 | w
o-k 4 | w
1. Each copy registers and says regularly: I'm still here.
2. New ones are added, and silent ones are removed.
3. The order service gets the current list and spreads its requests over it. That's called <b>client-side</b> balancing. With <b>server-side</b> balancing, a load balancer does it.
4. In Kubernetes, the name <code>http://stock</code> is enough. Elsewhere, Consul or AWS Cloud Map do the job.`),
fig("Gossip: news without a boss","Node 1 notices that node 9 is dead",`
a 0,1 Node 1 | knows it | r
b 1,0:1 Node 4 | round 1 | a
c 1,2:1 Node 7 | round 1 | a
d 2,0:2 Nodes 2, 5, 8 | round 2 | g
e 2,2:2 Nodes 3, 6 | round 2 | g
f 3,1 Everyone knows | after a few rounds | t
a>b 1
a>c 1
b>d 2 | g
c>e 2 | g
d>f 3 | t
e>f 3 | t
1. Every second, each node tells a few random others what it knows.
2. They pass it on. The number grows in each round, like a rumour.
3. 1,000 nodes need only about 10 rounds (2 × 2 × … ten times = 1,024). Nobody is in charge, so nobody can fail. Cassandra and Consul work like this, and so does Redis Cluster.`),
code("Cursor instead of page numbers","sql",`-- Page 5,000 with OFFSET: reads 100,000 rows and throws them away
SELECT * FROM posts ORDER BY created DESC, id DESC LIMIT 20 OFFSET 99980;

-- Cursor: jumps straight to the place through the index
SELECT * FROM posts
WHERE (created, id) < ('2026-12-18 09:14:03', 88123)   -- the last one on the previous page
ORDER BY created DESC, id DESC LIMIT 20;
-- Answer to the client: { "items": [...], "next": "MjAyNi0xMi0xOFQw..." }`),
fig("Who are you? Login in a distributed system","One entrance, many services",`
u 0,0 User | logs in once | b
i 1,0 Identity service | issues a token, 15 min | v
g 1,1 API gateway | checks signature, limits | a
o 2,1 Orders | may Ana see order 7? | t
p 3,1 Payments | mTLS: only Orders may call | t
r 2,0 Revoked list | in Redis | r
u>i 1 | v
u>g 2
g>r 3 | r
g>o 4 | t
o>p 5 | t
1. The password goes to only one place. Back comes a short-lived access token (JWT) and a refresh token.
2. Every request carries the token.
3. The gateway checks it without asking anyone, because it's signed. If you need to block at once, you also check a short list.
4. The service itself checks whether this user may see <b>this</b> order. The gateway can't know that.
5. Services prove their identity to each other too. The network alone isn't proof.`)
);
mod("messaging","msg",{id:"patterns",title:"CQRS, event sourcing, backpressure and streams",short:"Data flow patterns",blurb:"Separate reading from writing, store events, slow down politely and calculate live.",
lede:"These patterns solve real problems, and they cost real complexity. In an interview, it's impressive to know them, and more impressive to say when you <b>wouldn't</b> use them.",
tags:["CQRS","event sourcing","backpressure","dead letter","stream processing","hedged requests"],
analogy:{icon:"🏦",t:"The bank statement",p:"Your bank doesn't store only \"balance: 240\". It stores every movement, and the balance is the sum. That's <b>event sourcing</b>. For the app, it keeps a ready-calculated balance next to it. That's <b>CQRS</b>: one place for writing, one for reading."},
remember:["CQRS: separate models for writing and reading. Event sourcing: the events are the truth. Each works without the other.","Every queue needs a limit, a plan for when it's full, and a dead letter queue.","The slowest 1% often decide what users feel."],
traps:["Event sourcing for everything. Changing old events and deleting personal data become hard.","Queues without a limit. They don't solve overload, they hide it until memory is full."],
qc:[{q:"Messages arrive faster than they're processed, for hours. What does an unlimited queue do?",o:["Solves the problem","Delays it: waiting times grow until something breaks","Deletes duplicates","Speeds up the consumers"],a:1,e:"You need backpressure: slow down, reject, or add more workers."},{q:"After writing, the user doesn't see their new order in the list for half a second. Which pattern is typically the cause?",o:["CQRS with a read model that's updated with a delay","Sharding","gRPC","A CDN"],a:0,e:"Solve it by showing the order directly from the answer to the write, or by reading your own writes from the write side."}]},`
CQRS: One model for writing and another for reading.
Event sourcing: Store every change as an event. The state is the sum of all events.
Projection: A read table calculated from events.
Backpressure: "Slower, please!" The receiver slows down the sender.
Dead letter queue: A place for messages that failed several times.
Hedged request: After a short wait, ask a second server and take the faster answer.
Stream processing: Calculating while data arrives, not at night.`,
fig("Event sourcing with CQRS","A bank account",`
c 0,0 Command | withdraw 30 | b
w 1,0 Write side | checks: enough money? | a
e 2,0 Event store | +100, −30, +20 … | v
p 3,0 Projection | calculates along | g
r 3,1 Read table | account 7: 240 | t
q 2,1 Question | my balance? | b
s 1,1 Snapshot | every 1,000 events | x
n 4,0 New evaluation | from all old events | t
c>w 1
w>e 2 | v
e>p 3 | v
p>r 3 | g
q>r 4 | t
e-s 5 | w
p>n 6 | t
1. A command is a wish. It can be refused.
2. If it's allowed, an <b>event</b> is added. It's never changed again.
3. A projection listens and updates a table made exactly for this question.
4. Reading is simple and fast, perhaps a few milliseconds behind.
5. So that you don't have to add up a million events, you store an intermediate state now and then.
6. The great advantage: you can answer questions tomorrow that nobody thought of today. And you know exactly how everything came about.`),
fig("What to do when too much arrives?","1,000 per second come in, 600 can be done",`
p 0,0 Producer | 1,000/s | b
q 1,0 Queue | limit: 60,000 | g
w 2,0 Workers | 600/s | t
f 1,1 Full after 150 s | then what? | r
a 0,2 Slow down | 429, window closed | b
b 1,2 Drop | the oldest, the unimportant | x
c 2,2 More workers | scale by queue length | t
d 3,0 Failed 5 times | dead letter queue | r
p>q 1
q>w 1
q>f 2 | r
f>a 3 | b
f>b 3
f>c 3 | t
w>d 4 | r
1. 400 too many each second.
2. 60,000 ÷ 400 = <b>150 seconds</b>, and the queue is full. It's only a buffer for short peaks.
3. Then you must decide, preferably beforehand: slow down the sender (<b>backpressure</b>), drop something, or add workers. For 1,000/s you need at least 1,000 ÷ 600 = 1.7 times as many.
4. A message that always fails must not block the rest. It goes to the side, and someone looks at it.`),
fig("The slowest 1%","One page asks 100 servers",`
a 0,0 1 server | 1% slower than 1 s | b
b 1,0 100 servers at once | wait for all | g
c 2,0 63% of pages | are slower than 1 s | r
d 3,0 Hedged request | second question after 50 ms | t
a>b 1
b>c 2 | r
c>d 3 | t
1. Each single server is fast in 99% of cases.
2. The chance that all 100 are fast: 0.99 to the power of 100 = 37%. So 63% of pages are slow!
3. Remedy: if there's no answer after the usual 95% time, ask a second copy and take the faster answer. That costs about 5% more requests. Only for requests you can safely repeat.`),
table(["Pattern","Use it when","Leave it if"],["CQRS","Reading and writing are very different, or 1,000 times as much is read","A simple table with an index is enough"],["Event sourcing","The history counts: money, stock, audits","You only need the current state"],["Saga","A process over several services","One database transaction is enough"],["Stream processing","The answer is needed within seconds","A nightly report is enough"],["Hedged requests","Many partial answers, extremely variable times","The servers are already overloaded"])
);
mod("feed","scale",{id:"morecases",title:"More case studies: autocomplete, chat, web crawler, two regions",short:"More case studies",blurb:"Four classic interview questions, solved step by step with numbers.",
lede:"Always the same path: what should it do, how much of it, the simplest design that works, then the one or two hard places. Try each one yourself for ten minutes before you read the solution.",
tags:["autocomplete","trie","chat","crawler","multi-region"],
analogy:{icon:"♟️",t:"Chess openings",p:"Nobody invents a chess opening at the board. You learn a few, understand <b>why</b> they're good, and vary them. With system design, it's the same: six or seven case studies contain almost all the building blocks."},
remember:["Autocomplete: calculate beforehand, keep it in memory.","Chat: who is connected to which server? That's the real question.","Two regions that both write: decide beforehand who wins."],
traps:["Starting with the solution instead of the questions.","Naming technologies without saying why."],
qc:[{q:"Why does autocomplete store the ten best suggestions at each node?",o:["To save memory","So that nothing has to be searched while typing","For encryption","Because of CAP"],a:1,e:"The answer must be there within about 100 ms, for each letter."},{q:"What stops a crawler from visiting the same page a billion times?",o:["A Bloom filter or a list of URLs already seen","A faster network","WebSockets","A second region"],a:0,e:"The filter says \"certainly new\" or \"probably known\", with very little memory."}]},`
Trie: A tree of letters. Each path is the beginning of a word.
Presence: Who's online right now?
Frontier: The crawler's list of pages still to be visited.
Politeness: Not asking one website too often.
Home region: The region where a user's data is written.`,
fig("Autocomplete","Suggestions while typing, 100 ms",`
u 0,0 Types "la" | each letter a request | b
c 1,0 Cache, CDN | "la" is the same for all | g
t 2,0 Trie in memory | divided by first letters | a
n 3,0 Node "la" | lamp, laptop, ladder … | t
l 0,1 Searches | 1 in 100 is logged | x
s 1,1 Count, hourly | stream or batch | v
b 2,1 Build a new trie | then exchange it | v
u>c 1
c>t 2
t>n 3 | t
l>s 4 | v
s>b 4 | v
b>t 5 | v
1. 10 million users × 10 searches × 6 letters = 600 million requests a day. ÷ 86,400 = about <b>7,000 per second</b>, more in peaks.
2. Short beginnings are asked for constantly. The cache catches most of them.
3. The ten best are already at the node. Nothing is calculated.
4. Meanwhile, you count what people really search for. A sample is enough.
5. A new tree is built on the side and exchanged in one go. Filter out insults and personal data.`),
fig("Chat like WhatsApp","Ana writes to Ben",`
a 0,0 Ana | WebSocket | b
s1 1,0 Chat server 12 | holds 50,000 lines | a
d 2,0 Message store | by chat, ordered | v
r 1,1 Who is where? | Ben → server 31 | r
s2 2,1 Chat server 31 | | a
b 3,1 Ben | ✓✓ received | t
p 3,0 Ben offline | push notification | g
a>s1 1
s1>d 2 | v
s1>r 3 | r
r>s2 4
s2>b 4 | t
d>p 5 | g
1. The line stays open. 100 million users online ÷ 50,000 = <b>2,000 servers</b>.
2. Save first, then deliver. Only now does Ana see the first tick. Key: chat ID plus rising number, so that the order is right.
3. A table in fast memory knows where Ben is connected.
4. Server 31 delivers, and Ben's app confirms: second tick. Twice is possible, so the app throws away known IDs.
5. If Ben is offline, the message waits, and a push notification goes out. For large groups, don't copy to each member: let them fetch it.`),
fig("A web crawler","1 billion pages a month",`
f 0,0 Frontier | URLs, sorted by importance | b
p 1,0 One queue per website | at most 1 per second | g
d 2,0 Fetch | 400 pages/s | a
s 3,0 Storage | 100 TB a month | v
x 2,1 Find links | | t
b 1,1 Already seen? | Bloom filter | r
h 3,1 Same content? | hash | r
f>p 1
p>d 2
d>s 3 | v
d>x 4 | t
x>b 5 | t
b>f 5 new | t
s-h 6 | w
1. Begin with a few known pages.
2. <b>Politeness</b>: respect robots.txt, and one queue per website so that you don't overload anyone.
3. 1 billion ÷ 2.6 million seconds = about <b>400 per second</b>. × 100 KB = 100 TB a month.
4. Every page contains new links.
5. Have I seen this before? A Bloom filter for 1 billion URLs with 1% error needs only about 1.2 GB.
6. Many pages are the same under different addresses. A hash of the content finds that. Beware of traps: calendars with endless "next month".`),
fig("Two regions, both active","Users in Europe and America",`
g 1,0 Route by location | DNS or anycast | g
e 0,1 Europe | app + database | t
u 2,1 America | app + database | v
x 1,1 Copy with a delay | about 90 ms | x
h 0,2 Ana: home region Europe | writing only there | t
k 2,2 Ana travels | reads here, writes to Europe | b
f 1,2 Europe fails | America takes over Ana | r
g>e 1 | t
g>u 1 | v
e-x 2 | w
x-u 2 | w
e-h 3 | w
u-k 4 | w
h>f 5 | r
1. Everyone is sent to the nearest region.
2. Copying across the ocean takes time. Waiting for each write would make everything slow (CAP and PACELC, in practice).
3. The simplest solution: each user has a <b>home region</b>. Only there is their data written. No conflicts.
4. On a journey, reading is fast and writing a little slower.
5. If Europe fails, the home regions are moved. What was confirmed in the last moment may be missing: agree on that with the business beforehand. Alternatives: last write wins (loses data), CRDTs (for counters and lists), or a database such as Spanner (pays with time).`)
);
ask("scale","A gRPC service has 10 copies, but one gets all the load. The load balancer works at layer 4. Why?",["gRPC keeps one connection open, and layer 4 divides only connections","gRPC is broken","DNS is too slow","The copies are too large"],0,"Use a layer 7 balancer, client-side balancing or a service mesh: they divide individual requests.");
ask("async","A message keeps crashing the consumer, and the queue stands still. What was missing?",["A dead letter queue after a few tries","A faster network","A larger message","CQRS"],0,"Such a message is called a poison message. Put it aside and go on.");
ask("data","Which statement about event sourcing is right?",["The events are the truth, and the current state is calculated from them","It always needs Kafka","It makes deleting easy","It replaces backups"],0,"Kafka is possible but not necessary. Deleting personal data is even harder: often you encrypt it and throw away the key.");
ask("case","A page asks 50 services, and each is slow in 1% of cases. How many pages are slow?",["1%","About 39%","50%","0.02%"],1,"1 − 0.99⁵⁰ = 39%. That's why tail latency matters so much.");
lab({title:"Hands-on lab: build the building blocks",blurb:"Write a load balancer, a cache, a limiter and a queue yourself, and overload them.",lede:"You understand a token bucket when you've written one. Each of these exercises takes 30 to 90 minutes, in the language you like best.",
remember:["Draw, calculate, build, overload, explain. In this order."],traps:["Only reading solutions. Sit in front of an empty sheet first."],
qc:[{q:"What should you do first in a design interview?",o:["Draw Kafka","Clarify the questions: what should it do, for how many, how fast?","Choose a database","Mention microservices"],a:1,e:"Two to five minutes of questions save you from solving the wrong problem."}]},
[["Start three small web servers on ports 8001–8003 and put nginx in front","Answers alternate","Load balancing"],["Stop one","A short hiccup, then only two","Health checks"],["Write a token bucket with 5 per second, and send 50 requests","Around 5 get through at once, the rest get 429","Rate limiting"],["Put Redis in front of a slow function (<code>sleep 1</code>)","1 s, then 2 ms","Cache-aside"],["Delete the key and send 100 requests at the same time","The function runs up to 100 times","Cache stampede. Now build in a lock"],["Write consistent hashing with 4 nodes, remove one, count what moved","About 25% instead of 75%","Why ring instead of modulo"],["Build a queue with Redis Streams, and kill a worker in the middle","The message comes again","At least once, idempotence"],["Let one message always fail","It ends up in the dead letter queue after 5 tries","Poison messages"],["Measure p50 and p99 with <code>hey</code> or <code>k6</code> while the load rises","p99 explodes long before p50","Little's law, saturation"],["Explain the URL shortener to someone in 35 minutes and record it","You'll hear where you hesitate","The interview"]]);
