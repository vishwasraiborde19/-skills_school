// ===== BEGINNER =====
into("zero",
anim("Why Kubernetes exists","The same crash at 03:00, without and with Kubernetes",`
zone w 0,0.2,5.8,3 Without Kubernetes | | r
zone k 6.2,0.2,5.8,3 With Kubernetes | | t
box me 0.2,1.2 You | asleep, 03:00 | x
pod a 3.6,0.8 shop | running | t
pod b 3.6,1.9 shop | running | t
box c 6.4,1.2 Controller | wanted: 2 | a
pod d 10,0.8 shop | running | t
pod e 10,1.9 shop | running | t
pod? n 8.5,1.9,1.5 shop | starting | g
note n1 0.2,3.4,5.4 2 of 2 copies are running | | t
note n2 6.4,3.4,5.4 2 of 2 copies are running | | t
# Two shops, same start | On both sides, two copies of a shop run in containers. On the left, <b>you</b> started them by hand. On the right, you told Kubernetes: "I want two copies."
! a b d e
# One container crashes on each side | It's 03:00. A bug stops one copy on the left and one on the right. Crashes are normal: with many containers, one is always failing somewhere.
b: crashed | r
e: crashed | r
n1: | r | | 1 of 2 copies are running
n2: | r | | 1 of 2 copies are running
# Left: nobody notices | No one is watching. The surviving copy now gets all the customers, and it becomes overloaded.
a/b customers fail
a: overloaded | g
# Right: the controller counts | A <b>controller</b> is a small program that never sleeps. It compares the wish (2) with reality (1), all the time.
c>d is alive? | t
c/e is alive?
c: wanted 2, have 1 | r
# Right: the gap is closed | One is missing, so it starts a new one. Nobody had to be called. That is called <b>self-healing</b>.
-e
+n
c>n start one | a
n @10,1.9
n: running | t
c: wanted: 2 | a
n2: | t | | 2 of 2 copies are running
# Left: the morning after | At 08:00 you read angry emails, log in and restart the container by hand. This is the work Kubernetes takes off you.
me: awake, stressed | r
me>b restart by hand | r
b: running | t
n1: | g | | Back after 5 hours
`),
anim("The control loop: observe, compare, act","The one idea behind everything in Kubernetes",`
box y 0,1.5 You | kubectl | b
box d 3.2,0.4,2.4 Desired state | replicas: 3 | a
box r 3.2,2.6,2.4 Actual state | pods: 0 | x
box c 6.8,1.5,2.2 Controller | compares | v
pod? p1 10.2,0.2 web-1 | running | t
pod? p2 10.2,1.5 web-2 | running | t
pod? p3 10.2,2.8 web-3 | running | t
# You state a wish | You don't say "start a container here, then there". You write down the result you want: three copies.
$ kubectl scale deployment web --replicas=3
y>d 3 copies, please | b
!d
# Observe | The controller reads both sides: what is wanted, and what is really there.
d>c wanted: 3 | a
r>c running: 0 | x
c: 3 - 0 = 3 missing | r
# Act | It creates exactly the difference: three pods.
+p1
c>p1 | v
+p2
c>p2 create | v
+p3
c>p3 | v
r: pods: 3 | t
c: nothing to do | t
# Something breaks | A machine fails and takes web-2 with it. The wish hasn't changed, but reality has.
p2: gone | r
-p2
r: pods: 2 | r
# The same loop repairs it | There's no special repair program. The same comparison runs again and closes the gap.
r>c running: 2 | r
c: 3 - 2 = 1 missing | r
p2: running | t | | web-4
+p2
c>p2 create | v
r: pods: 3 | t
c: nothing to do | t
# Too many is also wrong | You now want 2. The controller doesn't care in which direction reality is off: it removes one.
$ kubectl scale deployment web --replicas=2
y>d 2 copies | b
d: replicas: 2 | a
c: 1 too many | g
c>p3 delete | r
-p3
r: pods: 2 | t
c: nothing to do | t
`));

into("arch",
anim("One command travels through the whole cluster","kubectl apply, from your laptop to a running container",`
zone cp 2.6,0.2,5.6,3.6 Control plane | the brain | v
zone n1 8.9,0.2,3.1,3.6 Worker node | the muscle | t
box k 0.1,1.5 kubectl | your laptop | b
box a 2.9,1.5 API server | the only door | a
box e 5.9,0.5 etcd | the memory | g
box c 5.9,1.5 Controllers | keep count | v
box s 5.9,2.5 Scheduler | picks a node | v
box l 9.4,0.6 kubelet | node agent | b
box? t 9.4,1.7 containerd | runs containers |
pod? p 9.4,2.8,2 web-1 | Pending | g
# You send a wish | kubectl turns your file into a web request. It only ever talks to the <b>API server</b>, the single door into the cluster.
$ kubectl apply -f web.yaml
~ deployment.apps/web created
k>a Deployment | b
# The door checks, then remembers | Who are you? Are you allowed? Is the file valid? Only then is it written to <b>etcd</b>, the cluster's database.
a: checks passed | t
a>e save | g
e: web: 1 copy | g
k: created | t
# A controller notices | The Deployment controller watches the API server. It sees "1 copy wanted, 0 there" and asks for a pod. The pod has no node yet.
a>c new: web | v
c>a a pod | v
a: web-1: no node | g
# The scheduler chooses | The scheduler looks for pods without a node. It picks the best machine and writes down its name. It does <b>not</b> start anything.
a>s no node | v
s>a worker | v
a: web-1: worker | a
# The kubelet does the work | The kubelet on that node sees: "this pod is mine". It tells the container runtime to fetch the image and start it.
$ kubectl get pods
~ web-1   0/1   ContainerCreating   0   2s
a>l your pod | b
+t p
l>t start |
t>p
p: Creating | g
# Running, and reported back | The kubelet reports the new status to the API server. Notice: nobody talked to anyone else directly. <b>Everything goes through the API server.</b>
$ kubectl get pods
~ web-1   1/1   Running   0   6s
p: Running | t
l>a web-1 is running | t
a: the only door | a
`),
anim("What happens when a whole node dies","Heartbeats, the 50 seconds, and the five minutes",`
box api 4.6,0.1,2.8 API server | all nodes Ready | a
zone n1 0,1.8,3.8,2.5 Node 1 | Ready | t
zone n2 4.1,1.8,3.8,2.5 Node 2 | Ready | t
zone n3 8.2,1.8,3.8,2.5 Node 3 | Ready | t
pod a 0.2,2.3 web-a | running | t
pod b 4.3,2.3 web-b | running | t
pod c 8.4,2.3 web-c | running | t
pod? d 10.1,3.2 web-d | starting | g
note w 8.4,0.1,3.5 Time: 0 s | | x
# Every node says "I'm alive" | Each kubelet renews a small object called a <b>Lease</b> every 10 seconds. That's its heartbeat.
n1>api heartbeat | t
&n2>api | t
&n3>api | t
# Node 2 loses power | No more heartbeats. Kubernetes can't know yet whether the node is dead or only slow, so it waits.
n2: silent | r
b: ? | x
n1>api | t
&n3>api | t
# After 50 seconds: NotReady | The node controller gives up and marks the node NotReady. Its pods are taken out of the Services, so customers are no longer sent there.
$ kubectl get nodes
~ node-2   NotReady   <none>   12d
w: | g | | Time: 50 s
n2: NotReady | r
api: node 2 NotReady | r
# Five more minutes of patience | Every pod tolerates a lost node for 300 seconds by default. Moving everything because of a short network problem would be worse.
w: | g | | Time: 5 min 50 s
b: leaving | r
...
# A replacement starts elsewhere | Now web-b is deleted, the ReplicaSet counts 2 instead of 3, and a new pod starts on a healthy node.
-b
+d
api>n3 create web-d | a
d: running | t
api: 3 of 3 running | t
# The lesson | Copies on other nodes kept serving the whole time. That's why you run <b>at least two copies on different nodes</b>.
!a c d
w: | t | | Customers noticed nothing
`));

into("pods",
anim("The life of a pod","Pending → Running → deleted, with every condition on the way",`
box s 0,0.3 Scheduler | | v
box l 0,1.8 kubelet | | b
box r 0,3.3 Registry | images | x
zone nd 3,0.3,5.6,3.8 Node 1 | | t
zone? pd 3.3,0.9,5,2.8 Pod web-1 | 10.244.1.7 | g
box? i 3.6,2,2 init | creates tables | g
box? a 6,2,2 app | port 8080 | g
box st 9.2,0.3,2.7 Phase | Pending | g
box r1 9.2,1.4,2.7 PodScheduled | False | x
box r2 9.2,2.3,2.7 Initialized | False | x
box r3 9.2,3.2,2.7 Ready | False | x
# Pending: the pod exists only on paper | The pod is stored in the database, but has no node yet. If it stays here, no node has enough room, or a rule forbids all of them.
$ kubectl get pod web-1
~ web-1   0/1   Pending   0   1s
!st
# Scheduled | The scheduler found a node. The pod gets its place, its own network and its own IP address.
s>nd fits | v
r1: True | t
+pd
# The image is pulled | Still Pending. The kubelet fetches the image from the registry. The wrong name or a missing password ends here, with <b>ImagePullBackOff</b>.
$ kubectl get pod web-1
~ web-1   0/1   Init:0/1   0   4s
l>r web:1.4? | b
r>l 48 MB | t
# Init containers go first | They prepare something and must finish successfully, one after the other. Only then may the app start.
+i
l>i start | b
i: done, exit 0 | x
r2: True | t
# Running, but not Ready | The app's process has started. But is it already able to answer? Until the readiness probe says yes, no customer gets here.
+a
l>a start | b
a: warming up | g
st: Running | t
pd: 10.244.1.7 | b
# Ready | The probe gets a "200 OK". Now the pod receives traffic.
$ kubectl get pod web-1
~ web-1   1/1   Running   0   11s
l>a /ready → 200 | t
a: serving | t
r3: True | t
pd: 10.244.1.7 | t
# The end is final | A deleted pod never comes back. Its replacement has a new name, a new IP address and an empty disk. Pods are like cut flowers, not like trees.
$ kubectl delete pod web-1
a: shutting down | r
r3: False | r
-a i pd
st: gone | r
`),
anim("CrashLoopBackOff, slowly","Why the waiting time grows each time",`
box l 0.2,1.6 kubelet | restartPolicy: Always | b
zone p 3.6,0.6,4.4,2.6 Pod api-7c9 | Running | t
box a 4.6,1.6,2.2 app | running | t
box q 8.8,0.3,3 Restarts | 0 | x
box t 8.8,1.6,3 Waiting time | none | x | 0
note n 8.8,2.8,3 Max: 5 minutes | | x
# The app has a bug | The app can't reach its database and exits with code 1. The pod stays where it is: only the container has died.
a: exit code 1 | r
p: Error | r
# First restart: at once | The kubelet restarts the container on the same node, immediately. That already helps with a one-off problem.
l>a restart | b
q: 1 | g
a: running | t
...
a: exit code 1 | r
# Now it waits: 10 seconds | Crashed again. The kubelet becomes careful, so it doesn't overload the node with constant restarts.
$ kubectl get pods
~ api-7c9   0/1   CrashLoopBackOff   2 (4s ago)   20s
p: CrashLoopBackOff | r
t: 10 s | g | 10
l>a restart | b
q: 2 | g
# 20, 40, 80, 160 seconds | The wait doubles each time. CrashLoopBackOff isn't the error itself. It only means: "I'm waiting before I try again."
t: 20 s | g | 20
...
t: 40 s | g | 35
...
t: 80 s | g | 55
...
t: 160 s | r | 80
q: 6 | r
# The limit is 5 minutes | From now on, one attempt every 300 seconds. If the app runs for 10 minutes without a crash, the waiting time starts from the beginning again.
t: 300 s | r | 100
# Read the reason from the previous life | The current container has no useful log: it has only just started. The answer lies in the one that died.
$ kubectl logs api-7c9 --previous
~ FATAL: DB_HOST is not set
!a
# Repair the cause | The setting was missing. The Deployment replaces the pod, and with the right configuration the new one stays up.
$ kubectl set env deploy/api DB_HOST=db
p: Running | t | | Pod api-9d4 (new)
a: running | t
t: none | t | 0
q: 0 | t
`),
anim("Sidecars: two containers, one pod","Shared address, shared folder, shared fate",`
box u 0,1.7 Customer | | b
zone p 3.4,0.4,5.8,3.5 Pod shop-1 | IP 10.244.1.9 | t
box a 3.7,1.7,2 app | port 8080 | a
box s 6.8,0.9,2.1 log-shipper | sidecar | v
disk v 6.8,2.6,2.1 logs | emptyDir | g
box z 10,0.9 Log system | | x
# A pod can hold more than one container | Most pods have just one. A helper that belongs to the app closely is called a <b>sidecar</b>, like the one on a motorbike.
!a s
# They share one address | Both containers have the same IP. They reach each other over <code>localhost</code>, but can't use the same port.
u>a :8080 | b
# They can share a folder | The app writes its log lines to a shared volume. It doesn't know about the sidecar.
a>v write | g
v: 3 lines | g
# The sidecar reads and ships | It reads the same file and sends the lines to the central log system. The app stays simple.
v>s read | v
s>z send | v
z: shop-1: 3 lines | t
# Order at the start | A modern sidecar is an init container with <code>restartPolicy: Always</code>. It starts <b>before</b> the app and stops <b>after</b> it, so no log line is lost.
$ kubectl get pod shop-1
~ shop-1   2/2   Running   0   1m
!s
...
!a
# One fate | Both are always on the same node, and scale together. Ten copies of the pod mean ten sidecars. That's why a database doesn't belong in the app's pod.
p: evicted | r
-a s v
`));

mod("pods","arch",{id:"objects",title:"Labels, selectors and namespaces: order in the cluster",short:"Labels & namespaces",blurb:"How objects find each other, and how teams share one cluster.",
lede:"Kubernetes objects don't know each other by name. They find each other by small stickers called labels. And namespaces divide one cluster into rooms, so that teams don't get in each other's way.",
tags:["labels","selectors","annotations","namespaces","ResourceQuota","LimitRange"],
analogy:{icon:"🏷️",t:"Think of a moving van",p:"You don't tell the helpers: \"carry box 17, 23 and 41\". You stick a coloured label on each box and say: \"everything with a <b>red sticker</b> goes to the kitchen\". If you add a box later, you only need the sticker. Labels are the stickers, and a selector is the sentence."},
remember:["A selector finds pods by labels. Names don't matter.","All labels of the selector must match. Extra labels on the pod are allowed.","A namespace separates names, rights and quotas. It does <b>not</b> separate the network by itself."],
traps:["The Service's selector says <code>app: web</code> and the pod's label says <code>app: webshop</code>. No error appears, only an empty list of endpoints.","Believing that a namespace is a firewall. Without a NetworkPolicy, every pod can reach every other pod."],
qc:[{q:"A Service has the selector app=web, tier=front. Which pod does it find?",o:["app=web","app=web, tier=front, ver=2","tier=front","app=Web, tier=front"],a:1,e:"All selector labels must match. Additional labels don't matter, but upper and lower case does."},{q:"Pod a in namespace shop calls http://api. The Service api is in namespace pay. What happens?",o:["It works","The name isn't found: it must be api.pay","It's blocked by the namespace","It reaches a random api"],a:1,e:"A short name is only searched for in your own namespace. api.pay (or api.pay.svc.cluster.local) works across namespaces."}]},`
Key and value: The two halves of a label, such as app=web.
Annotation: A note on an object for people and tools. You can't select by it.
Default namespace: Where your objects land if you don't say anything else.
ResourceQuota: The budget of a namespace: at most this much CPU, memory and this many objects.
LimitRange: Default values and limits for single pods in a namespace.
Cluster-scoped: Objects that live outside namespaces, such as nodes and PersistentVolumes.`,
{h:"Watch it happen"},
anim("Labels and selectors","A Service finds its pods, and loses one",`
box s 0.2,1.6,2.4 Service web | app=web | a
pod p1 5,0.2,2.4 pod 1 | app=web | t
pod p2 5,1.3,2.4 pod 2 | app=web | t
pod p3 5,2.4,2.4 pod 3 | app=db | v
pod? p4 5,3.5,2.4 pod 4 | app=web ver=2 | g
box c 9,1.6,2.8 Endpoints | none | x
# Three pods with stickers | A label is a pair of key and value. You choose both yourself. It changes nothing about the pod: it's just a sticker.
$ kubectl get pods --show-labels
~ pod-1   Running   app=web
~ pod-2   Running   app=web
~ pod-3   Running   app=db
!p1 p2 p3
# The selector asks a question | The Service doesn't contain a list of pods. It contains a question: "Who wears <code>app=web</code>?"
s>p1 app=web? | a
s>p2 app=web? | a
s/p3 app=web?
s=p1 | t
s=p2 | t
c: pod 1, pod 2 | t
# A new pod joins by itself | Pod 4 starts with the right sticker, and is found at once. The extra label <code>ver=2</code> doesn't matter.
+p4
p4: | t
s=p4 | t
c: pod 1, 2 and 4 | t
# A label changes, the pod falls out | You relabel pod 2. It keeps running, but gets no more traffic. That's a clever way to examine a sick pod in peace.
$ kubectl label pod pod-2 app=sick --overwrite
p2: app=sick | r
s%p2
c: pod 1 and 4 | g
# And the ReplicaSet? | It also counts by labels. One pod with <code>app=web</code> is now missing, so it creates a new one. Pod 2 belongs to nobody any more.
p3: app=web, new | t | | pod 5
s=p3 | t
c: pod 1, 4 and 5 | t
# The classic mistake | Somebody mistypes the selector. Kubernetes gives <b>no error</b>: the question is allowed, only nobody answers.
$ kubectl get endpointslices -l kubernetes.io/service-name=web
~ web-x7k2p   IPv4   <unset>   <unset>   3s
s: app=wep | r
s%p1
s%p4
s%p3
c: none | r
`),
anim("Namespaces and quotas","Two teams share one cluster",`
zone d 0,0.3,5.8,3.1 Namespace dev | | b
zone p 6.2,0.3,5.8,3.1 Namespace prod | | t
pod a 0.3,0.9 web | in dev | b
pod b 6.5,0.9 web | in prod | t
pod? c 2.1,0.9 batch-1 | 2 CPU | g
pod? e 3.9,0.9 batch-2 | 2 CPU | g
pod? f 0.3,2.1 tiny | no numbers | x
box q 2.6,2.1,2.9 Quota dev | 0 of 4 CPU | x | 0
box q2 8.8,2.1,2.9 Quota prod | 8 of 20 CPU | x | 40
box u 4.5,3.9,3 Developer | may edit dev only | a
# The same name twice | Both teams have a pod called "web". That's allowed, because a name only has to be unique within its namespace.
$ kubectl get pods -A
~ dev    web   1/1   Running
~ prod   web   1/1   Running
!a b
# Rights end at the door | RBAC rules are usually granted per namespace. This developer may change everything in dev, and nothing in prod.
u>d edit | t
u/p edit
# A quota is a budget | Each team gets a budget. The batch job takes 2 of the 4 CPUs.
+c
q: 2 of 4 CPU | t | 50
# The budget is used up | With the second pod, 4 of 4 CPUs are reserved. What counts is what pods <b>request</b>, not what they really use.
+e
q: 4 of 4 CPU | r | 100
# The next pod is refused | The API server says no immediately. Prod doesn't notice anything: its budget is separate.
$ kubectl apply -f batch-3.yaml
~ Error: exceeded quota: dev, requested: requests.cpu=2, used: requests.cpu=4, limited: requests.cpu=4
u/q batch-3
# LimitRange fills the gaps | A pod without numbers would be refused when a CPU quota is set. A <b>LimitRange</b> enters a default value, here 0.1 CPU, as soon as there's room again.
-e
q: 2 of 4 CPU | t | 50
+f
f: 0.1 CPU | t
q: 2.1 of 4 CPU | t | 52
# But the network is open | The pod in dev can still call the one in prod. Only a <b>NetworkPolicy</b> closes that door.
a>b http://web.prod | r
`),
table(["Label you often see","Meaning","Example"],["<code>app.kubernetes.io/name</code>","Which application","<code>shop</code>"],["<code>app.kubernetes.io/instance</code>","Which installation of it","<code>shop-eu</code>"],["<code>app.kubernetes.io/version</code>","Which version","<code>1.4.2</code>"],["<code>topology.kubernetes.io/zone</code>","Set on nodes: the data centre","<code>eu-west-1a</code>"],["<code>pod-template-hash</code>","Set by the Deployment. Don't touch it","<code>7c9f6d</code>"]),
code("Searching with labels, and a namespace with a budget","bash",`kubectl get pods -l app=web                        # equal
kubectl get pods -l 'app=web,ver!=1'               # and, not equal
kubectl get pods -l 'env in (dev,test)'            # one of these
kubectl label pod pod-2 app=sick --overwrite       # change a label
kubectl label pod pod-2 app-                       # remove a label

kubectl create namespace dev
kubectl create quota dev -n dev --hard=requests.cpu=4,requests.memory=8Gi,pods=20
kubectl describe quota dev -n dev                  # used and allowed
kubectl config set-context --current --namespace=dev
kubectl api-resources --namespaced=false           # what lives outside namespaces?`),
cards(["Label or annotation?","teal","<b>Label</b>: you want to search or select by it","<b>Annotation</b>: information for tools, such as a Git commit","Label values are short: up to 63 characters"],["Good use of namespaces","blue","One per team or per environment","Quota, LimitRange and NetworkPolicy in each","Not one per version: that's what labels are for"],["Deleting a namespace","red","It deletes <b>everything</b> inside","Without asking, and without a recycle bin","Check twice which cluster you're connected to"]));
ask("arch","Pods are running and healthy, but their Service has no endpoints. What's the most likely cause?",["The Service's selector doesn't match the pods' labels","The pods have too much memory","etcd is full","The namespace has a quota"],0,"The Service only finds pods through labels. If the selector doesn't match, there's no error, only an empty list.");
ask("arch","You want to take one sick pod out of traffic, but keep it running for examination. What's the quickest way?",["Delete the pod","Change the label that the Service selects by","Scale to 0","Restart the node"],1,"Without the label, the Service no longer finds it. The ReplicaSet starts a replacement and the sick pod stays for debugging.");
ask("cfg","Creating a pod in a namespace with a CPU quota fails with \"must specify requests.cpu\". What helps for all future pods?",["A LimitRange with default values","A bigger node","A second namespace","An annotation"],0,"With a compute quota, every pod must state its requests. A LimitRange enters defaults automatically.");

into("deploy",
anim("A rolling update, pod by pod","4 copies, maxSurge 1, maxUnavailable 0",`
box d 0,0.2,2.2 Deployment | image web:1 | a
box o 3.2,0.2,2.6 ReplicaSet old | wants 4 | b
box n 8,0.2,2.6 ReplicaSet new | wants 0 | x
pod a1 2.8,1.6,1.6 v1 | ready | b
pod a2 4.6,1.6,1.6 v1 | ready | b
pod a3 2.8,2.7,1.6 v1 | ready | b
pod a4 4.6,2.7,1.6 v1 | ready | b
pod? b1 7.6,1.6,1.6 v2 | starting | g
pod? b2 9.4,1.6,1.6 v2 | starting | g
pod? b3 7.6,2.7,1.6 v2 | starting | g
pod? b4 9.4,2.7,1.6 v2 | starting | g
box s 4.6,4,2.8 Service | 4 pods ready | t
note r 8,4,3.8 Always at least 4 ready | | t
# Four copies of version 1 | The Deployment doesn't manage pods itself. It manages a <b>ReplicaSet</b>, and that one takes care of the pods.
$ kubectl set image deploy/web web=web:2
!o
# A second ReplicaSet | A new image means a new pod template, so the Deployment creates a new ReplicaSet. The old one stays.
d: image web:2 | a
d>n create | a
n: wants 1 | t
# One extra pod | <b>maxSurge: 1</b> allows one pod more than 4. v2 starts, but gets no customers until it's ready.
+b1
n>b1 | t
b1: ready | t
s: 5 pods ready | t
# Only now may an old one go | <b>maxUnavailable: 0</b> means: never fewer than 4 that are ready. So first one in, then one out.
o: wants 3 | b
a1: ending | r
-a1
s: 4 pods ready | t
# And so on | Pod by pod, the new ReplicaSet grows and the old one shrinks. During the update, both versions answer customers. Your app must cope with that.
+b2
n: wants 2 | t
...
b2: ready | t
-a2
o: wants 2 | b
...
+b3
n: wants 3 | t
...
b3: ready | t
-a3
o: wants 1 | b
...
+b4
n: wants 4 | t
...
b4: ready | t
-a4
o: wants 0 | x
# Finished | The old ReplicaSet stays, with zero pods. It costs nothing, and it's your way back.
$ kubectl rollout status deploy/web
~ deployment "web" successfully rolled out
!n
# A bad version stops by itself | v3 never becomes ready. Because no old pod may go before that, all four v2 pods keep serving. The readiness probe is your safety net.
$ kubectl set image deploy/web web=web:3
a1: not ready | r | | v3
+a1
d: image web:3 | r
r: | g | | Stuck, customers are fine
`),
anim("Rollback in seconds","Why the old ReplicaSets stay",`
box y 0,1.4 You | | b
box d 2.8,1.4,2.2 Deployment | revision 3 | a
box r1 6,0.1,2.8 ReplicaSet 1 | web:1 · 0 pods | x
box r2 6,1.4,2.8 ReplicaSet 2 | web:2 · 0 pods | x
box r3 6,2.7,2.8 ReplicaSet 3 | web:3 · 2 pods | r
pod p1 9.3,2.7,1.2 v3 | | r
pod p2 10.6,2.7,1.2 v3 | | r
pod? q1 9.3,1.4,1.2 v2 | | t
pod? q2 10.6,1.4,1.2 v2 | | t
note n 2.8,3.9,5.4 Failed orders: 30% | | r
# Version 3 is broken | It became ready, but every third order fails. Probes don't find every mistake. You want to go back, quickly.
!r3 p1 p2
# The history is still there | Each revision is a ReplicaSet with zero pods. Kubernetes keeps 10 old ones by default (<code>revisionHistoryLimit</code>).
$ kubectl rollout history deploy/web
~ REVISION  CHANGE-CAUSE
~ 1         <none>
~ 2         <none>
~ 3         <none>
!r1 r2 r3
# Undo | The Deployment takes the template of ReplicaSet 2 and makes it the current one again.
$ kubectl rollout undo deploy/web
y>d undo | b
d>r2 up | t
r2: web:2 · 2 pods | t
+q1 q2
# It's again a rolling update | Only in the other direction. The image is often still on the nodes, so it usually takes seconds.
d>r3 down | r
-p1 p2
r3: web:3 · 0 pods | x
n: | t | | Failed orders: 0%
# The number goes up, not down | Revision 2 is now called revision 4. History isn't rewritten.
d: revision 4 | a
!r2
# Careful with the database | Only containers go back. If v3 has deleted a column, v2 will not find it any more. That's why tables are changed in small steps that both versions understand.
n: | g | | The database doesn't roll back
`),
anim("Recreate, blue-green and canary","Three other ways to bring out a new version",`
box u 0,1.6 Customers | 100% | b
box s 2.9,1.6 Service | app=web ver=1 | a
pod a1 6,0.2,1.8 v1 | ready | b
pod a2 7.9,0.2,1.8 v1 | ready | b
pod a3 9.8,0.2,1.8 v1 | ready | b
pod? b1 6,3,1.8 v2 | ready | t
pod? b2 7.9,3,1.8 v2 | ready | t
pod? b3 9.8,3,1.8 v2 | ready | t
note n 6,1.6,5.6 Recreate | | g
# Recreate: everything off, then on | All old pods stop first, then the new ones start. In between there's a <b>gap</b>. Use it only if two versions must never run at once.
-a1 a2 a3
u/s nobody there
+b1 b2 b3
s: app=web ver=2 | a
# Blue-green: two full teams | Back to the start. v2 is built up completely next to v1 and is tested, without a single customer.
n: | b | | Blue-green
+a1 a2 a3
s: app=web ver=1 | a
s=a1 | b
# Switch over | One change of the Service's selector moves all customers at once. If something is wrong, you switch back just as quickly. The price: twice as many pods for a while.
$ kubectl patch svc web -p '{"spec":{"selector":{"app":"web","ver":"2"}}}'
s%a1
s: app=web ver=2 | t
s=b1 | t
u>s everyone | t
# Canary: a small share first | Miners took a canary along: if it fainted, they got out in time. Here one v2 pod stands next to three v1 pods. The Service selects only by <code>app</code>.
n: | v | | Canary: 1 of 4 pods, about 25%
-b2 b3
s: app=web | a
s=a1 | b
# Measure, then decide | Compare errors and response times of both versions. Is the canary healthy? Then more pods of v2, step by step.
b1: 0.1% errors | t
a1: 0.1% errors | b
...
+b2
-a3
...
+b3
-a2
# Finer shares need more | With pods alone you can't do 1%. The <b>Gateway API</b>, a service mesh or tools such as Argo Rollouts split by weight, and some even roll back automatically.
n: | v | | With the Gateway API, 99 : 1 works too
`));

into("svc",
anim("A Service: one fixed address for changing pods","Why nobody calls a pod directly",`
pod c 0,1.6,2.2 checkout | calls cart | b
box s 4,1.6,2.6 Service cart | 10.96.14.2:80 | a
pod p1 9,0.2,2.6 cart-1 | 10.244.1.5 | t
pod p2 9,1.6,2.6 cart-2 | 10.244.2.8 | t
pod p3 9,3,2.6 cart-3 | 10.244.3.4 | t
box e 3.8,3.5,3 EndpointSlice | .1.5  .2.8  .3.4 | v
# The wrong way | checkout remembers the address of cart-1. That works, until cart-1 is replaced.
c>p1 10.244.1.5 | r
p1: gone | r
-p1
# The new pod has another address | The replacement gets a new IP. checkout still calls the old one, and gets no answer.
p1: 10.244.4.9 | t | | cart-4
+p1
e: .4.9  .2.8  .3.4 | v
# The right way | A <b>Service</b> has a name and an address that never change. checkout only needs to know "cart".
c>s http://cart | b
# The list behind it | Kubernetes keeps a list of the pods that are <b>ready</b> in an EndpointSlice. It updates itself.
p1>e ready | t
&p2>e ready | t
&p3>e ready | t
# Spreading the load | Each new connection goes to one of the pods at random. On average, each gets a third.
s>p1 | a
s>p2 | a
s>p3 | a
# One pod becomes unhealthy | Its readiness probe fails. It leaves the list within seconds, and gets no more customers. Nothing was restarted.
p2: not ready | r
e: .4.9  .3.4 | g
s>p1 | a
s>p3 | a
# The small surprise | A Service isn't a program. There's no process you could look at. It's a <b>rule</b> that every node knows. You'll see how in the expert part.
!s
`),
anim("ClusterIP, NodePort, LoadBalancer","Three doors, each built on the one before",`
box u 0,2.2 Customer | internet | b
box? lb 2.5,2.2,2.2 Load balancer | 203.0.113.10 | v
zone k 5.4,0.3,6.6,4.2 Cluster | | t
box? n1 5.7,1.4,1.8 Node 1 | :30080 | g
box? n2 5.7,3.1,1.8 Node 2 | :30080 | g
box s 8,2.2,1.8 Service | 10.96.0.50 | a
pod p1 10.2,1.2 web-1 | :8080 | t
pod p2 10.2,3.2 web-2 | :8080 | t
pod i 8,0.7,1.8 other pod | inside | x
# ClusterIP: only inside | The normal type. Pods in the cluster reach it. From outside, this address doesn't exist.
$ kubectl expose deploy/web --port=80 --target-port=8080
i>s web:80 | t
s>p1 | a
u/k 10.96.0.50
# NodePort: a door in every node | Every node opens the same port, between 30000 and 32767. Any node will do: it passes the request on.
$ kubectl expose deploy/web --type=NodePort --port=80 --target-port=8080
+n1 n2
u>n1 node 1, port 30080 | g
n1>s | a
s>p2 | a
# Its weak points | Customers would have to know a node's address and an odd port. If node 1 fails, they stand in front of a closed door.
n1: down | r
u/n1 node 1, port 30080
# LoadBalancer: the cloud helps | Your cloud provider builds a real load balancer with a fixed address in front. It notices that node 1 is down.
$ kubectl get svc web
~ web   LoadBalancer   10.96.0.50   203.0.113.10   80:30080/TCP
+lb
u>lb | b
lb>n2 | v
n2>s | a
s>p1 | a
# One built on the other | A LoadBalancer Service normally contains a NodePort, and a NodePort contains a ClusterIP. Three layers, one Service.
!lb
...
!n1 n2
...
!s
# The bill | Each LoadBalancer Service costs money every month. With 20 apps you don't want 20 of them. That's what <b>Ingress</b> and the <b>Gateway API</b> are for.
!lb
`),
anim("What DNS does with the name \"cart\"","From a short name to an IP address",`
zone p 0,0.3,4.2,3.8 Pod checkout | namespace shop | b
box a 0.4,0.8 app | cart ? | a
box r 0.4,2.8,3.4 resolv.conf | search shop.svc.cluster.local | x
box d 6,0.8,2.2 CoreDNS | 10.96.0.10 | v
box g 9.6,0.8,2.2 API server | all Services | g
box s 6,2.8,2.2 Service cart | 10.96.14.2 | t
box h 9.2,2.8,2.7 Headless Service | clusterIP: None | x
# The app knows only a name | "cart" is short and readable. But network packets need a number.
!a
# The search list completes it | Every pod has a file with suffixes to try. "cart" becomes <code>cart.shop.svc.cluster.local</code>.
$ cat /etc/resolv.conf
~ nameserver 10.96.0.10
~ search shop.svc.cluster.local svc.cluster.local cluster.local
~ options ndots:5
a>r which suffix? | x
# The question goes to CoreDNS | CoreDNS is itself a few pods behind a Service. It learned all names from the API server in advance, so it can answer at once.
g>d names | g
a>d cart.shop.svc… ? | b
# The answer | One address: that of the Service, not of a pod.
d>a 10.96.14.2 | t
a: cart=10.96.14.2 | t
# Now the real request | DNS is only the phone book. The call itself then goes directly to the Service.
a>s GET /items | b
# Other rooms, longer names | A Service in the namespace "pay" is called <code>api.pay</code>. The complete name always works: service.namespace.svc.cluster.local.
a>d api.pay ? | b
d>a 10.96.77.3 | t
# Headless: all addresses at once | With <code>clusterIP: None</code>, DNS gives you the addresses of the pods themselves. Databases use this to reach a certain copy, for example <code>db-0.db</code>.
!h
a>d db ? | b
d>a .1.4 and .2.6 | v
`));
