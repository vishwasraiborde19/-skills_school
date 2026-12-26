// ===== EXPERT =====
into("quant",
anim("A chain of good parts","Availability in series",`
box a 0,0.2,2.6 Load balancer | 99.99% | t
box b 3.1,0.2,2.6 API service | 99.95% | t
box c 6.2,0.2,2.6 Database | 99.9% | t
box? d 9.3,0.2,2.6 Login service | 99.9% | g
box s 0,1.7,11.9 Standing still per year | | x | 0
note n 0,3.1,11.8 Every part is really good. How good is the whole thing? | | x
# Multiply | All of them have to work at the same time.
>>> from math import prod
>>> chain = [0.9999, 0.9995, 0.999]
>>> round(prod(chain) * 100, 2)
~ 99.84
a>b | t
b>c | t
n: | g | | Worse than the worst link. That surprises nearly everybody the first time
# In hours | Percent mean nothing to anybody.
>>> hours = lambda a: round((1 - a) * 8760, 1)
>>> hours(prod(chain))
~ 14.0
s: 14 hours | g | 45
n: | g | | 8,760 hours in a year. "14 hours of standstill" is something a boss can decide about
# One more part | The login now goes through another service.
+d
c>d | g
>>> hours(prod(chain + [0.999]))
~ 22.8
s: 23 hours | r | 73
n: | r | | Every hard dependency costs you. 10 services with 99.9% each: 99%
# Make it soft | Does it really HAVE to be there?
d: answer kept for 15 min | t
s: about 14 hours | t | 46
n: | t | | If short failures no longer hurt, the part is out of the calculation. Often cheaper than a better server
`),
anim("The slowest one decides","Fan-out and tail latency",`
box u 0,1.2,2.2 Customer | | b
box p 3.4,1.2,2.4 Start page | | x
box a 7.4,0,2.2 Server 1 | 20 ms | t
box b 7.4,1.2,2.2 Server 2 | 20 ms | t
box c 7.4,2.4,2.2 Server 3 | 20 ms | t
box l 10,1.2,1.9 Slow | of all pages | x | 0
note n 0,3.8,11.8 Each server is quick 99 times out of 100. Once it takes a whole second. Is that bad? | | x
# Ask one | 1 in 100 is slow.
p>b | b
l: 1% | t | 1
n: | t | | Hardly anybody notices
# Ask a hundred | The page needs something from all of them.
p>a | b
&p>b | b
&p>c | b
c: 1,000 ms | r
u: waits 1 second | r
n: | r | | One slow one is enough, and the page waits
# How often is that? | More often than you'd think.
>>> slow = lambda n, p=0.01: round((1 - (1 - p) ** n) * 100)
>>> [slow(n) for n in (1, 20, 100)]
~ [1, 18, 63]
l: 63% | r | 63
n: | r | | At 100 servers, the rare case is the normal one. So big systems look at the slowest 1%, not at the average
# What to do | Don't wait for the last one.
c: asked twice | t
u: quick | t
l: under 1% | t | 1
n: | t | | Ask a second server after 30 ms and take whichever is first. Or show the page without that part
`),
anim("Good intentions, 64 times","Retry storms",`
box u 0,0.2,2.4 Customer | 1 click | b
box a 3.17,0.2,2.4 Gateway | | x
box b 6.34,0.2,2.4 Order service | | x
box c 9.5,0.2,2.4 Database | overloaded | r
box k 0,1.7,11.9 Calls at the database | | x | 0
note n 0,3.1,11.8 Everybody tries again 3 times when something fails. Sounds sensible, doesn't it? | | x
# The order service | 1 attempt and 3 more.
b/c | r
b: 4 attempts | g
k: 4 | g | 6
n: | g | | The database is already out of breath. Now it gets four times as much
# One layer up | It does the same thing.
a>b | g
a: 4 attempts | g
k: 4 x 4 = 16 | r | 25
n: | r | | It doesn't know that the one below has already been trying
# And the app as well | One click.
>>> attempts, layers = 4, 3
>>> attempts ** layers
~ 64
u>a | r
u: 4 attempts | r
k: 64 | r | 100
n: | r | | From one click, 64 calls, exactly when the database can't cope anyway. That's how a hiccup becomes a failure
# Only in one place | With pauses, a little chance, and a limit.
u: 1 attempt | t
a: passes errors on | t
b: 3 attempts, pauses | t
k: 3 at most | t | 5
n: | t | | And a budget: at most 10% more calls through trying again. If it's more, stop and say so
`),
anim("How many counters does the post office need?","Little's law",`
box r 0,0.2,3 Customers | per second | b
box w 4.4,0.2,3 Clock | per request | b
box l 8.9,0.2,3 Threads | at the same time | x
box p 0,1.7,11.9 Pool of connections | 50 places | t | 0
note n 0,3.1,11.8 500 requests a second. How many database connections do you need? | | x
# One multiplication | How many come, times how long each one stays.
>>> inside = lambda per_second, seconds: round(per_second * seconds)
>>> inside(500, 0.08)
~ 40
r: 500 | b
w: 80 ms | b
l: 40 | t
p: 40 of 50 | t | 80
n: | t | | It works for post offices, restaurants and servers alike: L = λ x W
# The database gets slower | Not more customers. Only slower.
>>> inside(500, 0.2)
~ 100
w: 200 ms | r
l: 100 | r
p: 50 of 50, 50 are waiting | r | 100
n: | r | | "But we haven't got more customers!" That's right. They're staying longer
# More places? | The first thing everybody thinks of.
p: 100 of 100 | g | 100
w: 350 ms | r
n: | r | | Now the database gets even more at once and becomes slower still. You've made it worse
# At the root | Shorter, not more.
w: 40 ms, new index | t
l: 20 | t
p: 20 of 50 | t | 40
n: | t | | Halving the time has the same effect as doubling the places. And it costs less
`),
anim("Which scenarios really count?","The ATAM workshop",`
box p 0,1.2,2.6 Team | from all sides | b
box a 4,0,4 Black Friday | 10 x the load | x
box b 4,1.2,4 One zone fails | | x
box c 4,2.4,4 New country | | x
box e 9.4,1.2,2.5 Plan | | x
note n 0,3.8,11.8 The drawing is finished. Before 2 million are spent: does it really hold? One afternoon, eight people | | x
# Collect | Each says what must never go wrong.
p>a | b
p>b | b
p>c | b
n: | b | | Written as in "The scenario with six blanks": who, what, when, and a number
# Two letters each | How important? How hard?
a: important H, hard H | r
b: important H, hard M | g
c: important L, hard M | x
n: | r | | H, M, L for high, medium, low. You only have time for those with H and H
# Walk through | With a finger on the drawing.
p>a | r
e: stock service gives up | r
n: | r | | "And here come 10 times as many." Everybody looks at the same box. That silence is worth the afternoon
# What comes out | Not marks, but a list.
e: 2 risks, 1 trade-off | g
n: | t | | Risks, places where one screw moves two things, and things that are fine. The team decides what it changes now
`));
mod("quant","mig",{id:"solfails",title:"Real failures: what went wrong for others",short:"Real failures",blurb:"A bank that locks its customers out, 45 minutes that cost 460 million, a website nobody was in charge of, and a council that can't close its books.",
lede:"Four <b>true stories</b>. In none of them was a missing technology the problem. It was always something from this guide: <b>no way back, no clear responsibility, nobody who checked, or a product bent out of shape</b>.",
tags:["cutover","deployment","governance","ERP","post-mortem"],
analogy:{icon:"🧭",t:"Wrecks on the chart",p:"Sailors mark wrecks on their charts. Not to laugh at the captain, but so that <b>the next one steers around them</b>. Read these stories like that: at which point would you have asked a question?"},
remember:["Before every big change: how do we get back, and who decides it?","One person must be in charge of the whole. Not of a part.","Signs of trouble are only useful if somebody may say stop."],
traps:["\"We can't move the date any more.\" You nearly always can.","Believing that a supplier carries your risk for you."],
qc:[{q:"New code has to go onto eight servers, by hand. What makes that safe?",o:["Working particularly carefully","An automatic check that all eight run the same version, and a second pair of eyes","Doing it at night","Fewer servers"],a:1,e:"People forget one of eight. A machine that compares doesn't."},{q:"What was named as the most critical cause in the review of HealthCare.gov?",o:["The wrong database","A lack of clear leadership","Too few servers","Hackers"],a:1,e:"The inspector general's case study names the absence of clear leadership first. Decisions came late, and nobody saw the whole."}]},`
Big bang: Switching everything over at a single moment.
Kill switch: One button that stops everything at once.
Dead code: Old program parts that nobody uses any more, but that are still there.
ERP: One large program for money, purchasing, staff and stock.`,
{h:"Watch it happen"},
anim("The bank nobody could get into","TSB, 2018",`
box a 0,1.2,2.6 Old bank system | | b
box b 4.4,1.2,2.8 New system | | x
box s 4.4,2.5,2.8 Supplier | runs it | x
box k 9,1.2,2.9 Customers | 5.2 million | b
box g 9,2.5,2.9 Bill | | x
note n 0,3.9,11.8 Great Britain, April 2018. A bank moves its customers onto a new system | | x
# The data moves | And it even works.
a>b | b
b: all data there | t
n: | t | | The regulators say so themselves: the data itself arrived successfully
# But the system around it | Straight away, there are faults.
k/b | r
b: technical failures | r
k: branches, phone, app | r
n: | r | | All branches and a large part of the 5.2 million customers were affected. "Data copied" isn't "bank works"
# It drags on | Not hours.
g: until December | r
k: 32.7 million paid back | g
n: | r | | Only in December 2018 was everything back to normal. The customers got 32.7 million pounds in compensation
# The verdict | Not about a program error, but about the way it was organised.
g: 48.65 million fine | r
s: risk not under control | r
n: | r | | The regulators: badly planned and organised, and the risk from an important supplier not managed properly
# What would you ask? | On the plan, before the start.
b: a few customers first? | t
g: how do we get back? | t
n: | t | | And: has the supplier proved it under full load? You can hand over the work, but never the responsibility
`),
anim("45 minutes","Knight Capital, 2012",`
box t 0,1.2,2.4 Technician | | b
box a 3.8,0,3.2 7 servers | | x
box b 3.8,2.4,3.2 Server 8 | | x
box m 8.8,1.2,3.1 Stock market | | b
note n 0,3.8,11.8 USA, 1 August 2012. A trading firm gets new program code ready | | x
# Copying it | Onto eight servers, by hand.
t>a new code | t
a: new | t
b: forgotten | r
n: | r | | Nobody noticed. There was no second person who checked it
# A recycled switch | The new code uses a switch that used to mean something else.
a>m | t
b: old code from years ago | r
n: | r | | On server 8, an old part of the program is still there, which nobody had used for years. Now it wakes up
# 9:30 in the morning | The market opens.
b>m*6 | r
m: millions of orders | r
n: | r | | Server 8 buys and buys. For 212 small customer orders, it sends millions of them to the market
# After 45 minutes | They find it.
m: more than $460 million lost | r
n: | r | | The firm hardly survived the next few days. In 2013, it also paid a fine of 12 million dollars
# Four cheap things | None of them needs a genius.
t: automatic, not by hand | t
b: old code deleted | t
a: "all 8 the same?" | t
m: emergency stop | t
n: | t | | Compare versions, delete dead code, never reuse a switch, and have a button that stops everything
`),
anim("Many contractors, nobody at the wheel","HealthCare.gov, 2013",`
box c 0,1.2,2.6 Ministry | | b
box a 4.2,0,3 Company A | | x
box b 4.2,1.2,3 Company B | | x
box d 4.2,2.4,3 Company C | | x
box w 9,1.2,2.9 Website | | x
note n 0,3.8,11.8 USA, 1 October 2013. Millions of people are supposed to take out health insurance online | | x
# Everybody builds a part | And who looks after the whole?
c>a | b
c>b | b
c>d | b
c: who decides? | g
n: | r | | The inspector general later calls the lack of clear leadership the most critical cause
# There were signs | They were seen, and it went on all the same.
w: not fully tested | r
c: "the date stands" | r
n: | r | | Known errors weren't corrected in time, says the audit office. Rushed repairs just before the start weren't enough
# The first day | Everybody comes.
w: hardly usable | r
c/w | r
n: | r | | Many people couldn't get in, or couldn't finish their application
# Two months later | It works. The same companies, the same technology.
c: one team, short list | t
a: only the most important | t
b: together | t
d: together | t
w: works | t
n: | t | | No company name on the badge any more, and "ruthless prioritisation". So it had never been the technology
`),
anim("The city that couldn't close its books","Birmingham and its ERP",`
box a 0,1.2,2.8 Old system | adapted over 20 years | b
box b 4.6,1.2,2.8 New system | from the cloud | x
box k 9,0,2.9 Bank account | | x
box g 9,2.4,2.9 Cost | | x
note n 0,3.8,11.8 Birmingham City Council wants to change its system for money, purchasing and staff | | x
# The plan | Off with the old one, on with a standard product.
a>b | b
g: about £19 million | t
n: | b | | A good idea in itself: accounting isn't what sets a city apart. So buy it
# The old one was tailor-made | Heavily adapted since 1999.
a: thousands of habits | g
b: doesn't fit | r
n: | r | | Whoever buys a standard also has to change the way people work. That's the real project, not the software
# The accounts don't match | The part that compares payments with the bank.
b/k | r
k: matched by hand | r
n: | r | | A large number of payments had to be assigned by hand. Until that's done, it's hard to say exactly where the city stands
# The bill | As of January 2026.
>>> round(144.4 / 19, 1)
~ 7.6
g: £144.4 million | r
n: | r | | More than seven times the first estimate. And the auditors speak of failures in leadership and in understanding the risk
# What would you ask? | At the very beginning.
b: which habits do we drop? | t
k: test with real payments | t
g: who may say stop? | t
n: | t | | And: what MUST work on the first day? For a city, that's knowing how much money it has
`));
mod("solfails","role",{id:"solinterview",title:"Job and interview: thinking out loud",short:"Job & interview",blurb:"What interviewers look for, a case in 45 minutes, defending a decision, and a portfolio from paper.",
lede:"In an architecture interview, nobody is looking for the right drawing. They want to see <b>how you think</b>: whether you ask, calculate, weigh up and can explain. You can practise that, on paper, without a single server.",
tags:["whiteboard","case study","trade-offs","portfolio"],
analogy:{icon:"🚗",t:"The driving test",p:"The examiner doesn't want to know whether you reach the station. They want to see that you <b>look in the mirror, indicate and brake in time</b>. So say out loud what you see and why you turn."},
remember:["Ask, calculate, draw, weigh up, break it. In this order.","Say the price of every decision yourself, before somebody asks.","\"I don't know, but this is how I'd find out\" is a good answer."],
traps:["Drawing for ten minutes in silence.","Naming products before anybody knows the problem."],
qc:[{q:"\"Design a ticket shop for concerts.\" What do you do first?",o:["Draw a load balancer","Ask how many people, how many at once, and what must never happen","Choose a database","Talk about your last project"],a:1,e:"What must never happen: a seat sold twice. Such an answer shapes the entire design."},{q:"The interviewer says: \"I'd do it differently.\" What's the best reaction?",o:["Give in at once","Ask what they're thinking of, and compare both by the goals","Insist on it","Change the subject"],a:1,e:"It's usually a test of how you work with others. Compare, and change your mind if the reason is good."}]},`
Case interview: You get a task and solve it aloud together with the interviewer.
Whiteboard: The drawing area on which you develop your design.
Portfolio: Pieces of work that you can show and explain.
Follow-up question: A question that goes one level deeper, to see where your knowledge ends.`,
{h:"Watch it happen"},
anim("45 minutes, five steps","The case interview",`
box a 0,0.2,2.2 Questions | | x
box b 2.42,0.2,2.2 Calculator | | x
box c 4.84,0.2,2.2 Drawing | | x
box d 7.26,0.2,2.2 Decision | | x
box e 9.7,0.2,2.2 Failure | | x
box t 0,1.7,11.9 Time | | x | 0
note n 0,3.1,11.8 "Design a ticket shop for concerts." You've got a pen and 45 minutes | | x
# Ask | Even if you're itching to draw.
a: how many? never what? | b
t: 7 minutes | b | 16
n: | b | | 50,000 seats, 2 million people at 10 o'clock. Must never happen: the same seat sold twice
# Calculate | Roughly, aloud.
>>> round(2_000_000 / 300)
~ 6667
b: 7,000 a second | v
t: 12 minutes | b | 27
n: | v | | If they all come within 5 minutes. So the start is the problem, not the average day
# Draw | A few big boxes, then one deep.
c: waiting room in front | t
t: 27 minutes | b | 60
n: | t | | Not all 2 million may go to the seats at once. That's the key idea, and it comes from the number
# Weigh up | Two ways, one choice, one price.
d: hold a seat for 8 min | t
t: 36 minutes | b | 80
n: | g | | "In return, seats are blocked that nobody buys." Say the disadvantage YOURSELF. That's what they're waiting for
# Break it | What if …?
e: payment provider down | r
t: 45 minutes | b | 100
n: | t | | "Then seats stay reserved for 15 minutes and we try again." Always stop a little early for their questions
`),
anim("\"Why not Kafka?\"","Defending a decision",`
box i 0,1.2,2.8 Interviewer | | b
box y 4.6,1.2,2.8 You | | v
box g 9,0,2.9 Goals | 2 developers, 50 orders/min | x
box e 9,2.4,2.9 Impression | | x
note n 0,3.8,11.8 You've drawn a simple queue. Then a question comes that sounds like criticism | | x
# Giving in | "Oh yes, right, let's take Kafka!"
i>y "why not Kafka?" | b
y: rubs it out | r
e: has no reasons | r
n: | r | | Perhaps it was only a question. Now it looks as if you hadn't thought about it
# Insisting | "Mine is better."
y: arms folded | r
e: hard to work with | r
n: | r | | Also lost. They're wondering what it'd be like to have you in a meeting every day
# Back to the goals | That's what they're there for.
y>g | v
g: 2 developers, 50 orders/min | t
y: a queue is enough here | t
y>i | t
e: thinks clearly | t
n: | t | | "For 50 a minute, a simple queue is enough, and two people can look after it"
# And when would you change? | The best sentence comes at the end.
y: "Kafka, if …" | t
i: nods | t
n: | t | | "… five teams want to read the same events, or we have to replay them." Whoever knows the limit of their own idea convinces
`),
anim("One level deeper","How far does your knowledge go?",`
box a 0,0,4 Load balancer | | x
box b 0,1.2,4 Health check | | x
box c 0,2.4,4 Connections | | x
box y 5.4,1.2,2.6 You | | v
box e 9.2,1.2,2.7 Impression | | x
note n 0,3.8,11.8 You say "and here's a load balancer". The interviewer smiles and asks: "What does it do?" | | x
# Level 1 | Everybody knows that.
a: shares out requests | t
e: OK | t
n: | t | | Now it's getting interesting: they keep asking until you don't know any further
# Level 2 | "How does it know that a server's dead?"
b: asks every 10 s, 3 failures | t
e: has seen it | t
n: | t | | "So up to 30 seconds pass. Until then, a third of the requests goes to the dead one"
# Level 3 | "And what about requests that are running?"
c: ? | g
y: "I'm not sure" | g
n: | g | | Now you're at the edge. It's completely normal, and it's exactly what they were looking for
# Don't make anything up | Think out loud.
y: "I'd expect … I'd test it" | t
c: let them finish, take no new ones | t
e: honest, thinks on | t
n: | t | | Whoever bluffs once isn't believed any more. So take three boxes and learn them three levels deep
`),
anim("A portfolio without a server","Showing what you can do",`
box a 0,0.2,2.8 Drawing | | x
box b 3.03,0.2,2.8 Decision document | | x
box c 6.06,0.2,2.8 Calculator | | x
box d 9.1,0.2,2.8 Report | | x
box g 0,1.7,11.9 Convincing | | x | 0
note n 0,3.1,11.8 "I've never been an architect." How are you supposed to show that you can do it? | | x
# Take a real case | The bakery chain from the lab, or your sports club.
a: 2 pages, C4 | t
g: . | t | 25
n: | t | | Not Netflix. Something small that you really understand
# Three decisions | With what you rejected, and why.
b: 3 ADRs | t
g: . | t | 55
n: | t | | This is where they see that you can weigh things up. Many portfolios only show the result
# The numbers | Load, cost, standstill.
c: 1 page of arithmetic | t
g: . | t | 80
n: | t | | With your assumptions next to them. Wrong assumptions are fine, hidden ones aren't
# What you'd do differently | The best page.
d: 3 mistakes of mine | t
g: . | t | 100
n: | t | | Ten pages in all. Take one of them along to the interview and tell it as a story in five minutes
`));
into("handson",
anim("The bakery chain: what's coming","Ten steps on paper",`
box a 0,0.2,2.2 Questions | | x
box b 2.42,0.2,2.2 Calculator | | x
box c 4.84,0.2,2.2 Drawing | | x
box d 7.26,0.2,2.2 Decision | | x
box e 9.7,0.2,2.2 Threats | | x
box t 0,1.7,11.9 Folder | your portfolio | x | 0
note n 0,3.1,11.8 120 bakeries, 40,000 orders a day, two developers, 300,000 euros. You're the architect | | x
# Steps 1 and 2 | Ask, and set goals.
a: 10 questions, 5 goals | b
t: 2 pages | t | 20
n: | b | | "What annoys the shop assistants at 7 in the morning?" is worth more than "Which database do you use?"
# Step 3 | Calculate.
b: load, data, peak | b
t: 3 pages | t | 35
n: | b | | You'll see in the next animation how that works
# Steps 4 to 6 | Draw, buy or build, decide.
c: 2 drawings | v
d: 1 table, 3 ADRs | v
t: 7 pages | t | 70
n: | v | | Where are the two developers really needed? Certainly not for the login
# Steps 7 to 10 | Attack, cost, failure, tell it.
e: 8 threats, 8 measures | r
t: 10 pages, 5 minutes aloud | t | 100
n: | t | | Tell the last one to somebody who's got nothing to do with computers. If they nod, you've done it
`),
anim("Rolls at 7 in the morning","The calculation in step 3",`
box o 0,0.2,3 Orders | | x
box c 4.45,0.2,3 Clock | | x
box d 8.9,0.2,3 Database | | x
box l 0,1.7,11.9 Load on one server | example: 200 a second | x | 0
note n 0,3.1,11.8 40,000 orders a day, 60% of them between 6 and 9 | | x
# The average | A day has 86,400 seconds.
>>> round(40_000 / 86_400, 2)
~ 0.46
o: 0.46 a second | b
l: next to nothing | t | 1
n: | b | | But nobody orders rolls at 3 am. The average is misleading
# The morning | 24,000 in three hours.
>>> round(40_000 * 0.6 / (3 * 3600), 1)
~ 2.2
c: 2.2 a second | b
l: 2.2 | t | 1
n: | b | | Better. But within these three hours, there are quiet minutes and wild ones
# The peak | Ten times that, to be on the safe side.
>>> 2.2 * 10
~ 22.0
c: 22 a second | g
l: 22 | t | 11
n: | g | | The 10 is an assumption. Write it down as one! Even so, one server is enough, and a second one in case it breaks
# A year of data | 2 kilobytes per order.
>>> round(40_000 * 365 * 2 / 1e6, 1)
~ 29.2
d: 29 GB a year | t
n: | t | | That fits on a phone. So: an ordinary relational database, no big data. The numbers have simplified your design
`));
ask("mig","At Knight Capital, seven of eight servers got the new code. What was the actual lesson?",["Never use more than seven servers","Automatic rollout, a check that all are the same, and an emergency stop","Only change things in the summer","Hire more technicians"],1,"People forget something. The process must notice it, and somebody must be able to stop everything at once.");
ask("internals","Three layers each make 4 attempts. How many calls can one click cause at the bottom?",["4","12","64","3"],2,"4 x 4 x 4 = 64. So try again in one place only, with pauses and a limit.");
ask("internals","500 requests a second, each occupying a connection for 80 ms. How many connections are in use on average?",["8","40","500","4,000"],1,"Little's law: 500 x 0.08 = 40.");
ask("role","In the interview you're asked something you don't know. What's best?",["Make something up","Say so, and think aloud about how you'd find out","Say nothing","Change the subject"],1,"Honesty plus a way to the answer. Bluffing is noticed with the next question.");
levels([["Beginner",["zero","role","requirements","docs"]],["Intermediate",["styles","integration","dataqa","tradeoffs"]],["Advanced",["inside","aisolution","procure","migration","fullcase"]],["Expert",["quant","solfails","solinterview"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);if(f>=0)o.blocks[f].facts[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
