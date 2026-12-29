// Sources: docs.cloud.google.com, read December 2026: iam/allow-policies (etag), nat/ports-and-addresses, compute/live-migration-process, kubernetes-engine/workload-identity,
// run/about-instance-autoscaling, storage/request-preconditions and consistency, spanner/life-of-reads-and-writes, bigtable/overview, pubsub/architecture, bigquery/query-plan-explanation, security/encryption/default-encryption
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("iam",anim("=Two administrators, one policy: the etag","Read, change, write, without losing anything",`
box l 0,0,2.8 Lena | adds the shop | b
box t 0,2.4,2.8 Tom | adds the auditor | v
box p 4.6,1.2,7 Allow policy | etag BwA1, version 1 | a
note n 0,3.9,11.8 A policy is always written as a whole. What if two people do it at the same time? | | x
# Both read | They get the same content and the same etag.
p>l | b
&p>t | v
l: has BwA1 | b
t: has BwA1 | v
n: | b | | getIamPolicy returns the list of role bindings, the version and the etag
# Lena writes first | Her etag still matches.
l>p | t
p: + shop, etag BwB2 | t
l: ✓ saved | t
n: | t | | With every change, the policy gets a new etag
# Tom writes his copy | He sends BwA1. But that's out of date.
t>p | r
t: 409, conflict | r
n: | r | | Without the etag, his write would have silently deleted Lena's line
# Again from the start | Read, add, write.
p>t | v
t: has BwB2 | v
t>p | t
p: + shop + auditor | t
n: | t | | gcloud's add-iam-policy-binding does exactly this for you, set-iam-policy with an old file doesn't
# In Terraform | Three resources with very different effects.
$ google_project_iam_member    adds one line
$ google_project_iam_binding   owns the whole role
$ google_project_iam_policy    owns everything
n: | r | | The last one removes every line that isn't in the code. Even Google's service agents
`));
low("vpc",anim("=How Cloud NAT hands out ports","64,512 ports per address",`
box v 0,0,3 VM report | 10.10.0.8 | b
box w 0,2.4,3 1,100 other VMs | | x
box g 4.4,1.2,3.2 NAT settings | 64 ports per VM | a
box a 9,0,2.8 34.90.1.1 | 64,512 ports | t
box b 9,2.4,2.8 34.90.1.2 | – | x
note n 0,3.9,11.8 There's no NAT machine. Each host translates the addresses of its own VMs. With which ports? | | x
# One address | An IP address has 65,536 ports. The first 1,024 aren't used.
>>> 65536 - 1024
~ 64512
a: 64,512 ports | t
n: | t | | For TCP and once more for UDP
# Each VM gets its share | By default 64 ports, reserved in advance.
>>> 64512 // 64
~ 1008
g>a | t
v: 64 ports | t
n: | t | | One address is enough for 1,008 VMs. With number 1,009, a second address is needed
# The second address | With automatic allocation, it comes by itself.
g>b | g
b: 93 VMs | g
w: 64 ports each | g
n: | g | | A partner only allows your address? Then reserve it by hand, and calculate how many you need
# Too many calls to the same target | A port may only be used once per destination address and port.
v>a | r
v: 65th connection: lost | r
n: | r | | The log says OUT_OF_RESOURCES. To different targets, the same port can be used again
# Give more | Or let the number grow by itself.
$ gcloud compute routers nats update eu-nat --router=nat-router --region=europe-west3 --enable-dynamic-port-allocation --min-ports-per-vm=64 --max-ports-per-vm=4096
g: 64 to 4,096 | t
v: 512 ports | t
n: | t | | Not together with endpoint-independent mapping. Reusing connections in the program helps even more
`));
low("compute",anim("=Live migration in three stages","The VM moves, and the program notices almost nothing",`
box s 0,0.2,4 Host A (source) | VM is running | t
box t 7.8,0.2,4 Host B (target) | | x
box m 0,2,4 Memory, 64 GB | | b
box k 7.8,2,4 Copy | 0 GB | x
note n 0,3.7,11.8 Host A must be repaired. The VM on it is processing payments | | x
# Notice | The metadata server announces the maintenance.
$ curl -H 'Metadata-Flavor: Google' http://metadata.google.internal/computeMetadata/v1/instance/maintenance-event
s: MIGRATE_ON_HOST_MAINTENANCE | g
n: | g | | A program can react, for example hand over its leader role in good time
# Source brownout | The VM keeps running. Meanwhile its memory is copied.
m>k | b
k: 60 GB, some already old | g
m: changed pages are noted | b
n: | b | | How long it takes depends on the size of the memory and how quickly pages change
# Again and again the rest | Only pages that have changed in the meantime.
m>k | b
k: 63.9 GB | t
n: | b | | Until another round is hardly worth it. An algorithm decides this
# Blackout | The VM runs nowhere. The last pages and the processor state move.
s: paused | r
m>k | r
k: 64 GB | t
n: | r | | Typically much less than a second. The clock may seem to jump by up to 5 seconds
# Target brownout | The VM is running on host B. Host A forwards packets for a while.
t: VM is running | t
s: forwards packets | g
s>t | g
n: | t | | Until the whole network knows the new place. The IP address stays the same
# Finished | Host A is free.
s: is repaired | x
n: | x | | VMs with GPUs or on bare metal can't do this. They're stopped, so they need a second VM or a checkpoint
`));
low("gke",anim("=From a Kubernetes account to a Google token","Workload Identity Federation for GKE",`
box p 0,0.2,2.8 Pod api | SA: shop/api | b
box g 3.8,0.2,3.2 GKE metadata server | on every node | v
box k 3.8,2,3.2 API server | signs JWTs | a
box s 8.4,0.2,3.4 Security Token Service | | x
box b 8.4,2,3.4 Cloud Storage | | g
note n 0,3.7,11.8 The pod calls the same address as a VM: 169.254.169.254. But someone else answers | | x
# Caught | The request never reaches the node's metadata server.
p>g | v
g: who are you? → shop/api | v
n: | v | | Otherwise every pod could borrow the rights of the whole node
# A proof from the cluster | The GKE metadata server asks the API server for a token for this account.
g>k | a
k>g | a
g: signed JWT | a
n: | a | | The cluster is registered as an identity provider in the pool PROJECT_ID.svc.id.goog
# Exchange | The JWT becomes a short-lived federated token.
g>s | t
s: checks the signature | t
s>g | t
n: | t | | It refers to principal://…/subject/ns/shop/sa/api. No service account of Google is needed
# Use | The pod gets the token and calls Cloud Storage.
g>p | t
p>b | t
b: does the principal have a role? | g
n: | g | | The role is directly on the bucket, for this one Kubernetes account
# Trap: equal names | The pool is per project, not per cluster.
b: dev cluster too! | r
n: | r | | The same namespace and account name in a second cluster of the project count as the same identity
`));
low("serverless",anim("=When does Cloud Run start another instance?","The autoscaler, with its numbers",`
box q 0,1.2,2.8 Pending queue | 0 | b
box a 4,1.2,3.2 Autoscaler | target 60% | a
box i 8.6,0,3.2 Instance 1 | 40% | t
box j 8.6,2.4,3.2 Instance 2 | – | x
note n 0,3.9,11.8 Limits: 80 requests at once per instance. So the target is 48 | | x
# Calm | The load moves around the target.
>>> target = 0.6
>>> round(target * 80), round(target * 0.9 * 100), round(target * 1.1 * 100)
~ (48, 54, 66)
i: 58% | t
a: 54–66%: nothing to do | t
n: | t | | Within plus or minus 10% of the target, the number stays. That prevents constant up and down
# More load | Over 66%, it's calculated again.
i: 90% | r
i>a | r
>>> import math
>>> math.ceil(1 * 0.90 / 0.60)
~ 2
a: needs 2 | g
a>j | g
j: starting | g
n: | g | | Measured use divided by the target. Processor and concurrency count, memory doesn't
# A sudden rush | All places are taken. Requests go into the queue.
q: 30 are waiting | r
q>a | r
n: | r | | At most 10 seconds, or 3.5 times the usual cold start. Then another instance is started at once
# Room again | The new instance takes over.
q: 0 | t
j: 45% | t
i: 45% | t
n: | t | | Set concurrency to 1 and the target doesn't help: every request needs its own instance
# Fewer again | Instances with less work get no new requests.
j: under 10% | g
j: shut down | x
n: | x | | The first ones go after a minute under 10%. Another group is kept a while longer for the next rush
`));
low("storage",anim("=Two writers, one object","Generation and precondition",`
box a 0,0,2.8 Job A | + order 1 | b
box b 0,2.4,2.8 Job B | + order 2 | v
box o 4.6,1.2,7 summary.json | generation 1001 | g
note n 0,3.9,11.8 Both read the file, add something and write it back. Objects can't be edited in place | | x
# Both read | Strongly consistent: everyone sees the newest version at once.
o>a | b
&o>b | v
a: knows 1001 | b
b: knows 1001 | v
n: | b | | Reading after writing, after deleting, and listing are strongly consistent, worldwide
# A writes | A new object with the same name replaces the old one.
a>o | t
o: generation 1002: order 1 | t
n: | t | | The generation is a number that changes with every new content
# B writes without looking | The last one wins.
b>o | r
o: generation 1003: only order 2 | r
n: | r | | Order 1 is lost, without any error message
# Better: with a condition | "Only write if the generation is still 1001."
$ gcloud storage cp summary.json gs://shop/summary.json --if-generation-match=1001
o: generation 1002: order 1 | t
b>o | g
b: 412, precondition failed | g
n: | g | | B learns that somebody was faster
# Read again, write again | Now nothing is lost.
b>o | t
o: generation 1003: orders 1 and 2 | t
b: ✓ | t
n: | t | | --if-generation-match=0 means: only if it doesn't exist yet. A simple lock for several jobs
`));
low("events",anim("=Forwarders: how Pub/Sub grows without partitions","Data plane and control plane",`
box r 4.4,0,3 Router | control | a
box p 0,1.4,2.6 Publisher | order 4711 | b
box f 3.4,1.4,2.6 Publishing forwarder | | x
box g 6.6,1.4,2.6 Subscribing forwarder | | x
box s 9.6,1.4,2.2 Subscriber | billing | t
box d 3.4,2.9,2.6 Storage | several zones | v
note n 0,4.4,11.8 Kafka makes you choose partitions. Pub/Sub has no such setting. How does it spread the load? | | x
# Where to? | The router gives the client a list of forwarders.
p>r | a
r>p | a
n: | a | | It chooses by distance and load. After that, it isn't needed any more, so it can be updated at any time
# Saved | The publishing forwarder writes the message to storage, then confirms.
p>f | b
f>d | v
d: 4711 | v
f: knows subs: billing, … | b
n: | v | | It also notes which subscription has already ticked off which message
# Picked up | The subscribing forwarder fetches from all forwarders that have messages for the topic.
g>f | t
f>g | t
g>s | t
s: 4711 | t
n: | t | | More load: more forwarders are added on both sides. You notice nothing
# Ack goes back | The same way.
s>g | t
g>f | t
f: billing ✓ | t
n: | t | | Is the ack lost on the way, or late? Then 4711 comes again. That's where doubles come from
# Tidied up | All subscriptions have acknowledged.
d: – | x
n: | x | | Then the message is deleted, not at once but in the background
`));
low("analytics",anim("=Inside a query: stages, shuffle, slots","GROUP BY over 1,000 blocks",`
box q 0,0,3 SQL | revenue per customer | b
box c 0,2.6,3 Colossus | columns, compressed | v
box a 4,0,3.4 Stage 1: read, add up | | x
box h 4,2.6,3.4 Shuffle | in memory | g
box b 8.4,0,3.4 Stage 2: combine | | x
box r 8.4,2.6,3.4 Result | | t
note n 0,4.1,11.8 SELECT customer, SUM(total) … GROUP BY customer. What do 500 slots do with it? | | x
# Plan | The SQL becomes a graph of stages.
q>a | b
a: 1,000 work units | b
n: | b | | A work unit reads one piece of the table. Free slots take the next one
# Read | Only two columns, still partly compressed.
c>a | v
a: 640 of 1,000 | t
n: | v | | Each worker adds up its own rows already. That makes the amount for the next stage much smaller
# Shuffle | The same customer must go to the same worker.
a>h | g
h: sorted by hash(customer) | g
n: | g | | The shuffle is a memory service of its own. So a worker may die, and its results are still there
# Combine | Stage 2 adds up the partial sums.
h>b | t
b: 100 work units | t
b>r | t
n: | t | | BigQuery may change the plan while it's running, for example more units if there's more data than expected
# Where's the time lost? | Look at the execution details.
$ bq show --format=prettyjson -j JOB_ID
b: max 40 s, average 2 s | r
n: | r | | One unit much slower than the others: data skew. One customer has half of all rows
`));
low("security",anim("=How every piece of data is encrypted","DEK, KEK, and your key",`
box f 0,0,2.8 invoice.pdf | 3 GB | b
box c 4,0,3.4 Chunks | | x
box d 8.6,0,3.2 Keys (DEK) | | x
box s 4,2,3.4 Storage | | x
box k 8.6,2,3.2 KEK in Cloud KMS | europe-west3 | a
note n 0,3.7,11.8 Everything at Google is encrypted at rest. How, and what changes with CMEK? | | x
# Cut up | A file is split into chunks, each up to several gigabytes.
f>c | b
c: chunk 1, chunk 2 | b
n: | b | | They're spread over many machines. Nobody finds the whole file on one disk
# Each has its own key | A data encryption key, AES-256.
d>c | t
d: DEK 1, DEK 2 | t
c: encrypted | t
n: | t | | Two chunks never share a key. When a chunk is changed, it gets a new one
# The keys are wrapped | DEKs are encrypted with a key encryption key.
k>d | a
d: wrapped DEKs | a
c>s | v
s: chunks + wrapped DEKs | v
n: | a | | The wrapped DEK may lie next to the data. Without the KEK, it's worthless. The KEK never leaves KMS
# Rotate the KEK | A new version for new data.
k: version 2 for new ones | g
s: old ones: version 1 | g
n: | g | | Nothing is encrypted again. So don't destroy version 1 as long as anything depends on it
# Destroy the key | On purpose: crypto-shredding.
k: destroyed after waiting | r
s: unreadable forever | r
n: | r | | First it's scheduled for destruction, by default for 30 days. During this time you can still take it back
`));
