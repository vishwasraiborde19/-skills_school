// ===== ADVANCED =====
into("accounts",
anim("House rules for forty floors","Organization, OUs and SCPs",`
box m 4.4,0,3.2 Management account | pays, sets rules | a
box p 0.6,1.3,3 OU Production | | b
box t 8.4,1.3,3 OU Sandbox | | g
pod a 0.6,2.7,3 Account shop | admin Lena | b
pod b 8.4,2.7,3 Account play | admin Tom | g
box? s 4.4,1.3,3.2 SCP: only Europe | deny the rest | r
m=p
m=t
p=a
t=b
note n 0,4,12 Every account has its own administrator, who may do anything there | | x
# Tom is an administrator | In his account he can start servers in any Region. Also by mistake in Tokyo.
b>t server in Tokyo | g
n: | g | | An IAM policy wouldn't stop him: he could change it
# A rule from above | An <b>SCP</b> on the folder applies to every account below it, even to administrators and root.
+s
m>s | r
s>t applies | r
b/t server in Tokyo
n: | r | | Nobody in the account can lift this rule
# It doesn't give anything | The SCP allows Europe. Still, a new user without an IAM policy can't do anything there.
b: new user, no policy | x
b/t server in Frankfurt
n: | g | | SCP = ceiling. IAM = permission. You need both
# The exception | The management account is <b>not</b> affected by SCPs. So nothing should run there.
b: admin Tom | g
!m
n: | r | | Keep the management account empty: only billing and rules
# One bill for all | Use is added up, so you reach cheaper price levels sooner, and Savings Plans help everyone.
p>m | t
t>m | t
n: | t | | Consolidated billing
`),
anim("With another hat","Assume a role in another account",`
zone a 0,0,4.6,2.6 Account A | 1111 | b
zone b 7.2,0,4.8,2.6 Account B | 2222 | t
pod l 0.3,0.5,2.2 Lena | developer | b
box r 7.5,0.5,2.2 Role deploy | trusts 1111 | t
disk d 9.9,1.5,1.9 S3 | B's data | t
box s 5,2.7,2 STS | | v
box? k 0.3,1.5,3.4 Temporary keys | 1 hour | g
note n 0,4,12 Lena works in A and needs to do something in B | | x
# An extra user in B? | Then Lena has two passwords, and when she leaves, one gets forgotten.
n: | r | | 40 accounts = 40 users per person. No
# Both must say yes | The role in B says <b>whom it trusts</b>. And Lena's own policy says that she may ask for it.
r: trusts 1111 | t
l: may AssumeRole | b
n: | g | | Trust policy in B + permission in A
# Ask for the hat | STS checks both and hands out temporary keys.
l>s AssumeRole deploy | b
s>r trusted? | v
s>l keys for 1 hour | g
+k
$ aws sts assume-role --role-arn arn:aws:iam::2222:role/deploy --role-session-name lena
# Now as "deploy" | Lena has the role's rights, and <b>only</b> those. Her own rest for the moment.
l>d put file | g
n: | t | | In CloudTrail you can still see: it was lena
# The hour is over | The keys expire by themselves. From role to role (chaining), one hour is always the maximum.
k: expired | x
l/d expired
n: | t | | 1 hour by default, up to 12 if the role allows it
`),
anim("The confused helper","Why a supplier needs an external ID",`
pod y 0,0.4,2.4 You | customer 1 | b
pod x 0,2,2.4 Villain | customer 2 | r
box s 4.4,1.2,2.8 Supplier | monitors accounts | g
box r 9,1.2,2.9 Your role | trusts supplier | t
note n 0,3.6,12 The supplier looks at your account through a role | | x
# As intended | You tell the supplier the address of your role, and it looks at your numbers.
y>s my role: …/monitor | b
s>r AssumeRole | g
r>s numbers | t
s>y report | t
# The trick | The villain is a customer there too and gives the supplier <b>your</b> role's address. It's easy to guess.
x>s my role: …/monitor | r
s>r AssumeRole | r
r>s your numbers | r
s>x report | r
n: | r | | The helper has the right key, but is working for the wrong one
# The cure: a customer number | The supplier gives each customer its own <b>external ID</b>, and your role asks for it.
r: wants ID 7F3K | t
y>s | b
s>r with ID 7F3K | t
r>s numbers | t
n: | t | | Right number, right customer
# The villain again | The supplier always sends <b>that customer's</b> ID. For the villain that's a different one.
x>s my role: …/monitor | r
s/r with ID 9X1Z
n: | t | | The wrong ID: no access
# For the exam | "Third party needs access to our account" → role with external ID. Never a user with keys.
!r
n: | t | | The ID isn't a password. It only ties the role to the right customer
`));

into("hybrid",
anim("A tunnel today, a line in three months","VPN and Direct Connect",`
zone o 0,0.4,3.4,3 Data centre | | g
pod s 0.4,0.9,2.6 Server | 10.50.0.5 | g
box c 0.4,2.2,2.6 Router | | g
box i 4.6,0.9,2.6 Internet | | x
box? d 4.6,2.2,2.6 Direct Connect | 10 Gbps | a
zone v 8.4,0.4,3.6,3 VPC | | b
box g 8.8,2.2,2.8 Gateway | | b
pod a 8.8,0.9,2.8 App | 10.0.2.15 | b
note n 0,3.7,12 Both worlds should work like one network | | x
# Monday | You set up a <b>Site-to-Site VPN</b>: two encrypted tunnels through the internet. Ready today.
c>i tunnel 1 | t
i>g | t
c>i tunnel 2 | t
i>g | t
n: | t | | Two tunnels, ending in two zones. A standard one carries up to 1.25 Gbps
# It works, but … | The internet is sometimes quick and sometimes slow.
i: traffic jam | r
c>i | r
n: | g | | Cheap and fast to set up, but no promise about speed
# Three months later | Your <b>own line</b> is ready: steady, fast, and cheaper per gigabyte.
i: . | x
+d
c>d | a
d>g | a
n: | a | | BGP prefers it by itself over the VPN
# An excavator | The line is cut. The VPN takes over, slower, but working.
d: cut | r
c/d
c>i | t
i>g | t
n: | t | | "Cheap spare for Direct Connect" → VPN
# Is the line secret? | Private yes, encrypted <b>no</b>. For that you put a VPN over it, or MACsec on fast ports.
d: + VPN over it | t
n: | t | | "Dedicated and encrypted" → Direct Connect plus VPN
`),
anim("From a tangle to a roundabout","Peering and Transit Gateway",`
pod a 0.4,0.2,2 VPC A | | b
pod b 5,0.2,2 VPC B | | b
pod c 9.6,0.2,2 VPC C | | b
pod d 0.4,2.6,2 VPC D | | b
pod e 9.6,2.6,2 Data centre | | g
box? t 4.6,1.4,2.8 Transit Gateway | | a
note n 0,3.9,12 Three networks. Connect them directly? | | x
# Peering | A direct wire between two networks. Cheap and fast.
a=b | t
b=c | t
a>b | t
b>c | t
n: | t | | Two or three networks: peering is ideal
# Not passed on | A knows B, B knows C. Still A doesn't reach C: peering isn't <b>transitive</b>.
a>b to C please | r
b/c not for others
n: | r | | You'd need a third wire from A to C
# It gets out of hand | With 5 networks that's 10 wires, with 40 it's 780. And each one needs entries in the route tables.
n: | r | | n × (n − 1) ÷ 2: 40 × 39 ÷ 2 = 780
# The roundabout | Each network connects <b>once</b> to the Transit Gateway, the data centre too.
a%b
b%c
+t
a=t | a
b=t | a
c=t | a
d=t | a
e=t | a
a>t to C | a
t>c | a
n: | t | | 40 networks = 40 connections
# Not everyone with everyone | With several <b>route tables</b> in the roundabout, test networks can't reach production.
d: test | r
d>t to A | r
t/a no route
n: | t | | "Many VPCs and on-premises" → Transit Gateway
`),
anim("The database moves while it's running","DMS with change data capture",`
pod a 0,1.2,2.2 Shop | | b
disk o 3.4,0.2,2.6 Oracle | data centre | g
box m 4.8,2.2,2.6 DMS | | a
disk n2 8.6,0.2,3 Aurora PostgreSQL | empty | t | 0
box c 9,2.2,2.6 Schema conversion | | v
note n 0,3.6,12 4 TB, and the shop may stand still for only a few minutes | | x
# First the shape | Oracle and PostgreSQL speak different dialects. Tables and procedures are <b>converted</b> first.
c>n2 tables | v
n2: tables, empty | t | 0
n: | v | | The same engine on both sides? Then this step isn't needed
# Then the mass | DMS copies everything that's there. The shop keeps selling.
a>o | b
o>m 4 TB | g
m>n2*4 | a
n2: being filled | t | 90
n: | g | | Can take hours or days. That's fine, the shop is open
# And the new orders? | DMS reads Oracle's log and brings every <b>change</b> along.
a>o order 901 | b
o>m change | g
m>n2 order 901 | a
n2: the same | t | 100
n: | t | | This is called change data capture, CDC
# The switch | Stop for a moment, wait until the delay is at zero, compare the number of rows, switch over.
a: pause, 3 minutes | g
o: last change | g
m>n2 | a
a: . | b
a>n2 order 902 | t
n: | t | | Minutes of standstill instead of a weekend
# Let the old one stand | Keep Oracle for a while. If something's wrong, you can go back.
o: switched off later | x
n: | t | | Files: DataSync. Whole servers: Application Migration Service. Databases: DMS
`),
anim("A shop window through the wall","PrivateLink",`
zone a 0,0,5,3 Your VPC | 10.0.0.0/16 | b
zone b 7,0,5,3 Supplier's VPC | 10.0.0.0/16 | v
pod s 0.4,0.5,2 App | 10.0.1.5 | b
box? e 2.7,1.7,2 Endpoint | 10.0.1.99 | t
box nl 7.4,1.7,2 NLB | | v
pod p 9.8,0.5,1.9 Payments | | v
disk d 9.8,1.7,1.9 Secrets | | r
note n 0,3.3,12 You want to use the supplier's payment service, without the internet | | x
# Peering? | Both have the <b>same addresses</b>. Then 10.0.1.5 exists twice, and peering isn't possible.
s/nl same addresses
n: | r | | And besides, you'd see far too much of each other
# An opening for one thing | The supplier offers the service behind an NLB. You get a <b>network card</b> in your own network.
+e
s>e 10.0.1.99 | b
e>nl PrivateLink | t
nl>p | v
p>s paid | t
n: | t | | For your app, the service is simply a neighbour
# Nothing else | The supplier's other things can't be reached. And from there, nobody can start a connection to you.
e/d not offered
n: | t | | Only one service, only in one direction
# 200 customers | Each one gets its own opening. Addresses don't matter.
nl: 200 customers | v
n: | t | | "Offer a service privately to many VPCs" → PrivateLink
# It's the same thing with AWS | Interface endpoints for Secrets Manager, SQS or ECR work exactly like this.
!e
n: | t | | And they also work from the data centre. The gateway endpoint for S3 doesn't
`));

into("analytics",
anim("Four lanes on the conveyor belt","Kinesis shards and partition keys",`
pod p 0,1.2,2.2 Clicks | 2,500 per s | b
box h 3,1.2,2.2 Hash | of the key | v
box s1 6,0,2.8 Shard 1 | | t | 0
box s2 6,1.2,2.8 Shard 2 | | t | 0
box s3 6,2.4,2.8 Shard 3 | | t | 0
pod r1 9.8,0.4,2.1 Live figures | | g
pod r2 9.8,2,2.1 Archive | | g
note n 0,3.7,12 One lane takes 1,000 records or 1 MB per second | | x
# How many lanes? | 2,500 records per second ÷ 1,000 = 2.5, so <b>3 shards</b>.
p>h key: user | b
h>s1 | v
&h>s2 | v
&h>s3 | v
s1: 830 per s | t | 83
s2: 840 per s | t | 84
s3: 830 per s | t | 83
n: | t | | The larger of the two counts: records or megabytes
# Why a key? | All clicks by one user land in the same lane and stay <b>in order</b>.
p>h Anna | b
h>s2 Anna | v
n: | t | | Order is guaranteed only within a shard
# A bad key | Key = country, and 90% come from one country. One lane is jammed, two are empty.
p>h key: country | r
h>s1*3 | r
s1: too much | r | 100
s2: empty | x | 3
s3: empty | x | 3
h/s1 throttled
n: | r | | Hot shard. More shards don't help here, a better key does
# Two readers | Both read everything, each at its own pace. Nothing is deleted by reading.
s1: 830 per s | t | 83
s2: 840 per s | t | 84
s3: 830 per s | t | 83
s2>r1 | g
&s2>r2 | g
n: | g | | They share 2 MB per second per shard. Enhanced fan-out: 2 MB for each
# An error in the program | Yesterday's figures were wrong? Go back and read once more.
s2>r1 yesterday again | g
n: | t | | Keeps 24 hours by default, up to 365 days. SQS can't do that
`),
anim("=A small data lake: Firehose, S3, Glue, Athena","A small data lake",`
pod c 0,0.4,2 Clicks | | b
box f 2.8,0.4,2.2 Firehose | collects | a
disk s 5.8,0.4,2.4 S3 | – | t
box g 5.8,2,2.4 Glue | – | v
box a 9,0.4,2.8 Athena | SQL | b
box q 9,2,2.8 QuickSight | charts | g
note n 0,3.5,12 No server to look after in the whole picture | | x
# Collect | Firehose waits until enough has come together or enough time has passed, and then writes <b>one large file</b>.
c>f*5 | b
f>s every few minutes | a
s: day=2026-12-18/ | t
n: | a | | Near real time, not real time
# Press it flat | On the way Firehose turns JSON into <b>Parquet</b>: stored by column and compressed.
f: JSON → Parquet | a
c>f*3 | b
f>s | a
s: 1 TB became 130 GB | t
# What's in there? | A crawler looks at the files and writes tables in the <b>Data Catalog</b>.
g>s looks in | v
g: table clicks | v
n: | v | | The files stay in S3. The catalog only describes them
# Ask | Athena reads the catalogue and then only the necessary files.
a>g what's where? | b
a>s only 18 December | b
s>a 2 GB | t
a: SELECT count(*) … | b
n: | t | | You pay for what's read: 2 GB instead of 1 TB
# Show it | The boss wants a picture, not SQL.
a>q | g
q: clicks per country | g
n: | t | | Collect, store, catalogue, ask, show. That's the whole data lake
`),
anim("Read less, pay less","Athena: CSV, Parquet, partitions",`
box q 0,0,5 Question | sales of shoes yesterday | b
box r 6,0,5.9 Read | – | x | 0
box a 0,1.4,2.8 2026-12-16 | 100 GB | t
box b 3.1,1.4,2.8 2026-12-17 | 100 GB | t
box c 6.2,1.4,2.8 2026-12-18 | 100 GB | t
box d 9.2,1.4,2.8 … 97 more days | 9,700 GB | t
box m 0,2.7,11.9 Cost of one question | – | x
note n 0,4,12 10 TB of sales. Athena costs about $5 per TB that's read | | x
# Everything as CSV | Athena doesn't know what's in which file. It must open them all.
q>a | r
&q>b | r
&q>c | r
d: read too | r
r: 10,000 GB | r | 100
m: $50 | r
n: | r | | Asked 20 times a day: $1,000
# Folders by day | With <b>partitions</b>, Athena goes straight to the right folder.
a: skipped | x
c: skipped | x
d: skipped | x
q>b yesterday | t
r: 100 GB | g | 10
m: $0.50 | g
n: | t | | WHERE day = '2026-12-17' is needed for this
# By column | With <b>Parquet</b>, only the columns product and price are read, and they're compressed too.
b: Parquet, 2 of 20 columns | t
r: about 3 GB | t | 2
m: about $0.015 | t
n: | t | | More than 3,000 times cheaper, and much faster
# A million tiny files | Each has to be opened. Better to join them into files of 128 MB or more.
b: 1 million × 100 KB | r
q>b*5 | r
n: | r | | Cheap, but slow
# When Redshift? | When questions come all day, from many people, across many tables.
b: Parquet | t
n: | t | | Now and then: Athena. All day: Redshift. Both: Redshift Spectrum reads S3 too
`));

into("deepnet",
anim("One packet, six checks","From a private server to the internet",`
pod s 0,0,2.2 Server | 10.0.2.15 | b
box g 3.1,0,2.4 1. Security group | out? | t
box r 6.3,0,2.4 2. Route table | where to? | v
box n1 9.5,0,2.4 3. Network ACL | out? | g
box t 9.5,1.6,2.4 4. NAT gateway | new sender | a
box r2 6.3,1.6,2.4 5. Public route | to the gate | v
box i 3.1,1.6,2.4 6. Internet gateway | | a
pod w 0,1.6,2.2 Website | port 443 | x
note n 0,3,12 The first packet of an HTTPS connection | | x
# Inside the subnet | The security group is asked first, then the route table, then the network ACL at the edge.
s>g to 443 | b
g>r yes | t
r>n1 0.0.0.0/0 → NAT | v
n1>t yes | g
# Two changes of address | NAT replaces 10.0.2.15 with its private address, and the internet gateway turns that into the public one.
t: 10.0.1.8 | a
t>r2 | a
r2>i | v
i: 52.1.1.1 | a
i>w from 52.1.1.1 | b
# The answer | The same way back. The network ACL wants to see a rule for <b>incoming</b> ports 1024–65535.
w>i | t
i>r2 | t
r2>t | t
t>n1 in, port 44321? | t
n1>s yes | t
n: | t | | The security group remembers, the network ACL doesn't
# Where did it get stuck? | No NAT route → silence. Network ACL without a return rule → silence too. The server notices no difference.
n1/s no return rule
n: | r | | Timeout: check route, group and ACL, in that order
# Don't guess, ask | <b>Reachability Analyzer</b> goes through the configuration and names the culprit. <b>Flow logs</b> show what was really rejected.
~ 2 123456789012 eni-0a1 203.0.113.80 10.0.2.15 443 44321 6 1 60 1734512000 1734512060 REJECT OK
n1: REJECT | r
n: | t | | Flow logs show address, port, ACCEPT or REJECT, but no content
`),
anim("The longest match wins","How a route table decides",`
pod p 0,1.4,2.4 Packet | to 10.1.5.9 | b
box a 4,0,5 10.0.0.0/16 | local | x
box b 4,1,5 10.1.0.0/16 | Transit Gateway | x
box c 4,2,5 10.1.5.0/24 | peering | x
box d 4,3,5 0.0.0.0/0 | NAT gateway | x
box r 9.8,1.4,2.2 Goes to | ? | x
note n 0,4.3,12 Four lines in the route table. Which one counts? | | x
# Which ones fit? | The address 10.1.5.9 fits three lines. The order in the list doesn't matter.
p>b fits | g
p>c fits | g
p>d fits | g
p/a no
b: Transit Gateway | g
c: peering | g
d: NAT gateway | g
# The most exact one wins | /24 is more precise than /16, and /16 more precise than /0.
c: peering | t
b: Transit Gateway | x
d: NAT gateway | x
c>r | t
r: peering | t
n: | t | | Longest prefix match
# Another packet | 10.1.200.7 doesn't fit the /24. Now the /16 counts.
p: to 10.1.200.7 | b
c: peering | x
b: Transit Gateway | t
p>b | t
b>r | t
r: Transit Gateway | t
# And out into the world | Only the line that fits everything is left for 151.101.1.6.
p: to 151.101.1.6 | b
b: Transit Gateway | x
d: NAT gateway | t
p>d | t
d>r | t
r: NAT gateway | t
n: | t | | 0.0.0.0/0 is the last resort
# The way ends in nothing | If someone deletes the peering, its line stays as a <b>blackhole</b>, and still wins for 10.1.5.x.
p: to 10.1.5.9 | b
d: NAT gateway | x
c: blackhole | r
p>c | r
c/r lost
r: ? | r
n: | r | | No error message, only silence. Delete old routes
`),
anim("One name, two answers","Route 53 Resolver between two worlds",`
zone o 0,0,4.4,3 Data centre | | g
zone v 7,0,5,3 VPC | | b
pod s 0.3,0.5,1.9 Server | | g
box d 2.3,1.7,1.9 DNS | corp.local | g
pod a 9.8,0.5,1.9 App | | b
box r 7.3,0.5,2.2 Resolver | 10.0.0.2 | v
box? i 7.3,1.7,2.2 Inbound | 10.0.1.53 | t
box? u 9.7,1.7,2.1 Outbound | + rule | a
note n 0,3.3,12 Each side knows only its own names | | x
# In the VPC | Every VPC has a resolver at base address <b>+2</b>. It knows the private zone and the internet.
a>r db.shop.internal? | b
r>a 10.0.2.20 | t
# Somebody asks for a name from outside | The resolver has never heard of files.corp.local.
a>r files.corp.local? | b
r/a don't know
n: | r | | NXDOMAIN, although the VPN works
# A way out | The <b>outbound endpoint</b> with a rule: questions about corp.local go to the DNS in the data centre.
+u
a>r files.corp.local? | b
r>u rule fits | a
u>d | a
d>a 10.50.0.7 | g
n: | t | | From AWS to the data centre: outbound
# A way in | The data centre can't ask 10.0.0.2 directly. It needs the <b>inbound endpoint</b>.
+i
s>d db.shop.internal? | g
d>i passes on | g
i>r | t
r>i 10.0.2.20 | t
i>s 10.0.2.20 | t
n: | t | | From the data centre to AWS: inbound
# Two zones, please | Each endpoint gets addresses in at least two zones. And the rule can be shared with other accounts.
!i
!u
n: | t | | Names broken although the line works? Think of Resolver endpoints
`));

into("deepdata",
anim("Four out of six","Aurora's shared storage",`
pod w 4.6,0,2.8 Writer | zone a | b
zone za 0,1.5,3.8,1.8 Zone a | | x
zone zb 4.1,1.5,3.8,1.8 Zone b | | x
zone zc 8.2,1.5,3.8,1.8 Zone c | | x
disk a1 0.2,1.9,1.7 Copy 1 | – | x
disk a2 1.9,1.9,1.7 Copy 2 | – | x
disk b1 4.3,1.9,1.7 Copy 3 | – | x
disk b2 6,1.9,1.7 Copy 4 | – | x
disk c1 8.4,1.9,1.7 Copy 5 | – | x
disk c2 10.1,1.9,1.7 Copy 6 | – | x
note n 0,3.6,12 Every piece of 10 GB exists six times, twice per zone | | x
# Write | Aurora doesn't send whole pages, only the <b>log record</b>, to all six. Four answers are enough.
w>a2 | b
&w>b1 | b
&w>b2 | b
&w>c1 | b
a2: 17 | t
b1: 17 | t
b2: 17 | t
c1: 17 | t
n: | t | | 4 of 6: "saved". Two slow disks don't slow anyone down
# The late ones | The two missing ones catch up from their neighbours, without the database having to do anything.
b1>a1 17 | v
c1>c2 17 | v
a1: 17 | t
c2: 17 | t
n: | v | | The storage repairs itself
# A whole zone fails | Two copies are gone, four remain. Writing continues.
za: gone | r
a1: gone | r
a2: gone | r
w @4.6,0
w: new writer, zone b | t
w>b1 | b
&w>b2 | b
&w>c1 | b
&w>c2 | b
n: | t | | Zone gone: reading and writing still work
# One more disk | Only three copies. Now <b>writing</b> stops, but nothing is lost, and from three copies it can be repaired.
b2: gone | r
w/b1 only 3 of 6
n: | r | | Write: 4 of 6. Read for repair: 3 of 6. Together 7, more than 6
# Why are replicas so quick here? | They read from the <b>same</b> storage. Nothing has to be copied, so the delay is often well below 100 ms, and one of them can take over quickly.
za: . | x
a1: 17 | t
a2: 17 | t
b2: 17 | t
n: | t | | Up to 15 replicas, one storage. A replica becomes the writer without copying data
`),
anim("One star and a million extras","A hot partition in DynamoDB",`
pod a 0,1.2,2.2 Fans | 5,000 per s | b
disk p1 5,0,3 Partition 1 | quiet | t | 5
disk p2 5,1.2,3 Partition 2 | quiet | t | 5
disk p3 5,2.4,3 Partition 3 | quiet | t | 5
box l 9,1.2,2.9 Limit each | 1,000 writes per s | x
note n 0,3.7,12 Votes in a TV show. Key: the candidate's name | | x
# Everybody votes for Lisa | All votes have the same key, so they all go to the same partition.
a>p2*5 Lisa | r
p2: 5,000 per s | r | 100
p2/a throttled
n: | r | | 3,000 reads or 1,000 writes per second and partition
# Buy more? | You raise the table to 20,000 writes. It doesn't help: a single key can't have more than one partition.
l: table 20,000, key 1,000 | r
a/p2 throttled
n: | r | | Plenty of capacity and still throttled = hot key
# Spread it | Add a number to the key: Lisa#0 to Lisa#9. Ten keys, ten places.
l: 1,000 writes per s | x
a>p1 Lisa#3 | t
&a>p2 Lisa#7 | t
&a>p3 Lisa#1 | t
p1: shared | t | 50
p2: shared | t | 50
p3: shared | t | 50
n: | t | | Write sharding: 5,000 ÷ 10 = 500 per key and second
# Count together | Now Lisa's votes are in ten places. Whoever wants the total has to fetch ten.
p1>a #3 | v
p2>a #7 | v
p3>a #1 | v
n: | g | | Better: a Lambda function on the stream keeps the total up to date
# Think beforehand | A good key has <b>many different values</b>, and they're used about equally: user, order, device.
n: | t | | Bad: status, country, today's date
`),
anim("Every change tells its story","DynamoDB Streams, TTL and global tables",`
pod a 0,0.4,2.2 App | | b
disk t 3.6,0.4,2.6 Table Frankfurt | | t
box s 7.4,0.4,2.2 Stream | 24 hours | v
pod l 10,0.4,1.9 Lambda | | a
disk? g 3.6,2,2.6 Table Virginia | | t
box o 8.2,2,3.7 Afterwards | – | x
note n 0,3.5,12 Saving is only the beginning | | x
# A new order | The table writes every change to its <b>stream</b>: before and after, in order per key.
a>t order 17 | b
t>s new: 17 | v
s>l | v
l>o | a
o: mail, search index, figures | a
n: | v | | The app doesn't have to know about any of it
# Why is this so safe? | If the app saved first and then sent the message itself, it could crash in between. The stream never forgets.
!s
n: | t | | One write, and the message follows for certain
# Tidy up by itself | Give each row an expiry time. DynamoDB deletes it <b>within a few days</b>, at no charge.
t: session, expires 12:00 | g
t>s deleted: session | v
n: | g | | Not to the second: filter out expired rows yourself when reading
# The same table in America | A <b>global table</b> copies in both directions. People can write on both sides.
t: . | t
+g
t>g order 17 | t
g>t order 18 | t
n: | t | | Normally done within a second
# Both at the same time | Frankfurt says "red", Virginia says "blue". The <b>last one wins</b>, and the other is silently gone.
t: red | r
g: blue, a little later | t
g>t blue | t
t: blue | t
n: | g | | Best if each customer always writes in their own Region
`));

into("deepevents",
anim("Three clocks that must fit together","SQS, Lambda and the visibility timeout",`
box q 0,0.6,2.8 Queue | hides for 30 s | g
pod l 4.6,0.6,2.8 Lambda | timeout 120 s | a
disk d 9.2,0.6,2.6 Database | 0 orders | t
box c 0,2,5.8 Clock | 0 s | x
box z 6.1,2,5.8 Order 17 | open | x
note n 0,3.4,12 A function that usually takes 10 seconds, but sometimes 60 | | x
# An unlucky day | The database is slow today. The function is still working after 30 seconds.
q>l order 17 | g
c: 30 s | g
z: being worked on | g
# The queue doesn't know that | Its time is up, so it shows the message to the next one.
q>l order 17 again | r
c: 31 s | r
l: two at once | r
# Both finish | The order is in there twice.
l>d 17 | r
l>d 17 | r
d: 2 orders | r
z: delivered twice | r
n: | r | | No error in the log. Nobody notices until the customer calls
# Set the clocks | Visibility timeout at least <b>six times</b> the function's timeout: 6 × 120 s = 720 s.
q: hides for 720 s | t
l: timeout 120 s | t
c: 0 s | x
q>l order 17 | t
l>d 17 | t
d: 1 order | t
z: once | t
n: | t | | That's AWS's recommendation for SQS with Lambda
# A net underneath | Even so, twice is possible. So write with a condition: only if order 17 doesn't exist yet.
$ aws dynamodb put-item … --condition-expression "attribute_not_exists(id)"
l>d 17 | g
d>l exists already | g
n: | t | | Idempotent: twice feels like once
`),
anim("Too many guests for a small kitchen","Lambda, RDS and RDS Proxy",`
pod u 0,1.2,2 Rush | 800 per s | b
box l 2.8,1.2,2.4 Lambda | 10 copies | a | 2
box? p 6.2,1.2,2.4 RDS Proxy | keeps 50 open | v
disk d 9.6,1.2,2.3 Database | 10 of 400 | t | 3
note n 0,3,12 Lambda can grow to 1,000 in no time. The database can't | | x
# Quiet | Every copy of the function opens its own connection.
u>l | b
l>d 10 connections | t
# The rush | 800 calls per second × 1 second = 800 copies, so 800 connections.
u>l*5 | b
l: 800 copies | a | 80
l>d*5 800 connections | r
d: 400 of 400 | r | 100
l/d too many connections
n: | r | | A larger function doesn't help. The database is the narrow spot
# A pool in between | <b>RDS Proxy</b> keeps a few connections open and shares them out. The functions don't notice.
+p
l>p*5 800 | v
p>d 50 | t
d: 50 of 400 | t | 12
n: | t | | The connection is used only during a query, then the next one has it
# Also good in an emergency | If the database moves to the other zone, the proxy holds the connections and waits. The functions hardly see an error.
d: moves | g
p: waits | g
d: 50 of 400 | t
p: keeps 50 open | v
n: | t | | Failover is faster because nobody waits for DNS
# Or let them queue | If it doesn't have to be at once: SQS in front, and a maximum concurrency for the function.
l: at most 50 copies | a | 5
n: | t | | Protect the weakest part. It sets the pace for all
`),
anim("=Scaling workers by SQS backlog","Scaling by backlog per worker",`
box q 0,0.6,3 Queue | 100 | g | 10
box c 4,0.6,3.6 Backlog per worker | 50 | x | 50
pod w 8.8,0.6,3 Workers | 2 | t
box v 0,2,5.8 One job takes | 2 s | x
box z 6.1,2,5.8 Longest wait | 100 s | t
note n 0,3.4,12 Promise to the customer: done within 200 seconds | | x
# CPU doesn't tell you anything | The workers wait for other services. CPU 10%, but the queue is growing.
q: 3,000 | r | 100
z: 3,000 s | r
n: | r | | 3,000 jobs × 2 s ÷ 2 workers = 3,000 s
# The right number | How many may wait per worker? 200 s ÷ 2 s = <b>100</b>.
c: target 100 | t | 100
n: | t | | Permitted waiting time ÷ duration of a job
# Calculate | 3,000 waiting ÷ 100 = 30 workers. Target tracking does it by itself with this number.
q>c 3,000 | g
c>w 30 | v
w: 30 | t
z: 200 s | t
n: | t | | 3,000 × 2 s ÷ 30 = 200 s
# Finished | The queue is empty, and the group shrinks. At night down to zero, if you like.
q: 0 | g | 0
w: 0 | x
z: – | x
n: | t | | With SQS and EC2 you build this number yourself as a custom metric
# Don't end a worker in the middle of a job | When shrinking, a busy worker could be chosen. <b>Scale-in protection</b> or a lifecycle hook lets it finish.
w: finishing first | g
n: | t | | And if it's shot anyway: the message reappears and somebody else does it
`));
