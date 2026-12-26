// ===== EXPERT =====
into("metamodel",
anim("The thread from goal to server","Traceability",`
box a 0,0.2,2.2 Goal | 5 days, not 20 | v
box b 2.42,0.2,2.2 Capability | check damage | v
box c 4.84,0.2,2.2 Process card | assess photo | g
box d 7.26,0.2,2.2 Claims app | | b
box e 9.7,0.2,2.2 Server | no. 114 | t
box q 0,1.7,11.9 Question | | x
note n 0,3.1,11.8 500 programs, 2,000 servers. Somebody pulls a plug. Who notices? | | x
# Tie the parts together | With a verb each time.
a>b needs | v
b>c consists of | g
c>d uses | b
d>e runs on | t
n: | t | | The metamodel says which kinds of things there are, and which links are allowed between them
# From right to left | "Server 114 fails tonight."
q: what does server 114 affect? | r
e: down | r
d: down | r
c: stands still | r
a: in danger | r
n: | r | | Follow the thread backwards, and you know whom to ring up. Without a thread: 40 emails
# From left to right | "We no longer need this goal."
q: what can we switch off? | t
a: dropped | x
b: . | x
c: . | x
d: nobody needs it | t
e: can go | t
n: | t | | The other direction saves money: whatever no longer hangs on a goal may go
# Keep it small | The thread must be true.
q: who keeps the links up to date? | g
n: | g | | Better five kinds of things that are right than fifty that nobody looks after. An untrue model is worse than none
`),
anim("What may be joined to what?","A small metamodel",`
box o 0,0,2.6 Employee | actor | g
box r 0,1.8,2.6 Badge role | | g
box p 4.6,0,2.8 Process card | | g
box s 4.6,1.8,2.8 Service bell | business service | g
box a 9.1,0,2.8 Claims app | logical component | b
box d 9.1,1.8,2.8 Table data | entity | b
note n 0,3.3,11.8 Like grammar: it doesn't say WHAT you write, but which sentences are allowed | | x
# People don't do processes | Roles do.
o>r has | g
n: | g | | "Mia checks damage" is wrong the moment Mia goes on holiday. "Mia is a claims handler" stays right
# What you offer | And how it comes about.
r>s | g
p>s makes possible | g
n: | g | | The service: what you offer outwards ("report damage"). The process: how it's done inside. Processes change more often
# With which program? | It supports the service.
a>d reads, writes | b
n: | b | | Logical: "a claims app". Physical: "ClaimSoft 9.2 on server 114". First logical, then physical, on every layer
# A forbidden sentence | "The table employs Mia."
!d
!o
d: can't employ anybody | r
n: | r | | That isn't in the metamodel, so the tool doesn't let you draw it. This way, drawings by 20 people fit together
`),
anim("List, table, drawing","Catalog, matrix, diagram",`
box q 0,1.2,2.8 Question | | b
box c 4.6,0,3 List | catalog | x
box m 4.6,1.2,3 Table | matrix | x
box d 4.6,2.4,3 Drawing | diagram | x
box e 9.2,1.2,2.7 Boss | | b
note n 0,3.8,11.8 There are dozens of artifacts in TOGAF. But only three kinds, and each answers a different question | | x
# What is there? | One thing under the other.
q: which programs do we have? | b
q>c | t
c: 312 programs | t
n: | t | | A catalog: a list of one kind of thing. Always the first step, because the other two live from it
# What goes with what? | Two lists, crossed.
q: who uses which? | b
q>m | g
m: departments x programs | g
n: | g | | A matrix. An empty row or a full column catches your eye. In a drawing, you'd never see that
# How does it hang together? | For people who don't like lists.
q: what depends on what? | b
q>d | v
d: 9 boxes | v
d>e | v
e: "ah!" | v
n: | v | | A diagram. Drawn from the other two, for one question. That's why it can stay small
# Learn it for the exam | By the word at the end.
c: … catalog | t
m: X / Y matrix | g
d: … diagram | v
n: | t | | "Application/Function matrix": the slash tells you which two lists are being crossed. No need to learn all of them by heart
`),
anim("What goes in, what comes out","The papers of the phases",`
box a 0,0,2.6 Letter | request | x
box b 3.1,0,2.6 Contract | statement of work | x
box c 6.2,0,2.6 Folder | definition | x
box d 9.3,0,2.6 List | requirements | x
box e 9.3,2,2.6 Calendar | migration plan | x
box f 6.2,2,2.6 Contract 2 | architecture contract | x
box g 3.1,2,2.6 Report | compliance | x
box h 0,2,2.6 Letter 2 | change request | x
note n 0,3.4,11.8 Eight papers. Follow them round once, and half of the exam falls into place | | x
# A | Something goes in, something comes out.
a: into A | b
a>b | b
b: out of A | b
n: | b | | Request in, Statement out. Together with the vision
# B, C, D | Two folders that keep growing.
b>c | t
c: from B, C, D | t
c>d | t
d: from B, C, D | t
n: | t | | The definition document says how it LOOKS. The requirements specification says what it must FULFIL, in a way you can measure
# E and F | From the folder to the calendar.
d>e | g
e: draft in E, final in F | g
n: | g | | Likewise the roadmap: it begins with a draft and becomes final in F. "Draft or final?" is a popular question
# G and H | Contract, check, and the next letter.
e>f | v
f: in G | v
f>g | v
g: in G | v
g>h | v
h: into H | v
n: | v | | And if the change is large, there's a new request. The circle's closed
`));
mod("metamodel","gov",{id:"eareal",title:"Real stories: with and without a plan",short:"Real stories",blurb:"An FBI program for $170 million that never went live, a health service that wanted to replace everything, and a small country that connected its databases.",
lede:"Three <b>true stories</b> about the city plan for software. Twice it was missing, or too big. Once it was so small and clear that a whole country has worked with it since 2001. <b>For each picture, ask yourself which phase would have helped.</b>",
tags:["FBI Virtual Case File","NHS","X-Road","lessons"],
analogy:{icon:"🗺️",t:"Three building sites",p:"One had no plan. One had a plan that wanted to pull down the whole city at once. One only agreed on <b>how the roads meet</b>, and let everybody build their own houses."},
remember:["No picture of the whole means that every project guesses.","Replacing everything at once is the riskiest of all plans.","A few firm rules for the connections can carry a whole country."],
traps:["\"That only happens to the state.\" Company failures are just less public.","Copying the technology from a success, and forgetting the rules and laws around it."],
qc:[{q:"What did the inspectors list among the causes of the FBI's failed Virtual Case File?",o:["Computers that were too slow","Requirements that kept changing, and no enterprise architecture","Too few users","Too little money at the start"],a:1,e:"The report names poorly defined, slowly evolving requirements, unrealistic schedules, changing managers and the lack of an enterprise architecture."},{q:"What does Estonia's X-Road do?",o:["It keeps all the data in one central database","It connects existing databases, and each stays with its owner","It replaces all government programs","It's a road for buses"],a:1,e:"The databases stay where they are. What's shared are the rules for exchanging data."}]},`
Case management: A program in which everything about a case is kept, for example with the police.
Once-only principle: You tell the state something only once, and the authorities pass it on among themselves.
Wholesale replacement: Exchanging all the old systems for new ones at once.
Data exchange layer: A shared, secure way for programs to talk to each other.`,
{h:"Watch it happen"},
anim("170 million for nothing","The FBI's Virtual Case File",`
box f 0,1.2,2.8 Police FBI | | b
box a 4.4,0,3 Old system | outdated | r
box n1 4.4,1.2,3 New program | | x
box p 4.4,2.4,3 Plan of the whole | | x
box g 9.2,1.2,2.7 Bill | | x
note n 0,3.8,11.8 USA, from 2001. The FBI wants to replace its old program for case files | | x
# The start | Urgent, important, with a lot of money.
f>n1 | b
n1: to replace the old one | b
p: not there | r
n: | r | | There was no enterprise architecture, so no picture of what it had to fit in with
# The wishes grow | Every month something new.
f>n1*3 | r
n1: scope grew by about 80% | r
n: | r | | That's what one of the project managers estimated. Without a plan, nobody can say: "that isn't part of it"
# The driver keeps changing | In about three years.
f: 15 IT managers | r
n1: goal keeps moving | r
n: | r | | 15 people in key posts, among them 5 IT directors and 10 project managers. Each began from the beginning
# December 2003 | The first delivery.
n1: not accepted | r
g: $170 million | r
n: | r | | In the spring of 2005, the program was given up. The old one had to carry on
# What would have helped? | Name the phases.
p: A: scope B-D: target | t
n1: E: small steps | t
f: G: one contract, dates | t
n: | t | | According to the inspectors, the contract had no firm milestones and no penalties. Phases A, E and G are about exactly that
`),
anim("Replace everything?","The British health records",`
box p 0,1.2,2.8 Patient | 1 record for each | b
box m 4.4,1.2,3 Ministry | | v
box a 9,0,2.9 Hospital 1 | own system | b
box b 9,1.2,2.9 Hospital 2 | own system | b
box c 9,2.4,2.9 Hospital 3 | own system | b
note n 0,3.8,11.8 England, from 2002. By 2010, every patient is supposed to have an electronic record | | x
# The plan | New systems for everybody, ordered from the top.
m>a | v
&m>b | v
&m>c | v
m: replace everything | v
n: | v | | The goal's good. The way: exchange the systems wholesale, in a whole region at a time
# But they're all different | Every hospital works in its own way.
a: "doesn't fit us" | r
b: waiting | r
c: waiting | r
n: | r | | In the north, the Midlands and the east, in seven years only 4 of 97 systems had been delivered to acute hospitals
# 2011: the auditors | They look at what's come of it.
m: £2.7 billion spent | r
n: | r | | "Not value for money." And no reason to believe that it would be any different with the remaining 4.3 billion
# Turning round | Keep what's there and connect it.
m: connect them | t
a: own system stays | t
b: own system stays | t
c: own system stays | t
n: | t | | The ministry gave up replacing everything. Building on what's there and getting it to work together is a decision as well, and one that belongs in phase E
`),
anim("Only the roads are shared","Estonia's X-Road",`
box u 0,1.2,2.4 Citizen Mia | | b
box x 4,1.2,3.2 Road rules | X-Road, since 2001 | x
box a 8.9,0,3 Table of residents | one office | t
box b 8.9,1.2,3 Table of cars | another office | t
box c 8.9,2.4,3 Table of health | the hospitals | t
note n 0,3.8,11.8 A country with 1.3 million people and hundreds of databases. Put everything into one? | | x
# No large database | Everybody keeps their own.
a: stays there | t
b: stays there | t
c: stays there | t
n: | t | | That would be dear, dangerous, and an argument for years about who's in charge
# Only one shared thing | How do we talk to each other?
x: signed, encrypted, logged | v
x>a | v
&x>b | v
&x>c | v
n: | v | | Each one connects once, and then they can reach all the others. If they're allowed to
# What Mia notices | She says it only once.
u>x I've moved | b
x>a new address | v
b: asks there | t
c: asks there | t
n: | t | | The once-only principle: the state may not ask you again for what it already knows. That's a rule, not technology
# And today? | It has spread.
x: 2,300 services (2018) | t
n: | t | | More than twenty countries use the idea. A few firm rules for the connections, and freedom for all the rest: the shortest city plan in the world
`),
anim("Three stories side by side","What you take with you",`
box a 0,0,3 Police FBI | | r
box b 0,1.2,3 Hospital England | | g
box c 0,2.4,3 Estonia road | | t
box q 4.6,1.2,3 Question | | b
box e 9.2,1.2,2.7 You | | v
note n 0,3.8,11.8 Ask all three the same questions, and it becomes clear | | x
# Was there a picture of the whole? | The city plan.
q: a plan of the whole? | b
a: no | r
b: yes, far too big | g
c: yes, tiny | t
n: | b | | None is bad. But "everything new for everybody" is also bad. The best one was the smallest
# Could you have stopped halfway? | Transition steps.
q: useful halfway? | b
a: no, nothing to use | r
b: hardly | r
c: from the first connection | t
n: | t | | With X-Road, the first two offices already had something from it. With the others, you had to wait for the end
# Who decides for how long? | People, not paper.
q: same people in charge? | b
a: 15 managers | r
c: a law and an office | t
b: from above, far away | g
n: | g | | A plan that nobody stands up for is only a file
# Your three questions | For every project from now on.
e: whole? halfway? who? | t
q: ask these three | t
n: | t | | Where does it fit in? What do we have if we stop halfway? Who stands up for it in three years, too?
`));
mod("eareal","prac",{id:"eaexam",title:"Exam and interview",short:"Exam & interview",blurb:"What the two exam parts want from you, how the points are given, a plan for six weeks, and the question from the board.",
lede:"The exam checks whether you know <b>TOGAF's own words</b>. The interview checks whether you can manage <b>without them</b>. You practise both here. Dates and rules change, so check them with The Open Group before you book.",
tags:["OGEA-101","OGEA-102","gradient scoring","interview"],
analogy:{icon:"🎼",t:"Theory and concert",p:"Part 1 asks whether you can read notes. Part 2 asks which piece fits this evening. And in the interview you <b>play</b>, and nobody wants to hear the word \"semiquaver\"."},
remember:["Part 1: 40 questions, 60 minutes, 24 correct are enough.","Part 2: 8 scenarios, 90 minutes. The second-best answer earns points, too.","With the board, talk about money, time and risk, never about phases."],
traps:["Answering from your own experience instead of from the standard.","Looking everything up in part 2. You've got about 11 minutes per scenario."],
qc:[{q:"In part 2, two answers sound right. What decides?",o:["The longer one","Which one does exactly what TOGAF provides for in this phase and for this role","The one with the most technical terms","Your own experience"],a:1,e:"It's about the standard. First look for phase and role in the text, then compare the answers with that."},{q:"The board asks: \"What does enterprise architecture bring us?\" What's the best beginning?",o:["\"The ADM has ten phases …\"","\"We pay for three programs that do the same thing. I can show you which\"","\"TOGAF is the most widely used framework\"","\"A repository\""],a:1,e:"A concrete problem of theirs, with a number. The method interests them later, if at all."}]},`
Gradient scoring: The best answer earns the most points, the next best fewer, and the wrong one none.
Distractor: The answer that sounds good but is wrong.
Combined exam: Both parts on one day.
Scenario question: A short case with a role for you: what do you do next?`,
{h:"Watch it happen"},
anim("40 questions in an hour","Part 1: Foundation",`
box a 0,0.2,3 Question | | b
box b 4.45,0.2,3 Answer | 1 of several | x
box c 8.9,0.2,3 Clock | | x
box p 0,1.7,11.9 Points | 24 of 40 are enough | x | 0
note n 0,3.1,11.8 Words, phases, papers. No case, no tricks. But their exact words | | x
# How much time? | Quick arithmetic.
>>> 60 * 60 / 40
~ 90.0
c: 90 seconds each | b
n: | b | | That's a lot, if you know the words. And very little, if you begin to think about what they might mean
# Know it: go on | Not sure: mark it.
a: easy | t
b: 25 seconds | t
p: 20 | t | 50
n: | t | | First round: everything you know. That takes half an hour and calms you down
# Second round | Cross out what's certainly wrong.
a: marked | g
b: 2 of 4 left | g
p: 28 | t | 70
n: | g | | "In which phase …?" Think of the question of the phase: where to, what, which packages, when, built right, still right?
# The most frequent traps | Pairs that sound alike.
b: request or statement? | r
n: | r | | Request and statement, viewpoint and view, ABB and SBB, compliant and conformant, E and F. Know these five pairs, and you've nearly passed
`),
anim("Second best is worth something, too","Part 2: Practitioner",`
box s 0,1.2,2.8 Book scenario | a page of text | b
box a 4.4,0,3 Answer 1 | | x
box b 4.4,1.2,3 Answer 2 | | x
box c 4.4,2.4,3 Answer 3 | | x
box d 4.4,3.6,3 Answer 4 | | x
box p 9.2,1.2,2.7 Calculator | | x
note n 0,5,11.8 8 cases, 90 minutes. You may look things up in the standard. All four answers sound sensible | | x
# Read the end first | The question, then the case.
s: who am I? which phase? | v
n: | v | | "You're the chief architect, and the vision has been approved." So you're after A. Half of the answers are out already
# Not all are equally wrong | That's how points are given.
a: 5 points | t
b: 3 points | g
c: 1 point | g
d: 0 points | r
n: | g | | There's one that's quite wrong. Find it first: it usually skips a phase, or forgets the stakeholders
# How many do you need? | 24 of 40.
>>> best, second = 5, 3
>>> 8 * second, 4 * best + 4 * second
~ (24, 32)
p: 8 x second best = 24 | t
n: | t | | Just enough, even if you're never quite right! So don't fight for the last point, keep moving
# Time | You can look things up, but it takes time.
>>> round(90 / 8)
~ 11
s: 11 minutes each | b
n: | b | | Look something up twice in total, not twice per question. Know beforehand which chapter is where
`),
anim("Six weeks to the exam","A learning plan",`
box a 0,0.2,2.6 Book this guide | weeks 1 and 2 | x
box b 3.1,0.2,2.6 Lab library | week 3 | x
box c 6.2,0.2,2.6 Book standard | week 4 | x
box d 9.3,0.2,2.6 Test exams | weeks 5 and 6 | x
box w 0,1.7,11.9 Certainty | | x | 0
note n 0,3.1,11.8 45 minutes a day. Not 8 hours on Sunday: your head forgets in between | | x
# Understand | The pictures first.
a: beginner to advanced | t
w: I know what it's about | b | 30
n: | b | | Say the question of every phase aloud, while brushing your teeth. A to H, until it's boring
# Do it yourself | The city library, ten pages.
b: 1 page per phase | t
w: I know why | t | 55
n: | t | | Whoever has once written a vision never again confuses it with the statement
# In the original | Their words, not mine.
c: chapters on the phases | t
w: I know their words | t | 70
n: | t | | This guide explains it simply. The exam asks in the wording of the standard. So read the ADM chapters yourself
# Practise | And look at every mistake.
d: 6 test exams | t
w: 80% in the tests: book it | t | 90
n: | t | | For every mistake: which pair of words did I confuse? After three tests, you'll only have five words left on your list
`),
anim("Two minutes with the board","The interview",`
box b 0,1.2,2.8 Boss | "what does EA bring us?" | b
box y 4.6,1.2,2.8 You | | v
box k 9.2,1.2,2.7 Impression | | x
note n 0,2.8,11.8 The most frequent question in every interview for enterprise architects. You have two minutes | | x
# With the book | "The ADM is an iterative method …"
y: phases, artifacts, metamodel | r
y>b | r
k: "a theorist" | r
n: | r | | All of it right. And nobody in the room knows afterwards why they should pay you
# With a question | First find out what hurts.
y>b what takes too long? | v
b: "every new product" | b
n: | v | | Now you're both talking about the same thing. And about their problem, not your method
# With an example | Before, measure, after.
y: "3 claims apps, now 1" | t
y>b | t
k: "they've done that" | t
n: | t | | "It took 20 days, because three programs didn't talk to each other. We closed two of them. Now it's 6." Four sentences
# "And if a team doesn't want to?" | It always comes.
b: "and if they refuse?" | b
y: ask for their reason | t
k: hired | t
n: | t | | "Then I first listen. Either the rule's wrong, or they get an exception with a date." Nobody wants an architecture police
`));
into("handson",
anim("The library: what's coming","The lab in one picture",`
box a 0,0.2,2.6 Library today | 12 branches, paper cards | b
box b 3.1,0.2,2.6 Drawing | A to D | x
box c 6.2,0.2,2.6 Calendar | E and F | x
box d 9.3,0.2,2.6 Library digital | in 3 years | x
box f 0,1.7,11.9 Folder | your ten pages | x | 0
note n 0,3.1,11.8 90,000 readers, a catalogue from 1998, 1.5 million euros. You're the architect | | x
# Pages 1 and 2 | Rules and the vision.
a: 5 principles, 3 goals | b
f: 2 pages | t | 20
n: | b | | The mayor should understand page 2 in two minutes. Test it on somebody at home
# Pages 3 to 6 | Four domains and the table.
b: capability, words, server, gaps | v
f: 6 pages | t | 60
n: | v | | "Work" and "copy" are two things: one novel, 14 books on the shelf. If you miss that, the whole data model goes wrong
# Pages 7 and 8 | Packages and order.
c: 6 packages, 2 steps | g
f: 8 pages | t | 80
n: | g | | What do the readers have after the first step? If the answer is "nothing yet", pack it differently
# Pages 9 and 10 | A contract and a letter.
d: contract, exception, change | t
f: 10 pages | t | 100
n: | t | | "The university wants to join in." Small or large? After that, explain the whole thing to somebody in ten minutes
`),
anim("Does the money last?","A check for pages 7 and 8",`
box a 0,0.2,2.7 Parcel login | 150,000 | x
box b 3.07,0.2,2.7 Parcel catalogue | 400,000 | x
box c 6.14,0.2,2.7 Parcel e-books | 350,000 | x
box d 9.2,0.2,2.7 Parcel branches | 450,000 | x
box k 0,1.7,11.9 Coins | 1.5 million | x | 0
note n 0,3.1,11.8 Four big packages, one budget. Work it out before you promise it | | x
# Add it up | It looks good.
>>> packages = [150, 400, 350, 450]
>>> sum(packages)
~ 1350
k: 1,350,000 of 1.5 million | t | 90
n: | t | | In thousands of euros, made-up numbers. 150,000 left. All good?
# And running it? | Three years of operation.
>>> sum(packages) + 3 * 60
~ 1530
k: 1,530,000: too much | r | 100
n: | r | | Servers, licences and support: 60,000 a year. The item that's missing in nearly every first plan
# Cut something | But which one?
d: only 6 of 12 branches | g
>>> 150 + 400 + 350 + 225 + 3 * 60
~ 1305
k: 1,305,000 | t | 87
n: | g | | Not a bit less of everything. Leave out something whole that can come later. The other branches are the next step
# Keep a reserve | Something always turns up.
>>> round((1500 - 1305) / 1305 * 100)
~ 15
k: 15% in reserve | t | 87
n: | t | | 10 to 20% is common. Write it down openly, instead of hiding it in the packages
`));
ask("adm","In part 2 of the exam, you're unsure between two answers. Which one do you rather cross out?",["The one that involves the stakeholders","The one that skips a phase or begins with a product","The longer one","The one that mentions the vision"],1,"Answers that skip steps or start with a solution are typical distractors.");
ask("prac","A country connects hundreds of databases without merging them. What do they have to agree on above all?",["One common database product","Rules for exchanging data: format, identity, permission","The same programs for everybody","The same screen colours"],1,"That's the idea behind Estonia's X-Road: shared rules for the connections, freedom for the rest.");
ask("gov","All 10 required features were built as specified, plus 2 that nobody ordered. Which level is that?",["Compliant","Fully conformant","Conformant","Consistent"],2,"Complete, with extras: conformant. Without the extras it would be fully conformant.");
levels([["Beginner",["zero","ea","adm","vision"]],["Intermediate",["domains","bizarch","transition","governance"]],["Advanced",["content","practice","largeea","fullround"]],["Expert",["metamodel","eareal","eaexam"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);if(f>=0)o.blocks[f].facts[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
