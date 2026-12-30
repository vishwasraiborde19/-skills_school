// ===== BEGINNER =====
into("zero",
anim("=From output to benefit","Why a finished platform isn't yet a success",`
box p 0,0.2,2.6 Project | 800,000 € | b
box o 3,0.2,2.6 Platform | not there yet | x
box u 6.1,0.2,2.6 Teams | release monthly | x
box m 9.2,0.2,2.6 Costs | 450,000 € lease | r
box l 3,2,2.6 Old racks | running | r
note n 0,3.6,11.8 A company wants to leave its data centre. Watch when the money really changes | | x
# Output | The project delivers.
p>o | b
o: live on day 52 | b
n: | b | | The project manager reports: finished, on time. The invoice for the data centre hasn't changed by a cent
# Without use, nothing happens | The teams still work the old way.
o/u | r
u: release monthly | r
l: running, both cost money | r
n: | r | | Now there are two platforms. The costs have gone UP. This is where many projects end
# Outcome | The people change how they work.
o>u | v
u: release weekly | v
l: empty, switched off | x
n: | v | | Somebody from the business side had to want this and organize it. The software couldn't do it alone
# Benefit | Only now does the number move.
l>m | t
m: 0 € lease | t
n: | t | | The benefit has a measure, a date and an owner: the CFO, from January
# The chain | Read it backwards when you plan.
!m
!u
!o
!p
n: | a | | Which number should change? Who has to work differently for that? What do they need? Only then: which project?
`),
anim("=Project, programme or operations?","Four pieces of work, three places",`
zone a 0,0.1,3.8,3 Operations | repeats | t
zone b 4.05,0.1,3.8,3 Project | unique, with an end | b
zone c 8.1,0.1,3.8,3 Programme | shared benefit | v
box w 4.6,3.4,2.7 Work | | x
note n 0,5,11.8 Where does it belong? Decide before you click on | | x
# Monthly patches | Every month the same.
w: patch 200 servers | b
w>a | t
n: | t | | It repeats and never ends: operations. A checklist and a calendar, no project
# Replace the network link | Once, with an end.
w: new fibre by June | b
w>b | b
n: | b | | Start, end, unique result: a project, even with only two people
# Leave the data centre | Five projects, one benefit.
w: 47 systems, 3 years | v
w>c | v
n: | v | | The lease only disappears when ALL projects have arrived. No single one can deliver this benefit: a programme
# A very big project | 30 million, one bridge.
w: one bridge, 30 million | g
w/c | r
w>b | b
n: | b | | Size alone doesn't make a programme. One result, one project. The question is always: one output or a benefit from several?
`));
into("lifecycle",
anim("=Predictive, agile and hybrid with the same surprise","A wish changes in week 8 of 12",`
box a 0,0.2,2.6 Predictive | plan 12 weeks | b
box b 0,2,2.6 Adaptive | 6 sprints | t
box c 0,3.8,2.6 Hybrid | date fixed | v
box x 9.2,0.2,2.6 Result 1 | | x
box y 9.2,2,2.6 Result 2 | | x
box z 9.2,3.8,2.6 Result 3 | | x
box? s 4.6,2,2.8 New rule | week 8 | r
note n 0,5.5,11.8 Three teams build the same payment page. In week 8, the card schemes change a rule | | x
# Week 4 | How far are they?
a: plan and design ready | b | 33
b: 2 parts live | t | 33
c: network ready, 1 part live | v | 33
n: | b | | The predictive team has shown nothing yet, and that's as planned
# Week 8 | The rule changes.
+s
s>a | r
s>b | r
s>c | r
n: | r | | The same news reaches all three. What does it cost?
# The answers | A change costs as much as has been built on top of it.
a: change request, +3 weeks | r | 60
b: top of the backlog | t | 66
c: in the next sprint | v | 66
n: | g | | Predictive isn't bad. It pays for a late change, because much has already been built on the old assumption
# Week 12 | The result.
a>x | b
x: complete in week 15 | b
b>y | t
y: rule in, 2 extras dropped | t
c>z | v
z: date kept, rule in | v
n: | v | | Adaptive moved the scope, predictive moved the date. Hybrid had fixed the network early and kept the screens open
# And with a bridge? | Now turn it round.
s: river is deeper | r
b: rebuild? impossible | r
a: found in the survey | t
n: | t | | If a change means tearing down concrete, thorough planning is cheap. The work decides, not the fashion
`));
into("charter",
anim("=NPV: what later money is worth today","Four years of benefit against 900,000 euros",`
box i 0,0.2,2.6 Year 0 | −900 | r
box a 3,0.2,2 Year 1 | +300 | t
box b 5.2,0.2,2 Year 2 | +400 | t
box c 7.4,0.2,2 Year 3 | +450 | t
box d 9.6,0.2,2.2 Year 4 | +450 | t
box s 3.6,2.2,4.6 Balance | in thousand € | a
note n 0,3.8,11.8 1,600 come in and 900 go out. So 700 profit? Not quite | | x
# Begin | The investment goes out today.
i>s | r
s: −900 | r
n: | r | | Money that leaves today counts in full
# Year 1 | 300 in a year aren't 300 today.
a: 300 / 1.08 = 278 | g
a>s | t
s: −622 | r
>>> round(300 / 1.08, 1)
~ 277.8
n: | g | | The company could earn 8% elsewhere. So 300 in a year are worth as much as 278 today
# Years 2 and 3 | The further away, the smaller.
b: 400 / 1.08² = 343 | g
b>s | t
c: 450 / 1.08³ = 357 | g
c>s | t
s: +78 | t
n: | t | | In the third year, the balance crosses zero, counted in today's money
# Year 4 | The rest is the net present value.
d: 450 / 1.08⁴ = 331 | g
d>s | t
s: NPV = +409 | t
>>> cf = [-900, 300, 400, 450, 450]
>>> round(sum(c / 1.08**t for t, c in enumerate(cf)), 1)
~ 408.7
n: | t | | Above zero: the project brings 409,000 more than putting the money elsewhere at 8%
# One year late | The same benefits, each a year later.
s: NPV = +312 | g
>>> round(-900 + sum(c / 1.08**(t+1) for t, c in enumerate(cf) if t), 1)
~ 311.8
n: | r | | A year of delay costs 97,000, even if the project itself doesn't get a cent more expensive. Take this number into discussions about dates
`),
anim("=What the charter is good for","The same request, with and without it",`
box l 0,0.2,2.8 Lena | project manager | b
box s 4.5,0.2,2.8 Sponsor | head of payments | a
box o 9,0.2,2.8 Network team | full calendar | x
box? c 4.5,2,2.8 Charter | one page | g
note n 0,3.7,11.8 Lena needs two people from the network team for three weeks | | x
# Without a charter | She asks nicely.
l/o two people? | r
o: "who says so?" | r
n: | r | | The team lead isn't being unfriendly. They have ten other requests and no reason to prefer this one
# The page | Goal, limits, authority.
s>l | a
+c
c: signed | g
n: | g | | The sponsor signs: goal, 800,000 euros, day 52, orders up to 25,000 euros, access to the network team
# With the charter | The same question again.
l>o charter, page 1 | b
o: 2 people from Monday | t
n: | t | | The priority has been decided above, once, and not in every corridor again
# Where it ends | A wish outside the page.
o>l and new switches? | g
l: 60,000 is above her limit | g
l>s | a
n: | a | | The charter also shows what she may NOT decide. That protects her as much as the company
`));
into("stakeholders",
anim("=The resistance that contained a risk","From the power-interest grid to a rollback plan",`
zone g 0,0.1,5.6,4 Power ↑ interest → | | x
box o 0.4,0.7,2.4 Head of Ops | quiet | x
box s 2.95,0.7,2.4 Sponsor | leading | a
box u 2.95,2.3,2.4 Support | not informed | x
box l 7.6,0.7,3 Lena | asks | b
box r 7.6,2.5,3 Risk list | 6 entries | g
note n 0,4.4,11.8 The list of stakeholders has 23 names. Three of them decide how the cutover goes | | x
# Classify | Much power, little interest? Look again.
!o
n: | g | | In the list, it says "keep satisfied". In the meeting, he said nothing at all. Silence isn't consent
# Ask | A private talk, 30 minutes.
l>o what worries you? | b
o>l nobody plans the way back | r
o: resistant | r
n: | r | | "At the last migration, my people sat there for 31 hours, because there was no rollback." So it isn't a mood, it's experience
# Turn it into work | The reason becomes a risk with an owner.
l>r | g
r: 7: no tested rollback | r
n: | g | | The resistance was the best risk analysis in the project
# Bring him in | He writes the rollback plan.
l>o you own it | b
o @2.95,0.7
s @0.4,0.7
o: supportive | t
r: 7: tested, 24 min | t
n: | t | | From resistant to supportive, not by persuasion but by responsibility
# Don't forget the bottom | Who hears complaints first?
l>u | b
u: trained, test call | t
n: | t | | Little power, much interest. Support will know that something is wrong before any dashboard does
`),
anim("=Why meetings explode","Channels grow faster than people",`
pod a 5,0.3 Ana | | b
pod b 7.6,1.2 Ben | | b
pod c 7.6,2.9 Cem | | b
pod d 5,3.7 Dora | | b
pod? e 2.4,2.9 Eva | | v
pod? f 2.4,1.2 Finn | | v
box k 9.7,1.6,2.1 Channels | 6 | t
note n 0,4.9,11.8 Every line is a pair of people who have to stay on the same level of knowledge | | x
a=b | b
b=c | b
c=d | b
a=d | b
a=c | b
b=d | b
# Four people | 4 · 3 / 2 = 6 lines.
!a b c d
n: | t | | Everyone talks to everyone. No plan needed
# The fifth | One person, four new lines.
+e
e=a | v
e=b | v
e=c | v
e=d | v
k: 10 | g
n: | g | | The new person doesn't bring 1 line but 4, one to each of the others
# The sixth | Five more.
+f
f=a | v
f=b | v
f=c | v
f=d | v
f=e | v
k: 15 | r
n: | r | | From 4 to 6 people: half as many again in the team, two and a half times the lines
# As a formula | And for real teams.
>>> for n in (4, 6, 9, 14, 40): print(n, n*(n-1)//2)
~ 4 6
~ 6 15
~ 9 36
~ 14 91
~ 40 780
n: | r | | At 40 people, nobody can talk to everyone any more. That's why there are small teams, fixed interfaces and a communication plan
`));
