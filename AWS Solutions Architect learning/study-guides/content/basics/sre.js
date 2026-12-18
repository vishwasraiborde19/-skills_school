const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","How a service stays reliable, as a circle",`
u 0,0 Users | open the shop | b
s 1,0 Service | app, database … | t
m 2,0 Metrics, logs, traces | what's happening inside? | v
g 3,0 Goal (SLO) | 99.9% of requests are fine | g
a 3,1 Alert | only if users notice it | r
i 2,1 Incident | repair first, then explain | r
p 1,1 Review | what do we learn? | a
f 0,1 Improve | automate, test, plan ahead | t
u>s 1
s>m 2 | v
m>g 3 | g
g>a 4 | r
a>i 4 | r
i>p 5
p>f 5
f>s 6 | t
1. Users want to buy something. Nothing else matters to them.
2. The service reports all the time how it's doing.
3. You compare that with a <b>goal</b> that you agreed on before.
4. If the goal is in danger, someone is woken up. Otherwise nobody is.
5. After the repair, the team looks at the causes without blaming anyone.
6. The result is a service that's a bit better than before. Then it starts again.`));
zero("slo",{title:"Start from zero: what does \"reliable\" mean?",blurb:"Running software, measuring it, and why 100% is the wrong goal.",
lede:"Writing a program is one thing. Keeping it running day and night for a million people is another. Here you'll learn what can go wrong, how to measure whether things are going well, and what the nines in \"99.9%\" mean.",
tags:["availability","monitoring","on call","nines"],
analogy:{icon:"🚆",t:"A railway",p:"Nobody expects every train to be on time. But \"95 of 100 are on time\" is a clear goal. The railway measures it (<b>SLI</b>), sets a goal (<b>SLO</b>) and knows how many delays are still all right this month (<b>error budget</b>). If too many are used up, the new timetable waits and the tracks get repaired."},
remember:["Measure what the user notices, not what the machine feels.","100% is the wrong goal. It's too expensive, and then nothing may ever change.","Repair first, look for the cause afterwards."],
traps:["An alert for every little thing. Soon nobody looks any more.","Believing that all is well because the server is running. Perhaps nobody can pay."],
qc:[{q:"The processor is at 90%, but all pages are fast. Should someone be woken up?",o:["Yes, always","No, users don't notice anything. It can wait until morning","Yes, and switch off the server","Only on weekends"],a:1,e:"Wake people only for what hurts users or soon will."},{q:"About how long may a service with 99.9% be down in 30 days?",o:["43 seconds","43 minutes","7 hours","3 days"],a:1,e:"30 × 24 × 60 = 43,200 minutes, and 0.1% of that is 43.2."}]},`
Service: A program that runs all the time and that others rely on.
Production: The real thing, with real users.
Availability: The share of the time, or of requests, in which it works.
Monitoring: Measuring all the time how the service is doing.
Incident: Something is broken and users notice it.
On call: You're the one who's called when something happens.
SRE: Site reliability engineering: running services with the tools of software development.`,
fig("What do the nines mean?","How long may it be down?",`
a 0,0:1 99% | two nines | g
b 1,0:2 99.9% | three nines | b
c 2,0:3 99.99% | four nines | v
d 3,0:4 99.999% | five nines | r
a1 0,1:1 7.2 hours a month | a small internal tool | g
b1 1,1:2 43 minutes a month | a normal online shop | b
c1 2,1:3 4.3 minutes a month | payments | v
d1 3,1:4 26 seconds a month | emergency calls | r
a2 0,2:1 One server | | x
b2 1,2:2 Two or more, automatic switch | | x
c2 2,2:3 Several data centres | no human is fast enough | x
d2 3,2:4 Several regions | very expensive | x
a-a1 1 | w
a1-a2 1 | w
b-b1 2 | w
b1-b2 2 | w
c-c1 3 | w
c1-c2 3 | w
d-d1 4 | w
d1-d2 4 | w
1. 99% sounds good, but it's a whole working day per month.
2. 99.9% is a common goal. You have time to get up and repair something.
3. In 4 minutes nobody has even opened a laptop. The system must help itself.
4. Each further nine costs far more than the one before. So choose the goal that your users really need.`),
fig("From failure to quiet","A night at a shop",`
a 0,0 3:02 Payments fail | 1 in 10 | r
b 1,0 3:05 Alert | wakes the one on call | g
c 2,0 3:12 Look | what changed? | b
d 3,0 3:15 Found | an update at 3:00 | v
e 3,1 3:17 Roll back | to the old version | a
f 2,1 3:20 Works again | users can pay | t
g 1,1 Next day: review | why did no test notice it? | v
h 0,1 New test | doesn't happen again | t
a>b 1 | r
b>c 2
c>d 3
d>e 4
e>f 4 | t
f>g 5
g>h 5 | t
1. The alert comes from the <b>user's point of view</b>: payments are failing.
2. The person on call opens the dashboards.
3. The first question is always: <b>what has changed?</b> Very often it was an update.
4. They don't search for the mistake now. They go back to the old version, and it works again after 18 minutes.
5. The next day, rested, the team looks at how that could happen. Not \"who was it?\", but \"how did the system let it through?\"`),
table(["Number","How to work it out"],["Availability","good requests ÷ all requests"],["Example","999,100 ÷ 1,000,000 = 99.91%"],["Error budget","100% − goal, so 0.1% at 99.9%"],["Budget in requests","0.1% of 1,000,000 = 1,000 may fail"],["Already used","900 of 1,000 = 90%. Now be careful!"]),
code("Measure something yourself","bash",`# Ask a page 20 times: status and duration
for i in $(seq 20); do
  curl -s -o /dev/null -w "%{http_code} %{time_total}\\n" https://example.com
done | tee times.txt

# How many were fine?
grep -c '^200' times.txt

# Sorted by duration. The 10th of 20 is about the middle (p50), the 19th is p95
sort -k2 -n times.txt | awk 'NR==10 || NR==19'`));
add("slo","slo",`
SLI: The measured value, such as the share of good requests.
SLO: The goal for it, such as 99.9% in 30 days.
SLA: A contract with customers. If it's broken, it costs money.
Error budget: How many failures are still allowed.
Window: The period that counts, often the last 30 days.`,
fig("The error budget decides","Publish something new, or repair?",`
m 0,0 1,000,000 requests | in 30 days | b
g 1,0 Goal 99.9% | 1,000 may fail | g
a 2,0 200 have failed | 80% left | t
a2 3,0 Go ahead | publish, try things | t
b 2,1 1,100 have failed | nothing left | r
b2 3,1 Stop new features | make it more stable first | r
m>g 1
g>a 2 | t
a>a2 2 | t
g>b 3 | r
b>b2 3 | r
1. From the goal follows a number: so many may fail.
2. If there's a lot left, the team may take risks. Someone who never uses up any budget is too careful.
3. If it's used up, stability comes first. So developers and operators don't argue. They look at the same number.`));
add("metrics","met",`
Metric: A number measured again and again, such as requests per second.
Counter: Only goes up, like a car's mileage.
Gauge: Goes up and down, like a thermometer.
Histogram: Counts how many fell into which range, such as 100 to 200 ms.
p99: 99% were faster than this, 1% slower.
Label: A tag on a number, such as country=DE.`,
fig("Why the average lies","100 requests",`
a 0,0 98 requests | 100 ms each | t
b 0,1 2 requests | 5,000 ms each | r
m 1,0 Average: 198 ms | "looks good" | g
p 1,1 p50 = 100, p99 = 5,000 | the whole truth | v
u 2,1 2 in 100 wait 5 seconds | and leave | r
s 3,1 20 requests per visit | 33% meet a slow one | a
a>m 1
b>m 1
a>p 2
b>p 2
p>u 3 | r
u>s 4
1. (98 × 100 + 2 × 5,000) ÷ 100 = 198. The average hides the slow ones.
2. Percentiles show them. p50 is the middle, p99 nearly the slowest.
3. Behind the 2% are real people.
4. And a visit has many requests. The chance that all 20 are fast is 0.98²⁰ = 67%. So a third of all visits get a slow one.`));
add("logstraces","obs",`
Log: A line of text about one event, with the time.
Structured log: The same as JSON, so that a computer can search it.
Trace: The way of one request through all services.
Span: One part of it, with start and duration.
Trace ID: The number that holds everything together.`,
fig("Three tools, three questions","The checkout is slow",`
m 0,0 Metric | p99 of checkout: 4 s | v
m2 1,0 "Something is wrong" | since 14:05 | x
t 0,1 Trace | one slow request | b
t1 1,1 shop 4,000 ms | the whole | b
t2 2,1 stock 3,800 ms | here! | r
t3 3,1 database 3,700 ms | one query | r
l 0,2 Log | with the same trace ID | g
l2 1,2,3 14:05:12 trace=7f3a "full scan of table stock, index missing" | | g
m>m2 1 | v
t>t1 2 | b
t1>t2 2
t2>t3 2
l>l2 3 | g
t3-l2 3 | w
1. The <b>metric</b> tells you <b>that</b> something is wrong, and since when.
2. The <b>trace</b> tells you <b>where</b>. Most of the time is spent in one query.
3. The <b>log</b> with the same ID tells you <b>why</b>: an index is missing. The trace ID connects all three.`));
add("alerting","alert",`
Alert: A message that something needs attention.
Page: An alert that wakes someone up.
Ticket: Can wait until working hours.
Runbook: A short guide: what to do for this alert.
Burn rate: How fast the error budget is being used up.
Alert fatigue: So many alerts that nobody takes them seriously.`,
fig("Wake someone or not?","Three questions for each alert",`
a 0,0 Something is unusual | | b
q1 1,0 Do users notice it? | now or soon | g
q2 2,0 Must it be now? | not at 9 a.m.? | g
q3 3,0 Can someone do something? | | g
n1 1,1 Only a dashboard | | x
n2 2,1 Ticket | for tomorrow | b
n3 3,1 Wake someone | with a runbook | r
n4 0,1 Delete the alert | if nobody ever reacted | x
a>q1 1
q1>q2 2 yes
q2>q3 3 yes
q3>n3 4 yes | r
q1>n1 2 no
q2>n2 3 no | b
n1-n4 5 | w
1. Something is different from usual. That alone isn't a reason yet.
2. If users notice nothing, a chart is enough.
3. If it can wait, it's a ticket.
4. Only what's urgent, hurts users and can be changed by a human wakes someone. The alert includes a link to the <b>runbook</b>.
5. Regularly throw out alerts to which nobody has reacted.`));
add("incidents","inc",`
Severity: How bad it is, such as SEV1 for a complete failure.
Incident commander: Leads, but doesn't repair anything.
Mitigation: Stop the damage now, even without knowing the cause.
Rollback: Going back to the last good version.
Postmortem: The written review afterwards, without blame.
MTTR: The average time until it works again.`,
fig("Who does what in an emergency?","Three roles, so that nobody does everything",`
i 1,0 Incident commander | leads and decides | r
o 0,1 Operations | looks and repairs | a
k 1,1 Communication | informs everyone | b
s 2,1 Scribe | notes time and steps | x
c 1,2 Status page, customers, boss | every 30 minutes | b
m 0,2 Mitigate first | roll back, switch off | t
p 2,2 Timeline | for the review | v
i>o 1
i>k 1
i>s 1
o>m 2 | t
k>c 3 | b
s>p 4 | v
1. One person leads. They keep the overview and don't touch the keyboard.
2. Those who repair aren't interrupted with questions. First goal: stop the damage.
3. Someone regularly says what's known, even if it's "we don't know yet".
4. Someone writes down what happened and when. The next day nobody remembers exactly. In a small team, one person has several roles.`));
add("resilience","res",`
Timeout: Give up waiting after a certain time.
Retry with backoff: Try again with longer and longer pauses.
Jitter: A bit of chance in the pauses, so that not everyone comes at once.
Load shedding: Turn some away so that the rest is served.
Chaos engineering: Break something on purpose, to see whether it holds.`,
fig("How retries make everything worse","A service falters for a second",`
a 0,0 1,000 requests | fail | b
b 1,0 All try again at once | 1,000 + 1,000 new ones | g
c 2,0 Overloaded | even more fail | r
d 3,0 Up to 4 times the load | it can't recover | r
e 1,1 Wait 1, 2, 4 seconds | backoff | t
f 2,1 + chance (jitter) | not all at the same time | t
g 3,1 It recovers | | t
a>b 1 | r
b>c 2 | r
c>d 2 | r
d>b 2 | r
a>e 3 | t
e>f 4 | t
f>g 5 | t
1. Trying again at once seems helpful.
2. But if everyone does it three times, the load becomes four times as large, just when the service is weak.
3. Better to wait longer after each try.
4. And a bit of chance in it, or else everyone comes back in the same second.
5. Also limit the total: for example, at most 10% of requests may be retries.`));
add("capacity","cap",`
Capacity: How much the system can take.
Headroom: The reserve that stays free.
Load test: Artificial visitors show where the limit is.
Toil: Work by hand that comes back again and again.
Canary: The new version first gets only a few users.
Feature flag: A switch for a function, without a new version.`,
fig("Publishing without stress","From 1% to everyone",`
a 0,0 Version 2 is ready | tests are green | b
b 1,0 1% of users | 10 minutes | g
c 2,0 10% | 30 minutes | g
d 3,0 100% | done | t
q 1,1 More errors than version 1? | a machine compares | v
r 2,1 Back automatically | 99% noticed nothing | r
a>b 1
b>c 3 good | t
c>d 3 good | t
b>q 2
q>r 4 yes | r
1. The new version first gets only a few users: the <b>canary</b>.
2. A program compares errors and speed with the old one.
3. If all is well, it goes on step by step.
4. If not, it goes back by itself. One in a hundred had a problem for a few minutes, not everyone for an hour.`));
add("sreinternals","met",`
Time series: One number with many points in time.
Scrape: Prometheus fetches the numbers, for example every 15 seconds.
Cardinality: How many different time series there are.
Queueing: The fuller a system is, the longer everyone waits.
Sampling: Keep only some of the traces.`,
fig("Why does it get slow at 80%?","A checkout in the supermarket",`
a 0,0:1 50% busy | waiting time × 1 | t
b 1,0:2 80% busy | × 4 | g
c 2,0:3 90% busy | × 9 | r
d 3,0:3 95% busy | × 19 | r
f 0,1,2:4 Formula: busy ÷ (1 − busy) | 0.8 ÷ 0.2 = 4 | v
g 2,1,2:5 So plan for 60 to 70% | the rest is your reserve for the evening | a
a>b 2
b>c 3 | r
c>d 3 | r
f>g 5
1. Half full: you wait on average as long as one customer takes.
2. At 80% it's already four times as long.
3. Then it explodes. From 90 to 95%, the waiting time doubles again.
4. The reason: customers don't arrive evenly. If there's no free time left, a queue never gets shorter. The formula is for one checkout with random arrivals.
5. So a server at 95% isn't \"well used\", but nearly broken.`));
ask("slo","2,000,000 requests, goal 99.9%. 1,500 have failed. How much error budget is left?",["Nothing","25%","50%","75%"],1,"2,000 are allowed. 500 of 2,000 = 25% are left.");
ask("inc","An update 10 minutes ago was followed by errors. What first?",["Read the code until you find the mistake","Roll back, then look for the cause","Write to all customers","Wait for an hour"],1,"Stop the damage first. The cause can wait.");
ask("obs","You know that the checkout is slow, but not which of 12 services causes it. What helps most?",["A trace","The average processor load","A phone call","More logs of all kinds"],0,"A trace shows how long each service took for one request.");
