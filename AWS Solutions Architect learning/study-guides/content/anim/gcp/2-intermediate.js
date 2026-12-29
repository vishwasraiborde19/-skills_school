// ===== INTERMEDIATE =====
into("vpc",
anim("One network around the world","Frankfurt talks to Singapore, privately",`
zone v 0,0,11.8,3.3 VPC shop-net (global) | b
box a 0.4,0.9,2.8 web-eu | 10.10.0.5 | b
box b 0.4,2.1,2.8 db-eu | 10.10.0.9 | v
box c 8.6,0.9,2.8 web-asia | 10.20.0.7 | b
box g 4.5,1.5,2.8 Google's network | fibre, undersea | x
note n 0,3.9,11.8 In AWS you'd now need two VPCs and a connection. What about here? | | x
# Two subnets | One in europe-west3, one in asia-southeast1. Both in the same network.
a: subnet eu | t
c: subnet asia | t
n: | t | | The subnet belongs to a region, the network to nobody. Routes between subnets exist by themselves
# A private question | The web server in Singapore asks the database in Frankfurt.
c>g | v
g>b | v
b: from 10.20.0.7 | v
n: | v | | No gateway, no peering, no public address. Only the distance costs about 160 ms and traffic fees
# The firewall is everywhere | It isn't a device, but a rule at each VM.
b: only port 5432 | r
n: | r | | The rule names the web servers as the source, not address ranges
# One zone more | A VM in zone c gets an address from the same subnet.
a: zone a and c | t
n: | t | | A subnet covers all zones of its region. When moving to another zone, the range stays
`),
anim("Which firewall rule wins?","Priority, target, direction",`
box p 0,1.2,2.6 Packet | tcp:22 from the internet | b
box r1 3.6,0,4 Rule 900 | allow 22 from IAP | t
box r2 3.6,1.2,4 Rule 1000 | deny 22 from 0.0.0.0/0 | r
box r3 3.6,2.4,4 Implied 65535 | deny all incoming | x
box v 9,1.2,2.7 VM | web-eu | b
note n 0,3.9,11.8 Somebody on the internet tries SSH. An administrator comes in through IAP | | x
# From the internet | The rules are tried from the smallest number upwards.
p>r1 | x
r1: source doesn't match | x
n: | x | | 35.235.240.0/20 is IAP. The attacker comes from somewhere else
# The first match decides | Rule 1000 matches: denied. The rest isn't read any more.
p>r2 | r
r2: match → deny | r
n: | r | | Without this rule, the implied one would have refused as well. But the hit can be logged here
# Now the administrator | The packet comes from IAP's range.
p: tcp:22 from IAP | t
p>r1 | t
r1: match → allow | t
r1>v | t
v: login by IAM | t
n: | t | | IAP has already checked the login, the device and the rights
# The answer | It needs no rule of its own.
v>r1 | t
r1>p | t
r1: known connection | t
n: | t | | The rules are stateful: whatever was allowed in may also answer
`));
into("lb",
anim("One address, two regions, one failure","What anycast does",`
box u 0,0,2.6 Customer Madrid | | b
box w 0,2.4,2.6 Customer Sydney | | b
box g 4,1.2,3 Load balancer | 34.120.0.10 | a
box e 8.6,0,3 europe-west1 | healthy | t
box s 8.6,2.4,3 australia-se1 | healthy | t
note n 0,3.9,11.8 Both type the same address. Who answers whom? | | x
# Into the nearest entrance | The address is announced in over 80 places.
u>g | b
w>g | b
n: | b | | Madrid comes in near Madrid, Sydney near Sydney. DNS has nothing to do with it
# To the nearest region | With free capacity, and healthy.
g>e | t
g>s | t
n: | t | | The decision is made per request, not per customer
# Europe fails | The health check gets no answer.
e: unhealthy | r
n: | r | | After several failed checks, the backend is out
# Madrid flies further | The same address, another region.
u>g | b
g>s | g
s: twice the traffic | g
n: | g | | Slower, but it works. No customer has to wait for a DNS change
# Back again | As soon as the check is green, the traffic returns.
e: healthy | t
g>e | t
n: | t | | The condition: both regions have the data. That's the harder part
`));
into("compute",
anim("Self-healing: 3 o'clock at night","Health check and managed instance group",`
box g 0,1.2,2.8 Group shop | wants 3 | a
box a 4,0,3 VM 1 | zone a | t
box b 4,1.2,3 VM 2 | zone b | t
box c 4,2.4,3 VM 3 | zone c | t
box h 8.8,1.2,3 Health check | /healthz | g
note n 0,3.9,11.8 The program on VM 2 has used up its memory. The machine itself is running | | x
# Everything's green | Every 10 seconds, a question to each VM.
h>a | t
&h>b | t
&h>c | t
n: | t | | The question goes to the program, not to the operating system
# No answer | Three times in a row.
b: hangs | r
h>b | r
h: VM 2 unhealthy | r
n: | r | | A CPU alarm would have seen nothing: the processor is idle
# Delete and rebuild | The group makes a new VM from the template.
g>b | a
b: new, starting | g
n: | g | | An initial delay keeps the group from killing a VM that's still starting
# As if nothing had happened | In the morning, there's a line in the log.
b: running | t
h>b | t
n: | t | | That's why nothing important may lie on the VM: state belongs in the database
`),
anim("Rolling update with a canary","From version 7 to version 8",`
box t 0,1.2,2.6 Group | 10 VMs | a
box o 4,0,3.6 Version 7 | 10 VMs | b
box w 4,2.4,3.6 Version 8 | 0 VMs | x
box m 9,1.2,2.8 Metrics | errors 0.1% | g
note n 0,3.9,11.8 How does a new version get to customers without a night shift? | | x
# A tenth first | One VM gets the new template.
t>w | t
w: 1 VM | t
o: 9 VMs | b
n: | t | | target-size=10%. The load balancer sends about a tenth of the requests there
# Look | Ten minutes, the same questions to both.
w>m | g
o>m | g
m: v8: 0.1% | t
n: | g | | Compare the new version with the old one at the same time, not with yesterday
# The rest | Three more VMs at a time, and never fewer than 10 ready.
w: 4 VMs | t
o: 6 VMs | b
n: | t | | max-surge = 3 more, max-unavailable = 0 fewer
# Done | All on version 8.
w: 10 VMs | t
o: 0 VMs | x
n: | t | | The old template still exists
# And if it had gone wrong? | The same command with the old template.
w: 0 VMs | r
o: 10 VMs | b
n: | b | | Going back is an update too. That's why it's practised with every release
`));
into("gke",
anim("Autopilot: you order pods, not nodes","A deployment looks for room",`
box d 0,1.2,2.6 Deployment | 3 pods, 500m CPU | b
box k 3.6,1.2,2.8 Scheduler | | x
box a 7.4,0,4.2 Node 1 | full | x
box b 7.4,2.4,4.2 Node 2 | – | x
note n 0,3.9,11.8 You've never created a node. Where do the pods run? | | x
# Pods wait | No node has room for them.
d>k | b
k: 3 Pending | g
n: | g | | The scheduler reads the requests. What a pod really uses isn't known yet
# Google adds a node | Autopilot sees the waiting pods.
b: starting | g
k>b | g
n: | g | | Size and type follow from the pods' requests, for example Spot, GPU or Arm
# They're running | The node is ready.
b: 3 pods | t
k: 0 Pending | t
n: | t | | You pay for 3 × 500m CPU plus memory, not for the whole machine
# At night | The autoscaler goes down to 1 pod.
d: 1 pod | b
b: 1 pod | t
n: | t | | The empty room on the node isn't your problem any more
# The price of comfort | Some things aren't possible.
d: privileged: true | r
k: refused | r
n: | r | | Privileged pods and access to the host are blocked. If you need them: Standard
`));
into("serverless",
anim("One instance, eighty requests","Why Cloud Run needs fewer instances than you think",`
box r 0,1.2,2.6 Requests | 0 per second | b
box c 4,1.2,2.8 Cloud Run | 0 instances | a
box a 8.4,0,3.4 Instance 1 | – | x
box b 8.4,1.2,3.4 Instance 2 | – | x
box d 8.4,2.4,3.4 Instance 3 | – | x
note n 0,3.9,11.8 At night nobody comes. In the morning, an advertisement is shown on television | | x
# The first request | An instance must start first.
r: 1 request | b
r>c | b
c>a | g
a: starting | g
n: | g | | This is the cold start: load the image, start the container, open the port
# Many at the same time | The same instance takes up to 80 requests.
a: 60 of 80 | t
r: 60 at once | b
n: | t | | While one request waits for the database, others can calculate. A Lambda instance normally takes one
# More | Cloud Run aims at about 60% of the possible load and starts more in time.
r: 200 at once | b
c>b | g
c>d | g
b: 68 of 80 | t
d: 66 of 80 | t
a: 66 of 80 | t
n: | t | | Without a limit, it would go on like this until the database gives up. So set max-instances
# Quiet again | Idle instances are kept for a while, then switched off.
r: 0 | x
a: idle | x
b: gone | x
d: gone | x
n: | x | | Idle instances normally cost nothing, unless you order minimum instances
# Goodbye | Before the end comes SIGTERM, then 10 seconds.
a: SIGTERM | r
n: | r | | Finish the work, close connections. After that comes SIGKILL
`),
anim("Bring a revision to customers carefully","Traffic splitting",`
box u 0,1.2,2.6 Customers | 100% | b
box s 3.6,1.2,2.8 Service shop | one URL | a
box a 8,0,3.6 Revision 41 | 100% | t
box b 8,2.4,3.6 Revision 42 | – | x
note n 0,3.9,11.8 The new version is finished. How does it get out without a risk? | | x
# Deploy without customers | The revision exists, but gets nothing.
$ gcloud run deploy shop --source=. --no-traffic --tag=green
b: 0%, tag green | g
n: | g | | With the tag, it has an address of its own: green---shop-…run.app. You can test in peace
# Five percent | A small group finds mistakes.
s>b | g
s>a | t
a: 95% | t
b: 5% | g
n: | g | | Chosen at random per request. For the same customer each time, switch on session affinity
# All | The numbers are good.
a: 0% | x
b: 100% | t
s>b | t
n: | t | | The old revision costs nothing, but stays
# Back in seconds | An error after all.
a: 100% | t
b: 0% | r
s>a | t
n: | t | | No new build, only a different split. That's the real advantage
`));
into("storage",
anim("A file grows old","Lifecycle rules save money",`
box f 0,1.2,2.6 invoice.pdf | day 0 | b
box l 3.4,1.2,2.6 Rules | checks daily | a
box s 7,0,2.3 Standard | – | x
box n1 9.6,0,2.3 Nearline | – | x
box c 7,2.4,2.3 Coldline | – | x
box z 9.6,2.4,2.3 Archive | – | x
note n 0,3.9,11.8 10 million invoices, read often in the first month, then hardly ever | | x
# New | Kept in Standard.
f>s | b
s: here | t
n: | b | | Most expensive to keep, free of charge to read
# 30 days old | The rule moves it.
f: day 30 | g
l>n1 | g
s: – | x
n1: here | t
n: | g | | The name stays, the address stays, the program notices nothing
# 90 and 365 days | Again and again one step cheaper.
f: day 365 | g
l>c | g
l>z | g
n1: – | x
z: here | t
n: | g | | Changing the class by a lifecycle rule costs an operation, but no retrieval fee
# An auditor wants to see it | After two years.
f: day 730 | v
z>f | v
n: | v | | It's there within milliseconds. In AWS's deep archive, you'd wait for hours. But reading costs a fee
# Deleted too early | What if you delete it on day 100 of 365?
z: 265 days are paid | r
n: | r | | The minimum duration is charged anyway. So Archive is only for what really stays
`));
into("db",
anim("Cloud SQL loses its zone","What HA does, and what it doesn't",`
box a 0,1.2,2.6 Shop | 10.10.0.20 | b
box p 4,0,3.4 Primary, zone a | writes | t
box s 4,2.4,3.4 Standby, zone b | waits | x
box d 8.6,1.2,3.2 Disk in 2 zones | same content | v
note n 0,3.9,11.8 A regional instance. Lightning strikes zone a | | x
# Normal | Every write goes to both zones before it's confirmed.
a>p | t
p>d | v
n: | v | | Synchronous. A confirmed order is in both zones
# Zone a is gone | A heartbeat every second stays away.
p: no answer | r
a: errors | r
n: | r | | Several missing heartbeats, so that a hiccup isn't mistaken for a failure
# The standby takes over | Same address, same disk content.
s: is now primary | t
a>s | t
s>d | v
n: | t | | About 60 seconds. Existing connections break, so the program must connect again
# What HA can't do | Somebody types DELETE without WHERE.
a: DELETE FROM orders | r
d: empty in both zones | r
n: | r | | The mistake is also saved twice, perfectly
# For that there's PITR | Point-in-time recovery to one second before.
$ gcloud sql instances clone shop-db shop-fixed --point-in-time=2026-12-27T09:59:59Z
d: copy from 9:59:59 | t
n: | t | | It becomes a new instance. Then copy the lost rows back
`));
into("events",
anim("A message that nobody acknowledges","Ack, deadline, dead letters",`
box t 0,1.2,2.4 Topic | orders | a
box s 3.2,1.2,2.8 Sub billing | deadline 60 s | t
box w 7,1.2,2.4 Worker | ready | b
box d 9.8,1.2,2.1 Dead letters | empty | x
note n 0,2.9,11.8 Order 4711 has a strange character in the address. The worker crashes on it | | x
# Delivered | The message is only lent, for 60 seconds.
t>s | a
s>w | t
w: 4711 | b
n: | b | | During this time, no other worker gets it
# No ack | The worker crashes. The time runs out.
w: crash | r
s: 4711 again | g
n: | g | | Pub/Sub doesn't know why. It only sees: no answer
# And again | Second attempt, third attempt …
s>w | r
w: crash | r
s: attempt 5 | r
n: | r | | With a retry policy, the pause grows from 10 up to 600 seconds. That spares everyone
# Put aside | After 5 attempts, off to the dead-letter topic.
s>d | r
d: 4711 | r
w: 4712 ✓ | t
n: | t | | The others go on. An alert reports the first dead letter
# Repair and replay | The mistake in the program is fixed.
d>t | t
s>w | t
w: 4711 ✓ | t
d: empty | x
n: | t | | The order wasn't lost, and nobody had to search for it in a log
`));
into("analytics",
anim("What does this query cost?","Columns and partitions",`
box q 0,1.2,2.8 Query | | b
box a 4,0,2.2 customer | 2 TB | x
box b 6.5,0,2.2 total | 1 TB | x
box c 9,0,2.6 comment | 7 TB | x
box p 4,2.4,7.6 Partitions: 1,000 days | 10 TB in total | x
note n 0,3.9,11.8 A table with orders of about three years, 10 TB. You only want one day | | x
# SELECT * LIMIT 10 | Ten rows come out. What's read?
q: SELECT * LIMIT 10 | r
a: read | r
b: read | r
c: read | r
q>c | r
n: | r | | All columns, all days: 10 TB. LIMIT only shortens the output
# Only two columns | The comments aren't touched.
q: customer, total | g
a: read | g
b: read | g
c: – | x
q>a | g
n: | g | | 3 TB. Each column is stored by itself
# Only one day | WHERE created is in one partition.
q: + WHERE one day | t
p: 1 of 1,000 days | t
q>p | t
>>> round(3 / 1000 * 1024, 2)
~ 3.07
n: | t | | About 3 GB. The same answer, more than three thousand times cheaper than at first
# Look before you pay | A dry run costs nothing.
$ bq query --use_legacy_sql=false --dry_run 'SELECT customer, SUM(total) FROM shop.orders WHERE …'
q: dry run | v
n: | v | | And require_partition_filter stops anyone who forgets the day
`));
