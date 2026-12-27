// ===== BEGINNER =====   >>> lines are run by content/anim/pytest.py (--fill writes the output)
into("zero",
anim("The shop is down. Who notices first?","From the angry customer to the quiet alarm",`
box c 0,1.2,2.6 Customers | shopping | b
box s 4.4,1.2,3 Online shop | works | t
box t 9.2,1.2,2.6 Team | | x
note n 0,2.9,11.8 A small online shop on a Friday evening. All's well | | x
# It breaks | At 20:00, the disk is full. Nobody can pay any more.
c/s
s: can't pay | r
c: annoyed | r
n: | r | | The team is at home and knows nothing about it
# The customers notice it | At 20:45, the first one writes an email. At 21:30, somebody reads it.
c>t email | r
t: finds out after 90 min | r
n: | r | | The worst kind of monitoring: your customers
# With monitoring | A small program tries to pay every minute, like a customer.
c: shopping | b
s: can't pay | r
t: . | x
s>t fails 2 times | g
t: knows after 2 min | t
n: | t | | From 90 minutes to 2. Nothing has been repaired better, only noticed earlier
# Even better: before it breaks | The disk has been growing by 2 GB a day. In five days, it'll be full.
s: disk 90% full | g
t: tidies up on Tuesday | t
n: | t | | No alarm, no night shift, no angry customer
# That's SRE | Site reliability engineering: treat running a system as a job for engineers, with numbers and code.
s: works | t
n: | t | | Not "try harder", but: measure, decide, automate
`),
anim("How long is 99.9%?","The nines",`
box a 0,0.2,3.6 99% | | x
box b 0,1.3,3.6 99.9% | | x
box c 0,2.4,3.6 99.99% | | x
box p 6,1.3,5.8 What has to happen in this time? | | x
note n 0,3.8,11.8 "We're available 99%." Does that sound good? | | x
# Work it out | A month of 30 days has 43,200 minutes. 1% of that may be down.
a: 7 hours 12 minutes | r
>>> for p in (99, 99.9, 99.99): print(p, round(30 * 24 * 60 * (100 - p) / 100, 1), "minutes")
~ 99 432.0 minutes
~ 99.9 43.2 minutes
~ 99.99 4.3 minutes
n: | r | | 99% means: more than seven hours a month without a shop
# One more nine | Ten times less.
b: 43 minutes | g
p: notice, get up, look, repair | g
n: | g | | Just about possible for people, if they're woken up quickly
# And another one | Four minutes. By then, nobody has even opened the laptop.
c: 4 minutes | t
p: the machine has to do it itself | t
n: | t | | From here on, only automation helps. That's why each nine costs roughly many times more
# In a row | The shop needs four services, each with 99.9%. All four have to work.
p: 4 services in a row | v
>>> round(0.999 ** 4 * 100, 2)
~ 99.6
n: | v | | Fewer nines than each one on its own. Whoever depends on many can't be better than all of them together
# Side by side | Two copies, and one is enough. Both have to fail at the same time.
p: 2 copies side by side | t
>>> round((1 - 0.01 ** 2) * 100, 2)
~ 99.99
n: | g | | Two with 99% make 99.99%. But only if they don't share anything: no common power, network or bug
`),
anim("Not bad luck, but a chain","Fault, error, failure",`
box a 0,1.2,2.4 Small mistake | | x
box b 3.1,1.2,2.4 Nobody notices | | x
box c 6.2,1.2,2.4 Heavy load | | x
box d 9.3,1.2,2.5 Outage | | x
note n 0,2.9,11.8 Big outages hardly ever have only one cause | | x
# Monday | Someone sets a waiting time to 60 instead of 6 seconds. A typing mistake.
a: 60 instead of 6 s | g
n: | g | | Everything goes on working. The mistake is asleep
# Tuesday to Thursday | The change was reviewed, but nobody looked at this line. No test checks it.
a>b | g
b: no test, no alarm | g
n: | g | | Such sleeping mistakes are in every system. In yours, too
# Friday, 18:00 | Many customers, and a slow database. Everyone now waits for 60 seconds.
b>c | r
c: everyone's waiting | r
n: | r | | On its own, each of the two would have been harmless
# 18:05 | No places left. The shop is down.
c>d | r
d: 40 minutes | r
n: | r | | Who's "guilty"? The typing mistake? The review? The missing test? The database?
# Better question | At how many places could we have broken the chain?
a: value is checked | t
b: test, canary | t
c: short waiting time | t
d: didn't happen | t
n: | t | | Four places, four improvements. That's why SRE asks "how was that possible?" and not "who was it?"
`),
anim("Two teams that pull against each other","Dev, ops and SRE",`
box d 0,1.2,2.8 Development | new features! | b
box o 9,1.2,2.8 Operations | don't touch it! | v
box m 4.4,1.2,3 Online shop | | x
note n 0,2.9,11.8 Before, there were two teams with opposite goals | | x
# One wants to change | Development is praised for new things.
d>m new version | b
m: changed 5 × | g
n: | b | | Every change can break something
# The other one wants peace | Operations is praised if nothing happens.
o>m stop! | v
m: frozen | r
n: | v | | Most outages come after a change. So forbid changes? Then the shop goes out of date
# A common number | "99.9% is good enough. That leaves 43 minutes a month."
m: 43 min budget | t
n: | t | | It's the first time that both look at the same number
# Budget left? | Then change as quickly as you like.
m: 31 min left | t
d>m new version | t
o: helps to automate | t
n: | t | | Operations no longer says no, but asks: how do we make it safer?
# Budget used up? | Then reliability comes first, until there's some again.
m: 0 min left | r
d: repairs, tests | g
n: | g | | Nobody has to argue. It was agreed beforehand. That's the heart of SRE
`));

into("slo",
anim("What does \"it works\" mean?","From a feeling to an SLI",`
box u 0,1.2,2.6 Ana is paying | | b
box s 4.4,1.2,3 Shop | | t
box r 9.2,1.2,2.6 Good or bad? | | x
note n 0,2.9,11.8 The boss asks: "Is the shop working?" You need a number | | x
# The processor? | CPU at 30%, all green. And yet nobody can pay.
s: CPU 30% | g
u: can't pay | r
r: says nothing | r
n: | r | | The machine is doing well, Ana isn't. So measure it from Ana's side
# Each request is good or bad | Answered without an error, and in under half a second: good.
u: | b
s: . | t
u>s | b
s>r | t
r: good | t
n: | t | | Two conditions: right, and fast enough
# Count | Good ones divided by all of them. That's the SLI, the indicator.
u>s*5 | b
r: 99,870 of 100,000 | t
>>> good, total = 99_870, 100_000
>>> f"{good / total:.2%}"
~ '99.87%'
n: | t | | SLI = good events ÷ all events. Always between 0% and 100%
# The target | Someone decides: 99.9% within 30 days. That's the SLO, the objective.
r: 99.87%, target 99.9% | r
n: | r | | Just missed. So this isn't a feeling any more, but a fact
# And the contract | "Under 99.5%, you get money back." That's the SLA, the agreement with customers.
r: SLA 99.5%: kept | g
n: | g | | The SLA is always looser than the SLO. So you notice before it costs money
`),
anim("43 minutes of pocket money","The error budget",`
box b 0,1.2,4 Budget for 30 days | 43.2 min | t | 100
box e 5.6,0.2,3 What happened? | | x
box d 5.6,2.2,3 New versions | allowed | t
box r 9.6,1.2,2.2 Day | 1 | x
note n 0,3.7,11.8 The target is 99.9%. So 0.1% may go wrong. That's not shame, but a budget | | x
# Day 5 | A bad version. 12 minutes of errors.
e: bad version | g
e>b -12 min | g
b: 31.2 min left | t | 72
r: 5 | x
n: | g | | That's what the budget is for. Without risk, there'd be nothing new
# Day 11 | Half the customers get errors for 20 minutes. That counts as 10 whole minutes.
e: half are affected | g
e>b -10 min | g
b: 21.2 min left | g | 49
r: 11 | x
>>> round(43.2 - 12 - 20 * 0.5, 1)
~ 21.2
n: | g | | It's the bad requests that count, not the minutes on the clock
# Day 18 | The database fails for 25 minutes.
e: database | r
e>b -25 min | r
b: used up | r | 0
r: 18 | x
n: | r | | 3.8 minutes over it. And 12 days still to go
# What was agreed | No new features. Only repairs and what makes it safer.
d: only repairs | r
b>d | r
n: | r | | Written down and signed beforehand, by the product side as well. Otherwise it doesn't count when it matters
# The window moves on | On day 35, the bad version from day 5 falls out of the 30 days. There's budget again.
r: 35 | x
b: 8.2 min | g | 19
d: allowed, carefully | g
>>> round(43.2 - 10 - 25, 1)
~ 8.2
n: | t | | Rolling window: each day, the oldest one drops out
`),
anim("Too good is also wrong","Choosing the target",`
box a 0,0.2,3.4 Target 100% | | x
box b 0,1.3,3.4 Target 99.9% | | x
box c 0,2.4,3.4 Target 99% | | x
box u 5.4,1.3,2.8 Customer | | b
box k 9.4,1.3,2.4 Cost | | x
note n 0,3.8,11.8 "Of course we want 100%!" Really? | | x
# 100% | Then nobody may ever change anything again. And it still doesn't work.
a: no change ever again | r
k: endless | r
n: | r | | The customer's own Wi-Fi is available less than 99.9% of the time
# Do they notice? | If the phone network drops out more often than you do, nobody sees the difference.
u: phone network 99.5% | g
n: | g | | Everything beyond what people can feel is money for nothing
# Start with what is | Measure four weeks. You're at 99.93%? Then 99.9% is a good first target.
b: today: 99.93% | t
k: affordable | t
u: satisfied | t
n: | t | | Not what you wish for, but what you can keep, and what's enough for people
# Not everything's the same | Paying 99.95%, search 99.9%, the monthly report 99%.
c: monthly report | t
b: search, paying | t
n: | t | | One to three SLOs per service. With thirty, nobody looks any more
# Look again | Nobody complains although it's missed? Too strict. Everyone complains although it's kept? Wrong number.
n: | v | | Every three months: compare the SLO with complaints and tickets, and adjust it
`),
anim("Which one is measuring right?","Where you measure the SLI",`
box u 0,1.2,2 Phone | | b
box l 3.2,1.2,2.4 Load balancer | | t
box s 6.8,1.2,2 Server | | t
box d 10,1.2,1.8 Data | | t
note n 0,2.9,11.8 The same request passes four places. Where do you count? | | x
# In the server | Easy. But if the server's dead, it doesn't count any errors either.
s: dead | r
l/s
n: | r | | 0 requests, 0 errors, so "100%". The nastiest hole in monitoring
# At the load balancer | It also sees the requests that nobody answers.
u>l | b
l: 503 counted | t
n: | t | | The best place to start. The numbers are usually there already
# On the phone | Sees everything: slow network, broken page, wrong button.
s: . | t
u: real experience | t
l: . | t
n: | g | | But also other people's Wi-Fi. Good for understanding, difficult as an alarm
# A customer made of code | Every minute, a program buys a test article. Even at night, when nobody's shopping.
u: test purchase | v
u>l | v
&l>s | v
&s>d | v
n: | v | | Finds what fails completely. But 1 in 1,000 errors, it hardly ever sees
# Not only "yes or no" | With data, other questions count: how old? How complete? Correct?
d: fresh: under 10 min old | t
n: | t | | For a queue or a nightly job: the share finished in time. Every service has an SLI that fits
`));

into("metrics",
anim("The average lies","Percentiles",`
box a 0,1.2,3 100 requests | | b
box m 5,0.2,3 Average | | x
box p 5,2.2,3 99th percentile | | x
box u 9.4,1.2,2.4 Customers | | x
note n 0,3.7,11.8 98 requests take 100 ms, two take 5 seconds | | x
# The average | A little under 200 ms. Wonderful!
a>m | b
m: 198 ms | t
>>> t = [100] * 98 + [5000] * 2
>>> sum(t) / len(t)
~ 198.0
n: | g | | But not one single customer has waited 198 ms. This number doesn't exist
# Line them up | From the fastest to the slowest. The one in the middle: p50. The 99th: p99.
a>p | b
p: 5,000 ms | r
>>> s = sorted(t); s[49], s[94], s[98]
~ (100, 100, 5000)
n: | r | | p50 and p95 say: all well. p99 says: here are people waiting 5 seconds
# Two in a hundred, who cares? | A page makes 50 requests. How many pages contain at least one slow one?
u: 64% wait! | r
>>> round((1 - 0.98 ** 50) * 100)
~ 64
n: | r | | From "2% of the requests" it becomes "nearly two thirds of the pages"
# Don't average percentiles | Server A: p99 = 100 ms. Server B: p99 = 5,000 ms. Together 2,550? No.
m: forbidden | r
>>> a = [100] * 990 + [120] * 10; b = [100] * 50 + [5000] * 50
>>> p99 = lambda v: sorted(v)[int(len(v) * 0.99) - 1]
>>> (p99(a) + p99(b)) / 2, p99(a + b)
~ (2550.0, 5000)
n: | r | | First put all the measurements together, then work out the percentile. The histogram makes that possible
`),
anim("Every 15 seconds","How Prometheus collects",`
box a 0,0.2,3 Shop 1 | | b
box b 0,2.2,3 Shop 2 | | b
box p 5,1.2,2.6 Prometheus | | t
box g 9.4,0.2,2.4 Grafana | | x
box w 9.4,2.2,2.4 Alarm | | x
note n 0,3.7,11.8 Two copies of the shop. How do the numbers get into the picture? | | x
# Each one counts by itself | The program has a page /metrics. On it are its counters.
a: requests 1,027 | b
b: requests 988 | b
$ curl localhost:8080/metrics
~ http_requests_total{method="GET",code="200"} 1027
~ http_requests_total{method="GET",code="500"} 3
n: | b | | Just plain text. A name, a few labels, a number
# Prometheus fetches it | It asks, not the other way round (pull). Often every 15 seconds.
p>a | t
&p>b | t
p: 2 of 2 answer | t
n: | t | | The default is one minute. Many set 15 or 30 seconds
# One doesn't answer | Then Prometheus notes: up = 0. So silence is a signal, too.
b: dead | r
p/b
p: up{shop 2} = 0 | r
n: | r | | That's the great advantage of asking. Whoever's dead can't report themselves
# Draw and wake | Grafana asks Prometheus. And a rule checks: is up 0 for five minutes?
p>g | t
&p>w | r
g: chart | t
w: up == 0 | r
n: | t | | One collection, two uses
# Where are the shops? | In Kubernetes, they come and go. Prometheus asks the cluster for the list.
b: new, found by itself | t
p: 2 of 2 answer | t
w: quiet | t
n: | t | | Service discovery. You never enter addresses by hand
`),
anim("Up, up and down, or into drawers","Counter, gauge, histogram",`
box c 0,0.2,3.4 Counter | | x
box g 0,1.3,3.4 Gauge | | x
box h 0,2.4,3.4 Histogram | | x
box q 6,1.3,5.8 What do you do with it? | | x
note n 0,3.8,11.8 There are only three kinds that you need every day | | x
# Counter | It only goes up, like the mileage in a car. Restart: back to 0.
c: 5,210 km | b
q: how fast? Difference over time | b
n: | b | | Requests, errors, bytes. The number itself is boring, only its change is interesting
# Gauge | Goes up and down, like the fuel gauge.
g: 38 litres | v
q: how much now? Highest? | v
n: | v | | Memory, queue, temperature. Never use rate() here
# Histogram | Drawers: how many took up to 0.1 s? Up to 0.5 s? Up to 1 s?
h: 90, 97, 99, 100 | t
q: how many were slower than …? | t
>>> times = [0.05] * 90 + [0.3] * 7 + [0.8] * 2 + [4.0]
>>> {le: sum(t <= le for t in times) for le in (0.1, 0.5, 1, float("inf"))}
~ {0.1: 90, 0.5: 97, 1: 99, inf: 100}
n: | t | | Each drawer contains the ones before it. That's why the numbers only ever get larger
# So the SLI is there | Under 0.5 seconds: the drawer 0.5, divided by all of them.
q: 97 of 100 under 0.5 s | t
n: | t | | So choose a drawer exactly at your target. Otherwise you have to guess
# Too many labels | Each combination is a line of its own. Method × code × path × customer …
c: × 1 million customers | r
>>> 4 * 6 * 50, 4 * 6 * 50 * 1_000_000
~ (1200, 1200000000)
n: | r | | 1,200 lines, or 1.2 billion. Customer numbers belong in the logs, never in a label
`),
anim("The four questions","Golden signals and USE",`
box u 0,1.2,2.4 Customers | | b
box s 3.8,1.2,2.6 Shop | | t
box a 8,0,3.8 Traffic | | x
box b 8,1,3.8 Errors | | x
box c 8,2,3.8 Latency | | x
box d 8,3,3.8 Saturation | | x
note n 0,4.4,11.8 5,000 possible charts. Which four do you look at first? | | x
# How much? How many wrong? How slow? | That's what the customer feels.
u>s*3 | b
a: 420 a second | t
b: 0.2% | t
c: p99 = 380 ms | t
n: | t | | Rate, errors, duration: RED. For each service, always the same three charts
# How full? | That's what's coming next.
d: connections 88 of 100 | g
n: | g | | Saturation warns you. The other three tell you that it has already happened
# Read them together | Errors 0, very fast, wonderful? Then look at the traffic: 3 a second.
a: 3 a second! | r
b: 0% | g
c: 20 ms | g
n: | r | | Nobody's getting through. Fast errors also make the latency look good
# And inside the machine | For each resource: how busy, is there a queue, are there errors? That's USE.
s: CPU, memory, disk, network | v
n: | v | | RED for services, USE for machines. RED says where it hurts, USE says why
`));

mod("metrics","met",{id:"promql",title:"PromQL step by step",short:"PromQL",blurb:"What's a time series, what does rate() really calculate, summing by label, percentiles out of drawers, and predicting when the disk is full.",
lede:"PromQL looks like magic: <code>histogram_quantile(0.99, sum by (le) (rate(…[5m])))</code>. But it's built from only four or five small steps. Here you calculate each one by hand in Python. After that, you can read any dashboard, and write alarms yourself.",
tags:["instant vector","range vector","rate","sum by","histogram_quantile","predict_linear","absent"],
analogy:{icon:"🚗",t:"The mileage reading",p:"Every 15 seconds, someone photographs the <b>mileage</b> of all the taxis. From two photos, you can work out the <b>speed</b> (rate). From all the taxis of one city, the <b>sum</b> (sum by city). If a taxi gets a new engine, its counter starts at 0, and you have to notice that. That's all PromQL does."},
remember:["First rate(), then sum(). Never the other way round.","The window in rate() should be at least four times the scrape interval.","The result keeps only the labels that you name in by (…)."],
traps:["rate() on a gauge. It takes every fall for a restart.","A query without data returns nothing, not 0. An alarm on it stays silent."],
qc:[{q:"Why first rate() and then sum()?",o:["It's quicker to type","If one copy restarts, the sum drops, and rate() would take that for a restart of everything","sum() doesn't exist without rate()","It makes no difference"],a:1,e:"rate() can only recognise a reset in the single counter."},{q:"The alarm error rate > 5% stays silent although the shop is completely down. Why?",o:["Prometheus is broken","Without requests there's no data, and nothing > 5% is nothing","5% is too little","The window is too large"],a:1,e:"For that, you need a second alarm: absent(…), up == 0, or a test purchase."}]},`
Time series: A name with labels, and to it many pairs of time and value.
Instant vector: For each series, the newest value.
Range vector: For each series, all the values of the last 5 minutes: [5m].
rate(): How much per second the counter goes up on average.
increase(): The same, but for the whole period.
Counter reset: The counter falls back to 0 after a restart.
Recording rule: A query whose result is stored regularly under a new name.
absent(): Gives 1 if there's no data.`,
{h:"Watch it happen"},
anim("Choose the right lines","Selectors and labels",`
box a 0,0,5 GET 200, shop 1 | 1027 | x
box b 0,1,5 GET 500, shop 1 | 3 | x
box c 0,2,5 GET 200, shop 2 | 988 | x
box d 0,3,5 POST 200, shop 2 | 41 | x
box q 6.6,1.4,5.2 Query | | v
note n 0,4.4,11.8 Four time series with the same name http_requests_total. Only the labels are different | | x
# Everything | Only the name: all four.
q: http_requests_total | v
a: 1027 | t
b: 3 | t
c: 988 | t
d: 41 | t
n: | v | | For each one, you get the newest value. That's an instant vector
# Filter | In curly brackets: what has to match.
q: {method="GET"} | v
d: . | x
n: | v | | = equal, != not equal, =~ matches a pattern
# Only errors | code=~"5.." means: a 5 and two more characters.
q: {code=~"5.."} | v
a: . | x
c: . | x
b: 3 | r
>>> import re
>>> [c for c in ("200", "404", "500", "503") if re.fullmatch("5..", c)]
~ ['500', '503']
n: | r | | The pattern has to match the whole label. "50" alone would find nothing
# Looking back | [5m] gives not one value, but all the values of the last five minutes.
b: 0, 0, 1, 1, 3 | b
q: …[5m] | b
n: | b | | You can't draw that. It's the input for functions such as rate()
`),
anim("How fast is it counting?","rate() and the restart",`
box a 0,1.2,4.4 Counter | 100, 160, 220, 280, 340 | b
box r 6,1.2,2 rate() | | v
box o 9.4,1.2,2.4 Per second | | x
note n 0,2.9,11.8 A new value every 60 seconds. How many requests per second is that? | | x
# Difference over time | (340 - 100) in 240 seconds.
a>r | b
r>o | t
o: 1 | t
>>> v = [100, 160, 220, 280, 340]
>>> (v[-1] - v[0]) / (60 * 4)
~ 1.0
n: | t | | That's the idea of rate(). Prometheus also extends it a little to the edges of the window
# Restart | After the third value, the program starts again. The counter falls to 0.
a: 100, 160, 220, 30, 90 | r
o: -0.04? | r
>>> v = [100, 160, 220, 30, 90]
>>> round((v[-1] - v[0]) / 240, 2)
~ -0.04
n: | r | | A negative number of requests? Nonsense
# rate() notices | Smaller than before? Then it was a restart, and it's counting from 0.
r: recognises the fall | t
o: 0.88 | t
>>> up = sum(b - a if b >= a else b for a, b in zip(v, v[1:]))
>>> up, round(up / 240, 2)
~ (210, 0.88)
n: | t | | 60 + 60 + 30 + 60. What was counted between the last photo and the restart is lost
# First sum, then rate? | Two copies: 1000 and 220. The second one restarts. The sum falls.
a: sum: 1220, then 1040 | r
o: far too much | r
>>> total = [1000 + 220, 1010 + 30]
>>> b = total[1]; b                       # rate() would believe: restart, so 1040 new ones
~ 1040
n: | r | | Really, it was 10 + 30 = 40. So always rate() first, and then sum()
# How long a window? | At least four measurements in it. With 15 seconds: [1m]. With 60: [4m] or more.
a: every 15 s: [1m] | t
o: steady | t
n: | t | | Too short: gaps and jumping. Too long: you see an outage only late. [5m] is a good start
`),
anim("From twelve lines to one","sum by",`
box a 0,0,3.4 shop 1, 200 | 50/s | b
box b 0,1,3.4 shop 1, 500 | 1/s | r
box c 0,2,3.4 shop 2, 200 | 48/s | b
box d 0,3,3.4 shop 2, 500 | 5/s | r
box s 5,1.4,2.6 sum by | | v
box o 9,1.4,2.8 Result | | x
note n 0,4.4,11.8 Which share of the requests fails? And where? | | x
# All together | sum(…) without anything: one number.
a>s | b
&b>s | b
&c>s | b
&d>s | b
s: sum() | v
o: 104/s | v
n: | v | | All the labels are gone
# Keep one label | sum by (code): one pile for each code.
s: sum by (code) | v
o: 200: 98, 500: 6 | t
>>> from collections import Counter
>>> rows = [("shop1", "200", 50), ("shop1", "500", 1), ("shop2", "200", 48), ("shop2", "500", 5)]
>>> pile = Counter()
>>> for shop, code, v in rows: pile[code] += v
>>> dict(pile)
~ {'200': 98, '500': 6}
n: | t | | Exactly like GROUP BY in SQL
# Share of errors | Errors divided by everything.
s: errors ÷ all | r
o: 5.8% | r
>>> round(6 / 104 * 100, 1)
~ 5.8
$ sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
n: | r | | Learn this line by heart. It's the basis for SLOs and for most alarms
# Which copy is it? | The same with by (shop) at the top and at the bottom.
s: by (shop) | g
o: shop 2: 9.4% | r
>>> round(1 / 51 * 100, 1), round(5 / 53 * 100, 1)
~ (2.0, 9.4)
n: | t | | Shop 1: 2%, shop 2: 9.4%. When you divide, both sides must have the same labels
`),
anim("The 95th percentile out of drawers","histogram_quantile",`
box a 0,0,3.4 up to 0.1 s | 900 | b
box b 0,1,3.4 up to 0.5 s | 980 | b
box c 0,2,3.4 up to 1 s | 995 | b
box d 0,3,3.4 endless | 1000 | b
box q 5.4,1.4,2.6 95% of 1000 | | v
box o 9.4,1.4,2.4 p95 | | x
note n 0,4.4,11.8 We only know how many were in each drawer, no longer each single time | | x
# Which number are we looking for? | 95% of 1,000: the 950th.
q: number 950 | v
n: | v | | Up to 0.1 s, there are 900. Up to 0.5 s, 980. So number 950 is in the second drawer
# Go into the drawer | Of the 80 in this drawer, it's the 50th. So 50/80 of the way.
q>b | v
b: 0.1 to 0.5: number 50 of 80 | v
o: 0.35 s | t
>>> 0.1 + (0.5 - 0.1) * (950 - 900) / (980 - 900)
~ 0.35
n: | t | | It's assumed that they're evenly spread in the drawer. So it's an estimate
# How wrong can it be? | Perhaps all 80 took 0.12 s. Then p95 was 0.12, not 0.35.
b: really all at 0.12? | r
o: 0.35 s ± | g
n: | r | | So small drawers where it matters: around your target
# Slower than the last drawer | p99.9 would be in "endless". Then Prometheus gives the last limit: 1 s.
d: 30 seconds? 60? | r
o: 1 s, at least | r
n: | r | | If a percentile stays stuck exactly on a limit, your last drawer is too small
# Several copies | First sum up the drawers, then take the percentile. Keep the label le (less or equal).
q: sum by (le) | t
$ histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
n: | t | | Native histograms choose the drawers themselves. Stable since Prometheus 3.8, but you have to switch them on
`),
anim("Nothing isn't zero","Missing data and looking ahead",`
box s 0,1.2,2.6 Shop | | t
box q 4.4,1.2,3 errors > 5% | | v
box w 9.2,1.2,2.6 Alarm | quiet | t
note n 0,2.9,11.8 An alarm for more than 5% errors. It has always worked | | x
# The shop is completely dead | No requests, no counters, no lines.
s: dead | r
q: no data | r
w: quiet | r
>>> [x for x in [] if x > 0.05]
~ []
n: | r | | Empty list in, empty list out. The alarm is silent in the greatest emergency
# Ask for the silence itself | absent() gives 1 if there's nothing. up is 0 if the shop doesn't answer.
q: absent() or up == 0 | t
q>w | r
w: wakes | t
$ absent(up{job="shop"} == 1)
n: | t | | One extra alarm: "I don't see you any more"
# A target disappears | After five minutes without a value, it's no longer in the answer.
q: 5 min lookback | g
n: | g | | If somebody deletes the shop from the list, up isn't 0, but gone. That's why you need absent()
# Look ahead | The disk: 70% at noon, 73% at 1, 76% at 2. When will it be full?
s: disk 76% | g
>>> (100 - 76) / 3
~ 8.0
q: full in 8 hours | g
$ predict_linear(node_filesystem_avail_bytes[6h], 24*3600) < 0
n: | t | | Draws a straight line through the last 6 hours, and extends it by 24. Better than "80% full", which can be fine for months
# Compare with last week | Half as many orders as usual? On Sunday that's normal, on Friday it isn't.
q: orders: 50% of last week | v
$ sum(rate(orders_total[30m])) < 0.5 * sum(rate(orders_total[30m] offset 1w))
n: | v | | offset 1w looks back a week. Catches faults where nobody sees an error message
`),
table(["You want to know","PromQL"],["Requests per second","<code>sum(rate(http_requests_total[5m]))</code>"],["Share of errors","<code>sum(rate(x{code=~\"5..\"}[5m])) / sum(rate(x[5m]))</code>"],["99th percentile","<code>histogram_quantile(0.99, sum by (le) (rate(x_bucket[5m])))</code>"],["Share under 0.5 s","<code>sum(rate(x_bucket{le=\"0.5\"}[5m])) / sum(rate(x_count[5m]))</code>"],["The 5 slowest services","<code>topk(5, …)</code>"],["Share of CPU used, per machine","<code>1 - avg by (instance) (rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))</code>"],["Is something restarting?","<code>increase(kube_pod_container_status_restarts_total[1h]) &gt; 3</code>"],["What's missing?","<code>absent(up{job=\"shop\"})</code>"]),
cards(["Reading a long query","teal","From the inside to the outside","1. Which series? 2. Which window?","3. rate or increase? 4. Which labels are left?","5. Division, percentile, comparison"],["Recording rules","blue","The dashboard calculates the same thing for 40 people? Do it once a minute, and store it","Name: level:metric:operation, such as <code>job:http_errors:ratio_rate5m</code>"],["Often wrong","red","<code>avg()</code> of percentiles","<code>increase()</code> gives 3.4 errors: that's from the extension to the edges, not a fault","A label that's only on one side of the division: empty result"])
);
ask("obs","Why does increase() sometimes give 3.02 errors, although only whole errors exist?",["A bug","The measurements don't fit the window exactly, so it's extended to the edges","A counter has decimals","Because of rounding in Grafana"],1,"Extrapolation to the full window.");
ask("obs","p99 has been showing exactly 10 s for an hour. What's likely?",["Everyone waits exactly 10 s","The slow ones are above the largest drawer, and its limit is 10 s","Prometheus is slow","The network is broken"],1,"In the +Inf bucket, histogram_quantile gives the last finite limit.");

into("logstraces",
anim("Who, what, when, and to whom?","From a sentence to a structured log",`
box a 0,0.2,5.4 "Payment failed" | | r
box b 0,1.8,5.4 {event, order, error, ms} | | x
box q 7,1.2,4.8 Your question | | v
note n 0,3.3,11.8 At 3 at night, you're looking for one mistake in 2 million lines | | x
# A nice sentence | Which order? Which customer? Why? Nobody knows.
q: which orders are affected? | v
q>a | r
n: | r | | Written for people who sit next to it. Nobody does
# Fields instead of sentences | One line, one event, everything with a name.
b: order=7, error=timeout, ms=5003 | t
>>> import json
>>> logs = [json.dumps({"event": "pay", "order": i, "error": "timeout" if i % 40 == 0 else None, "ms": 5003 if i % 40 == 0 else 90}) for i in range(1, 121)]
>>> logs[39]
~ '{"event": "pay", "order": 40, "error": "timeout", "ms": 5003}'
n: | t | | It's a bit ugly to read. But the machine can search, count and group it
# Now you can ask | Which ones? How many? What do they have in common?
q>b | t
>>> bad = [json.loads(l) for l in logs if json.loads(l)["error"]]
>>> len(bad), [x["order"] for x in bad]
~ (3, [40, 80, 120])
q: 3 orders: 40, 80, 120 | t
n: | t | | Every 40th. That's not chance. You'd never have seen that in sentences
# What never goes in | Passwords, card numbers, tokens. Logs are read by many, and kept for a long time.
b: card number? No! | r
n: | r | | Remove it before it's written. Deleting it afterwards from every copy is nearly impossible
# How much? | One line per request, with everything in it. Not twenty small ones.
b: 1 wide line per request | t
n: | t | | Logs are the most expensive of the three signals. DEBUG only for a short time, and INFO only if it answers a question
`),
anim("A parcel with a number","How a trace is made",`
box a 0,1.2,2.2 Gateway | | b
box b 3.2,1.2,2.2 Checkout | | b
box c 6.4,0.2,2.2 Payment | | b
box d 6.4,2.2,2.2 Stock | | b
box e 9.6,0.2,2.2 Fraud | | b
box t 0,3.6,11.8 Trace | | x
note n 0,5.1,11.8 A payment takes 1.9 seconds. Five services were involved. Who was it? | | x
# A number at the entrance | The gateway makes up a random number and passes it on in a header.
a: id 4bf9… | t
a>b traceparent | t
b: id 4bf9… | t
>>> h = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
>>> dict(zip(("version", "trace", "parent", "flags"), h.split("-")))
~ {'version': '00', 'trace': '4bf92f3577b34da6a3ce929d0e0e4736', 'parent': '00f067aa0ba902b7', 'flags': '01'}
n: | t | | The number of the whole journey, and who called me
# Everyone passes it on | And everyone writes down: I began at …, finished at … That's a span.
b>c | t
&b>d | t
c>e | t
c: id 4bf9… | t
d: id 4bf9… | t
e: id 4bf9… | t
n: | t | | If one of them forgets to pass it on, the trace breaks off there
# Put it together | All the spans with the same number, laid under one another.
t: Gateway 1900 ms, Checkout 1850, Stock 40, Payment 1500, Fraud 1400 | v
!e
n: | v | | Fraud needs 1,400 of the 1,900 ms. No guessing, no meeting
# Whose own time? | Payment takes 1,500, but is only waiting for 1,400 of it.
c: 100 ms of its own | t
e: 1400 ms | r
>>> total = {"gateway": 1900, "checkout": 1850, "payment": 1500, "stock": 40, "fraud": 1400}
>>> child = {"gateway": 1850, "checkout": 1500 + 40, "payment": 1400}
>>> {k: v - child.get(k, 0) for k, v in total.items()}
~ {'gateway': 50, 'checkout': 310, 'payment': 100, 'stock': 40, 'fraud': 1400}
n: | t | | Own time = duration minus the ones called (here one after the other). Look for the largest
# And into the logs | Write the number into every log line, too. Then one click takes you from the trace to the reason.
t: trace_id=4bf9… in every log line | t
n: | t | | OpenTelemetry does most of that by itself, for many languages and frameworks
`),
anim("Keep everything? Too expensive","Head and tail sampling",`
box s 0,1.2,2.6 10,000 traces | | b
box h 4.4,0.2,3 Decide at once | | x
box t 4.4,2.2,3 Decide at the end | | x
box r 9.2,1.2,2.6 Kept | | x
note n 0,3.7,11.8 10,000 traces a minute, 20 of them with errors. Storing everything would be expensive | | x
# At the beginning | "Every 20th is kept." Decided at the entrance, and everyone sticks to it.
s>h | b
h: 5% | g
h>r | g
r: 500, 1 with an error | r
>>> 10_000 * 0.05, 20 * 0.05
~ (500.0, 1.0)
n: | r | | Cheap and simple. But 19 of 20 errors are gone
# At the end | Collect all the parts first, then look: error? Slow? Then keep it.
s>t | b
t: errors, slow ones, + 1% | t
t>r | t
r: 20 errors + 100 normal | t
n: | t | | You keep what's interesting, and a few normal ones to compare with
# The price | The collector has to keep everything in memory until the trace is finished. And all the parts must go to the same collector.
t: 30 s in memory | g
n: | g | | More machines, more care. Under heavy load, it's a system of its own that you have to look after
# Both together | With gigantic amounts: first throw away roughly at the entrance, then choose at the end.
h: 1 in 10 | t
h>t | t
n: | t | | And count metrics BEFORE sampling. Otherwise your error rate is wrong
`),
anim("From the alarm to the line","Metric, trace, log",`
box m 0,1.2,2.8 Metric | | x
box t 4.4,1.2,2.8 Trace | | x
box l 8.8,1.2,3 Log | | x
note n 0,2.9,11.8 20:14. The alarm goes off: paying is slow | | x
# Metric: that something's wrong | p99 has gone up from 0.4 to 3 seconds. Since 20:02, only for "pay".
m: p99 = 3 s since 20:02 | r
n: | r | | Cheap, quick, over everything. But without a single example
# Exemplar: one example | At the point in the chart is the number of a real request.
m>t click | t
t: 4bf9…: 3.1 s | v
n: | t | | Without this bridge, you'd now be searching for a trace that fits
# Trace: where | 2.8 seconds of it in the call to the bank.
t: bank: 2.8 s | r
n: | v | | Four of the five services are out of it. They needn't be woken
# Log: why | All the lines with this number.
t>l trace_id | t
l: "retry 3 of 3, timeout" | r
n: | r | | Three attempts of 900 ms each. The bank isn't answering
# Five minutes | Not five hours. That's what it's worth to connect the three with the same number and the same names.
m: 20:14 | t
t: 20:16 | t
l: 20:19 | t
n: | t | | The same service.name everywhere. OpenTelemetry lays down these names
`));
