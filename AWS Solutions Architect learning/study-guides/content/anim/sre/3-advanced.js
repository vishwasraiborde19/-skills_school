// ===== ADVANCED =====
into("deepobs",
anim("The widest box wins","Reading a flame graph",`
box m 0,2.4,11.8 main | 100% | b
box a 0,1.3,7 handle_order | 60% | b
box b 7.2,1.3,4.6 handle_search | 40% | b
box c 0,0.2,5.2 to_json | 45% | x
box d 5.4,0.2,1.6 sql | 15% | x
note n 0,3.7,11.8 The program uses a lot of CPU. A profiler looks 100 times a second: what are you doing right now? | | x
# Count, don't stop | Each look gives one stack: who called whom? The same ones are added up.
>>> from collections import Counter
>>> looks = ["main;handle_order;to_json"] * 45 + ["main;handle_order;sql"] * 15 + ["main;handle_search"] * 40
>>> for stack, n in Counter(looks).most_common(): print(n, stack)
~ 45 main;handle_order;to_json
~ 40 main;handle_search
~ 15 main;handle_order;sql
!m
n: | b | | The width = how often it was seen. Left and right mean nothing, it isn't time from left to right
# Look at the top | What's on top is what's really running. Underneath is who called it.
c: 45% | r
d: 15% | t
n: | r | | Wide and at the top: that's where the time goes. 45% only for turning things into JSON!
# Look inside | The same big list is turned into JSON again for every line.
c: the same thing 200 times | r
n: | r | | Nobody would have guessed that. Most guesses about performance are wrong
# Repair | Once instead of 200 times. Then a new picture.
c: 1% | t
a: 28% | t
b: 72% | b
n: | t | | The whole now takes 56% of what it did before. In the new picture, search is the widest: go on there
# If the CPU is hardly busy? | Then it isn't calculating, but waiting. For that there's the off-CPU profile, or a trace.
m: 5% CPU, and still slow | g
n: | g | | A CPU flame graph is no help with waiting. A frequent mistake
`),
anim("Watching without touching","eBPF",`
zone k 0,2.1,11.8,1.6 Linux kernel | | x
box a 0,0.2,3 Program | | b
box b 4.4,0.2,3 Another one | | b
box e 0.4,2.6,3 Network | | t
box f 4.4,2.6,3 Files | | t
box p 8.4,2.6,3 eBPF probe | | x
box u 8.4,0.2,3.4 Your tool | | v
note n 0,4.1,11.8 The program is 8 years old, has no metrics, and nobody dares to change it | | x
# Everything goes through the kernel | Network, files, new processes. No program gets past it.
a>e | b
&b>f | b
n: | b | | So whoever's watching there sees everything, without changing the programs
# Attach a small probe | The kernel checks it first: it must end, and mustn't touch other memory.
u>p | v
p: checked, attached | t
n: | t | | That's why it's allowed on production machines. But only administrators may do it
# Count in the kernel | Not every event is passed up, but only the finished table.
e>p | t
&f>p | t
p>u table | t
u: who connects to whom, how slow | t
n: | t | | So it costs little, even with a million events a second
# For example | Which files is it opening? Which connections are repeated? How long does the disk take?
$ bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\\n", comm, str(args.filename)); }'
n: | t | | Ready-made tools: opensnoop, tcpretrans, biolatency, execsnoop
# The limits | It sees: 40 KB sent to the database. It doesn't see: which customer, which order.
u: how, not what for | g
n: | g | | For the meaning, you still need OpenTelemetry in the program. The two fit together well
`),
anim("Why is the bill so high?","The cost of observability",`
box a 0,0,3.4 Metrics | 9,000 a month | x
box b 0,1.1,3.4 Logs | 31,000 a month | x
box c 0,2.2,3.4 Traces | 8,000 a month | x
box w 5,1.1,3 Who reads it? | | x
box r 9.4,1.1,2.4 Per month | 48,000 | r
note n 0,3.7,11.8 Observability costs more than the shop itself. That happens more often than you'd think | | x
# Look at the largest | Logs. Of them, 70% come from three services, on DEBUG.
b: 70% of it DEBUG | r
!b
n: | r | | As with every bill: first the largest item, then the largest part of it
# Has anybody ever read it? | Which logs were searched for in the last 30 days?
w: 4% of it | g
b>w | g
n: | g | | The rest was stored so as to be on the safe side
# Three shelves | Hot for 7 days, cold and cheap for 90 days, only audit logs for longer.
b: 9,000 a month | t
r: 26,000 | g
n: | t | | And DEBUG off, and "OK" from the health check not logged at all
# Metrics: count the series | One label with a pod name and version, multiplied by every bucket.
a: 40% of the series: never used | r
>>> 12 * 200 * 30, 12 * 200          # 12 buckets x 200 pods x 30 paths, then without paths
~ (72000, 2400)
a: 5,000 a month | t
r: 22,000 | t
n: | t | | Drop at the collector what's in no dashboard and in no alarm
# But not blind | What does an outage cost without it?
r: 22,000, on purpose | t
n: | t | | The question isn't "how cheap?", but "which question do we answer with it?"
`),
anim("The dashboard that helps at 3 at night","Building a dashboard",`
box a 0,0,11.8 47 charts | | x
box? s 0,0,11.8 SLO: 99.94% | budget 58% left | t
box? t 0,1.1,3.7 Traffic | 420/s | t
box? e 4.05,1.1,3.7 Errors | 0.1% | t
box? d 8.1,1.1,3.7 Duration | p99 380 ms | t
box? x 0,2.2,5.7 Dependencies | database, bank | b
box? v 6.1,2.2,5.7 What has changed? | version 2.14 at 20:02 | v
note n 0,3.7,11.8 The dashboard has grown over the years. Everyone has added something | | x
# 47 charts | And at 3 at night, you're looking for the one that matters.
a: which one? | r
n: | r | | Many colours, few answers
# From the top: are customers all right? | One line. Green or red.
-a
+s
n: | t | | This first line is for everyone, for the managers as well
# Then the three questions | How much, how many errors, how slow? Always in the same order, for every service.
+t e d
n: | t | | Whoever knows one service then knows all of them. That's worth gold in an emergency
# Then: whose fault? | What we depend on, and what has changed.
+x v
n: | v | | Draw every delivery as a line in the chart. "Since 20:02" and "version 2.14 at 20:02" jump out at you
# Details are one click away | Memory, disks, connections: on a page of their own.
!x
n: | t | | And a line "with the target" in each chart. Without it, nobody knows whether 380 ms is good
`));

into("metastable",
anim("Out of the water and still drowning","Metastable failures",`
box l 0,0.3,3.4 New requests | 900/s | b
box w 0,2.1,3.4 Repeats | 0 | x
box s 5.2,1.2,2.8 Shop | can do 1,000/s | t
box r 9.6,1.2,2.2 Useful | 900/s | t
note n 0,3.7,11.8 The shop is running well, at 90%. A bit close, but it's enough | | x
# A push | For ten seconds, the database is slow. 5,000 requests pile up.
s: jammed | r
r: 0 | r
n: | g | | That's the trigger. It's over after ten seconds
# People repeat | Whoever waits for more than 3 seconds presses again.
w: 1,800/s | r
l>s | b
&w>s*4 | r
s: gets 2,700/s | r
n: | r | | New ones plus repeats: more than it can ever manage
# The trigger is gone, the jam isn't | The shop works at full power, on requests whose customers have long since given up.
s: 100% busy | r
r: 40/s | r
n: | r | | It holds itself under water. Waiting doesn't help. That's the "metastable" state
# Out again | Take the load away: let only 300 in until the queue is empty. Then slowly more.
w: 0 | x
l: 300/s let in | g
s: catches its breath | g
r: 300/s | g
n: | t | | Seems wrong at first: turn away customers so that it works again. But otherwise it never will
# So that it doesn't happen again | Short queues, throw away what's too old, a budget for repeats, more air.
l: 900/s | b
s: queue at most 1 s | t
r: 900/s | t
n: | t | | Being at 90% isn't "well used", but one push away from the jam
`),
anim("Is it really alive?","Health checks that lie",`
box l 0,1.2,2.6 Load balancer | | b
box a 4.6,0,3 Server A | 200 ms | t
box b 4.6,1.2,3 Server B | 200 ms | t
box c 4.6,2.4,3 Server C | 200 ms | t
box r 9.4,1.2,2.4 Errors | 0% | t
note n 0,3.9,11.8 The load balancer sends the next request to whoever's got the fewest open ones | | x
# C is broken, but quick | Its disk is full. It answers with an error after 1 ms.
c: error after 1 ms | r
n: | g | | The health check only asks "are you there?" C says: yes!
# Whoever's fast gets more | C never has anything open. So it gets nearly everything.
l>c*5 | r
&l>a | b
r: 90% | r
n: | r | | One of three is broken, but 90% of the requests fail. That's the "black hole"
# Look at real answers | Many errors in the last 30 seconds? Then take it out for a while.
c: out | x
l>a | t
&l>b | t
r: 0% | t
n: | t | | Outlier detection. Envoy and many load balancers can do that, but you have to switch it on
# But never take out all of them | If all look bad, the fault is probably somewhere else.
a: 5% errors | g
b: 5% errors | g
r: 5% | g
n: | g | | A limit: take out at most half. Otherwise the protection switches off the whole shop
`),
anim("Before it's allowed to go live","Production readiness",`
box t 0,1.2,2.6 New service | | b
box a 4,0,3.6 Do we see it? | | x
box b 4,1.1,3.6 Can it fail? | | x
box c 4,2.2,3.6 Who helps at night? | | x
box g 9.2,1.2,2.6 Live | | x
note n 0,3.7,11.8 The team wants to go live on Monday. Is it ready? | | x
# Do we see it? | SLO, three charts, an alarm, logs with a trace number.
t>a | b
a: alarm missing | r
n: | r | | "We'll do it afterwards" means: after the first outage
# Can it fail? | What if the database is gone? If one of three dies? Can we go back?
t>b | b
b: rollback tested | t
n: | t | | Not "is there a plan", but "when did you last try it?"
# Who helps? | A runbook, an on-call plan, and someone else who knows it too.
t>c | b
c: only Tom knows it | r
n: | r | | If only one person can repair it, then you don't have a service, but a person
# Two gaps | One day of work. Then live on Wednesday.
a: alarm tested | t
c: runbook, 3 people | t
a>g | t
&b>g | t
&c>g | t
g: Wednesday | t
n: | t | | The list helps, it doesn't punish. As much as possible comes ready-made from the platform
# Again after a year | The service has changed, and so have the people.
g: check each year | v
n: | g | | Is the runbook still right? Let somebody follow it who's never seen it before
`),
anim("Everyone builds it themselves, or a paved road","Platform engineering",`
box a 0,0,2.8 Team 1 | | b
box b 0,1.2,2.8 Team 2 | | b
box c 0,2.4,2.8 Team 3 | | b
box p 4.6,1.2,3 Platform | | x
box r 9.4,1.2,2.4 Up to live | 3 weeks | r
note n 0,3.9,11.8 Each team builds its own pipeline, alarms and certificates | | x
# Everyone different | 20 teams, 20 ways. Each with its own mistakes.
a: own pipeline | r
b: other pipeline | r
c: Tom's laptop | r
n: | r | | And when somebody moves to another team, they start from the beginning
# A paved road | One command, and there's a repository, pipeline, SLO, dashboard, alarm.
p: template + tools | t
p>a | t
&p>b | t
&p>c | t
r: 1 hour | t
n: | t | | The safe way is also the easiest one. That's better than any rule
# Not a must | Whoever has good reasons may walk across the fields. But then looks after it themselves.
c: own way, own care | g
n: | g | | If hardly anybody takes the road, it's the road's fault. Ask people
# A product | With users, an SLO of its own, and somebody who decides what comes next.
p: SLO 99.9%, survey | t
n: | t | | If the platform is down, 20 teams stand still. So it's operated like every other important service
`));

mod("metastable","res",{id:"dr",title:"Backup and recovery: when everything's gone",short:"Backup & recovery",blurb:"Copies that don't help, backups that nobody has ever restored, how much data and how much time you may lose, and rebuilding in the right order.",
lede:"A second server protects you when a machine breaks. It does <b>not</b> protect you when somebody deletes the wrong table: the second one deletes it too, a second later. For that you need backups. And a backup that has never been restored is <b>only a hope</b>.",
tags:["backup","restore","RPO","RTO","point in time","3-2-1","immutable","dependency order"],
analogy:{icon:"🔑",t:"The spare key",p:"A spare key <b>inside the flat</b> doesn't help when you're standing outside. A key with your neighbour helps, if it <b>fits</b>. Have you ever tried it? That's exactly how it is with backups: in another place, and tried out."},
remember:["Replication isn't a backup: it copies mistakes as well.","A backup counts only once it has been restored. Automatically, every week.","RPO: how much data may be lost? RTO: how long may it take? The business decides."],
traps:["The backup is in the same account. Whoever deletes the one also deletes the other.","\"The backup job is green\" is not the same as \"the backup can be used\"."],
qc:[{q:"Someone deletes a table at 14:00. The second copy is always up to date. What do you get from it?",o:["Everything","Nothing, the deletion has been copied too","Half","Yesterday's state"],a:1,e:"You need a state from BEFORE 14:00: a backup plus the log."},{q:"RPO 5 minutes, one backup every night. Does that fit?",o:["Yes","No, up to 24 hours could be lost. You need the log as well","Only on weekdays","If the backup is quick"],a:1,e:"RPO is determined by how often you save."}]},`
RPO: How much data may be lost at most, measured in time.
RTO: How long the recovery may take at most.
Full backup: A copy of everything.
Point-in-time recovery: Backup plus log: back to any minute.
3-2-1: Three copies, two kinds of storage, one in another place.
Immutable backup: Can't be changed or deleted by anyone before a certain date.
Restore test: Really load it and check it.
Failover: Switching over to the second system.`,
{h:"Watch it happen"},
anim("The copy that deletes as well","Replication isn't a backup",`
disk a 0,1.2,2.8 Database | 5 M customers | t
disk b 5,0.2,2.8 Second copy | 5 M customers | t
disk c 5,2.2,2.8 Backup | last night, 2:00 | b
box r 9.4,1.2,2.4 Lost | | x
note n 0,3.7,11.8 There's a second copy, always up to date. So why a backup as well? | | x
# The machine breaks | The second copy takes over. A few seconds, hardly anything lost.
a: broken | r
b: takes over | t
r: nearly nothing | t
n: | t | | That's what the copy is for. It does that very well
# Somebody types DELETE | Without WHERE, at 14:00.
a: 0 customers | r
a>b DELETE | r
b: 0 customers | r
r: everything | r
n: | r | | 0.2 seconds later, the copy is just as empty. It's a mirror, not a memory
# The backup | From 2 o'clock last night. It doesn't know anything about the mistake.
c>a | t
a: state of 2:00 | g
r: 12 hours | g
n: | g | | Twelve hours of orders are gone. Better than everything. But still bad
# With the log | The database writes down every change. Save this log all the time.
c: 2:00 + log until 13:59 | t
c>a | t
a: state of 13:59 | t
r: 1 minute | t
n: | t | | Point-in-time recovery. Load the backup, replay the log, and stop just before the mistake
`),
anim("Green for two years, and empty","Restoring is what counts",`
box j 0,1.2,2.8 Backup job | every night | t
disk b 4.4,1.2,2.8 Storage | 730 files | t
box t 9,1.2,2.8 Tried out? | never | g
note n 0,2.9,11.8 Every night, a backup is made. For two years. All green | | x
# Emergency | Today we need one. Load it …
b: 0 bytes | r
j: "success" | r
n: | r | | Since an update, the password was wrong. The job wrote an empty file and said "OK"
# You're not the first | At GitLab in 2017, the regular database backups had been failing without anyone noticing.
n: | r | | The backup tool had the wrong version, and the emails about it were rejected
# Check the size | Smaller than 80% of yesterday's? Alarm.
j: checks the size and age | g
n: | g | | A good start, 5 minutes of work. But "large enough" isn't "usable" yet
# Really restore it | Every Sunday: an empty machine, load it, ask three questions, throw it away.
b: 84 GB | t
b>t | t
t: 5.1 M customers, newest: 1:58 | t
>>> import sqlite3
>>> db = sqlite3.connect(":memory:"); _ = db.executescript("CREATE TABLE c(id INTEGER PRIMARY KEY, name); INSERT INTO c(name) VALUES ('Ana'),('Ben'),('Cleo')")
>>> copy = sqlite3.connect(":memory:"); db.backup(copy)
>>> copy.execute("SELECT count(*), max(id) FROM c").fetchone(), copy.execute("PRAGMA integrity_check").fetchone()
~ ((3, 3), ('ok',))
n: | t | | How many rows? How new? Do they fit together? In small, that's the whole test
# And stop the time | It took 3 hours and 40 minutes.
t: 3 h 40 min | g
n: | g | | Was that in the plan? The boss had believed "in half an hour". Now you know your real RTO
`),
anim("How much may be lost?","RPO and RTO",`
box v 0,1.2,3.6 Last backup | 2:00 | b
box k 4.6,1.2,2.4 Crash | 14:00 | r
box w 8,1.2,3.8 Works again | 18:00 | t
box z 0,2.6,11.8 Price | | x
note n 0,4.1,11.8 Two questions that only the business can answer, not technology | | x
# Backwards | What has happened since the last backup is gone. That's the RPO.
v>k 12 h of data | r
n: | r | | Recovery POINT objective: up to which point do we get back?
# Forwards | Until it works again. That's the RTO.
k>w 4 h closed | g
n: | g | | Recovery TIME objective: how long does it take?
# Paying | "At most one minute of data, at most 15 minutes closed."
v: log, all the time | t
w: second system is ready | t
z: high: everything twice, always running | r
n: | t | | Then there has to be a second system that's ready and waiting
# The staff newsletter | "Yesterday's state is enough. In two days."
v: once a night | t
w: build it from the backup | t
z: low: only storage | t
n: | t | | Same company, different answers. So ask for each system
# "Zero and zero, please" | Then show the price for it. Suddenly 15 minutes are all right.
z: endless | r
n: | g | | It's a conversation about money, not about technology. Lead it before the outage
`),
anim("In which order?","Rebuilding everything",`
box a 0,0.2,2.8 Login | needs database | x
box b 4.4,0.2,2.8 Database | needs DNS | x
box c 8.8,0.2,2.8 DNS | needs login! | x
box d 0,2,2.8 Shop | | x
box o 4.4,2,7.2 Plan | | x
note n 0,3.5,11.8 A whole region is gone. Rebuild everything in another one | | x
# A circle | To repair DNS, you have to log in. For the login, you need DNS.
c>a | r
a>b | r
b>c | r
n: | r | | Nobody noticed, because in everyday life everything's always been running already
# You don't see that on paper | Only when you try to start from zero.
o: practice: stuck after 20 min | g
n: | g | | At Meta in 2021, DNS was gone, and with it the internal tools for the repair
# Break the circle | An emergency login without DNS: keys in a safe, addresses on paper.
c: starts by itself | t
o: 1 DNS, 2 database, 3 login, 4 shop | t
>>> from graphlib import TopologicalSorter
>>> needs = {"database": ["dns"], "login": ["database"], "shop": ["login", "database"]}
>>> list(TopologicalSorter(needs).static_order())
~ ['dns', 'database', 'login', 'shop']
n: | t | | The plan must be somewhere that also works when everything's down. Not only in your own wiki
# One after the other | And don't let all the customers in at once: caches are empty.
c>b | t
b: running | t
b>a | t
a: running | t
a>d | t
d: 10%, 30%, 100% | t
n: | t | | First 10% of the customers, then more. An empty system can take less than a warm one
# Everything as code | Networks, machines, rights: from Terraform, not from somebody's memory.
o: 3 h 10 min, practised in May | t
n: | t | | Twice a year, for real. What you've never practised, you can't do at night
`),
table(["Mode","What's in the second region","RTO, roughly","Cost"],["Backup only","storage","hours to days","low"],["Pilot light","the data is up to date, the servers are off","tens of minutes to hours","low to medium"],["Warm standby","everything is running, but small","minutes","medium"],["Active/active","both serve customers","seconds to minutes","high, and complicated"]),
code("A restore test that anyone can run","bash",`#!/usr/bin/env bash
# Every Sunday: load the newest backup into an empty PostgreSQL, ask questions, clean up
set -euo pipefail
file=$(ls -t /backups/shop-*.dump | head -1)
test "$(find "$file" -mmin -1560)" || { echo "older than 26 hours"; exit 1; }

docker run -d --rm --name restore-test -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17 >/dev/null
trap 'docker stop restore-test >/dev/null' EXIT
for _ in $(seq 60); do docker exec restore-test pg_isready -h 127.0.0.1 -qU postgres && break; sleep 1; done

start=$SECONDS
docker exec -i restore-test pg_restore --exit-on-error --no-owner -U postgres -d postgres < "$file"
rows=$(docker exec restore-test psql -U postgres -Atc "SELECT count(*) FROM customers")
age=$(docker exec restore-test psql -U postgres -Atc "SELECT extract(epoch FROM now()-max(created))::int/3600 FROM orders")

[ "$rows" -gt 4000000 ] || { echo "only $rows customers"; exit 1; }
[ "$age" -lt 26 ]       || { echo "newest order is $age hours old"; exit 1; }
echo "OK: $rows customers, restored in $((SECONDS-start)) s"      # keep this number: it's your real RTO`,"The names of the tables and the limits are examples. Report it if the script does NOT run, too."),
cards(["Against extortion","red","A copy in another account, with other keys","Locked for 30 days: nobody may delete it, not even the administrator","Restore it once onto a network of its own, and look for malware"],["What's often forgotten","gold","Secrets and keys: without them, the backup is just noise","Settings, DNS entries, certificates","Third-party services: tickets, wiki, Git"],["The drill","teal","On a normal Tuesday","Someone other than the author follows the plan","Every stumble is a finding, not a disgrace"])
);
ask("inc","A company has three synchronous copies of its database and no backup. What isn't it protected against?",["A broken disk","The failure of a machine","A wrong DELETE","The failure of a zone"],2,"The deletion is copied to all three.");
ask("inc","Which number do you only know after a restore test?",["The size of the backup","The real RTO","The number of servers","The RPO of the plan"],1,"How long it really takes can only be measured.");

into("sreinternals",
anim("Why it gets slow at 80%","Queues",`
box k 0,1.2,2.6 Customers | come at random | b
box q 4.4,1.2,2.6 Queue | 0 | x
box s 8.8,1.2,3 Checkout | 1 s each | t
box u 0,2.6,11.8 Busy | 50% | t | 50
note n 0,4.1,11.8 One checkout, one second per customer. The customers come whenever they like | | x
# 50% busy | One customer every two seconds, on average.
k>q | b
q>s | b
q: about 1 s | t
n: | t | | Sometimes two come at the same time. Then one waits
# 80% | That's 60% more customers. But the waiting time is four times as long.
q: about 4 s | g
u: 80% | g | 80
>>> wait = lambda busy: round(busy / (1 - busy), 1)
>>> [(b, wait(b)) for b in (0.5, 0.8, 0.9, 0.95, 0.99)]
~ [(0.5, 1.0), (0.8, 4.0), (0.9, 9.0), (0.95, 19.0), (0.99, 99.0)]
n: | g | | Waiting = busy ÷ (1 - busy), times the service time. For random arrivals (M/M/1)
# 95% | The gaps in which it could catch up have disappeared.
q: 19 s | r
u: 95% | r | 95
n: | r | | The last 15% cost more than the first 80. That's why you plan with 70%
# Try it out | 200,000 customers, at random.
>>> import random; random.seed(4)
>>> def sim(busy, t=0.0, free=0.0, w=0.0, n=200_000):
...     for _ in range(n):
...         t += random.expovariate(busy); start = max(t, free); w += start - t; free = start + random.expovariate(1)
...     return round(w / n, 1)
>>> [sim(b) for b in (0.5, 0.8, 0.9)]
~ [1.0, 4.0, 9.5]
n: | t | | 9.5 instead of 9.0 at 90%: chance is at work. Otherwise, formula and experiment agree
# Two checkouts, one queue | Better than two queues: nobody stands behind the one with 80 coupons.
s: 2 checkouts | t
q: much shorter | t
u: 80% | g | 80
n: | t | | A common queue, or many servers behind one load balancer: the large one copes better with chance
`),
anim("How many are inside right now?","Little's law",`
box a 0,1.2,3 Arrive | 200 a second | b
box s 4.6,1.2,2.8 In the system | | x
box w 9,1.2,2.8 Stay for | 0.25 s | t
note n 0,2.9,11.8 A simple rule that is always right. For a café, for a server, for a motorway | | x
# Multiply | 200 come per second, and each one stays a quarter of a second.
a>s | b
s>w | b
s: 50 | t
>>> 200 * 0.25
~ 50.0
n: | t | | L = λ × W. So you need at least 50 workers or connections
# It gets slower | The database needs 2 seconds instead of 0.25.
w: 2 s | r
s: 400 | r
>>> 200 * 2
~ 400
n: | r | | The same number of customers, eight times as many inside. That's why the pool is suddenly full
# The pool has 100 | So only 50 a second get through. 150 have to wait or go.
s: 100, full | r
a: 50 of 200 | r
>>> 100 / 2
~ 50.0
n: | r | | "More connections" doesn't help: then 400 press on the slow database
# The other way round | 120 open requests, 300 a second: how long does each one take?
a: 300 a second | b
s: 120 | b
w: 0.4 s | t
>>> 120 / 300
~ 0.4
n: | t | | Two numbers are enough for the third. Even if nobody has measured the duration
`),
anim("From 16 bytes to about one","How Prometheus stores numbers",`
box t 0,0.2,5 Times | 15 s, 15 s, 15 s … | b
box v 0,1.8,5 Values | 1027, 1031, 1031 … | b
box z 6.6,0.2,5.2 Times, packed | | x
box w 6.6,1.8,5.2 Values, packed | | x
note n 0,3.3,11.8 A time and a value: 8 + 8 bytes. With 10 million values a minute, that's a lot | | x
# The times are boring | Always 15 seconds. So store the difference of the difference: 0.
t>z | t
>>> t = [1000, 1015, 1030, 1045, 1061]
>>> d = [b - a for a, b in zip(t, t[1:])]; d, [b - a for a, b in zip(d, d[1:])]
~ ([15, 15, 15, 16], [0, 0, 1])
z: 0, 0, 1: often only 1 bit | t
n: | t | | Delta of delta. For "exactly as before", one single bit is enough
# The values are similar | XOR the old and the new one. What's the same becomes 0.
v>w | t
>>> import struct
>>> bits = lambda x: struct.unpack(">Q", struct.pack(">d", x))[0]
>>> f"{bits(1027.0) ^ bits(1031.0):064b}"
~ '0000000000000000000100000000000000000000000000000000000000000000'
w: only the few bits that differ | t
n: | t | | Nearly all zeros. Store only the piece with the ones, and where it begins
# Together | On average 1 to 2 bytes per value, instead of 16.
z: 1 bit | t
w: about 1 byte | t
>>> round(10_000_000 * 60 * 24 * 15 * 1.5 / 1e9), round(10_000_000 * 60 * 24 * 15 * 16 / 1e9)
~ (324, 3456)
n: | t | | GB for 15 days, packed and unpacked. This trick comes from Facebook's "Gorilla" (2015)
# On the disk | Blocks of 2 hours. The newest ones are in memory, secured by a log (WAL).
n: | b | | That's why it needs a lot of memory: for every active series. And 15 days is the default for keeping
# What makes it expensive | Not the values, but the number of series.
v: new series with each pod | r
n: | r | | Every series has an entry in the index. 1 million short-lived pods: 1 million entries, even if each has just 3 values
`),
anim("Everyone sees a different time","Clocks",`
box a 0,0.2,3 Server A | 20:14:00.000 | b
box b 0,2,3 Server B | 20:13:59.700 | v
box l 4.8,1.1,3 Log, sorted | | x
box r 9.4,1.1,2.4 Conclusion | | x
note n 0,3.5,11.8 A calls B. The clock of B is 300 ms slow | | x
# Sorted by time | B's answer is before A's question!
a>l | b
&b>l | v
l: 1. answer, 2. question | r
r: impossible | r
n: | r | | In the log, the effect comes before the cause. You're searching in the wrong place
# Every clock drifts | A normal quartz clock: a few seconds a day. Without comparing, it gets worse and worse.
b: runs a bit slower | g
>>> round(20 / 1_000_000 * 86400, 2)
~ 1.73
n: | g | | With 20 millionths, 1.7 seconds a day. NTP or chrony compare it all the time
# Measure durations properly | Not with the time of day, it can jump. With a clock that only goes forwards.
r: monotonic | t
>>> import time
>>> a = time.monotonic(); b = time.monotonic(); b >= a
~ True
n: | t | | Otherwise a request takes -200 ms once in a while, and your chart falls below zero
# Order without a clock | The trace knows who called whom. That's stronger than any time.
l: parent, then child | t
r: right | t
n: | t | | Which is why spans carry the number of whoever called them
# Watch the clock as well | An alarm when a machine is more than 50 ms off.
b: 20:14:00.001 | t
n: | t | | Certificates, tokens and databases don't like wrong clocks either
`));
