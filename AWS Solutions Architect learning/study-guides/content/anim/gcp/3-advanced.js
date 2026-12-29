// ===== ADVANCED =====
into("ai",
anim("An assistant that looks things up first","RAG in five steps",`
box u 0,1.2,2.4 Employee | "Holiday next year?" | b
box a 3,1.2,2.4 Program | | x
box v 6,0,2.8 Vector search | 20,000 pieces | t
box m 6,2.4,2.8 Gemini | | x
box s 9.6,0,2.2 Documents | rights! | g
note n 0,3.9,11.8 The model has never read your company's rules. So how can it answer? | | x
# In the night | Documents are cut up and turned into numbers.
s>v | g
v: numbers saved | t
n: | g | | Similar meaning, similar numbers. The rights of the source are saved too
# The question | It becomes numbers too, and then the nearest pieces are searched.
u>a | b
a>v | t
v: 4 hits | t
n: | t | | Only pieces this person is allowed to read. Otherwise the assistant tells secrets
# Ask the model | The question plus the four pieces.
a>m | v
m: reads 4 pieces | v
n: | v | | "Answer only from these texts. If it isn't there, say so"
# Answer with a source | The program checks and shows the link.
m>a | t
a>u | t
u: answer + link | t
n: | t | | The person can check it. That builds more trust than a perfect sentence
# A new rule comes | Nobody trains anything.
s: new PDF | g
s>v | g
n: | g | | Tomorrow the assistant knows it. Retraining would take weeks and be out of date at once
`));
into("hybrid",
anim("The excavator hits the line","Two ways with BGP",`
box d 0,1.2,2.4 Data centre | 192.168.0.0/16 | b
box a 3.4,0,3 Interconnect | metric 100 | t
box v 3.4,2.4,3 HA VPN | metric 300 | v
box r 7.4,1.2,2 Cloud Router | | x
box w 10,1.2,1.9 VPC | | x
note n 0,3.9,11.8 Fibre for daily work, and a VPN over the internet as a reserve | | x
# Both ways are known | BGP reports the data centre over both.
d>a | t
&d>v | v
a>r | t
&v>r | v
r: 2 ways | a
n: | a | | The smaller number wins. So everything goes over the fibre
# Normal day | 6 Gbps, 5 ms, always the same.
a: 6 Gbps | t
r>w | t
n: | t | | The router isn't in the data path. It only says where to go
# The fibre is cut | The BGP session goes quiet.
a: down | r
r: way 1 removed | r
n: | r | | With BFD, this is noticed within seconds. Without it, the BGP hold timer decides
# Over the VPN | The second way was already known.
d>v | v
v>r | v
r>w | v
v: 2 Gbps, full | g
n: | g | | It works, but slower. Decide beforehand which systems must wait
# Repaired | BGP reports the fibre again, and everything returns.
a: 6 Gbps | t
d>a | t
v: reserve | v
n: | t | | Test it twice a year: switch the fibre off on purpose
`));
into("security",
anim("A valid login, and still no theft","VPC Service Controls",`
zone p 3.4,0,5,3.4 Perimeter | v
box e 0,0.4,2.6 Employee, office | valid | t
box x 0,2,2.6 Stolen token | abroad | r
box b 4.4,1.2,3 BigQuery | patients | v
box o 9.4,1.2,2.4 Private project | | x
note n 0,3.9,11.8 IAM asks: who are you? That isn't enough if the login has been stolen | | x
# Daily work | From the company's network, with a managed laptop.
e>b | t
b: allowed | t
n: | t | | IAM says yes, and the access level fits too
# The stolen token | Same person, same rights, a different place.
x>b | r
b: refused | r
n: | r | | The perimeter checks where the request comes from. IAM alone would have let it through
# Copying out | A real employee copies the table into a private project.
e>b | g
b>o | r
o: refused | r
n: | r | | The target is outside. Reading is allowed, taking out isn't
# A partner may | An egress rule for exactly one project and one action.
o: partner lab | t
b>o | t
n: | t | | From whom, to where, which service, which method. As narrow as possible
# Never without a dry run | First only log what would be refused.
b: dry run, 2 weeks | g
n: | g | | Otherwise you find out from angry phone calls which jobs you'd forgotten
`));
into("ops",
anim("Error budget: when does the phone ring?","Burn rate instead of CPU",`
box s 0,1.2,2.6 Shop | SLO 99.9% | b
box m 3.4,1.2,2.8 Monitoring | 30 days | g
box a 7.2,0,4.4 Fast burn | 1 h | x
box b 7.2,2.4,4.4 Slow burn | 3 days | x
note n 0,3.9,11.8 99.9% good requests in 30 days. So 0.1% may fail. How long does that last? | | x
# The budget | In minutes of a complete failure.
>>> budget = 30 * 24 * 60 * 0.001
>>> round(budget, 1)
~ 43.2
m: 43 minutes | g
n: | g | | This is what you may "spend" on errors, releases and experiments
# A release goes wrong | 2% of the requests fail.
s: 2% errors | r
s>m | r
>>> rate = 0.02 / 0.001
>>> rate, round(30 / rate, 1)
~ (20.0, 1.5)
n: | r | | 20 times too fast. The month's budget would be gone in a day and a half
# Phone | Burn rate over 14.4 for an hour: get up.
m>a | r
a: 📟 now | r
n: | r | | 14.4 means: 2% of the monthly budget in a single hour
# Quietly bad | 0.15% errors for days. Nobody notices it.
s: 0.15% errors | g
m>b | g
b: ticket, tomorrow | g
a: quiet | x
n: | g | | Slow, but the budget won't last. A ticket is enough, nobody has to wake up
# What doesn't ring | CPU at 95%, and all customers are happy.
s: CPU 95%, 0% errors | t
n: | t | | That's no emergency. It's only a graph for the next planning
`));
into("delivery",
anim("Terraform and the hand in the console","Drift",`
box g 0,1.2,2.6 Git | port 443 | b
box t 3.6,1.2,2.6 Terraform | | x
box s 7.2,0,4.4 State (bucket) | port 443 | v
box r 7.2,2.4,4.4 Real firewall | port 443 | t
note n 0,3.9,11.8 Three truths: what's written down, what was remembered, what exists | | x
# In step | The plan says: no changes.
g>t | b
t>s | v
t>r | t
t: 0 changes | t
n: | t | | All three say the same
# An incident, 23:40 | Somebody opens port 8080 in the console.
r: 443 + 8080 | r
n: | r | | It was even right in this moment. But only one of the three truths knows
# The next plan | Terraform reads the reality and compares.
t>r | g
t: 1 to change | g
n: | g | | ~ allow: 443, 8080 → 443. It would take the port away again
# Decide | Take it into the code, or let it be removed.
g: port 443 + 8080 | b
t: 0 changes | t
s: 443 + 8080 | v
n: | t | | Both are fine. Only not knowing is dangerous
# So that it's noticed | A plan every night, without apply.
$ terraform plan -detailed-exitcode
t: exit code 2 = drift | a
n: | a | | 0: the same, 1: error, 2: difference. A message in the team chat is enough
`));
into("dr",
anim("A region fails: three companies","Cold, warm, hot",`
box c 0,0,3 Cold | nightly backup | b
box w 0,1.4,3 Warm | replica | g
box h 0,2.8,3 Hot | two regions work | t
box c2 4.4,0,7.2 Company A | running | t
box w2 4.4,1.4,7.2 Company B | running | t
box h2 4.4,2.8,7.2 Company C | running | t
note n 0,4.3,11.8 Tuesday, 10:00. A region can't be reached. All three have a plan | | x
# 10:00 | The region is gone.
c2: down | r
w2: down | r
h2: slower for a moment | g
n: | r | | C's load balancer only sends to the healthy region. Nobody does anything
# 10:20 | B has promoted the replica and turned up Cloud Run.
w2: running again | t
h2: running | t
c2: building with Terraform | g
n: | g | | B lost a few seconds of data: the replica was a little behind
# 14:00 | A restores the backup from the night.
c2: running, data from 2 o'clock | g
n: | g | | RTO 4 hours, RPO 8 hours. All orders since 2 o'clock must be entered again
# The bill | What did it cost in the years before?
c2: + 3% per month | t
w2: + 35% per month | g
h2: + 110% per month | r
n: | b | | Example figures. All three can be right. It depends on what an hour of downtime costs
`));
into("cost",
anim("Commit to how much?","The lowest point, not the average",`
box n1 0,0,2.8 Night | 40 $/h | b
box d 0,1.4,2.8 Day | 100 $/h | g
box e 0,2.8,2.8 Evening | 160 $/h | r
box c 4.4,1.4,3 Commitment | 0 $/h | x
box k 8.6,1.4,3 Per day | 2,400 $ | x
note n 0,4.3,11.8 On-demand prices. Each phase lasts 8 hours. A flexible 3-year commitment gives 46% off | | x
# Without | Everything on demand.
>>> hours = [40] * 8 + [100] * 8 + [160] * 8
>>> sum(hours)
~ 2400
n: | x | | The starting point
# Commit to the lowest | Everything up to 40 $/h of list price is discounted.
>>> def day(cover): return sum(cover * 0.54 + max(0, h - cover) for h in hours)
>>> round(day(40), 2)
~ 1958.4
c: covers 40 $/h | t
c>n1 | t
k: 1,958 $ | t
n: | t | | The commitment is used every hour. No risk
# To the middle | Up to 100 $/h.
>>> round(day(100), 2)
~ 1776.0
c: covers 100 $/h | g
c>d | g
k: 1,776 $ | g
n: | g | | Still cheaper, although at night 60 $/h of it is wasted
# To the top | Up to 160 $/h.
>>> round(day(160), 2)
~ 2073.6
c: covers 160 $/h | r
c>e | r
k: 2,074 $ | r
n: | r | | More expensive again. You're paying for the evening all day long
# The right order | First tidy up, then commit.
c: step by step | t
n: | t | | If you make the machines half the size next year, a commitment that's too large keeps costing
`));
