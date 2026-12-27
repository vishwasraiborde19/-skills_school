// ===== INTERMEDIATE =====
into("domains",
anim("Three times the same dance","The steps in B, C and D",`
box a 0,0.2,2.2 Glasses | viewpoint | x
box b 2.42,0.2,2.2 Drawing today | | x
box c 4.84,0.2,2.2 Drawing target | | x
box d 7.26,0.2,2.2 Table of gaps | | x
box e 9.7,0.2,2.2 Boss | | x
box p 0,1.7,11.9 Phase | B: business | b
note n 0,3.1,11.8 Business, data, applications, technology. Do you have to learn four methods? No, one | | x
# Look first | Who will read it, and what do they want to know?
a: who asks what? | v
n: | v | | Only then do you know what to draw. Otherwise you draw what you like
# Today, then tomorrow | Today only roughly.
b: 1 day of work | b
c: 2 weeks of work | v
n: | b | | Whoever spends six months on today has a museum, not a plan. You need just enough to see the difference
# Compare and show | The gaps, and then to the people.
d: 7 gaps | g
e: "you forgot the shops!" | r
n: | g | | The review at the end is part of the pattern. Better a "you forgot" now than in the finished building
# The same again | With different content.
p: C: data and applications | t
b: lists, programs | b
c: lists, programs | v
n: | t | | In C there are two halves. You can begin with data or with applications, both are allowed
# And once more | Now you know the steps.
p: D: technology | g
b: cellar with servers | b
c: cloud | v
n: | t | | Everything lands in the same two documents: how it looks (definition) and what it has to fulfil (requirements specification)
`),
anim("The table that finds what was forgotten","Gap analysis",`
box a 0,0,3 Fax | today | b
box b 0,1.2,3 Customer list | today | b
box c 0,2.4,3 Emergency line | today | b
box d 0,3.6,3 Shop app | today: nothing | x
box t 4.4,1.2,3.2 Table | | x
box r 9.2,1.2,2.7 Result | | x
note n 0,5,11.8 On the left what there is, at the top what's planned. Then go through it line by line | | x
# The customer list | It's on both sides.
b>t | t
b: stays, moves to the cloud | t
r: 1 stays | t
n: | t | | On both sides: keep it, or change it. Changing means work, so it goes on the list
# The shop app | Only at the top.
d>t | v
d: new: build or buy? | v
r: 1 stays, 1 new | v
n: | v | | It isn't there yet. So: build it, buy it, or does somebody in the building have it already?
# The fax | Only on the left, and on purpose.
a>t | x
a: goes away: on purpose | x
r: + 1 goes | x
n: | x | | Eliminated. Also work: switch it off, tell people, cancel the contract
# The emergency line | It's missing from the target!
c>t | r
c: goes? nobody wanted that! | r
r: 1 forgotten | r
n: | r | | THAT'S what the table is for. It isn't in the new drawing, because nobody thought of it. Now somebody asks
`),
anim("One payment platform, two questions","Viewpoint and view",`
box h 0,1.2,3 Payment platform | | b
box g 4.4,0,3 Security viewpoint | a viewpoint | x
box e 4.4,2.4,3 Operations viewpoint | a viewpoint | x
box v 9,0,2.9 Diagram 1 | a view | x
box w 9,2.4,2.9 Diagram 2 | a view | x
note n 0,3.8,11.8 Viewpoint and view: two words that everybody mixes up. Here with two people who must approve the same system | | x
# The viewpoint: a rule for drawing | Set down once, before there's any system.
g: trust zones, card data, keys | r
n: | r | | Who's asking (the CISO), what worries them (where are card numbers readable?), and which symbols are used. There's no payment platform in it yet
# The view: the answer for this system | Apply the rule to the real platform.
h>g | r
g>v | r
v: card data only in 2 of 14 services | r
n: | r | | This page decides how large the PCI DSS audit gets. The CISO reads it in three minutes
# Another viewpoint | The same platform, for the people on call.
h>e | g
e>w | g
w: 2 regions, failover, owners | g
n: | g | | Neither of the two is incomplete. One giant diagram with 94 boxes would answer neither question
# The next system | The viewpoints stay.
h: Claims platform | t
v: health data in 3 services | r
w: 1 region, restore in 4 h | g
n: | t | | You define a viewpoint once and use it for every system. That's why it's stored in the repository. The architecture description standard ISO/IEC/IEEE 42010 uses the same two words
`),
anim("Same word, same meaning?","Interoperability",`
box a 0,0.2,3 Hospital A | | b
box b 8.9,0.2,3 Hospital B | | t
box c 4.45,0.2,3 Letter | | x
box s 0,1.7,11.9 Understanding | | x | 0
note n 0,3.1,11.8 Two hospitals should exchange patient data. The cable's in. Finished? | | x
# The cable | Bytes arrive.
a>c | b
c>b | b
c: 0110 1001 | b
s: technical | r | 33
n: | r | | Technical: they can hear each other. As with a phone call in a foreign language
# The same words | A common format.
c: temperature: 38 | t
s: technical, information | g | 66
n: | g | | Information: they use the same terms. But 38 what? Celsius? Measured when?
# The same rules | And then what happens?
c: 38 C, 9:00, urgent | t
b: a doctor looks at it | t
s: technical, information, business | t | 100
n: | t | | Business: in both places, "urgent" means that somebody comes within 10 minutes
# Settle it early | Otherwise everybody builds their own interpreter.
c: a fixed standard | v
n: | v | | It belongs in the requirements specification. With 20 hospitals, there'd otherwise be nearly 200 different agreements
>>> n = 20
>>> n * (n - 1) // 2
~ 190
`));
into("bizarch",
anim("What can we do?","The capability map",`
box o 0,1.2,2.8 Company | insurance | b
box a 4.2,0,3.4 Sales | | x
box b 4.2,1.2,3.4 Claims management | | x
box c 4.2,2.4,3.4 Accounting | | x
box m 9,1.2,2.9 Coins | | x
note n 0,3.8,11.8 "What can your company do?" Not who, not how, not with which program. Only: what? | | x
# The abilities | Without a single name from the organisation chart.
o>a | b
&o>b | b
&o>c | b
n: | b | | Capabilities. Departments get renamed every two years. "Claims management" was already there 100 years ago
# How good are we? | Ask those who do it.
a: good | t
b: slow, by hand | r
c: all right | g
n: | r | | Now there's red on the map. But careful: red alone isn't a reason yet
# How important is it? | Do customers choose us because of it?
a: good, important | t
b: bad, VERY important | r
c: all right, unimportant | x
n: | r | | Accounting only has to work. Nobody takes out insurance because the accounting is so good
# There goes the money | Bad AND important.
m>b | t
m: 70% goes here | t
n: | t | | One page that everybody on the board understands, without one technical word. The most used tool in this trade
`),
anim("From the dent to the money","The value stream",`
box c 0,0.2,2.2 Ana | dent in her car | b
box a 2.7,0.2,2 Report | | x
box b 5.1,0.2,2 Check | | x
box d 7.5,0.2,2 Payment | | x
box e 9.9,0.2,2 Ana happy | | x
box t 0,1.7,11.9 Time | | x | 0
note n 0,3.1,11.8 Now look at it through Ana's eyes. She doesn't know a single department | | x
# She reports it | The first thing she notices.
c>a | b
a: 1 day | t
t: 1 day | t | 5
n: | b | | A value stream begins with somebody who wants something, and ends when they have it
# Now she waits | And doesn't know why.
a>b | r
b: 14 days | r
t: 15 days | r | 75
n: | r | | From inside it's "in progress". From outside, it's silence
# The money | It arrives.
b>d | t
d: 5 days | g
d>e | t
e: day 20 | g
t: 20 days | r | 100
n: | g | | Here you see at a glance where the time goes. In no organisation chart can you see that
# Where to begin? | Not where it's easiest.
b: capability: checking damage | r
t: 14 of 20 days: here! | g | 70
n: | t | | Put the capabilities under the steps. Under the slowest one, there's a red one. So that's where the project goes
`),
anim("Who does it, and what do we call it?","Organisation and information map",`
box s 0,0,2.8 Sales team | | b
box k 0,1.2,2.8 Claims team | | g
box w 0,2.4,2.8 Garage | outside partner | x
box d 4.6,1.2,3 Dictionary | | x
box p 9,1.2,2.9 New program | | x
note n 0,3.8,11.8 Three groups are supposed to work together. They say the same word: "case" | | x
# Draw partners as well | Not only your own people.
w: checks 40% of the damage | r
n: | r | | The organisation map shows who works with whom. The garage isn't in any chart, but without it nothing works
# What's a "case"? | Ask everybody separately.
s: a new customer | b
k: a reported damage | g
w: a car in the yard | x
n: | r | | "How many cases are open?" 12, 340 and 7. Everybody's right
# One page of words | The information map.
s>d | b
k>d | g
w>d | x
d: customer, claim, repair | t
n: | t | | Terms and how they're connected. Not tables, not fields: words that people use when talking
# Only now the program | It uses these words.
d>p | t
p: "claim" on every page | t
n: | t | | If a project clears that up first, it saves the most expensive kind of mistake: something built correctly, but the wrong thing
`),
anim("From the goal to the project, and back","A thread you can follow",`
box z 0,0.2,2.2 Goal | | x
box v 2.42,0.2,2.2 Value step | | x
box f 4.84,0.2,2.2 Capability | | x
box p 7.26,0.2,2.2 Project app | | x
box m 9.7,0.2,2.2 Clock | | x
box q 0,1.7,11.9 Question | from the board: "why are we paying for this app?" | r
note n 0,3.1,11.8 An app for 400,000 euros. The board would like to know what for | | x
# Begin on the left | With a number.
z: 20 days to 5 | v
n: | v | | "More satisfied customers" isn't a goal. "From 20 days to 5" is one
# Follow it | Where is the time lost, and what can't we do well?
z>v | v
v: checking: 14 days | r
v>f | r
f: assess photos: weak | r
n: | r | | Two small steps, and you've got from the wish to the reason
# Only then the project | It closes exactly this gap.
f>p | t
p: photo app, 400,000 | t
q: "ah, because of the 14 days" | t
n: | t | | Now everybody sees that it isn't a toy. And if somebody deletes it, everybody sees which goal goes with it
# Measure | The same number as at the start.
p>m | t
m: 6 days now | t
n: | t | | Not "app finished", but "6 days instead of 20". Nearly there. The numbers are made up, the thread isn't
`));
into("transition",
anim("Replace a core system while it's in use","Transition architectures",`
box a 0,0.2,2.5 Mainframe | today | b
box b 3.13,0.2,2.5 Transition 1 | | x
box c 6.26,0.2,2.5 Transition 2 | | x
box d 9.4,0.2,2.5 Target | | x
box g 0,1.7,11.9 Budget | spent | x | 0
note n 0,3.1,11.8 A contract system from 1994 with 4 million contracts. It's used every day while it's being replaced | | x
# Everything on one weekend? | Three years of building, then the switch.
a: runs until the switch | r
d: in 3 years | r
g: all of it, nothing usable yet | r | 100
n: | r | | TSB did it this way in April 2018: 1.9 million customers were locked out. The bill came to over 300 million pounds
# Transition 1 | Something that's useful by itself.
a: still the master | b
d: . | x
b: API + events from the old system | t
a>b | t
g: a third | t | 33
n: | t | | The portal and the app read from the API, not from the mainframe any more. If the money stopped now, that would stay a gain
# Transition 2 | It builds on the first.
b>c | t
c: new contracts in the new system | t
g: two thirds | t | 66
n: | t | | Two masters for a while, divided by contract number. Each transition architecture is complete, in operation and has somebody on call
# The plan changes | A partner wants to sell our contracts.
d: + partner API | v
c>d | v
g: all | t | 100
n: | v | | After each step you can stop or turn off. With one big step, you find out after three years that the target has moved
`),
anim("From 60 gaps to 8 work packages","Phase E",`
box a 0,0,2.6 Gap 1 | login | x
box b 0,1.2,2.6 Gap 2 | customer list | x
box c 0,2.4,2.6 Gap 3 | reports | x
box p 4.4,0,3 Work package 1 | | x
box q 4.4,2.4,3 Work package 2 | | x
box w 9.2,1.2,2.7 Sourcing | reuse, buy, build | x
note n 0,3.8,11.8 From B, C and D, 60 gaps have come together. 60 projects? Please don't | | x
# Put them all in one list | From all four domains.
a: from D | b
b: from C | b
c: from B | b
n: | b | | Consolidate: "login" was in there three times, with three different names
# What belongs together? | What needs what?
a>p | t
b>p | t
p: login + customer list | t
c>q | g
q: reports | g
q: needs package 1 | g
n: | g | | Without customers no report. So the second one has to wait. A dependency: nobody can negotiate that away
# Where does it come from? | In this order.
w: 1. have it 2. buy it 3. build it | v
p>w | v
p: login: buy | t
n: | v | | Now you name products for the first time: from an idea (ABB) comes a real part (SBB)
# The result | A few packages and steps.
p: identity + customer master | t
q: reporting | t
n: | t | | From 60 gaps come 8 packages. E is the first phase that asks "how do we actually do it?"
`),
anim("Which work package first?","Phase F: value, risk, money",`
box a 0,0,3 Login | | x
box b 0,1.2,3 Photo claims app | | x
box c 0,2.4,3 Automatic payout | | x
box k 4.6,1.2,2.8 Assessment | value and risk | x
box l 9,1.2,2.9 Roadmap | | x
note n 0,3.8,11.8 Every department wants its package first. How do you decide, without shouting? | | x
# Two questions for each | From 1 to 10. How much does it bring? How dangerous is it?
a: value 5, risk 2 | b
b: value 9, risk 4 | b
c: value 6, risk 9 | b
n: | b | | Let those who'll use it estimate the value, and those who'll build it the risk. Not the other way round!
# Lay them side by side | High value and low risk is best.
>>> packages = {"login": (5, 2), "photo app": (9, 4), "payout": (6, 9)}
>>> sorted(packages, key=lambda p: packages[p][1] - packages[p][0])
~ ['photo app', 'login', 'payout']
b: first? | t
a: second? | g
c: later | x
n: | t | | The photo app wins. But that's only half of the truth
# What needs what? | The app can't work without a login.
a: must come first | r
l: 1. login 2. photo app | t
n: | r | | Dependencies beat points. That's why there's E before F
# The plan | With dates, people and money.
l: Jan login, Apr app | t
c: next year, look again | x
n: | t | | The Implementation and Migration Plan: the main result of F. And agreed with everybody else who's doing projects at the time
`),
anim("Is the company ready?","Readiness for change",`
box a 0,0,3 Goal | do all see the goal? | x
box b 0,1.2,3 Coins | is it paid for? | x
box c 0,2.4,3 Employee | can they do it? | x
box d 0,3.6,3 Boss | do they stand by it? | x
box w 5,1.2,3 Plan | | b
box e 9.4,1.2,2.5 Result | | x
note n 0,5,11.8 The plan is excellent. Will it be a success? Look at the people | | x
# Ask, and be honest | Traffic light colours are enough.
a: yes | t
b: yes | t
c: nobody knows cloud | r
d: "if it must be" | g
n: | g | | A readiness assessment. It's begun early, in phase A, and used in E and F
# Go ahead anyway? | "They'll learn as they go."
w: start on Monday | r
e: stands still in month 3 | r
n: | r | | The plan wasn't wrong. It was only made for other people
# Put it into the plan | A lack of skill is a gap, too.
w: first 2 months of training | t
c: 6 people learning | g
n: | t | | And a small, safe first step. If you're not ready for a big one, take more small ones
# Ask again | Before every step.
c: can do it | t
d: talks about it proudly | t
e: running | t
n: | t | | Most plans don't fail because of technology. They fail because nobody asked whether anybody was able, or wanted, to do it
`));
into("governance",
anim("What the team signs, and what you sign","The architecture contract",`
box a 0,1.2,2.8 Architect | | v
box c 4.5,1.2,3 Contract | | x
box t 9.1,1.2,2.8 Team | builds the app | b
box p 4.5,2.6,3 Claims app | | x
note n 0,4,11.8 The plan is finished, the team begins. How do you make sure that they fit together? | | x
# Send a PDF over | "Please keep to it."
a>c 90 pages | r
c: unread | r
p: something else gets built | r
n: | r | | Nobody was being nasty. Nobody knew which of the 90 pages were really important
# Talk and write down | Half a page.
a>c | v
t>c | b
c: 5 things, both sign | t
n: | t | | The Architecture Contract comes in phase G. It names what's delivered, what it has to fulfil, and how that's checked
# It goes both ways | The architect promises something as well.
c: team: use the login | t
a: answers within 2 days | t
n: | t | | If the team waits three weeks for an answer, it'll decide by itself. And quite right, too
# A look in between | Not at the end!
a>p month 2 | t
p: 4 of 5 are right | g
n: | g | | A compliance review. In month 2, correcting takes a day. In month 9, a quarter of a year
`),
anim("How well does it fit?","The compliance levels",`
box s 0,0.2,5.6 List spec | wanted: A, B, C | b
box i 6.3,0.2,5.6 Building | | x
box e 0,1.7,11.9 Level | | x
note n 0,3.1,11.8 Six words that sound alike, and the exam loves them. With three building blocks, it's easy | | x
# Nothing in common | Two different things.
i: built: X, Y | x
e: irrelevant | x
n: | x | | The plan is about claims, the program about the canteen. Neither good nor bad
# A little in common | Something missing, something extra.
i: built: A, X | b
e: consistent | b
n: | b | | What they share, A, is right. But B and C are missing, and X isn't in the plan
# Not finished, but clean | Something missing, NOTHING extra.
i: built: A, B | g
e: compliant | g
n: | g | | Everything that's there is in the plan and follows it. C is simply still to come. That's typical for a project halfway through
# Complete, with extras | Nothing missing, something extra.
i: built: A, B, C, X | t
e: conformant | t
n: | t | | All of the plan, plus something nobody ordered. Exactly complete, with nothing extra, would be called FULLY conformant
# Built differently | A is there, but wrong.
i: built: A the wrong way round | r
e: non-conformant | r
n: | r | | Against the plan. Memory aid: compLIANT is Lacking something, conFORMANT has the full form
`),
anim("The exception with a use-by date","Dispensation",`
box t 0,1.2,2.8 Team | | b
box b 4.4,1.2,3 People of the board | | v
box r 9,0,2.9 Rules | one login for all | x
box l 9,2.4,2.9 Calendar | | x
note n 0,3.8,11.8 The rule says: one login for all. But the new program from Japan can't do that yet | | x
# Do it secretly? | "Nobody will notice."
t: own login, tells nobody | r
n: | r | | Three years later, somebody who left long ago can still log in. That's how most holes come about
# Tell them | With a reason and a way out.
t>b can't yet, until June | b
b: understandable | v
n: | v | | The board isn't a court. It asks: what does it cost if we say no? What's the danger if we say yes?
# Yes, but | With an end date.
b>l | g
l: allowed until 30 June | g
b>t yes, until June | t
n: | g | | A dispensation. Without an end date, it isn't an exception, but a new rule that nobody decided on
# 30 June | The calendar rings.
l: today! | r
t: changed over | t
n: | t | | If not, they come back and ask again. Openly
# And if everybody asks? | The fifth request for the same rule.
r: is the rule wrong? | v
n: | v | | Then change the rule. Exceptions are the best feedback that a rule can get
`),
anim("Patch, extend or start again?","Three kinds of change",`
box w 0,1.2,2.8 Change request | from operations | b
box a 4.4,0,3.2 Simplification | maintenance | x
box b 4.4,1.2,3.2 Incremental | extend it | x
box c 4.4,2.4,3.2 Re-architecting | new design | x
box e 9.2,1.2,2.7 What to do | | x
note n 0,3.8,11.8 Phase H watches the world. Something's always changing. When do you need a new round? | | x
# "Merge the two PostgreSQL clusters" | Nothing in the plan changes.
w: merge 2 clusters | b
w>a | t
a: just do it | t
e: change management | t
n: | t | | Simplification change: usually about saving something. No circle, no board, a normal request
# "Customers want to send claims by WhatsApp, too" | A bit more of the same.
a: . | x
w: another channel | b
w>b | g
b: part of the round | g
e: go through B to F in part | g
n: | g | | Incremental change: get more out of what's there. You partly go round again
# "We're merging!" | Now nothing's right any more.
b: . | x
w: we've bought a bank | b
w>c | r
c: everything new | r
e: a new full round | r
n: | r | | Re-architecting change. It begins with a new Request for Architecture Work, so at the start
# A rule of thumb | Count who is affected.
w: how many are affected? | v
n: | v | | Two or more stakeholders: probably a new round. Only one: rather an exception or a small change
`),
anim("One requirement travels","Requirements management",`
box l 4.6,1.2,2.8 Cabinet | requirements | v
box a 0,0,2.8 Phase A | | x
box d 9.1,0,2.8 Phase D | | x
box g 9.1,2.4,2.8 Phase G | | x
box s 0,2.4,2.8 Law | | x
note n 0,3.8,11.8 "Data must stay in the country." Follow this one sentence through two years | | x
# It's born | In a conversation.
a>l | b
a: a lawyer says it | b
l: no. 17, because of the law | v
n: | b | | With a number, a source and a reason. Without a source, nobody dares to delete it later
# It's used | Somebody decides because of it.
l>d | v
d: cloud in Frankfurt | t
l: no. 17: used in D | v
n: | v | | Note where it has an effect. You'll be glad of that in a moment
# It changes | A new law.
s>l | r
s: now for backups, too | r
l: no. 17: changed | r
n: | r | | The middle of the circle doesn't decide what's right. It makes sure that everybody hears about it
# Whom does it affect? | One look is enough.
l>d | r
l>g | r
d: move backups | g
g: 2 contracts change | g
n: | g | | A Requirements Impact Assessment. Without the notes, you'd now be asking 40 people
`));
