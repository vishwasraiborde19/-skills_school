const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","TOGAF in one sentence: from today to tomorrow, step by step",`
s 0,0 Strategy | where do we want to go? | b
v 1,0 Vision | phase A | a
d 2,0 Design | B, C, D: today and target | v
p 3,0 Plan | E, F: in which order? | g
i 3,1 Build | G: is it built as planned? | t
c 2,1 Look after it | H: has something changed? | t
r 1,1 Repository | everything we know and reuse | x
m 0,1 Requirements | always in the middle | r
s>v 1
v>d 2
d>p 3
p>i 4 | t
i>c 5 | t
c>v 6 | w
m>v 7 | r
r-c 7 | w
1. At the beginning is the company's goal, not technology.
2. <b>Phase A</b>: a short picture of the goal that everyone agrees with.
3. <b>B, C, D</b>: describe what it looks like today and what it should look like, for business, data, applications and technology. The difference is the work.
4. <b>E and F</b>: pack the work into projects and put them in order.
5. <b>G</b>: make sure that it's built as agreed. <b>H</b>: watch whether the world changes.
6. Then a new round begins. That's why the picture of the ADM is a circle.
7. Requirements are looked after in every phase, and everything that's created goes into the <b>repository</b>.`));
zero("ea",{title:"Start from zero: why does a company need a plan?",blurb:"Chaos that grows by itself, four views of a company, and the idea behind TOGAF.",
lede:"TOGAF sounds dry, with its many terms. But the idea is simple: a large company is like a city, and a city needs a development plan. Once you know why, the terms are only names for things that make sense.",
tags:["enterprise","four domains","baseline","target","gap"],
analogy:{icon:"🏙️",t:"A city plan",p:"No single person builds a city. Many people build many houses over decades. The city plan says where streets run, where factories may be and where a park will be. It shows today's map and the one for 2035, and a list of what's built when. The <b>enterprise architect</b> is the city planner. TOGAF is a handbook for city planners."},
remember:["Baseline = today, target = tomorrow, gap = what's missing.","Four views: business, data, applications, technology.","TOGAF is a toolbox. You're allowed to adapt it."],
traps:["Drawing everything exactly as it is today. Draw only what you need for a decision.","Seeing TOGAF as a rigid list that you have to work through."],
qc:[{q:"What is a gap?",o:["An error in the program","The difference between today and the target","A break in the project","A missing document"],a:1,e:"From the gaps come the projects."},{q:"\"Which system stores customer addresses?\" Which domain is it about?",o:["Business","Data and applications","Technology","None"],a:1,e:"Data describes the address, and applications the system."}]},`
Enterprise: Any organisation with common goals: a company, an authority, part of a group.
Enterprise architecture (EA): The plan of how everything fits together, today and tomorrow.
Framework: A collection of methods and terms. You don't have to invent them yourself.
Baseline: How it is today.
Target: How it should be.
Gap: What's missing in between.
Stakeholder: Anyone who has an interest in the result.`,
fig("How chaos comes about","A company buys two others",`
a 0,0 2015: one customer system | tidy | t
b 1,0 2018: + company B | brings its own | g
c 2,0 2021: + company C | a third one | g
d 3,0 2026: three systems | who has the right address? | r
e 3,1 Each change three times | slow and expensive | r
f 2,1 Plan: one system by 2028 | | v
g 1,1 In which order? | who, when, what first? | a
h 0,1 One truth about customers | | t
a>b 1
b>c 1
c>d 2 | r
d>e 2 | r
e>f 3 | v
f>g 4
g>h 5 | t
1. Nobody made a mistake. Every decision made sense at the time.
2. But together the result is a mess that makes everything slow.
3. Someone must look at the <b>whole</b> and draw a target picture.
4. The way there needs an order, because it can't all be done at once.
5. That's exactly what enterprise architecture is for.`),
fig("Four views of the same shop","BDAT: business, data, applications, technology",`
b 0,0:1 Business | what do we do? | b
b1 1,0,2:1 Sell, deliver, answer questions. Who does what? | | x
d 0,1:2 Data | what must we know? | g
d1 1,1,2:2 Customers, orders, products | | x
a 0,2:3 Applications | which programs help? | v
a1 1,2,2:3 Web shop, stock system, customer system | | x
t 0,3:4 Technology | what does it all run on? | t
t1 1,3,2:4 Cloud, networks, laptops | | x
b>d 2 needs
d>a 3 is used by
a>t 4 runs on
b-b1 1 | w
d-d1 2 | w
a-a1 3 | w
t-t1 4 | w
1. At the top is what the company does. This comes first, always.
2. For that it needs information.
3. Programs work with this information.
4. And the programs run on technology. If you read from top to bottom, every server has a reason. If you can't find one, perhaps it can go.`),
fig("The idea behind everything: today, target, gap","A library wants to lend e-books",`
h 0,0 Today | books at the counter | b
z 2,0 Target | + e-books at home | t
g 1,0 Gaps | compare the two | g
p1 0,1 Login for readers | | v
p2 1,1 Contract with publishers | | v
p3 2,1 Download system | | v
o 0,2,3 Order: 1. contract, 2. login, 3. download system | | a
h>g 1
z>g 1 | t
g>p1 2
g>p2 2
g>p3 2
p1>o 3
p2>o 3
p3>o 3
1. Describe both pictures in the same way. Then you can compare them.
2. Each difference is a gap: something new, something changed or something that goes.
3. Put them in an order that makes sense. Without the contract, the download system is useless. The rest of TOGAF describes how to do this with 500 systems and 5,000 people.`),
table(["Abbreviation","Means","In simple words"],["EA","Enterprise architecture","The city plan"],["ADM","Architecture Development Method","The circle of phases A to H"],["ABB","Architecture building block","What's needed: \"something for login\""],["SBB","Solution building block","What it becomes: \"Microsoft Entra ID\""],["SoAW","Statement of Architecture Work","The order with scope and date"],["ARB","Architecture review board","The group that checks and decides"]),
cards(["How to learn the terms","accent","First the circle: say the phases out loud","Then for each phase: what goes in, what comes out?","Think of an example from your own life each time"],["For the exam","gold","Many questions ask: \"in which phase does … happen?\"","TOGAF has its own words. Learn exactly these","Check the current exam format at The Open Group"]));
add("ea","ea",`
Capability: Something that the company can do, such as "deliver".
Principle: A rule for decisions, such as "buy before build".
Roadmap: What comes when.
Architecture landscape: All plans together, large and small.`,
fig("What does it bring?","The same request, with and without EA",`
[0,0,2,0]:1 Without | r
[0,1,3,1]:2,3 With | t
a 0,0 "We need a CRM" | a system for customers | b
b 1,0 Buy the fourth one | | r
c 2,0 400,000 € a year | and more chaos | r
d 0,1 "We need a CRM" | | b
e 1,1 Look at the map | there are three already | v
f 2,1 Is one good enough? | yes, the second | g
g 3,1 Done in 6 weeks | two others go later | t
a>b 1 | r
b>c 1 | r
d>e 2
e>f 2
f>g 3 | t
1. Each department decides for itself. From its view it's right.
2. With an overview, you ask first: do we have that already?
3. That saves money and time. EA is worthwhile when it helps with <b>decisions</b>. Drawings in a drawer help nobody.`));
add("adm","adm",`
ADM: The method: ten parts, of which eight form the circle A to H.
Phase: One section with its own question.
Iteration: Going through it again, or back one phase.
Tailoring: Adapting the method to your company.
Deliverable: A result that someone signs off.`,
fig("One question for each phase","Remember the question and you'll remember the phase",`
p 0,0:1 Preliminary | how do we want to work? | x
a 1,0:2 A | what's the goal, who's in? | a
b 2,0:3 B | how does the business work? | b
c 3,0:3 C | which data and programs? | v
d 3,1:3 D | which technology? | t
e 2,1:4 E | which projects come from it? | g
f 1,1:4 F | when and for how much? | g
g 0,1:5 G | is it built as agreed? | t
h 0,2:5 H | has something changed? | r
r 1,2,3:6 Requirements management: what's needed, and is it still true? | | r
p>a 2
a>b 3
b>c 3
c>d 3
d>e 4
e>f 4
f>g 5 | t
g>h 5 | t
h-r 6 | w
1. <b>Preliminary</b>: once at the start. Who decides, which rules, which tools?
2. <b>A</b>: the goal and the order.
3. <b>B, C, D</b>: today, target and gap, for each domain.
4. <b>E</b> bundles the gaps into projects, and <b>F</b> makes a plan with dates and costs.
5. <b>G</b> accompanies the building, and <b>H</b> watches over it afterwards.
6. Requirements are in the centre of the circle, because they play a part everywhere.`));
add("vision","adm",`
Architecture vision: A short picture of the goal that convinces people.
Statement of Architecture Work: The order: what, by when, with whom.
Concern: What someone worries about or cares about.
Sponsor: The one who pays for it and stands up for it.
Architecture principle: A lasting rule for decisions.`,
fig("Who needs how much attention?","Power and interest",`
h1 0,0 Much power, little interest | keep satisfied | g
h2 1,0 Much power, much interest | work closely together | r
l1 0,1 Little power, little interest | inform now and then | x
l2 1,1 Little power, much interest | keep informed, listen | b
e1 2,0 Finance director | wants to know: what does it cost? | a
e2 2,1 Employees | want to know: what changes for me? | b
h2-e1 1 | w
l2-e2 2 | w
h1-l1 3 | w
1. Those with much power and much interest can stop or carry the project. Talk to them first and often. Each has a different worry, so each gets a different drawing.
2. Those with little power but much interest know the everyday work best. They tell you what won't work.
3. Don't overload the others. But watch out: people move from one field to another.`));
add("domains","adm",`
Domain: One of the four views: business, data, application, technology.
Process: Steps that lead to a result.
Entity: A thing about which data is stored, such as a customer.
Matrix: A table that compares two things.
Gap analysis: A comparison of today and the target.`,
fig("A gap analysis as a table","Applications today (left) and in the target (top)",`
x 0,0 Today ↓ Target → | | x
a 1,0 Web shop | | v
b 2,0 New customer system | | v
c 3,0 Goes away | | r
d 0,1 Web shop | | b
d1 1,1 stays | | t
e 0,2 Customer system 1 | | b
e1 2,2 is replaced | move the data! | g
f 0,3 Fax server | | b
f1 3,3 on purpose? | ask | r
n 0,4 Not there today | | x
n1 2,4 new: to buy | → a project | a
d>d1 1 | t
e>e1 2 | g
f>f1 3 | r
n>n1 4
x-a 1 | w
a-b 2 | w
b-c 3 | w
1. On the left is everything that exists, at the top everything that's planned. If something is in both, it stays.
2. If it becomes something else, there's work to do, here: move the data.
3. If something disappears, ask whether that's <b>on purpose</b> or was forgotten. That's the greatest use of this table.
4. What's at the top but not on the left is new: buy it or build it.`));
add("transition","adm",`
Work package: A bundle of tasks that belong together.
Transition architecture: A stage in between that already works.
Migration plan: Order, dates, costs.
Business value: What it brings the company.
Dependency: This has to be finished before that.`,
fig("Why stages?","Three customer systems become one",`
a 0,0 2026 | three systems | r
b 1,0 2027 Q1 | one login for all | g
c 2,0 2027 Q4 | B has moved, two systems | g
d 3,0 2028 | one system | t
a1 0,1 Today | baseline | x
b1 1,1 Already useful | employees save time | t
c1 2,1 Already useful | saves licences | t
d1 3,1 Goal | target | x
s 1,2,2 If the money runs out, what's there still works | | a
a>b 1
b>c 2
c>d 3 | t
a-a1 1 | w
b-b1 1 | w
c-c1 2 | w
d-d1 3 | w
b1-s 4 | w
c1-s 4 | w
1. You don't jump from today to the target. The first stage is small and brings something at once.
2. Each stage is a state in which the company can work well.
3. At the end is the target.
4. If priorities change after a year, you don't have a half-built ruin. Such stages are called <b>transition architectures</b>.`));
add("governance","gov",`
Governance: Who decides, by which rules, and who checks it.
Architecture board: The group that decides on architecture.
Architecture contract: The agreement between architects and the project.
Compliance review: Is the project sticking to the plan?
Dispensation: A permitted exception with an end date.`,
fig("A project wants to do it differently","What does the board decide?",`
a 0,0 Project | "we need another database" | b
b 1,0 Review | does it fit the rules? | v
c 2,0 Yes | go on | t
d 1,1 No, but for a good reason? | | g
e 2,1 Exception until 2027 | written down | a
f 0,1 No: change it | | r
g 3,1 Does it happen often? | then change the rule | v
a>b 1
b>c 2 | t
b>d 3 | g
d>e 4 | a
d>f 5 | r
e>g 6 | v
1. Anyone who departs from the plan says so early.
2. Usually everything fits.
3. If not, the board asks for the reason.
4. A good reason gets a <b>dispensation</b>: an exception with an end date, so that it isn't forgotten.
5. Without a good reason, the project adapts.
6. If the same exception keeps coming up, perhaps the rule is wrong. Good governance helps teams. Bad governance only slows them down.`));
add("content","content",`
Deliverable: A signed-off result, such as a document.
Artifact: One piece in it: a list, a table or a drawing.
Building block: A part you can reuse.
Catalog, matrix, diagram: List, comparison, drawing: the three kinds of artifacts.
Repository: The library in which everything is kept.`,
fig("What's inside what?","Like a travel guide",`
d 0,0 Deliverable | the whole book, signed off | a
a 1,0 Artifacts | list of hotels, table, map | v
b 2,0 Building blocks | the hotels and roads themselves | t
d1 0,1 Architecture definition document | | x
a1 1,1 Catalog, matrix, diagram | | x
b1 2,1 Login, customer data, payment | | x
c 1,2 ABB: "something for login" | what's needed | g
s 2,2 SBB: "this product" | with version | b
d>a 1 contains
a>b 2 describe
d-d1 1 | w
a-a1 2 | w
b-b1 3 | w
b1-s 4 | w
c>s 4 becomes
1. A <b>deliverable</b> is what you hand over. It contains artifacts.
2. An <b>artifact</b> shows one aspect: a list, a comparison or a drawing.
3. Artifacts describe <b>building blocks</b>: the real parts of the company.
4. First as an idea (ABB: what must it be able to do?), later as a concrete product (SBB). The exam likes to ask about exactly these differences.`));
add("practice","prac",`
Capability map: All the abilities of a company on one page.
Heat map: The same with colours: where is it burning?
Value stream: The steps by which a customer gets something of value.
Application portfolio: The list of all programs, with a rating.
TIME: Tolerate, invest, migrate, eliminate: four ways to deal with a program.`,
fig("A heat map for a shop","Where should the money go?",`
[0,0,3,0]:1,2 What customers notice | b
[0,1,3,1]:1,2 What keeps it running | v
a 0,0 Advertise | good | t
b 1,0:1,2,3 Sell online | weak, very important | r
c 2,0 Deliver | fair | g
d 3,0 Service | weak, important | r
e 0,1 Buy | good | t
f 1,1 Stock | fair | g
g 2,1 Staff | good | t
h 3,1 Accounts | good | t
m 1,2,2:3 Here first: sell online | programs: 3, two of them from 2009 | a
m-f 4 | w
1. Each box is something that the company <b>can do</b>, no matter who does it or with which program.
2. Colours show how good it is. Ask for importance too: weak and unimportant can wait.
3. Where it's red and important, the money goes.
4. Only then look at which programs are behind it. You can discuss this page with any director, without a single technical term.`));
add("metamodel","content",`
Metamodel: A plan of which kinds of things exist and how they're linked.
Entity: One kind of thing, such as process or application.
Relationship: How two are connected, such as "supports".
Traceability: You can follow the line from the goal to the server.`,
fig("From the goal to the server","Why do we pay for this server?",`
g 0,0 Goal | faster delivery | a
c 1,0 Capability | plan routes | b
p 2,0 Process | put together a tour | b
a 3,0 Application | RoutePlanner 4 | v
t 3,1 Technology | 2 virtual machines | t
d 2,1 Data | orders, addresses | g
q 1,1 If RoutePlanner fails? | no tours, no delivery | r
x 0,1 If the goal goes away? | perhaps the server can too | x
g>c 1 needs
c>p 1
p>a 2
a>t 3
a>d 3 | g
q-d 4 | w
x-q 5 | w
1. A goal needs an ability, and the ability consists of processes.
2. A process is supported by an application.
3. The application uses data and runs on technology.
4. If everything is linked in this way, you can ask in both directions. From bottom to top: what happens if this fails?
5. From top to bottom: what do we no longer need? The metamodel only says which links are allowed. The answers come from well-kept data.`));
ask("adm","In which phase is the Architecture Vision created?",["Preliminary","Phase A","Phase E","Phase H"],1,"A is for goal, scope and agreement.");
ask("content","\"We need a service for login\" and \"We take product X, version 5\". What are the two?",["SBB, then ABB","ABB, then SBB","Two artifacts","Two principles"],1,"First what's needed, then the concrete solution.");
ask("gov","A project may depart from the standard until the end of 2027. What's that called?",["Deliverable","Dispensation","Gap","Baseline"],1,"A permitted exception with a time limit.");
