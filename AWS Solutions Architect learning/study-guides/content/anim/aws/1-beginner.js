// ===== BEGINNER =====
into("start",
anim("December at the shop","Buying servers or renting them",`
zone o 0,0,5.8,2.5 Your own server room | | r
zone w 6.2,0,5.8,2.5 In the cloud | | t
pod s1 0.2,0.4,2.6 Server 1 | bought | r
pod s2 3,0.4,2.6 Server 2 | bought | r
box oc 0.2,1.4,5.4 Load | quiet | x | 30
pod c1 6.4,0.4,1.7 Server | rented | t
pod? c2 8.2,0.4,1.7 Server | rented | t
pod? c3 10,0.4,1.7 Server | rented | t
box cc 6.4,1.4,5.4 Load | quiet | x | 60
note n 0,2.8,12 One small shop, two ways to run it | | x
# October | A quiet month. Your own room has two servers, and most of the time they're bored. In the cloud, one is enough.
oc: quiet | x | 30
cc: quiet | x | 60
n: | x | | Own room: paid for two, used a third
# Advertising works | Ten times as many visitors. Your own servers can't take more than they have.
oc: too many visitors | r | 100
s1: overloaded | r
s2: overloaded | r
n: | r | | New servers take weeks to arrive
# In the cloud, two more appear | They're there within minutes. This stretching is called <b>elasticity</b>.
cc: busy | g | 95
+c2
+c3
cc: shared by three | t | 60
n: | t | | More servers in minutes, not weeks
# January | Everyone has bought their presents. The cloud servers are given back, and from that second they cost nothing.
oc: quiet again | x | 20
s1: idle | x
s2: idle | x
-c2 c3
cc: quiet again | x | 50
n: | t | | You pay only while something is running
# The trap | Giving back isn't automatic unless you set it up. A forgotten server costs money day and night.
+c3
c3: forgotten | r
n: | r | | First thing in any account: a budget with an alert
`),
anim("A page from far away","What happens between a click and the picture",`
pod u 0,1,1.8 Anna | phone | b
box d 2.5,0,2.1 Route 53 | phone book | v
box e 2.5,2,2.1 CloudFront | shop window | g
zone a 5.2,0,6.8,3.2 AWS Region | | b
box l 5.4,1,1.9 Balancer | shares out | a
pod s 7.7,1,1.9 Server | your program | t
disk b 10,0.4,1.8 Database | orders | b
disk p 10,2,1.8 S3 | pictures | t
note n 0,3.5,12 Anna opens shop.example | | x
# Where is the shop? | Computers need a number, not a name. <b>Route 53</b> is the phone book of the internet.
u>d shop.example? | v
d>u this address | v
# Pictures come from nearby | <b>CloudFront</b> has copies close to Anna. The first time it has to fetch the picture from S3.
u>e logo.png | g
e>p | g
p>e | g
e>u picture | g
n: | g | | The next visitor gets the copy at once
# The page itself | It's different for everyone, so a program must create it. The <b>balancer</b> picks a server that's free.
u>l my orders | b
l>s | b
n: | b | | Pictures are the same for all, orders aren't
# The server asks the database | There are the orders, safely stored.
s>b Anna's orders? | t
b>s 3 orders | t
s>l | t
l>u page | t
n: | t | | All that in far less than a second
# Every box has its module | You've just seen the whole library of building blocks. From here on we look at them one by one.
!d e l s b p
n: | t | | Address, window, balancer, program, data: that's nearly every website
`),
anim("Who does what?","The shared responsibility model",`
box h1 0,0,3.8 EC2: your server | | g
box h2 4.1,0,3.8 RDS: managed database | | b
box h3 8.2,0,3.8 S3, Lambda: serverless | | t
box a1 0,1.1,3.8 Data and access | you | g
box a2 4.1,1.1,3.8 Data and access | you | g
box a3 8.2,1.1,3.8 Data and access | you | g
box b1 0,2.2,3.8 Your program | you | g
box b2 4.1,2.2,3.8 Settings, users | you | g
box b3 8.2,2.2,3.8 Settings | you | g
box c1 0,3.3,3.8 Operating system | you | g
box c2 4.1,3.3,3.8 Operating system | AWS | b
box c3 8.2,3.3,3.8 Operating system | AWS | b
box d1 0,4.4,3.8 Building, power, hardware | AWS | b
box d2 4.1,4.4,3.8 Building, power, hardware | AWS | b
box d3 8.2,4.4,3.8 Building, power, hardware | AWS | b
note n 0,5.6,12 Yellow is your job, blue is AWS's | | x
# The building is always AWS's job | Guards, power, broken disks: you never see any of it.
!d1 d2 d3
n: | b | | AWS: security OF the cloud
# The data is always your job | Who may see it, whether it's public: nobody decides that for you.
!a1 a2 a3
n: | g | | You: security IN the cloud
# In between, it moves | With EC2 you patch the system yourself. With RDS, AWS does it, in a time window you choose.
!c1
!c2 c3
n: | t | | The more managed, the less work for you
# Good morning, security hole | There's an update for Linux. On EC2, nobody does it for you.
c1: not patched | r
n: | r | | Your server, your update
# The most expensive mistake | Somebody makes a bucket public. The building is perfectly guarded, and still the data is gone.
c1: you | g
a3: open to everyone | r
n: | r | | Not AWS's fault: access is always yours
`));

into("global",
anim("A data centre goes dark","Why two Availability Zones",`
pod u 5,0,2 Visitors | | b
box l 4.6,1.1,2.8 Load balancer | in both zones | a
zone za 0.2,2.3,5.6,2.6 Zone a | | b
zone zb 6.2,2.3,5.6,2.6 Zone b | | t
pod s1 0.5,2.7,2.4 Server | works | b
disk d1 3.2,2.7,2.3 Database | main copy | b
pod s2 6.5,2.7,2.4 Server | works | t
disk d2 9.2,2.7,2.3 Database | second copy | t
box p1 0.5,3.8,5 Power and cooling | on | b
box p2 6.5,3.8,5 Power and cooling | on | t
note n 0,5.1,12 Two zones: separate buildings, some kilometres apart | | x
# A normal day | The load balancer sends half of the visitors to each zone. The database writes everything twice.
u>l*2 | b
l>s1 | b
&l>s2 | t
d1>d2 every change | v
# Power failure in zone a | Everything in this building stops. Zone b has its own power, its own cooling, its own network.
p1: off | r
s1: gone | r
d1: gone | r
n: | r | | One zone fails. The Region doesn't
# The load balancer notices | It asks every server regularly: "are you well?" Zone a no longer answers.
l/s1 well?
l>s2 well? | t
# Zone b takes over | All visitors go there, and the second copy becomes the main one.
d2: main copy | t
u>l*3 | b
l>s2*3 | t
s2: busy | g
n: | t | | The shop stays open
# And with only one zone? | Then you'd be waiting in the dark until the power comes back.
-s2 d2
u>l | b
l/s1 nobody there
n: | r | | One zone = one power socket for the whole company
`),
anim("How far away is near?","Region, zone, edge location",`
pod u 0,1.4,2 Ravi | in Mumbai | b
box e 3,1.4,2.2 Edge location | Mumbai | g
zone r 6.2,0,5.8,3.6 Region us-east-1 (Virginia) | | b
box a 6.5,0.4,1.7 Zone a | | b
box b 8.3,0.4,1.7 Zone b | | b
box c 10.1,0.4,1.7 Zone c | | b
pod s 7.4,2.2,2.4 Your server | | t
box t 0,2.8,4.6 Ravi has waited | 0 ms | x
note n 0,4,12 13,000 km as the crow flies. Light in glass: about 200,000 km per second | | x
# The long way | A question from Mumbai to Virginia and back. Even light needs its time.
u>s page please | r
s>u here | r
t: at least 130 ms, in real life about 200 | r
n: | r | | 2 × 13,000 km ÷ 200,000 km/s = 130 ms. No server can beat that
# Zones are close together | Within a Region the zones are only some kilometres apart. That takes about a millisecond, so databases can write to two zones at once.
a>b | t
b>c | t
t: zone to zone: about 1 ms | t
n: | t | | Near enough to work together, far enough to fail separately
# The edge is around the corner | AWS has hundreds of <b>edge locations</b> in many cities. They keep copies of what many people want.
u>e picture please | g
e>u here | g
t: a few ms | t
n: | g | | Copies: CloudFront. No servers of yours run there
# Or move closer | If most customers live in India, a <b>Region in Mumbai</b> is the better choice.
r: . | t | | Region ap-south-1 (Mumbai)
u>s page please | t
s>u here | t
t: 10 to 30 ms | t
n: | t | | Choose a Region by law, distance, services, price
# Which word is which? | Region: a place on the map. Zone: one or more data centres there. Edge: a small branch for copies.
t: – | x
!r
!a b c
!e
n: | t | | Data never leaves a Region on its own. You must ask for it
`),
anim("What lives where?","Global, regional and zonal services",`
zone g 0,0,12,1.6 Global: there's only one | | v
box g1 0.3,0.4,2.6 IAM | users, roles | v
box g2 3.2,0.4,2.6 Route 53 | names | v
box g3 6.1,0.4,2.6 CloudFront | copies | v
zone r 0,1.9,12,3.6 One Region | | b
box r1 0.3,2.3,2.6 S3 | several zones | b
box r2 3.2,2.3,2.6 DynamoDB | several zones | b
box r3 6.1,2.3,2.6 Lambda, SQS | several zones | b
zone z 0.3,3.5,11.4,1.8 One zone | | t
box z1 0.6,3.9,2.4 EC2 server | one zone | t
box z2 3.3,3.9,2.4 EBS disk | one zone | t
box z3 6,3.9,2.4 Subnet | one zone | t
box z4 8.7,3.9,2.7 NAT gateway | one zone | t
note n 0,5.8,12 If a zone fails: what's still there? | | x
# The zone fails | Everything that lives in only one zone is gone for now.
z: . | r
z1: gone | r
z2: gone | r
z3: gone | r
z4: gone | r
n: | r | | These need a twin in a second zone, and you must build it yourself
# One floor up, nothing happens | S3, DynamoDB, Lambda and SQS work in several zones by themselves.
!r1 r2 r3
n: | t | | Regional services survive this without your help
# The disk is tied to its zone | A new server in zone b can't attach the old disk. The way there is a <b>snapshot</b>: it lives in the Region.
z2: snapshot helps | g
n: | g | | Snapshot in the Region → new disk in any zone
# The hidden trap | Servers in two zones, but only one NAT gateway in zone a. If that zone fails, the healthy servers in zone b can't reach the internet either.
z4: forgotten | r
n: | r | | One NAT gateway per zone, or a regional NAT gateway
# Ask this for every service | Does it live in a zone, in a Region, or everywhere? Then you know what you have to double.
z: . | t
z1: one zone | t
z2: one zone | t
z3: one zone | t
z4: one zone | t
!g1 r1 z1
n: | t | | Zone: double it. Region: copy it for disasters. Global: done
`));

into("iam",
anim("May Lena do that?","How IAM decides",`
pod l 0,1,2 Lena | developer | b
box r 3,1,2.6 The question | – | x
box d 6.6,0,5.2 1. Is there a deny? | | r
box a 6.6,1.1,5.2 2. Is there an allow? | | t
box i 6.6,2.2,5.2 3. Otherwise | no | x
note n 0,3.5,12 Every click and every command is checked like this | | x
# Lena reads a file | She sends who she is, what she wants and on what.
l>r s3:GetObject, file plan.pdf | b
r: GetObject | b
$ aws s3 cp s3://shop-docs/plan.pdf .
# First: does anything forbid it? | IAM looks through <b>all</b> policies for a "Deny". Nothing found.
r>d forbidden? | b
d: nothing found | t
# Then: does anything allow it? | Her group "developers" may read in this bucket. One allow is enough.
r>a allowed? | b
a: group developers: yes | t
r>l OK | t
n: | t | | No deny, at least one allow: allowed
# Lena deletes a database | Nobody ever wrote down anything about that. Then the answer is no.
d: . | r
a: . | t
l>r rds:DeleteDBInstance | b
r: DeleteDBInstance | b
r>d | b
r>a | b
a: nothing found | r
r>i | r
r>l AccessDenied | r
n: | r | | Nothing written = no. This is called implicit deny
# Lena is an administrator now, but … | The company has forbidden deleting production backups. One deny beats a hundred allows.
a: administrator: yes | t
i: no | x
l>r DeleteDBSnapshot | b
r: DeleteDBSnapshot | b
r>d forbidden? | b
d: yes, production | r
r>l AccessDenied | r
n: | r | | An explicit deny always wins
`),
anim("A server without a password","How a role works",`
pod s 0,0.8,2.6 EC2 server | shop program | t
box m 3.6,0.8,2.8 169.254.169.254 | metadata service | g
box t 7.2,0.8,2.2 STS | gives out keys | v
disk b 10.1,0.8,1.8 S3 | invoices | b
box? k 0,2.2,5 Keys | – | r
note n 0,3.5,12 The program wants to read invoices from S3 | | x
# How not to do it | Somebody writes their own access key into the program. It ends up in Git, and in the evening strangers are using the account.
+k
k: AKIA… in the code, valid forever | r
s>b with a fixed key | r
n: | r | | Long-lived keys are the most common way in
# Better: a role | The server gets a <b>role</b>, like a uniform. The role says: may read invoices.
-k
s: role shop-read | t
n: | t | | The program contains no secret at all
# Show me my keys | The program asks an address that can be reached only from inside this server. With IMDSv2 it first fetches a token.
$ TOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token \\
~      -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
s>m PUT: token please | g
m>s token | g
s>m my role's keys? | g
t>m temporary keys | v
m>s keys | g
+k
k: ASIA…, valid for a few hours | t
# Now to S3 | S3 checks the keys and the role's rights. The SDK does all of this by itself.
s>b GetObject | t
b>s invoice | b
# They expire by themselves | Before that happens, the SDK fetches new ones. Stolen keys are worthless soon.
k: expired | x
m>s new keys | g
k: new ones, valid again | t
n: | t | | Roles for servers, functions, containers and people from other accounts
`),
anim("Read a policy aloud","Effect, action, resource, condition",`
box e 0,0,2.9 Effect | Allow | t
box a 3,0,2.9 Action | s3:GetObject | b
box r 6,0,2.9 Resource | shop-docs/* | v
box c 9,0,2.9 Condition | – | x
pod w 0,1.6,2.6 Request | | b
box q 4.6,1.6,2.8 Does it fit? | | x
box o 9.2,1.6,2.6 Answer | | x
note n 0,3,12 Every sentence in a policy has the same parts | | x
# Read it like a sentence | "<b>Allow</b> to <b>read objects</b> in the bucket <b>shop-docs</b>." That's all a policy is.
$ cat policy.json
~ { "Effect": "Allow",
~   "Action": "s3:GetObject",
~   "Resource": "arn:aws:s3:::shop-docs/*" }
!e
!a
!r
# A request that fits | Read, in this bucket. All parts match.
w: GetObject shop-docs/a.pdf | b
w>q | b
q: yes, all parts | t
q>o | t
o: allowed | t
# The classic mistake | Listing the bucket is a different action, and it concerns the <b>bucket itself</b>, not the files in it.
w: ListBucket shop-docs | b
w>q | b
q: no, other action | r
q>o | r
o: denied | r
n: | r | | ListBucket needs arn:aws:s3:::shop-docs without /*
# Add a condition | Now only from the office network, and only with MFA.
c: only from 203.0.113.0/24 | g
w: GetObject from home | b
w>q | b
q: condition not met | r
q>o | r
o: denied | r
n: | g | | Conditions: address, MFA, tag, Region, time
# As little as possible | Give only what's needed, and add more when somebody asks. That's <b>least privilege</b>.
c: . | x
a: s3:* on * | r
n: | r | | A star in action and resource = full power. Almost never right
w: anything at all | r
w>q | r
q: always fits | r
q>o | r
o: allowed | r
`),
anim("The first five minutes of an account","Protect the root user",`
box r 0,0.6,2.6 Root user | can do everything | r
box m 3.2,0.6,2.6 MFA | missing | x
box a 6.4,0.6,2.6 Admin role | – | x
box b 9.5,0.6,2.4 Budget | – | x
pod t 0,2,2.6 Thief | has the password | r
pod y 3.2,2,2.6 You | | b
note n 0,3.3,12 A brand-new account. What comes first? | | x
# The password alone | If it's stolen, everything belongs to the thief: data, servers, credit card.
t>r password | r
r: taken over | r
n: | r | | Root can do everything, even close the account
# A second lock | With MFA, the password is no longer enough. You also need your phone or a security key.
r: can do everything | g
m: switched on | t
t>r password | r
r/t code missing
n: | t | | First step: MFA for root. And no access keys for root
# Work with something else | For everyday work you use a role through <b>Identity Center</b>. Root stays locked away.
a: for every day | t
y>a sign in | t
r: locked away | x
n: | t | | Root only for a few jobs, such as closing the account
# An alarm for the bill | A budget sends you a mail before it gets expensive.
b: mail at $5 | t
b>y mail | g
# Done | Five minutes, and you're safer than many companies.
!m a b
n: | t | | MFA, no root keys, a role for every day, a budget
`));

into("vpc",
anim("=A VPC with six subnets, built step by step","From an empty field to a small town",`
zone v 0,0,12,4.4 VPC 10.0.0.0/16 | | b
box? i 4.8,0.4,2.4 Internet gateway | the gate | a
zone? a 0.3,1.6,5.5,2.6 Subnet A 10.0.1.0/24 | | x
zone? b 6.2,1.6,5.5,2.6 Subnet B 10.0.2.0/24 | | x
pod? w 0.6,2,2.4 Web server | 10.0.1.10 | t
pod? d 8.9,2,2.5 Database | 10.0.2.20 | v
box? ra 0.6,3.1,4.9 Route table A | local only | g
box? rb 6.5,3.1,4.9 Route table B | local only | g
note n 0,4.7,12 65,536 addresses, and nobody inside yet | | x
# A fence around the field | A <b>VPC</b> is your own network in AWS. /16 gives you 65,536 addresses.
!v
n: | b | | Nobody gets in, nobody gets out
# Two plots | A <b>subnet</b> is a piece of it and lives in exactly one zone. /24 gives 256 addresses, and AWS keeps 5 of them.
+a
+b
n: | b | | 256 − 5 = 251 usable addresses per subnet
# Two residents | They can already talk to each other: every route table contains the line "local".
+ra rb
+w
+d
w>d hello | t
n: | t | | Inside the VPC, the way is always there
# A gate to the internet | An <b>internet gateway</b> alone changes nothing. Nobody knows the way to it yet.
+i
w/i no route
n: | r | | A gate without a road
# The road | Now route table A gets the line: "everything else → internet gateway". That makes subnet A <b>public</b>.
ra: 0.0.0.0/0 → internet gateway | t
a: . | t | | Public subnet 10.0.1.0/24
w>i | t
b: . | v | | Private subnet 10.0.2.0/24
n: | t | | Public or private: only the route table decides
`),
anim("Out, but not in","The NAT gateway",`
box i 0,0.4,2.4 Internet | updates | x
box g 3.2,0.4,2.2 Internet gateway | | a
zone p 6,0,6,1.7 Public subnet | | t
box t 6.3,0.4,2.8 NAT gateway | 52.1.1.1 | g
zone q 6,2,6,1.7 Private subnet | | v
pod s 6.3,2.4,2.8 App server | 10.0.2.15 | v
box l 0,2.2,5.6 NAT's notebook | empty | x
note n 0,4,12 The app server needs updates, but nobody may visit it | | x
# The question goes out | The server has no public address. Its route table says: everything else → NAT gateway.
s>t get updates | b
t: 52.1.1.1 | g
# NAT puts its own address on it | It notes who asked, and sends the question on with its own address.
l: 10.0.2.15 : 44321 → port 1024 | g
t>g from 52.1.1.1 | g
g>i | g
# The answer finds its way back | NAT looks in its notebook and passes it on.
i>g answer to 52.1.1.1 | t
g>t | t
t>s for 10.0.2.15 | t
n: | t | | It works because the question came from inside
# Somebody knocks | There's no entry in the notebook for this, so NAT throws it away.
i>g hello? | r
g/t nobody asked
n: | r | | From outside, no new connection gets in
# What it costs | NAT costs money per hour <b>and</b> per gigabyte. If your server loads terabytes from S3, it adds up.
l: 10 TB from S3 through NAT: about $450 | r
n: | r | | Ways to S3 and DynamoDB: use a gateway endpoint instead. It's free
`),
anim("Two guards at the door","Security group and network ACL",`
pod u 0,1.2,2.2 Visitor | port 51000 | b
zone n1 3.2,0.4,8.8,2.6 Subnet with a network ACL | | g
box a 3.6,1.2,2.6 Network ACL | reads every packet | g
box s 6.9,1.2,2.4 Security group | remembers | t
pod w 9.9,1.2,1.9 Server | port 443 | b
note n 0,3.3,12 Two guards with different characters | | x
# A visitor arrives | Both guards must let him in. Both have the rule "port 443 is allowed in".
u>a to 443 | b
a>s | b
s>w | b
# The answer goes out | The security group <b>remembers</b>: "I let him in, so he may have his answer." It needs no rule for that.
w>s answer | t
s>a lets it pass | t
n: | t | | Security group = stateful: it has a memory
# The network ACL forgets | It looks at the answer as if it had never seen this visitor. It needs a rule of its own for outgoing traffic.
a/u no rule for port 51000
n: | r | | Network ACL = stateless: it has no memory
# The cure | Allow the way back: ports <b>1024 to 65535</b> outgoing. Those are the ports the visitors' computers use.
a: out 1024–65535: yes | t
w>s answer | t
s>a | t
a>u | t
n: | t | | Both directions need a rule
# Lock somebody out | Security groups know only "allow". If you want to <b>forbid</b> one address, you need the network ACL.
a: rule 50: deny 198.51.100.7 | r
u/a 198.51.100.7
n: | g | | Rules are checked by number. The first one that fits decides
`),
anim("=A security group as source instead of an IP range","A security group as an address",`
zone v 0,0,12,3 VPC | | b
box l 0.4,0.5,2.6 Load balancer | group: lb | a
pod a1 4.6,0.5,2.4 App 1 | group: app | t
pod a2 4.6,1.7,2.4 App 2 | group: app | t
disk d 9.2,0.5,2.5 Database | group: db | v
pod x 9.2,1.7,2.5 Stranger | group: other | r
note n 0,3.3,12 Rule for the database: port 5432, but from whom? | | x
# With addresses | You write: allowed from 10.0.1.11. That works, until Auto Scaling starts a new server.
d: allows 10.0.1.11 | g
a1>d 5432 | t
a2/d 10.0.1.57 unknown
n: | r | | Addresses change every day
# With a name | Instead, you write the <b>security group</b> as the source: whoever wears the badge "app" may come in.
d: allows group app | t
a1>d 5432 | t
a2>d 5432 | t
n: | t | | New servers get the badge automatically
# The stranger | It's in the same network, but it wears a different badge.
x/d no badge
n: | t | | Being in the same VPC isn't enough
# A chain of badges | The world may reach only the balancer, only the balancer the app, only the app the database.
l>a1 | a
&l>a2 | a
a1>d | t
n: | t | | internet → lb → app → db. That's the picture the exam wants to see
# Nobody gets in by accident | If a connection hangs without any message, a security group is usually the reason: it drops silently.
l/d
n: | g | | Silence = security group or network ACL. "Refused" = the program isn't running
`),
anim("The private way to S3","Gateway and interface endpoint",`
zone v 0,0,7,3.7 VPC | | b
pod s 0.4,0.5,2.4 App server | private | t
box n1 4.2,0.5,2.4 NAT gateway | costs per GB | g
box? ge 4.2,1.6,2.4 Gateway endpoint | free | t
box? ie 4.2,2.6,2.4 Interface endpt. | 10.0.2.99 | v
disk b 9.4,0.5,2.4 S3 | pictures | b
box k 9.4,2.6,2.4 Secrets Manager | passwords | v
note n 0,4,12 S3 lives outside your VPC | | x
# Through NAT | It works, but every gigabyte costs, and the way leads out through the public door.
s>n1 | g
n1>b 10 TB | g
n: | g | | Works, but costs per gigabyte
# A side door for S3 | A <b>gateway endpoint</b> is a line in the route table: "to S3? This way." Only S3 and DynamoDB have it.
+ge
s>ge | t
ge>b 10 TB | t
n1: not needed | x
n: | t | | Free, and the traffic stays in the AWS network
# And the other services? | They need an <b>interface endpoint</b>: a network card with a private address in your subnet. It costs per hour and per gigabyte.
+ie
s>ie password? | v
ie>k | v
k>s | v
n: | v | | Interface endpoint = AWS PrivateLink
# Without any internet | Now you can remove NAT completely. The server reaches AWS services, but nothing else.
-n1
s>ge | t
s>ie | v
n: | t | | "Must not go over the internet" → endpoint
# One more lock | An endpoint can have its own policy: only this bucket. And the bucket can say: only through this endpoint.
ge: only bucket pictures | t
b: only via endpoint | t
n: | t | | So stolen keys don't work from outside
`));

into("compute",
anim("Four o'clock, and the hall fills up","Auto Scaling at work",`
pod u 0,1.4,1.8 Visitors | | b
box l 2.5,1.4,2.2 Load balancer | shares out | a
pod s1 5.6,0.2,2 Server 1 | 40% | t
pod s2 5.6,1.4,2 Server 2 | 40% | t
pod? s3 5.6,2.6,2 Server 3 | starting | g
pod? s4 8,0.2,2 Server 4 | starting | g
box w 8.6,1.4,3.3 CloudWatch | average CPU 40% | x | 40
box g 8.6,2.6,3.3 Auto Scaling group | 2 of 2–6, target 50% | v
note n 0,3.9,12 Rule: keep the average CPU at 50% | | x
# Quiet | Two servers share the visitors.
u>l | b
l>s1 | b
&l>s2 | b
# The rush begins | Both servers are sweating. CloudWatch reports the average.
u>l*4 | b
s1: 90% | r
s2: 90% | r
w: average CPU 90% | r | 90
w>g too high | r
# The group calculates | 2 servers × 90 ÷ 50 = 3.6, so 4 are needed. It starts two more.
g: 4 of 2–6, target 50% | v
+s3
+s4
n: | g | | 2 × 90% ÷ 50% = 3.6 → 4 servers
# First check, then work | The new ones get visitors only after they've passed the <b>health check</b>.
l>s3 well? | g
s3: 45% | t
s4: 45% | t
s1: 45% | t
s2: 45% | t
w: average CPU 45% | t | 45
n: | t | | 2 × 90% = 180%, shared by 4 = 45%
# Evening | Less to do. Shrinking happens slowly on purpose, so that it doesn't go up and down all the time.
s1: 20% | x
s2: 20% | x
s3: 20% | x
s4: 20% | x
w: average CPU 20% | x | 20
g: 2 of 2–6, target 50% | v
-s3 s4
n: | t | | Up fast, down slowly
`),
anim("The server that only pretends","Health checks: EC2 or load balancer?",`
box l 0.2,0.8,2.6 Load balancer | asks /health | a
pod s1 5,0,2.4 Server 1 | works | t
pod s2 5,1.6,2.4 Server 2 | works | t
pod? s3 5,1.6,2.4 Server 3 | new | t
box g 9,0.8,2.8 Auto Scaling group | checks: EC2 | v
note n 0,3,12 The program on server 2 is about to crash | | x
# The program hangs | The computer itself is running: power on, Linux alive. Only the shop doesn't answer any more.
s2: program crashed | r
# The load balancer notices | It asks for /health every 30 seconds. After 2 wrong answers it sends nobody there any more.
l>s1 /health | t
s1>l 200 | t
l>s2 /health | r
s2>l 500 | r
n: | g | | No more visitors, but the server stays
# The group sees nothing | It only asks: "Is the computer on?" Yes. So it leaves the broken server alone, forever.
g>s2 on? | v
s2>g yes | t
n: | r | | EC2 check: green. Shop: dead. And you pay for it
# The right setting | Switch the group to the <b>ELB health check</b>. Then it listens to the load balancer.
g: checks: ELB | t
l>g server 2 is ill | r
-s2
n: | t | | The broken one is thrown away …
# The replacement | … and a new one takes its place. Give it time to start, or it will be thrown away before it's ready.
+s3
l>s3 /health | t
s3>l 200 | t
n: | t | | Health check grace period: longer than the start takes
`),
anim("From a finished picture","AMI, launch template, user data",`
box a 0,0.6,2.5 AMI | Linux + program | v
box t 3.4,0.6,2.8 Launch template | size, network, role | g
box u 3.4,2,2.8 User data | start script | g
pod s1 8,0,2.2 Server | – | x
pod s2 8,1.2,2.2 Server | – | x
pod s3 8,2.4,2.2 Server | – | x
note n 0,3.8,12 How do you get 20 servers that are exactly alike? | | x
# By hand | You install each one yourself. After three, they're already different.
s1: version 1.4 | t
s2: version 1.5 | g
s3: forgot something | r
n: | r | | Nobody knows any more what's running where
# One picture for all | An <b>AMI</b> is a photo of a finished disk: system, program, settings.
a: Linux + shop 1.5 | v
s1: – | x
s2: – | x
s3: – | x
a>t | v
t: t3.medium, app group | g
n: | v | | Build it once, test it, use it a hundred times
# Start | The <b>launch template</b> says how: size, network, security group, role.
t>s1 | t
&t>s2 | t
&t>s3 | t
s1: shop 1.5 | t
s2: shop 1.5 | t
s3: shop 1.5 | t
n: | t | | All alike
# The last touches | <b>User data</b> is a script that runs at the first start. Good for small things. With big installations, every start takes minutes.
u>t | g
u: installs for 9 minutes | r
n: | r | | Ready AMI: in service fast. Script: slow at the worst moment
# A new version | New AMI, new version of the template, then an <b>instance refresh</b> replaces them one after another.
u: only settings | t
a: Linux + shop 1.6 | v
s1: shop 1.6 | t
...
s2: shop 1.6 | t
...
s3: shop 1.6 | t
n: | t | | Don't repair servers. Replace them
`),
anim("Which door for which guest?","ALB, NLB and Gateway Load Balancer",`
pod u 0,1.2,2 Visitor | | b
box a 3,0,3 Application LB | reads the page address | a
box nl 3,1.2,3 Network LB | passes on TCP, UDP | t
box g 3,2.4,3 Gateway LB | for firewalls | v
pod s1 8.4,0,2.6 /shop | 3 servers | b
pod s2 8.4,1.2,2.6 /api | 5 servers | t
pod f 8.4,2.4,2.6 Firewalls | 2 appliances | v
note n 0,3.7,12 Three balancers, three jobs | | x
# The one that reads along | The <b>ALB</b> understands HTTP. It sees the address and decides by path or host name.
u>a /shop/shoes | b
a>s1 | b
u>a /api/price | t
a>s2 | t
n: | a | | HTTP, HTTPS: ALB. Rules by path, host, header
# It can do more | It speaks HTTPS for you, sends people to the login, and works with WAF.
a: HTTPS, login, WAF | a
u>a https:// | b
a>s1 | b
# The fast one | The <b>NLB</b> doesn't read. It only looks at address and port. That's why it's extremely fast and has <b>fixed addresses</b>.
u>nl TCP 5000 | t
nl>s2 | t
n: | t | | Fixed IP, UDP, millions of requests per second: NLB
# The one for guards | The <b>GWLB</b> leads all traffic through firewall appliances and back, without anyone noticing.
u>g all packets | v
g>f | v
f>g checked | v
n: | v | | Firewall appliances from a vendor: GWLB
# For the exam | Read the words: "path", "host" → ALB. "Static IP", "UDP" → NLB. "Inspect with appliances" → GWLB.
!a
!nl
!g
n: | t | | Path or host → ALB, static IP → NLB, appliances → GWLB
`));

into("storage",
anim("A disk, a shared folder, a warehouse","EBS, EFS and S3 at work",`
pod s1 0,0.4,2.2 Server 1 | zone a | b
pod s2 0,2,2.2 Server 2 | zone b | t
disk e 4.2,0.4,2.2 EBS | zone a | g
disk f 4.2,2,2.2 EFS | all zones | t
disk o 8.6,1.2,2.6 S3 | the whole Region | v
note n 0,3.4,12 Three ways to store: block, file, object | | x
# The disk: EBS | Like the hard disk in your computer. Fast, and it belongs to <b>one</b> server in the same zone.
s1>e write | g
e>s1 read | g
n: | g | | For databases and system disks
# The second server can't reach it | Other zone, other server. Normally only one server may attach it.
s2/e other zone
n: | r | | A disk can't be shared like a folder
# The shared folder: EFS | Linux servers in all zones open the same folder at the same time, and it grows by itself.
s1>f photo.jpg | t
s2>f show me | t
f>s2 photo.jpg | t
n: | t | | Linux: EFS. Windows: FSx for Windows File Server
# The warehouse: S3 | No disk, no folder, but a web address for every file. Anyone who's allowed can fetch it, even without a server.
s1>o PUT | v
s2>o GET | v
n: | v | | Any number of files, each up to about 50 TB
# What S3 can't do | You can't change one line in the middle of a file. You always replace the whole object.
s1/o change line 7
n: | r | | So no database on S3, but pictures, backups, videos, logs
`),
anim("A photo grows old","Storage classes and a lifecycle rule",`
pod p 0,0.3,2.2 photo.jpg | day 0 | b
box a 0,1.6,2.8 Standard | $0.023 | t
box b 3,1.6,2.8 Standard-IA | $0.0125 | b
box c 6,1.6,2.8 Glacier Flexible | $0.0036 | v
box d 9,1.6,2.8 Deep Archive | $0.00099 | x
note n 0,3,12 Prices per GB and month in us-east-1, as examples | | x
# New and popular | Everybody is looking at it. It's in <b>Standard</b>: reading costs nothing extra except the request.
p>a | t
a>p*3 | t
# After 30 days | Hardly anyone looks any more. The rule moves it to <b>Standard-IA</b>: cheaper to store, but every GB read costs extra.
p @3,0.3
p: day 30 | b
n: | b | | 1 TB: $23.55 → $12.80 a month
# After 90 days | Only needed for the archive: <b>Glacier Flexible Retrieval</b>. Fetching it takes minutes to hours.
p @6,0.3
p: day 90 | v
n: | v | | Retrieval: 1–5 minutes expedited, 3–5 hours standard
# After a year | The law requires 7 years: <b>Deep Archive</b>. Fetching takes up to 12 hours, in bulk 48.
p @9,0.3
p: day 365 | x
n: | x | | 1 TB for about one dollar a month
# The traps | Each class has a minimum time: IA 30 days, Glacier 90, Deep Archive 180. If you delete earlier, you still pay for it.
n: | r | | Many tiny files? Below 128 KB, you pay for 128 KB in IA
# And if you don't know the pattern? | <b>Intelligent-Tiering</b> watches each file and moves it on its own, for a small fee per file.
p: who knows? | g
n: | t | | "Unpredictable access" in a question → Intelligent-Tiering
`),
anim("=S3 versioning, delete markers and Object Lock","Versioning, delete markers and Object Lock",`
pod u 0,0.6,2.2 Tom | | b
zone b 3.4,0,8.4,3.2 Bucket with versioning | | t
box? m 3.8,0.5,2.6 Delete marker | newest | r
box v2 6.6,0.5,2.4 report.pdf | version 2 | t
box v1 9.1,0.5,2.4 report.pdf | version 1 | x
box l 3.8,1.9,7.7 Object Lock | off | x
note n 0,3.5,12 Tom has changed the report once. Both versions exist | | x
# Tom deletes | The file seems to be gone. In truth, S3 has only put a <b>marker</b> on top of it.
u>v2 delete | r
+m
v2: hidden | x
$ aws s3 ls s3://docs/
~ (nothing)
# Nothing is lost | If you delete the marker, the file is back.
u>m delete the marker | g
-m
v2: version 2 | t
n: | t | | Deleting without a version number never destroys anything
# But whoever names the version … | … deletes for good. An attacker would do just that.
u>v2 delete version 2 | r
v2: gone forever | r
n: | r | | Versioning alone doesn't stop a villain
# The safe with a time lock | <b>Object Lock</b> in compliance mode: nobody can delete before the date, not even root.
v2: version 2 | t
l: compliance, 7 years | t
u/v2 delete version 2
n: | t | | "Nobody may change or delete it" → Object Lock, compliance mode
# Don't forget to tidy up | Old versions cost money too. A lifecycle rule removes them after a while.
l: off | x
v1: deleted after 90 days | x
n: | g | | Lifecycle: NoncurrentVersionExpiration
`),
anim("A ticket for one hour","Presigned URLs",`
pod c 0,1.2,2.2 Customer | no AWS account | b
pod s 4.6,0,2.6 Your server | has a role | t
disk b 9.4,1.2,2.4 S3 | private | v
box? k 4.6,2.4,3.4 Link with signature | valid 15 minutes | g
note n 0,3.8,12 A customer wants to download an invoice. The bucket is private | | x
# Straight to S3 | Without a signature, S3 says no. That's how it should be.
c/b 403
n: | r | | Making the bucket public would be the worst solution
# Everything through your server? | Works, but every megabyte goes through it. With big videos it does nothing else.
c>s invoice? | b
s>b | t
b>s 2 GB | r
s>c 2 GB | r
n: | g | | Your server is only carrying boxes
# Better: a ticket | The server checks who's asking and signs a link. The signature contains file, action and time.
$ aws s3 presign s3://invoices/4711.pdf --expires-in 900
~ https://invoices.s3.amazonaws.com/4711.pdf?X-Amz-Expires=900&X-Amz-Signature=…
c>s invoice? | b
+k
s>c link | g
n: | g | | Only a small text goes through your server now
# Now straight to S3 | S3 recalculates the signature. It fits, and the file comes directly.
c>b link | g
b>c 2 GB | t
n: | t | | Works for uploading too, with PUT
# Fifteen minutes later | The same link is worthless.
k: expired | r
c/b 403
n: | t | | Whoever has the link has the file, so keep the time short
`),
anim("The same file on two continents","S3 replication",`
pod u 0,0.6,2.2 Shop | writes | b
zone a 3,0,4,3 Bucket in Frankfurt | | b
zone b 7.8,0,4,3 Bucket in Dublin | | t
box o1 3.3,0.5,3.4 old.jpg | from last year | x
box? n1 3.3,1.6,3.4 new.jpg | today | b
box? n2 8.1,1.6,3.4 new.jpg | copy | t
box? o2 8.1,0.5,3.4 old.jpg | copy | t
note n 0,3.3,12 Replication was switched on this morning | | x
# A new file | S3 copies it to the other Region by itself, usually within minutes. Both buckets need <b>versioning</b>.
+n1
u>n1 PUT | b
+n2
n1>n2 copy | t
# And the old ones? | They stay where they are. Replication only applies to what's new.
!o1
n: | r | | Existing files: S3 Batch Replication
# Fetch the old ones once | <b>Batch Replication</b> copies what was there before.
+o2
o1>o2 batch | t
n: | t | | Now both are complete
# Is deleting copied too? | Delete markers only if you switch it on. Deleting a particular version: never. So a villain can't destroy both at once.
u>n1 delete version | r
-n1
n: | t | | The copy in Dublin survives
# What is it good for? | Disaster protection, law, closer customers. For a guaranteed time there's Replication Time Control.
+n1
n: | t | | CRR: another Region. SRR: the same Region, for example for logs in one place
`));

into("db",
anim("The main database dies","Multi-AZ, step by step",`
pod a 0,1.2,2.4 App | shop-db.…rds… | b
box d 3.2,1.2,2.2 Name (DNS) | → zone a | v
disk p 7,0,2.6 Main database | zone a | t
disk s 7,2.4,2.6 Standby | zone b | x
note n 0,3.8,12 The app knows only the name, never the address | | x
# Every order twice | The main database says "saved" only after the standby has it too. This is called <b>synchronous</b>.
a>d | b
d>p order 17 | b
p>s order 17 | v
s>p got it | v
p>a saved | t
# The standby doesn't help | You can't read from it. It's a spare wheel, not a second engine.
a/s read
n: | r | | Multi-AZ = safety, not speed
# Zone a fails | The database doesn't answer any more.
p: gone | r
a/p
n: | r | | RDS notices it by itself
# The name moves | RDS makes the standby the main database, and the name now points there.
s: main database | t
d: → zone b | v
n: | g | | Usually 60 to 120 seconds
# The app connects again | Same name, new address. Not a single confirmed order is missing.
a>d | b
d>s order 18 | t
s>a saved | t
n: | t | | The app must open the connection again and not remember the old address
`),
anim("The Monday report","Read replicas",`
pod c 0,0.2,2.2 Shop | customers | b
pod r 0,2.2,2.2 Reports | every Monday | g
disk p 4.8,0.2,2.6 Main database | | t | 40
disk? q 4.8,2.2,2.6 Read replica | | v | 0
box z 8.6,0.2,3.3 Shop waits | 20 ms | t
note n 0,3.6,12 Every Monday at 9, the shop is slow. Why? | | x
# Monday, 9 o'clock | The report reads millions of rows and takes away everyone's air.
c>p | b
r>p*3 all of last year | r
p: . | r | 100
z: 2 seconds | r
n: | r | | Both use the same database
# A copy only for reading | RDS builds a <b>read replica</b> and keeps it up to date.
p: . | t | 40
+q
p>q changes | v
n: | v | | Up to 15 replicas, depending on the engine
# Reports go there | The report program gets a different address. The shop has its peace.
r>q*3 all of last year | g
q: . | g | 95
z: 20 ms | t
n: | t | | You have to change the address in the program: it doesn't happen by itself
# A little behind | The copy follows <b>a moment later</b>. Somebody who has just ordered may not see it there yet.
c>p order 19 | b
r>q order 19? | g
q/r not here yet
n: | g | | Asynchronous: usually under a second, sometimes more
# Two tools, two jobs | Multi-AZ: if something breaks. Read replica: if too much is being read. You may have both.
!p
!q
n: | t | | Safety → Multi-AZ. Speed for reading → replica
`),
anim("Ask the sticky note first","A cache in front of the database",`
pod a 0,1.2,2.2 App | | b
box c 4.4,0,2.8 ElastiCache | empty | g
disk d 8.8,1.2,2.6 Database | 50 ms per question | t
box t 4.4,2.6,2.8 Answer after | – | x
note n 0,3.9,12 "Product of the day" is asked 10,000 times a minute | | x
# The first one is unlucky | Nothing on the sticky note yet. So the app asks the database …
a>c product? | g
c>a don't know | r
a>d product? | b
d>a shoe, $59 | t
t: 51 ms | r
# … and writes it down | With a time after which it no longer counts: <b>TTL</b> 60 seconds.
a>c shoe, $59, 60 s | g
c: shoe, $59 | t
# Everyone else is quick | The database isn't asked any more.
a>c*4 product? | g
c>a*4 shoe, $59 | t
t: 1 ms | t
n: | t | | One question a minute to the database instead of 10,000
# The price changes | The database says $49, the sticky note still says $59, up to 60 seconds.
d: now $49 | g
a>c product? | g
c>a $59, old! | r
n: | g | | Short TTL, or delete the note when something changes
# When does it fit? | When the same thing is read often and may be a moment old. For DynamoDB there's its own cache: <b>DAX</b>.
d: 50 ms per question | t
c: shoe, $49 | t
n: | t | | Also good for: login sessions, leaderboards, counters
`),
anim("Partitions by key hash","How DynamoDB finds things",`
pod a 0,1.2,2.2 App | | b
box h 3.2,1.2,2.4 Calculation | hash of the key | v
disk p1 8,0,2.8 Partition 1 | | t
disk p2 8,1.2,2.8 Partition 2 | | t
disk p3 8,2.4,2.8 Partition 3 | | t
note n 0,3.7,12 Table "orders". Partition key: customer number | | x
# Put something in | From the key DynamoDB calculates the partition. So it doesn't have to search.
a>h customer 4711 | b
h>p2 belongs to 2 | v
p2: orders of 4711 | t
# Fetch it | The same calculation, the same partition. It takes a few milliseconds, with ten rows or ten billion.
a>h customer 4711? | b
h>p2 | v
p2>a 3 orders | t
n: | t | | Same speed at any size, if you know the key
# Ask without the key | "All orders over $100?" Now DynamoDB has to open every partition: a <b>scan</b>. Slow and expensive.
a>p1 all? | r
&a>p2 all? | r
&a>p3 all? | r
n: | r | | Think about the questions first, then build the table
# A second register | A <b>global secondary index</b> is a copy of the table, sorted by something else, such as status.
h: index: status | g
a>h open orders? | g
h>p3 | g
p3>a | g
n: | g | | The index follows a moment later
# When DynamoDB, when SQL? | Known questions, huge load, simple data: DynamoDB. Many relations and new questions all the time: RDS or Aurora.
h: hash of the key | v
n: | t | | "Key-value, serverless, single-digit milliseconds" → DynamoDB
`));
