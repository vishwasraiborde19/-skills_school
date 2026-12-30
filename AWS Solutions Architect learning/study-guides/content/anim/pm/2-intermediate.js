// ===== INTERMEDIATE =====
into("scope",
anim("=Scope creep, five small favours","How 730,000 euros become 850,000 without a decision",`
box p 0,0.2,3 Plan | 730,000 € of work | b | 0
box t 4.4,0.2,3 Team | friendly | t
box c 8.8,0.2,3 Customer | has ideas | v
box l 4.4,2,3 Change list | empty | x
note n 0,3.7,11.8 Nobody does anything wrong here. That's the dangerous part | | x
# The first favour | Two days. Not worth a word.
c>t one more field? | v
t: +2 days | t
p: 730,000 | b | 0
n: | t | | "It's quicker to do it than to discuss it." That's even true, for this one
# Four more | Each is reasonable by itself.
c>t*4 | v
t: +2 +5 +9 +12 +6 days | g
p: 850,000 | r | 100
n: | r | | Together 34 days and 120,000 euros. There's no single moment at which somebody could have said no
# The same with a process | Each wish gets a line.
c>l | v
l: CR-11: +5 days, 17,600 € | g
t: +2 +5 days | t
p: 755,000 | g | 20
n: | g | | A line, an effect, a name. It takes ten minutes
# Now they choose | Because the price is on it.
l>c 5 wishes = 120,000 € | g
c: takes 2, drops 3 | t
p: 755,000, approved | t | 20
n: | t | | The customer isn't unreasonable. They only never saw the total before
`),
anim("=The 100% rule of the WBS","What isn't in it gets no time and no money",`
box a 4.2,0.2,3.4 Payments on AWS | 100% | a
box b 0,1.9,2.8 1 Platform | 170 | b
box c 3,1.9,2.8 2 Services, data | 340 | v
box d 6,1.9,2.8 3 Assurance | 110 | g
box? e 9,1.9,2.8 4 Cutover | 110 | r
box? f 9,3.5,2.8 H Cutover | 2 days, 1 owner | r
note n 0,5.1,11.8 The team breaks the goal down into results | | x
# First draft | Three boxes.
a>b | b
a>c | v
a>d | g
n: | b | | Everything technical is in it. Does it add up to 100%?
# The test | Imagine that all boxes are done.
a: 85%? | r
n: | r | | Platform there, services there, tests green. And still nobody pays through it. What's missing?
# The forgotten part | Rehearsal and cutover.
+e
a>e | r
a: 100% | t
n: | t | | Handover, training, switching off and project management are forgotten most often
# Down to the package | Until one person can answer for it.
+f
e>f | r
n: | r | | A result, not an activity: "cutover done, checksums equal" and not "work on the weekend"
`));
into("estimate",
anim("=Three points instead of one","The data replica: 11, 15 or 25 days",`
box o 0,0.2,2.4 Best | 11 | t
box m 3.2,0.2,2.4 Likely | 15 | b
box p 9.4,0.2,2.4 Worst | 25 | r
box e 4.7,2,2.8 Estimate | ? | x
note n 0,3.6,11.8 "How long will it take?" Jonas from the database team knows three answers | | x
# One number | He says 15.
m>e | b
e: 15 days | b
n: | r | | Everybody writes down 15. That it could be 25 is known only to Jonas
# Three numbers | And the reasons.
o>e all tables have keys | t
m>e | b
p>e long transactions | r
e: 11 / 15 / 25 | v
n: | v | | The distances aren't equal: 4 days better, 10 days worse. That's typical, because things can go wrong in more ways than right
# The weighted mean | The likely value counts four times.
e: 16.0 ± 2.3 | g
>>> o, m, p = 11, 15, 25
>>> (o + 4*m + p) / 6, round((p - o) / 6, 2)
~ (16.0, 2.33)
n: | g | | 16, not 15. For one task, the difference is small. For eight in a row, it adds up
# Eight tasks | The chain A, C, E, G, H.
o: 42 | t
m: 52 | b
p: 91 | r
e: 56.8 ± 4.5 | r
>>> 11 + 27 + 11 + 5.5 + 2 + 1/3
~ 56.833333333333336
n: | r | | The plan of 52 days adds up only the "likely" values. The expectation for the same chain is almost 57
# What you say | A range with an assumption.
e: 57, more likely later | a
n: | a | | "57 days on average for this chain, if the keys are there. I'll know more after the first test on Thursday." How the second chain makes it later still is shown in the module Risk
`),
anim("=The outside view","Reference class forecasting",`
box t 0,0.2,3 Team | "4 months!" | t
box h 4.5,0.2,3 Archive | 5 similar projects | x
box b 8.9,0.2,2.9 Plan | ? | x
note n 0,2,11.8 The team is good, motivated, and has thought everything through. And it's wrong | | x
# The inside view | Step by step, everything goes well.
t>b | t
b: 4 months | t
n: | t | | Nobody has lied. In your head, you walk through the path on which everything works
# The outside view | What happened to the others?
h: 7, 7, 8, 8, 9 months | v
h>b | v
b: 4 or 8? | r
n: | v | | Those teams were also good and also said 4
# Explain the difference | What makes us faster?
t>h "we have automation" | t
h: one had it too: 7 | g
n: | g | | A reason only counts if it's really different from the others. One month is left
# The honest number | Start outside, then correct.
b: 7 to 8 months | t
n: | t | | Median of the group as the starting point, and corrections only with evidence. This works without knowing a single detail
`));
into("schedule",
anim("=Forward and backward pass","The critical path comes out by itself",`
box a 0,0.2,2 A | 10 | b
box b 0,2.6,2 B | 18 | b
box c 2.5,0.2,2 C | 25 | b
box d 2.5,2.6,2 D | 15 | b
box e 5,1.4,2 E | 10 | b
box f 5,0.2,2 F | 8 | b
box g 7.5,1.4,2 G | 5 | b
box h 9.9,1.4,2 H | 2 | b
note n 0,4.4,11.8 Eight tasks with their durations in days. When will it be finished, and what may be late? | | x
a=c
a=d
b=d
c=e
d=e
c=f
f=g
e=g
g=h
# Forward: the beginning | The earliest dates.
a: 0–10 | b
b: 0–18 | b
a>c | b
c: 10–35 | b
n: | b | | Each task begins when its predecessor is finished
# Where two arrive | The later one counts.
a>d 10 | b
&b>d 18 | r
d: 18–33 | b
c>e 35 | r
&d>e 33 | b
e: 35–45 | b
n: | r | | D waits for B, not for A. E waits for C, not for D. Always take the maximum
# To the end | 52 days.
c>f | b
f: 35–43 | b
e>g 45 | r
&f>g 43 | b
g: 45–50 | b
g>h | r
h: 50–52 | b
n: | a | | 93 days of work, finished in 52, because things run side by side
# Backward | How late may each one end?
h: 50–52, float 0 | r
h>g | v
g: 45–50, float 0 | r
g>e | v
e: 35–45, float 0 | r
g>f | v
f: 37–45, float 2 | t
n: | v | | Now from the end to the beginning, with the minimum. F could end on day 45 instead of 43
# The result | Red has no room.
e>d | v
d: 20–35, float 2 | t
e>c | v
c: 10–35, float 0 | r
d>b | v
b: 2–20, float 2 | t
c>a | v
a: 0–10, float 0 | r
n: | r | | A, C, E, G, H: the critical path. B and D have two days. That isn't much, as you'll see at once
`),
anim("=The critical path jumps","The network link comes six days late",`
box a 0,0.2,2 A | 0–10 | r
box b 0,2,2 B | 0–18 | t
box c 2.6,0.2,2 C | 10–35 | r
box d 2.6,2,2 D | 18–33 | t
box e 5.2,1.1,2 E | 35–45 | r
box g 7.6,1.1,1.9 G | 45–50 | r
box h 9.9,1.1,1.9 H | 50–52 | r
note n 0,3.7,11.8 Everybody watches the red tasks. The news comes from somewhere else | | x
a=c | r
c=e | r
b=d
d=e
e=g | r
g=h | r
# B is late | 24 days instead of 18.
b: 0–24 | g
n: | g | | B had 2 days of float. The first 2 days cost nothing, the other 4 do
# It moves on | D begins later.
b>d | r
d: 24–39 | r
d>e | r
e: 39–49 | r
n: | r | | E now waits for D and no longer for C
# New end | Four days later.
e>g | r
g: 49–54 | r
g>h | r
h: 54–56 | r
b: 0–24 | r
a: 0–10, float 4 | t
c: 10–35, float 4 | t
n: | r | | The critical path is now B, D, E, G, H. Whoever goes on speeding up C, pays for nothing
# A bridge | VPN instead of the fibre, for 9,000 euros.
b: 0–18, over VPN | v
b>d | v
d: 18–33 | t
d>e | t
e: 35–45 | r
g: 45–50 | r
h: 50–52 | r
n: | t | | The replica needs a connection, not necessarily THIS connection. The cheapest day is often won by a different solution, not by overtime
`),
anim("=Crashing and fast tracking","Four days have to go",`
box c 0,0.2,3 C Containerize | 25 days | r
box e 3.4,0.2,2.6 E Load test | 10 days | r
box g 6.4,0.2,2.6 G Rehearsal | 5 days | r
box k 9.4,0.2,2.4 Costs | + 0 € | t
box r 9.4,2,2.4 Risks | low | t
box d 3.4,2,2.6 End | day 52 | b
note n 0,3.7,11.8 The lease ends earlier. Day 48 is the new date | | x
# Crash | Two more developers for C.
c: 21 days, + 2 people | v
k: + 24,000 € | r
d: day 50 | g
n: | g | | C is 4 days shorter, but the end only moves by 2. Why? The path through B and D now takes 50 days and has become critical
# Calculate again | Two critical paths.
n: | r | | From here on, more people for C bring nothing. Always recalculate after every step
!d
# Fast track | Start the load test before everything is finished.
e: overlaps by 2 days | v
r: rework possible | r
d: day 48 | t
n: | v | | E begins with the services and the data that are already there. No extra money, but if the last service changes something, a part has to be repeated
# The cheapest question | Asked too late, as always.
g: 5 days | r
k: + 24,000 € | g
n: | a | | Before all that: can part of the scope come later? Two rarely used services after the cutover might have saved the same 4 days for free
`));
into("cost",
anim("=How the reserves are used","Who decides about which money?",`
box w 0,0.2,2.8 Work | 730 | b
box c 3.1,0.2,2.8 Contingency | 70 | g | 100
box m 6.2,0.2,2.8 Mgmt reserve | 100 | r | 100
box s 9.3,0.2,2.5 Sponsor | | x
box l 3.1,2,2.8 Lena | project manager | b
box? x 6.2,2,2.8 Event | | r
note n 0,3.7,11.8 In thousands of euros. 730 + 70 = 800 is the baseline. The 100 are outside it | | x
# A known risk | The network link comes late.
+x
x: risk 1 happens | g
x>l | g
l>c 9 for the VPN | b
c: 61 left | g | 87
n: | g | | It was in the register with an answer. Lena decides alone and notes it down
# An unknown | A law nobody had on the list.
x: new law | r
x>l 38 | r
l>s | b
s: decides | a
s>m | a
m: 62 left | r | 62
n: | r | | That's not for Lena to decide. The sponsor opens the management reserve, and the baseline rises to 838
# Not for that | Work simply costs more.
x: work costs more | r
x/c | r
n: | r | | Overruns through bad estimates aren't a risk that has happened. They show up as a variance in the report and aren't hidden in the reserve
# The risk is over | The replica runs without problems.
x: risk 2 is over | t
c: 41 needed, 20 free | t | 58
n: | t | | When a risk can no longer happen, its share becomes free. Give it back visibly instead of spending it quietly
`));
into("risk",
anim("=From cause to answer","A risk goes through the register",`
box i 0,0.2,2.6 Idea | "network?" | x
box r 3.1,0.2,2.8 Register | | x
box a 6.4,0.2,2.6 Answer | | x
box o 9.4,0.2,2.4 Owner | | x
box? t 0,2,2.6 Day 5 | no date | r
box? b 6.4,2,2.6 Plan B | VPN | v
note n 0,3.7,11.8 Somebody says in the workshop: "The network could be a problem" | | x
# Put it properly | Cause, event, effect.
i>r | g
r: link comes late | g
n: | g | | Because the carrier has long queues (cause), the link may come late (event), and the cutover moves (effect). Now you can do something: about each of the three
# Weigh it | 30% times 60,000 euros.
r: EMV 18,000 € | r
>>> round(0.30 * 60_000)
~ 18000
n: | r | | 18,000 euros is what an answer may cost at most, on average. It's in the contingency reserve too
# An answer and a name | Mitigate.
r>a | b
a: order in week 1 | b
a>o | b
o: Jonas | t
n: | b | | One name, not "the team". And the owner decides on the trigger: no confirmed date by day 5
# The trigger | Day 5, no date.
+t
t>o | r
+b
o>b prepare | v
n: | r | | The risk hasn't happened yet, but it's announcing itself. Plan B is prepared now, not on day 18
# It happens | Risk becomes issue.
r: issue no. 3 | r
b: active from day 18 | t
n: | t | | The entry moves to the issue log. Plan B costs 9,000 euros and saves 4 days. New in the register: the VPN could be too slow (secondary risk)
`),
anim("=10,000 projects in one second","Monte Carlo simulation of the case",`
box r 0,0.2,2.8 One run | random days | x
box a 3.3,0.2,2.6 Chain A–C | | b
box b 3.3,1.9,2.6 Chain B–D | | v
box e 6.4,1,2.6 Load test | waits for both | x
box z 9.4,1,2.4 End | day ? | x
note n 0,3.6,11.8 Each task draws a random duration between its best and its worst case | | x
# Run 1 | Lucky.
r>a | b
a: 34 days | b
r>b | v
b: 33 days | v
a>e | b
e: starts on day 34 | t
e>z | t
z: day 51 | t
n: | t | | Such a run exists, but it's rare
# Run 2 | One chain is slow.
r>b | v
b: 47 days | r
b>e | r
e: starts on day 47 | r
z: day 65 | r
n: | r | | A–C was fast again. It's no use, because the load test waits for the slower chain. Fast doesn't make up for slow
# 10,000 runs | Sort the results.
r: 10,000 runs | a
z: half by day 65 | g
n: | g | | 50% are finished by day 65, 80% by day 70, 95% by day 75. The plan's 52 days are reached in about 1 of 200 runs
# Which tasks count? | How often was each critical?
a: critical in 52% | r
b: critical in 48% | r
n: | r | | In the plan, B–D had "2 days of float". In reality, it's as critical as the other chain
# What you do with it | A question for the sponsor.
z: 70 days = 80% sure | a
n: | a | | Either date 70, or less scope, or money for a faster link. Now the discussion is about facts. The full code is in "Practise it"
`));
into("quality",
anim("=The control chart tells noise from signal","Deployment time in minutes, 12 releases",`
box u 0,0.2,2.6 Upper limit | 20.4 | r
box m 0,1.8,2.6 Mean | 15 | b
box l 0,3.4,2.6 Lower limit | 9.6 | r
box v 4.4,1.8,2.8 Value | | x
box d 9,1.8,2.8 Decision | | x
note n 0,5,11.8 15 minutes on average, standard deviation 1.8. The limits lie three standard deviations away | | x
# 17 minutes | "Why slower than yesterday?"
v: 17 | b
v>d | b
d: do nothing | t
n: | t | | Between the limits, it's ordinary variation. Explaining every swing wastes time and makes the process worse
# 23 minutes | Outside the limit.
v @4.4,0.2
v: 23 | r
v>d | r
d: look for the cause | r
n: | r | | A special cause: that day, the registry was slow. An event with a name that you can remove
# Seven in a row | All inside, all above the mean.
v @4.4,1.8
v: 16 17 16 18 17 16 17 | g
v>d | g
d: process has shifted | r
n: | g | | No single value is remarkable, but seven on the same side are. Since the last change to the pipeline, it's slower
# The customer's limit | That's something different.
u: customer: max. 18 | v
v: up to 20 is normal | r
d: change the process | r
n: | r | | The process is stable, but not good enough. Admonishing people won't help. Only a different process will
`));
