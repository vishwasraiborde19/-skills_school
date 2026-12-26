// ===== INTERMEDIATE =====
into("alerting",
anim("The phone rings at 3","Symptom or cause?",`
box m 0,1.2,2.8 CPU 95% | | g
box c 0,2.4,2.8 Paying fails | | x
box a 4.6,1.2,2.6 Alarm rule | | v
box p 9.2,1.2,2.6 Ana | asleep | b
note n 0,3.9,11.8 3:07 at night. The rule says: CPU over 90%, wake somebody | | x
# Woken up | Ana gets up, opens the laptop, looks. All the customers are happy. The nightly report is running.
m>a | r
a>p | r
p: awake, for nothing | r
n: | r | | CPU at 95% isn't damage. It's a machine that's earning its money
# The tenth time | Ana turns the phone over and goes on sleeping.
p: ignores it | r
n: | r | | Every false alarm makes the next real one less believable
# Ask about the symptom | "Are customers feeling it?" The rule now looks at failed payments.
m: 95%, nobody cares | x
c: 8% errors | r
c>a | t
a: SLO is burning | t
a>p | t
p: awake, and rightly so | t
n: | t | | One rule for a hundred causes. Even for those that nobody has thought of
# And the CPU? | On the dashboard. Whoever's looking for the cause will find it there.
m: on the dashboard | t
n: | t | | Exception: something that will certainly do damage soon, such as "disk full in 4 hours"
# The test for each alarm | Is it urgent? Can somebody do something? Does it need a person's head?
a: 3 × yes? Then wake | t
n: | t | | One "no", and it's a ticket for tomorrow, or a job for a script, or rubbish
`),
anim("How fast is the budget burning?","Burn rate",`
box b 0,1.2,4.2 Budget for 30 days | 100% | t | 100
box r 6,1.2,2.6 Burn rate | 1 | x
box z 9.8,1.2,2 Lasts for | 30 days | x
note n 0,2.9,11.8 Target 99.9%, so 0.1% errors are allowed. Exactly at this speed, the budget lasts for 30 days | | x
# 0.1% errors | Burn rate 1. Just right.
r: 0.1% ÷ 0.1% = 1 | t
n: | t | | Burn rate = share of errors ÷ allowed share
# 1.44% errors | 14.4 times too fast.
r: 14.4 | r
z: 2 days | r
b: 98% after one hour | r | 98
>>> burn = 0.0144 / 0.001
>>> round(burn, 1), round(30 / burn, 1), round(burn * 1 / (30 * 24) * 100, 1)
~ (14.4, 2.1, 2.0)
n: | r | | Burn rate, days until it's empty, percent used in one hour. 2% in an hour: wake somebody
# 0.6% errors | Six times. It's not on fire, but it's smouldering.
r: 6 | g
z: 5 days | g
b: 95% after 6 hours | g | 95
>>> round(30 / 6, 1), round(6 * 6 / (30 * 24) * 100, 1)
~ (5.0, 5.0)
n: | g | | 5% in six hours: also wake somebody
# 0.1% for three days | Slow, but steady.
r: 1 | b
z: 30 days | b
b: 90% after 3 days | b | 90
n: | b | | 10% in three days: a ticket for the working day. No need to get up for it
# Why not simply "errors over 1%"? | With 99% as a target, 1% would be all right. With 99.99%, a disaster.
n: | t | | The burn rate means the same for every service. So one rule fits all
`),
anim("Two windows are better than one","Long and short together",`
box l 0,0.2,4 1 hour | 0% | x
box s 0,2.2,4 5 minutes | 0% | x
box a 5.6,1.2,2.6 Both over 1.44%? | | v
box p 9.6,1.2,2.2 Phone | quiet | t
note n 0,3.7,11.8 The rule looks at two periods. Why isn't one enough? | | x
# A short hiccup | For one minute, everything fails. After that, all's well.
s: 20% | r
l: 1.7% | r
>>> round(1 / 5 * 100, 1), round(1 / 60 * 100, 1)
~ (20.0, 1.7)
s>a | r
&l>a | r
a>p | r
p: rings | r
n: | r | | One minute of total failure is 2.3% of the monthly budget. That's worth a call
# Five minutes later | It's long been over. The short window notices, the long one doesn't yet.
s: 0% | t
l: 1.7% | r
a: no | t
p: quiet again | t
n: | t | | With only the long window, it would go on ringing for nearly an hour
# Only the short one? | 10 seconds of errors are enough for 5 minutes at 3%.
s: 3.3% | r
l: 0.3% | t
a: no | t
>>> round(10 / 300 * 100, 1), round(10 / 3600 * 100, 1)
~ (3.3, 0.3)
n: | t | | With only the short window, it would have rung. For 10 seconds
# So both | The long one says: it's serious. The short one says: and it's still going on.
a: long AND short | t
n: | t | | Recommended by Google: 1 h with 5 min, 6 h with 30 min, 3 days with 6 h. The short one is a twelfth of the long one
# With little traffic | 10 requests an hour, one fails: 10%. That's a burn rate of 100!
l: 1 of 10 | r
n: | g | | Then add test purchases, combine services, or demand "and at least 100 requests"
`),
anim("One fault, 200 messages","Alertmanager",`
box s 0,1.2,2.8 Network fault | | x
box p 3.8,1.2,2.4 200 alarms | | x
box m 7.2,1.2,2.2 Alertmanager | | v
box u 10.4,1.2,1.4 Ana | | b
note n 0,2.9,11.8 A switch fails. 200 programs behind it notice it at the same time | | x
# Without sorting | 200 messages in a minute. The important one is number 143.
s: broken | r
s>p | r
p: 200 × "can't reach" | r
p>u | r
u: 200 × | r
n: | r | | And while Ana's still reading, number 201 arrives
# Group | Everything from the same service in the same cluster together. Wait 30 seconds to see what else comes.
p>m | t
m: grouped | t
m>u | t
u: 3 | t
n: | t | | group_wait 30 s, group_interval 5 min, repeat_interval 4 h. Those are the defaults
# Inhibit | "If the whole data centre is unreachable, don't mention its services."
m: only the cause | t
u: 1 | t
n: | t | | The large alarm silences the small ones with the same cluster label
# Silence | Planned work tonight from 2 to 4. With an end, a name and a reason.
m: silent until 4:00 | g
n: | g | | Never without an end. A forgotten silence has made many an outage longer
# To whom? | Paying to the payment team by phone, warnings into the chat, the rest as a ticket.
m: routes by label | t
u: only their own | t
n: | t | | And who watches the watchman? A constant alarm that must always arrive. If it's missing, the alarm system is broken
`));

into("incidents",
anim("The first five minutes","From the call to order",`
box a 0,0.2,2.8 Ana | on call | b
box i 4.4,0.2,3 Incident | | x
box c 9,0.2,2.8 Channel | | x
box b 0,1.8,2.8 Ben: repairs | | x
box k 4.4,1.8,3 Cleo: informs | | x
box l 9,1.8,2.8 Leader | | x
note n 0,3.3,11.8 20:14. The phone rings: 12% of payments fail | | x
# Is it real? | One look at the dashboard, one test purchase. Two minutes, no more.
a>i | b
i: 12% errors, real | r
n: | r | | You needn't know why. Only: is it real, and how bad is it?
# Announce it | Too early is better than too late. "SEV2: paying disturbed. Channel #inc-114."
i>c | r
c: #inc-114 | t
i: SEV2 | r
n: | t | | Nobody was ever told off for a false alarm that was over after ten minutes
# Hand out roles | One leads, one repairs, one tells people. Ana leads, and does NOT touch the keyboard.
l: Ana | t
b: Ben's looking | t
k: every 30 min | t
a: leads | t
n: | t | | Whoever's deep in the logs loses sight of the whole. So leading is a role of its own
# First stop the bleeding | A version went live at 20:02. Take it back, even without proof.
b: rolls back | t
i: 0.1% errors | t
n: | t | | First make it work, then understand it. The cause won't run away
# Say that it's over | "20:31 under control. We'll watch until 21:00."
c: closed at 21:00 | t
k: status page: solved | t
n: | t | | And save the timeline at once. By the next morning, half of it is forgotten
`),
anim("Good news, bad news, no news","Telling people",`
box t 0,1.2,2.6 Team | is searching | b
box s 4.4,1.2,3 Status page | all green | t
box c 9.2,1.2,2.6 Customers | | x
note n 0,2.9,11.8 The shop has been disturbed for 20 minutes. The team is hard at work | | x
# Silence | The page says "all green". The customers know better.
c>s | r
c: angry, 400 emails | r
n: | r | | Many forgive an outage. Hardly anyone forgives being told that there isn't one
# The first message | What are people noticing? Since when? When will there be more news? No guesses about the cause.
t>s | t
s: "Paying often fails" | g
c>s | t
c: know what's going on | t
n: | t | | "Since 20:05, payments often fail. Baskets are kept. Next news at 21:00"
# At 21:00, nothing new | Write anyway. "We're still at it. Next news at 21:30."
s: 21:00: still working on it | g
c: trust it | t
n: | t | | Keeping the time is more important than having something to tell
# Inside, too | The managers don't ask the one who's repairing. They read what the third one writes.
t: works in peace | t
n: | t | | Every question costs the one repairing it five minutes. So one person for all the questions
# Afterwards | What happened, whom it affected, what we'll change. Without excuses.
s: report after 3 days | t
n: | t | | Many companies publish such reports. You'll read four real ones in the module "Real outages"
`),
anim("Who was it? Wrong question","The postmortem",`
box a 0,0.2,3.2 18:55 | Tom deploys | b
box b 4.2,0.2,3.2 19:02 | errors go up | r
box c 8.4,0.2,3.4 20:14 | noticed | r
box q 0,1.8,5.6 Question | | x
box m 6.2,1.8,5.6 Improvement | | x
note n 0,3.3,11.8 Tom put a wrong value live. For 72 minutes, nobody noticed | | x
# "Tom has to be more careful" | Then next time, Tom says nothing. And somebody else makes the same mistake.
q: who was it? | r
m: none | r
n: | r | | People will always make mistakes. A system that can't stand that is the fault
# "How was that possible?" | The value looked right. The test doesn't check it. The review didn't show it.
q: why did it look right? | t
m: check values before going live | t
n: | t | | Tom did what most people would have done with the same information
# "Why 72 minutes?" | The alarm only looked at the server, not at payments.
q: why so late? | t
m: alarm for failed payments | t
n: | t | | Often, the time until it's noticed is the largest part, and the easiest to shorten
# "What went well?" | The rollback took 90 seconds. Practised in May.
q: what helped? | t
m: keep on practising | t
n: | t | | Write that down as well. Otherwise somebody will save on it
# Who by when? | Three improvements, each with a name and a date, in the normal work list.
m: 3 × name + date | g
n: | g | | A report without follow-up is only a story. Look after four weeks: is it done?
`),
anim("Handing over without losing anything","Long incidents and handover",`
box a 0,1.2,2.8 Ana | since 20:14 | b
box d 4.4,1.2,3 Incident document | | x
box b 9,1.2,2.8 Ben | fresh | t
note n 0,2.9,11.8 2 in the morning. It's still going on. Ana has been at it for six hours | | x
# Going on | After six hours at night, you think like someone who's drunk.
a: tired, makes mistakes | r
n: | r | | The second mistake of the night is often worse than the first one
# The document | From the first minute, everyone writes along: what do we know, what have we tried, what's running at the moment?
a>d | t
d: facts, attempts, open | t
n: | t | | Also what did NOT help. Otherwise someone will try it again
# Hand over aloud | "You're leading now." "Yes, I'm leading now." Everyone in the channel hears it.
d>b | t
a>b | t
b: leads | t
a: goes to bed | t
n: | t | | Never two leaders, never none. It's the same in an aeroplane: "I have control"
# With a dangerous command | Read it aloud, let a second person look, and then press Enter.
b: 4 eyes | g
n: | g | | It costs 20 seconds. In the GitLab outage of 2017, one wrong machine cost a working day
# The next day | Whoever worked at night doesn't start at 9.
a: starts at 13:00 | t
n: | t | | It's in the rules, not a favour. On-call work is work
`));

into("resilience",
anim("Asking again makes it worse","Retry storm",`
box a 0,1.2,2.4 1,000 apps | | b
box b 3.6,1.2,2.4 Shop | 3 attempts | b
box c 7.2,1.2,2.4 Payment | 3 attempts | b
box d 10.4,1.2,1.4 Bank | | t
note n 0,2.9,11.8 Each layer means well: if it fails, try three times | | x
# The bank coughs | For one second, it answers slowly.
d: slow | g
c>d*3 | r
n: | g | | Normally 1,000 requests a second. The bank can manage 1,500
# Each one times three | The app asks 3 times, the shop asks 3 times each time, payment as well.
a>b*3 | r
b>c*4 | r
c>d*6 | r
d: 27,000 a second | r
>>> 3 * 3 * 3 * 1000
~ 27000
n: | r | | From a cough, it becomes a pneumonia. And it's the helpers who did it
# Only in one place | Only the outermost layer repeats. The others pass the error on.
b: 1 attempt | t
c: 1 attempt | t
d: at most 3,000 | g
n: | t | | Or a budget: at most 10% of all requests may be repeats. Then it's 1,100
# Wait, and not all together | 1, 2, 4 seconds, plus chance.
a: with pauses and chance | t
>>> import random; random.seed(2)
>>> [round(random.uniform(0, min(30, 2 ** n)), 1) for n in range(5)]
~ [1.0, 1.9, 0.2, 0.7, 13.4]
d: recovers | t
n: | t | | Without chance, they'd all come back at the same second
# What you may repeat | Reading: yes. Paying: only with an order number that the bank recognises.
n: | g | | 400 or 401? Never repeat. It'll be just as wrong the second time
`),
anim("The fuse blows, luckily","Circuit breaker",`
box s 0,1.2,2.4 Shop | 100 workers | b
box f 4.4,1.2,2.8 Fuse | closed | t
box r 9.2,1.2,2.6 Recommendations | | t
note n 0,2.9,11.8 "Others also bought …" comes from another service | | x
# It gets slow | 30 seconds instead of 50 ms. Every worker waits for it.
r: 30 s | r
s>f | r
f>r | r
s: 100 of 100 are waiting | r
n: | r | | Nobody can pay any more, because of some advertising!
# Waiting time | First of all: after 300 ms, give up.
s: waits 300 ms at most | g
n: | g | | Without a waiting limit, nothing else helps. Most libraries have none, or a very long one
# The fuse blows | Half of the last 20 calls failed? Then don't even ask any more.
f: open | r
s/f
s: shows bestsellers | t
n: | t | | The shop answers at once, with something simpler. And the sick service is left in peace
# After 30 seconds, one try | Let a single request through.
f: half open | g
f>r 1 × | g
r: 60 ms | t
f: closed | t
s>f | t
n: | t | | It went well: closed again. If not, wait another 30 seconds
# And watch it | An open fuse is a signal. Who gets told?
n: | g | | Otherwise the shop has been showing bestsellers for weeks, and nobody knows why sales are down
`),
anim("Watertight compartments","Bulkheads and cells",`
zone z 0,0.1,11.8,1.7 Shop | | b
box a 0.3,0.7,3.4 Searching | | x
box b 4.2,0.7,3.4 Paying | | x
box c 8.1,0.7,3.4 Reports | | x
box p 0,2.2,11.8 100 workers | | t
note n 0,3.7,11.8 A ship doesn't sink because of one hole, because it has walls inside | | x
# One pot for all | Reports take 60 seconds each. On Monday morning, everyone wants one.
c: 100 of 100 workers | r
p: all taken | r
b: no worker free | r
a: no worker free | r
n: | r | | The least important thing has eaten up the most important one
# Put up walls | Reports get at most 10. If they're gone, only reports have to wait.
c: 10, full | g
a: 40 | t
b: 50 | t
p: divided up | t
n: | t | | A bulkhead. The same goes for connections, queues and machines
# On a large scale: cells | Ten small, complete copies of everything. Each customer lives in exactly one of them.
p: 10 cells, 10% of the customers each | t
n: | t | | If one goes down, 90% don't notice. After its outage in 2017, S3 wrote that it was dividing itself further into cells
# New versions as well | First one cell, then the next one.
p: cell 1 has the new version | g
n: | t | | A bad change then hits 10% at most. The size of the damage has been decided beforehand
`),
anim("Not everything, but the main thing","Graceful degradation and load shedding",`
box l 0,1.2,3 Load | 80% | t | 80
box a 4.8,0,3.2 Pay | works | t
box b 4.8,1,3.2 Search | works | t
box c 4.8,2,3.2 Recommend | works | t
box d 4.8,3,3.2 Statistics | works | t
box k 9.4,1.4,2.4 Customers | happy | t
note n 0,4.4,11.8 Black Friday. The shop can manage 1,000 requests a second | | x
# 1,100 come | Whoever takes on everyone finishes with none of them.
l: 110% | r | 100
a: slow | r
b: slow | r
c: slow | r
d: slow | r
k: all are waiting | r
n: | r | | 1,100 customers wait 30 seconds, and then all of them give up. Useful work: nearly 0
# Switch off what isn't necessary | Statistics can wait, recommendations become a fixed list.
d: off | x
c: fixed list | g
a: works | t
b: works | t
l: 85% | g | 85
k: hardly notice it | t
n: | t | | The order is decided in quiet times, by the people who know the business
# Still more | Now turn some away: at once, politely, and the least important ones first.
l: 100%, the rest gets 503 | g | 100
b: every 5th: "in a moment" | g
n: | g | | A quick no costs 1 ms. A slow maybe costs a worker for 30 seconds
# Whoever's already paying goes first | Not the new visitors.
a: always has room | t
k: whoever's inside can finish | t
n: | t | | That's load shedding. Afterwards: switch everything on again, step by step, not all at once
`),
anim("Breaking it on purpose","A chaos experiment",`
box h 0,0.2,3.4 1 Assumption | | x
box k 4.2,0.2,3.4 2 Small | | x
box s 8.4,0.2,3.4 3 Emergency stop | | x
box r 0,1.8,5.6 4 Result | | x
box v 6.2,1.8,5.6 5 Improve | | x
note n 0,3.3,11.8 "If a payment server dies, nobody notices." Are you sure? | | x
# Write down an assumption | "One of three dies: errors stay under 0.1%, and it's back in 30 seconds."
h: errors < 0.1%, 30 s | b
n: | b | | Without an expectation, it isn't an experiment, only breaking things
# Begin small | First in the test system. Then one server in production, on a Tuesday at 10. Everyone knows.
k: 1 server, Tuesday, 10:00 | g
s: over 1% errors: stop | r
n: | g | | Never when the budget is used up, and never just before the weekend
# Do it | Server 2 is switched off.
r: 4% errors, for 90 s | r
$ kubectl delete pod payment-2
n: | r | | Assumption wrong! Wonderful: found on a Tuesday morning, and not on Friday night
# Why? | The load balancer only checked every 30 seconds, and only noticed after three misses.
r: noticed after 90 s | r
v: check every 5 s, 2 misses | t
>>> 30 * 3, 5 * 2
~ (90, 10)
n: | t | | From 90 seconds to 10
# Again | Until the assumption is right. Then the next one: a slow database, a full disk, no DNS.
r: 0.05%, back after 12 s | t
n: | t | | And one day for people too: someone plays the outage, and the team practises (game day)
`));

into("capacity",
anim("The same every day","Toil",`
box a 0,1.2,3.2 Each new shop | | b
box h 5,1.2,2.8 Ana | by hand | g
box z 9.2,1.2,2.6 Hours a week | 2 | t
note n 0,2.9,11.8 For each new shop, someone has to click together an account, a database and a certificate | | x
# Ten shops | 12 minutes each. No problem.
a: 10 a week | b
a>h | b
z: 2 | t
n: | b | | Manual, repeated, without lasting value, and it grows with the company: that's toil
# A hundred shops | Then a second person? And with a thousand?
a: 100 a week | r
z: 20 | r
h: does nothing else | r
>>> [n * 12 / 60 for n in (10, 100, 1000)]
~ [2.0, 20.0, 200.0]
n: | r | | Work that grows with the number of customers eats up the team
# At most half | A rule at Google: at most 50% of the time for toil and emergencies. The rest is for improving.
h: 50% at most | g
n: | g | | Above that, the team can no longer build what would save it
# First write it down | Then half: a script that a person starts. Then completely: the shop starts it itself.
h: script | t
z: 3 | t
n: | t | | You needn't automate everything at once. Every step already helps
# Is it worth it? | 3 days of building, 19.5 hours saved a week.
h: automatic | t
z: 0.5 | t
>>> round(3 * 8 / 19.5, 1)
~ 1.2
n: | t | | Paid off after little more than a week. If it's once a year for 10 minutes: leave it
`),
anim("Is it enough for Christmas?","Capacity planning",`
box a 0,0.2,3 Today | 400/s | b
box p 0,2.2,3 Per server | | x
box c 4.6,1.2,2.8 Needed | | x
box s 9,1.2,2.8 Servers | 6 | t
note n 0,3.7,11.8 October. In December, three times as much is expected. How many servers? | | x
# What can one manage? | Not what's in the brochure. Load test: when does it exceed 500 ms?
p: 120/s, then it gets slow | t
n: | t | | One server, more and more load, until the target breaks. That's your number
# The peak, not the average | 400 today × 3 for Christmas.
a: 400 × 3 = 1,200/s | g
a>c | b
&p>c | t
c: 1,200 ÷ 120 = 10 | b
n: | b | | It's about the busiest minute of the busiest day
# Leave some air | At most 70% busy, because above that the queues grow quickly.
c: 15 at 70% | g
>>> import math
>>> math.ceil(1200 / 120), math.ceil(1200 / (120 * 0.7))
~ (10, 15)
n: | g | | Why 70 and not 95? See "Under the hood"
# And if one zone fails? | Three data centres. Two have to be able to do it alone.
c: 24: 8 per zone | t
s: 24 | t
>>> per_zone = math.ceil(math.ceil(1200 / (120 * 0.7)) / 2); per_zone, per_zone * 3
~ (8, 24)
n: | t | | That's called N+1: one can go without anyone noticing
# And what's behind it? | 24 servers with 20 connections each.
s: 480 connections! | r
>>> 24 * 20
~ 480
n: | r | | The database allows 200. So the bottleneck has only moved on. Test the whole chain
`),
anim("Growing by itself, but in time","Autoscaling",`
box l 0,1.2,2.8 Load | 300/s | b
box a 4.6,1.2,2.8 Autoscaler | | v
box s 9.2,1.2,2.6 Servers | 4 | t
note n 0,2.9,11.8 "In the cloud, it grows by itself." Yes. But not at once | | x
# Slowly more | 10% more an hour. No problem.
l: 400/s | b
l>a | b
a>s | t
s: 5 | t
n: | t | | It measures, compares with the target, and orders more
# An advert on TV | From 400 to 4,000, in 30 seconds.
l: 4,000/s | r
s: 5, overloaded | r
n: | r | | Now the clock is ticking
# How long does it take? | Measure 60 s, start a machine 90 s, start the program 40 s, warm up 30 s.
a: ordered | g
>>> 60 + 90 + 40 + 30
~ 220
s: after 3 min 40 | r
n: | r | | By then, the advert is over, and the customers are gone
# What helps? | Know it beforehand: start 40 at 19:55. And always leave some air.
a: plan: 19:55, 40 servers | t
s: 40, ready | t
n: | t | | Autoscaling is for the usual waves. For the known peak: a calendar
# Don't shrink too fast | Down again only after 5 minutes of peace, and only a few at a time.
a: slowly down | t
l: 400/s again | b
s: 40, 30, 20 … | t
n: | g | | Otherwise it jumps up and down. And set an upper limit: a mistake or an attack would otherwise get expensive
`),
anim("How good are we at delivering?","DORA",`
box a 0,0,3.6 How often? | | x
box b 0,1,3.6 How long to live? | | x
box c 0,2,3.6 How often does it fail? | | x
box d 0,3,3.6 How quickly repaired? | | x
box t 5.6,1.4,2.4 Team | | b
box r 9.6,1.4,2.2 Speed or safety? | | x
note n 0,4.4,11.8 "If we deliver more quickly, more breaks." Is that so? | | x
# One large package | Once a quarter, 400 changes.
a: 4 × a year | r
b: 60 days | r
c: 40% | r
d: 2 days | r
n: | r | | When it breaks: which of the 400 was it?
# Many small ones | Ten times a day, one change each.
a: 10 × a day | t
b: 1 hour | t
c: 5% | t
d: 15 min | t
r: both! | t
n: | t | | When it breaks, it was the last one. Take it back, done
# What research says | The fast teams are often also the stable ones. Small steps help both.
!r
n: | t | | DORA has been asking thousands of teams every year for over ten years
# There are five today | The fifth: how many deliveries were only made to repair something?
t: + rework rate | v
n: | v | | Lead time, frequency, recovery time, change fail rate, rework rate (as at 2026)
# Careful with goals | "10 deliveries a day!" Then somebody splits one up into ten.
t: talks about it | t
n: | g | | Use the numbers for your own team over time. Never for comparing people
`));

mod("capacity","cap",{id:"releases",title:"Safe releases: canary, flags, databases and the way back",short:"Safe releases",blurb:"Why most outages come from changes, how to try something out on 1%, switch without delivering, change a table without stopping, and really get back.",
lede:"Most outages don't come from broken machines, but from <b>changes</b>: new code, new settings, new certificates. Not changing anything isn't a solution. So you make every change <b>small</b>, <b>visible</b> and <b>reversible</b>.",
tags:["canary","blue/green","feature flag","rollback","expand and contract","config change","freeze"],
analogy:{icon:"🍲",t:"Tasting the soup",p:"A cook doesn't put a new spice into the whole pot for 300 guests. They take <b>one spoon</b> (canary), taste it against the old one (compare), and only then do they add more. And they keep the old recipe within reach, in case the guests pull a face (rollback)."},
remember:["Going live and switching on are two different things.","Compare the canary with the old version at the same time, not with yesterday.","A setting is also a change. It needs the same steps as code."],
traps:["\"Rollback\" is in the plan, but it has never been tried.","Changing the database and the code in the same step."],
qc:[{q:"A new version needs the column full_name instead of name. What's the first step?",o:["Rename the column","Add the new column, leave the old one","Delete the old one","Stop the shop"],a:1,e:"Expand first. As long as old and new code run side by side, both columns have to be there."},{q:"The canary gets 1% of the traffic and has 3 errors in 200 requests. The old version: 100 errors in 19,800. What do you do?",o:["Roll out","Stop or look more closely: 1.5% against 0.5%","Nothing","More servers"],a:1,e:"Three times as many errors. Perhaps chance with these small numbers, so keep on collecting, but don't go on to more traffic."}]},`
Canary: The new version first gets only a small share of the real traffic.
Blue/green: Two complete environments. You switch over in one go.
Rolling update: The servers are replaced one after the other.
Feature flag: A switch in the running program.
Rollback: Back to the previous version.
Roll forward: Repair it with a new version instead of going back.
Expand and contract: First add the new, then move over, then remove the old.
Bake time: Waiting deliberately before the next step.
Change freeze: A period without changes, for example before Christmas.`,
{h:"Watch it happen"},
anim("The bird in the mine","Canary",`
box u 0,1.2,2.4 Customers | | b
box o 4.4,0.2,3 Old version | 100% | t
box n1 4.4,2.2,3 New version | 0% | x
box v 9.2,1.2,2.6 Compare | | v
note n 0,3.7,11.8 Version 2 is ready. All the tests are green. Is it good? | | x
# One percent | Real customers, real data. But only a few.
o: 99% | t
n1: 1% | g
u>o*4 | b
&u>n1 | g
n: | g | | Tests only find what somebody has thought of. Customers find the rest
# Compare the two | At the same time, with the same question: errors? Duration?
o>v 0.5% | t
&n1>v 1.5% | r
v: 3 × as many errors | r
n: | r | | Not with yesterday: yesterday was Sunday. Old and new, side by side, now
# Chance? | 3 of 200. Could the old one also have 3 by chance?
>>> from math import comb
>>> p = sum(comb(200, k) * 0.005**k * 0.995**(200 - k) for k in range(3, 201)); round(p * 100)
~ 8
v: 8% chance: wait | g
n: | g | | Not certain yet. With 2,000 requests, you'd know. So don't be too quick
# Stop by itself | After ten minutes, it's clear. The machine takes it back, nobody has to decide.
n1: 0% | x
o: 100% | t
v: stopped | t
n: | t | | 1% of the customers for 10 minutes. In the error budget, that's hardly visible
# Version 3 | 1%, 5%, 25%, 100%. At each step, wait a while.
n1: 100% | t
o: ready for going back | x
v: equally good | t
n: | t | | Some faults only show up after an hour: memory slowly filling up, the first nightly job
`),
anim("Delivered isn't switched on","Feature flags",`
box c 0,1.2,2.6 New code | | b
box f 4.6,1.2,2.6 Switch | off | x
box a 9.2,0.1,2.6 Team | | x
box b 9.2,1.2,2.6 10% | | x
box d 9.2,2.3,2.6 Everyone | | x
note n 0,3.7,11.8 The new payment page is live. But nobody can see it | | x
# Live, but off | The code is on all the servers, behind an "if".
c>f | b
f: off | x
n: | b | | So you can deliver every day, even if it's only half finished
# First ourselves | Then 10%, always the same people.
f>a | g
a: see it | g
f>b | g
b: see it | g
f: 10% | g
>>> from zlib import crc32
>>> on = lambda user, percent: crc32(f"newpay:{user}".encode()) % 100 < percent
>>> sum(on(u, 10) for u in range(10000)), all(on(u, 25) for u in range(10000) if on(u, 10))
~ (1027, True)
n: | t | | About 1,000 of 10,000. And whoever's in at 10% is still in at 25%. Nobody jumps back and forth
# A fault | One click, and it's off. In seconds, without a new delivery.
f: off | r
a: old page | x
b: old page | x
n: | t | | A rollback of the program takes minutes. The switch takes a second
# For everyone | And then: remove the switch from the code!
f: 100% | t
f>d | t
d: see it | t
n: | g | | Otherwise after two years, you'll have 300 switches, and nobody knows what happens if you press number 212
# What if the switch service fails? | Then the last known value counts, or a safe default.
f: last known value | t
n: | g | | Test that. Otherwise you've built a new thing that everything depends on
`),
anim("Changing the tyre while driving","Expand and contract",`
box o 0,0.2,2.8 Old code | reads name | b
box w 0,2.2,2.8 New code | | x
disk a 5,0.2,3.2 name | Ana Silva | t
disk? b 5,2.2,3.2 full_name | empty | x
box s 9.6,1.2,2.2 Step | 0 | x
note n 0,3.7,11.8 The column "name" is to be called "full_name". Without closing the shop | | x
# Simply rename it? | During the change, old and new code run at the same time.
o>a | r
a: gone! | r
o: errors | r
n: | r | | And going back isn't possible either, because the old code needs the old column
# 1: add | A new, empty column. The old code doesn't even notice.
+b
a: Ana Silva | t
o: reads name | b
s: 1: expand | t
n: | t | | Adding is harmless. Without a default that locks the table for a long time
# 2: write twice | New code writes into both, but still reads the old one. Copy the existing rows in small portions.
w: writes both | t
w>a | t
&w>b | t
b: Ana Silva | t
s: 2: fill | t
n: | t | | 1,000 rows at a time with a break. Not 50 million in one go
# 3: read the new one | Behind a switch. If something's wrong: back to the old one, which is still up to date.
w: reads full_name | t
w>b | t
o: gone | x
s: 3: switch over | t
n: | t | | Up to here, you can go back at any time. That's the whole point
# 4: remove the old one | Only when nobody has read it for a week or two.
a: gone | x
s: 4: contract | g
n: | g | | Four small deliveries instead of one. It takes days, but not one second of outage
`),
anim("Only a setting","Config is code, too",`
box a 0,1.2,2.8 Ben changes a value | | b
box t 4.6,1.2,2.6 Check | | x
box w 9,1.2,2.8 All servers | working | t
note n 0,2.9,11.8 "It's only a setting, it doesn't need a test" | | x
# Everywhere in seconds | Settings are distributed quickly. That's what they're for.
a>w all at once | r
w: all down | r
n: | r | | On 2 July 2019, one single filter rule took Cloudflare's CPUs to the limit worldwide, within seconds
# Check before | Is the value allowed? Does the program start with it?
a>t | t
t: 6000 s? Not allowed | r
w: working | t
n: | t | | Limits, types, and a trial start. It catches most typing errors
# In steps | One server, one place, one region. Like code.
t: OK | t
t>w 1% | t
w: 1% new, 99% old | g
n: | g | | Slower, yes. For real emergencies, there's a fast lane, with four eyes
# In Git | Who, when, why, and what was there before?
a: pull request | t
n: | t | | Then "what has changed since 20:00?" is one command, and not a round of questions
# When the server gets a bad value | It should keep the old one, and complain. Not crash.
w: keeps the last good value | t
n: | t | | The last safety net, in case everything else has failed
`),
table(["Method","How it works","Good","Not so good"],["Rolling update","one server after the other","simple, no extra machines","old and new mixed, slow way back"],["Blue/green","two environments, switch over","way back in seconds","twice the cost, everyone at once"],["Canary","1%, 5%, 25%, 100%","little damage, real numbers","needs enough traffic and good metrics"],["Feature flag","switch in the code","seconds, by person or country","old switches pile up"],["Shadow traffic","copy of the requests, the answer is thrown away","no risk for customers","mustn't write or pay anything"]),
code("Going live in steps with Argo Rollouts","yaml",`apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: checkout }
spec:
  replicas: 10
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: { duration: 10m }
        - analysis: { templates: [{ templateName: error-ratio }] }   # stops by itself
        - setWeight: 25
        - pause: { duration: 30m }
        - setWeight: 100
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: { name: error-ratio }
spec:
  metrics:
    - name: errors
      interval: 1m
      count: 10
      failureLimit: 2
      successCondition: result[0] < 0.01
      provider:
        prometheus:
          address: http://prometheus:9090
          query: |
            sum(rate(http_requests_total{app="checkout",version="canary",code=~"5.."}[2m]))
              / sum(rate(http_requests_total{app="checkout",version="canary"}[2m]))`,"Without enough traffic, the query returns nothing or NaN. Decide beforehand what should happen then."),
cards(["Before pressing the button","teal","How will I see that it's bad?","How do I get back, and how long does that take?","Who's there for the next hour?","Is there any budget left?"],["When you can't go back","red","Data has been deleted or converted","Mails have been sent, money has moved","Others already use the new API","Then: smaller steps, a copy beforehand, and a flag"],["Freeze before Christmas?","gold","Helps in the short term","But afterwards 400 changes go live at once","Better: fewer, smaller, with more care"])
);
ask("cap","Why should a canary be compared with a control group at the same time rather than with yesterday's numbers?",["Yesterday's are deleted","Traffic and errors differ by day and hour, so you'd compare the day and not the version","It's cheaper","Prometheus can't do yesterday"],1,"Same time, same mix, only the version is different.");
ask("cap","You've renamed a database column and delivered the new code in the same step. Now you want to go back. What's the problem?",["None","The old code needs the old column, which no longer exists","The old code is deleted","DNS"],1,"That's why you use expand and contract.");

mod("resilience","res",{id:"onk8s",title:"Reliability on Kubernetes and in the cloud",short:"On Kubernetes",blurb:"Probes that help and probes that kill, stopping without errors, several zones, limits, and maintenance without an outage.",
lede:"Kubernetes restarts what's broken and replaces what's dead. But only if you tell it properly <b>what \"broken\" means</b>. A wrong probe can turn a small hiccup into a total outage. Here are the settings that decide it.",
tags:["readiness","liveness","SIGTERM","PodDisruptionBudget","topology spread","requests and limits","zones"],
analogy:{icon:"🧑‍🍳",t:"The kitchen shift",p:"<b>Readiness</b>: \"Can you take an order right now?\" No? Then the waiter goes to somebody else. <b>Liveness</b>: \"Are you still conscious?\" No? Then a replacement comes. If you mix the two up, you send home every cook who's just <b>busy</b>, on the busiest evening."},
remember:["Readiness takes it out of the traffic. Liveness restarts it.","A liveness probe must never ask the database.","On stopping: still serve for a few seconds, then finish cleanly."],
traps:["Two copies on the same machine. If it goes, both go.","A CPU limit that's too tight makes it slow without any error message."],
qc:[{q:"The database is down for a minute. All the pods have a liveness probe that asks the database. What happens?",o:["Nothing","All the pods are restarted, again and again, and the outage lasts longer","The database is restarted","The pods are moved"],a:1,e:"A restart doesn't repair the database, but it does empty all the caches and connections."},{q:"With every new version there are a few 502 errors. What's most likely missing?",o:["More memory","A clean end: keep serving briefly after the stop signal, then finish open requests","A larger cluster","An Ingress"],a:1,e:"Traffic still arrives for a few seconds, because everyone first has to hear that the pod is leaving."}]},`
Readiness probe: May this pod get traffic?
Liveness probe: Does this pod have to be restarted?
Startup probe: Has it finished starting? Until then, the other two are quiet.
SIGTERM: The polite request to stop.
SIGKILL: The end, without asking. By default after 30 seconds.
PodDisruptionBudget: So many must always stay there during planned work.
Topology spread: Distribute the copies over machines and zones.
Request and limit: What's reserved, and what's the maximum.
Zone: A data centre of its own in the same region.`,
{h:"Watch it happen"},
anim("The probe that made it worse","Readiness and liveness",`
box s 0,1.2,2.6 Traffic | | b
box a 4.4,0.2,2.8 Pod 1 | | t
box b 4.4,2.2,2.8 Pod 2 | | t
disk d 9.2,1.2,2.6 Database | | t
note n 0,3.7,11.8 Both pods have the same probe: "Can you reach the database?" | | x
# The database hiccups | For 40 seconds, it doesn't answer.
d: hiccup | r
a/d
b/d
a: liveness: failed | r
b: liveness: failed | r
n: | r | | The pods themselves are perfectly healthy
# Both are restarted | Kubernetes does what it was told.
a: starting, cache empty | r
b: starting, cache empty | r
s: 503 | r
n: | r | | Nobody's there now. And when they come back, they all storm the database at once
# Separate them properly | Liveness asks only: "Do you answer at all?" Without the database.
d: works again | t
a: alive | t
b: alive | t
s: OK | t
n: | t | | Most programs don't need a liveness probe at all. If it crashes, it's restarted anyway
# Readiness: may I get something? | Pod 1 has a full queue. Then give everything to pod 2 for a moment.
a: not ready | g
s>b | t
b: serves | t
n: | t | | No restart, only a break. When it's ready, it gets traffic again
# And if all are "not ready"? | Then nobody gets anything. So don't ask about things that all of them share.
n: | g | | Better: answer without a database, with an error page or from the cache
`),
anim("Leaving without slamming the door","Stopping cleanly",`
box k 0,1.2,2.6 Kubernetes | | v
box p 4.6,1.2,2.8 Pod | 12 open requests | t
box l 9.2,1.2,2.6 Load balancer | sends to pod | b
note n 0,2.9,11.8 A new version. The old pod has to go. With every delivery, there have been a few errors | | x
# Two things at the same time | "Please stop" to the pod. And "send it nothing more" to everyone else.
k>p SIGTERM | v
&k>l | v
n: | v | | Which one arrives first? Nobody knows
# Stopped too early | The pod's gone after 0.1 seconds. The load balancer only hears about it after two.
p: gone | r
l>p | r
l: 502 | r
n: | r | | 12 requests cut off, and 2 seconds of new ones going nowhere
# First go on working | After the signal, wait 5 to 10 seconds, and still answer.
p: still serves for 10 s | g
l: sends to others | t
n: | t | | A preStop hook with sleep, or the program does it itself
# Then finish | Accept nothing new, complete what's open, close connections.
p: 12, 5, 0 open | t
n: | t | | Then exit with 0
# After 30 seconds, it's over | Whoever's still there is switched off hard.
p: ended after 14 s | t
$ terminationGracePeriodSeconds: 30     # the default, counts for everything together
n: | g | | If a request may take 60 seconds, then 30 isn't enough. And check that the signal arrives at all: with "sh -c", it often doesn't
`),
anim("Three copies, one socket","Spreading out",`
zone a 0,0.1,3.7,2.4 Zone A | | b
zone b 4.05,0.1,3.7,2.4 Zone B | | b
zone c 8.1,0.1,3.7,2.4 Zone C | | b
box x 0.5,0.6,2.7 Copy 1 | | t
box y 0.5,1.5,2.7 Copy 2 | | t
box z 4.5,0.6,2.7 Copy 3 | | t
note n 0,2.9,11.8 Three copies. So we're safe, aren't we? | | x
# Zone A fails | Two of three are gone at once.
x: gone | r
y: gone | r
z: 300% load | r
n: | r | | Kubernetes had put them where there was room. Nobody had told it otherwise
# Spread them | "At most one more per zone than elsewhere."
x: running | t
y: running | t
y @8.6,0.6
z: running | t
$ topologySpreadConstraints: maxSkew 1, topologyKey topology.kubernetes.io/zone
n: | t | | Now one zone can go, and two are left
# Is two enough? | Only if each one is at most 66% busy.
x: gone | r
y: 99% | g
z: 99% | g
>>> [round(100 * (n - 1) / n) for n in (2, 3, 4)]
~ [50, 67, 75]
n: | g | | Upper limit per copy, so that one may fail: with 2, 3 and 4 copies
# And the data? | A disk lives in one zone. The pod can move, the disk can't.
n: | r | | So databases have to copy to other zones themselves. That's the difficult part of every "multi-AZ"
# Everything together? | A common database, a common DNS, a common login. If one of them goes, three zones are no use.
n: | v | | Look for what all of them share. That's your real weak point
`),
anim("Maintenance without anyone noticing","PodDisruptionBudget",`
box m1 0,0.2,3.2 Machine 1 | 2 copies | t
box m2 4.2,0.2,3.2 Machine 2 | 1 copy | t
box m3 8.4,0.2,3.2 Machine 3 | empty | x
box b 0,1.8,5 Rule: at least 2 | | v
box k 6.4,1.8,5.2 Operations | | b
note n 0,3.3,11.8 Machine 1 and 2 need updates. On them, there are three copies of the shop | | x
# Without a rule | Both machines are emptied at the same time.
k: empties 1 and 2 | r
m1: empty | r
m2: empty | r
n: | r | | 0 copies until the new ones have started. A planned outage that nobody planned
# With a rule | "Of three, two must always be there."
k: empties 1 | b
b: 3 there: one may go | t
m1: 1 copy | g
m2: 1 copy | t
m3: starting | g
n: | t | | One goes. Then it waits until the new one is ready
# The next one | 3 ready again? Then one more may go.
m3: 2 copies | t
m1: empty, being updated | b
b: always 2 or 3 there | t
n: | t | | It takes ten minutes longer, and nobody notices
# Too strict | "At least 3 of 3." Then nobody may ever go.
b: at least 3 of 3 | r
k: stuck | r
$ kubectl drain machine-1   →   Cannot evict pod as it would violate the pod's disruption budget.
n: | r | | The update hangs for ever. Allow at least one to be missing
# It only protects against plans | If the machine catches fire, it doesn't ask for permission.
b: at least 2 of 3 | t
n: | g | | A budget is for deletions on purpose. For accidents, you need enough copies in several places
`),
table(["Setting","A good start","Otherwise"],["readinessProbe","own page, checks only itself, every 5 s","traffic to pods that can't work"],["livenessProbe","none, or very patient","restarts under heavy load"],["startupProbe","for programs that start slowly","killed while starting"],["preStop + grace period","10 s + the longest request","502 with every delivery"],["replicas","at least 2, for zones 3","every restart is an outage"],["topologySpreadConstraints","by zone and by machine","all on one machine"],["PodDisruptionBudget","maxUnavailable: 1","updates empty everything"],["memory request = limit","measured, plus some air","killed at random (OOMKilled)"],["CPU request, often without a limit","measured","throttled, slow without an error"]),
cards(["Where the cloud helps","teal","Load balancer over several zones","Managed databases with a second copy","New machines within minutes"],["Where it doesn't help","red","Your own mistake is copied into all the zones","Quotas: \"no more machines of this kind\"","A whole region fails: rare, but it happens"],["Read on","blue","The guide \"Kubernetes\" shows probes, stopping and scheduling with real commands","The guide \"AWS\" shows zones and load balancers"])
);
ask("inc","Which check belongs in a liveness probe?",["Is the database reachable?","Does the process itself still answer?","Is the disk of another machine full?","Are there new versions?"],1,"A restart only repairs what's inside the pod itself.");
ask("cap","Three copies in three zones, each 80% busy. One zone fails. What happens?",["Nothing","The other two would have to take 120% each, so they're overloaded","They're only at 90%","Kubernetes creates a zone"],1,"3 × 80% = 240%, divided by 2 = 120%.");
