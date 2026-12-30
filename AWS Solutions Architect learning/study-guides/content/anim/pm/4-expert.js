// ===== EXPERT =====
into("prince2",
anim("=Management by exception","Who decides at 5%, at 9% and at 14%?",`
box b 0,0.2,3.2 Corporate level | business layer | v
box p 0,2,3.2 Project board | stage by stage | a
box m 0,3.8,3.2 Project manager | day to day | b
box t 0,5.6,3.2 Team manager | products | t
box c 7,3.8,4.6 Cost forecast | on plan | t | 40
note n 4,0.2,7.8,1.4 The tolerance for the stage is plus 10%. As long as nobody expects more, the board can do its own work | | x
# Plus 5% | Within the tolerance.
t>m | t
c: + 5% | t | 52
n: | t | | The project manager steers alone. The board reads it in the highlight report. No meeting
# Plus 9% | Close, but still inside.
c: + 9% | g | 68
m: takes measures | g
n: | g | | Still their decision. A good project manager gives a warning now, even if they don't have to
# Forecast plus 14% | Not spent yet, but foreseeable.
c: + 14% expected | r | 92
m>p exception | r
n: | r | | Not when the money is gone, but when the forecast goes above the limit. That's what an exception report is for
# The board decides | Three possibilities.
p>m exception plan | a
m: new plan for the stage | b
n: | a | | Go on with an exception plan, change the scope, or stop early. If even the tolerance of the whole project is in danger, the board must go further up
# One level further | The project's own limit.
p>b | r
b: checks business case | v
n: | v | | Each level gives the one below it a frame and only looks again when the frame no longer holds. That saves everybody's time
`));
into("programme",
anim("=Three tranches with an exit","The programme could end after each one",`
box v 0,0.2,2.8 Vision | no data centre | a
box a 0,2,2.8 Tranche 1 | platform, payments | b
box b 4.5,2,2.8 Tranche 2 | 31 systems | x
box c 9,2,2.8 Tranche 3 | the rest | x
box g 4.5,0.2,2.8 Gate | closed | x
box m 9,0.2,2.8 Benefits | 0 | x | 0
note n 0,3.7,11.8 Three years ahead. Nobody can plan that in detail, and nobody has to | | x
# Tranche 1 | Plan in detail only what's near.
v>a | a
a: live | t
a>m | t
m: first figures | g | 20
n: | b | | The most important system first. After that, we know what a migration really costs
# The gate | Three questions.
a>g | b
g: benefit? reason? ability? | g
n: | g | | Did the benefit come? Is the reason still valid? Can we do the next part? Releases still take five weeks: not good enough
# Corrected | Five weeks for automation, then go on.
g>b | t
b: waves of 6 to 8 | b
n: | t | | Expensive? Without it, 31 systems would have been given the same weakness
# The world changes | A competitor is taken over.
v: + 12 foreign systems | r
b: 25 done, 12 new | g
m: more than expected | t | 60
n: | r | | In a project, that would be a disaster of scope. A programme takes it in, because the target is a state and not a list
# And if it stopped here? | The islands of stability.
c: stopped | x
m: 60% stays | t | 60
n: | a | | The company works in a state that makes sense by itself. That's the test for a good cut between tranches
`));
into("benefits",
anim("=The benefits map, from right to left","How you find out what has to be built",`
box z 9.4,1.2,2.4 Goal | less fixed cost | a
box? b 6.3,1.2,2.6 Benefit | | t
box? o 3.2,1.2,2.6 Outcome | | v
box? c 0,0.2,2.6 Project | | b
box? d 0,2.2,2.6 Change | | g
box? x 6.3,3,2.6 Disbenefit | | r
note n 0,4.6,11.8 Many begin on the left: "We'll build a platform." Begin on the right | | x
# Which number? | The benefit.
+b
z>b | a
b: lease −450,000 € | t
n: | t | | Measured today from the invoice, owned by the CFO, due from January of year 4
# What must be different? | The outcome.
+o
b>o | t
o: all racks empty | v
n: | v | | ALL racks. 95% bring nothing, because the hall is only rented as a whole. This sentence changes the plan
# What does it take? | Project and change.
+c
+d
o>c | v
&o>d | v
c: move 40 systems | b
d: switch off 6, host 1 | g
n: | g | | Seven systems don't need a project at all, only a decision. On the left alone, nobody would have noticed that
# Who loses? | The other side.
+x
o>x | r
x: night allowances gone | r
n: | r | | Those affected must hear about it from you and early, with an offer. Otherwise, they hear it from others
# Check | Every box needs a way to the right.
!c d o b z
n: | a | | If a project has no arrow that ends at a benefit, it shouldn't be in the programme
`),
anim("=Double counting comes to light","Three projects, one saving",`
box a 0,0.2,2.8 Payments | saves 300 | b
box b 0,1.9,2.8 Platform | saves 300 | b
box c 0,3.6,2.8 Automation | saves 200 | b
box s 4.5,1.9,2.8 Sum | 800 | t
box p 9,1.9,2.8 Budget IT ops | 420 in total | x
note n 0,5.3,11.8 In thousands of euros per year. Three business cases, all approved | | x
# Added up | Impressive.
a>s | b
&b>s | b
&c>s | b
n: | t | | 800,000 a year. The programme looks excellent
# Compare | What's in the budget at all?
s>p | r
p: you can't save 800 of 420 | r
n: | r | | Nobody can save more than is spent. So somebody is counting the same thing twice
# Look into the profiles | The same line three times.
a: night shift + licences | r
b: night shift | r
c: night shift, less rework | r
n: | r | | All three count the night shift. Each needs the other two for it to disappear
# Count once | One benefit, one owner.
a: licences 90 | t
b: 0, enables it | g
c: rework 30 | t
s: 90 + 30 + 210 = 330 | t
p: 210 for the night shift | t
n: | t | | The night shift belongs to the programme, once, with the head of operations as the owner
# What follows | A smaller number that holds.
s: 330, confirmed | a
n: | a | | Has the programme become worse? No, only more honest. And the CFO will deduct exactly this number from the budget
`));
into("progov",
anim("=The gap between two green projects","A dependency has no owner",`
box a 0,0.2,2.8 Platform | green | t
box b 9,0.2,2.8 Data | green | t
box d 4.5,0.2,2.8 Private link | | x
box p 4.5,2,2.8 Programme | Amir | v
note n 0,3.7,11.8 Both projects report green. Together, they're red | | x
# Two plans | Two dates.
a: delivers day 66 | t
b: needs it on day 60 | t
n: | t | | Platform is within its tolerance. Data hasn't noticed anything. Nobody has done anything wrong
# Day 60 | The collision.
b>d | r
d: not there | r
b: 4 people wait | r
n: | r | | Six days × four people. And the date was in both plans, only never side by side
# With a dependency list | The same six weeks earlier.
a>p 66 | b
&b>p 60 | b
p: D2: −6 days | r
n: | v | | The programme only asks for the handovers: what, by when, promised by when? The gap shows at once
# Solve it cheaply | Three options.
p>a test link first? | v
d: test link on day 55 | t
b: starts with test data | t
n: | t | | Data doesn't need the final link at first. A question that nobody asks as long as both are green
# Agree | A definition of "delivered".
d: accepted by the taker | a
n: | a | | Delivered is what the taker has accepted, not what the giver has sent. That one sentence prevents half of all arguments
`));
into("portfolio",
anim("=WSJF: the small one goes first","Three ideas, one team",`
box x 0,0.2,2.8 X Payments | delay 26, size 8 | b
box y 0,1.9,2.8 Y Certificates | delay 21, size 3 | t
box z 0,3.6,2.8 Z Warehouse | delay 26, size 13 | v
box t 4.6,1.9,2.6 Team | one at a time | x
box k 8.9,1.9,2.9 Lost value | 0 | r
note n 0,5.3,11.8 Each week of waiting costs value: X 26, Y 21, Z 26 | | x
# By importance | X, Z, Y.
x>t | b
z>t | v
y>t | t
k: 1,258 | r
>>> def lost(order, w={"X": (26, 8), "Y": (21, 3), "Z": (26, 13)}):
...     t = total = 0
...     for i in order: t += w[i][1]; total += t * w[i][0]
...     return total
>>> lost("XZY")
~ 1258
n: | r | | X takes 8 weeks, meanwhile Y and Z wait, then Z 13 weeks. The small thing comes last and has cost value for 24 weeks
# By WSJF | Delay divided by size.
y: 21 / 3 = 7.0 | t
x: 26 / 8 = 3.25 | b
z: 26 / 13 = 2.0 | v
n: | g | | How much waiting do we end per week of work? Y wins, although its value is the lowest
# In the new order | Y, X, Z.
y>t | t
x>t | b
z>t | v
k: 973 | t
>>> lost("YXZ")
~ 973
n: | t | | The same work, the same 24 weeks, almost a quarter less value lost. Only the order is different
# The limits | It's only as good as the numbers.
k: 973, if the figures hold | g
n: | a | | Laws, dependencies and scarce skills change the order. WSJF starts the discussion, it doesn't replace it
`));
into("recovery",
anim("=Go or no-go","Two days before the cutover",`
box c 0,0.2,3 Criteria | 8, agreed early | b
box s 4.4,0.2,3 State | 7 of 8 | g | 88
box d 8.8,0.2,3 Decision | sponsor | x
box p 4.4,2,3 Pressure | "date is public" | r
box r 0,2,3 Rollback | tried, 24 min | t
note n 0,3.7,11.8 Three support agents haven't been trained yet | | x
# The pressure | It always comes now.
p>d | r
d: "then let's just go" | r
n: | r | | Everybody's tired, the date is known. This is the worst moment to make up rules
# The agreement | Six weeks old, from a calm day.
c>d | b
d: one must open = no go | b
n: | b | | The rule was made when nobody had an interest in the answer. That's its value
# Solve instead of discuss | What does it take?
s: 3 people, 2 hours | v
s>c | v
s: 8 of 8 | t | 100
n: | v | | A clear criterion turns the discussion into a task: training on Thursday, 2 hours
# Go | With a way back.
c>d | t
&r>d | t
d: go, stop until 02:30 | t
n: | t | | At 02:30, the last moment for the way back is reached. That's also fixed, and who calls it
# And with no way back? | Then in small groups.
r: not possible | r
d: 1%, 10%, 50%, 100% | a
n: | a | | If you can't go back, don't do everything at once. A small group first, with a pause and a measurement in between
`),
anim("=\"The data has arrived\" isn't \"it works\"","What public reports on failed openings have in common",`
box t 0,0.2,2.8 Technology | finished | t
box p 4.5,0.2,2.8 People | not practised | r
box q 9,0.2,2.8 Quantity | never tested | r
box o 4.5,2,2.8 Opening day | | x
box? r 9,2,2.8 Rehearsal | everything, for real | a
note n 0,3.7,11.8 Three openings: an airport terminal, a bank, a government website | | x
# Terminal 5, 2008 | The building was ready.
t>o | t
p/o | r
o: 636 flights cancelled | r
n: | r | | In the first 11 days, 15% of flights were cancelled, and over 23,000 bags were sorted by hand. The committee named training and testing
# A bank, 2018 | The data was there.
t: data moved | t
q/o | r
o: 5.2 million customers | r
n: | r | | TSB: the data was moved successfully, the platform had failures straight away. Normal operation took from April to December
# A website, 2013 | Contracts before requirements.
t: built until the last day | g
o: order 56 → 209 million | r
n: | r | | HealthCare.gov: the auditors found missing planning and oversight, and later also too little planning of capacity
# The common point | The first real test was opening day.
+r
r>p | a
r>q | a
p: practised | t
q: tested at 2 × peak | t
n: | a | | A dress rehearsal with real quantities, the real people and the real night. And if it fails: good, that's what it was for
# Then | A dull opening.
t>o | t
&p>o | t
&q>o | t
o: nothing happens | t
n: | t | | The best opening day is one nobody writes about
`));
into("pminternals",
anim("=Merge bias, by hand","Why plans with many chains are always too early",`
box a 0,0.2,2.8 Chain 1 | on time: 50% | b
box b 0,1.9,2.8 Chain 2 | on time: 50% | v
box m 4.6,1,2.6 Milestone | needs both | x
box p 8.9,1,2.9 Probability | ? | x
note n 0,3.6,11.8 Each chain has a fair estimate: half of the time earlier, half of the time later | | x
# Four cases | All equally likely.
a: on time | t
b: on time | t
a>m | t
&b>m | t
m: on time | t
p: case 1 of 4 | t
n: | t | | Case 1: both on time. The milestone is reached
# Two mixed cases | One is late.
b: late | r
b>m | r
m: late | r
p: cases 2 and 3 | r
n: | r | | One chain early, one late. The early one can't help, because the milestone waits for the last one
# Both late | Case 4.
a: late | r
a>m | r
p: 1 of 4 = 25% | r
n: | r | | Two fair estimates give a milestone that's late in three of four cases
# More chains | It gets worse quickly.
>>> [(k, round(0.5**k * 100, 1)) for k in (1, 2, 3, 5, 10)]
~ [(1, 50.0), (2, 25.0), (3, 12.5), (5, 3.1), (10, 0.1)]
p: 10 chains: 0.1% | r
n: | r | | Ten suppliers for one opening day, each reliable to 50%: practically impossible
# And at 90%? | Good suppliers aren't enough either.
>>> round(0.9**10 * 100)
~ 35
p: 10 × 90% → 35% | g
n: | g | | So: fewer chains before a milestone, a visible buffer in front of it, and simulate instead of adding up. The example assumes that the chains are independent
`),
anim("=What the tool calculates after a click","Someone enters a fixed date",`
box b 0,0.2,2.6 B link | 0–18 | b
box d 3.1,0.2,2.6 D replica | 18–33 | b
box e 6.2,0.2,2.6 E load test | 35–45 | b
box h 9.3,0.2,2.5 End | day 52 | b
box x 3.1,2,2.6 XML | type 0 | x
box f 6.2,2,2.6 Float of D | 2 | t
note n 0,3.7,11.8 In the file, each task has a constraint. 0 means: as soon as possible | | x
b=d
d=e
e=h
# As intended | The network calculates.
b>d | b
d>e | b
n: | b | | Change B, and D, E and the end follow. That's the point of the tool
# A drag with the mouse | "D must start on day 18."
x: type 2, day 18 | r
x>d | r
d: 18–33, pinned | r
n: | r | | Dragging a bar can set a constraint without anyone noticing it. The bar looks the same
# B gets later | The plan says nothing.
b: 0–24 | r
b/d | r
d: 18–33, pinned | r
f: −6 | r
h: day 52 (wrong) | r
n: | r | | D begins before the link exists. The only sign is negative float, in a column that most people have hidden
# Repair | Back to type 0.
x: type 0 | t
b>d | t
d: 24–39 | t
d>e | t
e: 39–49 | t
h: day 56 | g
n: | t | | Now the plan tells the truth: four days later. Filter for constraints that aren't 0, before you trust someone else's plan
# If a date is really fixed | Then on one side.
x: type 4: not before | a
n: | a | | "Start no earlier than" keeps the date and lets the delay through. "Must" cuts the wire
`));
into("casework",
anim("=Cloud Exit in six scenes","47 systems, three years",`
box s 0,0.2,2.8 Systems left | 47 | r | 100
box m 4.5,0.2,2.8 Money spent | 0 of 6.2 m € | g | 0
box b 9,0.2,2.8 Benefit a year | 0 | t | 0
box p 0,2,2.8 Decision | | x
box g 4.5,2,2.8 Gate | | x
box r 9,2,2.8 Biggest risk | | x
note n 0,3.7,11.8 You're the programme manager. Three bars show where you stand | | x
# Ask first | Does everything have to move?
s: 41 to move | g | 87
p: 6 switched off | t
r: resistance in 6 teams | g
n: | t | | Six systems have fewer than ten users. The cheapest migration is the one that doesn't happen
# Year 1 | The hardest one first.
m: 1.9 m € | g | 31
s: 40 | g | 85
p: payments first | b
g: releases too slow | r
n: | b | | One system for almost a third of the money. In return: a platform, a pattern, a team that can do it
# Gate 1 | Go on, with a condition.
g: + 5 weeks automation | g
r: pattern copied 31 × | r
p>g | a
n: | g | | It hurts to stop when everybody wants to go on. It's the best-invested month of the programme
# Year 2 | Both worlds cost money.
s: 9 | g | 19
m: 4.7 m € | r | 76
b: little yet | r | 10
r: "stop it!" | r
n: | r | | 76% of the money spent, and almost no benefit yet. A board that only hears this now stops the programme. Yours has known it since day one
# Year 3 | The mainframe.
s: 0 | t | 0
m: 6.2 m € | g | 100
p: 8 moved, 1 hosted | v
g: lease terminated | t
n: | v | | The mainframe goes to a hosting provider. That isn't elegant, but the lease ends for the whole hall
# Year 4 | Now it counts.
b: 2.35 m € | t | 100
r: nobody measures | g
n: | t | | The project teams have long gone. The CFO measures every quarter, because it was agreed in the benefit profile
`));
into("exam",
anim("=\"What should the project manager do first?\"","Four answers, one order",`
box q 0,0.2,3.2 Question | new demand | v
box a 4.2,0.2,3.4 A: carry it out | | x
box b 8.3,0.2,3.5 B: assess effect | | x
box c 4.2,1.9,3.4 C: ask sponsor | | x
box d 8.3,1.9,3.5 D: refuse it | | x
note n 0,3.7,11.8 "A stakeholder demands a new function during the execution of a predictive project. What first?" | | x
# Read the last sentence | "First" decides.
!q
n: | v | | Several answers may be right, but at different times. It asks for the first step
# Cross out | Two go at once.
q/a | r
a: without a decision | r
q/d | r
d: not their decision | r
n: | r | | Acting without assessment and refusing without assessment are the same mistake in two directions
# Two are left | Both happen.
b: comes first | t
c: comes afterwards | g
q>b | t
n: | g | | The sponsor or the board does decide. But with what information? It has to be there first
# The answer | B.
b>c then | t
n: | t | | Understand, assess, decide, act, record. This order solves a surprising number of questions
# The same in agile | One word in the text changes it.
q: ... in an agile project | v
b: into the backlog | t
c: product owner orders | t
n: | a | | Look for "sprint", "backlog" or "iteration". Then there's no change board, and the product owner decides on the order
`));
levels([["Beginner",["zero","lifecycle","charter","stakeholders"]],["Intermediate",["scope","estimate","schedule","cost","risk","quality"]],["Advanced",["procurement","team","scrum","flow","evm","change","closure"]],["Expert",["prince2","programme","benefits","progov","portfolio","recovery","pminternals"]],["Practice",["casework","exam","handson"]]]);
{const G=window.GUIDE,o=G.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=G.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);o.blocks[f].facts[1]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" It takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then calculate it yourself.";}
