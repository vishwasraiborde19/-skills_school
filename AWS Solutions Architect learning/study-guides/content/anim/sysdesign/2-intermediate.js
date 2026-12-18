// ===== INTERMEDIATE =====
into("apis",
anim("How does news get into the browser?","Four ways, the same message",`
box b 0,1.2,2.8 Browser | | b
box s 8.8,1.2,3 Server | | t
box w 4,0.2,3.6 Connection | | x
box k 4,2.4,3.6 Requests per minute | 0 | x
note n 0,3.8,11.9 Your parcel is on its way. The website should show it at once | | x
# Ask again and again | Every 5 seconds: anything new? No. Anything new? No.
w: polling | g
b>s new? | x
s>b no | x
b>s new? | x
s>b no | x
k: 12 per user | r
n: | r | | With 10,000 users, 2,000 a second, almost all for nothing
# Ask and wait | The server holds the question back until there's something. That's <b>long polling</b>.
n: | g | | Far fewer questions, and the news arrives at once
w: long polling | g
b>s new? | b
s: waits, up to 30 s | g
...
s>b yes: on its way | t
k: 2 to 3 per user | g
# Let it flow | The browser asks once, and the answer never ends. <b>Server-sent events</b>.
s: . | t
s: keeps sending | t
w: SSE, one direction | t
b>s subscribe | b
s>b on its way | t
s>b 3 stops away | t
k: 1 | t
n: | t | | Enough for news, prices, and AI text that appears word by word
# In both directions | A permanently open line. <b>WebSocket</b>: for chat, games, editing together.
w: WebSocket | a
b>s hello | b
&s>b hello | t
k: 1 line, always open | g
n: | g | | Price: the server must remember who's connected to it
# Which one? | Take the simplest one that's enough.
n: | t | | Rarely new: polling. Only the server talks: SSE. Both talk: WebSocket
`),
anim("Page 5,000","Why page numbers get slow and wrong",`
box u 0,0.4,2.6 App | page 1 | b
disk d 8.6,0.4,3.2 posts | 2 million | v
box r 4,0.4,3.2 Rows read | | x
box a 0,2.1,2.8 post 100 | | x
box b 3,2.1,2.8 post 99 | | x
box c 6,2.1,2.8 post 98 | | x
box e 9,2.1,2.8 post 97 | | x
note n 0,3.6,11.9 A list, 20 at a time | | x
# With page numbers | OFFSET means: read that many and throw them away.
u>d OFFSET 0 | b
r: 20 | t
u: page 5,000 | r
u>d OFFSET 99,980 | r
r: 100,000 for 20 | r
n: | r | | The further back, the slower
# And wrong | You've read 100 and 99. Meanwhile, somebody writes a new post.
r: 2 | x
a: seen | t
b: seen | t
u: page 2 | b
n: | x | | Page size 2, for this example
# Everything moves up by one | On page 2, you now see 99 a second time.
a: new | g | | post 101
b: seen | x | | post 100
c: again! | r | | post 99
e: | x | | post 98
n: | r | | The same post twice, or one skipped if something was deleted
# With a bookmark | The app says: after post 99, please. That's called a <b>cursor</b>.
u: after 99 | t
u>d id < 99 | t
a: . | x | | post 101
b: . | x | | post 100
c: last one seen | t | | post 99
e: next | t | | post 98
r: 20, always | t
n: | t | | Always equally fast, nothing twice. The price: no jump to page 5,000
`),
anim("Who's behind the door?","Service discovery and the long line",`
box o 0,1.4,2.4 Orders | asks for "stock" | b
box r 4.4,0.1,3 Register | | v
box a 9,0.2,2.8 stock 1 | 10.0.1.5 | t
box b 9,1.4,2.8 stock 2 | 10.0.1.9 | t
box? c 9,2.6,2.8 stock 3 | 10.0.1.12 | t
note n 0,4,11.9 Services come and go, and their addresses change every day | | x
# Everyone registers | When starting, and then every few seconds: I'm still here.
a>r here | t
b>r here | t
r: stock = .5, .9 | v
# Ask for the name | Nobody writes an address into the code.
o>r where's "stock"? | b
r>o .5 and .9 | v
o>a | b
o>b | b
# One dies, a new one comes | No sign of life for 10 seconds: out. The new one introduces itself.
a: dead | r
+c
c>r here | t
r: stock = .9, .12 | v
o>c | b
n: | t | | In Kubernetes, that's built in: http://stock is enough
# A trap with gRPC | It opens one line and keeps it open. All requests go through it.
o>b*4 one line | r
b: 100% | r
c: 0% | x
n: | r | | A simple load balancer (layer 4) divides lines, not requests
# The cure | Divide every single request: layer 7, or let the caller choose.
o>b | t
&o>c | t
b: 50% | t
c: 50% | t
n: | t | | One more reason why people use a service mesh
`),
anim("One entrance","What an API gateway does, and what it can't",`
box u 0,1.4,2.2 App | token: Ana | b
box g 3.6,1.4,2.6 API gateway | | v
box o 8,0.2,2.4 Orders | | t
box p 8,1.4,2.4 Payments | | t
box s 8,2.6,2.4 Stock | | t
note n 0,4,11.9 Three services, one app. Who checks the login? | | x
# Without an entrance | Each service has to do everything itself: check the login, count, write logs. Three times, with three mistakes.
u>o | r
&u>s | r
o: checks login | g
p: checks login | g
s: forgot it! | r
n: | r | | One door is enough for a burglar
# One entrance | The gateway checks the signature of the token, counts the requests, and knows the way.
n: | v | | Login, limits and routing in one place
o: . | t
o: | t
s: private | t
p: private | t
o: private | t
u>g GET /orders/7 | b
g: token ok, 12 of 100 | v
g>o Ana wants 7 | t
# What it can't know | Does order 7 belong to Ana? Only the orders service knows that.
u>g GET /orders/8 | b
g: token ok | v
g>o Ana wants 8 | t
o: 8 belongs to Ben | r
o>u 403 | r
n: | r | | If this check is missing, Ana reads Ben's orders. One of the most common holes
# Don't make it too clever | If the business logic moves in here, everybody waits for one team.
g: only login, limits, routes | t
o: checks owners | t
n: | t | | Outside: one entrance. Inside: every service checks what only it can know
`));

into("messaging",
anim("Don't make anyone wait","Before and after the queue",`
box u 0,1.2,2.2 Ana | buys a lamp | b
box o 3.4,1.2,2.4 Order service | | t
box? q 6.8,1.2,2 Queue | | v
box m 9.8,0.1,2.1 Mail | 2 s | x
box i 9.8,1.2,2.1 Invoice | 3 s | x
box s 9.8,2.3,2.1 Statistics | 1 s | x
box t 0,3.5,11.9 Ana waits | 0 s | b | 0
note n 0,4.9,11.9 One order, and four things have to be done | | x
# One after another | Save, mail, invoice, statistics. Only then "thank you".
u>o | b
o>m | a
o>i | a
o>s | a
t: 6.2 s | r | 100
n: | r | | And if the mail server is down, the order fails
# What has to be now? | Only saving. The rest may be a few seconds later.
n: | b | | Ask for each step: does Ana need it in order to go on?
o: save: 0.2 s | t
m: later | g
i: later | g
s: later | g
# A note in the queue | Ana gets her answer at once.
+q
u>o | b
o>q order 7 | v
o>u thank you! | t
t: 0.2 s | t | 4
n: | t | | 30 times faster, and nothing works faster than before
# Meanwhile, in the background | Everybody takes their own copy and works at their own speed.
n: | t | | Each has its own copy of the message
q>m | v
&q>i | v
&q>s | v
m: sent | t
i: done | t
s: counted | t
# The mail server is down | The note waits. After an hour, the mail goes out.
m: down | r
q: 1 waiting | g
u: doesn't notice | t
n: | t | | The queue separates the two: in time, and when there are faults
`),
anim("The message that came twice","At least once, and idempotent",`
box q 0,1,2.6 Queue | pay 30 $, id 7 | v
box w 4.6,1,2.6 Worker | | t
disk d 9.2,1,2.7 Account | 100 $ | g
box? l 4.6,2.6,2.6 Seen | | b
note n 0,4.1,11.9 A worker takes a message, does the work and confirms it | | x
# The normal case | Take, work, confirm. Only after that does the queue delete it.
q>w 7 | v
w>d - 30 | t
d: 70 $ | t
w>q done | t
# Crash before the confirmation | The money has been booked. But the "done" never arrives.
d: 100 $ | g
q>w 7 | v
w>d - 30 | t
d: 70 $ | t
w/q done
w: crashed | r
# So it comes again | The queue must assume that nothing has happened. A new worker takes over.
w: new worker | t
q>w 7, again | r
w>d - 30 | r
d: 40 $ | r
n: | r | | Paid twice. The queue has done everything right
# Remember what's done | Every message has a number. The booking and the number are saved <b>in one go</b>.
+l
d: 70 $ | t
l: 7 | b
q>w 7, again | v
w>l 7? | b
l>w known | b
w: does nothing | t
w>q done | t
n: | t | | Idempotent: doing it twice has the same effect as doing it once
# Exactly once? | Nearly nobody promises that for the whole way. "At least once" plus idempotent is how it's really done.
n: | t | | Assume everywhere: each message can come twice
`),
anim("Saved but not said","The transactional outbox",`
box o 0,1.2,2.6 Order service | | t
disk d 4.4,0.2,3 orders | | v
disk? x 4.4,2.4,3 outbox | same database | g
box? r 8.2,2.4,1.8 Relay | | b
box k 9.4,0.2,2.5 Kafka | | a
note n 0,4,11.9 Two things have to happen: save the order, and tell everybody | | x
# First save, then tell | Between the two, the program crashes.
o>d order 7 | t
d: order 7 | t
o: crashed | r
o/k
n: | r | | Order saved, nobody knows about it. The lamp is never sent
# The other way round? | First tell, then save. If saving fails, a lamp is sent that nobody has ordered.
o: . | t
o>k order 7 | a
k: order 7 | r
o/d
d: empty | r
n: | r | | Two systems can't be changed at the same moment
# Both into one database | The order and the message as two rows in <b>one transaction</b>. Both or neither.
k: . | a
k: nothing yet | a
+x
o>d order 7 | t
&o>x "order 7 placed" | g
d: order 7 | t
x: 1 to send | g
n: | t | | The database has been able to do that for fifty years
# Somebody carries them over | A small program reads the outbox and sends them. If it crashes, it sends again.
+r
x>r | g
r>k order 7 | a
k: order 7 | t
x: sent | t
n: | t | | It can come twice. But never not at all. That's why the receivers are idempotent
`),
anim("Post box or diary?","Queue and log",`
zone q 0,0.2,5.6,3.4 Queue (SQS, RabbitMQ) | | v
box m1 0.4,0.9,1.5 1 | | v
box m2 2,0.9,1.5 2 | | v
box m3 3.6,0.9,1.5 3 | | v
box w 0.4,2.3,4.7 Workers | | t
zone k 6.3,0.2,5.6,3.4 Log (Kafka) | | a
box l1 6.7,0.9,1.5 1 | | a
box l2 8.3,0.9,1.5 2 | | a
box l3 9.9,0.9,1.5 3 | | a
box c1 6.7,2.3,2.3 Mail | at 0 | t
box c2 9.1,2.3,2.4 Statistics | at 0 | b
note n 0,4,11.9 Three messages. What happens to them after reading? | | x
# The post box | Whoever takes a message has it. When it's done, it's gone.
m1>w | v
-m1
m2>w | v
-m2
w: 2 done | t
n: | v | | Ideal for tasks: each one exactly one worker
# The diary | Everything is written one after another and stays there. Each reader has a bookmark.
l1>c1 | a
c1: at 1 | t
l2>c1 | a
c1: at 2 | t
l1>c2 | a
c2: at 1 | b
n: | a | | Both read the same thing, each at their own speed
# Once more from the beginning | Statistics had an error. Put the bookmark back to 0 and calculate again.
c2: back to 0 | g
l1>c2 | a
l2>c2 | a
l3>c2 | a
c2: at 3 | t
n: | t | | With the post box, that's impossible. The letters are gone
# When which? | Work to be done: queue. Events that several people are interested in, or that you want to read again: log.
w: tasks | t
n: | t | | Resize a picture: queue. "Order placed": log
`),
anim("Order in the queue","Why order only exists per key",`
box p 0,1.3,2.6 Orders | 7: placed, paid, sent | b
zone a 4,0.1,4.4,1.4 Lane 1 | | a
zone b 4,1.8,4.4,1.4 Lane 2 | | a
box? x 4.3,0.6,1.8 7 placed | | t
box? y 4.3,2.3,1.8 7 paid | | t
box? z 6.3,0.6,1.8 7 sent | | t
box c 9.4,0.5,2.5 Worker A | | v
box d 9.4,2.2,2.5 Worker B | | v
note n 0,3.9,11.9 Two lanes, so that twice as much gets through | | x
# Spread at random | "Placed" in lane 1, "paid" in lane 2, "sent" in lane 1 again.
+x y z
p>x | b
&p>y | b
# Worker A is faster | It's already sending the parcel. Worker B is still checking the payment.
x>c | v
z>c | v
c: sent! | r
d: still checking payment | g
n: | r | | Sent before it was paid for. The order between two lanes isn't guaranteed
# The same key, the same lane | The order number decides. Everything about 7 goes into lane 1.
-y z
c: . | v
c: worker A | v
d: worker B | v
x: | t | | 7: all three
p>x key: 7 | t
x>c | v
c: placed, paid, sent | t
n: | t | | Within a lane, everything stays in order
# Others in parallel | Order 8 goes into lane 2. Nobody has to wait for the other one.
+y
y: | t | | 8: all three
p>y key: 8 | t
y>d | v
d: placed, paid, sent | t
n: | t | | Ask: between which things does the order have to be right? Take that as the key
`));

mod("messaging","fund",{id:"services",title:"Monolith or microservices: how do you divide a system?",short:"Monolith or services",blurb:"When splitting helps, when it hurts, and how a process runs over several services.",
lede:"Splitting a program into many small services is <b>not a goal</b>, but a means. It helps when many teams get in each other's way. It costs a network between things that used to be a simple function call. Here you see both, and how an order works when three services are involved.",
tags:["modular monolith","bounded context","saga","compensation","distributed monolith","strangler fig"],
analogy:{icon:"🏬",t:"Department store or high street",p:"In a <b>department store</b> (monolith), everything is under one roof: one till, short distances, but one renovation closes everything. On a <b>high street</b> (services), every shop opens and renovates when it wants. But you pay in each one separately, and it rains between them."},
remember:["Start with one program, with clear rooms inside (modular monolith).","Each service has its own database. Nobody reaches into somebody else's.","Over several services, there's no common transaction, but a saga with steps back."],
traps:["Services that can only be rolled out together. You've got all the costs and none of the benefits.","Splitting by layers (website, logic, data) instead of by tasks (orders, stock, payment)."],
qc:[{q:"What's the best reason for separate services?",o:["It's modern","Several teams want to work and release independently of each other","It's faster","It's cheaper"],a:1,e:"The main reason is organisation. Technically, calls over the network are slower and more error-prone."},{q:"Step 3 of a saga fails. What happens?",o:["A rollback of the database","Steps 2 and 1 are undone by counter-steps","Everything stays as it is","The saga begins again"],a:1,e:"Compensation: book the money back, release the stock. That's a new action, not a rollback."}]},`
Monolith: One program that contains everything and is rolled out as a whole.
Modular monolith: One program with strict rooms inside. Each room has its own tables and a fixed door.
Microservice: A small program of its own for one task, with its own data.
Bounded context: A part of the business with its own language. "Customer" means something different in sales and in support.
Saga: A process over several services, with a counter-step for every step.
Compensation: The counter-step, for example booking money back.
Strangler fig: Replacing an old system piece by piece while it's running.`,
{h:"Watch it happen"},
anim("One program, forty people","When it gets tight",`
zone m 0,0.2,7.6,3.2 One program | | x
box a 0.4,0.9,2.2 Orders | team 1 | b
box b 2.8,0.9,2.2 Stock | team 2 | t
box c 5.2,0.9,2.2 Payment | team 3 | v
disk d 0.4,2.2,7 One database | | g
box r 8.6,0.9,3.3 Release | once a day | t
note n 0,3.8,11.9 With five people, it was wonderful | | x
# Why it's good | A call from orders to stock is a function: a millionth of a second, and it never gets lost.
a>b | b
b>c | t
n: | t | | One transaction over everything, one log, one test. Don't underestimate that
# Forty people | Team 3 has an error. So nobody can release, team 1 and 2 have to wait too.
c: error | r
a: waits | g
b: waits | g
r: blocked for 3 days | r
n: | r | | The problem isn't the computer, it's the waiting for each other
# And everybody reaches everywhere | Payment reads straight from the stock tables. Stock renames a column.
c>d stock table | r
b: column renamed | g
c: broken | r
n: | r | | Nobody knows who depends on whom
# First: rooms with doors | Still one program. But each room has its own tables, and you knock at the door.
a: own tables | t
b: own tables | t
c: own tables | t
d: three areas | t
r: once a day | t
n: | t | | The modular monolith. For many companies, that's the final destination
`),
anim("Pull one piece out","The strangler fig",`
box u 0,1.2,2.2 Customers | | b
box g 3.2,1.2,2.4 Switch | all to the old one | v
box o 7.4,0.1,4.4 Old program | orders, stock, payment | x
box? n1 7.4,2.3,2.1 Payment | new | t
box? n2 9.7,2.3,2.1 Stock | new | t
note n 0,4,11.9 An old system that nobody may switch off | | x
# Don't rewrite everything | "We'll build it new, in two years." Meanwhile the old one changes, and nobody ever catches up.
u>g | b
g>o | v
n: | r | | The big rewrite is one of the most expensive mistakes there is
# A switch in front | At first, it does nothing: everything goes to the old one, as before.
n: | v | | Nothing changes for the customers
g: in front of everything | v
u>g | b
g>o | v
# The first piece | Payment as a service of its own. First for 1% of the customers.
+n1
g: payment: 1% new | g
g>n1 | t
g>o | v
n1: 1% | g
n: | t | | If it goes wrong: turn the switch back, done in a second
# All of it | And in the old one, the piece is removed.
n: | t | | And payment can now be released on its own
g: payment: new | t
g>n1 | t
n1: 100% | t
o: orders, stock | x
# Piece by piece | After a year, there's little left of the old one. Like a tree that a fig has grown around.
+n2
g>n2 | t
n2: 100% | t
o: orders | x
n: | t | | You can stop at any time. Perhaps the rest may simply stay as it is
`),
anim("One order, three services","A saga with a way back",`
box o 0,1.2,2.4 Order | | b
box a 4,0.1,2.8 1 Stock | 5 lamps | t
box b 4,1.2,2.8 2 Payment | 100 $ | t
box c 4,2.3,2.8 3 Shipping | | t
box s 8.6,1.2,3.3 State of the saga | new | v
note n 0,3.7,11.9 Three databases. There's no common transaction | | x
# Step by step | Each service does its part and saves it for good.
o>a reserve | b
a: 4 lamps | t
s: reserved | v
o>b take 30 $ | b
b: 70 $ | t
s: paid | v
# Step 3 fails | The address doesn't exist. But stock and money have already been booked.
o>c send | b
c: address wrong | r
s: shipping failed | r
n: | r | | Nobody can simply say "undo"
# Backwards | For each step, there's a counter-step. They run in the opposite order.
o>b give 30 $ back | g
b: 100 $ | t
o>a release | g
a: 5 lamps | t
s: cancelled | t
n: | t | | The statement shows both: - 30 and + 30. Nothing is wiped away
# Who remembers where we are? | The state is in a database. If the order service crashes after step 2, it carries on from there.
o: crashed | r
o: carries on at step 3 | t
s: saved after each step | t
n: | t | | Tools for it: Temporal, AWS Step Functions
# What customers see in between | For a moment, the money is gone and no parcel is on its way. So show it honestly.
o: "being processed" | b
n: | g | | And steps that can't be taken back (sending the parcel) come last
`),
anim("The worst of both worlds","The distributed monolith",`
box u 0,1.2,1.8 Customer | | b
box a 2.6,1.2,2 Orders | 99.9% | t
box b 5,1.2,2 Stock | 99.9% | t
box c 7.4,1.2,2 Prices | 99.9% | t
box d 9.8,1.2,2 Customers | 99.9% | t
box t 0,2.7,11.9 Answer | | x | 0
note n 0,4.1,11.9 Split up into four services, but each one waits for the next | | x
# A chain of calls | Each one adds its time, and the network does too.
u>a | b
a>b | b
b>c | b
c>d | b
t: 4 x 50 ms = 200 ms | g | 40
n: | g | | It used to be one function call
# One is down, all are down | All four must work at the same time: 0.999 x 0.999 x 0.999 x 0.999.
d: down | r
c: waits | r
b: waits | r
a: waits | r
t: 99.6% instead of 99.9% | r | 100
n: | r | | Four times as many failures as with one program
# And when releasing? | Orders needs a new field from stock, stock needs one from prices. All on the same evening.
t: released together | r | 100
a: release with b | r
b: release with c | r
c: release with a | r
d: . | t
d: up | t
n: | r | | All the disadvantages, not one advantage
# Keep a copy | Stock sends an event for every change. Orders keeps a small list of its own, and asks nobody.
b>a event: 4 lamps | t
a: knows the stock | t
b: independent | t
c: independent | t
u>a | b
t: 50 ms | t | 10
n: | t | | A few seconds old. That's nearly always good enough
# The test | Can a team release on a Tuesday morning without asking anyone? Then it's a service.
n: | t | | If not, it's a monolith with a network inside
`),
table(["","One program","Modular monolith","Services"],["Teams","1 to 2","up to about 10","many"],["Call","function, µs","function, µs","network, ms, can fail"],["Transaction","yes","yes, within a room","no: saga, outbox"],["Release","all together","all together","each on its own"],["Finding faults","one log","one log","tracing over all services"],["Good for","beginning","most","large organisations, very different loads"]),
cards(["How to cut","teal","By task: orders, stock, payment","What changes together stays together","One team, one or a few services","Look at the words people use"],["What you need first","gold","Automatic tests and releases","Logs, metrics, tracing in one place","Somebody on call for each service"],["Good candidates for the first piece","blue","Something with a very different load (pictures, search)","Something with special rules (payment)","Not: the heart of everything"])
);
ask("fund","Two \"microservices\" write to the same tables. What's the problem?",["None, that saves space","They're not independent: one changes a column, and the other breaks","The database gets too large","It's too fast"],1,"The database is then the secret door. Each service needs its own data and shares it only through its interface.");
ask("async","Why can't you simply roll back if a process runs over three services?",["Rollback is too slow","Each service has its own database and has already committed its part","Kafka forbids it","You can, with HTTP"],1,"That's why there's a compensating action for each step.");

into("reliability",
anim("The helpful avalanche","How retries make it worse",`
box u 0,1.2,2.4 1,000 users | 1,000/s | b
box a 4.4,1.2,2.6 Shop | | t
box p 9,1.2,2.8 Payment | can do 1,200/s | t
box l 0,2.7,11.9 Load on payment | 1,000/s | t | 25
note n 0,4.1,11.9 A small hiccup, and everybody means well | | x
# Two seconds of fault | Payment doesn't answer for a moment.
p: hiccup | r
u>a | b
a/p
# Everybody tries again | At once, three times. Out of 1,000 a second come 4,000.
a: retry x 3 | r
a>p*4 | r
l: 4,000/s | r | 100
p: overloaded | r
n: | r | | The hiccup has long been over. Now the retries are the fault
# It doesn't get up again | Every answer comes too late, so it's asked again. This can go on for hours.
u: presses reload | r
a>p*4 | r
n: | r | | Called a retry storm, or a metastable failure
# Cure 1: wait longer and longer | 1 s, 2 s, 4 s, 8 s. That's <b>exponential backoff</b>.
a: waits 1, 2, 4, 8 s | g
a>p*2 | g
l: waves of 1,000 | g | 60
n: | g | | Better. But now they all come at the same moment, in waves
# Cure 2: plus chance | Everybody waits a random time between 0 and the limit. That's <b>jitter</b>.
a: random, at most 3 times | t
a>p | t
p: recovers | t
l: 1,100/s | t | 28
u: 1,000/s | b
n: | t | | And a budget: at most 10% of all requests may be retries
`),
anim("The fuse","Circuit breaker",`
box a 0,1.2,2.6 Shop | | t
box f 4.6,1.2,2.8 Fuse | closed | t
box p 9.2,1.2,2.7 Recommendations | | t
box t 0,2.8,11.9 Page takes | 100 ms | t | 5
note n 0,4.2,11.9 On every product page: "Customers also bought …" | | x
# Closed: current flows | All questions get through. The fuse counts errors along the way.
a>f | t
f>p | t
p>a | t
# The other side gets stuck | Each page now waits for the time limit: two seconds.
p: hanging | r
a>f | t
f>p | r
t: 2,100 ms | r | 100
f: 5 of 10 wrong | g
n: | r | | The whole shop is slow because of something unimportant
# Open: it blows | From now on, the question isn't even asked. An immediate "no".
f: open, for 30 s | r
a/f
t: 100 ms | t | 5
n: | t | | The page comes without recommendations. Nobody misses them
# And the other side? | It gets peace to recover. That's the second purpose.
n: | g | | No questions for 30 seconds
p: recovering | g
...
# Half open: one try | After 30 seconds, a single request is let through.
f: half open | g
a>f | t
f>p 1 try | g
p: there again | t
p>a ok | t
f: closed | t
n: | t | | If it fails, 30 seconds more. If it works: all as before
# What instead? | Beforehand, think about what you show then: nothing, the bestsellers, or yesterday's list.
n: | t | | Giving up gracefully is called graceful degradation
`),
anim("Watertight compartments","Bulkheads",`
zone s 0,0.2,5.2,3 Server: 100 workers | | x
box a 0.4,0.9,4.4 Waiting for reports | 0 | x
box b 0.4,2,4.4 Orders | 20 of 100 | t
box r 8.2,0.9,3.6 Report service | | t
box o 8.2,2,3.6 Order database | | t
note n 0,3.7,11.9 One server, two kinds of work | | x
# Everyone shares | Each request takes a worker for as long as it lasts.
b>o | t
a>r | b
a: 5 of 100 | b
# Reports get slow | 60 seconds each. One worker after another is waiting there.
r: 60 s | r
a>r*4 | r
a: 100 of 100 | r
b: 0 left! | r
n: | r | | Nobody can order anymore, although the order database is perfectly fine
# Walls | 20 workers for reports, 80 for orders. Not one more.
r: 60 s | r
s: | t | | Two compartments
a: 20 of 20, full | g
b: 20 of 80 | t
b>o | t
n: | t | | Like a ship: one chamber fills with water, and it still floats
# Whoever doesn't fit in | Gets a no at once, instead of waiting forever.
a/r 503
n: | t | | The same idea: separate connection pools, queues, servers, even whole cells of customers
`),
anim("What are nines worth?","Availability in a row and side by side",`
box a 0,0.4,2.6 Web | 99.9% | t
box b 3.1,0.4,2.6 Program | 99.9% | t
box c 6.2,0.4,2.6 Database | 99.9% | t
box? d 6.2,1.7,2.6 Database 2 | 99.9% | t
box r 9.3,0.4,2.6 Together | ? | x
box y 0,3,11.9 Failure per year | | x | 0
note n 0,4.4,11.9 99.9% sounds like nearly always | | x
# One part | 0.1% of a year: 8 hours and 46 minutes.
!a
y: 8 h 46 min | g | 33
# Three in a row | All of them have to work. Multiply: 0.999 x 0.999 x 0.999.
a>b | b
b>c | b
r: 99.7% | r
y: 26 hours | r | 100
n: | r | | The longer the chain, the worse
# Two side by side | It's enough if one works. Both fail only with 0.001 x 0.001.
+d
b>d | b
c: 99.9% | t
r: 99.8% | g
y: 17.5 hours | g | 67
n: | t | | The pair has 99.9999%. Now the other two are the weak points
# Double everything | Each part twice, in different buildings.
a: 2 x | t
b: 2 x | t
c: 2 x | t
d: . | x
-d
r: 99.9997% | t
y: 1.6 minutes | t | 1
n: | g | | On paper. Only if they don't fail for the same reason
# The real reasons | A bad release, a wrong setting, an expired certificate. They hit both copies at once.
y: what really happens | g | 20
n: | t | | That's why step-by-step releases are worth as much as a second server
`));

mod("reliability","rel",{id:"limiter",title:"Rate limiting: who may ask how often?",short:"Rate limiting",blurb:"Token bucket, windows, counting across many servers, and saying no politely.",
lede:"One customer with a faulty script can bring down a service for everybody. A <b>rate limiter</b> is the doorman: so many per minute, then please wait. It's also one of the most popular interview questions, because it looks small and has interesting corners.",
tags:["token bucket","sliding window","429","Retry-After","Redis","load shedding"],
analogy:{icon:"🎟️",t:"Tokens for the carousel",p:"You get a <b>bucket with ten tokens</b>, and every second, somebody puts one in. Each ride costs one. If you've saved some up, you can ride several times in a row. If the bucket is empty, you wait. More than ten never fit in."},
remember:["Token bucket: allows short bursts, limits the average.","Answer 429 and say when it's worth trying again (Retry-After).","Counting and checking must be one step, otherwise two slip through at the same time."],
traps:["Fixed windows: at the edge, twice as many get through.","Limiting only by IP address. Behind one address there can be a whole university."],
qc:[{q:"A limit of 100 per minute with fixed windows. How many can get through within a few seconds at the worst moment?",o:["100","200","60","Unlimited"],a:1,e:"100 at the end of one minute and 100 at the beginning of the next."},{q:"Your limiter runs on 10 servers, each counting for itself, limit 100. What's the real limit?",o:["100","Up to 1,000","10","0"],a:1,e:"That's why the counter is in a shared place, or each server gets only a part of the limit."}]},`
Rate limit: How many requests somebody may make in a period of time.
Token bucket: A bucket that fills up steadily. Each request takes a token out.
Burst: Many requests in a short time.
Window: The period of time in which you count.
429: The HTTP answer "too many requests".
Load shedding: Turning away unimportant work when there's too much, so that the important work gets through.`,
{h:"Watch it happen"},
anim("The bucket with the tokens","Token bucket: 10 large, 1 per second",`
box b 0,0.4,5 Bucket | 10 tokens | t | 100
box f 0,1.9,5 Tap | + 1 per second | b
box u 6.4,0.4,2.4 Requests | | b
box s 9.6,0.4,2.3 Service | | t
note n 0,3.3,11.9 Each request needs a token | | x
# A click now and then | One token out, one second later there's a new one in.
u>b 1 | b
b: 9 tokens | t | 90
u>s | t
f>b | b
b: 10 tokens | t | 100
# A burst | The app starts and asks for 8 things at once. That's allowed.
u>b*4 8 at once | b
b: 2 tokens | g | 20
u>s*4 | t
n: | t | | Normal apps work in bursts. The bucket forgives that
# Too many | Three more. Two get through, the third doesn't.
u>b 3 | r
b: empty | r | 0
u/s 429
n: | r | | 429 Too Many Requests, Retry-After: 1
# Waiting helps | After 5 seconds, 5 tokens are back.
n: | t | | 5 seconds x 1 token
f>b | b
b: 5 tokens | t | 50
u>s | t
# How it's really built | Nobody puts tokens in. You store only two numbers: how many, and since when.
f: calculated when asked | t
b: 5, at 10:00:07 | t | 50
n: | t | | 3 seconds later: 5 + 3 = 8. Two numbers per customer, that's all
`),
anim("The gap at the full minute","Fixed and sliding windows",`
zone a 0,0.2,5.8,2 10:00 | | x
zone b 6.1,0.2,5.8,2 10:01 | | x
box x 3.4,0.9,2.1 10:00:59 | 0 | b
box y 6.4,0.9,2.1 10:01:00 | 0 | b
box r 0,2.7,11.9 Within two seconds | 0 | t | 0
note n 0,4.1,11.9 Limit: 100 per minute | | x
# Count per minute | At each full minute, the counter goes back to 0. Very simple, one number per customer.
x: 100 of 100 | g
r: 100 | t | 50
# The next second is a new minute | The counter is at 0 again. Another 100 get through.
y: 100 of 100 | r
r: 200 | r | 100
n: | r | | Twice the limit, completely by the rules
# Remember every single time | Look back exactly 60 seconds. Precise, but with 100 entries per customer.
a: | x | | 60 seconds ...
b: | x | | ... up to now
y: 0 of 100 | t
r: 100 | t | 50
n: | g | | With 10 million customers, that's a lot of memory
# The clever middle way | Two counters, and a weighting. 15 seconds into the new minute, 75% of the old one still counts.
x: last minute: 80 | v
y: this minute: 30 | v
r: 80 x 0.75 + 30 = 90 | t | 45
n: | t | | Nearly exact with only two numbers. The sliding window counter
`),
anim("Ten servers, one counter","Counting together without gaps",`
box u 0,1.2,2.2 Customer | limit 100 | b
box a 3.6,0.1,2.4 Server 1 | | t
box b 3.6,2.3,2.4 Server 2 | | t
disk? r 8.4,1.2,3.2 Redis | customer 7: 0 | g
note n 0,3.8,11.9 The load balancer spreads the requests | | x
# Each counts for itself | 100 here and 100 there. With ten servers: 1,000.
u>a | b
&u>b | b
a: 100 of 100 | g
b: 100 of 100 | g
n: | r | | The limit is ten times higher than you think
# One shared counter | Read, compare, add one, write back.
+r
r: customer 7: 99 | g
a>r read | t
&b>r read | t
a: 99, fine | r
b: 99, fine | r
a>r 100 | r
&b>r 100 | r
r: 100, really 101 | r
n: | r | | Both read 99. Both let one through. A race
# In one step | Redis adds and answers at once. Nobody can squeeze in between.
r: customer 7: 99 | g
a>r INCR | t
r>a 100: ok | t
b>r INCR | t
r>b 101: no | r
a: lets through | t
b: 429 | r
n: | t | | Atomic. For the token bucket: a small Lua script
# And if Redis is down? | Let everybody through, or nobody? For most: let through, and count roughly per server.
r: down | r
a: limit 10 each | g
b: limit 10 each | g
n: | t | | Fail open. But for login attempts, fail closed is better
`),
anim("Saying no to the right ones","Load shedding",`
box a 0,0.2,3 Pay | 200/s | t
box b 0,1.3,3 Show product | 700/s | b
box c 0,2.4,3 Recommendations | 600/s | x
box d 5,1.3,2.6 Door | | v
box s 9.2,1.3,2.7 Service | can do 1,000/s | t
note n 0,3.8,11.9 1,500 come, 1,000 can be done. Nobody has done anything wrong | | x
# Let everyone in | Everybody gets a third less speed, and everybody runs into the time limit.
a>d | b
&b>d | b
&c>d | b
d>s*4 | r
s: 1,500/s, all too late | r
n: | r | | 100% load, and not one useful answer
# Who matters? | Every request gets a label: critical, normal, dispensable.
s: . | t
s: can do 1,000/s | t
n: | v | | If you don't choose, chance chooses
a: critical | t
b: normal | b
c: dispensable | g
d: sorts | v
# From the bottom up | Above 80% load, recommendations are refused. At once, not after waiting.
c/d 503
b>d | b
&a>d | b
d>s | t
s: 900/s | t
n: | t | | 900 good answers instead of 1,500 bad ones
# It gets even more | Then product pages from the cache too. But paying always works.
b: from the cache | g
a>d | t
d>s | t
s: 200/s + reserve | t
n: | t | | Decide beforehand, in peace, what's dispensable. Not at three in the morning
`),
code("Token bucket in one step (Redis, Lua)","lua",`-- KEYS[1] = bucket of this customer   ARGV = capacity, tokens per second, cost
local t      = redis.call('TIME')
local now    = tonumber(t[1]) + tonumber(t[2]) / 1000000
local cap, rate, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local b      = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or cap
local ts     = tonumber(b[2]) or now
tokens = math.min(cap, tokens + (now - ts) * rate)      -- fill up for the time that has passed
local ok = tokens >= cost
if ok then tokens = tokens - cost end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('EXPIRE', KEYS[1], math.ceil(cap / rate) * 2)
return { ok and 1 or 0, math.floor(tokens) }`),
table(["Method","Memory per customer","Bursts","Exact?"],["Fixed window","1 number","up to double at the edge","no"],["Sliding log","1 entry per request","none","yes"],["Sliding window counter","2 numbers","hardly any","nearly"],["Token bucket","2 numbers","up to the size of the bucket","yes, for the average"],["Leaky bucket","a queue","none, flows out steadily","yes"]),
cards(["What do you count by?","teal","API key or account: best","IP address: only for people who aren't logged in","Expensive calls cost more tokens","Several limits at once: per second and per day"],["Where?","blue","CDN or firewall: against floods","Gateway: per customer","In the service: for expensive actions"],["The polite no","gold","<code>429 Too Many Requests</code>","<code>Retry-After: 12</code>","How much is left in the headers","Clients wait with backoff and jitter"])
);
ask("async","Your API should allow short bursts of 20 requests, but on average only 5 a second. Which method fits best?",["Fixed window","Token bucket with size 20 and 5 tokens a second","Leaky bucket","No limit"],1,"The size of the bucket is the burst, the refill is the average.");
ask("async","Under overload, your service answers everybody, but too late. What's better?",["Larger queues","Refuse the dispensable requests immediately","Longer time limits","More retries"],1,"Fewer useful answers are better than many useless ones. Long queues only make everything older.");

into("consistency",
anim("I've just changed it!","Replication lag and reading your own writes",`
box u 0,1.2,2.2 Ana | name: Anna | b
disk p 5,0.1,3 Primary | Anna | v
disk r 5,2.3,3 Replica | Anna | t
box t 9.4,1.2,2.5 Delay | 200 ms | x
note n 0,3.9,11.9 Ana corrects a typing error in her name | | x
# Save | The change goes to the primary. It says: saved.
u>p Ana | b
p: Ana | t
p>u saved | t
# Load the page again | Reading goes to the replica. The change is still on its way.
u>r my name? | b
r>u Anna | r
u: still wrong?! | r
n: | r | | She does it again. And again. Then she calls support
# 200 milliseconds later | It's arrived. The system was never broken, only not finished.
p>r Ana | v
r: Ana | t
t: over | t
n: | g | | Eventually consistent: if nobody changes anything, everyone agrees in the end
# The cure for Ana | For a few seconds after writing, she reads from the primary. All the others may wait.
u>p my name? | t
p>u Ana | t
u: name: Ana | t
n: | t | | Read your own writes. Hardly any additional load
# Back into the past | With two replicas, it can get even stranger: first new, then old again.
r: replica 2: Anna | r
u>r | b
r>u Anna?! | r
n: | t | | So keep a person at the same replica (monotonic reads)
`),
anim("The vote","Quorum: N = 3, W = 2, R = 2",`
box c 0,1.2,2.2 Client | | b
disk a 5,0.1,2.6 Copy 1 | v1 | x
disk b 5,1.2,2.6 Copy 2 | v1 | x
disk d 5,2.3,2.6 Copy 3 | v1 | x
box r 9,1.2,2.9 Rule | W + R > N | v
note n 0,3.7,11.9 Three copies, none of them the boss | | x
# Write: two have to confirm | Copy 3 isn't reachable. Two out of three are enough.
c>a v2 | b
&c>b v2 | b
c/d
a: v2 | t
b: v2 | t
d: v1, was away | r
n: | t | | W = 2: saved, although one is missing
# Read: ask two | Whichever two you ask: at least one of them knows v2.
c>b ? | b
&c>d ? | b
b>c v2 | t
&d>c v1 | r
c: v2 is newer | t
n: | t | | 2 + 2 = 4, and that's more than 3. So the groups always overlap
# Repair along the way | Copy 3 gets the new version, because it was noticed when reading.
c>d v2 | t
d: v2 | t
n: | t | | Read repair
# Faster, but looser | W = 1, R = 1: quick. But you may catch exactly the one that's behind.
r: 1 + 1 = 2, not > 3 | r
a: v3 | t
c>b ? | b
b>c v2 | r
c: old! | r
n: | g | | You can set it for each request. Likes: 1 and 1. Stock: 2 and 2
`),
anim("The cable is cut","CAP, with a cash machine",`
zone e 0,0.2,5,3.2 City A | | b
zone f 7,0.2,4.9,3.2 City B | | t
box a 0.4,0.9,2.4 Cash machine | | b
disk x 0.4,2.2,4.2 Account | 100 $ | v
box b 9.2,0.9,2.4 Cash machine | | t
disk y 7.4,2.2,4.1 Account | 100 $ | v
note n 0,3.8,11.9 One account, kept in two cities | | x
# Normally | Every withdrawal is passed on. Both know the same thing.
a>x - 20 | b
x: 80 $ | t
x>y 80 | v
y: 80 $ | t
# An excavator | The line between the cities is cut. Both are still running.
x/y
n: | r | | That's a partition. You can't avoid it, only decide how to react
# Way 1: rather no than wrong | City B refuses: "Please come back later." The balance stays right.
b>y - 50 | t
b: out of service | r
y: 80 $, locked | g
n: | v | | CP: consistency. For money, stock, bookings
# Way 2: rather wrong than no | Both pay out. Happy customers, for now.
a>x - 50 | b
x: 30 $ | g
b: pays out | t
b>y - 60 | t
y: 20 $ | g
n: | g | | AP: availability. For likes, baskets, posts
# The line is back | 30 here, 20 there. Truly, 80 - 50 - 60 = -30.
x>y | v
x: -30 $ | r
y: -30 $ | r
n: | r | | Somebody has to tidy up: merge, ask, or charge a fee
# What banks really do | Without a line, up to 50 dollars are allowed. A limited risk instead of an angry customer.
b: up to 50 $ offline | t
n: | t | | Not a law of nature, but a business decision. And usually the line isn't cut: then it's about speed against accuracy
`),
anim("All or nobody, and the silent boss","Two-phase commit",`
box c 4.6,0.1,2.8 Coordinator | | v
disk a 0,2.2,2.8 Flight | | t
disk b 4.6,2.2,2.8 Hotel | | t
disk d 9.2,2.2,2.7 Car | | t
note n 0,3.8,11.9 A journey: either all three or none | | x
# Round 1: could you? | Everyone checks, locks the place and promises to keep it.
c>a ready? | v
&c>b ready? | v
&c>d ready? | v
a: locked, yes | g
b: locked, yes | g
d: locked, yes | g
# Round 2: do it! | All have said yes. So now for good.
c>a go | t
&c>b go | t
&c>d go | t
a: booked | t
b: booked | t
d: booked | t
n: | t | | One no in round 1, and all would have let go
# And if the boss falls silent? | Everyone has said yes. And the coordinator crashes before round 2.
a: locked, yes | g
b: locked, yes | g
d: locked, yes | g
c: dead | r
n: | r | | Nobody may decide alone. The seats stay locked, for everybody
# That's why it's rare between services | It stops everything if one part hangs, and it's slow across distances.
a: waits | r
b: waits | r
d: waits | r
n: | r | | Within one database system it's fine: there, the boss has deputies
# What's used instead | A saga: book step by step, and cancel if something goes wrong.
c: saga | t
a: booked | t
b: booked | t
d: nothing free | r
c>b cancel | g
c>a cancel | g
b: cancelled | x
a: cancelled | x
n: | t | | No locks over minutes. For that, intermediate states are visible
`));
