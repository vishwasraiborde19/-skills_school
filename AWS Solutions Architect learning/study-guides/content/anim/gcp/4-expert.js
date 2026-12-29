// ===== EXPERT =====
into("gcpinternals",
anim("Commit wait: Spanner waits for the clock","Why two people never see different orders of events",`
box l 0,0.2,3.2 Leader | zone a | a
box t 4.4,0.2,3 TrueTime | | x
box r 8.6,0.2,3.2 Replicas b, c | | x
box c 0,2,3.2 Client 1 | pays 50 € | b
box d 8.6,2,3.2 Client 2 | reads the balance | v
note n 0,3.7,11.8 No clock in the world is exact. How do you order events correctly in spite of that? | | x
# Lock | The leader takes the write lock on the row.
c>l | b
l: row locked | a
n: | a | | Two want the same row? The younger one waits, or an older one ends it (wound-wait). So there's no deadlock
# What time is it? | TrueTime doesn't answer with a time, but with an interval.
l>t | g
t: 10:00:00.002 ± 0.003 | g
>>> earliest, latest = 2 - 3, 2 + 3
>>> earliest, latest
~ (-1, 5)
n: | g | | Example: the true time is certainly between −1 and 5 milliseconds. The timestamp becomes 5
# Majority | The change goes to the replicas.
l>r | v
r: 2 of 3 saved | v
n: | v | | As soon as the majority has it on safe storage, it's decided
# Wait | Until even the slowest clock is past 5.
l: waits until earliest > 5 | r
t: earliest = 6 | g
n: | r | | A few milliseconds, mostly at the same time as the copying
# Answer | Only now does client 1 hear "done".
l>c | t
c: committed at 5 | t
n: | t | | Whoever starts after this gets a larger timestamp. Guaranteed, everywhere
# Client 2 reads | Somewhere else, without a lock.
d>r | t
d: sees the payment | t
n: | t | | That's called external consistency. Reads take a timestamp, not a lock, so they don't hold anyone up
`),
anim("Bigtable: the hot row key","And why more nodes don't help",`
box w 0,1.4,2.6 1,000 devices | write | b
box a 4,0,3 Node 1 | tablet a–f | t
box b 4,1.4,3 Node 2 | tablet g–p | t
box c 4,2.8,3 Node 3 | tablet q–z | t
box s 8.8,1.4,3 Colossus | SSTables, log | v
note n 0,4.3,11.8 Rows are sorted by their key. Each tablet, a range of keys, belongs to one node | | x
# Key: the time | 20261227T1015#device42. All new rows are at the end.
w>c | r
c: 100% | r
a: idle | x
b: idle | x
n: | r | | The newest time is always the largest key, so it's always the same tablet
# Add nodes | Bigtable splits the tablet. But only one half gets new rows.
b: idle, gets the old half | x
c: 100% | r
n: | r | | 12 nodes, and one is working. The CPU of the hottest node is the metric that shows it
# Turn the key round | device42#20261227T1015
w>a | t
&w>b | t
&w>c | t
a: 33% | t
b: 33% | t
c: 33% | t
n: | t | | Different devices, different tablets. And "the last hour of device 42" is still one short range
# A node fails | The data isn't on the node.
b: down | r
a: a–p | g
a>s | v
n: | g | | Only the assignment changes. The files in Colossus stay where they are, and nothing is lost
# Writing in detail | First the shared log, then memory, later a file.
a>s | v
s: log → SSTable | v
n: | v | | SSTables are never changed. Now and then, several are merged into one, and deleted rows disappear for good
`),
anim("Two splits, one transaction","Two-phase commit in Spanner",`
box c 0,1.4,2.6 Client | order + stock | b
box k 4,0,3.6 Split 7: coordinator | key 2000 | a
box p 4,2.8,3.6 Split 8: participant | key 3000 | v
box r 9,0,2.8 Replicas of 7 | | x
box q 9,2.8,2.8 Replicas of 8 | | x
note n 0,4.3,11.8 The order lies in one split, the stock in another. Both or nothing | | x
# Who leads? | One of the splits involved becomes the coordinator.
c>k | b
c>p | b
k: coordinator | a
n: | b | | The other splits are participants. The work is done by their leaders
# Phase 1: prepare | Each one takes its locks and saves this in its Paxos log.
p>q | v
p: locked, saved | v
k: locked | a
n: | v | | Because it's in the log, a promise survives the failure of a machine
# All ready? | The participants report to the coordinator.
p>k | t
k: all yes → commit | t
n: | t | | A single "no" and everything is called off
# Phase 2: decide | The coordinator chooses the timestamp and saves the decision.
k>r | t
r: decision saved | t
k>p | t
p: applies | t
n: | t | | From here on it's committed, even if the coordinator fails now
# The price | More messages than with one split.
c: ✓, a few ms more | g
n: | g | | What's often changed together belongs together: interleaved tables keep parent and child rows in the same split
`));
into("cases",
anim("EHR Healthcare: from a sentence to a drawing","Read, mark, choose",`
box t 0,1.2,3.4 The text | | b
box r 4.4,1.2,3 Requirement | | g
box s 8.4,1.2,3.4 Building block | | t
note n 0,2.9,11.8 Not "which products do I know?", but "which sentence demands what?" | | x
# Sentence 1 | Customer systems must be available at least 99.9%.
t: 99.9% for customers | b
t>r | g
r: failure of a zone | g
r>s | t
s: regional GKE, SQL HA | t
n: | t | | 99.9% doesn't force you into two regions. Lower latency for all customers might
# Sentence 2 | Old interfaces to insurers aren't moved in the next few years.
t: interfaces stay | b
r: hybrid, long-term | g
s: Interconnect + VPN | t
n: | g | | Every answer that begins with "migrate the interfaces" is out
# Sentence 3 | Alerts come by e-mail and are often ignored.
t: alerts ignored | b
r: fewer, better alerts | g
s: SLO, on-call channel | t
n: | t | | "More alerts" would be exactly wrong
# Sentence 4 | Users are in Microsoft Active Directory.
t: Active Directory | b
r: one login for all | g
s: Directory Sync, SSO | t
n: | t | | Not a new password for everybody, and no copy of the directory by hand
# Sentence 5 | Take on new insurers quickly.
t: new insurers | b
r: a standard way in | g
s: Apigee, Pub/Sub, Dataflow | t
n: | t | | One pattern that's repeated, instead of a separate project per insurer
`),
anim("Cymbal: AI writes, a person decides","Catalogue enrichment with approval",`
box l 0,0.2,2.6 Supplier data | texts, pictures | b
box g 3.4,0.2,2.6 Gemini | | x
box q 6.8,0.2,2.2 Queue | | x
box m 9.8,0.2,2 Staff | | x
box c 3.4,2.2,2.6 Catalogue | live | t
box b 6.8,2.2,2.2 BigQuery | | x
note n 0,3.9,11.8 Hundreds of thousands of products, bad descriptions. AI should help, but nothing wrong may go live | | x
# Suggest | The model derives attributes and a text from the supplier's data.
l>g | b
g: "waterproof, size 42" | v
n: | v | | With the fixed list of categories in the prompt. Otherwise it invents new ones
# Set aside | The suggestion doesn't go into the shop, but into a queue.
g>q | g
q: 120 suggestions | g
n: | g | | Together with a confidence and the source. Uncertain ones first
# A person looks | Approve, change, reject.
q>m | b
m: 1 rejected | r
m: 118 ✓, 1 changed | t
n: | t | | This interface is explicitly demanded in the case: human-in-the-loop
# Live | Only what's been approved gets into the catalogue.
q>c | t
c: 119 new texts | t
n: | t | | With a version, so that a mistake can be taken back
# Learn from it | Every correction is saved.
q>b | v
b: what was changed? | v
n: | v | | That becomes the test set for the next prompt or model. And a number for management: rate of approval
`),
anim("KnightMotives: the car in the tunnel","Data without a reliable connection",`
box k 0,1.2,2.6 Car | 200 values per second | b
box p 3.6,1.2,2.4 Pub/Sub | | x
box d 6.8,1.2,2.2 Dataflow | | x
box t 9.6,0,2.2 Bigtable | per car | t
box q 9.6,2.4,2.2 BigQuery | all cars | v
note n 0,3.9,11.8 The case names bad connections in rural areas, and EU data protection. What does that mean for the design? | | x
# Good connection | Values go out bundled.
k>p | b
p>d | a
d>t | t
&d>q | v
n: | t | | Bigtable: the last hour of this one car. BigQuery: questions about all of them
# Tunnel | No signal. The car keeps collecting.
k: 12 minutes stored | g
n: | g | | Local memory with a limit. If it's full, less important values go first
# Back again | Everything comes at once, and late.
k>p | g
p: 144,000 values | g
>>> 200 * 60 * 12
~ 144000
n: | g | | Pub/Sub takes the rush. The car's own time is in every message, not only the time of arrival
# Late data | Dataflow sorts by the time it happened.
p>d | g
d: window 10:00–10:05 | g
d>q | t
n: | t | | With "allowed lateness", the window is corrected later. Doubles are recognised by the message number
# Europe | What may be sold, and where may it lie?
q: EU, without names | r
n: | r | | Location in the EU by organization policy, the vehicle number replaced, partners only see approved views
`));
into("design",
anim("Four answers, one is right","How to cross out",`
box q 0,1.4,3 Question | | b
box a 4.2,0,7.6 A: Cloud SQL with a read replica in the USA | | x
box b 4.2,1.1,7.6 B: Spanner, multi-region | | x
box c 4.2,2.2,7.6 C: Bigtable with two clusters | | x
box d 4.2,3.3,7.6 D: PostgreSQL on VMs in two regions | | x
note n 0,4.7,11.8 Bookings in Europe and the USA, SQL, never sell a seat twice, as little operating work as possible | | x
# Mark the words | What's demanded?
q: SQL · strict · two continents | g
n: | g | | Four requirements: SQL, strongly consistent, writes in both continents, little work
# C is out | No SQL joins, and copies between clusters lag behind.
c: not relational | r
n: | r | | One requirement broken is enough. Don't discuss, cross out
# D is out | It could be built.
d: a lot of work | r
n: | r | | "Possible" isn't "right". You'd be running replication, failover and patches yourself
# A or B? | A replica can only be read.
a: writes only in Europe | r
n: | r | | And it's a little behind. The same seat could be shown as free twice
# B remains | Fulfils all four.
b: ✓ | t
n: | t | | The price is higher. But costs weren't mentioned in the question. If they had been, you'd have to think again
`),
anim("10 o'clock: ticket sales begin","The design under load",`
box u 0,1.2,2.4 Fans | 9:59 | b
box w 3,1.2,2.4 Waiting room | | x
box r 6,1.2,2.4 Cloud Run | 2 instances | t
box s 9.2,0,2.6 Spanner | 3 nodes | v
box p 9.2,2.4,2.6 Pub/Sub | | x
note n 0,3.9,11.8 30,000 seats, 400,000 people, one minute. Where does it break first? | | x
# 9:55 | Prepare: nothing should start from zero.
r: 100 instances | t
s: 10 nodes | v
n: | t | | Minimum instances and nodes are turned up by a timetable. Autoscaling is too slow for a known second
# 10:00 | Everybody presses at the same time.
u: 400,000 | r
u>w | g
w: numbers handed out | g
n: | g | | Cloud Armor holds back bots. The waiting room lets through as many as the back can take
# Reserve a seat | A short transaction per seat.
w>r | t
r>s | v
s: seat 14F: reserved, 8 min | v
n: | v | | Row A1 isn't a hotspot: the key is the event plus the seat, scattered
# Everything else later | Ticket, e-mail, statistics.
r>p | a
p: 30,000 orders | a
n: | a | | Whatever the customer needn't wait for goes into the topic. The payment partner gets it at his speed
# 10:09 | Sold out. Everything back down.
r: 2 instances | t
s: 3 nodes | v
u: sold out | x
n: | t | | The load test had shown it a week before: without a waiting room, the payment partner would have given up first
`));
into("services",
anim("Look up instead of learning by heart","From a sentence to a service",`
box f 0,1.2,3 Task | | b
box s 4.2,1.2,3.4 Search | | g
box k 8.8,1.2,3 Service card | | t
note n 0,2.9,11.8 95 services. How do you find the right one in ten seconds? | | x
# By the AWS name | You know SQS and Step Functions.
f: "SQS" | b
f>s | g
s: 2 hits | g
s>k | t
k: Pub/Sub, Cloud Tasks | t
n: | t | | Each card names the AWS counterpart. It's a bridge, not a translation
# By the task | "Something every night at 2 o'clock."
f: "cron" | b
s: 2 hits | g
k: Cloud Scheduler | t
n: | t | | The cards contain everyday words too
# Then the trap | The sentence that decides in the exam.
k: at least once! | r
n: | r | | So the job may be started twice. It must cope with that
# Then do it | Path and command are on the card.
$ gcloud scheduler jobs list --location=europe-west3
k: ☰ → Cloud Scheduler | t
n: | t | | Read, look, type. In this order it stays
`));
into("handson",
anim("What you'll build in the lab","An order travels to BigQuery",`
box y 0,1.2,2.2 You | curl | b
box r 3,1.2,2.4 Cloud Run | shop | t
box t 6.2,1.2,2.4 Pub/Sub | orders | a
box b 9.4,1.2,2.4 BigQuery | shop.orders | v
box m 3,2.8,2.4 Logs | | x
note n 0,4.2,11.8 Eleven steps, about an hour. At the end, everything is gone again | | x
# An order | You call the URL of your service.
y>r | b
r: POST /order | b
n: | b | | From source code with a single command: Cloud Build makes the image, Artifact Registry keeps it
# Report | The program publishes a message.
r>t | a
t: 1 message | a
n: | a | | With its own service account, which may do nothing but publish to this topic
# Into the warehouse | The BigQuery subscription writes the row.
t>b | v
b: 1 row | v
n: | v | | Without a program of yours. The first error is usually a missing right of the service agent
# Look | What's in the log?
r>m | g
m: 200, 84 ms | g
n: | g | | Every line that your program prints is a log entry
# Tidy up | Delete the project.
$ gcloud projects delete PROJECT_ID
r: – | x
t: – | x
b: – | x
n: | t | | Nothing left that could cost anything. Look at the bill again the next day
`));

levels([["Beginner",["zero","hierarchy","iam"]],["Intermediate",["vpc","lb","compute","gke","serverless","storage","db","events","analytics"]],["Advanced",["ai","hybrid","security","ops","delivery","dr","cost"]],["Expert",["gcpinternals","cases","design"]],["Practice",["services","handson"]]]);
{const G=window.GUIDE,o=G.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=G.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[1]=[String(n),"step-by-step animations, one or more per topic"];F.push([String(G.svc),"services with diagram, console path and command"]);
o.lede+=" It takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
