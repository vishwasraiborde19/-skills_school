// ===== ADVANCED =====
into("content",
anim("The folder, the page and the brick","Deliverable, artifact, building block",`
box d 0,0.2,3.2 Folder | | x
box a 4.35,0.2,3.2 Drawing page | | x
box b 8.7,0.2,3.2 Parcel brick | | x
box e 0,1.7,11.9 Example | | x
note n 0,3.1,11.8 Three words that are mixed up in every exam. Look at what's inside what | | x
# What you hand over | It gets a signature.
d: deliverable | v
e: Architecture Definition Document, signed on 3 May | v
n: | v | | Deliverable: agreed beforehand, checked, signed off. When the project ends, it goes into the archive
# What's inside | Pages, each with one point of view.
a: artifact | t
d>a | v
e: page 12: which department uses which program | t
n: | t | | Artifact: a list (catalog), a table with two sides (matrix) or a drawing (diagram). There are only these three kinds
# What the pages are about | The real parts.
b: building block | g
a>b | t
e: "customer management": a part of the company | g
n: | g | | Building block: a part you can use again. It isn't paper. It's what the paper describes
# In one sentence | Say it aloud.
e: a folder contains pages, and pages describe bricks | b
n: | b | | Deliverables contain artifacts, and artifacts describe building blocks. If you know that, three exam questions are yours
`),
anim("From the general to your own","The Enterprise Continuum",`
box a 0,0.2,2.6 Shelf 1 | foundation | x
box b 3.1,0.2,2.6 Shelf 2 | common systems | x
box c 6.2,0.2,2.6 Shelf 3 | industry | x
box d 9.3,0.2,2.6 Shelf 4 | your organisation | x
box s 0,1.7,11.9 Fits exactly | | x | 0
note n 0,3.1,11.8 You need a plan for payments in your bank. Do you begin on a white sheet? | | x
# Far left | True for everybody.
a: network, storage, login | b
s: a little | b | 10
n: | b | | Every company in the world needs it. Hardly anything fits exactly, but nothing's wrong either
# A bit to the right | Many have the same problem.
b: how security works | t
a>b | b
s: more | t | 35
n: | t | | Ready-made patterns, such as "secure login". A bank and a hospital can both use them
# Your industry | Others have already thought about it.
c: BIAN, a plan for banks | v
b>c | t
s: a lot | v | 70
n: | v | | Banks, telecoms, insurance: there are ready-made models. Two years of work that you needn't do
# Your own | Only the last bit.
d: our payments | g
c>d | v
s: everything | g | 100
n: | g | | From left to right it gets more specific. From right to left: what could others use? There's one row like this for plans, and one for finished solutions
`),
anim("Where's everything kept?","The Architecture Repository",`
box q 0,1.2,2.6 New colleague | | b
box l 4,0,3.4 Shelf landscape | | x
box s 4,1.2,3.4 Shelf standards | | x
box r 4,2.4,3.4 Shelf reference | | x
box g 8.6,0,3.3 Shelf governance log | | x
box c 8.6,1.2,3.3 Shelf capability | | x
box m 8.6,2.4,3.3 Shelf metamodel | | x
note n 0,3.8,11.8 First day at work. "Where do I find …?" There are six shelves in this library | | x
# "What do we have?" | Today and tomorrow.
q>l | b
l: all plans, 3 levels | b
n: | b | | The Architecture Landscape: strategic, segment and capability
# "What am I allowed to use?" | And what can I copy?
q>s | t
s: PostgreSQL yes, Excel no | t
q>r | t
r: templates, patterns | t
n: | t | | Standards Library: compulsory. Reference Library: helpful. That's the difference
# "Why was that decided?" | Look it up.
g: decisions, exceptions | v
n: | v | | Governance Log: with date and reason. Your best friend in the second year
# "How do we work here?" | About ourselves.
c: roles, skills, processes | g
m: which words we use | g
n: | g | | Capability: who can and does what. Metamodel: the adapted framework. The 10th Edition also adds requirements and solutions as extra shelves
`),
anim("First what, then which","ABB and SBB",`
box w 0,1.2,2.8 Need | everybody logs in | b
box a 4.4,1.2,3 Drawing lock | | x
box p 9,0,2.9 Lock product 1 | | x
box q 9,2.4,2.9 Lock product 2 | | x
note n 0,3.8,11.8 "We need Entra ID!" Really? Or do you need a login? | | x
# First the idea | What must it be able to do? No name!
w>a | b
a: login, 2 proofs, 9,000 people | v
n: | v | | An ABB: Architecture Building Block. It's created in phases B, C and D
# Then the product | Compare what's available.
a>p | t
a>q | r
p: can do all of it | t
q: only 5,000 people | r
n: | t | | An SBB: Solution Building Block. From phase E onwards. A name, a version, a price
# The product goes away | Five years later.
p: gets too expensive | r
q: new version: 50,000 | t
a>q | t
n: | t | | The idea stays, the product changes. That's why the two are kept apart
# The exam question | Which one is it?
a: ABB: "customer database" | v
q: SBB: "PostgreSQL 17" | t
n: | t | | Is there a manufacturer or a version in it? Then it's an SBB. If it describes a need, it's an ABB
`));
into("practice",
anim("Four drawers for 300 programs","TIME: tolerate, invest, migrate, eliminate",`
zone z1 0,0.1,5.7,1.6 Migrate | | g
zone z2 6.1,0.1,5.7,1.6 Invest | | t
zone z3 0,2.1,5.7,1.6 Eliminate | | r
zone z4 6.1,2.1,5.7,1.6 Tolerate | | b
box? a 1.6,0.5,2.6 Old claims app | | g
box? b 7.6,0.5,2.6 Shop app | | t
box? c 1.6,2.5,2.6 Old fax program | | r
box? d 7.6,2.5,2.6 Canteen app | | b
note n 0,4.2,11.8 Upwards: how useful is it? To the right: how healthy is the technology? | | x
# Useful and healthy | Top right.
+b
b: put money in | t
n: | t | | Invest. Here every euro pays off twice
# Useful, but sick | Top left.
+a
a: Java 6, nobody knows it | g
n: | g | | Migrate: the function stays, the technology underneath is new. The most urgent drawer
# Healthy, but not important | Bottom right.
+d
d: runs, leave it alone | b
n: | b | | Tolerate. Not nice, not bad. The hardest thing here is to do nothing
# Neither | Bottom left.
+c
c: 3 users, 40,000 a year | r
n: | r | | Eliminate. Pays for the other drawers. But first ask the three what they do with it!
# In a year | Everything has moved.
b @1.6,0.5
a @7.6,0.5
a: new, and in the cloud | t
b: getting older | g
n: | v | | Technology ages by itself. So do this once a year, on one page
`),
anim("Three programs for the same thing","The map with the programs underneath",`
box k 0,1.2,2.8 Capability | check damage | v
box a 4.4,0,3 Claims app north | 90,000 a year | b
box b 4.4,1.2,3 Claims app south | 120,000 a year | b
box c 4.4,2.4,3 Claims app online | 60,000 a year | b
box m 9.2,1.2,2.7 Cost | | x
note n 0,3.8,11.8 Next to each capability, write which programs belong to it. Then lean back | | x
# Three of them! | Through mergers, bit by bit.
k>a | v
&k>b | v
&k>c | v
n: | r | | Nobody knew all three. Each has its own team, its own data, its own holiday cover
# Add it up | Licences, servers, people.
>>> cost = {"north": 90, "south": 120, "online": 60}
>>> sum(cost.values())
~ 270
m: 270,000 a year | r
n: | r | | For the same thing, three times. In thousands of euros, made-up figures
# Which one stays? | Not the loudest one.
c: can do 80%, cheapest | t
a: closes in June | x
b: closes in December | x
n: | t | | By usefulness and technology, as with the four drawers. And with a date, otherwise all three are still there in three years
# The other way round, too | A capability without any program.
k: detect fraud | v
a: . | x
b: . | x
c: nothing there! | r
n: | r | | That's a gap that nobody saw, because nobody looks for something that isn't there
`),
anim("Reading a drawing in ArchiMate","Three layers, three colours",`
box k 0,0,2.6 Customer | | g
box p 4.4,0,3 Process card | report damage | g
box a 4.4,1.3,3 Claims app | | b
box d 9.2,1.3,2.7 Table claims | data | b
box s 4.4,2.6,3 Server | | t
box q 0,2.6,2.6 Question | | x
note n 0,4,11.8 The language is large, but three colours take you a long way: yellow, blue, green | | x
# Yellow: business | What people do.
k>p triggers | g
n: | g | | In ArchiMate, business is usually yellow. Who, does what, with which result
# Blue: applications | Programs and their data.
a>p serves | b
a>d reads, writes | b
n: | b | | Watch the direction: the arrow points to the one that's being SERVED. That confuses everybody the first time
# Green: technology | What it runs on.
s>a serves | t
n: | t | | From bottom to top, each layer serves the one above it
# Now ask the drawing | "What happens if the server fails?"
!s
s: down | r
a: down | r
p: nobody can report | r
q: whom does it affect? | r
n: | r | | Follow the arrows upwards: 10 seconds. That's what you draw it for, not for the wall
`),
anim("Guardrail instead of a gate","Architecture with agile teams",`
box t 0,1.2,2.8 Team | a release every day | b
box g 4.4,1.2,3 Gate of the board | every 4 weeks | r
box l 9,1.2,2.9 Live | | x
box v 4.4,2.6,3 Template | | x
note n 0,4,11.8 The team delivers every day. The board meets once a month. You can see the problem | | x
# The gate | Everything has to go through here.
t>g 30 changes | b
g: 29 days waiting | r
n: | r | | After three months the team finds a hole in the fence. The board now only checks what doesn't matter
# The guardrail | The rules are in the tools.
g: only for special cases | v
v: login, logs, network inside | t
t>v | t
n: | t | | Whoever takes the template automatically does it right. The right way has to be the most comfortable way
# Now without waiting | The machine checks on each release.
v>l | t
l: checked in 4 minutes | t
n: | t | | "Is the data encrypted? Is the login the shared one?" A program can ask that 30 times a day
# What remains for people | The hard questions.
g: 2 questions a month | v
n: | v | | "Shall we tie ourselves to this supplier for five years?" Just enough architecture, just in time. The TOGAF guides have a volume about agile, too
`),
anim("The first 90 days","A new architecture team",`
box a 0,0.2,2.6 You | | v
box b 3.1,0.2,2.6 Boss | | b
box c 6.2,0.2,2.6 List | | x
box d 9.3,0.2,2.6 Coins | | x
box v 0,1.7,11.9 Trust | | x | 0
note n 0,3.1,11.8 "You're now our enterprise architect." A desk, a laptop, and nobody knows what you do | | x
# Days 1 to 30 | Ask. Don't draw.
a>b what hurts? | v
b: "everything takes so long" | b
v: a little | b | 15
n: | b | | 20 conversations, always the same three questions: what hurts, what's coming, whom should I talk to next?
# Days 31 to 60 | ONE list.
c: 300 programs, 1 page each | t
v: more | t | 35
n: | t | | What is it, who uses it, what does it cost, until when? Not perfect. 80% right is enough for the first decisions
# Days 61 to 90 | One small win.
c>d | t
d: 4 programs switched off | t
v: a lot | t | 75
n: | t | | Something that saves money, or gets rid of trouble. Now they come to you
# Only now | Principles, board, repository.
a: "shall we make rules?" | t
v: enough for the rest | t | 90
n: | t | | Most do it the other way round: first 60 pages of rules, then nobody comes. Nobody has earned trust with a framework yet
`));
into("largeea",
anim("A map for each distance","Strategic, segment, capability",`
box a 0,0.2,3.4 Globe | strategic | x
box b 4.25,0.2,3.4 Map of the city | segment | x
box c 8.5,0.2,3.4 Map of the house | capability | x
box q 0,1.7,5.7 Boss | | b
box r 6.2,1.7,5.7 Team | | b
note n 0,3.1,11.8 80,000 people work here. One plan for everybody? It would have 4,000 pages | | x
# From very far away | 10 boxes, 5 years.
a: 1 page for everything | v
a>q | v
q: where are we going? | v
n: | v | | Strategic architecture: wide and rough. "Everything to do with customers goes onto one platform"
# From half way | One area, 2 to 3 years.
b: 1 area: claims | t
a>b | v
n: | t | | Segment architecture. The head of claims finds their projects in here
# From close up | One thing, a few months.
c: 1 piece: photo app | g
b>c | t
c>r | g
r: what are we building? | g
n: | g | | Capability architecture: exact enough to begin with on Monday
# Do they fit together? | Zoom in and out.
!a b c
n: | t | | Each piece must be found in the map above it. If it isn't there: is the project wrong, or the map?
`),
anim("Who owns the seam?","Partitions",`
box a 0,0.2,3.2 Team sales | | b
box b 8.7,0.2,3.2 Team claims | | t
box s 4.35,0.2,3.2 Customer list | | x
box o 4.35,1.8,3.2 Owner | | x
note n 0,3.2,11.8 You divide the large plan between two teams. Everything's covered, isn't it? | | x
# Both are working well | Each in their own area.
a: 9 pages, great | b
b: 11 pages, great | t
n: | b | | Partitions: divided by subject, by time or by how exact it is
# In the middle | Both need the customer list.
a>s belongs to them | r
b>s belongs to them | r
s: planned by nobody | r
n: | r | | Each thought that the other one was doing it. Faults nearly always sit at the seams, not in the areas
# Give the seam a name | One name, not two.
o>s | v
o: Mia | v
s: 1 plan, agreed | t
n: | v | | "Both together" means nobody. One person decides, and has to ask the other two
# Check it | A question for every partition.
a: what do I need? | t
b: what do I give? | t
n: | t | | Write it down on both sides. If the two lists don't match, you've found the next seam
`),
anim("The lock isn't put on at the end","Security in every phase",`
box a 0,0.2,2.2 Goal | A | x
box b 2.42,0.2,2.2 Process card | B | x
box c 4.84,0.2,2.2 Table data | C | x
box d 7.26,0.2,2.2 Server | D | x
box g 9.7,0.2,2.2 Building site | G | x
box k 0,1.7,11.9 Cost of the protection | | x | 0
note n 0,3.1,11.8 "And security has a look at it at the end." What does that cost? | | x
# Only at the end | In phase G.
g: stop! all data open | r
k: rebuild everything | r | 100
n: | r | | The building's finished, and now somebody notices that there's no front door
# Ask right at the start | A question of one minute.
a: what must never leak? | t
g: . | x
k: a conversation | t | 3
n: | t | | "Health data." And you know which part needs a lock. The others need less
# In B and C | Who may do what, and how secret is it?
b: over 10,000: two people | t
c: 4 levels of secrecy | t
k: a few days | t | 10
n: | t | | The two-person rule is business, not technology. No firewall in the world replaces it
# In D and G | Now the technology, then the check.
d: zones, encrypted | t
g: only checking now | t
k: normal work | t | 20
n: | t | | Security isn't a phase of its own, and not a fifth domain either. It's a question that you ask in every phase
`),
anim("How much risk is left?","Initial and residual risk",`
box r 0,1.2,3 Hacker risk | theft of customer data | r
box k 4.6,1.2,2.8 Calculator | likely x bad | x
box m 4.6,2.6,2.8 Lock | | x
box b 9.2,1.2,2.7 Boss | | b
note n 0,4,11.8 Risks never go away completely. The question is: how much is left, and who says yes to it? | | x
# Before any measure | The initial level.
>>> likely, bad = 4, 5
>>> likely * bad
~ 20
r>k | r
k: 4 x 5 = 20 | r
n: | r | | From 1 to 5 each. 25 would be the worst. It's assessed in phase A for the first time
# Do something | Two measures.
m: second proof, encryption | t
m>k | t
n: | t | | One makes it less likely, the other less bad. Both of them change the number
# Afterwards | The residual level.
>>> likely, bad = 2, 3
>>> likely * bad
~ 6
k: 2 x 3 = 6 | g
n: | g | | Zero would mean: switch it off. What remains is called residual risk
# Somebody says yes | With their name.
k>b | g
b: accepted, 3 May | t
n: | t | | Not the architect, but the one who's responsible for the business. And it's looked at again in phase G: is it still true?
`));
mod("largeea","prac",{id:"fullround",title:"Once round the circle: two bus companies merge",short:"A whole round",blurb:"From the first letter to the first change: every phase of the ADM, on one small case that you can remember.",
lede:"Now you go <b>once round the whole circle</b> with a single story. Two bus companies become one. Passengers should only need one ticket. The companies and all their numbers are made up, but each step is what really happens in that phase.",
tags:["ADM","case study","phase by phase","roadmap"],
analogy:{icon:"🚌",t:"A bus route",p:"You already know the stops, one by one. Now you <b>ride the whole line once</b>. After that, each stop has a place in your head, and you know what comes next."},
remember:["Each phase hands the next one a result. Without it, the next one can't begin.","The goal has a number, and you measure the same number at the end.","H isn't the end, but the door to the next round."],
traps:["Beginning with D because technology is more fun.","Planning the big switchover on the first day of school."],
qc:[{q:"In the bus case, you notice in phase E that the login needs to come before the app. Where does that belong?",o:["In the principles","In the dependencies between the work packages","In the stakeholder map","In the governance log"],a:1,e:"Dependencies are worked out in E. In F, they determine the order."},{q:"After the merger, a third company wants to join. What does phase H do?",o:["Nothing, the project's finished","Assess the change. It's large, so a new round begins with a request","Sign a dispensation","Change the vision secretly"],a:1,e:"A third company changes the basis: a re-architecting change, so a new Request for Architecture Work."}]},`
Walking through the phases: Using one case to practise what goes in and out of each phase.
Definition document: The architecture definition document: how it looks today and tomorrow, in all four domains.
Requirements specification: What the solution has to fulfil, in a form that you can check.
Lessons learned: What you'd do differently next time, written down for others.`,
{h:"Watch it happen"},
anim("The first weeks","Preliminary and A",`
box s 0,1.2,2.8 Boss | of both companies | b
box a 4.5,1.2,2.8 You | | v
box p 9,0,2.9 Rules | | x
box v 9,1.2,2.9 Goal | | x
box w 9,2.4,2.9 Contract | | x
note n 0,3.8,11.8 Bus North and Bus South are merging. 600 buses, two apps, two kinds of ticket | | x
# Preliminary: the rules of the game | Before anybody draws anything.
a>p | v
p: passenger first, 1 truth | v
n: | v | | Four principles, a small board with both companies in it, and one page about how we work here
# The request arrives | From the sponsor.
s>a "one ticket for all" | b
a: 14 conversations | v
n: | b | | You also talk to the drivers. "And who sells tickets when there's no mobile signal?" Nobody had thought of that
# A: the vision | With a number.
a>v | t
v: 1 ticket, 10 s, by May | t
n: | t | | "Every passenger buys a ticket for both networks, in 10 seconds." It fits on one slide
# The order | Now it counts.
a>w | t
w: 8 months, no timetable | t
s: signed | t
n: | t | | The Statement of Architecture Work. "Timetables aren't part of it" is in there as well. You'll be glad of that
`),
anim("Four drawings, one table","B, C and D",`
box b 0,0,3 Sales of tickets | B: business | x
box c 0,1.2,3 Customer list | C: data | x
box d 0,2.4,3 Ticket app | C: applications | x
box e 0,3.6,3 Server | D: technology | x
box t 4.8,1.2,3.2 Table | gaps | x
box g 9.4,1.2,2.5 Counter | | x | 0
note n 0,5,11.8 For each domain: how is it today, how should it be, what's missing? | | x
# B: what do we do? | Both sell tickets, differently.
b: zones and distances: 1 price rule | r
b>t | b
g: 1 gap | b | 25
n: | r | | The largest gap isn't technology at all: the prices don't fit together. An app doesn't solve that
# C: what do we know, and with what? | Two lists, two apps.
c: 2 lists, 40% double | g
c>t | g
d: 2 apps: 1 new one | g
d>t | g
g: 3 gaps | g | 60
n: | g | | "Passenger" is a person in the north and a card in the south. So first agree on the word
# D: what does it run on? | A cellar and a cloud.
e: cellar: into the cloud | v
e>t | v
g: 4 gaps | v | 80
n: | v | | And the devices in the buses: 200 of them are from 2009
# Go through the table | What's on the left, but not at the top?
t: paper tickets are missing! | r
g: 5 gaps | r | 100
n: | r | | 9% of the passengers pay in cash. They'd simply been forgotten. The table found them
`),
anim("Three stops to the goal","E and F",`
box a 0,0.2,2.7 Bus stop 1 | | x
box b 3.07,0.2,2.7 Bus stop 2 | | x
box c 6.14,0.2,2.7 Bus stop 3 | | x
box d 9.2,0.2,2.7 Goal | 1 ticket for all | v
box k 0,1.7,11.9 Benefit for passengers | | x | 0
note n 0,3.1,11.8 5 gaps, 600 buses, 8 months. All on one weekend? | | x
# E: what belongs together? | Packages, and what they need.
a: price rule | t
b: 1 customer list, login | t
c: new app, new devices | t
n: | t | | The app needs the login, the login needs the list, and everything needs the price rule. So the order is already clear
# The first stop | A small thing that already helps.
a: "both tickets are valid" | t
k: a lot, with no technology | t | 40
n: | t | | From February, North simply accepts tickets from South. An agreement, no app. The best step is often the simplest one
# F: when, and for how much? | With a calendar.
b: March, 180,000 | g
c: May, 600,000 | g
k: more and more | t | 75
n: | g | | Not in September: that's when school starts, and the buses are full. That was in no drawing, it came from a driver
# Every stop works | In case the money runs out.
c>d | t
k: the goal | t | 100
n: | t | | After each stop you could stop. That's what the transition architectures are for
`),
anim("On the building site","G: and then came the devices",`
box t 0,1.2,2.6 Team | builds the app | b
box v 4.2,0,3 Contract | 5 points | v
box b 4.2,1.2,3 People of the board | | v
box g 4.2,2.4,3 Old bus | device from 2009 | x
box k 9.2,1.2,2.7 Calendar | | x
note n 0,3.8,11.8 The team's been building since March. You sit in on Tuesdays, and listen | | x
# The deal | Half a page, both sign.
t>v | v
v: signed | t
n: | v | | Shared login, shared customer list, works without a signal, speaks two languages, data stays in the country
# A look in April | It's nearly right.
v: 4 of 5 are right | g
g: can't do the login! | r
n: | r | | 200 old devices don't know the new login. New ones only arrive in August
# An honest request | Instead of a secret trick.
t>b exception, please | b
b: how dangerous is it? | g
n: | g | | Without the login on 200 buses, some passengers could travel on someone else's ticket. Damage: small. Without an exception: no start in May
# Yes, but | Until 31 August.
b>k | t
k: exception until 31 August | t
b: yes, with a date | t
n: | t | | On 1 September the calendar asks. A dispensation, as it should be
`),
anim("It's running. And now?","H: the next letter",`
box z 0,1.2,2.8 Goal | 10 seconds, all buses | v
box m 4.5,1.2,2.8 Clock | | x
box w 4.5,2.6,2.8 Letter | | x
box e 9.2,1.2,2.7 Decision | | x
note n 0,4,11.8 It's June. Everybody's celebrating. Is phase G over now, and the circle, too? | | x
# Measure | The number from phase A.
z>m | v
m: 12 seconds, all buses | g
n: | g | | Nearly. Nobody talks about "app delivered", but about 12 instead of 10 seconds
# A small letter | "Could the button be larger?"
w: larger button | b
w>e | b
e: just do it | t
n: | t | | A simplification. No board, no circle. Tomorrow it's bigger
# A medium one | "Bicycles need tickets as well."
w: tickets for bikes | b
e: B to F, in part | g
n: | g | | Incremental: a new product within the same plan
# A large one | "The railway would like to join in."
w: the railway wants to join | r
e: a new request | v
n: | v | | Re-architecting. Back to the start, with a new letter. But this time you've got a repository, a board that works, and people who trust you
`));
ask("gov","A project has implemented 6 of 10 features from the specification. All 6 follow it exactly, and nothing extra was built. Which level is that?",["Conformant","Compliant","Consistent","Non-conformant"],1,"Something's still missing, but everything that's there is covered by the specification and follows it: compliant.");
ask("adm","The CFO has much power but little interest in your project. How do you deal with them?",["Invite them to every workshop","Keep them satisfied: brief, relevant, no surprises","Ignore them","Send all the documents"],1,"High power and low interest: keep satisfied.");
ask("adm","In which phase do you first name concrete products?",["Phase A","Phase B","Phase E","Phase H"],2,"In E, solution building blocks (SBBs) take the place of the product-neutral ideas.");
