// ===== EXPERT =====
into("finetune",
anim("=Target tracking, scheduled, predictive, warm pool","Target tracking, scheduled, predictive, warm pool",`
box v 0,0,5.8 Visitors | 1,000 | b | 10
box s 6.2,0,5.8 Servers ready | 2 | t | 10
box t 0,1.3,5.8 Clock | 08:50 | x
box e 6.2,1.3,5.8 What customers see | all fine | t
pod a 0,2.6,2.8 Target tracking | reacts | g
pod b 3.1,2.6,2.8 Scheduled | by the clock | x
pod c 6.2,2.6,2.8 Predictive | learns | x
pod d 9.2,2.6,2.8 Warm pool | stopped, ready | x
note n 0,3.9,12 At 9:00 the sale begins, and ten times as many people come | | x
# Only reacting | At 9:00 they're all there. The metric needs a few minutes, and a new server takes 9 minutes to install itself.
t: 09:03 | r
v: 10,000 | r | 100
e: errors | r
n: | r | | Target tracking is good for waves, not for walls
# You know the time | So set it: minimum 20 servers from 8:45. That's <b>scheduled scaling</b>.
t: 08:45 | t
v: 1,000 | b | 10
a: . | x
b: 08:45 → 20 | t
s: 20 | t | 100
t: 09:03 | t
v: 10,000 | b | 100
e: all fine | t
n: | t | | Known in advance → scheduled
# The same every day | Nobody wants to enter it by hand. <b>Predictive scaling</b> learns from up to two weeks of past data and starts early.
b: . | x
c: daily from 08:40 | t
n: | t | | Repeating pattern → predictive
# Starting quicker | In the <b>warm pool</b>, servers are installed but switched off. Out of 9 minutes comes about one.
c: . | x
d: 10 waiting | t
!s
n: | t | | While stopped you pay only for the disks
# Together | Predictive for the base, target tracking for surprises, a warm pool for speed.
a: surprises | t
c: the base | t
d: speed | t
n: | t | | Read the question: is it known, does it repeat, or does the start take too long?
`),
anim("Who may read my bucket?","Two accounts, two signatures, one key",`
zone a 0,0,4.4,3 Account A | | v
zone b 6.6,0,5.4,3 Account B | | b
disk s 0.4,0.5,2.6 Bucket | reports | v
box k 0.4,1.7,2.6 KMS key | A's own | g
pod r 9,0.5,2.6 Role analyst | | b
box p 9,1.7,2.6 IAM policy | – | x
note n 0,3.3,12 B wants to read reports in A | | x
# First try | Nobody has allowed anything.
r/s 403
n: | r | | Between accounts, silence means no
# A says yes | The <b>bucket policy</b> in A names the role in B. Still no.
s: allows role analyst | v
r/s 403
n: | g | | A's yes alone isn't enough between accounts
# B says yes too | The role needs an <b>IAM policy</b> that allows it. Now both have signed.
p: s3:GetObject reports/* | t
r>s | b
s/r AccessDenied: KMS
n: | g | | Getting closer: now the file opens, but its lock doesn't
# The key must allow it too | The file is encrypted with A's key. The <b>key policy</b> must name B, and B's role needs kms:Decrypt.
k: allows account B | t
p: + kms:Decrypt | t
r>s | b
s>k unlock | g
k>s | g
s>r report.pdf | t
n: | t | | Four yeses: bucket policy, IAM, key policy, IAM for the key
# The trap | With the key <code>aws/s3</code> that AWS manages, this never works: its policy can't be changed.
k: aws/s3 | r
s/r AccessDenied
n: | r | | Sharing encrypted data → customer managed key. In the same account, one yes is enough
`),
anim("Read the question like an architect","Cross out, then choose",`
box q 0,0,12 "A company needs shared storage for Linux servers in three AZs, with the LEAST overhead" | | b
pod a 0,1.4,2.8 EBS | | x
pod b 3.1,1.4,2.8 EFS | | x
pod c 6.2,1.4,2.8 NFS on EC2 | | x
pod d 9.2,1.4,2.8 FSx for Windows | | x
box w 0,2.8,12 Words that decide | – | x
note n 0,4.1,12 Four answers, and at first they all sound possible | | x
# Underline | Three words carry the whole question.
w: shared · Linux · three AZs · LEAST overhead | g
n: | g | | Everything else is decoration
# What doesn't work at all? | An EBS disk belongs to one zone. FSx for Windows speaks SMB for Windows servers.
a: one zone only | r
d: Windows, SMB | r
n: | r | | Two gone. That's how it usually is
# Two would work | An NFS server you build yourself does what's asked. EFS does too.
b: works | t
c: works | g
n: | g | | Now the superlative decides
# The superlative | "LEAST overhead": looking after it yourself loses.
c: patching, backup, failover | r
b: managed, all zones | t
n: | t | | EFS
# A different superlative | With "highest throughput for HPC" it would have been FSx for Lustre. One word, another answer.
w: … for HPC, highest throughput | v
b: . | x
c: . | x
n: | v | | Read the last sentence first. Then the rest
`));

into("design",
anim("=From one EC2 instance to a three-zone design","How a design grows, step by step",`
pod u 0,1.4,1.8 Customers | 100 a day | b
box? e 2.2,0.2,2.2 CloudFront | | g
box? l 2.2,1.4,2.2 ALB | | a
pod s1 5.2,1.4,2 Server | everything on it | t
pod? s2 5.2,2.6,2 Server 2 | zone b | t
disk? d 8,1.4,1.9 RDS | zone a | v
disk? d2 8,2.6,1.9 Standby | zone b | v
disk? p 5.2,0.2,2 S3 | pictures | t
box? c 10.1,1.4,1.8 Cache | | g
note n 0,3.9,12 What's the weakest spot right now? | | x
# One box for everything | Shop, database and pictures on one server. Cheap and simple, and if it fails, everything's gone.
u>s1 | b
n: | r | | Weak spot: everything
# Take the database out | A managed database with a standby in another zone. Now a server may be thrown away.
+d
+d2
s1: only the program | t
s1>d | t
d>d2 | v
n: | g | | Weak spot: the one server
# Two servers and a balancer | In two zones, in an Auto Scaling group. The login sessions mustn't live on the servers.
+l
+s2
u>l | b
l>s1 | t
&l>s2 | t
u: 10,000 a day | b
n: | g | | Weak spot: pictures slow down the servers
# Pictures out of the house | S3 and CloudFront take more than half of the work away.
+p
+e
u>e | b
e>p | g
n: | g | | Weak spot: the same questions to the database, over and over
# A memory | The cache answers what's asked often, and keeps the sessions.
+c
s1>c | g
u: 1 million a day | b
n: | t | | Each step solved one real problem, none was built for show
# And when do you stop? | When the requirements are met. A second Region would double the cost. Does anyone need it?
!d d2 l
n: | t | | The best design is the simplest one that meets all requirements
`),
anim("In a row or side by side","Calculating availability",`
box a 0,0.4,2.6 Balancer | 99.99% | t
box b 3.2,0.4,2.6 Server | 99% | g
disk c 6.4,0.4,2.6 Database | 99.95% | t
box? b2 3.2,1.6,2.6 Server 2 | 99% | g
box r 9.6,0.4,2.3 Together | ? | x
box d 0,2.9,11.9 Down per month (30 days) | ? | x
note n 0,4.2,12 For every request, all three must work | | x
# Multiply | 0.9999 × 0.99 × 0.9995 = 0.9894.
a>b | b
b>c | b
r: 98.94% | r
d: 7.6 hours | r
n: | r | | A chain is always worse than its weakest link
# Where do you start? | The weakest one is the server. Improving the balancer wouldn't help at all.
b: 99% | r
# A second one beside it | Both must fail at the same time: 0.01 × 0.01 = 0.0001. So <b>99.99%</b>.
+b2
b: 99% | t
b2: 99% | t
n: | t | | 1 − (1 − 0.99)² = 0.9999
# Calculate again | 0.9999 × 0.9999 × 0.9995 = 0.9993.
r: 99.93% | t
d: 30 minutes | t
n: | t | | From 7.6 hours to 30 minutes, for the price of one server
# Only if they're independent | Two servers in the <b>same</b> zone fail together. Then the calculation is worth nothing.
b: zone a | r
b2: zone a too | r
n: | r | | Different zones, no shared weak spot, and changes one after another
r: ? | r
d: ? | r
`),
anim("Nothing new in an emergency","Static stability",`
zone a 0,0,3.8,2.6 Zone a | | b
zone b 4.1,0,3.8,2.6 Zone b | | t
zone c 8.2,0,3.8,2.6 Zone c | | v
box a1 0.3,0.5,3.2 Servers | 2 | b | 100
box b1 4.4,0.5,3.2 Servers | 2 | t | 100
box c1 8.5,0.5,3.2 Servers | 2 | v | 100
box m 0,2.9,5.8 Needed | 6 servers | x
box w 6.2,2.9,5.8 Left after a failure | ? | x
note n 0,4.2,12 Six servers are enough for all customers. So two per zone? | | x
# Zone a fails | Four remain, but six are needed. Auto Scaling orders new ones …
a: . | r
a1: 0 | r | 0
w: 4 of 6 | r
b1: overloaded | r
c1: overloaded | r
n: | r | | … at the same moment as thousands of other customers
# Waiting in the worst moment | Starting takes minutes, and maybe there's no room at all in the other zones.
w: 4, waiting for 2 more | r
n: | r | | A plan that needs something new in an emergency is a bet
# Build it in beforehand | Three per zone, so nine. Normally each does only two thirds of the work.
a: . | b
a1: 3 | b | 67
b1: 3 | t | 67
c1: 3 | v | 67
w: ? | x
n: | g | | 6 ÷ 2 remaining zones = 3 per zone
# The zone fails again | Six remain. Nobody has to start anything.
a: . | r
a1: 0 | r | 0
b1: 3 | t | 100
c1: 3 | v | 100
w: 6 of 6 | t
n: | t | | This is called static stability
# The price | 9 instead of 6 servers: 50% more. With only two zones it would be 12, so 100% more.
a: . | b
a1: 3 | b | 67
b1: 3 | t | 67
c1: 3 | v | 67
m: 3 zones: 9, 2 zones: 12 | g
n: | t | | More zones = less reserve. That's why three zones are often cheaper than two
`),
anim("The shop that mustn't lose anything","A complete serverless design under fire",`
pod u 0,0.8,1.8 Customer | | b
box g 2.3,0.8,2 API Gateway | + WAF | a
pod l 4.8,0.8,1.8 Lambda | takes it | t
box q 7.2,0.8,1.8 SQS | 0 | g
pod w 9.8,0.8,2.1 Lambda | works | t
disk d 9.8,2.2,2.1 DynamoDB | orders | v
box x 4.8,2.2,1.8 Bad ones | 0 | x
box p 7,2.2,2.5 Payment provider | outside company | x
note n 0,3.6,12 We disturb this design at every point. What happens? | | x
# A normal order | The customer has the answer after a moment. The rest happens in the background.
u>g order | b
g>l | b
l>q | t
l>u 202, number 17 | t
q>w | g
w>p pay | b
w>d paid | t
n: | t | | Taken in and stored first, worked on later
# The payment provider is down | The worker fails. The orders wait, and no customer notices.
p: down | r
w/p
q: 340 waiting | g
n: | t | | Try again with growing pauses, not in a frenzy
# It's back | If all 340 arrived at once, it would go down again. So a maximum of 10 at a time.
p: outside company | x
w: at most 10 | t
q>w*4 | g
w>p*2 | b
q: 0 | g
n: | t | | Maximum concurrency protects the weaker partner
# An order comes twice | The worker looks first: has 17 already been paid?
q>w 17 again | r
w>d paid already? | v
d>w yes | v
w: skips it | t
n: | t | | The idempotency key also goes to the payment provider
# One order is broken | After 5 tries it's put aside, an alarm sounds, and the others carry on.
w: works | t
q>x broken | r
x: 1, alarm | r
n: | g | | Nothing lost, nothing blocked, nothing paid twice
# A zone fails | API Gateway, Lambda, SQS and DynamoDB run in several zones. Nothing to do for you.
x: 0 | x
!g l q w d
n: | t | | If you can explain every arrow here, you think like an architect
`));

into("lab",
anim("What you build in the lab","And how you break it",`
pod u 0,1.2,1.8 You | curl | b
zone v 2.4,0,9.6,4.2 Your VPC | | b
box l 2.8,1.2,2 ALB | | a
pod s1 5.8,0.5,2.2 Server 1 | zone a | t
pod s2 5.8,1.9,2.2 Server 2 | zone b | t
pod? s3 5.8,0.5,2.2 Server 3 | zone a | t
disk d 9.2,0.5,2.4 RDS | main, zone a | v
disk d2 9.2,1.9,2.4 Standby | zone b | x
box g 2.8,3.05,5.2 Auto Scaling | wants 2 | g
note n 0,4.4,12 First the budget alert. Then you build exactly this | | x
# It works | Call the page a few times: the answer comes from server 1 and server 2 in turn.
$ for i in 1 2 3 4; do curl -s http://my-alb…/ ; done
~ server 1
~ server 2
u>l*2 | b
l>s1 | t
&l>s2 | t
# Break a server | Terminate it in the console, and watch what happens.
s1: terminated | r
-s1
u>l | b
l>s2 | t
n: | t | | The page still answers
# Wait and watch | The group counts and replaces it. After a few minutes the target is "healthy".
g: 1 of 2, start one | r
+s3
g: 2 of 2 | g
l>s3 well? | g
n: | t | | You haven't done anything. That's the point
# Break the database | "Reboot with failover". Count the seconds until writing works again.
d: goes away | r
d2: main, zone b | v
s2>d2 | v
d: standby | x
n: | g | | Multi-AZ, seen with your own eyes
# Clear up | In the opposite order. Last, check the bill the next day.
-s2 s3
-l g
-d d2
n: | g | | Forgotten NAT gateways and Elastic IPs keep costing money
`));

levels([["Beginner",["start","global","iam","vpc","compute","storage","db"]],["Intermediate",["decouple","dr","edge","security","cost","serverless","containers","ops"]],["Advanced",["accounts","hybrid","analytics","deepnet","deepdata","deepevents"]],["Expert",["finetune","design"]],["Practice",["lab"]]]);
