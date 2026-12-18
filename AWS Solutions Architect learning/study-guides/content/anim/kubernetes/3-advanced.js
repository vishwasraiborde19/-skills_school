// ===== ADVANCED =====
mod("health","sched",{id:"scheduling",title:"Scheduling in depth: who runs where, and who has to go",short:"Scheduling",blurb:"Filter and score, taints, affinity, topology spread, priority, GPUs.",
lede:"The scheduler makes one small decision again and again: which node gets this pod? You can give it hints, set hard rules, or let important pods push others out. This is where reliability and cost are decided.",
tags:["filter & score","taints & tolerations","affinity","topology spread","PriorityClass","preemption","DRA"],
analogy:{icon:"🪑",t:"Think of a wedding seating plan",p:"First you cross out all impossible tables: too small, or reserved for the family. That's <b>filtering</b>. Then you give points to the rest: close to friends, not too crowded. That's <b>scoring</b>. A sign \"family only\" is a <b>taint</b>. \"Never put Uncle Tom and Uncle Ben together\" is <b>anti-affinity</b>. And if the mayor comes late, someone gives up their chair: <b>preemption</b>."},
remember:["Filter first (possible or not), then score (good or better).","A taint keeps pods away. A toleration permits, but doesn't attract. For that you also need affinity.","Use topologySpreadConstraints to spread copies over zones and nodes."],
traps:["Giving pods only a toleration for the GPU node and wondering why they land elsewhere.","Strict anti-affinity with more copies than nodes: the rest stays Pending for ever."],
qc:[{q:"A pod tolerates the taint gpu=true:NoSchedule. Where does it run?",o:["Always on the GPU node","On any suitable node, including the GPU node","Never on the GPU node","On the control plane"],a:1,e:"A toleration only permits. To attract the pod, add node affinity or a nodeSelector."},{q:"Three copies should be spread evenly over three zones. What's the best tool?",o:["nodeName","topologySpreadConstraints with topology.kubernetes.io/zone","Three Deployments","A taint per zone"],a:1,e:"maxSkew: 1 over the zone label keeps the difference between zones at one pod at most."}]},`
Filter and score: The two phases of the scheduler: exclude impossible nodes, then give points to the rest.
Toleration: A pod's permission to ignore a certain taint.
Node affinity: A rule about which nodes a pod wants or needs, based on node labels.
Anti-affinity: A rule that keeps pods apart, for example not two copies on one node.
Topology spread: Spreading copies evenly over zones or nodes. maxSkew is the largest allowed difference.
PriorityClass: How important a pod is. Higher numbers go first.
Preemption: A more important pod pushes less important ones off a node.
Dynamic Resource Allocation (DRA): The modern way of requesting GPUs and other devices by their properties.`,
{h:"Watch it happen"},
anim("Filter, then score","How the scheduler decides in a few milliseconds",`
pod p 0,1.7,2.3 api-5 | 1 CPU, 2 GB | g
box s 3.3,1.7,2.3 Scheduler | | v
box a 7,0.2,4.8 Node A | free: 0.5 CPU, 6 GB | b
box b 7,1.3,4.8 Node B | free: 3 CPU, 10 GB | b
box c 7,2.4,4.8 Node C | free: 2 CPU, 4 GB | b
box d 7,3.5,4.8 Node D (GPU) | free: 8 CPU, 60 GB, tainted | b
note n 0,3.5,5.6 4 candidates | | x
# A pod is looking for a home | It wants to reserve 1 CPU and 2 GB. Four nodes are available. The pod waits in a queue, sorted by priority.
p>s needs a node | v
# Phase 1: filter | Node A has too little CPU. Node D wears a taint that the pod doesn't tolerate. Both are out. This is a hard yes or no.
s/a too little CPU
s/d taint
a: out: too little CPU | x
d: out: taint gpu | x
n: | g | | 2 candidates left
# Phase 2: score | Each remaining node gets up to 100 points in several subjects: how empty is it, does it already have the image, does it match the wishes?
s>b points? | v
s>c points? | v
b: free 3 CPU · has the image · 86 points | t
c: free 2 CPU · no image · 61 points | g
# The winner | Node B. The scheduler only writes the name into the pod (<code>spec.nodeName</code>). Its job is finished.
s>b api-5 | t
p: → Node B | t
n: | t | | Decided: Node B
# If nobody is left | With 0 candidates, the pod stays Pending. The reasons are in the events. As soon as something changes in the cluster, it's tried again.
$ kubectl describe pod api-5
~ 0/4 nodes are available: 3 Insufficient cpu, 1 node(s) had untolerated taint {gpu: true}
!n
# The decision isn't corrected later | If a better node becomes free tomorrow, the pod stays where it is. If you want to tidy up regularly, use the <b>descheduler</b>.
!b
`),
anim("Taints, tolerations and affinity","Keep the expensive GPU node free for the right pods",`
zone n1 0,0.3,5.6,1.8 Node 1 | normal | b
zone g 6.4,0.3,5.6,1.8 Node 2 | GPU | v
box? t 9.2,0.9,2.5 Taint | gpu=true:NoSchedule | r
pod w 0.3,3.3,2 web | | b
pod m 3.4,3.3,2.4 ml-train | no toleration | g
pod? o 0.4,0.9,1.8 old-job | | x
note n 6.6,3.3,5.2 The GPU costs 20 times as much | | g
# Without rules | The scheduler doesn't care that the GPU is expensive. A simple web pod takes up its place.
w @6.8,0.9
n: | r | | web blocks the expensive GPU node
# The sign on the door | A <b>taint</b> on the node says: "no entry without permission". Web now has to look for another node. (NoSchedule only affects new pods.)
$ kubectl taint nodes node-2 gpu=true:NoSchedule
+t
w @0.3,3.3
w/g no entry
w @0.4,0.9
n: | t | | The GPU node is free again
# The permission | The training pod gets a <b>toleration</b>. Now it <b>may</b> enter. But it doesn't have to.
m: may enter | g
m>g allowed | t
m>n1 also allowed | g
n: | g | | Permission isn't attraction
# The attraction | <b>Node affinity</b> says: "I need a node with the label gpu=true". Only both together bring the right pod to the right place.
m: toleration+affinity | t
m @6.7,0.9
n: | t | | Taint keeps others out, affinity draws in
# Required or preferred | <code>required…</code> is hard: if there's no matching node, the pod waits. <code>preferred…</code> is a wish: if necessary, it runs elsewhere.
!m
# NoExecute throws out | This stronger taint also removes pods that are already running. Kubernetes uses it itself when a node is not ready.
$ kubectl taint nodes node-1 repair=now:NoExecute
n1: NoExecute | r
w: evicted | r
-w
`),
anim("Spreading copies over zones","Anti-affinity and topology spread",`
zone a 0,0.3,3.8,2.5 Zone a | | t
zone b 4.1,0.3,3.8,2.5 Zone b | | t
zone c 8.2,0.3,3.8,2.5 Zone c | | t
pod p1 0.2,0.8,1.7 web-1 | | b
pod p2 2,0.8,1.7 web-2 | | b
pod p3 0.2,1.7,1.7 web-3 | | b
pod? p4 8.4,1.7,1.7 web-4 | | b
pod? p5 10.2,1.7,1.7 web-5 | | b
note n 0,3.2,12 3 copies, but all in one basket | | r
# Three copies, no safety | All three landed in zone a. If that data centre fails, everything is gone, despite three copies.
a: power failure | r
p1: down | r
p2: down | r
p3: down | r
# The rule: spread evenly | <b>topologySpreadConstraints</b> with <code>maxSkew: 1</code> means: the fullest and the emptiest zone may differ by one pod at most.
a: . | t
p1: running | b
p2: running | b
p3: running | b
p2 @4.3,0.8
p3 @8.4,0.8
n: | t | | 1 + 1 + 1 · the difference is 0
# The failure again | Zone b goes down. Two of three copies continue to serve.
b: power failure | r
p2: down | r
n: | t | | 2 of 3 keep serving
# What if a zone has no room? | Should the 4th copy wait, or go to the fuller zone? <code>DoNotSchedule</code> waits. <code>ScheduleAnyway</code> treats the rule as a wish.
b: full | g
p2: running | b
+p4
p4: second in c | g
n: | g | | 1 + 1 + 2 · the difference is 1, allowed
# The 5th copy | Zone a is the right choice. In zone c, the difference would be 2.
+p5
p5: too many | r
n: | r | | 1 + 1 + 3 · the difference is 2, not allowed
p5 @2,1.7
p5: goes to a | t
n: | t | | 2 + 1 + 2 · the difference is 1, allowed
# Anti-affinity: the stricter brother | "Never two copies on one node." Good for databases. But with 3 nodes, a 4th copy will wait for ever. Spreading is the better normal case.
!p1 p2 p3
`),
anim("Priority and preemption","Checkout is more important than the nightly report",`
box q 0,0.3,2.6 Queue | highest priority first | v
pod c 0,2.2,2.6 checkout | priority 1 000 000 | a
box s 3.6,1.2,2.2 Scheduler | | v
zone n1 6.6,0.3,5.4,1.7 Node 1 | full | t
zone n2 6.6,2.4,5.4,1.7 Node 2 | full | t
pod a 6.9,0.9,2.4 report-1 | priority 0 | x
pod b 9.4,0.9,2.4 orders | priority 500 000 | b
pod d 6.9,3,2.4 cart | priority 500 000 | b
pod e 9.4,3,2.4 search | priority 500 000 | b
note n 0,3.4,5.8 All places are taken | | g
# Numbers for importance | A <b>PriorityClass</b> gives pods a number. Without one, it's 0. System pods have numbers above 2 billion.
!c a b
# No room | The checkout must start, but both nodes are full. Normally, it would now be Pending.
c>q | a
q>s checkout first | v
s/n1 full
s/n2 full
# Who could go? | The scheduler looks for a node where removing <b>less important</b> pods makes enough room. It takes the one with the smallest damage: report-1.
s>n1 without report-1? | g
a: has to go | r
# A polite farewell | The report gets its normal 30 seconds to finish. Meanwhile, the place is reserved (<code>nominatedNodeName</code>).
a: ending | r
-a
# The important one moves in | Checkout runs. The report goes back to the queue and waits for a free place.
c @6.9,0.9
c: running | t
a @0,2.2
a: Pending | g
+a
n: | t | | Checkout is running, the report waits
# Use with care | If everyone gives their app the highest number, nobody has priority. Limit via ResourceQuota who may use which class. With <code>preemptionPolicy: Never</code>, a pod goes to the front of the queue, but pushes nobody out.
!q
`),
anim("GPUs with Dynamic Resource Allocation","Ordering a device by its properties",`
pod p 0,0.4,2.4 train-1 | Pending | g
box c 0,1.9,2.4 ResourceClaim | memory ≥ 40 GB | b
box k 0,3.4,2.4 DeviceClass | gpu.example.com | x
box s 3.7,1.9,2.2 Scheduler | | v
zone n1 6.8,0.3,5.2,1.7 Node 1 | | t
zone n2 6.8,2.5,5.2,1.7 Node 2 | | t
box g1 7.1,0.9,2.2 GPU 0 | 24 GB | x
box g2 9.4,0.9,2.2 GPU 1 | 24 GB | x
box g3 7.1,3.1,2.2 GPU 0 | 80 GB | t
box g4 9.4,3.1,2.2 GPU 1 | 80 GB, taken | r
box l 3.7,0.4,2.2 ResourceSlices | device lists | g
# The old way was only a number | <code>nvidia.com/gpu: 1</code> means "any GPU". Which type, how much memory? You had to help yourself with node labels.
!g1 g3
# Nodes describe their devices | A driver on each node writes a list into <b>ResourceSlices</b>: model, memory, version. The scheduler can read it.
n1>l 2 × 24 GB | g
n2>l 2 × 80 GB | g
# The claim says what's needed | "One GPU with at least 40 GB." Similar to a PVC for disks: you describe your need, not the device. (Stable since version 1.35.)
p>c uses | b
c>k type | x
# Node and device together | The scheduler looks for a node <b>and</b> a suitable free device in one step. Node 1 has too little memory, and GPU 1 on node 2 is taken.
c>s at least 40 GB | b
s/g1 too small
s>g3 fits | t
g3: for train-1 | a
# The pod starts | The kubelet asks the driver to prepare the GPU, and then starts the container with it.
p @9.3,0.2
p: to node 2 | g
-g4
p @9.4,3.1
p: Running | t
# Sharing | Several pods can use the same claim, if the driver supports that. So an expensive GPU isn't reserved for one small test.
!g3
`),
table(["You want …","Use","Hard or soft?"],["Only nodes with SSDs","<code>nodeSelector</code> or node affinity <code>required</code>","hard"],["Preferably cheap Spot nodes","node affinity <code>preferred</code>","soft"],["Keep a node free for special pods","taint + toleration + affinity","hard"],["Spread copies over zones","<code>topologySpreadConstraints</code>","you choose: DoNotSchedule or ScheduleAnyway"],["Never two copies on one node","pod anti-affinity <code>required</code>, topology hostname","hard"],["App and cache close together","pod affinity <code>preferred</code>","soft"],["Important pods first","<code>priorityClassName</code>","pushes others out"]),
code("Spread, tolerate, prioritise","yaml",`apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata: {name: business-critical}
value: 1000000
preemptionPolicy: PreemptLowerPriority
---
# in the Deployment, under spec.template.spec
priorityClassName: business-critical
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector: {matchLabels: {app: web}}
    matchLabelKeys: [pod-template-hash]     # count each version separately
tolerations:
  - {key: gpu, operator: Equal, value: "true", effect: NoSchedule}
affinity:
  nodeAffinity:
    requiredDuringSchedulingIgnoredDuringExecution:
      nodeSelectorTerms:
        - matchExpressions: [{key: gpu, operator: In, values: ["true"]}]`),
cards(["Taint effects","red","<b>NoSchedule</b>: no new pods","<b>PreferNoSchedule</b>: only if necessary","<b>NoExecute</b>: running pods have to go as well"],["IgnoredDuringExecution","blue","If a node's label changes later, the pod stays","The rule only applies when it's placed"],["Find out why","teal","<code>kubectl describe pod</code>, events at the bottom","<code>kubectl get nodes --show-labels</code>","<code>kubectl describe node | grep Taints</code>"]));
ask("ops","A GPU node has the taint gpu=true:NoSchedule. An ML pod has the matching toleration but starts on a normal node. What's missing?",["A second taint","Node affinity or a nodeSelector for the GPU label","A PodDisruptionBudget","A higher limit"],1,"A toleration permits, but doesn't attract. Affinity draws the pod to the node.");
ask("ops","6 copies, 3 zones, maxSkew 1, DoNotSchedule. Zone c has no free capacity and 1 copy, a and b have 2 each. What happens to the 6th copy?",["It goes to zone a","It stays Pending until zone c has room","It replaces another copy","It ignores the rule"],1,"In a or b the difference to c would be 2. DoNotSchedule therefore waits.");
ask("ops","An important pod is Pending, the cluster is full of unimportant batch pods. What lets it start without new nodes?",["A PriorityClass with a higher value","A bigger limit","A Service","A LimitRange"],0,"The scheduler then removes less important pods to make room (preemption).");

into("security",
anim("RBAC: who may do what, and where","Role, RoleBinding, and the most common mistake",`
box u 0,1.7,2.1 ana | user | b
box a 3,1.7,2.2 API server | may ana do it? | a
box b 6.2,1.7,2.4 RoleBinding | in shop | v
box r 9.5,1.7,2.4 Role viewer | in shop | t
box n1 6.2,3.2,2.4 Namespace shop | | t
box n2 9.5,3.2,2.4 Namespace pay | | r
box c 9.5,0.2,2.4 ClusterRole view | everywhere usable | g
note n 0,3.2,5.4 At the start: nothing is allowed | | x
# Without a rule: no | RBAC knows only permissions, no prohibitions. If no rule matches, the answer is no.
$ kubectl get pods -n shop --as=ana
~ Error (Forbidden): User "ana" cannot list resource "pods" in namespace "shop"
u/a get pods
# The role: a list of permissions | The <b>Role</b> says what may be done: read pods, read logs. It doesn't say who.
r: read pods, logs | t
!r
# The binding: who gets it | The <b>RoleBinding</b> connects a person, group or ServiceAccount with the role. Both live in the namespace shop.
b: ana → viewer | v
b>r which role? | v
b=r | v
# Now it works, but only here | In shop, ana may read pods. Deleting isn't on the list. And in the namespace pay, the binding doesn't apply.
u>a get pods, shop | b
a>n1 yes | t
u>a get pods, pay | b
a/n2 no
n: | t | | Read in shop: yes. Everything else: no
# One role for all namespaces | A <b>ClusterRole</b> is defined once. If you bind it with a RoleBinding, it only applies in that one namespace.
b%r
b>c which role? | g
b=c | g
# Watch out: the ClusterRoleBinding | If you bind the same role with a <b>ClusterRoleBinding</b>, it applies everywhere, including pay. One word, big difference.
b: whole cluster | r | | ClusterRoleBinding
a>n2 yes! | r
n: | r | | Now ana can read in every namespace
# Check instead of guessing | You can play any user. Be careful with <code>*</code>, with "secrets", and with "create pods": those rights reach further than they seem to.
$ kubectl auth can-i --list --as=ana -n shop
$ kubectl auth can-i delete pods --as=ana -n shop
~ no
!a
`),
anim("How a pod proves who it is","ServiceAccount token, and cloud rights without a password",`
zone n 0,0.3,5,3.6 Pod orders | ServiceAccount orders | t
box a 0.3,0.9,2 app | wants S3 | b
box f 2.6,0.9,2.1 Token file | valid for 1 h | g
box k 0.3,2.5,2 kubelet | renews it | x
box s 6.2,0.2,2.5 API server | issues tokens | a
box i 6.2,1.7,2.5 AWS STS | checks signature | v
box r 9.4,1.7,2.5 IAM role | orders-s3 | v
box b 6.2,3.2,2.5 S3 bucket | orders/ | t
# Pods need an identity too | A <b>ServiceAccount</b> is the account of a program. Every pod has one. If you don't choose one, it's "default".
!n
# The token | The kubelet fetches a signed token and puts it into the pod as a file. It's only valid for this pod, for a certain recipient, and for about one hour.
k>s token for orders | x
s>k signed | a
k>f | g
# It renews itself | Long before it expires, the kubelet exchanges it. If someone steals it, it soon becomes worthless. The old tokens, stored as a Secret, were valid for ever.
f: renewed | t
# From Kubernetes to AWS | The app shows this token to AWS. AWS trusts the cluster's signature, which was set up once beforehand (IRSA). No password is stored anywhere.
f>i token | g
i>r does the rule match? | v
# Short-lived keys | The rule of the role says: "only the ServiceAccount orders in the namespace shop". It matches, so temporary keys come back.
i>a keys, 1 h | v
a>b read | t
b: allowed | t
# The new pod web tries it too | Another pod has another ServiceAccount, and gets nothing. Every app has exactly its own rights.
n: ServiceAccount web | r | | Pod web
f>i token of web | r
i/a refused
# Don't need it? Switch it off | Most apps never talk to the API server. Then set <code>automountServiceAccountToken: false</code>: what isn't there can't be stolen. On EKS, <b>Pod Identity</b> is the simpler newer way.
f: not mounted | x
`),
anim("NetworkPolicy: from everyone to almost no one","Protecting the database, without cutting off DNS",`
pod w 0.2,0.6,2 web | app=web | b
pod a 4.8,0.6,2 api | app=api | a
pod d 9.6,0.6,2.2 db | app=db | v
pod e 0.2,2.2,2 evil | hacked pod | r
box n 4.8,3.6,2 CoreDNS | port 53 | g
box x 9.6,2.2,2.2 Internet | | x
note t 4.2,2.2,4.4 No policy: everyone may do everything | | r
# The normal state is open | Every pod can reach every other pod, across namespaces too. One hacked pod is enough to try the database.
w>a | b
a>d | a
e>d 5432 | r
# Deny everything first | An empty policy in the namespace selects all pods and allows nothing. Now nothing works any more, which is intended.
t: | g | | default-deny: nobody may do anything
w/a no
a/d no
e/d no
# Allow only what's needed | Rule 1: db accepts port 5432 only from pods with <code>app=api</code>. Rule 2: api accepts only from web.
t: | t | | + two allow rules
w>a 8080 | t
a>d 5432 | t
e/d 5432
# And yet it doesn't work | The app reports: "unknown host db". Why? The pods' <b>outgoing</b> traffic is blocked too, and thus also the question to DNS. Everyone makes this mistake once.
a/n db = ?
a: can't find db | r
# DNS must be allowed | Port 53, UDP <b>and</b> TCP, to CoreDNS. And each connection needs both sides: outgoing for api, incoming for db.
t: | t | | + DNS and outgoing rules
a>n port 53 | g
a: works | t
a>d 5432 | t
# No way out | The hacked pod can't reach the internet either, so it can't carry any data away.
e/x stolen data
# Two things to know | The answer to an allowed request always comes back: you don't need a rule for it. And: your <b>network plugin</b> must support policies. If it doesn't, they're accepted and do nothing, without a warning.
$ kubectl exec web -- wget -qO- -T 2 http://db:5432
~ wget: download timed out
!t
`),
anim("Pod Security: what a container may not do","Why \"root\" is dangerous",`
box y 0,1.6,2 You | apply pod | b
box g 2.9,1.6,2.4 Admission | level: none | x
zone n 6.2,0.3,5.8,3.4 Node | kernel shared by all | t
pod p 6.5,0.9,1.9 app | user: root | r
box h 9.7,0.9,2.1 Node's files | /etc, /var | g
pod o 9.4,2.3,2.3 other pod | | b
box k 6.6,2.3,2.6 Kernel | | x
note t 0,3.4,5.6 No protection | | r
# All pods share one kernel | A container is not a small computer. It's a process with blinkers, on the same kernel as all the others.
!k
# Privileged: no blinkers | A pod with <code>privileged: true</code> or a hostPath to "/" can read and change the node's files. From there it reaches everything on it.
y>g privileged pod | r
g>p | r
p>h reads everything | r
p>o | r
# Three levels | Kubernetes has ready-made rules: <b>privileged</b> (everything), <b>baseline</b> (no known tricks) and <b>restricted</b> (strict). You choose per namespace, with a label.
$ kubectl label ns shop pod-security.kubernetes.io/enforce=restricted
g: restricted | t
-p
t: | t | | Level: restricted
# The dangerous pod isn't even created | The API server refuses, and tells you exactly what's wrong.
$ kubectl apply -f bad.yaml
~ Error: violates PodSecurity "restricted:latest": privileged, allowPrivilegeEscalation != false, runAsNonRoot != true
y/g privileged pod
# The good pod | Not root, no extra rights, all special powers (capabilities) dropped, the standard syscall filter on.
y>g good pod | t
p: user: 10001 | t
+p
g>p | t
# Even if it's hacked | The intruder is an ordinary user without rights, and can't write to the node. With <code>readOnlyRootFilesystem</code>, they can't even store a tool in the container.
p/h no access
p/o no access
# Introduce it gently | First set <code>warn</code> and <code>audit</code>: nothing is blocked, but you see who would be affected. Then <code>enforce</code>.
!g
`));

mod("security","sec",{id:"delivery",title:"Delivering apps: Helm, Kustomize and GitOps",short:"Helm & GitOps",blurb:"From a folder full of YAML to a delivery you can trust.",
lede:"A real app has ten or twenty YAML files, and each environment is slightly different. Helm and Kustomize manage the differences. GitOps makes sure that the cluster really looks the way Git says.",
tags:["Helm","Kustomize","GitOps","Argo CD","Flux","drift"],
analogy:{icon:"🧁",t:"Think of baking",p:"<b>Helm</b> is a recipe with gaps: \"take __ eggs\". You fill in the numbers, and get a cake. <b>Kustomize</b> is a finished cake, to which you add something: \"for the birthday, candles on top\". <b>GitOps</b> is a baker who compares the shop window with the recipe book every few minutes, and puts right whatever doesn't match."},
remember:["Helm: template + values = release, with a history you can go back to.","Kustomize: base + overlay. No templates, built into kubectl (<code>-k</code>).","GitOps: Git is the truth. An agent in the cluster fetches the state and corrects deviations."],
traps:["Changing something quickly with kubectl edit in a GitOps cluster: the agent puts it back a few minutes later.","Committing passwords in values.yaml to Git. They stay in the history for ever."],
qc:[{q:"Argo CD with self-heal is active. Someone scales a Deployment from 3 to 10 by hand. What happens?",o:["It stays at 10","It goes back to 3","Argo CD changes Git to 10","The app is deleted"],a:1,e:"Git says 3. The agent corrects the deviation. (If an HPA controls the number, leave replicas out of Git.)"},{q:"Two environments differ only in the number of copies and the host name. You don't want a template language. What fits?",o:["Kustomize","A second cluster","etcd","kubectl edit"],a:0,e:"A base, and one small overlay per environment."}]},`
Chart: A Helm package: templates plus default values.
Values: The numbers and names that you fill into the chart.
Release: One installation of a chart in the cluster, with a history of versions.
Overlay: In Kustomize, the small file with the differences for one environment.
Drift: The cluster no longer looks like the description in Git.
Reconciliation: Comparing and putting right, again and again.`,
{h:"Watch it happen"},
anim("Helm: template, values, release","Install, upgrade, and back again",`
box c 0,0.3,2.5 Chart shop | replicas: {{ n }} | v
box v 0,2,2.5 values-prod | n: 5 | g
box h 3.7,1.1,2 helm | renders | a
box y 6.7,1.1,2.1 Finished YAML | replicas: 5 | b
zone k 9.4,0.3,2.6,3.4 Cluster | | t
box? d 9.6,0.9,2.2 Deployment | 5 copies | t
box? s 9.6,2.3,2.2 Release Secret | v1 | x
note n 0,3.3,8.8 One chart, many environments | | x
# A recipe with gaps | The <b>chart</b> contains YAML files with placeholders. You don't write them for every environment again.
!c
# Your numbers | In the values file there's only what's different. For test you take another file: n: 1.
c>h | v
v>h | g
# Out comes ordinary YAML | Look at it before you send it. That's the best protection against surprises.
$ helm template shop ./shop -f values-prod.yaml
h>y | a
# Install | Helm sends it to the cluster and remembers the whole version in a Secret. The whole thing is called a <b>release</b>.
$ helm install shop ./shop -f values-prod.yaml
y>k | b
+d s
# Upgrade | New values, new version. Helm compares old, new and the real state, and changes only the difference.
$ helm upgrade --install shop ./shop -f values-prod.yaml --set n=8
v: n: 8 | g
y: replicas: 8 | b
y>k only the difference | b
d: 8 copies | t
s: v1, v2 | x
# Back | If something goes wrong, one command brings back the earlier version. It's called v3 then.
$ helm rollback shop 1
~ Rollback was a success! Happy Helming!
h>s v1 | a
d: 5 copies | t
s: v1, v2, v3 | x
# With a seat belt | <code>--atomic</code> (in Helm 4: <code>--rollback-on-failure</code>) goes back by itself if the pods don't become ready.
!h
`),
anim("Kustomize: base and overlays","The same app, three environments, no templates",`
box b 0,1.6,2.6 base | web: 1 copy, :1.4 | v
box o1 3.9,0.2,2.6 overlay test | name: test-web | b
box o2 3.9,1.6,2.6 overlay stage | 2 copies | g
box o3 3.9,3,2.6 overlay prod | 6 copies, host | a
box r1 9.2,0.2,2.6 test | 1 copy, :1.4 | x
box r2 9.2,1.6,2.6 stage | 2 copies, :1.4 | x
box r3 9.2,3,2.6 prod | 6 copies, :1.4 | x
# The base is real YAML | No gaps, no brackets. You could apply it as it is.
!b
# Overlays only name the difference | For prod, there are perhaps eight lines: 6 copies and another host name. Everything else comes from the base.
b>o1 | v
b>o2 | v
b>o3 | v
# Build and look | Kustomize puts both together. It's built into kubectl.
$ kubectl kustomize overlays/prod
$ kubectl diff -k overlays/prod
o3>r3 | a
r3: | t
# Apply | The option is <code>-k</code> instead of <code>-f</code>.
$ kubectl apply -k overlays/prod
o1>r1 | b
o2>r2 | g
r1: | t
r2: | t
# One change in the base | Version 1.5 in the base, and all environments get it. In practice, you raise the version per environment: first test, then prod.
b: web: 1 copy, :1.5 | v
b>o1 | v
&b>o2 | v
&b>o3 | v
o1>r1 | b
&o2>r2 | g
&o3>r3 | a
r1: 1 copy, :1.5 | t
r2: 2 copies, :1.5 | t
r3: 6 copies, :1.5 | t
# Helpful: the name with a hash | <code>configMapGenerator</code> adds a hash to the name, such as app-7h2k. If the content changes, the name changes, and the pods restart automatically with the new settings.
!b
# Helm or Kustomize? | Helm for software that you give to others or get from them. Kustomize for your own apps with few differences. Many use both.
!o1 o2 o3
`),
anim("GitOps: Git is the truth","Deploy with a pull request, and undo by hand doesn't last",`
box d 0,0.3,2.2 Developer | | b
box g 3.4,0.3,2.4 Git | web:1.4, 3 copies | v
box c 3.4,1.9,2.4 CI | tests, image 1.5 | x
box r 0,3.4,2.2 Registry | web:1.4 | x
zone k 7,0.3,5,3.9 Cluster | | t
box a 7.4,0.9,2.2 Argo CD | Synced | t
box w 9.6,2.8,2.1 Deployment | web:1.4, 3 copies | t
box y 3.4,3.4,2.4 Someone at night | kubectl | r
# Git describes the cluster | Everything that should run is in a Git repository. An agent in the cluster (Argo CD or Flux) compares it with reality.
a>g what should be? | t
a>w what is? | t
# A new version begins with code | CI tests, builds the image and puts it into the registry. Note: CI has <b>no</b> access to the cluster.
d>c code | b
c>r web:1.5 | x
r: web:1.4, 1.5 | x
# The deployment is a pull request | Someone checks the changed line and agrees. So you always know who changed what, when and why.
d>g web:1.5 | b
g: web:1.5, 3 copies | v
# The agent fetches it | It <b>pulls</b> the state from inside. No key to the cluster lies outside. By default it looks every few minutes, or at once with a webhook.
a: OutOfSync | g
a>g pull | t
a>w apply | t
w: web:1.5, 3 copies | t
a: Synced | t
# Someone changes something by hand | At 3 in the morning: "I'll just quickly scale to 10." Now the cluster and Git no longer agree: <b>drift</b>.
$ kubectl scale deploy web --replicas=10
y>w 10 copies | r
w: web:1.5, 10 copies | r
a: OutOfSync | r
# And back again | With self-heal, the agent restores what Git says. If it really should be 10, change Git.
a>w 3 copies | t
w: web:1.5, 3 copies | t
a: Synced | t
# Rollback and emergency | Going back is called <code>git revert</code>. And if the whole cluster is lost, point an agent in a new cluster at the same repository: the apps come back. (Data doesn't: that needs a backup.)
$ git revert HEAD && git push
g: web:1.4, 3 copies | v
a>w | t
w: web:1.4, 3 copies | t
`),
table(["","Helm","Kustomize","Argo CD / Flux"],["What it does","Fills gaps in templates","Changes finished YAML","Compares Git with the cluster"],["Where it runs","on your computer or in CI","in kubectl","in the cluster"],["Back to the old version","<code>helm rollback</code>","apply the old Git version","<code>git revert</code>"],["Corrects manual changes","no","no","<b>yes</b>"],["Good for","software for many users","your own apps","everything that's in production"]),
code("An Argo CD application","yaml",`apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: {name: shop-prod, namespace: argocd}
spec:
  project: shop
  source:
    repoURL: https://github.com/example/shop-config
    path: overlays/prod            # it recognises Kustomize and Helm by itself
    targetRevision: main
  destination: {server: https://kubernetes.default.svc, namespace: shop}
  syncPolicy:
    automated: {prune: true, selfHeal: true}   # delete what's gone from Git, undo manual changes
    syncOptions: [CreateNamespace=true]`),
cards(["Secrets and Git","red","Never as plain text, and base64 is plain text","External Secrets: only the reference is in Git","Or encrypted: SOPS, Sealed Secrets"],["Two repositories","blue","One for the code, one for the configuration","So a change of the number of copies doesn't trigger a build"],["HPA and GitOps","gold","The HPA changes <code>replicas</code>, the agent changes it back","Solution: leave <code>replicas</code> out of Git"]));
ask("ops","Why is the pull model of GitOps safer than a CI pipeline that calls kubectl apply?",["It's faster","No access key to the cluster has to be stored outside it","It needs no RBAC","It encrypts etcd"],1,"The agent works inside the cluster and fetches the state from Git. CI doesn't need any cluster rights.");
ask("ops","helm upgrade went wrong. What brings back release version 4?",["kubectl rollout undo","helm rollback shop 4","helm uninstall shop","git push"],1,"Helm keeps every version of the release in the cluster and can restore it. It becomes a new version with a higher number.");

into("clusterops",
anim("A cluster gives birth to itself","Who starts the API server, if the API server starts everything?",`
box y 0,0.3,2 kubeadm init | | b
zone m 2.6,0.3,6,3.9 Control plane machine | | v
box k 3,0.9,2.2 kubelet | waits | b
disk f 3,2.4,2.2 manifests/ | empty | g
pod? e 6,0.9,2.2 etcd | | t
pod? a 6,2,2.2 API server | | t
pod? c 6,3.1,1.2 ctrl | | t
pod? s 7.3,3.1,1.2 sched | | t
zone? w 9,0.3,3,3.9 Worker | NotReady | x
box? k2 9.3,0.9,2.4 kubelet | token | b
pod? n 9.3,2.4,2.4 CNI plugin | Cilium | a
# The riddle | Pods are started when the API server says so. But the API server is itself a pod. So who starts the first one?
!k
# kubeadm writes four files | It makes certificates and puts four pod descriptions into a folder: <code>/etc/kubernetes/manifests</code>.
$ sudo kubeadm init --pod-network-cidr=10.244.0.0/16
y>f 4 files | b
f: 4 files | g
# The kubelet watches the folder | It starts whatever lies there, without asking anybody. These are <b>static pods</b>. The riddle is solved.
f>k found | g
+e
k>e start | b
+a
k>a start | b
+c s
# Now the cluster can talk | The API server answers, and the kubelet registers its own machine as the first node.
$ kubectl get nodes
~ cp-1   NotReady   control-plane   40s
k>a I'm cp-1 | b
# A worker joins | It gets a command with a token that's valid for 24 hours. With it, it receives its own certificate.
$ sudo kubeadm join 10.0.0.10:6443 --token … --discovery-token-ca-cert-hash sha256:…
+w k2
k2>a join | b
# Still NotReady? | There's no pod network yet. You have to choose and install a <b>CNI plugin</b>. This is the most common question on day one.
+n
w: Ready | t
$ kubectl get nodes
~ cp-1       Ready   control-plane   3m
~ worker-1   Ready   <none>          1m
# If you make a typo in a file | The kubelet ends the API server at once, and kubectl is dead. Repair the file on the machine itself, and it comes back.
$ sudo crictl ps -a | grep kube-apiserver
a: gone | r
...
a: back | t
`),
anim("Drain a node without an outage","PodDisruptionBudget against haste",`
box y 0,0.2,2.6 kubectl drain | node-1 | b
box p 4.6,0.2,3.4 PDB web | minAvailable: 2 | g
note n 8.8,0.2,3.2 3 of 3 ready | | t
zone n1 0,1.8,3.8,2.5 Node 1 | | t
zone n2 4.1,1.8,3.8,2.5 Node 2 | | t
zone n3 8.2,1.8,3.8,2.5 Node 3 | | t
pod a 0.2,2.3,1.7 web-a | ready | b
pod b 2,2.3,1.7 web-b | ready | b
pod c 4.3,2.3,1.7 web-c | ready | b
pod l 0.2,3.3,1.7 logs | DaemonSet | x
pod? d 8.4,2.3,1.7 web-d | starting | g
pod? e 6.1,2.3,1.7 web-e | starting | g
# Node 1 needs an update | Two of three web pods run there. Simply switching it off would leave only one.
!a b
# Cordon: no new guests | The node is locked for new pods. Those already there stay for now.
$ kubectl drain node-1 --ignore-daemonsets --delete-emptydir-data
y>n1 lock | b
n1: no new pods | g
# First pod: please leave | drain doesn't delete, it asks politely (<b>eviction</b>). The budget says: 2 must stay ready. 3 - 1 = 2, so yes.
y>p web-a? | b
p: 1 may go | t
a: ending | r
-a
n: | g | | 2 of 3 ready
+d
# Second pod: not yet | 2 - 1 = 1, which is too few. The API server answers "429, too many requests", and drain tries again every 5 seconds.
y/p web-b?
p: 0 may go | r
...
# The replacement is ready | web-d is serving on node 3. Now there are 3 again, and web-b may go.
d: ready | t
n: | t | | 3 of 3 ready
y>p web-b? | b
p: 1 may go | t
b: ending | r
-b
+e
e: ready | t
# The node is empty | DaemonSet pods stay, because they belong to the node. Now you can repair, and then unlock it.
$ kubectl uncordon node-1
n1: updating | r
...
n1: ready again | t
# The trap | A budget with <code>minAvailable: 3</code> and 3 copies never allows anyone to go. drain then waits for ever. And against a power failure, a budget doesn't help: it only applies to voluntary actions.
p: minAvailable: 3 | r
y/p any pod?
`),
anim("Upgrading a cluster","1.36 → 1.37, step by step, and always usable",`
box b 0,0.2,2.6 etcd backup | none | x
zone cp 3.2,0.3,8.8,1.5 Control plane | | v
box c1 3.5,0.6,2.6 cp-1 | 1.36 | b
box c2 6.3,0.6,2.6 cp-2 | 1.36 | b
box c3 9.1,0.6,2.6 cp-3 | 1.36 | b
zone wk 3.2,2.3,8.8,1.5 Workers | | t
box w1 3.5,2.6,2.6 worker-1 | 1.36 | b
box w2 6.3,2.6,2.6 worker-2 | 1.36 | b
box w3 9.1,2.6,2.6 worker-3 | 1.36 | b
note n 0,2.5,2.8 Goal: 1.37 | | x
# Read first | Which old API versions disappear? Are network and storage plugins ready? Always go <b>one</b> minor version at a time, never two.
$ kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis
!n
# Back up | There's no way back for the control plane's version. The backup is your only insurance.
b: saved and tested | t
# The first control plane machine | kubeadm replaces the static pods one after the other. The other two keep answering.
$ sudo kubeadm upgrade plan
$ sudo kubeadm upgrade apply v1.37.0
c1: upgrading | g
...
c1: 1.37 | t
# Then the others | Old and new control plane may stand next to each other for a short time (one minor version apart).
$ sudo kubeadm upgrade node
c2: upgrading | g
...
c2: 1.37 | t
c3: upgrading | g
...
c3: 1.37 | t
# Now the workers | Drain, new kubelet, unlock. The apps move on to the other nodes in the meantime.
w1: drained | g
...
w1: 1.37 | t
w2: drained | g
...
w2: 1.37 | t
w3: drained | g
...
w3: 1.37 | t
n: | t | | Done: 1.37
# The rule about versions | A kubelet may be up to 3 minor versions <b>older</b> than the API server, but never newer. That's why the control plane goes first.
!c1 c2 c3
# In the cloud | EKS, GKE and AKS upgrade the control plane at the push of a button. You often don't upgrade nodes at all: you replace them with new ones.
!w1 w2 w3
`),
anim("Lose etcd, and get it back","The emergency you should practise",`
disk e 0,1.6,2.2 etcd | 214 objects | t
box a 3,1.6,2.2 API server | | a
disk b 0,3.3,2.2 snapshot.db | none | x
pod p1 6.6,0.4,2 web | running | t
pod p2 6.6,1.6,2 orders | running | t
pod p3 6.6,2.8,2 search | running | t
note t 9,0.4,3 02:00 | | x
box u 9.3,1.6,2.5 Customers | happy | t
# Everything is in etcd | Every Deployment, every Service, every Secret. The nodes only carry out what's written there.
a>e read, write | g
# Every night: a photo | One command writes everything into one file. Copy it to another place, because it doesn't help on the same machine.
$ etcdctl snapshot save /backup/snapshot.db
~ Snapshot saved at /backup/snapshot.db
e>b 02:00 | g
b: 214 objects | g
# 14:00: disaster | All etcd disks are broken. kubectl doesn't answer any more. Nobody can change anything.
t: | r | | 14:00
e: destroyed | r
a: no answer | r
$ kubectl get pods
~ The connection to the server 10.0.0.10:6443 was refused
# But the customers notice nothing | The running pods continue, and the network rules remain. Only: what fails now isn't replaced.
u>p1 | t
u>p2 | t
u>p3 | t
# Restore | Stop the API server (move its file out of the manifests folder), restore the photo into a <b>new</b> folder, point etcd to it, and start again.
$ etcdutl snapshot restore /backup/snapshot.db --data-dir /var/lib/etcd-new
b>e restore | g
e: 214 objects | t
a: answers | t
# What's missing | Everything from between 02:00 and 14:00. "search" was created at 11:00. etcd knows nothing about it, so it's removed.
p3: unknown | r
-p3
u: search is missing | g
# GitOps fills the gap | If Git is the truth, the agent simply brings "search" back. Backup and Git complement each other. And the data of your databases needs its own backup: it was never in etcd.
p3: back from Git | t
+p3
u: happy | t
`),
anim("Service mesh: encryption nobody has to program","Proxies take over the conversation",`
zone n1 0,0.4,4.6,2.6 Node 1 | | t
zone n2 7.4,0.4,4.6,2.6 Node 2 | | t
pod a 0.2,1.2,1.9 orders | | b
box p 2.5,1.2,1.9 Proxy | identity: orders | v
box q 7.6,1.2,1.9 Proxy | identity: payment | v
pod b 9.9,1.2,1.9 payment | v1 | b
box c 4.5,3.5,3 Control plane | istiod | a
box x 0.2,3.5,2.6 Spy | on the network | r
box m 9,3.5,2.8 Measurements | | g
# Without a mesh | orders calls payment with ordinary HTTP. In the cluster, this travels <b>unencrypted</b>, and payment doesn't know who's really calling.
a>b POST /pay | r
# Proxies step in between | Every pod gets a helper, or every node gets one for all (ambient mode). The apps aren't changed.
c>p certificate | a
c>q certificate | a
# Encrypted on both sides (mTLS) | Both proxies show each other their certificates. They're valid for only a short time, and renewed automatically.
a>p http | b
p>q mTLS 🔒 | t
q>b http | b
x: sees only noise | x
# Rules by identity | "Only orders may call payment." That's decided by the certificate, not by an IP address that changes tomorrow.
q: only orders | t
x/q who are you?
# Repeat and interrupt | If payment answers with an error, the proxy tries again, within limits. If a pod keeps failing, it's taken out for a while (circuit breaker).
q>p 503 | r
p>q again | g
q>p 200 | t
# Measured automatically | Each proxy counts requests, errors and duration. You get a map of all the conversations without a line of code.
p>m | g
q>m | g
m: 99.2% ok, p95 80 ms | t
# Do you need it? | A mesh costs memory, time and knowledge. If you only want encryption, Cilium can do that too. Start without one, and introduce it when you have a concrete need.
!c
`));
