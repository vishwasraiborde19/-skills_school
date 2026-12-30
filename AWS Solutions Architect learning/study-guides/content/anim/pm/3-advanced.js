// ===== ADVANCED =====
into("procurement",
anim("=Who carries the overrun?","The same job under three contracts",`
box a 0,0.2,3 Fixed price | 1,100 | b
box b 0,2,3 T&M | hours × rate | v
box c 0,3.8,3 FPIF 70/30 | ceiling 1,250 | g
box y 4.6,2,2.8 Real cost | 1,000 | x
box k 9,0.6,2.8 You pay | | x
box s 9,3.2,2.8 Supplier | | x
note n 0,5.5,11.8 In thousands of euros. Planned cost: 1,000. Then it gets more expensive | | x
# As planned | 1,000.
a: 1,100, profit 100 | b
b: 1,100, profit 100 | v
c: 1,100, profit 100 | g
n: | t | | As long as everything goes to plan, the type of contract is almost irrelevant
# 1,200 instead of 1,000 | Fixed price.
y: 1,200 | r
y>a | r
a>k | b
k: 1,100 | t
a>s | r
s: −100 | r
n: | r | | You're calm. The supplier isn't, and will look for change requests or save on quality. Their loss is your risk too
# 1,200, by the hour | Time and materials.
y>b | r
b>k | v
k: 1,320 | r
b>s | t
s: +120 | t
n: | r | | The slower, the better for the supplier. Without a ceiling and a weekly check, that's an invitation
# 1,200, shared | Fixed price with incentive fee.
y>c | r
c>k | g
k: 1,240 | g
c>s | g
s: +40 | g
>>> cost = 1200
>>> price = min(1250, cost + 100 + 0.3 * (1000 - cost)); price, price - cost
~ (1240.0, 40.0)
n: | g | | Both lose a little, so both want to save
# Where sharing ends | The point of total assumption.
y: above 1,214 | r
k: 1,250, no more | t
s: pays alone | r
>>> round((1250 - 1100) / 0.7 + 1000, 1)
~ 1214.3
n: | a | | From 1,214.3 on, the ceiling applies. If the forecast comes near it, expect a difficult conversation
`));
into("team",
anim("=A conflict, solved at the source","Two views on the database, no progress for three days",`
box a 0,0.2,3 Jonas | "one big cutover" | v
box b 8.8,0.2,3 Mira | "service by service" | b
box l 4.4,0.2,3 Lena | listens | x
box f 4.4,2.1,3 Facts | | x
note n 0,3.8,11.8 Both are right, from their point of view. Work has stopped | | x
# The quick way | Lena decides by herself.
l>a "do it Mira's way" | r
a: does it, half-heartedly | r
n: | r | | It's quiet, but nothing has been solved. The reason for his objection is still there and will come back in the rehearsal
# Back: talk | First alone, then together.
a: fears lost bookings | v
b: fears a long downtime | b
a>l | v
&b>l | b
n: | g | | Behind the positions are interests. "Not lose anything" and "not be down long" don't contradict each other at all
# On the table | Numbers instead of opinions.
l>f | g
f: 212 tables, 9 shared | g
n: | g | | Only 9 of 212 tables are used by several services. Until then, nobody had counted
# The solution | From both.
f>a | t
&f>b | t
a: 9 tables together | t
b: the rest one by one | t
n: | t | | This isn't a compromise in which both lose something. It's a better plan than either of the two before
# Write it down | Decision log.
l: ADR-9 | a
n: | a | | What, why, which options were rejected. Then nobody starts the discussion again in week 8
`));
into("scrum",
anim("=One sprint, day by day","The team moves the card payments",`
box p 0,0.2,2.6 Product backlog | ordered | v
box s 3,0.2,2.6 Sprint backlog | empty | x
box w 6,0.2,2.6 In progress | | x
box i 9.2,0.2,2.6 Increment | | x
box o 0,2,2.6 Product owner | value | a
box t 3,2,2.6 Team | 22 points on average | b
box g 6,2,2.6 Sprint goal | | x
note n 0,3.7,11.8 Two weeks. Afterwards, something finished has to be there | | x
# Planning | Why, what, how?
o>g card payments work | a
g: card payments work | a
p>s | v
s: 5 items, 21 points | b
n: | a | | The team chooses how much. The product owner explains why it's valuable. The goal stays fixed, the way doesn't
# Day 2 | Three at the same time.
s>w*3 | b
w: 3 items | r
n: | r | | Everybody has started something, nobody has finished anything. In the daily, the team notices it
# Day 4 | Finish first.
w: 1 item, 3 people | t
w>i | t
i: 8 points done | t
n: | t | | The daily isn't a report to somebody. It's a small change to the plan, made by those who do the work
# Day 7 | A wish comes in.
o>s refunds, please! | r
s: swap: export out, refund in | g
n: | g | | The goal isn't in danger, and something of the same size goes out. If the goal were in danger: into the product backlog for the next sprint
# Day 10 | Review.
w>i | t
i: 18 points done | t
s: 3 points not done | r
p: order changed | v
n: | b | | One item is "done except for the test". That counts 0. Merchants try out the increment, and the backlog changes
# Retrospective | One improvement.
t: rule: max. 2 in progress | a
n: | a | | Not ten good intentions but one, and it goes into the next sprint. Which begins straight away
`),
anim("=Forecasting with velocity","When will the 120 points be finished?",`
box r 0,0.2,2.8 Remaining | 120 points | b
box a 3.6,0.2,2.6 Weak sprints | 18 | r
box b 6.4,0.2,2.6 Average | 22 | b
box c 9.2,0.2,2.6 Good sprints | 26 | t
box e 4.6,2,2.8 Answer | ? | x
note n 0,3.7,11.8 The sponsor asks for a date. The last eight sprints are known | | x
# One number | 120 / 22.
r>b | b
b: 5.5 → 6 sprints | b
b>e | b
e: 12 weeks | b
n: | g | | The average means: about half of the time, it takes longer
# A range | Pessimistic and optimistic.
r>a | r
a: 6.7 → 7 sprints | r
r>c | t
c: 4.6 → 5 sprints | t
e: 10 to 14 weeks | g
>>> import math
>>> [math.ceil(120 / v) for v in (18, 22, 26)]
~ [7, 6, 5]
n: | g | | Now the uncertainty is visible
# Three sprints later | The backlog has grown.
r: 120 − 66 + 30 = 84 | r
b: 84 / 22 → 4 more | r
e: 7 in total, 14 weeks | r
n: | r | | 66 points finished, 30 came in. A burnup chart shows both lines. The burndown only shows "slow team"
# Fixed date | Then the scope moves.
e: week 12, 66 of 84 points | a
r: "must" first | t
n: | a | | 3 sprints × 22 = 66 points by the date. Which 18 come later? The product owner decides, now and not in week 11
`));
into("flow",
anim("=Little's law at the board","Half of the open work, half of the waiting time",`
box a 0,0.2,2.6 To do | ordered | x
box b 3,0.2,2.6 Development | 14 | r
box c 6,0.2,2.6 Review | 10 | r
box d 9.2,0.2,2.6 Done | 6 per week | t
box k 4.4,2,3 Cycle time | 24 / 6 = 4 weeks | r
note n 0,3.7,11.8 Everyone's busy. And everyone complains that nothing gets finished | | x
# Measure | 24 open, 6 a week.
b>c | r
c>d | t
>>> 24 / 6
~ 4.0
n: | r | | An item takes four weeks, although there are only three days of work in it. The rest is waiting
# Start more? | The usual reflex.
a>b*4 | r
b: 18 | r
k: 28 / 6 = 4.7 weeks | r
n: | r | | Four more started, nothing more finished. Only the waiting time has grown
# Set limits | Development 5, review 4.
b: 5 of 5 | g
c: 4 of 4 | g
a/b | r
n: | g | | Development is full: nothing new. Someone has free hands. What do they do now?
# Help at the bottleneck | Review.
b: 5 of 5, 2 help | v
b>c | v
c>d*3 | t
c: 3 of 4 | t
n: | v | | Without the limit, they'd have started ticket no. 29. With it, they remove the congestion
# After a few weeks | The same people.
c: 4 of 4 | t
k: 9 / 6 = 1.5 weeks | t
>>> 9 / 6
~ 1.5
n: | t | | The same throughput, but every wish is finished after 1.5 weeks instead of 4. Nobody has worked faster
`),
anim("=Why 100% load makes everything slow","Waiting time against load",`
box t 0,0.2,3 Team | 50% busy | t | 50
box q 4.4,0.2,3 Queue | short | t
box w 8.8,0.2,3 Waiting | 1 × working time | t
note n 0,2,11.8 Requests don't arrive evenly, and they aren't equally long. That's enough for queues | | x
# 80% | Still all right.
t: 80% busy | b | 80
q: 4 waiting | b
w: 4 × working time | b
n: | b | | One day of work, four days of waiting
# 90% | "We're well utilized."
t: 90% busy | g | 90
q: 9 waiting | g
w: 9 × working time | g
n: | g | | 10% more load, more than twice the wait
# 95% | Vacation time. One person is ill.
t: 95% busy | r | 95
q: 19 waiting | r
w: 19 × working time | r
>>> [round(p / (1 - p)) for p in (.5, .8, .9, .95)]
~ [1, 4, 9, 19]
n: | r | | Model: one worker, random arrivals (M/M/1). Real teams differ, but the curve bends in the same place
# The answer | Leave room on purpose.
t: 80% planned | t | 80
q: 4 waiting | t
w: 4 × working time | t
n: | t | | 20% free isn't laziness. It's the reason why something urgent gets through the same day
`));
into("evm",
anim("=Three numbers instead of one","Day 26 of the case",`
box p 0,0.2,2.8 PV planned | 400 | b | 50
box e 4.5,0.2,2.8 EV earned | ? | x
box a 9,0.2,2.8 AC spent | 425 | g | 53
box c 9,2,2.8 CPI | | x
box s 0,2,2.8 SPI | | x
box f 4.5,2,2.8 Forecast | budget 800 | x
note n 0,3.7,11.8 In thousands of euros. Half of the time is over, 53% of the money is gone. Good or bad? | | x
# Plan against money | That's how it's usually done.
p>f | b
&a>f | g
f: "25 over, all right" | t
n: | r | | 425 instead of 400: only 6% over. The steering group nods. But nobody has asked what's finished
# What's finished? | Counted, not felt.
e: 340 | v | 42
n: | v | | 42.5% of the work is accepted. At the planned price, that's 340. This number is the earned value
# Two divisions | EV always on top.
e>c | v
&a>c | g
c: 340/425 = 0.80 | r
e>s | v
&p>s | b
s: 340/400 = 0.85 | r
>>> pv, ev, ac = 400, 340, 425
>>> ev / ac, ev / pv
~ (0.8, 0.85)
n: | r | | For each euro, 80 cents of value. And 85% of the planned speed
# What will it cost? | If it goes on like this.
c>f | r
f: 800 / 0.80 = 1,000 | r
>>> 800 / 0.8, round((800 - ev) / (800 - ac), 2)
~ (1000.0, 1.23)
n: | r | | 200 too much. To get back to 800, the rest would have to run at an efficiency of 1.23. From 0.80? That isn't a plan but a hope
# In time | That's the gain.
f: decide on day 26 | a
n: | a | | On day 26, you can still drop scope, move the date or ask for money. On day 50, only the last one is left
`),
anim("=Why the SPI lies at the end","And earned schedule doesn't",`
box a 0,0.2,2.8 Day 26 | EV 340 | b
box b 4.5,0.2,2.8 Day 52 | planned end | x
box c 9,0.2,2.8 Day 62 | real end | x
box s 0,2,2.8 SPI | 0.85 | r
box t 9,2,2.8 SPI(t) | 22.1 / 26 = 0.85 | r
note n 0,3.7,11.8 A project will end 10 days late. What do the two indices say on the way? | | x
# Day 26 | Both agree.
a>s | r
a>t | r
>>> es = 340 / 800 * 52; round(es, 1), round(es / 26, 2)
~ (22.1, 0.85)
n: | b | | Earned schedule asks: on which day should we have reached 340? On day 22.1. We're 3.9 days behind
# Day 52 | The planned end.
b: EV 720 | g
b>s | g
s: 720/800 = 0.90 | g
b>t | r
t: 46.8 / 52 = 0.90 | r
n: | g | | The value looks better, although nothing has got better. From here on, PV no longer grows
# Day 62 | Everything's finished.
c: EV 800 | t
c>s | t
s: 800/800 = 1.00 | t
c>t | r
t: 52 / 62 = 0.84 | r
n: | r | | SPI: "perfectly on time." SPI(t): "10 days late." The first compares money, and at the end, all the money has been earned
# The rule | When which one?
s: until about 2/3 | b
t: until the end | t
n: | t | | In the last third, use SPI(t), or simply the critical path with its real dates
`));
into("change",
anim("=A change request goes its way","CR-17: second encryption",`
box k 0,0.2,2.6 Card scheme | wants more | v
box l 3.2,0.2,2.6 Lena | | b
box t 6.4,0.2,2.4 Team | | x
box c 9.4,0.2,2.4 Board | CCB | x
box p 3.2,2,2.6 Baseline | day 52, 800 | a
box d 6.4,2,2.4 Decision log | | x
note n 0,3.7,11.8 A reasonable wish, on day 20 | | x
# The shortcut | Directly to a developer.
k/t "just quickly" | r
n: | r | | The developer refers it to Lena. Not out of stubbornness: they can't know that the load test would have to be repeated
# Record and assess | What does it do?
k>l | v
l>t effect? | b
t>l +6 days, +38 | g
n: | g | | The coding takes one day. The other five are the second load test and a new security review. Only the team sees that
# Options | Not only yes or no.
l>c 3 options | b
c: 1 now, 2 later, 3 never | a
n: | a | | 1: now, +6 days. 2: 30 days after the cutover, with written consent of the card scheme, +2 days. 3: no, with a risk to the licence
# Decide | Option 2.
c>d | a
d: CR-17: option 2 | t
c>l | t
p: day 54, 812 | t
n: | t | | Only now does the baseline change. The plan everyone works from and the decision fit together again
# Close the circle | Inform, do, check.
l>t | b
&l>k | b
t: works, checked | t
n: | t | | In week 12, somebody will ask why it takes two days longer. The answer is one line in the decision log
`),
anim("=The watermelon","Green outside, red inside",`
box t 0,0.2,2.6 Team | "2 weeks late" | r
box p 3.1,0.2,2.6 Project lead | "slightly late" | g
box m 6.2,0.2,2.6 Department | "a small risk" | g
box b 9.3,0.2,2.5 Board | green | t
note n 0,2,11.8 The same fact on its way upwards | | x
# On the way up | Each softens it a little.
t>p | r
p>m | g
m>b | t
n: | r | | Nobody has lied. Each has only been a bit optimistic. At the top, the truth has disappeared
# Eight weeks later | It turns over.
b: red overnight | r
n: | r | | Now it's too late for the cheap options. And the board trusts no colour any more
# Rules for colours | Not a matter of opinion.
p: CPI < 0.9 = red | b
m: no plan B = red | b
n: | b | | Limits are fixed in advance. The colour is calculated, not chosen
# React correctly | The first red decides.
t>b red, 2 options | r
b: "thanks, option 1" | t
n: | t | | If the first red leads to help, there'll be a second one in time. If it leads to blame, everything will be green for ever
`));
into("closure",
anim("=The handover to operations","Go-live isn't the end",`
box p 0,0.2,2.8 Project team | knows everything | b
box o 4.5,0.2,2.8 Operations | knows little | x
box s 9,0.2,2.8 New platform | live | t
box a 9,2,2.8 Old racks | still on | r
box l 0,2,2.8 Checklist | 0 of 6 | x | 0
note n 0,3.7,11.8 Day 52, everything's running. The team wants to go on to the next project | | x
# Too early | The team leaves the same evening.
p>o a link to the wiki | r
s: fault at 02:40 | r
s>o | r
o: "who built this?" | r
n: | r | | The first fault always comes, and it comes at night. Without a handover, it takes hours
# Done properly | Hypercare for 14 days.
p>o together on call | b
o: repairs, project watches | v
s: live | t
l: 3 of 6 | g | 50
n: | v | | First the project repairs and operations watch. Then the other way round. After that, nobody has to believe that it works
# Proof | Not signatures.
o>s restore, 41 min | t
o: can do it alone | t
l: 5 of 6 | g | 83
n: | t | | "Runbook handed over" proves nothing. "Operations restored a backup alone" does
# The old world | The last point.
o>a | r
a: off, deleted | x
l: 6 of 6 | t | 100
n: | t | | Only with the switch-off does the benefit begin. That's why it's in the project, with a date and a name
# Learn | A lesson becomes a rule.
p: order lines earlier | a
n: | a | | The checklist for the next project now contains a new line. That's the difference between "documented" and "learned"
`));
