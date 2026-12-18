const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","The way from a wish to a running system",`
a 0,0 A wish | "customers should book online" | b
b 1,0 Requirements | what, how well, what limits? | g
c 2,0 Options | 2 or 3 ways to do it | v
d 3,0 Decision | and the reason, written down | a
e 3,1 Design | parts, data, connections | t
f 2,1 Build with the team | plans meet reality | t
g 1,1 Operation | does it hold what we promised? | g
h 0,1 What exists already | old systems | x
a>b 1
b>c 2
c>d 3
d>e 4
e>f 5 | t
f>g 5 | t
g>b 6 | g
h>c 7 | w
1. Someone in the company wants something. Usually it isn't precise yet.
2. You ask until it's clear: what should it do, how fast, how safe, how much may it cost?
3. There's never just one solution. Look at two or three seriously.
4. Compare them and decide. Write down <b>why</b>.
5. Draw the design, talk it through and go along with the building.
6. Afterwards, check whether it does what you promised. New wishes will come.
7. You rarely start on an empty field. Existing systems decide a lot.`));
zero("role",{title:"Start from zero: what does an architect do?",blurb:"Systems, parts, connections, and your first own drawing.",
lede:"You don't have to be a programmer to understand this. An architect decides how the large parts of a software system fit together, and explains it so that everyone understands. Here you'll learn the basic words and design your first small system.",
tags:["system","component","interface","trade-off"],
analogy:{icon:"🏠",t:"Building a house",p:"The family says: \"We'd like it bright, and it mustn't cost more than 400,000.\" The architect doesn't lay bricks. They ask how the family lives, draw plans, know the rules, and say honestly: \"Large windows <b>or</b> a cellar. Both together is too expensive.\" They talk with the family and with the builders, each in their own language."},
remember:["Understand the problem first, then talk about technology.","Every decision has a price. Name it.","A simple drawing that everyone understands beats a perfect one that nobody reads."],
traps:["Choosing the most modern technology because it's interesting.","Deciding alone and then presenting it. Those who build it know things that you don't."],
qc:[{q:"What's the most important first step?",o:["Choose the cloud provider","Understand the problem and the limits","Draw a diagram","Write code"],a:1,e:"Without that, you may build the wrong thing perfectly."},{q:"What is a trade-off?",o:["A mistake","You gain one thing and give up another","A contract","A kind of database"],a:1,e:"Faster but more expensive, safer but less convenient."}]},`
System: Several parts that together do a job.
Component: One part of it, such as the website or the payment.
Interface: The agreed way in which two parts talk.
Architecture: The decisions that are hard to change later.
Requirement: What the system must do, or how well.
Constraint: A limit you can't move, such as budget, law or date.
Stakeholder: Anyone who has an interest in it: users, boss, operations, data protection.`,
fig("Who does the architect talk to?","And what does each want to know?",`
a 1,1 Solution architect | translates between all | a
b 0,0 Business | what does it bring, what does it cost? | b
c 2,0 Developers | what exactly do we build? | t
d 0,1 Users | is it easy? | b
e 2,1 Operations | how do I keep it running? | g
f 0,2 Security, legal | are we allowed to? | r
g 2,2 Enterprise architect | does it fit the rest? | v
b>a 1 goals
d>a 2
f>a 3 | r
a>c 4 design | t
a>e 5 | g
g>a 6 | v
1. The business has goals and money. Talk about benefits, not about servers.
2. Users know what's annoying today. Watch them at work.
3. Security and legal have rules. Ask early, or it'll be expensive.
4. Developers need clear boundaries and reasons, not orders for each line.
5. Operations must be able to look after it at night.
6. The enterprise architect looks at all systems together and avoids building everything twice.`),
fig("Your first design: booking at a hairdresser's","The smallest version that works",`
u 0,0 Customer | phone | b
w 1,0 Website | shows free times | a
s 2,0 Booking service | checks and stores | v
d 3,0 Database | dates | g
m 2,1 Text message service | from another company | x
h 0,1 Salon | tablet at the desk | b
q 3,1 What if …? | two click at the same time? | r
u>w 1
w>s 2
s>d 3
s>m 4 | g
h>w 5
d-q 6 | w
1. Start with the people who use it.
2. The website only shows things. The rules are in the service behind it.
3. The dates must be kept safely, so there's a database.
4. You don't build everything yourself. Sending text messages can be bought.
5. The salon uses the same system with other rights.
6. Now ask at every arrow and box: what if it's slow, fails, or happens twice? These questions are the real work. Here the database makes sure that each time can be booked only once.`),
fig("You can't have everything","Three ways for the same shop",`
a 0,0 Ready-made service | rent it | b
b 0,1 One program of your own | | v
c 0,2 Many small services | | a
a1 1,0 In 1 week | 50 € a month | t
b1 1,1 In 3 months | needs 3 people | g
c1 1,2 In 12 months | needs 5 teams | r
a2 2,0 Can't be changed much | | r
b2 2,1 Fits exactly | | t
c2 2,2 Each part grows alone | | t
r 3,1 Which one? | it depends on the limits | a
a>a1 1
a1-a2 1 | w
b>b1 2
b1-b2 2 | w
c>c1 3
c1-c2 3 | w
a2>r 4
b2>r 4
c2>r 4
1. Renting is fast and cheap, but you must adapt to it.
2. Your own program does exactly what you want, and you have to look after it.
3. Many small services suit large companies with many teams.
4. None of these is "the best". With three people and a start in four weeks, the answer is clear. <b>The limits decide.</b>`),
cards(["Seven questions for every project","accent","Who uses it, and what for?","How many, now and in two years?","What happens if it's down for an hour?","Which data is sensitive?","What does it have to work with?","What may it cost, to build and per year?","When must it be ready?"],["Your first exercise","teal","Choose an app that you use every day","Draw five boxes and their arrows","Write next to each arrow what travels along it","Explain it to someone in two minutes"]));
add("role","role",`
Discovery: The phase of asking and listening.
Proof of concept: A small test of the riskiest part.
Handover: Passing it on to those who run it.
Delivery team: Those who build it.`,
fig("Enterprise, solution or software architect?","Like city, house and room",`
e 0,0 Enterprise architect | plans the city | v
e1 1,0 All systems of a company | 3 to 5 years | x
s 0,1 Solution architect | plans a house | a
s1 1,1 One project, several systems | months | x
w 0,2 Software architect | plans the rooms | t
w1 1,2 One program, its code | weeks | x
q 2,1 In small companies | one person does everything | g
e>s 1 rules | v
s>w 2 design | a
w>s 3 limits | t
e-e1 1 | w
s-s1 2 | w
w-w1 3 | w
s1-q 4 | w
1. The enterprise architect decides on lines for the whole company, such as "customer data only in one system".
2. The solution architect designs one solution within these lines.
3. The software architect decides how the code inside is built, and says if something doesn't work.
4. The borders are fluid. Ask in each job what exactly is meant.`));
add("requirements","req",`
Functional requirement: What it does: "a customer can cancel a date".
Quality attribute: How well it does it: fast, safe, available.
Measurable: With a number, so that you can check it.
Assumption: Something you believe but haven't checked.
Scope: What belongs to it, and what expressly doesn't.`,
fig("From a wish to a testable sentence","\"It has to be fast\"",`
a 0,0 "It has to be fast" | | r
b 1,0 What exactly? | the search | g
c 2,0 For how many? | 500 at the same time | g
d 3,0 How fast? | under 1 second | g
e 2,1,2 95 of 100 searches finish within 1 second with 500 users at once | | t
f 0,1,2 Now you can decide and test | and say what it costs | a
a>b 1
b>c 2
c>d 2
d>e 3 | t
e>f 4 | t
1. "Fast" means something different to everyone. Ask what it's about.
2. Ask about the amount and about a number. If nobody knows one, ask: "What would be annoying?"
3. Write a sentence that can be checked.
4. Such a sentence decides on the architecture: for 500 users you don't need a world-wide cache. Choose the three most important qualities. If everything is important, nothing is.`));
add("styles","style",`
Monolith: One program that contains everything.
Modular monolith: One program with clean walls inside.
Microservice: A small program with one task and its own data.
Event-driven: Parts report what happened, and others react.
Coupling: How strongly parts depend on each other.`,
fig("One program or many?","Changing the price calculation",`
[0,0,3,0]:1,2 Modular monolith | v
[0,1,3,1]:3,4 Microservices | a
a 0,0 Change one module | | b
b 1,0 Test everything | 10 minutes | g
c 2,0 Publish everything | once | g
d 3,0 One call inside | nanoseconds, never lost | t
e 0,1 Change one service | | b
f 1,1 Test this one | + the contract with others | g
g 2,1 Publish this one | others notice nothing | t
h 3,1 Calls over the network | can be slow or fail | r
a>b 1
b>c 1
c-d 2 | w
e>f 3
f>g 3 | t
g-h 4 | w
1. In a monolith, everything is in one place. You test and publish it together.
2. In return, parts talk directly and reliably.
3. With services, each team can publish when it wants.
4. The price: each call goes over the network, data is spread out, and errors are harder to find. <b>For one team, start with a modular monolith.</b> Split it when there are several teams that get in each other's way.`));
add("integration","int",`
API: The agreed questions and answers of a system.
Synchronous: Ask and wait, like a phone call.
Asynchronous: Send and carry on, like a letter.
Message broker: The post office between systems.
Saga: A chain of steps in which each one can be undone.
Contract: The fixed form of a message or interface.`,
fig("A trip with three bookings","What if the third one fails?",`
a 0,0 Book the flight | done | t
b 1,0 Book the hotel | done | t
c 2,0 Rent a car | none left | r
d 3,0 What now? | no common undo button | g
e 2,1 Cancel the hotel | | g
f 1,1 Cancel the flight | | g
g 0,1 "Sorry, not possible" | and nothing is half booked | b
a>b 1 | t
b>c 2
c>d 2 | r
d>e 3
e>f 3
f>g 4
1. Three systems of three companies. Each one stores for itself.
2. The third says no. A database could simply undo everything, but here there are three of them.
3. So for each step there's an <b>opposite step</b>. They run backwards.
4. At the end, everything is as before. That's called a <b>saga</b>. Think about the opposite step when you design, not when it happens.`));
add("dataqa","data",`
Access pattern: Which questions are asked of the data, and how often.
Redundancy: Having important things twice.
RTO: How long until it works again.
RPO: How much data may be lost, measured in time.
Backup: A copy for an emergency. It only counts if restoring it has been tested.`,
fig("RTO and RPO on a timeline","Backup every night at 2:00",`
a 0,0 2:00 | last backup | t
b 1,0 10:00 | normal work | b
c 2,0 11:00 | disk is broken | r
d 3,0 15:00 | works again | t
r 0,1,2 9 hours of data are gone | RPO: how far back? | g
t 2,1,2 4 hours of standstill | RTO: how long? | v
q 0,2,2 Acceptable? | ask the business, not IT | a
a>b 1
b>c 1 | r
c>d 2
a-r 3 | w
c-r 3 | w
c-t 4 | w
d-t 4 | w
r-q 5 | w
1. Every night there's a backup. At 11:00 the disk breaks.
2. At 15:00 the system is back, with the data from 2:00.
3. Everything between 2:00 and 11:00 is missing. If only 5 minutes may be lost, a nightly backup isn't enough.
4. Four hours of standstill. If that's too long, a second system must be ready.
5. Both numbers cost money. So the business decides, and you say what each level costs.`));
add("docs","doc",`
C4 model: Four drawings from far to near: context, containers, components, code.
Container (in C4): A program that runs by itself, such as a website or database. Not Docker.
ADR: Architecture decision record: one page about one decision.
Legend: Explains what colours and arrows mean.`,
fig("Zooming in, as on a map","The C4 model at the hairdresser's",`
a 0,0:1 1. Context | one box and everything around it | b
a1 1,0:1 Customer → booking system → text messages | | x
a2 2,0:1 For everyone | also the boss | t
b 0,1:2 2. Containers | which programs run? | v
b1 1,1:2 Website, service, database | | x
b2 2,1:2 For technical people | | t
c 0,2:3 3. Components | what's inside the service? | a
c1 1,2:3 Calendar, prices, messages | | x
c2 2,2:3 For the team | | t
d 0,3,3:4 4. Code: you rarely draw this. The program shows it itself | | g
a>b 2
b>c 3
c>d 4
a-a1 1 | w
a1-a2 1 | w
b-b1 2 | w
b1-b2 2 | w
c-c1 3 | w
c1-c2 3 | w
1. The first picture shows the system as a single box, with people and other systems around it.
2. The second opens the box: which programs are there, and how do they talk?
3. The third opens one of them.
4. The first two are enough for most projects. Every arrow gets a label: <b>what</b> travels along it?`));
add("tradeoffs","eval",`
Criterion: What you measure by, such as cost or time.
Weight: How important a criterion is.
Risk: Something that could go wrong.
Technical debt: Something quick today that makes work later.
Total cost of ownership: Buying, running and looking after it, over several years.`,
fig("Comparing with numbers","Which booking system?",`
k 0,0 Criterion × weight | | x
a 1,0 Rent it | | b
b 2,0 Build it | | v
k1 0,1 Ready quickly × 5 | | g
a1 1,1 5 → 25 | | b
b1 2,1 2 → 10 | | v
k2 0,2 Fits exactly × 3 | | g
a2 1,2 2 → 6 | | b
b2 2,2 5 → 15 | | v
k3 0,3 Cheap × 2 | | g
a3 1,3 4 → 8 | | b
b3 2,3 2 → 4 | | v
k4 0,4 Total | | t
a4 1,4 39 | | t
b4 2,4 29 | | x
k-k1 1 | w
k1-a1 2 | w
a1-b1 2 | w
k2-a2 2 | w
a2-b2 2 | w
k3-a3 2 | w
a3-b3 2 | w
k4-a4 3 | w
a4-b4 3 | w
a-a1 4 | w
b-b1 4 | w
1. First agree on what's important, and how important. Do this <b>before</b> you look at the options.
2. Give points from 1 to 5 and multiply.
3. Add up: 39 to 29.
4. Then turn the weights a little. If the order stays the same, the result is stable. The table doesn't decide for you, but it shows what the decision depends on.`));
add("migration","mig",`
Legacy system: An old system that still does important work.
Rehost: Move it unchanged, also called lift and shift.
Strangler fig: Replacing an old system piece by piece.
Cutover: The moment of switching.
Technical debt: Shortcuts that have piled up.`,
fig("Replacing it piece by piece","An old shop with three parts",`
u 0,1 Users | notice nothing | b
p 1,1 Switch | in front of both | a
o1 2,0 Old: search, cart, payment | does everything | x
n1 2,1 New: search | month 2 | t
n2 2,2 New: cart | month 5 | t
n3 3,2 New: payment | month 9 | t
e 3,0 Old system off | month 10 | r
u>p 1
p>o1 1 rest | g
p>n1 2 | t
p>n2 3 | t
n2-n3 4 | w
o1>e 5 | r
1. First put a switch in front of it. It still sends everything to the old system.
2. Build one part anew and send only this part there. If it doesn't work, switch back.
3. Then the next. The old system has less and less to do.
4. In the end nothing is left for it.
5. Then switch it off. Don't forget this step, or you'll pay for two systems forever. The opposite, everything new on one day, has failed in many famous projects.`));
add("quant","eval",`
Availability: The share of the time in which it works.
In series: All parts must work. The numbers are multiplied.
In parallel: One of them is enough.
Tail latency: How slow the slowest requests are.
Back of the envelope: A rough calculation with round numbers.`,
fig("How good is a chain?","Each part works 99% of the time",`
[0,0,3,0]:1,2 One after the other | r
[0,1,3,1]:3,4 Two side by side | t
a 0,0 Website | 99% | b
b 1,0 Service | 99% | b
c 2,0 Database | 99% | b
d 3,0 0.99³ = 97% | 22 hours a month down | r
e 0,1 Service A | 99% | t
f 1,1 Service B | 99% | t
g 2,1 Both down? | 0.01 × 0.01 | g
h 3,1 99.99% | 4 minutes a month | t
a>b 1
b>c 1
c>d 2 | r
e-f 3 | w
f>g 3
g>h 4 | t
1. If all three have to work, you multiply.
2. Three good parts make a weaker chain. Every additional part makes it worse.
3. If one of two is enough, it fails only when both are down at once.
4. So doubling is very effective. But only if they <b>don't fail for the same reason</b>: two servers with the same faulty update are down together.`));
ask("role","The boss says: \"We need microservices.\" What do you ask first?",["Which programming language?","Which problem should that solve?","How many servers?","When do we start?"],1,"Perhaps the real problem is something else, such as slow releases.");
ask("internals","A booking needs three services one after the other, each with 99.9%. How available is the booking roughly?",["99.99%","99.9%","99.7%","97%"],2,"0.999³ = 0.997.");
ask("data","The business says: \"At most 15 minutes of data may be lost.\" What's that called?",["RTO","RPO","SLA","ADR"],1,"RPO is about data, RTO about the duration of the standstill.");
