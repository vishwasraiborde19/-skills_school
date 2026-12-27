// ===== INTERMEDIATE =====
into("decouple",
anim("The kitchen is on fire","Why a queue saves orders",`
pod s 0,1,2.2 Shop | takes orders | b
box? q 4.6,1,2.8 SQS queue | 0 orders | g | 0
pod w 9.6,1,2.3 Warehouse | works | t
box l 4.6,2.2,2.8 Lost orders | 0 | x
note n 0,3.5,12 The shop calls the warehouse API directly | | x
# Directly | The shop calls the API, the warehouse answers. As long as both are well, it works.
s>w order 1 | b
w>s done | t
# The warehouse system goes down | Every order now fails, and customers see an error page.
w: down | r
s/w*3 orders 2, 3, 4
l: 3 | r
n: | r | | One broken part takes the other one down with it
# A queue in between | The shop only sends a message to SQS and is finished at once. It doesn't even know the warehouse is down.
+q
l: . | x | | No lost orders
s>q*4 orders 5–8 | b
q: 4 orders | g | 60
n: | t | | SQS keeps messages for 4 days, up to 14 if you want
# The warehouse is back | It works off the messages at its own pace.
w: works | t
q>w*4 | t
q: 0 orders | g | 0
n: | t | | Nothing was lost, it only took longer
# And at Christmas? | The queue grows, and its length tells Auto Scaling how many workers are needed.
s>q*5 | b
q: 900 orders | r | 100
w: 8 workers | t
n: | t | | "Decouple", "no order may be lost" → SQS
`),
anim("The message that came twice","Visibility timeout and dead-letter queue",`
box q 0,0.8,3.2 Queue | | g
pod m 0.3,2,2.6 Order 17 | visible | t
pod a 6,0.2,2.4 Worker A | | b
pod b 6,1.8,2.4 Worker B | | b
box d 9.2,1,2.7 Dead-letter queue | empty | x
note n 0,3.4,12 SQS hides a message while somebody is working on it | | x
# Taken, not deleted | Worker A fetches the order. It becomes invisible to the others for <b>30 seconds</b>.
m>a order 17 | b
m: hidden, 30 s | x
m/b hidden
# Normally | A finishes in 10 seconds and <b>deletes</b> the message. Only then is it really gone.
a: finished | t
a>m delete | t
-m
n: | t | | Not deleted = not done
# But if it takes 45 seconds … | … the message appears again, although A is still working. B fetches it too.
+m
a: needs 45 s | g
m>a order 18 | b
m: visible again | r
m>b order 18 | r
b: the same! | r
n: | r | | Order 18 is done twice
# The cure | A longer time than the work ever takes. And a program to which a second time does no harm: <b>idempotent</b>.
m: hidden, 5 min | t
b: . | b
a: 18 done already? skip | t
n: | t | | Standard queues may deliver twice, always be prepared
# The poisoned message | One order has an error and crashes every worker. After, say, 5 tries it goes to the <b>dead-letter queue</b>.
m: try 5 of 5 | r
m>a | r
a: crashed | r
m>d aside with it | r
-m
d: 1, please look | r
n: | g | | It no longer blocks anyone, and a person can look at it
`),
anim("One event, three listeners","SNS and SQS together",`
pod s 0,1.2,2 Shop | "ordered!" | b
box t 3,1.2,2 SNS topic | orders | a
box q1 6.2,0,2.4 Queue mail | | g
box q2 6.2,1.2,2.4 Queue stock | | g
box q3 6.2,2.4,2.4 Queue figures | | g
pod w1 9.6,0,2.3 Mail | | t
pod w2 9.6,1.2,2.3 Stock | | t
pod w3 9.6,2.4,2.3 Figures | | t
note n 0,3.7,12 Three teams need to hear about every order | | x
# Say it once | The shop calls into the megaphone once. It doesn't need to know who's listening.
s>t order 17 | b
t>q1 | a
&t>q2 | a
&t>q3 | a
n: | a | | This is called fan-out
# Everyone works for themselves | Each team has its own queue and its own pace.
q1>w1 | t
&q2>w2 | t
&q3>w3 | t
# Stock is down | Its orders wait in its queue. Mail and figures don't notice anything.
w2: down | r
s>t order 18 | b
t>q1 | a
&t>q2 | a
&t>q3 | a
q2: 1 is waiting | g
q1>w1 | t
&q3>w3 | t
n: | t | | Without the queue, SNS would keep trying, but at some point the message would be gone
# A fourth team | It simply adds a subscription. The shop isn't changed.
w2: . | t
q2: . | g
s: "ordered!" | b
n: | t | | That's loose coupling
# Only what interests me | With a <b>filter</b>, a queue only receives what it needs, such as orders from abroad.
q3: filter: abroad | v
s>t order 19, domestic | b
t>q1 | a
&t>q2 | a
t/q3 filtered out
n: | t | | The filter works in SNS, so the team doesn't pay for useless messages
`),
anim("=SQS, SNS, EventBridge or Kinesis?","Four ways to pass something on",`
box a 0,0,2.8 SQS | a to-do list | g
box b 3.1,0,2.8 SNS | a megaphone | a
box c 6.2,0,2.8 EventBridge | a post office | v
box d 9.2,0,2.8 Kinesis | a conveyor belt | t
box a2 0,1.4,2.8 Who gets it? | – | x
box b2 3.1,1.4,2.8 Who gets it? | – | x
box c2 6.2,1.4,2.8 Who gets it? | – | x
box d2 9.2,1.4,2.8 Who gets it? | – | x
note n 0,2.8,12 Four services that look alike at first | | x
# SQS: one of many | Each message is handled by <b>one</b> worker and then deleted.
a2: one worker | g
a>a2 | g
n: | g | | Work that has to be done: SQS
# SNS: everyone, now | Everybody who has subscribed hears it at once. Nobody keeps it.
b2: all subscribers | a
b>b2*3 | a
n: | a | | Tell many: SNS. Also mail, text message, phone
# EventBridge: by rules | It looks inside and decides by rules where it goes. It also knows AWS's own events and the clock.
c2: whoever fits the rule | v
c>c2 | v
n: | v | | "React to an event from AWS or from a SaaS partner": EventBridge
# Kinesis: read along | The data stays on the belt, in order. Everybody reads at their own place, and can go back.
d2: everyone, also later | t
d>d2*4 | t
n: | t | | Clicks, sensors, real time, replay: Kinesis
# In order and only once? | Then SQS <b>FIFO</b>: first in, first out, with detection of duplicates.
a: FIFO | g
a2: in order, per group | g
n: | g | | FIFO: 300 calls per second, 3,000 messages in batches, more in high-throughput mode
`));

into("dr",
anim("How much is lost, how long does it take?","RPO and RTO on a time line",`
box b1 0,0.8,2 Backup | 02:00 | t
box b2 3,0.8,2 Backup | 08:00 | t
box x 6,0.8,2 Disaster | 11:30 | r
box r 9.6,0.8,2.3 Running again | 15:30 | t
box p 3.2,2,4.6 Data lost (RPO) | ? | x
box t 8,2,3.9 Time down (RTO) | ? | x
note n 0,3.4,12 Backup every 6 hours | | x
# Half past eleven | The database is destroyed. What's still there? The copy from eight o'clock.
!x
x>b2 last copy? | r
# How much is lost? | Everything since 8:00: three and a half hours of orders. In the worst case it would be six.
p: 3.5 h, at worst 6 h | r
n: | r | | RPO: how much data may we lose?
# How long are we closed? | Finding people, starting servers, loading the backup: running again at 15:30.
x>r 4 hours | g
t: 4 h | g
n: | g | | RTO: how long may we be closed?
# The boss says: 5 minutes of data at most | Then copies every 6 hours aren't enough. RDS saves its log every 5 minutes: <b>point-in-time recovery</b>.
p: 5 min | t
n: | t | | Smaller RPO → copy more often or all the time
# The boss says: 10 minutes closed at most | Then something must already be running on the other side.
t: 10 min | t
r: 11:40 | t
n: | t | | Smaller RTO → more is already standing there → it costs more
`),
anim("Four spare homes","From backup to two Regions at full size",`
zone a 0,0,5.6,3 Region A | works | b
zone b 6.4,0,5.6,3 Region B | spare | x
pod s1 0.3,0.5,2.4 Servers | 10 | b
disk d1 3,0.5,2.3 Database | | b
pod? s2 6.7,0.5,2.4 Servers | – | t
disk? d2 9.4,0.5,2.3 Database | copy | t
box? k 9.4,1.7,2.3 Backups | | g
box c 0.3,1.7,5 Cost per month | 100% | x
note n 0,3.3,12 What's already standing in Region B? | | x
# 1. Backup and restore | Only copies are there. In an emergency you build everything anew. Hours.
+k
d1>k every night | g
c: about 105% | t
n: | g | | Cheapest. RTO in hours
# 2. Pilot light | The database is running along, the servers are switched off. Like the small flame in a gas heater.
+d2
d1>d2 all the time | t
+s2
s2: switched off | x
c: about 120% | t
n: | t | | RTO: tens of minutes, because the servers still have to start
# 3. Warm standby | Everything is running, but small. In an emergency you only make it larger.
s2: 2, can work at once | g
c: about 135% | g
n: | g | | RTO: minutes
# 4. Both work | Both Regions take customers all the time. If one fails, the other takes over everything.
s2: 10 | t
b: . | t | | Region B, works too
d1>d2 | t
d2>d1 | t
c: about 200% | r
n: | r | | RTO almost zero, but twice the cost and difficult with data
# Which one? | Take the <b>cheapest one</b> that meets RPO and RTO. The percentages here are only examples.
!c
n: | t | | Hours → 1. "Only the core runs" → 2. "Scaled-down" → 3. Near zero → 4
`),
anim("=Failover to a second Region, minute by minute","A Region failover, minute by minute",`
pod u 0,1.2,2 Customers | | b
box r 3,1.2,2.4 Route 53 | → Frankfurt | v
zone a 6.2,0,5.8,1.6 Frankfurt | main | b
zone b 6.2,1.9,5.8,1.6 Dublin | pilot light | t
pod s1 6.5,0.4,2.4 Servers | 6 | b
disk d1 9.3,0.4,2.4 Aurora | writes | b
pod s2 6.5,2.3,2.4 Servers | 0 | x
disk d2 9.3,2.3,2.4 Aurora | copies along | t
box t 0,2.5,5.4 Clock | 11:30 | x
note n 0,3.9,12 An Aurora Global Database copies with usually less than a second of delay | | x
# Frankfurt no longer answers | The health check asks every 30 seconds. After 3 failures it says "unhealthy".
a: dark | r
s1: gone | r
d1: gone | r
r/s1 well?
t: 11:32, alarm | r
# People decide | Is it really the Region, or only our own mistake? A big move isn't started by accident.
t: 11:40, decision: we move | g
n: | g | | Most teams let a person press the button, and the script does the rest
# First the data | Aurora in Dublin becomes the main database.
d2: writes | t
t: 11:42, database ready | t
# Then the servers | From a template: the images have been there for a long time.
s2: 6 | t
s2>d2 | t
t: 11:50, servers ready | t
n: | t | | If quotas or images are missing here, the plan fails. So practise it
# Then the road | Route 53 sends everyone to Dublin. Because of the <b>TTL</b>, some still go to the old address for a minute.
r: → Dublin | v
u>r shop.example? | b
u>s2 | t
t: 11:52, open again | t
n: | t | | RTO 22 minutes, RPO about a second
# And back again | That's called <b>failback</b>: copy in the other direction first, then move calmly at night.
s1: 6 | g
t: some nights later | x
a: healthy again | g
d1: copies along | g
d2>d1 | t
n: | g | | A plan that nobody has practised isn't a plan
`));

into("edge",
anim("The first visitor waits, the rest don't","CloudFront and its memory",`
pod a 0,0,2.2 Anna | Sydney | b
pod b 0,1.6,2.2 Ben | Sydney | b
box e 4.2,0.8,2.8 Edge Sydney | empty | g
box r 8.4,0.8,3.2 Origin | S3 in Virginia | t
box t 4.2,2.2,2.8 Waited | – | x
note n 0,3.5,12 logo.png, 200 KB | | x
# Miss | Sydney doesn't have the picture yet and must fetch it from afar.
a>e logo.png | b
e>r don't have it | g
r>e | t
e>a | t
t: 250 ms | r
e: logo.png | t
$ curl -I https://d111.cloudfront.net/logo.png
~ x-cache: Miss from cloudfront
# Hit | Ben gets the copy at once. Virginia doesn't even notice.
b>e logo.png | b
e>b | t
t: 8 ms | t
~ x-cache: Hit from cloudfront
n: | t | | Faster for Ben, less work and less cost for the origin
# A new logo | In S3 there's a new picture, but the edge keeps the old one until its <b>TTL</b> has run out. 24 hours if nobody says anything.
r: new logo | v
b>e logo.png | b
e>b the old one | r
n: | r | | "Why do I still see the old logo?"
# Two cures | Invalidation deletes the copy everywhere. Better: a new name for each version. Then there's nothing to delete.
e: logo.v2.png | t
b>e logo.v2.png | b
e>b the new one | t
n: | t | | Name with version + a long TTL = fast and always right
# What's part of the key? | If CloudFront stored one copy per cookie, nobody would ever hit. Put in the <b>cache key</b> only what changes the answer.
e: 1 copy per cookie | r
t: hits: 2% | r
n: | r | | Bad hit rate? Look at cookies, headers and query strings
`),
anim("The back door to the bucket","Private S3 with origin access control",`
pod u 0,0.4,2.2 Visitor | | b
pod v 0,2,2.2 Smart alec | knows the bucket | r
box c 4.4,0.4,2.8 CloudFront | WAF, HTTPS | g
disk b 9,1.2,2.8 S3 bucket | open | r
box w 4.4,2,2.8 Bucket policy | – | x
note n 0,3.4,12 The website runs through CloudFront. But is that the only way? | | x
# The front door | Through CloudFront with HTTPS and WAF. All good.
u>c | b
c>b | g
# The back door | Somebody goes straight to the bucket and past WAF. It's open to everyone.
v>b s3.amazonaws.com | r
b>v everything | r
n: | r | | All your protection can be walked around
# Lock it | Block public access for the bucket. Now nobody gets in, not even CloudFront.
b: private | x
v/b 403
c/b 403
n: | g | | Safe, but now the website is broken too
# A staff pass for CloudFront | With <b>OAC</b>, CloudFront signs every request. The policy says: only this distribution.
w: only distribution E123 | t
c>b signed | t
b: private | t
v/b 403
n: | t | | OAC is the current way. The older OAI is considered outdated
# And if only customers may look? | Then CloudFront checks a <b>signed URL</b> or a <b>signed cookie</b>.
c: checks the ticket | g
u>c with ticket | t
c>b | t
v/c no ticket
n: | t | | One file: signed URL. Many files: signed cookies
`),
anim("Which way today?","Route 53 routing policies",`
pod u 0,1.2,2.2 Customer | from Rome | b
box r 3.2,1.2,2.6 Route 53 | | v
pod f 8.2,0,3 Frankfurt | 20 ms | t
pod v 8.2,1.2,3 Virginia | 110 ms | b
pod s 8.2,2.4,3 S3 page | "back soon" | x
note n 0,3.8,12 One name, several possible answers | | x
# Latency | The answer is whichever <b>Region</b> is fastest for the customer.
r: latency | v
u>r shop? | b
r>f fastest | t
n: | t | | "Lowest latency" → latency-based
# Weighted | 95% to the old version, 5% to the new one. For careful tests.
r: weighted 95 to 5 | v
r>f*4 95% | t
r>v 5% | b
n: | t | | "Try it with a small share" → weighted
# Failover | As long as the main place is healthy, all go there. Otherwise to the spare.
r: failover | v
f: ill | r
r/f health check
r>s spare | g
n: | t | | "Active-passive" → failover with a health check
# Geolocation | By country: whoever sits in Italy gets the Italian page, even if another is faster.
f: 20 ms | t
r: geolocation | v
u>r from Italy | b
r>f Italian | t
n: | t | | "Law", "language", "country" → geolocation. Geoproximity: by distance, can be shifted
# And Global Accelerator? | It doesn't work with names but with <b>two fixed addresses</b> that are valid worldwide. So it switches without waiting for a TTL.
r: . | a | | Accelerator
u>r 75.2.x.x | b
r>f AWS's own network | a
n: | a | | Fixed IPs, UDP, games, fast switching → Global Accelerator
`));

into("security",
anim("The key in the safe in the safe","Envelope encryption with KMS",`
pod s 0,0.8,2.4 S3 | wants to store | b
box k 8.8,0.8,3 KMS | main key, never leaves | v
box? p 3.4,0,2.6 Data key | in plain text | g
box? e 3.4,1.6,2.6 Data key | encrypted | v
disk d 0,2.8,5.4 Object on the disk | – | x
note n 0,4.2,12 Why doesn't KMS simply encrypt the file itself? | | x
# KMS takes only small things | At most 4 KB. A 5 GB video would have to be sent there and back.
s/k 5 GB video
n: | r | | So KMS encrypts keys, not files
# A key just for this file | KMS invents a <b>data key</b> and gives it out twice: open, and locked with the main key.
s>k GenerateDataKey | b
k>s both | v
+p
+e
# Encrypt and forget | S3 encrypts the file with the open key and then throws it away. The locked one is stored with the file.
p>d encrypts | g
d: secret text | t
-p
e>d stored with it | v
d: secret text + locked key | t
n: | t | | On the disk there's nothing with which you could read it
# Read | S3 gives KMS the locked key and gets the open one back, if the caller <b>may use the key</b>.
s>k Decrypt | b
k>s data key | v
d>s video | t
n: | v | | So you need two rights: s3:GetObject and kms:Decrypt
# Take away everything with one stroke | Disable the main key, and a million files are unreadable.
k: disabled | r
s/k Decrypt
n: | r | | Every use is in CloudTrail. Deleting a key takes at least 7 days of waiting
`),
anim("The password that changes itself","Secrets Manager with rotation",`
pod a 0,1,2.2 App | | b
box s 4.2,1,2.8 Secrets Manager | password: K7… | v
disk d 9.2,1,2.6 Database | accepts K7… | t
pod l 4.2,2.4,2.8 Lambda | rotation | g
note n 0,3.8,12 Where does the database password belong? | | x
# Not here | In the code, in Git, in an environment file: everyone who sees it has it, and nobody ever changes it.
a: password in the code | r
n: | r | | The same password for five years
# Ask for it when needed | The app asks with its role, and nothing is in the code.
a: role shop-app | t
a>s password? | b
s>a K7… | v
a>d login K7… | t
n: | t | | The role opens the safe, and IAM decides who may
# Every 30 days | A Lambda function invents a new one, sets it in the database and tests it. Only then does it become valid.
s>l it's time | g
l>d set Q2… | g
d: accepts Q2… | t
l>s tested | g
s: password: Q2… | v
n: | t | | RDS can also do this without your own function
# The app's old password | Login fails. A good program then simply asks again.
a>d K7… | r
d>a wrong | r
a>s password? | b
s>a Q2… | v
a>d Q2… | t
n: | t | | Keep it in memory for a while, and fetch it again on errors
# Or Parameter Store? | It stores settings and secrets too, free in the standard tier, but <b>doesn't rotate</b> by itself.
l: not included | x
n: | g | | "Rotate automatically" → Secrets Manager. "Cheapest", no rotation → Parameter Store
`),
anim("The flood","Shield, WAF and Auto Scaling in layers",`
pod b 0,0.2,2.2 Botnet | 100,000 devices | r
pod h 0,1.4,2.2 Hacker | writes SQL | r
pod c 0,2.6,2.2 Customer | | b
box e 3.4,1.4,2.2 CloudFront | + Shield | g
box w 6.4,1.4,2.2 WAF | reads requests | a
pod s 9.6,1.4,2.3 ALB + shop | | t
note n 0,3.9,12 Three visitors, only one is welcome | | x
# A wave of empty packets | Shield Standard recognises it and throws it away at the edge, free for everyone.
b/e*5 SYN SYN SYN
n: | t | | Layers 3 and 4 → Shield. Your servers notice nothing
# A sneaky question | "Give me customer 1 OR 1=1". The packet is in order, only the content isn't. <b>WAF</b> reads along.
h>e /?id=1 OR 1=1 | r
e>w | r
w/s SQL injection
n: | a | | Layer 7: SQL injection, XSS, bad bots → WAF
# Very many proper requests | Each one alone looks harmless. A <b>rate-based rule</b> counts per address.
b>e*4 GET / | r
e>w*4 | r
w: over 2,000 in 5 minutes | r
w/s blocked
# The customer gets through | She doesn't notice any of it.
w: reads requests | a
c>e | b
e>w | b
w>s | b
s>c page | t
n: | t | | WAF fits on CloudFront, ALB, API Gateway, but not on an NLB
# And if it gets really big? | <b>Shield Advanced</b>: a team from AWS helps, and costs caused by the attack are refunded. From $3,000 a month.
e: + Shield Advanced | g
n: | g | | "Cost protection", "response team" → Shield Advanced
`),
anim("=GuardDuty finds it, EventBridge reacts","GuardDuty, Security Hub and an automatic answer",`
pod x 0,0.4,2.2 Thief | stolen key | r
pod s 0,2,2.2 Server 7 | | t
box l 3,1.2,2.4 Logs | CloudTrail, DNS | x
box g 6.2,1.2,2.4 GuardDuty | looks for patterns | v
box e 9.4,0.4,2.5 EventBridge | rule | a
pod f 9.4,2,2.5 Lambda | guard | t
note n 0,3.6,12 Nobody reads a million lines of logs. So let a machine do it | | x
# Everything is written down | Every command, every DNS question, every connection.
x>l ListBuckets from Tor | r
s>l normal | t
# GuardDuty notices | This key has never been used from there before. And server 7 is asking for the name of a known crypto mine.
s: mining coins | r
s>l pool.mine.example? | r
l>g | v
g: 2 findings | r
n: | v | | You only switch it on. Nothing has to be installed
# React at once | The finding goes to EventBridge, and a rule starts the guard.
g>e finding | r
e>f start | a
n: | a | | Nobody has to be awake for this
# The guard acts | It puts the server in a <b>security group without any rules</b> and takes a snapshot for the investigation.
f>s isolate | t
s: isolated | g
n: | t | | Don't switch it off at once: the evidence in memory would be gone
# The others on the team | Inspector looks for holes <b>before</b> something happens. Macie looks for personal data in S3. Security Hub collects everything.
g: all quiet | t
n: | t | | Strange behaviour: GuardDuty. Holes: Inspector. Personal data: Macie. Overview: Security Hub
`));

into("cost",
anim("One instance, three prices","On-Demand, Savings Plan, Spot",`
box a 0,0,5.8 On-Demand | full price, at any time | g | 100
box b 0,1.2,5.8 Savings Plan | commit for 1 or 3 years | t | 0
box c 0,2.4,5.8 Spot | spare capacity | v | 0
pod s1 7,0,4.6 Login server | always on | b
pod s2 7,1.2,4.6 Sale week | for 5 days | b
pod s3 7,2.4,4.6 Compute videos | any time, may be interrupted | b
note n 0,3.8,12 The same computer, three prices | | x
# Full price | Start and stop as you like. Ideal if you don't know what's coming.
a: 100% | g | 100
s2>a only 5 days | g
n: | g | | Short and unpredictable: On-Demand
# I promise | You promise to spend a certain amount per hour for 1 or 3 years. For this you pay up to <b>72%</b> less.
b: from 28% | t | 28
s1>b always on | t
n: | t | | Compute Savings Plans also cover Fargate and Lambda
# Spare capacity | Up to <b>90%</b> less. But AWS may take the computer back, with 2 minutes' notice.
c: from 10% | v | 10
s3>c may be interrupted | v
n: | v | | Batch jobs, tests, stateless workers
# The wrong model | A database on Spot: two minutes' warning, and it's gone. And a 3-year plan for a project that ends in spring.
c: database on Spot? | r | 10
s1: a 3-year plan for 3 months? | r
n: | r | | Cheap is only good if it fits the work
# Mixed, like professionals | The base on a Savings Plan, the waves on On-Demand, the calculations on Spot.
c: from 10% | v | 10
s1: always on | b
!b
!a
!c
n: | t | | One Auto Scaling group can mix On-Demand and Spot
`),
anim("Two minutes' notice","A Spot server says goodbye",`
box e 0,0.2,2.6 EC2 | needs it back | a
pod s 4.2,0.2,2.8 Spot server | computes video 7 | v
box q 8.8,0.2,3 Queue | videos 8, 9, 10 | g
disk d 4.2,1.8,2.8 S3 | results | t
box t 0,1.8,2.8 Time left | – | x
pod? n2 8.8,1.8,3 New server | other type | t
note n 0,3.2,12 Computing videos, 70% cheaper. What's the catch? | | x
# It works away | It takes a job from the queue and puts the result in S3.
q>s video 7 | g
s>d part 1 | t
# The notice | AWS needs the capacity. The server finds out through its metadata address.
$ curl -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/spot/instance-action
~ {"action": "terminate", "time": "2026-12-18T09:32:00Z"}
e>s out in 2 minutes | r
t: 2:00 | r
# Clear up | Save the state, give the job back, sign off from the load balancer.
s>d 60% finished | t
s>q video 7 back | g
q: videos 7, 8, 9, 10 | g
t: 0:20 | g
# Gone | The server is switched off. Nothing is lost.
-s
t: – | x
n: | t | | Because the job is in the queue, not only on the server
# Somebody else carries on | The group starts another type in another zone. The more <b>types and zones</b> you allow, the less often you run dry.
+n2
q>n2 video 7 | g
d>n2 60% | t
n: | t | | Allocation strategy: price-capacity-optimized
q: videos 8, 9, 10 | g
`),
anim("Where does the money go?","A bill, line by line",`
box a 0,0,5.8 EC2, 24 hours | $1,400 | r | 100
box b 0,1.1,5.8 NAT gateway, data | $450 | r | 32
box c 0,2.2,5.8 EBS without a server | $180 | g | 13
box d 0,3.3,5.8 S3 Standard | $230 | g | 16
box t 6.4,0,5.5 Total | $2,260 | r
box w 6.4,1.4,5.5 What helps? | – | x
note n 0,4.7,12 An example bill of a small company | | x
# Too big and always on | Cost Explorer shows it, Compute Optimizer suggests a size: CPU is at 8%. And the test servers also run at night.
w: half the size, off at night | t
a: $500 | t | 36
t: $1,360 | g
n: | t | | First the right size, only then a Savings Plan
# The way to S3 | The terabytes go through NAT. A gateway endpoint costs nothing.
w: gateway endpoint | t
b: $20 | t | 2
t: $930 | g
n: | t | | One line in the route table saves $430 a month
# Orphaned disks | The servers have been gone for a long time, but their disks are still there.
w: snapshot, then delete | t
c: $10 | t | 1
t: $760 | g
n: | t | | Trusted Advisor and Compute Optimizer find them
# Old files | 80% haven't been touched for months.
w: lifecycle or Intelligent-Tiering | t
d: $110 | t | 8
t: $640 | t
n: | t | | $2,260 → $640, and no customer has noticed
# So it stays that way | <b>Budgets</b> warns beforehand, <b>tags</b> show who is spending, Cost Anomaly Detection notices jumps.
w: tags + budget + alarm | t
n: | t | | Data into AWS is free. Data out and between zones costs money
`));

into("serverless",
anim("Nobody there, and then a thousand","A Lambda function wakes up",`
pod u 0,1.2,2 Callers | | b
box l 3,1.2,2.2 Lambda | | a
pod? e1 6.6,0,2.6 Environment 1 | being prepared | g
pod? e2 6.6,1.2,2.6 Environment 2 | being prepared | g
pod? e3 6.6,2.4,2.6 Environment 3 | being prepared | g
box t 9.8,1.2,2.2 Time | – | x
note n 0,3.7,12 At night nobody calls. Nothing is running, nothing costs money | | x
# The first call | Lambda has to fetch the code, start the language and run your preparation. That's the <b>cold start</b>.
u>l | b
+e1
l>e1 | g
t: 600 ms | r
e1: works | t
# The second call | The environment is still there and answers at once.
u>l | b
l>e1 | t
t: 20 ms | t
n: | t | | What's outside the handler, such as a connection, can be used again
# Three at the same time | One environment does one call at a time. So three are needed, and two start cold.
+e2
+e3
u>l*3 | b
l>e1 | t
&l>e2 | g
&l>e3 | g
t: 20, 600, 600 ms | g
n: | g | | Concurrency = calls per second × duration in seconds
# The limit | 1,000 at the same time per account and Region. What's over that gets <b>429</b>.
u>l*5 | b
l: 1,000 of 1,000 | r
l/u 429
n: | r | | 400 per second × 3 s = 1,200: too much. Make it faster or raise the limit
# Hardly anyone there again | After a while AWS clears up the environments.
l: . | a
-e2 e3
t: $0 while idle | t
n: | t | | Cold starts disturb? SnapStart or provisioned concurrency
`),
anim("The front door of an API","API Gateway in front of Lambda",`
pod u 0,1.2,2 App | | b
box g 3.4,1.2,2.6 API Gateway | | a
box a 3.4,0,2.6 Cognito | who are you? | v
pod l 7.2,1.2,2.2 Lambda | | t
disk d 10.1,1.2,1.8 DynamoDB | | t
box c 3.4,2.4,2.6 Cache | 60 s | g
note n 0,3.7,12 What does a front door do besides opening? | | x
# Show me your ID | Without a valid token nobody gets past. Your function isn't even started.
u>g GET /orders | b
g>a token valid? | v
g/u 401
n: | v | | Login with Cognito, your own authorizer, or IAM
# With a token | Now it passes on the request.
u>g with token | b
g>a | v
a>g it's Anna | v
g>l | t
l>d | t
d>l | t
l>u 3 orders | t
n: | t | | Your function does only its own job
# Too fast | Somebody calls 500 times a second. The <b>throttle</b> protects what's behind it.
u>g*5 | r
g/u 429 slow down
n: | r | | With a REST API: limits per customer with API keys and usage plans
# Asked just now | The cache answers the same question without starting Lambda.
u>g | b
g>c | g
c>g | g
g>u from the cache | t
n: | g | | The cache exists only with the REST API
# Don't let anyone wait | After 29 seconds the gateway gives up. Long work belongs in a queue: answer "accepted" at once.
u>g video please | b
g>l | t
l: needs 5 minutes | r
g/u 504
n: | g | | API → SQS → Lambda, and answer 202 with a number to ask about
`),
anim("=A Step Functions saga with compensation","Step Functions with a saga",`
box a 0,0.6,2.4 1. Flight | | x
box b 3.2,0.6,2.4 2. Hotel | | x
box c 6.4,0.6,2.4 3. Payment | | x
box d 9.6,0.6,2.3 4. Confirm | | x
box a2 0,2.2,2.4 Cancel flight | | x
box b2 3.2,2.2,2.4 Cancel hotel | | x
note n 0,3.6,12 Four steps in four systems. What if the third one fails? | | x
# All goes well | Step Functions calls one step after the other and remembers where it is.
a: booked | t
a>b | t
b: booked | t
b>c | t
c: paid | t
c>d | t
d: sent | t
n: | t | | Every step is visible in the console
# Small disturbance | The hotel doesn't answer. The workflow waits and <b>tries again</b>: after 2, 4, 8 seconds. Not a line of code from you.
d: . | x
c: . | x
b: try 3 | g
b: booked | t
b>c | t
n: | t | | Retry with backoff is a setting
# The card is declined | Trying again doesn't help here. Now everything must be <b>undone</b>.
c: declined | r
c>b2 | r
b2: cancelled | g
b: . | x
b2>a2 | r
a2: cancelled | g
a: . | x
n: | g | | Undo in reverse order: this is called a saga
# Waiting for a person | Over $5,000 the boss must agree. The workflow waits for days and costs nothing meanwhile.
a2: . | x
b2: . | x
a: booked | t
b: booked | t
c: waits for the boss | v
n: | v | | Standard workflow: up to a year. Express: up to 5 minutes
# Why not one Lambda calling the next? | Then every function would have to know the next, its errors and its waiting time. And you pay while one waits for the other.
c: . | x
!a
!b
n: | t | | Coordination belongs in the workflow, not in the code
`),
anim("=Lambda retries: synchronous, asynchronous, polling","Retries with the three kinds of call",`
box a 0,0,3 API Gateway | caller waits | b
box b 0,1.2,3 S3 event | nobody waits | g
box c 0,2.4,3 SQS | message waits | v
pod l 5,1.2,2.4 Lambda | error! | r
box d 9.4,1.2,2.5 Failed events | empty | x
note n 0,3.7,12 The same function, the same error, three different endings | | x
# Synchronous | The error goes straight back to the caller. Whether it's repeated is up to <b>them</b>.
a>l | b
l>a error 502 | r
n: | b | | Lambda doesn't try again
# Asynchronous | Nobody is waiting. Lambda tries twice more: after one minute and after another two.
b>l try 1 | g
b>l try 2, after 1 min | g
b>l try 3, after 2 min | g
n: | g | | And after that? Without precautions, the event is gone
# Catch it | With a <b>failure destination</b>, the event ends up in a queue instead of nowhere.
l>d event + reason | r
d: 1 | r
n: | t | | One setting, and nothing gets lost silently
# SQS | Lambda doesn't delete the message. After the visibility timeout it comes back, and after several tries it goes to the dead-letter queue.
d: empty | x
c>l | v
l>c not deleted | r
c>l again | v
n: | v | | The dead-letter queue belongs to the queue here, not to the function
# A batch with one bad message | 10 messages, number 7 fails. Without <b>partial batch response</b> all ten come again.
c>l 10 messages | v
l>c only 7 again | t
n: | t | | And always: a second time must do no harm
`));

into("containers",
anim("From your laptop to the customer","ECR, task definition, service",`
pod d 0,0.4,2.2 Laptop | docker build | b
box e 3.2,0.4,2.2 ECR | images | v
box t 6.4,0.4,2.6 Task definition | shop:12 | g
box s 9.6,0.4,2.3 Service | wants 3 | a
zone c 0,1.8,12,1.6 Cluster on Fargate | no server in sight | t
pod? p1 0.4,2.2,2.6 Task | starting | g
pod? p2 4.6,2.2,2.6 Task | starting | g
pod? p3 8.8,2.2,2.6 Task | starting | g
note n 0,3.7,12 How does a program get into the cloud? | | x
# Pack and drop off | You build an image and put it in <b>ECR</b>. There it can also be checked for known holes.
d>e push shop:1.0 | b
e: shop:1.0 | v
# Write the recipe | Which image, how much CPU and memory, which port, which role.
t: 0.5 CPU, 1 GB, port 80 | g
e>t | v
# "I always want three" | The <b>service</b> starts three tasks, spread over several zones.
t>s | g
+p1 p2 p3
p1: zone a | t
p2: zone b | t
p3: zone c | t
n: | t | | And registers them with the load balancer
# One falls over | The service counts: only two. It starts a new one at once.
p2: crashed | r
-p2
+p2
p2: new, zone b | t
n: | t | | You don't need to be woken up for this
# Version 1.1 | New image, new recipe shop:13. The service replaces the tasks one after another.
e: shop:1.1 | v
d>e push shop:1.1 | b
t: shop:13 | g
p1: 1.1 | t
...
p2: 1.1 | t
...
p3: 1.1 | t
n: | t | | If the new ones don't get healthy, the circuit breaker rolls back
`),
anim("Whose server is it?","EC2 or Fargate underneath",`
zone a 0,0,5.8,3.2 ECS on EC2 | | g
zone b 6.2,0,5.8,3.2 ECS on Fargate | | t
box h1 0.3,0.4,5.2 EC2 server 1 | 4 CPUs | g | 0
box h2 0.3,1.5,5.2 EC2 server 2 | 4 CPUs | g | 0
pod? f1 6.5,0.4,2.4 Task | 1 CPU | t
pod? f2 9.2,0.4,2.4 Task | 1 CPU | t
pod? f3 6.5,1.5,2.4 Task | 1 CPU | t
pod? f4 9.2,1.5,2.4 Task | 1 CPU | t
note n 0,3.5,12 Four tasks with 1 CPU each | | x
# Put them somewhere | On EC2 the tasks share the space on your servers. On Fargate each has its own little room.
h1: 3 of 4 CPUs | g | 75
h2: 1 of 4 CPUs | g | 25
+f1 f2 f3 f4
n: | g | | Left: you pay for 8 CPUs. Right: for 4
# Monday: security update | On EC2 it's your job: empty the server, update, next one. On Fargate AWS does it.
h1: being updated | r | 0
h2: 4 of 4 CPUs | r | 100
n: | r | | "Least operational overhead" → Fargate
# A lot more tasks | On EC2 there must be <b>room</b> first: new servers. Fargate only needs a new task.
h1: full | r | 100
h2: full | r | 100
n: | g | | EC2: two things to scale. The capacity provider does it for you
# Where EC2 wins | Full around the clock, with a Savings Plan or Spot; graphics cards; special instance types.
h1: full, used well | t | 100
h2: full, used well | t | 100
n: | t | | Always full → EC2 is cheaper. Ups and downs → Fargate
# Two roles | One is for starting, the other for the program itself.
f1: task role: S3 | v
f2: execution role: ECR | b
n: | v | | Program can't reach S3? Task role. Image can't be pulled? Execution role
`),
anim("Who does what in EKS?","Kubernetes with AWS's help",`
zone c 0,0,12,1.6 Control plane | run by AWS, in three zones | v
box a 0.4,0.4,3.2 API server | | v
box e 4.2,0.4,3.2 etcd | the memory | v
box s 8,0.4,3.2 Scheduler | | v
zone n1 0,1.9,12,1.7 Your side: nodes | | t
pod p 0.4,2.3,2.8 Pod shop | – | x
box k 4,2.3,3 Karpenter | gets servers | g
box i 8,2.3,3.2 Pod Identity | roles for pods | b
note n 0,3.9,12 EKS is Kubernetes, the same as anywhere else | | x
# The brain belongs to AWS | Backed up, updated, in three zones. You never see these servers.
!a e s
n: | v | | You pay a fee per cluster and hour for it
# Your order | "Please run shop." The same command as in any Kubernetes.
$ kubectl apply -f shop.yaml
a>s where to? | v
p: Pending | g
n: | g | | No node has room
# A node is fetched | <b>Karpenter</b> sees the waiting pod and gets a server of a suitable size, if you like on Spot.
k>p new node | g
p: Running | t
n: | t | | Or with EKS Auto Mode: then AWS looks after the nodes too
# The pod wants to go to S3 | With Pod Identity it gets <b>its own</b> role, not that of the whole node.
p>i role? | b
i>p temporary keys | b
n: | b | | One role per pod: least privilege in Kubernetes
# ECS or EKS? | ECS: simpler, only on AWS, no cluster fee. EKS: the world of Kubernetes with its tools, portable.
!c
n: | t | | "Kubernetes" in the question → EKS. "Simple" → ECS
`));

into("ops",
anim("=A CloudWatch alarm from metric to action","A CloudWatch alarm",`
pod s 0,0.8,2.4 Server | | t
box m 3.4,0.8,2.8 Metric: CPU | 45% | b | 45
box a 7.2,0.8,2 Alarm | OK | t
box x 10,0,2 SNS | mail, phone | a
box y 10,1.6,2 Auto Scaling | | v
note n 0,3,12 Rule: above 80%, three times in a row, one minute each | | x
# Every minute a number | With basic monitoring only every 5 minutes. For quick reactions, switch on <b>detailed monitoring</b>.
s>m | b
m>a 45% | t
# A short peak | One measurement is too high. That's no reason to wake anyone.
m: 92% | r | 92
m>a 1 of 3 | g
m: 50% | b | 50
m>a fine | t
n: | t | | "3 of 3" protects you from false alarms
# This time it stays | Three minutes in a row over 80%.
m: 91% | r | 91
m>a 1 of 3 | g
m>a 2 of 3 | g
m>a 3 of 3 | r
a: ALARM | r
# Two answers | One to people, one to machines.
a>x | r
&a>y one more server | v
n: | r | | Alarm → SNS, Auto Scaling, EC2 action, Lambda
# And the memory? | Not in the list! AWS can't see inside from outside. You need the <b>CloudWatch agent</b>.
a: OK | t
m: no data | x | 0 | Metric: memory
n: | g | | Memory and disk fill level: always with the agent
`),
anim("Who opened port 22?","CloudTrail and Config side by side",`
pod t 0,1.2,2.2 Tom | in a hurry | b
box g 3.4,1.2,2.8 Security group | port 443 | t
box c 8,0,3.9 CloudTrail | who did what? | v
box f 8,2.4,3.9 Config | what did it look like? | a
note n 0,3.8,12 Two note-takers with different eyes | | x
# Quickly, just for a test | Tom opens port 22 to the whole world.
t>g open 22 | r
g: 443, 22 to everyone | r
# CloudTrail writes down the deed | Who, when, from where, with which command.
g>c | v
c: Tom, 14:02, from 203.0.113.9 | v
$ aws cloudtrail lookup-events --lookup-attributes \\
~      AttributeKey=EventName,AttributeValue=AuthorizeSecurityGroupIngress
# Config writes down the state | Before: 443. Now: 443 and 22. And it compares that with your <b>rules</b>.
g>f | a
f: breaks rule restricted-ssh | r
n: | r | | CloudTrail: a diary. Config: a photo album with an inspector
# Repair it at once | Config starts a small program that removes the rule again.
f>g remove 22 | t
g: port 443 | t
f: in order again | t
n: | t | | "Find and repair automatically" → Config with remediation
# Asking months later | The free event history goes back 90 days. For longer you need a <b>trail</b> that stores everything in S3.
c: 90 days, or a trail → S3 | v
n: | v | | Reading single S3 objects? Only with data events switched on
`),
anim("=CloudFormation: create, change, roll back","CloudFormation: build, change, roll back",`
box f 0,0.6,2.6 Template | shop.yaml | v
box c 3.4,0.6,2.6 CloudFormation | | a
zone s 6.6,0,5.4,3.2 Stack: shop | | t
box? r1 6.9,0.4,2.3 VPC | | t
box? r2 9.4,0.4,2.3 Servers | 2 | t
disk? r3 6.9,1.8,2.3 Database | | t
box? r4 9.4,1.8,2.3 Balancer | | t
note n 0,3.5,12 All in one file: what should exist, not how to click it | | x
# Build | CloudFormation works out the order by itself: first the network, then the rest.
f>c create | v
+r1
...
+r3
+r4
+r2
n: | t | | The same file for test, production and the second Region
# Change, but look first | The <b>change set</b> shows what would happen. "Replacement" for the database would mean: a new, empty one!
f>c servers: 4 | v
c: change set: 1 change | g
r2: 4 | t
c: . | a
n: | g | | Look for "Replacement: True" before you say yes
# Something goes wrong | The third change fails. CloudFormation takes everything back to the last good state.
r4: error | r
c: rolling back | r
r4: as before | t
r2: as before | t
c: . | a
n: | t | | No half-built city
# Somebody clicks by hand | The plan says 4 servers, really there are 9. That's <b>drift</b>.
r2: 9 | r
c>r2 compare | g
n: | r | | Detect drift, and change only through the template
# Tear down | One command, and everything is gone. Protect the database: <code>DeletionPolicy: Retain</code> or Snapshot.
-r1 r2 r4
r3: stays | g
n: | g | | StackSets: the same plan in many accounts and Regions
`),
anim("=Session Manager instead of a bastion host","Session Manager instead of a bastion",`
pod a 0,0.8,2.2 You | | b
box b 3.2,0,2.6 Bastion | port 22 open | r
box m 3.2,1.6,2.6 Systems Manager | | v
zone p 7,0,5,2.8 Private subnet | | t
pod s 8.4,0.9,2.4 Server | agent is running | t
box l 3.2,2.8,2.6 Log | – | x
note n 0,4,12 You need a shell on a private server | | x
# The old way | A jump server with an open door to the internet, and SSH keys on every laptop.
a>b SSH, key.pem | r
b>s SSH | r
n: | r | | One more server to patch, and keys that nobody collects again
# Turned around | The agent on the server calls Systems Manager <b>itself</b>, from inside to outside. No open port needed.
-b
s>m anything for me? | t
n: | t | | Needs the agent, a role, and a way out or an endpoint
# Now you come | Your sign-in with IAM decides whether you may.
$ aws ssm start-session --target i-0abc123
a>m allowed? | b
m>s session | v
s>a shell | t
n: | t | | No key, no port 22, no bastion
# Everything is noted | Who was on it, when, and what they typed.
m>l | v
l: you, 14:02, 9 min | v
n: | v | | To S3 or CloudWatch Logs
# 500 servers at once | <b>Run Command</b> sends one command to all. <b>Patch Manager</b> does updates in the maintenance window.
m: Run Command | v
m>s*4 update | v
n: | t | | "Without opening inbound ports" → Session Manager
`));
