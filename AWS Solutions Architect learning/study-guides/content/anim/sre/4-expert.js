// ===== EXPERT =====
mod("sreinternals","inc",{id:"debug",title:"Finding faults with a method",short:"Troubleshooting",blurb:"Halving instead of guessing, four commands on a slow machine, the fault that's only there sometimes, slow memory leaks and the network's usual suspects.",
lede:"Good troubleshooters don't know more commands. They have a <b>method</b>: look, assume, check, halve. And they write down what they've already ruled out. Here you do it five times, with cases from everyday life.",
tags:["hypothesis","bisect","USE","load average","memory leak","DNS","timeouts"],
analogy:{icon:"🩺",t:"At the doctor's",p:"A good doctor doesn't prescribe an operation at once. They <b>ask</b> (since when?), <b>measure</b> (temperature), have a <b>suspicion</b>, and choose the examination that <b>rules out the most</b>. And first of all, they stop the bleeding."},
remember:["First ask: what has changed, and since when exactly?","Each test should rule out half of the possibilities.","One change at a time. And undo whatever didn't help."],
traps:["Restarting before you've looked. The evidence is gone, and tomorrow it's back.","Believing what fits your suspicion, and overlooking the rest."],
qc:[{q:"A service has been slow since 14:20. What do you look for first?",o:["The newest version of Linux","What changed at about 14:20","The largest log file","A larger machine"],a:1,e:"Deliveries, settings, traffic, certificates, jobs. Most outages have a change close by."},{q:"Load average 40 on 8 cores, but the CPU is only 5% busy. What does that suggest?",o:["Too little CPU","Many processes are waiting for the disk or network storage","The clock is wrong","All is well"],a:1,e:"On Linux, processes waiting uninterruptibly for I/O count in the load as well."}]},`
Hypothesis: A suspicion that you can check.
Bisect: Halve the search area each time.
Load average: How many processes are running or waiting, on average.
I/O wait: Waiting for the disk.
Memory leak: The program takes memory and never gives it back.
OOM killer: Linux ends a process when memory runs out.
Heisenbug: Disappears as soon as you look at it.
Red herring: A false track.`,
{h:"Watch it happen"},
anim("Halve, don't guess","The search as a method",`
box a 0,1.2,2 Phone | | b
box b 2.6,1.2,2 CDN | | x
box c 5.2,1.2,2 Gateway | | x
box d 7.8,1.2,1.8 Shop | | x
box e 10,1.2,1.8 Database | | x
note n 0,2.9,11.8 "The page doesn't load." The fault can be at any of five places | | x
# Guess? | "It must be the database!" An hour later: no, it wasn't.
e: innocent | g
n: | r | | Guessing goes to where you know your way about, not to where the fault is
# In the middle | Ask the gateway directly. Does it answer?
a>c direct | b
c: answers, 80 ms | t
d: fine | t
e: fine | t
n: | t | | One question, and three of the five are ruled out: gateway, shop, database
# Halve again | Now the CDN.
a>b | b
b: 526 | r
n: | r | | 526 (Cloudflare's number): the CDN doesn't accept the gateway's certificate
# Why? | The gateway's certificate, seen from the CDN.
b/c
c: certificate expired at 14:00 | r
$ openssl s_client -connect gw:443 -servername shop.example.com </dev/null | openssl x509 -noout -dates
n: | r | | Direct access had worked because the test program doesn't check the certificate
# How many questions? | With 1,000 possible commits: at most ten.
>>> import math; math.ceil(math.log2(5)), math.ceil(math.log2(1000))
~ (3, 10)
n: | t | | git bisect does exactly that for you: it finds the commit that broke it
`),
anim("60 seconds on a slow machine","USE in practice",`
box c 0,0.2,2.8 CPU | | x
box m 3.2,0.2,2.8 Memory | | x
box d 6.4,0.2,2.8 Disk | | x
box w 9.4,0.2,2.4 Network | | x
box s 0,1.8,11.8 Suspicion | | x
note n 0,3.3,11.8 "The server is slow." You're logged in. What now? | | x
# First a look around | How long has it been running, how much is waiting, what's in the kernel's log?
$ uptime; dmesg -T | tail
~  20:14:03 up 91 days,  load average: 41.20, 38.77, 20.05
s: load 41 with 8 cores | r
n: | r | | The three numbers: 1, 5, 15 minutes. 41 now, 20 before: it's getting worse
# CPU | Is it calculating at all?
c: 6% busy, 38% wa | g
$ vmstat 1 3
~ r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
~ 1 39      0 412032  90112 6021120    0    0   112 98304 4100 6200  4  2 56 38  0
s: 39 are waiting (b), 38% wa | g
n: | g | | r = wants to calculate, b = is waiting for the disk. So the CPU isn't it
# Memory | Swapping? si and so are 0. So no.
m: enough | t
n: | t | | "free" looks small, but the cache can be given back at any time. Look at "available"
# Disk | There it is.
d: 100% busy, 180 ms | r
$ iostat -xz 1 2
~ Device   r/s    w/s   rkB/s   wkB/s  w_await  aqu-sz  %util
~ nvme0n1  4.0  780.0   112.0  98304.0   181.40  141.50  100.0
s: the disk can't keep up | r
n: | r | | 180 ms per write. Normal would be under 1 ms
# Who is it? | One process, with a name.
$ pidstat -d 1 3
~   UID   PID   kB_rd/s   kB_wr/s   Command
~     0  7712      0.00  97210.00   backup.sh
s: the backup, in the middle of the evening | r
w: not even looked at | x
n: | t | | Two minutes. (The outputs here are typical examples.) Move it to the night, and slow it down
`),
anim("Only sometimes, only for some","The intermittent fault",`
box u 0,1.2,2.8 Customers | 3% errors | r
box a 4.8,0,2.8 Server 1 | | b
box b 4.8,1.1,2.8 Server 2 | | b
box c 4.8,2.2,2.8 Server 3 | | b
box q 9.2,1.1,2.6 What do they share? | | x
note n 0,3.7,11.8 3% of the requests fail. When you try it, it always works | | x
# Don't try, count | Sort the failures: by server, time, customer, country, version.
u>a | b
&u>b | b
&u>c | b
>>> from collections import Counter
>>> fails = [("s1", "PT", "ios"), ("s3", "PT", "web"), ("s2", "PT", "ios"), ("s1", "PT", "android"), ("s3", "PT", "ios"), ("s2", "ES", "web")]
>>> [Counter(f[i] for f in fails).most_common(2) for i in range(3)]
~ [[('s1', 2), ('s3', 2)], [('PT', 5), ('ES', 1)], [('ios', 3), ('web', 2)]]
q: nearly all from PT | g
n: | g | | Not the server, not the app. The country! 5 of 6 from Portugal
# But is that unusual? | Are perhaps 80% of all customers from Portugal? Compare with the good ones.
q: PT only 10% of all | r
>>> round((5 / 6) / 0.10, 1)
~ 8.3
n: | t | | 8 times as often as expected. So it's a real lead
# What's different there? | Names with ã and ç. "João" comes to more bytes than letters.
q: "João" | r
>>> len("João"), len("João".encode())
~ (4, 5)
n: | r | | A field for 20 bytes, a check for 20 letters. And only with names that are just long enough
# Now you can make it happen | A test with exactly this name. It fails each time.
u: fails 100% of the time | t
n: | t | | A fault that you can repeat is half solved. Then repair it, and keep the test
`),
anim("Every Thursday, it dies","The slow leak",`
box m 0,1.2,3.4 Memory | 500 MB of 2 GB | t | 25
box p 5,1.2,2.8 Shop | running | t
box r 9.4,1.2,2.4 Ana | | b
note n 0,2.9,11.8 Every Thursday morning, the shop restarts. Nobody knows why | | x
# Look at a week, not at an hour | In one hour, the line looks flat.
m: + 9 MB an hour | g | 40
>>> round((2048 - 500) / 9 / 24, 1)
~ 7.2
n: | g | | It takes about 7 days until it's full. New versions go live on Thursdays: that hid it for a long time
# Full | Linux looks for the largest one and ends it.
m: 2 GB of 2 GB | r | 100
p: killed (137) | r
>>> 137 - 128
~ 9
n: | r | | Code 137 = 128 + signal 9. In Kubernetes: OOMKilled
# "Then restart it every night" | Works. As a plaster, with a ticket and a date.
r: plaster | g
m: 500 MB | g | 25
p: running | t
n: | g | | Honest: it buys time. But without a ticket, it'll still be there in five years
# Two photos | What's in memory at 10? What's there at 12? The difference is the leak.
>>> import tracemalloc; tracemalloc.start()
>>> seen = []; before = tracemalloc.take_snapshot()
>>> for i in range(50_000): seen.append(f"request {i}")
>>> top = tracemalloc.take_snapshot().compare_to(before, "filename")[0]; top.size_diff > 2_000_000
~ True
r: "seen" only ever grows | r
n: | r | | A list in which each request is noted, and never removed. The classic
# Repair | A limit: at most 10,000 entries, the oldest goes out.
m: 520 MB, flat for weeks | t | 26
n: | t | | Nearly all leaks are a cache or a list without a limit
`),
anim("It's always DNS","The network's usual suspects",`
box s 0,1.2,2.4 Shop | | b
box d 4,0,3.6 1 Name found? | | x
box t 4,1,3.6 2 Connection? | | x
box l 4,2,3.6 3 Encryption? | | x
box h 4,3,3.6 4 Answer? | | x
box r 9.4,1.2,2.4 Bank | | t
note n 0,4.4,11.8 "The bank isn't answering." There are four steps on the way. Which one? | | x
# Measure all four | One command shows how long each one takes.
$ curl -so /dev/null -w "dns %{time_namelookup}\\ntcp %{time_connect}\\ntls %{time_appconnect}\\nfirst byte %{time_starttransfer}\\n" https://bank.example/ping
~ dns 5.012
~ tcp 5.024
~ tls 5.061
~ first byte 5.095
d: 5.01 s | r
t: 12 ms | t
l: 37 ms | t
h: 34 ms | t
n: | r | | The numbers add up as they go. Step 1 takes 5 seconds, the rest a few milliseconds. (Example values)
# 5 seconds? | That's exactly how long Linux waits for a DNS answer by default, before it asks again.
d: first question lost | r
n: | r | | Round numbers give the cause away: 5 s DNS, 1 s or 3 s: a lost TCP packet, 30 or 60 s: a time limit somewhere
# If it's step 2 | "Refused" at once: nobody's listening there. Silence: a firewall is swallowing it.
t: refused or timeout? | g
n: | g | | "Refused" is good news: the way is right, only the program is missing
# If it's step 3 | Certificate expired, wrong name, old encryption, or the clock.
l: certificate? clock? | g
n: | g | | Certificates always run out on a holiday. An alarm 21 days before costs nothing
# If it's step 4 | Then the network's innocent. The bank is slow.
h: their fault | g
n: | t | | Now you can call them, with numbers. "Since 14:20, first byte after 9 seconds" is taken seriously
`),
table(["You see","Often behind it","Check"],["exactly 5 s slower","DNS question lost","<code>curl -w</code>, <code>dig</code>"],["exactly 30 or 60 s, then an error","a time limit in between","who has this number in their settings?"],["every hour, every night","job, backup, token expiry","cron, orchestrator, pattern over 7 days"],["only on one server","full disk, old version, clock","compare it with its neighbour"],["since exactly 00:00","date, certificate, quota, licence","what expires?"],["slower and slower, restart helps","leak, full connections","memory and open files over a week"],["exit code 137","ended with signal 9, often memory","<code>dmesg</code>, <code>kubectl describe pod</code>"],["\"no space left\", but the disk has room","inodes used up, or a deleted open file","<code>df -i</code>, <code>lsof +L1</code>"]),
code("The first look at a Linux server","bash",`uptime                          # load: rising or falling?
dmesg -T | tail -20             # kernel: memory, disk, network
vmstat 1 5                      # r = CPU, b = disk, si/so = swapping
mpstat -P ALL 1 3               # one single core at 100%?
pidstat 1 5                     # which process?
iostat -xz 1 3                  # disks: await, %util
free -m                         # look at "available"
sar -n DEV 1 3                  # network throughput
sar -n TCP,ETCP 1 3             # connections, retransmits
ss -s; df -h; df -i             # connections, room, inodes`,"Several of them are in the package sysstat. Install it beforehand, not during the outage."),
cards(["Write along","teal","20:14 suspicion: database. Checked: 4 ms. Ruled out","20:17 suspicion: certificate …","It saves you, and whoever takes over, from doing it twice"],["Stuck?","gold","Explain it to somebody aloud","What would have to be true for this to be possible?","What have I believed without checking it?"],["When to stop looking","red","If a rollback is possible: first roll back","If customers are suffering: first divert traffic","Then look for the cause, in peace"])
);
ask("inc","A call always takes 5.0 seconds longer, about one time in fifty. What do you suspect first?",["The CPU","A lost DNS question that's asked again after 5 s","The keyboard","A full disk"],1,"5 seconds is the usual waiting time of the resolver.");
ask("inc","Why shouldn't you restart a faulty server straight away if there's still time?",["It costs money","The evidence (memory, connections, processes) is then gone","It's forbidden","Restarts never help"],1,"Take one out of the traffic and keep it, restart the others.");

mod("debug","inc",{id:"outages",title:"Real outages, step by step",short:"Real outages",blurb:"GitLab 2017, Amazon S3 2017, Cloudflare 2019, Meta 2021: what happened, and what every team can learn from it.",
lede:"These four companies have published <b>honest reports</b>. All of them have excellent people, and it still happened. Watch how a small thing turns into a large one, and ask yourself in each case: <b>could that happen to us?</b>",
tags:["GitLab","S3","Cloudflare","Meta","postmortem","blast radius"],
analogy:{icon:"✈️",t:"Learning from air accidents",p:"Flying has become so safe because <b>every accident is investigated and published</b>, and everyone else learns from it, even the competition. You needn't have every accident yourself."},
remember:["The trigger is small. What makes it large are missing limits.","Tools for the emergency mustn't depend on what's failing.","Backups, the way back, emergency access: only what has been practised works."],
traps:["\"That could never happen to us.\"","Only repairing the trigger, and not what made it so large."],
qc:[{q:"What do S3 (2017) and Cloudflare (2019) have in common?",o:["A hacker","A change took effect on too much at once, without a limit in between","A power cut","A broken disk"],a:1,e:"One command took away too many servers, one rule went worldwide within seconds. Afterwards, both introduced slower steps and limits."},{q:"Why did Meta have to send people into the data centres in 2021?",o:["To replace disks","Because the network for remote access was also gone","Because of the holidays","To update the clocks"],a:1,e:"Normal access and the emergency network were both down."}]},`
Trigger: What set it off.
Contributing factor: What made it possible or worse. There are always several.
Blast radius: How much is affected.
Break glass: An emergency way in that hardly depends on anything.
Global kill switch: A switch that turns a function off everywhere.
Cell: A small independent part, so that not everything fails at once.`,
{h:"Watch it happen"},
anim("The wrong window","GitLab, 31 January 2017",`
disk p 0,0.2,3.2 Primary | about 300 GB | t
disk s 0,2.1,3.2 Second copy | up to date | t
box b 5,1.2,3 Five safety nets | | x
box r 9.4,1.2,2.4 GitLab.com | works | t
note n 0,3.9,11.8 A late evening. The database is under heavy load | | x
# The copy can't keep up | At about 23:00 UTC, it stops. It has to be built up again.
s: stopped | r
p>s doesn't start | r
n: | r | | The primary had already thrown away the log that the copy still needed. The rebuild hangs
# Clear up first | At about 23:30, somebody wants to empty the copy's folder. But they're on the primary.
p: nearly empty | r
r: down | r
n: | r | | Stopped after a second or two. About 300 GB were already gone. Two windows that look the same, late at night
# The safety nets | The daily backup? Failed for a long time: wrong version. The emails about it? Rejected.
b: one after the other: no | r
n: | r | | Disk snapshots? Not switched on for the databases. Nobody had noticed any of it
# Luck | Six hours earlier, someone had made a copy by hand, for a test.
b: a copy from 17:20 | g
b>p slowly | g
r: down for about 18 h | g
n: | g | | Copying it back took so long because the test system had slow disks
# What was lost | Everything after 17:20: around 5,000 projects, 5,000 comments and 700 accounts (estimated).
r: works again | t
p: state of 17:20 | g
s: built up again | t
n: | t | | The code itself (Git) wasn't affected. And they broadcast the repair live. It earned them respect
# For us | Restore backups automatically. Colour the prompt of production red. One person is responsible for backups.
b: tested every day | t
n: | t | | The report doesn't ask "who?", but "why were backups not checked by anyone?"
`),
anim("One typing mistake, half the internet","Amazon S3, 28 February 2017",`
box a 0,1.2,2.6 Command | | b
box i 4.4,0.2,3 Index | where's what? | t
box l 4.4,2.2,3 Placement | where to? | t
box s 9.2,1.2,2.6 S3, us-east-1 | works | t
note n 0,3.7,11.8 9:37 in the morning (Pacific time). The billing for S3 is slow. Someone's looking into it | | x
# A few servers out | A command from the handbook. One input is wrong.
a: too many servers! | r
a>i | r
&a>l | r
i: too few servers | r
l: too few servers | r
n: | r | | The person was allowed to do it, and followed the handbook. The tool didn't ask "are you sure?"
# Without an index, nothing works | Not reading, not writing, not listing.
s: down | r
n: | r | | And with it a lot of others: starting new EC2 machines, EBS from snapshots, Lambda
# Start again | Both parts have to be started completely. That hadn't been done for years, and S3 had grown enormously.
i: starting, checking … | g
l: waiting for the index | g
n: | g | | It took longer than expected. So: what you've never practised, you can't estimate
# The status page | Said "all green". Its control panel needed S3 itself.
s: status page is stuck too | r
n: | r | | Until 11:37, they had to tell people through Twitter
# Step by step | 12:26 reading, 13:18 index, 13:54 everything.
i: 13:18 | t
l: 13:54 | t
s: works again | t
>>> from datetime import datetime as D
>>> print(D(2017, 2, 28, 13, 54) - D(2017, 2, 28, 9, 37))
~ 4:17:00
n: | t | | A good four hours
# For us | The tool now takes servers away more slowly, and never below the minimum. Status page in several regions.
a: slowly, with a minimum | t
n: | t | | They didn't forbid commands. They gave the tool a limit
`),
anim("One line, worldwide, in seconds","Cloudflare, 2 July 2019",`
box r 0,1.2,2.8 New filter rule | | b
box q 4.4,1.2,3 Distribution | seconds, everywhere | v
box e 9,0.2,2.8 Edge servers | working | t
box k 9,2.2,2.8 Customers | OK | t
note n 0,3.7,11.8 Cloudflare filters attacks for millions of websites. A new rule against an attack is ready | | x
# Checked and merged | 13:31 merged, 13:37 tests green, 13:42 out into the world.
r: tests green | t
r>q | v
n: | g | | Rules were allowed to go everywhere at once, so as to be quick against attacks. No test measured the CPU
# A greedy pattern | In the rule is a regular expression that tries out more and more possibilities.
q>e all at once | r
e: CPU at 100% | r
k: 502 | r
>>> def steps(n, c=0):                      # .*.*=  on n letters without "="
...     for i in range(n + 1):
...         for j in range(i, n + 1): c += 1
...     return c
>>> [steps(n) for n in (10, 100, 1000)]
~ [66, 5151, 501501]
n: | r | | 10 times as long, about 100 times the work: backtracking. Their report explains it in detail
# Three minutes later | The alarm. But your own login runs over the same servers.
k: 502, admin pages too | r
n: | r | | The way round it existed, but hardly anyone had practised it. Some had lost their access
# The big switch | 14:07: switch the filter off everywhere. 14:09: everything's normal again.
e: filter off, working | g
k: OK | t
>>> (14 * 60 + 9) - (13 * 60 + 42)
~ 27
n: | g | | 27 minutes. Without the switch, it would have taken far longer. 14:52: filter on again
# For us | Rules in steps like code. Measure the time in tests. A different pattern engine that can't explode.
q: 1 place, then more | t
r: time measured in the test | t
n: | t | | And: practise the emergency way in, and make sure it doesn't lead through your own product
`),
anim("Locked out of your own house","Meta, 4 October 2021",`
box c 0,1.2,2.8 Maintenance | | b
box b 4.2,1.2,3 Backbone | connects everything | t
box d 8.8,0.2,3 DNS servers | | t
box w 8.8,2.2,3 Facebook, WhatsApp | | t
note n 0,3.7,11.8 Between the data centres is a network of their own. Maintenance is planned: how much room is left on it? | | x
# The command | It was only meant to measure. But it switched off all the connections.
c>b | r
b: all cut | r
n: | r | | A checking program should have stopped that. It had a bug itself
# DNS pulls out | "If I can't reach the data centres, I'd better not advertise myself." A good idea for ONE broken place.
b/d
d: withdraws its routes (BGP) | r
n: | r | | All of them did it at the same moment. The servers were running, but nobody on the internet found the way there
# Everything's gone | Without a name, no address. Without an address, no Facebook.
w: can't be found | r
n: | r | | The phone apps went on asking again and again
# And the repair tools? | Need the same network and the same DNS.
c: no remote access | r
n: | r | | The emergency network was down as well. So people had to drive there, and get through the strict security at the doors
# Slowly up again | Not everything at once: power use had fallen by tens of megawatts.
b: connected again | t
d: back again | t
w: step by step | g
n: | t | | They had practised such surges in "storm drills". But never the loss of the whole backbone
# For us | What do we need in order to repair? Does it still work when everything's down?
c: emergency way in, practised | t
w: working | t
n: | t | | Write down your list: login, chat, DNS, passwords, building. What depends on yourselves?
`),
table(["","GitLab 2017","S3 2017","Cloudflare 2019","Meta 2021"],["Trigger","deleted on the wrong server","wrong input in a command","filter rule with an expensive pattern","maintenance command"],["Made large by","backups that didn't work","a tool without a minimum","worldwide at once","one common backbone"],["Hard to repair because","slow disks, only a copy by luck","restart never practised at this size","own login affected","remote access gone too"],["How long","about 18 hours","a good 4 hours","27 minutes","not stated in the report"],["Changed","restore tests, hourly snapshots","slower removal, limits, cells","steps, CPU protection, other regex engine","practise the loss of the backbone"]),
cards(["Questions for your team","teal","Which command could take away too much?","What goes worldwide at once?","When did we last restore a backup?","How do we get in if our login is down?"],["What nearly all of them have in common","gold","It began with a change or maintenance","A safety net existed, but was broken","The tools for the repair were affected as well"],["Read them yourself","blue","about.gitlab.com, \"Postmortem of database outage of January 31\"","aws.amazon.com/message/41926","blog.cloudflare.com, \"Details of the Cloudflare outage on July 2, 2019\"","engineering.fb.com, \"More details about the October 4 outage\""])
);
ask("inc","Which measure would have limited the damage in the Cloudflare case the most?",["More servers","Letting the rule go live in stages first","A new logo","More log lines"],1,"One place would have been at 100%, not all of them.");
ask("inc","What's the lesson from the S3 status page?",["Status pages are no use","It mustn't depend on the system whose state it shows","It has to be green","Only use Twitter"],1,"Otherwise it fails exactly when it's needed.");

mod("outages","cap",{id:"sreinterview",title:"The job: teams, interview and first 90 days",short:"Job & interview",blurb:"Where SRE sits in the company, what's asked in interviews, a design task with numbers, and how to begin in a new team.",
lede:"SRE isn't the same everywhere: here a team of its own, there one person in each team, elsewhere simply \"DevOps\" with another name. But the questions in the interview are surprisingly similar. Here you go through the four most frequent ones.",
tags:["embedded","platform team","interview","system design","first 90 days"],
analogy:{icon:"🚒",t:"Fire service and fire protection",p:"You can hire firefighters who <b>put out fires</b>. Or people who check buildings, plan escape routes and hold drills, so that it <b>hardly ever burns</b>. Good SRE teams do both, but the second takes up more than half of their time."},
remember:["In the interview, think aloud. The way counts more than the answer.","First stop the damage, then look for the cause. In every story.","Begin with one service and one SLO, not with a programme for the whole company."],
traps:["Becoming the team that everyone throws their operations at.","Introducing tools before anyone has said what \"good\" is."],
qc:[{q:"\"The website is slow. What do you do?\" How do you begin?",o:["Restart everything","Ask: since when, for whom, how slow? And what has changed?","Order a larger server","Install Kubernetes"],a:1,e:"Narrow it down first. That's exactly what they want to see."},{q:"A team hands its unstable service over to SRE. What's a good answer?",o:["Yes, always","Only if it meets the agreed conditions. And it can be handed back","No, never","Only on weekdays"],a:1,e:"A readiness review, an SLO, and a limit for toil. Otherwise SRE drowns."}]},`
Embedded SRE: Sits in a product team and helps there.
Central SRE team: Looks after the most important services together.
Platform team: Builds tools for all the teams.
Error budget policy: What happens when the budget is used up. In writing.
On-call rotation: Who has to be available when.
Shadowing: Going along with somebody's on-call duty before you're on your own.`,
{h:"Watch it happen"},
anim("What happens when you type in an address?","The classic question",`
box a 0,0.2,2.6 1 Name | DNS | x
box b 3.1,0.2,2.6 2 Way | TCP or QUIC | x
box c 6.2,0.2,2.6 3 Encryption | TLS | x
box d 9.2,0.2,2.6 4 Request | HTTP | x
box e 0,1.8,2.6 5 Load balancer | | x
box f 3.1,1.8,2.6 6 Program | | x
box g 6.2,1.8,2.6 7 Database | | x
box h 9.2,1.8,2.6 8 Picture | | x
note n 0,3.3,11.8 They don't want to know everything. They want to see where you can go into depth | | x
# The overview first | One sentence for each step, in one minute.
a: name into address | b
b: say hello | b
c: check the certificate | b
d: GET / | b
e: choose a server | b
f: calculate | b
g: fetch data | b
h: draw it | b
n: | b | | Then ask: "Where should I go deeper?" It shows that you've got the whole picture
# Then one step down to the ground | Choose the one you know best.
a: cache, resolver, root, TTL | t
n: | t | | "The browser looks in its cache, then the operating system, then the resolver asks …" until they stop you
# And what can break? | For each step, one fault that you know. That's the SRE part.
a: old entry | r
c: expired | r
e: black hole | r
g: pool full | r
n: | r | | "And I'd notice it by …" That's where you stand out from the others
# If you don't know something | Say so, and say how you'd find out.
f: "I don't know, I'd …" | g
n: | t | | Making something up is the worst answer. In real life, it costs hours at night
`),
anim("\"Make it 99.95%\"","A design task with numbers",`
box u 0,1.2,2 Customers | 2,000/s | b
box l 2.8,1.2,2.2 Load balancer | 99.99% | x
box a 5.8,1.2,2.4 Shop | 1 × 99.5% | x
disk d 9,1.2,2.8 Database | 1 × 99.8% | x
box r 0,2.6,11.8 All together | | x
note n 0,4.1,11.8 "Design a checkout with 99.95%. Two thousand requests a second." | | x
# First: what is it now? | Three in a row. Multiply.
>>> round(0.9999 * 0.995 * 0.998 * 100, 2)
~ 99.29
r: 99.29% | r
a: 1 × 99.5% | r
n: | r | | 99.95% allows 21.6 minutes a month. This here fails for five hours
# The weakest first | Three copies of the shop, two are enough.
a: 3 in 3 zones | t
>>> p = 0.995; shop = p**3 + 3 * p**2 * (1 - p); round(shop * 100, 3)
~ 99.993
r: 99.78% | g
n: | t | | Provided that they really fail independently of one another
# Then the database | A second one in another zone, and a switch within 30 seconds.
d: 2, takes over in 30 s | t
>>> round(0.9999 * shop * 0.9999 * 100, 3)
~ 99.973
r: 99.97% | t
n: | t | | Assumed: 99.99% for the pair. Say aloud what you're assuming
# How many machines? | 2,000 a second, 150 per machine, one zone may fail.
a: 21: 7 per zone | t
>>> import math; z = math.ceil(2000 / 150 / 2); z, z * 3
~ (7, 21)
n: | t | | Calculate so that two zones can carry it alone
# And the rest? | Most outages come from changes. So canary, flags, a way back.
r: 99.97% on paper | g
n: | g | | "On paper, it's enough. In reality, releases decide it, so I'd put my effort there." A strong ending
`),
anim("\"Tell me about an outage\"","Your own story",`
box a 0,0.2,3.6 1 Situation | | x
box b 4.1,0.2,3.6 2 My part | | x
box c 8.2,0.2,3.6 3 Decision | | x
box d 0,1.8,3.6 4 Result | | x
box e 4.1,1.8,3.6 5 What we changed | | x
note n 0,3.3,11.8 This question always comes. Prepare it, but don't learn it by heart | | x
# Short and with numbers | Who was affected, how badly, for how long?
a: 8% of orders, 40 min | b
n: | b | | Two sentences. They needn't understand your whole system
# What did YOU do? | Not "we". They'd like to get to know you.
b: led it, first rolled back | t
n: | t | | Honest is all right: "I'd taken the wrong lead at first, for ten minutes"
# One difficult decision | Roll back and lose data? Or go on looking?
c: rolled back at minute 12 | g
n: | g | | What did you weigh up? That's what they really want to hear
# The end | Numbers again. And what's different today.
d: back after 40 min | t
e: canary, new alarm | t
n: | t | | If nothing was changed afterwards, take a different story
# No outage of your own yet? | Then break something yourself: the lab at the end of this guide is made for that.
a: my own lab | v
n: | v | | "I filled up the disk in my cluster on purpose, and this is what I learned." That counts, too
`),
anim("The first 90 days","Where do I begin?",`
box a 0,0.2,3.6 Weeks 1 to 4 | | x
box b 4.1,0.2,3.6 Weeks 5 to 8 | | x
box c 8.2,0.2,3.6 Weeks 9 to 13 | | x
box z 0,1.8,11.8 Alarms per week | 140 | r
note n 0,3.3,11.8 New team, 60 services, 140 alarms a week, and everyone wants something from you | | x
# Listen | Go along on call. Read the last ten postmortems. Ask: what hurts the most?
a: listen, go along | b
n: | b | | Don't suggest anything in the first two weeks. But write everything down that surprises you
# One quick win | The three noisiest alarms make up 60%. Repair them or delete them.
b: 3 alarms | t
z: 55 | g
>>> alarms = {"cpu high": 48, "disk 80%": 22, "pod restarted": 15, "all the others": 55}
>>> round(sum(list(alarms.values())[:3]) / sum(alarms.values()) * 100)
~ 61
n: | t | | Everyone notices that immediately. It earns you trust for the more difficult things
# One service, one SLO | The most important one, together with its team and the product side.
c: checkout: 99.9% | t
n: | t | | One that's lived is worth more than sixty in a table
# Then it's your turn to be on call | With a runbook that you wrote yourself while going along.
z: 20 | t
n: | t | | If the runbook is enough for you, it's enough for the next one, too
# What you've learned, you pass on | A short talk: before and after, with numbers.
!c
n: | t | | That's how the second team comes to you by itself
`),
table(["Question","What they want to see"],["\"The site is slow\"","narrowing down, metrics, one change at a time"],["\"What's the difference between SLO and SLA?\"","one sentence each, and an example"],["\"How do you alert?\"","symptoms, burn rate, no false alarms"],["\"Write a script that …\" (log analysis, retry)","clean, with error handling and limits"],["\"Design a …\"","questions, numbers, failure cases"],["\"A colleague made a mistake\"","no blame, look at the system"],["\"When did you say no?\"","a reason, an alternative, a good tone"],["Linux: processes, memory, network","commands that you've really used"]),
cards(["How SRE can sit in a company","teal","<b>Central</b>: strong, but far from the product","<b>Embedded</b>: close, but often lonely","<b>Platform</b>: helps everybody, but needs time to build","Many begin with a small platform team"],["Healthy on call","gold","At least 6 to 8 people, or two time zones","At most two incidents per shift, as a rule of thumb at Google","Money or time off for it","Whoever builds it is also on call for it"],["What to read","blue","Google's \"Site Reliability Engineering\" and \"The Site Reliability Workbook\" (free at sre.google)","The published postmortems of the module before","The guides Linux, Networking and Kubernetes in this library"])
);
ask("slo","Four services in a row have 99.9% each. Can you promise the customer 99.9%?",["Yes","No, together it's about 99.6%","Only at night","Yes, with an SLA"],1,"0.999 to the power of 4 = 0.996.");
ask("cap","A new SRE gets 140 alarms a week. What's the best first step?",["More people on call","Find the noisiest few and repair or delete them","Switch all of them off","A new tool"],1,"Usually a few rules cause most of the noise.");

into("handson",
anim("Your lab in the evening","Break it, see it, repair it",`
box s 0,1.2,2.8 Shop | your program | b
box p 4.2,1.2,2.6 Prometheus | | x
box g 8.2,0.2,3.4 Dashboard | | x
box a 8.2,2.2,3.4 Alarm | | x
note n 0,3.7,11.8 One laptop, Docker, two hours. More isn't needed | | x
# Make it visible | The shop shows its counters, Prometheus fetches them.
p>s | t
p>g | t
g: 3 charts | t
p: every 5 s | t
n: | t | | First let it run for ten minutes. What does "normal" look like?
# Set a target | 99% under 300 ms. And an alarm for burning too fast.
p>a | t
a: burn rate > 14.4 | t
n: | t | | Write down beforehand: which fault should set off the alarm, and which shouldn't?
# Break it | Every fifth request fails. Watch the chart, and look at the clock.
s: 20% errors | r
g: goes up | r
a: rings | r
>>> round(0.2 / 0.01, 1)
~ 20.0
n: | r | | Burn rate 20. How long did it take until it rang?
# Repair it | Go back. When does the alarm go quiet again?
s: 0% errors | t
g: falls | t
a: quiet | t
n: | t | | Then write a real postmortem about it, one page. Yes, really: that's the exercise
# The next evenings | Slow database. Full disk. A server gone. Certificate expired.
s: something new every week | v
n: | v | | After ten evenings, you've seen more than some people do in a year
`),
anim("Building an SLO monitor in ten lines","Calculate it yourself",`
box l 0,1.2,2.8 Log | one hour | b
box c 4.4,1.2,2.8 Count | | x
box b 8.8,1.2,3 Budget | | x
note n 0,2.9,11.8 Without any tools: from log lines to a decision. Type it along | | x
# Invent some data | 100 requests a minute, for an hour. In minutes 40 to 49, something's broken.
l: 60 minutes | b
>>> import random; random.seed(1)
>>> log = [(m, random.random() < (0.3 if 40 <= m < 50 else 0.002)) for m in range(60) for _ in range(100)]
>>> len(log), sum(bad for _, bad in log)
~ (6000, 292)
l: 6,000 lines | b
n: | b | | Each line: the minute, and whether it went wrong
# The SLI | The share of good ones.
l>c | t
>>> sli = 1 - sum(bad for _, bad in log) / len(log); f"{sli:.2%}"
~ '95.13%'
c: SLI | t
n: | t | | The target is 99.5%
# The burn rate over time | For each ten minutes: errors ÷ allowed errors.
>>> def burn(a, b): w = [bad for m, bad in log if a <= m < b]; return round(sum(w) / len(w) / 0.005, 1)
>>> [burn(m, m + 10) for m in range(0, 60, 10)]
~ [0.2, 0.4, 0.2, 0.4, 56.8, 0.4]
c: burn rate per 10 min | v
n: | r | | You can see the fault at a glance
# The alarm | When would it have rung? Look at every minute.
>>> next(m for m in range(5, 60) if burn(m - 5, m) > 14.4)
~ 42
c>b | r
b: alarm after 2 minutes | r
n: | t | | The number is the minute. The fault began in minute 40
# Decide | How much of the budget for 30 days did this hour cost?
>>> round(sum(bad for _, bad in log) / (0.005 * 100 * 60 * 24 * 30) * 100, 1)
~ 1.4
b: 1.4% of the month | t
n: | t | | Percent of the monthly budget. That's an SLO system. The rest is only convenience
`));

levels([["Beginner",["zero","slo","metrics","promql","logstraces"]],["Intermediate",["alerting","incidents","resilience","capacity","releases","onk8s"]],["Advanced",["deepobs","metastable","dr","sreinternals"]],["Expert",["debug","outages","sreinterview"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[1]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
