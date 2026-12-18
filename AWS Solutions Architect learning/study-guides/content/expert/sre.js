mod("logstraces","obs",{id:"deepobs",title:"Profiling, eBPF, synthetic checks and log stores",short:"Profiles & probes",blurb:"The fourth signal, looking into the kernel, testing from outside and Loki.",
lede:"Metrics say <b>that</b> something is slow. Traces say <b>where</b>. A profile says <b>which line of code</b>. And a synthetic check tells you about it before the first customer calls.",
tags:["profiling","flame graph","eBPF","synthetic","RUM","Loki"],
analogy:{icon:"🚗",t:"The car in the workshop",p:"The warning light is the <b>metric</b>. The route on the map is the <b>trace</b>: the jolt always comes on the motorway. The mechanic with the stethoscope on the engine is the <b>profile</b>. And the monthly test drive, although nobody complained, is the <b>synthetic check</b>."},
remember:["Metric → trace → profile: from the symptom to the line.","Synthetic: a robot tests. RUM: real users measure. You need both.","Loki indexes only labels, not the text. Keep labels few."],
traps:["User IDs as labels in Loki or Prometheus. That creates millions of series.","A check that only looks at the home page. Test the login and the order."],
qc:[{q:"CPU is at 90%, and the trace shows only \"calculate 800 ms\". What helps now?",o:["A CPU profile as a flame graph","More logs","A longer retention time","A new dashboard"],a:0,e:"It shows which functions the time goes into."},{q:"At 3 a.m. there are no users, and the login is broken. Who notices?",o:["Real user monitoring","A synthetic check","Nobody can","The profile"],a:1,e:"Without users, there are no measurements from users. The robot checks every minute."}]},`
Profile: A measurement of where the program spends time or memory.
Flame graph: A picture of it. The wider the bar, the more time.
Continuous profiling: Always on, with about 1% extra load.
eBPF: Small, checked programs inside the Linux kernel. They watch without changing the app.
Synthetic check: A robot that plays user, every minute, from several places.
RUM: Real user monitoring: measurements from the browsers of real users.
Loki: A log store from Grafana that indexes only labels and is therefore cheap.`,
fig("From the alarm to the line of code","The order page is slow",`
a 0,0 Metric | p99: 0.3 s → 2.1 s | r
b 1,0 Exemplar | one slow example | g
c 2,0 Trace | 1.7 s in "calculate price" | b
d 3,0 Profile | 80% in parse_json() | a
e 4,0 Line 214 | reads the file each time | t
f 3,1 Logs of this trace | same trace_id | x
a>b 1
b>c 2
c>d 3
d>e 4 | t
c-f 5 | w
1. The alarm comes from the SLO.
2. A point in the chart leads directly to an example request: that's an <b>exemplar</b>.
3. The trace shows the slow section.
4. The profile from the same period shows the function. The remedy is one line: read the file once.
5. The same <code>trace_id</code> in logs, traces and profiles makes these jumps possible. Without it, you search by hand.`),
fig("How to read a flame graph","Width = time, height = who calls whom",`
a 0,0,4:1 main() | 100% | x
b 0,1,3:2 handle_order() | 80% | g
c 3,1:2 health() | 20% | x
d 0,2,2:3 parse_json() | 55%: here! | r
e 2,2:3 save() | 25% | b
f 0,3,2:4 read_file() | 50%: the cause | r
a-b 2 | w
a-c 2 | w
b-d 3 | w
b-e 3 | w
d-f 4 | w
1. At the bottom (here at the top) is the beginning of the program.
2. Each layer shows what the one before called.
3. Look for <b>wide</b> blocks, not for deep ones. The order from left to right means nothing.
4. Here, 50% of the time goes into reading a file that never changes. The colours have no meaning in most tools.`),
fig("Where does eBPF sit?","Watching without touching the app",`
a 0,0 App in any language | unchanged | b
k 1,0 Linux kernel | files, network, processes | v
e 2,0 eBPF program | checked before loading | a
m 3,0 Map | counter in memory | g
t 4,0 Tool | shows it | t
v 2,1 Verifier | ends for certain? Harmless? | r
x 4,1 Examples | Cilium, Parca, Beyla, bpftrace | x
a>k 1
k>e 2
v>e 3 | r
e>m 4 | g
m>t 4 | t
t-x 5 | w
1. Whatever an app does, at some point it asks the kernel.
2. An eBPF program is called at exactly this point.
3. The kernel checks it first, so that it can't crash the system.
4. It counts directly in the kernel. That's why it costs so little.
5. This way, you get metrics, traces and profiles even for programs you can't change.`),
code("Try it","bash",`# Profile a running Python program without changing it
py-spy record -o flame.svg --pid 1234 --duration 30

# Go has it built in
go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=30

# Which processes open which files? (eBPF)
sudo bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\\n", comm, str(args.filename)); }'

# Loki: labels first, then search the text, then calculate
#   {app="shop", level="error"} |= "timeout" | json | duration > 2s
#   sum by (path) (rate({app="shop"} | json | status >= 500 [5m]))

# Synthetic check with the Prometheus blackbox exporter
curl 'http://localhost:9115/probe?target=https://shop.example/login&module=http_2xx' \\
  | grep -E 'probe_success|probe_duration_seconds|ssl_earliest_cert_expiry'`),
table(["Question","Synthetic check","Real user monitoring"],["Who measures?","A robot, always the same","Real browsers and phones"],["At night without users?","Yes","No"],["Old phone, bad network?","No","Yes"],["Good for","Availability, certificates, important paths","How fast it feels: LCP, INP, CLS"])
);
mod("resilience","res",{id:"metastable",title:"When the system doesn't recover, and readiness",short:"Metastable failures",blurb:"Retry storms, metastable states, thundering herd, recovery targets and readiness reviews.",
lede:"The cause was repaired long ago, but the system stays down. Why? Because it's now keeping <b>itself</b> down. These are the longest and most expensive outages, and you can prevent them by design.",
tags:["metastable","retry storm","load shedding","RTO","RPO","readiness review"],
analogy:{icon:"🚦",t:"The traffic jam without a cause",p:"A car brakes briefly. An hour later, there's still a jam, although the car has long gone: new cars arrive as quickly as others drive off. Only when fewer cars come does it break up. That's why ramp meters exist: they're <b>load shedding</b> for motorways."},
remember:["The cause that triggers it isn't the one that keeps it going. You must break the loop.","A retry budget (for example 10% extra) instead of three attempts at every level.","RTO: how long may it take? RPO: how much may be lost? The business decides both."],
traps:["Restarting everything at once: all caches are empty, and the herd comes back.","Three retries at each of four levels: 4 × 4 × 4 × 4 = 256 requests from one."],
qc:[{q:"After a short database fault, the system stays overloaded for an hour, although the database is healthy. What helps?",o:["More retries","Reducing load: reject some requests, switch off retries, then open up slowly","Waiting","A larger log store"],a:1,e:"The retries keep the overload alive. Only less load breaks the loop."},{q:"The last backup is from 2 a.m. The database breaks at 10 a.m. What RPO have you reached?",o:["2 hours","8 hours","10 hours","0"],a:1,e:"Everything since the last backup is gone: 8 hours."}]},`
Metastable failure: The system stays broken although the cause has gone, because something keeps it there.
Retry storm: Everyone tries again, and that's exactly what keeps the server overloaded.
Thundering herd: Everyone comes at the same moment, for example when a cache entry expires.
Load shedding: Rejecting some requests on purpose so that the rest work.
RTO: Recovery time objective: how long until it's running again?
RPO: Recovery point objective: how much data may be lost, in time?
Production readiness review: A checklist before a service goes live.`,
fig("How a system holds itself under water","Capacity 1,000 requests per second",`
a 0,0 Normal | 800/s | t
b 1,0 10 s disturbance | database stutters | g
c 2,0 Timeouts | everyone tries 3× more | r
d 3,0 Up to 3,200/s | capacity 1,000 | r
e 2,1 Work for nobody | user has gone, still calculating | r
f 1,1 Database healthy | still everything slow! | g
g 3,2 Throttle to 500/s | no retries | b
h 2,2 Queues empty | open slowly | t
a>b 1
b>c 2 | r
c>d 3 | r
d>e 4 | r
e>c 4 | r
b>f 5
d>g 6 | b
g>h 7 | t
1. At 80% load, everything is fine.
2. A short disturbance: requests run into timeouts.
3. Each is repeated three times: 800 + 3 × 800 = <b>3,200 per second</b>.
4. The server now works mainly on requests nobody is waiting for any more. So the next ones are late too. The loop keeps itself going.
5. The cause was over after 10 seconds. The outage isn't.
6. Throttle clearly below capacity, and switch off retries.
7. When the queues are empty, open up in steps. Build these switches <b>before</b> you need them.`),
table(["Protection","What it does","A good starting value"],["Retry budget","Retries may make up only a small share","10% of requests"],["Backoff with jitter","Longer and random waiting","0.1 s, 0.2 s, 0.4 s … random, at most 20 s"],["Passing on the deadline","Each service knows how much time is left","Total 2 s, minus what's been used"],["Newest first (LIFO) under overload","The newest request still has a waiting user","Only when overloaded"],["Adaptive concurrency","Accepts only as many as can be done in time","Measured, not guessed"],["Request coalescing","100 equal requests become one","For popular cache keys"]),
fig("RTO and RPO","The database breaks at 10:00",`
a 0,0 Last good copy | 9:45 | t
b 1,0 Failure | 10:00 | r
c 2,0 Noticed | 10:04 | g
d 3,0 Works again | 10:30 | t
e 0,1,2:1 RPO reached: 15 min of data lost | better: copy more often | v
f 2,1,2:2 RTO reached: 30 min of standstill | better: alarm, practise, automate | b
a>b 1 | r
b>c 2
c>d 2 | t
a-e 1 | w
d-f 2 | w
1. <b>RPO</b> looks back: what was written between 9:45 and 10:00 is lost.
2. <b>RTO</b> looks forward: from 10:00 to 10:30. Four minutes of it were simply noticing. Set targets for each service, and test them with a real restore.`),
table(["Readiness review: is there …","Question to the team"],["An SLO with an owner","How do users notice that it's broken?"],["Dashboards and alarms with a runbook","Who gets up at night, and what do they do first?"],["A way back","How long does a rollback take? When was it last tried?"],["Limits","What happens with ten times the load? What's the first thing to break?"],["Dependencies","What if the payment provider is gone for an hour?"],["Backup and restore","When did you last restore something?"],["Security","Who has access, and where are the secrets?"],["Costs","What does one order cost in the cloud?"]),
fig("The platform: a paved road for teams","Internal developer platform",`
t 0,0 Team | wants a new service | b
p 1,0 Portal | template, form, 5 minutes | a
g 2,0 Golden path | repository, pipeline, dashboard | t
s 3,0 Runs in production | with SLO, alarms, rights | t
r 1,1 Platform team | builds it like a product | v
w 2,1 Special needs? | allowed, but on your own | x
t>p 1
p>g 2
g>s 3 | t
r>p 4 | v
g-w 5 | w
1. Without a platform, every team invents pipeline, monitoring and rights anew.
2. A portal such as Backstage offers ready-made templates.
3. Everything a readiness review asks for is already there.
4. The platform team treats developers as customers: measures satisfaction, not the number of tickets.
5. The paved road is the easiest way, not a compulsion. Otherwise people drive around it.`)
);
terms("cap",`
Platform engineering: Building an internal platform so that teams can deliver by themselves.
Golden path: The recommended, ready-made way from idea to production.
Cascading failure: One part fails, its load falls on the others, and they fail too.`);
ask("obs","Memory grows by 50 MB an hour until the app is killed. Which tool shows the cause?",["A heap profile, two snapshots compared","A synthetic check","RUM","A status page"],0,"The difference between the two snapshots shows which objects are never released.");
ask("cap","Four services in a row each try up to 4 times. The last one is overloaded. How many requests can one click cause there?",["4","16","64, if only the three in front of it repeat","1"],2,"Three callers with 4 attempts each: 4 × 4 × 4 = 64. Repeat only at one level, or use a budget.");
ask("inc","The management wants an RPO of 0 for payments. What does that mean technically?",["A backup every night","Every write is confirmed only once a second place has it","Faster servers","More alarms"],1,"Synchronous replication. It costs time for every write, so use it only where it's needed.");
lab({title:"Hands-on lab: monitor, break, recover",blurb:"Prometheus, Grafana, load, a retry storm and your own postmortem.",lede:"You need Docker. You'll build a small service, give it an SLO, and then deliberately bring it down.",
remember:["An alarm you've never seen go off doesn't exist."],traps:["Running chaos experiments in production before you've tried them on your laptop."],
qc:[{q:"In the lab, your alarm goes off at every small peak. What do you change?",o:["Turn off the alarm","Alarm on the burn rate over two windows instead of one value","Raise the threshold to 100%","Delete the metric"],a:1,e:"A long and a short window together: important, and still happening."}]},
[["Write a small web service with /metrics, and start Prometheus and Grafana in Docker","Your service under Targets: UP","Metrics"],["Draw rate, error share and p99 from the histogram","Three charts","RED"],["Set an SLO of 99% and an alarm for a burn rate of 14.4","Inactive","SLO, error budget"],["Produce load with <code>hey</code> or <code>k6</code>, let 5% of requests fail","Burn rate 5: no quick alarm","5% ÷ 1% = 5"],["Let 20% fail","Burn rate 20: the alarm goes off","The alarm works"],["Build in a slow function, and make a flame graph with py-spy","A wide block with its name","Profiling"],["Let a client retry 5 times without waiting, and slow the server down for 10 s","The overload stays after the 10 s","Metastable state"],["Add backoff, jitter and a budget, and repeat","It recovers by itself","Protection"],["Delete the database and restore it from a backup, with a stopwatch","Your real RTO","You only know it once you've measured it"],["Write a one-page postmortem, without naming anyone as guilty","Timeline, causes, 3 tasks with owners","Learning from it"]]);
