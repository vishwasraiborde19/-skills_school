// Beginner layer for the AWS kit. aws-deep.js injects it: START becomes a module before m-global,
// PER[id] goes after the analogy of module id. Figures use the same text format as content/basics.
const fs=require("fs"),path=require("path");
module.exports=S=>{
const window={GUIDE:{concepts:[],conceptCats:{},modules:[],bank:[]}};
new Function("window",fs.readFileSync(path.join(__dirname,"content","basics","_lib.js"),"utf8"))(window);
const B=window.__B,svg=b=>({fig:{...b.fig,svg:b.fig.svg(S)}}),fig=(...a)=>svg(B.fig(...a)),sq=(...a)=>svg(B.sq(...a));
const words=t=>({words:t.split("\n").map(x=>x.trim()).filter(Boolean).map(l=>{const i=l.indexOf(": ");return[l.slice(0,i),l.slice(i+2)];})});
const START={id:"m-start",title:"Start from zero",eyebrow:"Before module 1 · No background needed",h:"What is the cloud, and what is AWS?",tags:[],
lede:"You don't need any IT experience for this page. You'll see what a server is, what it means to rent one, how the parts of AWS are nested inside each other, and how a complete website looks in AWS. After that, the other modules have a place in your head.",
ico:"⚡",at:"Think of electricity",ap:"Long ago, every factory had its own power plant. It was expensive, and someone had to repair it. Today you plug something in and pay for what you use. The cloud does the same with computers: Amazon runs the huge machine halls, and you take as much as you need, by the second, and <b>switch it off again</b>.",
blocks:[words(`Server: A computer that works for others, for example shows your website. It usually has no screen.
Data centre: A building full of servers, with power, cooling and guards.
Cloud: Servers, storage and more that you rent over the internet.
AWS: Amazon Web Services, the cloud from Amazon. It has more than 200 services.
Service: One ready-made building block, such as S3 for files.
Account: Your own closed area at AWS, with its own bill.
Managed: AWS looks after it: updates, repairs, copies.
Serverless: You don't see any servers at all, and pay only when something runs.`),
fig("Buying or renting?","Your shop expects many visitors in December",`
[0,0,3,0]:1,2 Your own server room | r
[0,1,3,1]:3,4 In the cloud | t
a 0,0 Order 10 servers | in September | g
b 1,0 Wait 8 weeks | install, cable | g
c 2,0 December: enough? | nobody knows | r
d 3,0 January | 8 stand idle, already paid | r
e 0,1 Start 2 servers | 1 minute | b
f 1,1 December: 10 | automatically | t
g 2,1 January: 2 again | | t
h 3,1 Paid for what ran | no more | t
a>b 1
b>c 1
c>d 2 | r
e>f 3 | t
f>g 3 | t
g>h 4 | t
1. With your own machines you must guess months ahead how many you need.
2. Too few: the shop is down. Too many: money is wasted.
3. In the cloud you start servers within about a minute, and give them back when you don't need them.
4. This ability to grow and shrink is called <b>elasticity</b>. The exam asks about it in many ways.`),
fig("What's inside what?","From the world down to your server",`
[0,0,4,0] Read from left to right: each box contains the next | b
w 0,0:1 AWS account | who pays, who may do what | g
r 1,0:2 Region | a place, such as Frankfurt | b
v 2,0:3 VPC | your private network there | v
z 3,0:4 Subnet | a section in one Availability Zone | t
s 4,0:5 EC2 server | a rented computer | a
w1 0,1:1 IAM | users and roles | x
r1 1,1:2 S3, DynamoDB | in the Region, outside your VPC | x
v1 2,1:3 Load balancer | across several subnets | x
z1 3,1:4 2 or 3 of them | in different zones | x
s1 4,1:5 Disk (EBS) | attached to it | x
w>r 2
r>v 3
v>z 4
z>s 5
w-w1 1 | w
r-r1 2 | w
v-v1 3 | w
z-z1 4 | w
s-s1 5 | w
1. Everything begins with an <b>account</b>. The rules about people are valid in all Regions.
2. You choose a <b>Region</b>: usually near your users. Some services, such as S3, live here directly.
3. In the Region you make a <b>VPC</b>, a network that belongs only to you.
4. You divide it into <b>subnets</b>. Each lies in exactly one <b>Availability Zone</b>, a group of data centres. Always take at least two.
5. Your server runs in a subnet. If an exam question confuses you, draw these five boxes first.`),
fig("A whole website on AWS","The map for all modules",`
u 0,1 Users | | b
d 0,0 Route 53 | the name → address | g
c 1,0 CloudFront | pictures near the user | g
l 1,1 Load balancer | spreads requests | a
e 2,1 EC2 or Fargate | your program | t
s 2,0 S3 | pictures, files | v
r 3,1 RDS | orders, customers | v
k 3,0 ElastiCache | fast memory | r
q 2,2 SQS queue | work for later | b
w 3,2 Lambda | sends emails | t
m 1,2 CloudWatch | measures and warns | x
i 0,2 IAM | who may do what? | x
u-d 1 | g
u>c 2 | g
c>s 2 | g
u>l 3
l>e 3
e>k 4 | r
e>r 4 | v
e>q 5 | b
q>w 5 | b
m-e 6 | w
i-m 6 | w
1. The browser asks <b>Route 53</b> for the address. (Module 9)
2. Pictures come from <b>CloudFront</b>, which gets them from <b>S3</b>. (Modules 5 and 9)
3. Everything else goes to the <b>load balancer</b> and on to your program. (Modules 3 and 4)
4. The program reads from fast memory, and otherwise from the database. (Module 6)
5. What can wait goes into a <b>queue</b>. <b>Lambda</b> takes care of it. (Module 7)
6. <b>CloudWatch</b> watches everything, and <b>IAM</b> decides who may do what. (Modules 2 and 10)`),
fig("How do you talk to AWS?","Three ways, one door",`
a 0,0 Console | website, you click | b
b 0,1 CLI | commands in the terminal | b
c 0,2 Code | Terraform, SDK, CloudFormation | b
p 1,1 AWS API | the only door | a
i 2,1 IAM | may you do this? | r
s 3,0 Service | creates the server | t
t 3,2 CloudTrail | writes down who, what, when | g
a>p 1
b>p 1
c>p 1
p>i 2 | r
i>s 3 yes | t
i>t 4 | g
1. When you click in the console, the website sends a request. The command line and programs send exactly the same one.
2. So every request goes through the same check: who are you, and may you do it?
3. Only then does the service act.
4. And it's written down. For learning, click. For real projects, use code, because it can be repeated and checked.`),
{table:{head:["How you pay","Example","Think of"],rows:[["By time","An EC2 server costs money for each second it runs, a small one about 1 cent an hour","Parking"],["By amount","S3 costs about 2 cents per GB per month","A storage unit"],["By request","Lambda costs about 20 cents per million calls, plus the running time","A vending machine"],["For the way out","Data to the internet costs money, data coming in doesn't","Postage"],["For a promise","If you commit to 1 or 3 years, it's much cheaper","A season ticket"]]}},
{code:{t:"Your first steps, if you have an AWS account",src:`# 1. In the console: secure the root user with MFA, then create a budget alert
# 2. Open CloudShell (the >_ symbol at the top). The commands run there without installing anything

aws sts get-caller-identity                    # who am I?
aws ec2 describe-regions --query 'Regions[].RegionName' --output text
aws ec2 describe-availability-zones --query 'AvailabilityZones[].ZoneName' --output text

B=my-first-bucket-$RANDOM$RANDOM               # names must be unique in the whole world
aws s3 mb s3://$B                              # make a bucket
echo "hello cloud" > a.txt
aws s3 cp a.txt s3://$B/                       # upload
aws s3 ls s3://$B/                             # what's in it?
aws s3 rb s3://$B --force                      # clean up, so that nothing costs money`}},
{cards:[["How to read this kit",["Begin each module with <b>In plain words</b>","On a diagram, press <b>Next ›</b> and follow the numbers","Leave out the modules \"Under the hood\" at first","Then do the practice questions for that module"]],["Costs while learning",["Set a budget alert before anything else","Delete what you've tried out on the same day","Watch out for NAT gateways, load balancers and databases: they cost money even when nobody uses them"]]]}],
rem:["Elasticity: grow and shrink with demand. Pay for what you use.","Account → Region → VPC → subnet (one Availability Zone) → server.","Every action is a request to the API, checked by IAM and recorded by CloudTrail."],
trap:["Scalable isn't the same as elastic. Elastic also means that it gets smaller again by itself.","A subnet never spans two Availability Zones. A VPC does."],
src:[],qc:{q:"Your shop has ten times as many visitors in December as in January. Which advantage of the cloud helps most?",o:["Elasticity: servers are added and removed as needed","You get your own building","Servers never fail","Data transfer is always free"],a:[0],e:"You pay for ten servers only while you need ten."}};
const PER={
"m-global":[words(`Region: A place in the world with several data centres, such as Frankfurt (eu-central-1).
Availability Zone (AZ): One or more data centres with their own power and network.
Edge location: A small site near users that keeps copies.
Latency: How long a request takes. The further away, the longer.
High availability: It goes on even if something fails.
Disaster recovery: Coming back after a very big failure.`),
fig("What if …?","How much must fail before your shop is down?",`
a 0,0:1 One server breaks | happens often | g
b 0,1:2 One data centre burns | rare | g
c 0,2:3 A whole Region is down | very rare | r
a1 1,0:1 Two servers | | t
b1 1,1:2 Two Availability Zones | | t
c1 1,2:3 Two Regions | | t
a2 2,0:1 But both in the same building? | not enough | r
b2 2,1:2 The normal case | for nearly every exam question | t
c2 2,2:3 Expensive and complicated | only if it's really demanded | g
a>a1 1 | t
a1-a2 1 | w
b>b1 2 | t
b1-b2 2 | w
c>c1 3 | t
c1-c2 3 | w
1. A second server helps if one breaks. But if both are in one building, a power cut hits both.
2. So spread them over two <b>zones</b>. They're far enough apart not to fail together, and close enough to talk quickly.
3. Against the failure of a whole Region, only a second Region helps. If the question says "highly available", it means zones. If it says "Region failure" or "disaster", it means Regions.`)],
"m-iam":[words(`User: A person with a fixed login.
Group: Several users with the same rights.
Role: A hat with rights that you put on for a short time. It has no password.
Policy: A text that says what is allowed.
Principal: Who is asking: a user, a role or a service.
ARN: The full name of a thing in AWS.
Root user: The owner of the account. Can do everything, so use it almost never.
MFA: A second proof, such as a code on your phone.`),
fig("How to read a policy","Like a sentence: who may do what, with which thing, when?",`
e 0,0:1 "Effect": "Allow" | allowed, or Deny = forbidden | t
a 0,1:2 "Action": "s3:GetObject" | service : what | b
r 0,2:3 "Resource": "arn:aws:s3:::photos/*" | which thing | v
c 0,3:4 "Condition": { MFA: true } | only if … | g
e1 1,0:1 It's allowed … | | x
a1 1,1:2 … to read files in S3 … | | x
r1 1,2:3 … from the bucket photos … | * = all files in it | x
c1 1,3:4 … with a second factor. | (shortened here) | x
e-e1 1 | w
a-a1 2 | w
r-r1 3 | w
c-c1 4 | w
1. <b>Effect</b> is either Allow or Deny. A Deny always wins.
2. <b>Action</b>: first the service, then what is done. <code>s3:*</code> would be everything in S3.
3. <b>Resource</b>: which thing exactly. <code>photos/*</code> means the files in it. The bucket itself is <code>photos</code> without the slash. A classic mistake!
4. <b>Condition</b>: an additional requirement. Read every policy aloud as a sentence like this.`),
sq("How does a server get its rights?","Without any password in the code","Your program|on EC2 ; EC2|the server ; STS|issues passes ; S3|files"+`
1>2 1 role "shop-server", please | a
2>1 1 pass for a few hours | t
0>1 2 is there a pass? | b
1>0 2 yes, here | t
0>3 3 read photos/a.jpg + pass | v
3! 4 does the role allow it? yes
3>0 4 the file | t
1. You give the server a <b>role</b>. EC2 regularly gets a short-lived pass for it.
2. Your program asks for the pass. The AWS libraries do it by themselves.
3. It shows the pass with each request.
4. S3 checks the role's policy. No key is written down anywhere, so none can be stolen from the code. If an exam question says "access keys on the server", the right answer is nearly always "a role".`)],
"m-vpc":[words(`VPC: Your private network in one Region.
CIDR: A range of addresses, such as 10.0.0.0/16. The smaller the number after the slash, the more addresses.
Subnet: One part of it, in one Availability Zone.
Route table: The signposts: where does which address go?
Internet gateway: The door to the internet, in both directions.
NAT gateway: A one-way door: from inside to outside only.
Security group: A guard at each server. Remembers connections.
Network ACL: A guard at each subnet. Forgets everything at once.`),
fig("Public or private? The route table decides","Two subnets in the same VPC",`
i 0,1 Internet | | b
g 1,0 Internet gateway | door in both directions | a
p 2,0 Public subnet | load balancer, NAT gateway | t
n 2,1 NAT gateway | is in the public subnet | g
q 3,1 Private subnet | servers, database | v
r1 3,0 Route: 0.0.0.0/0 → internet gateway | | x
r2 3,2 Route: 0.0.0.0/0 → NAT gateway | | x
x 1,2 From the internet to a private server? | no way in | r
i>g 1
g>p 1 | t
p-r1 2 | w
q>n 3 get updates | v
n>g 3 | g
q-r2 4 | w
i>x 5 | r
1. Visitors come through the internet gateway to the public subnet.
2. What makes a subnet "public"? Only one line in its route table: <code>0.0.0.0/0</code> (everything else) goes to the internet gateway.
3. Private servers need updates. They go out through the NAT gateway.
4. Their route table points to it.
5. From the outside nobody can start a connection to them. So databases always belong in private subnets.`),
fig("Two guards: one remembers, one forgets","Someone calls your website",`
[0,0,3,0]:1,2 Security group: remembers (stateful) | t
[0,1,3,1]:3,4 Network ACL: forgets (stateless) | g
a 0,0 Request to port 443 | | b
b 1,0 Inbound rule: 443 | "I know you now" | t
c 2,0 Reply | from 443 to port 51000 | b
d 3,0 Passes | without a rule of its own | t
e 0,1 Request to port 443 | | b
f 1,1 Inbound rule: 443 | and forgets it | g
g 2,1 Reply | to port 51000 | b
h 3,1 Needs an outbound rule | ports 1024 to 65535 | r
a>b 1 | t
b>c 2
c>d 2 | t
e>f 3 | g
f>g 4
g>h 4 | r
1. The security group checks the request and remembers it.
2. The reply belongs to it, so it passes by itself.
3. The network ACL only looks at this one packet.
4. For the reply it needs a second rule. Such a reply goes to a random high port. If it's missing, the website seems dead although everything looks right.`)],
"m-compute":[words(`EC2: A rented virtual server.
Instance type: How big it is, such as t3.micro or m7g.large.
AMI: A template from which servers are started.
Load balancer (ALB, NLB): Spreads requests over several servers.
Auto Scaling group: Makes sure that the right number of servers is running.
Container: A packed program that runs the same everywhere.
Lambda: Only your function runs, when something happens. No server to look after.`),
fig("How much do you want to look after yourself?","The same program, four ways",`
a 0,0:1 EC2 | a whole server | g
b 1,0:2 ECS or EKS on EC2 | containers on your servers | v
c 2,0:3 Fargate | containers without servers | b
d 3,0:4 Lambda | only a function | t
a1 0,1:1 You: system, updates, program | | x
b1 1,1:2 You: servers, containers | | x
c1 2,1:3 You: containers | | x
d1 3,1:4 You: code | at most 30 minutes | x
a2 0,2:1 Full control | special software | g
b2 1,2:2 Many containers | well used | v
c2 2,2:3 "Least effort" with containers | | b
d2 3,2:4 Now and then, short tasks | | t
a>b 2 less
b>c 3 work
c>d 4
a-a1 1 | w
a1-a2 1 | w
b-b1 2 | w
b1-b2 2 | w
c-c1 3 | w
c1-c2 3 | w
d-d1 4 | w
d1-d2 4 | w
1. With EC2 you're responsible for everything from the operating system upwards.
2. With containers on EC2, you still look after the servers underneath.
3. With Fargate, AWS does that.
4. With Lambda you only bring code. The further right, the less work, but also the fewer possibilities. "Least operational overhead" in a question points to the right.`)],
"m-storage":[words(`Object: A file with a name and details. You read or write it as a whole.
Bucket: A container for objects in S3. Its name is unique in the world.
Block storage (EBS): A hard disk for one server.
File storage (EFS): A shared folder for many servers.
Snapshot: A backup of a disk at one moment.
Storage class: How quickly you need the data back. Slower is cheaper.
Lifecycle rule: "After 90 days, move it to somewhere cheaper."`),
fig("Which storage? Two questions","Who needs it, and how?",`
q 0,1 Who uses the data? | | b
a 1,0 One server | like a disk | g
b 1,1 Many servers at once | like a shared folder | g
c 1,2 Programs, people, the web | whole files by name | g
a1 2,0 EBS | bound to one zone | v
b1 2,1 EFS (Linux), FSx (Windows) | over several zones | a
c1 2,2 S3 | in the whole Region, nearly endless | t
a2 3,0 Operating system, database | | x
b2 3,1 Website content for 10 servers | | x
c2 3,2 Pictures, backups, logs | cheapest | x
q>a 1
q>b 2
q>c 3
a>a1 1 | v
b>b1 2
c>c1 3 | t
a1-a2 1 | w
b1-b2 2 | w
c1-c2 3 | w
1. A server needs a disk for its system and databases. That's <b>EBS</b>. It must be in the same zone as the server.
2. If many servers are to see the same files, take <b>EFS</b>. It grows by itself.
3. For everything that's stored as a whole file, <b>S3</b> is the normal choice. It's not a disk: you can't change one line in the middle, only replace the whole file.`)],
"m-db":[words(`Relational database: Tables with rows and columns, linked by keys. You ask with SQL.
NoSQL: Other shapes, such as key and value. Very fast for simple questions.
RDS: AWS looks after a normal database for you.
Aurora: AWS's own, faster version that understands MySQL and PostgreSQL.
DynamoDB: A key-value database without servers.
Multi-AZ: A second copy in another zone that takes over if needed.
Read replica: A copy that answers read requests.
Cache (ElastiCache): Keeps frequent answers in memory.`),
fig("Multi-AZ or read replica?","Two kinds of copies with two purposes",`
[0,0,3,0]:1,2 Multi-AZ: for failures | r
[0,1,3,1]:3,4 Read replica: for speed | t
a 0,0 Main database | zone A | v
b 1,0 Standby | zone B, always the same | x
c 2,0 Zone A fails | | r
d 3,0 Standby takes over | in about 1 to 2 minutes | t
e 0,1 Main database | only it accepts writes | v
f 1,1 Copy | a little behind | b
g 2,1 Reports read here | | b
h 3,1 Main one is relieved | | t
a>b 1 at once
b>c 2
c>d 2 | t
e>f 3 later
f>g 4 | t
g>h 4 | t
1. Every write is stored in both zones before it counts. In the classic version nobody can read from the standby.
2. If the main one fails, the standby takes over. The address stays the same.
3. A read replica gets the changes a little later.
4. It takes over reading, so the main one has less to do. "Highly available" points to Multi-AZ, "many read requests" to read replicas. Many systems have both.`)],
"m-decouple":[words(`Decouple: Separate two parts so that one can go on without the other.
Queue (SQS): A waiting line. Each message is meant for one worker.
Topic (SNS): An announcement. All subscribers get a copy.
Event bus (EventBridge): A switchboard that passes events on by rules.
Stream (Kinesis): A conveyor belt that several readers can read, again if they like.
Visibility timeout: A message is hidden while someone works on it.
Dead-letter queue: Where messages go that fail again and again.`),
fig("The life of a message in SQS","What if the worker crashes?",`
p 0,0 Shop | "send invoice 77" | b
q 1,0 Queue | message is waiting | a
w 2,0 Worker 1 gets it | | v
h 3,0 Hidden for 30 s | nobody else sees it | g
d 3,1 Finished: delete | | t
c 2,1 Crash | doesn't delete it | r
v 1,1 Visible again | worker 2 gets it | g
x 0,1 Failed 3 times? | dead-letter queue | r
p>q 1
q>w 2
w>h 2
h>d 3 | t
w>c 4 | r
c>v 4
v>x 5 | r
1. The shop puts the message in the queue and can go on at once.
2. A worker fetches it. For 30 seconds (you can change that) nobody else sees it.
3. When it's done, the worker <b>deletes</b> the message. Only then is it gone.
4. If it crashes, it doesn't delete it. After 30 seconds the message appears again, and someone else takes it. So nothing is lost, but something may be done <b>twice</b>.
5. After several failures it's set aside, so that it doesn't go round forever and you can look at it.`)],
"m-dr":[words(`RPO: How much data may be lost? "At most 15 minutes."
RTO: How long may it take until it works again? "At most 1 hour."
Backup: A copy for an emergency.
Failover: Switching over to the spare.
Failback: Switching back later.
Replication: Copying all the time, not only at night.`),
fig("Four ways, from cheap to fast","What's already running in the second Region?",`
a 0,0:1 Backup and restore | only copies | g
b 1,0:2 Pilot light | database runs along | b
c 2,0:3 Warm standby | everything, but small | v
d 3,0:4 Active-active | everything, full size | t
a1 0,1:1 Hours | € | x
b1 1,1:2 Tens of minutes | €€ | x
c1 2,1:3 Minutes | €€€ | x
d1 3,1:4 Nearly nothing | €€€€ | x
a2 0,2:1 Snapshots copied to Region 2 | | g
b2 1,2:2 Aurora replica, no app servers | | b
c2 2,2:3 2 app servers instead of 12 | | v
d2 3,2:4 12 app servers in each Region | | t
a>b 2
b>c 3
c>d 4
a-a1 1 | w
a1-a2 1 | w
b-b1 2 | w
b1-b2 2 | w
c-c1 3 | w
c1-c2 3 | w
d-d1 4 | w
d1-d2 4 | w
1. You have only backups. In an emergency you build everything from them.
2. The data is copied all the time. Servers are started only when needed.
3. A small version runs all the time. In an emergency it's made bigger.
4. Both work all the time. If one fails, hardly anyone notices. In the exam: find RTO and RPO in the text, then take the <b>cheapest</b> way that fits.`)],
"m-edge":[words(`DNS: The phone book of the internet: from name to address.
Route 53: The DNS service of AWS.
CDN: A network of places that keep copies near users.
CloudFront: The CDN of AWS.
Origin: Where the original is, such as an S3 bucket.
TTL: How long a copy may be used.
Health check: A regular question: "Are you still there?"
Global Accelerator: Brings requests onto AWS's own fast network early.`),
fig("The first and the second visitor","A picture from Frankfurt, seen in Tokyo",`
[0,0,3,0]:1,2 First visitor | g
[0,1,3,1]:3 Second visitor | t
a 0,0 Yuki in Tokyo | | b
b 1,0 Edge Tokyo | not here yet | g
c 2,0 S3 in Frankfurt | 9,000 km away | v
d 3,0 250 ms | + keeps a copy | r
e 0,1 Ken in Tokyo | | b
f 1,1 Edge Tokyo | there it is! | t
g 2,1 Frankfurt | has nothing to do | x
h 3,1 10 ms | | t
a>b 1
b>c 1
c>d 2
e>f 3 | t
f-g 3 | w
g-h 3 | w
1. The nearest site doesn't have the picture yet. It fetches it from the origin.
2. This takes time. But it keeps a copy for as long as the TTL says. (The times are examples.)
3. Everyone who comes afterwards gets it from next door. Faster for them, and less work and data traffic for you.`)],
"m-security":[words(`Encryption at rest: Data on the disk is locked.
Encryption in transit: Data on its way is locked (HTTPS, TLS).
KMS: Looks after keys and records each use.
CloudHSM: Your own key device that only you control.
Secrets Manager: Keeps passwords and changes them regularly.
ACM: Issues certificates for HTTPS.
WAF: A filter against attacks on websites.
Shield: Protection against floods of requests.`),
fig("Which service against what?","Follow the attacker from left to right",`
a 0,0:1 Flood of requests | | r
b 0,1:2 Tricky web request | | r
c 0,2:3 Stolen login | | r
d 0,3:4 Data copied | | r
e 0,4:5 Who did that? | | r
a1 1,0:1 Shield | + CloudFront | t
b1 1,1:2 WAF | rules for web requests | t
c1 1,2:3 GuardDuty | notices strange behaviour | t
d1 1,3:4 KMS, Macie | lock it · find personal data | t
e1 1,4:5 CloudTrail | every request, with name | t
a>a1 1 | t
b>b1 2 | t
c>c1 3 | t
d>d1 4 | t
e>e1 5 | t
1. Too many requests (DDoS): <b>Shield</b>.
2. A request that looks harmless but contains commands for the database: <b>WAF</b>.
3. Someone logs in from a strange place: <b>GuardDuty</b> looks for such patterns in the logs.
4. <b>KMS</b> locks data, and <b>Macie</b> finds out which S3 buckets contain personal data.
5. <b>CloudTrail</b> tells you who did what. Many exam questions are exactly this assignment.`)],
"m-cost":[words(`On-Demand: Pay for what runs, without a commitment. Most expensive per hour.
Savings Plan: Commit to an amount per hour for 1 or 3 years, and pay less.
Reserved Instance: Commit to certain servers or databases.
Spot: Leftover servers, very cheap. AWS may take them back with 2 minutes' notice.
Right-sizing: Don't rent bigger than you need.
Cost Explorer: Shows where the money goes.
Budget: Warns you before it gets expensive.`),
fig("Which price for which work?","Three questions, one after the other",`
q 0,0 May it be interrupted? | and start again later | b
q2 1,0 Does it run all the time? | for at least a year | b
q3 2,0 Short or unpredictable | | b
a 0,1 Spot | up to 90% cheaper | t
b 1,1 Savings Plan | up to 72% cheaper | v
c 2,1 On-Demand | full price, free to stop | g
a1 0,2 Calculating videos, tests | | x
b1 1,2 The shop's basic load | | x
c1 2,2 A new project | | x
m 3,1 The mix | base: plan, peaks: On-Demand, rest: Spot | a
q>q2 2 no
q2>q3 3 no
q>a 1 yes | t
q2>b 2 yes | v
q3>c 3 | g
a-a1 1 | w
b-b1 2 | w
c-c1 3 | w
c>m 4
1. Work that can stop at any time and go on later: <b>Spot</b>. Never for your only database.
2. What runs day and night anyway: commit yourself and save.
3. Everything else: On-Demand.
4. Real systems mix all three. And don't forget the cheapest server: the one you <b>switch off</b>.`)]};
return{START,PER,...require("./aws-expert.js")({fig,sq,words}),COURSE:require("./aws-course.js")({fig,sq,words}),issues:window.__W.map(x=>"layout "+x)};
};
