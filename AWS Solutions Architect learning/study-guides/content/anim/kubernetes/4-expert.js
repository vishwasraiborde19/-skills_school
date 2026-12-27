// ===== EXPERT =====
into("apiinternals",
anim("The path of a request through the API server","Seven stations between Enter and \"created\"",`
box y 0,1.6,1.8 kubectl | POST pod | b
box a 2.4,0.2,2.2 1 Authentication | who? | g
box z 5,0.2,2.2 2 Authorisation | may you? | g
box m 7.6,0.2,2.2 3 Mutating | add things | v
box s 7.6,1.6,2.2 4 Schema | valid fields? | b
box v 5,1.6,2.2 5 Validating | allowed? | v
disk e 5,3.1,2.2 6 etcd | revision 4711 | t
box w 8.4,3.1,3 7 Watchers | controllers, kubelets | a
note o 2,3.1,2.6 pod: 1 container | | x
# Who are you? | The server reads the certificate or token. If it knows nobody by that name: <b>401</b>.
y>a certificate | b
a: ana, group dev | t
# May you? | Usually RBAC. Not allowed: <b>403 Forbidden</b>. Remember the difference: 401 = unknown, 403 = known, but not permitted.
a>z ana | g
z: create pods: yes | t
# Adding things | <b>Mutating</b> webhooks and policies may change the object: default values, a sidecar, labels. They run one after the other.
z>m | g
m: + sidecar | t
o: | g | | pod: 2 containers
# Is it well formed? | Unknown fields or wrong types? By default, kubectl asks for strict checking, so a typo such as "contianers" is refused.
m>s | v
s: valid | t
# Is it wanted? | <b>Validating</b> webhooks and policies only say yes or no. They come at the end, so they see the final form, including everything the others have added.
s>v | b
v: signed image: yes | t
# Only now is it saved | etcd stores it under <code>/registry/pods/shop/web-1</code>. It gets a revision, a number that only ever goes up. The answer is "201 created".
v>e | t
y: created | t
# And now the others start | The new revision goes to everyone who is watching. Note: kubectl is already finished at this moment, and not a single container is running yet.
e>w event ADDED | a
$ kubectl apply -f pod.yaml --dry-run=server
~ pod/web-1 created (server dry run)
`),
anim("etcd: three servers, one truth","Raft votes, fails over, and refuses to lie",`
box c 4.8,0,2.4 API server | writes | a
box n1 0.4,1.9,3 etcd-1 | LEADER · term 3 | t
box n2 4.5,3.4,3 etcd-2 | follower · term 3 | b
box n3 8.6,1.9,3 etcd-3 | follower · term 3 | b
note t 4.5,2.1,3 Saved: x = 5 | | x
# One leader, two followers | All writing goes through the <b>leader</b>. It sends a heartbeat every 100 milliseconds: "I'm still here."
n1>n2 heartbeat | t
&n1>n3 heartbeat | t
# Writing needs a majority | The leader writes the change into its log and sends it to the others. As soon as <b>2 of 3</b> have it safely on disk, it counts.
c>n1 x = 7 | a
n1>n2 x = 7 | t
&n1>n3 x = 7 | t
n2>n1 saved | b
t: | t | | 2 of 3: x = 7 counts
# The leader dies | The heartbeats stop. Each follower waits for a random time of 1 to 2 seconds, so that they don't all stand for election at once.
n1: dead | r
t: | g | | Silence …
...
# Election | etcd-3 loses patience first. It raises the term to 4 and asks for votes. Two votes, its own and that of etcd-2, are the majority.
n3: candidate · term 4 | g
n3>n2 vote for me? | g
n2>n3 yes | b
n3: LEADER · term 4 | t
n2: follower · term 4 | b
t: | t | | x = 7 is still there
# It goes on | For one or two seconds, nothing could be saved. Nobody lost anything, because only servers with the newest log can win.
c>n3 x = 8 | a
n3>n2 x = 8 | t
t: | t | | 2 of 3: x = 8 counts
# One more fails | 1 of 3 is no majority. etcd-3 accepts <b>nothing more</b>. Better no answer than two different truths. Running pods continue.
n2: dead | r
n3: no leader | r
c/n3 x = 9
t: | r | | No majority: no writing
# Why 3 or 5, and never 4 | 3 servers survive 1 failure. 4 also survive only 1, because the majority is then 3. 5 survive 2. More servers make writing slower, not faster.
!n1 n2 n3
`),
anim("How a controller keeps up","List, watch, cache, queue, reconcile",`
box a 0,1.6,2.2 API server | 5 000 pods | a
zone c 3,0.2,9,4 Controller | one program | v
box r 3.3,0.6,2 Reflector | list + watch | v
disk s 6.2,0.6,2.2 Cache | empty | g
box q 6.2,2.9,2.2 Queue | empty | b
box w 9.4,1.75,2.3 Reconcile | idle | t
# First the whole list | When it starts, the controller fetches everything once and remembers the revision: "state as of 9000".
r>a LIST | v
a>r 5 000 pods | a
r>s store | v
s: 5 000 pods | g
# Then only the changes | It keeps one connection open: "Tell me everything after 9000." No constant asking, so the API server stays calm.
$ kubectl get pods --watch
a>r web-2 gone, 9001 | a
r>s | v
s: 4 999 pods | g
# Only the name goes into the queue | Not the event ("deleted"), but only the key of the affected object: <code>shop/web</code>. What happened doesn't matter. What counts is how it looks now.
r>q shop/web | v
q: shop/web | b
# Three changes, one job | Two more pods of the same ReplicaSet fail. The key is already in the queue, so it isn't added again. That protects against avalanches.
r>q*2 shop/web | v
q: shop/web (once) | b
# Reconcile | It takes the key, looks into the cache (fast, no network), and compares: wanted 3, there 0. It creates 3 pods.
q>w shop/web | b
s>w 3 wanted, 0 there | g
w>a create 3 pods | t
w: done | t
q: empty | b
# Something goes wrong? Once more, later | If it fails, the key goes back into the queue, with a growing pause. The work must be repeatable without harm: <b>idempotent</b>.
w: error | r
w>q again in 5 ms, 10 ms … | r
q: shop/web | b
# Why it's so robust | A missed event isn't a disaster. With a restart, the list is simply fetched again, and the comparison finds every gap. That's called <b>level-triggered</b>.
!w
`),
anim("Two people change the same object","Conflict 409, and who owns which field",`
box a 0,0.5,2.2 ana | has version 100 | b
box b 0,2.7,2.2 ben | has version 100 | v
box o 4.4,1.6,3.2 Deployment web | version 100 | a
box f1 9,0.5,2.9 image | web:1 | x
box f2 9,1.6,2.9 replicas | 3 | x
box f3 9,2.7,2.9 memory limit | 1 GB | x
# Both read the same state | Every object carries a <b>resourceVersion</b>. It changes with each write.
o>a 100 | b
o>b 100 | v
# ana is faster | She saves a new image. The object is now version 101.
a>o web:2, based on 100 | b
o>f1 | b
o: version 101 | a
f1: web:2 | b
# ben is refused | He also wants to save, but on the basis of 100. If that were allowed, ana's change would be lost without anyone noticing. So: <b>409 Conflict</b>.
b/o based on 100
~ Error: the object has been modified; please apply your changes to the latest version and try again
# Read again, try again | That's normal and not a fault. Every controller does exactly this: read the new version, apply the change again, save.
o>b 101 | v
b>o 2 GB, based on 101 | v
o>f3 | v
o: version 102 | a
f3: 2 GB | v
# The modern way: fields have owners | With <b>server-side apply</b>, the server remembers who set which field. The HPA owns "replicas", ana owns "image".
$ kubectl apply --server-side -f web.yaml
f1: web:2 · owner ana | b
f2: 3 · owner HPA | g
f3: 2 GB · owner ben | v
# Touching someone else's field | ana's file also says "replicas: 3". The server refuses and says whose field it is. The right solution: leave the field out.
a>o replicas: 3 | r
o/f2 conflict: HPA
$ kubectl get deploy web -o yaml --show-managed-fields
`),
anim("Only one may act: leader election","Why two schedulers don't get in each other's way",`
box l 4.6,0.3,3 Lease | holder: A | g
box a 0.3,2.2,2.8 Scheduler A | leader | t
box b 4.7,2.2,2.8 Scheduler B | waits | x
box c 9,2.2,2.8 Scheduler C | waits | x
note t 0.3,0.3,3.4 valid for 15 s | | t
# Three copies, one job | For safety, the scheduler runs three times. But if all three were placing pods at once, there'd be chaos.
!a b c
# The staff | There's a small object, the <b>Lease</b>. Whoever is named there may work. Every 2 seconds, A extends it.
$ kubectl get lease -n kube-system kube-scheduler
~ kube-scheduler   A   14d
a>l I'm still here | t
t: | t | | valid for 15 s again
# The others watch | B and C look every 2 seconds whether the Lease has expired. Until then, they do nothing, but their cache is already full.
b>l expired? | x
&c>l expired? | x
# A fails | Nobody extends any more. For up to 15 seconds nothing happens. New pods stay Pending during that time, running ones don't notice.
a: dead | r
t: | g | | 8 s left …
...
t: | r | | expired
# The fastest one wins | B and C try at the same moment. Both refer to the same version of the object. Only one write succeeds, the other gets a 409.
b>l holder: B | t
c/l 409, too late
l: holder: B | g
b: leader | t
t: | t | | valid for 15 s
# If A comes back | If A was only frozen, it might still believe it's the leader. That's why it must stop after 10 seconds without a successful extension, before the 15 are over. Your own operators get this from the library too.
a: sees B, waits | x
`));

mod("apiinternals","arch",{id:"extend",title:"Extending Kubernetes: CRDs, operators, webhooks and finalizers",short:"Extending the API",blurb:"Teach the cluster new words, and let a program run your database.",
lede:"The best thing about Kubernetes isn't containers, but the pattern: describe, compare, put right. You can use the same pattern for your own things: databases, certificates, whole clouds.",
tags:["CRD","operator","webhook","CEL","finalizer","ownerReference","garbage collection"],
analogy:{icon:"👩‍🍳",t:"Think of a kitchen with a new dish",p:"A <b>CRD</b> adds a new dish to the menu. Now you can order it, but nobody can cook it yet. The <b>operator</b> is the cook who knows the recipe: it watches the orders and prepares them, and also knows what to do if something burns. A <b>webhook</b> is the head of service, who checks every order first."},
remember:["CRD = new word. Operator = the program that acts on it.","If a validating webhook with failurePolicy Fail is down, nothing it's responsible for can be created.","\"Terminating\" for ever almost always means: a finalizer is waiting for a program that no longer exists."],
traps:["Deleting a CRD. All objects of this type in the whole cluster go with it, and perhaps the databases behind them.","A webhook for all pods, including its own and kube-system. After an outage, the cluster can no longer help itself up."],
qc:[{q:"You delete the operator, but not the CRD. What happens to your Database objects?",o:["They're deleted","They stay, but nobody looks after them any more","They become Deployments","The API server crashes"],a:1,e:"The objects are still stored in etcd. Without the operator, changes simply have no effect."},{q:"A namespace has been Terminating for two days. What do you look for first?",o:["Objects with finalizers whose controller is missing","Too little memory","A wrong image","The Ingress"],a:0,e:"A finalizer blocks the deletion until its controller has tidied up and removes it."}]},`
CustomResourceDefinition (CRD): The description of a new object type in the API.
Custom resource: An object of such a new type, for example a Database called orders.
Webhook: The API server calls your program over HTTPS and asks for its opinion.
CEL: A small language for rules directly in the API server, without a webhook.
Finalizer: A note on an object: "don't delete before I've tidied up".
Owner reference: A pointer from the child to its parent. If the parent goes, the child goes too.
Garbage collector: The controller that clears away children without parents.`,
{h:"Watch it happen"},
anim("An operator runs your database","From a 6-line file to a cluster with backups",`
box y 0,1.6,2 You | | b
box d 2.9,1.6,2.6 Database orders | replicas: 3 | a
box c 2.9,0.1,2.6 CRD | new word: Database | v
box o 6.4,1.6,2.2 Operator | knows PostgreSQL | v
pod? p0 9.6,0.1,2.3 orders-0 | primary | t
pod? p1 9.6,1.2,2.3 orders-1 | copy | b
pod? p2 9.6,2.3,2.3 orders-2 | copy | b
box? s 9.6,3.4,2.3 Backup | every night | g
note n 2.9,3.4,5.7 status: – | | x
# A new word | Kubernetes doesn't know what a "Database" is. The <b>CRD</b> describes it: which fields, which types. From then on, kubectl understands it.
$ kubectl get databases
~ No resources found in shop namespace.
!c
# You order one | Six lines. No StatefulSet, no Services, no passwords: you don't need to know how it's built.
y>d 3 copies, backup | b
# The operator goes to work | It sees the order and knows what to do: create the first server, copy the data, start the others, set up the backup.
d>o new | a
+p0
o>p0 | v
+p1 p2
o>p1 | v
o>p2 | v
+s
o>s | v
n: | t | | status: Ready, 3 of 3
# The primary dies | A StatefulSet alone would only restart it. But who accepts writes in the meantime?
p0: dead | r
n: | r | | status: no primary
# The operator acts like an expert | It asks which copy has the newest data, promotes it, and redirects the Service. Afterwards, the old one joins as a copy.
o>p1 you're primary | v
p1: primary | t
n: | g | | status: Ready, 2 of 3
...
p0: copy | b
n: | t | | status: Ready, 3 of 3
# A wish is enough | Change <code>version: 17</code> to <code>18</code>, and it upgrades in the right order. The knowledge of a database administrator, as a program.
y>d version: 18 | b
d>o changed | a
p2: copy, v18 | b
p0: copy, v18 | b
...
p1: primary, v18 | t
# You can write one yourself | With Kubebuilder or the Operator SDK you only write the function "reconcile". But first look whether one already exists: for PostgreSQL, Kafka, certificates and many more, it does.
!o
`),
anim("Admission webhooks, and how they stop a cluster","A useful check becomes a trap",`
box y 0,1.6,1.9 kubectl | create pod | b
box a 3,1.6,2.4 API server | | a
box m 7.6,0.3,3 Mutating webhook | adds sidecar | v
box v 7.6,1.6,3 Validating webhook | only own registry | v
disk e 3,3.2,2.4 etcd | | g
box k 7.6,3.2,3 CEL policy | built in | t
note n 0,0.2,5.6 pod: image shop:1.5 | | x
# The API server asks outside | Before it saves, it calls a program of yours over HTTPS. It sends the object and waits, 10 seconds by default.
y>a pod | b
a>m here's a pod | a
m>a add this | v
n: | v | | pod: shop:1.5 + sidecar
# Then the check | "Does the image come from our own registry?" If yes, it's saved.
a>v allowed? | a
v>a yes | t
a>e save | t
# Bad ones stay outside | An image from an unknown source. The user sees your reason directly in the terminal.
y>a image evil.io/miner | r
a>v allowed? | a
v>a no | r
~ Error: admission webhook "images.example.com" denied the request: only registry.example.com
# The webhook itself goes down | It runs as a pod in the same cluster. Now nobody answers. With <code>failurePolicy: Fail</code>, the default, the answer is then <b>no</b>.
v: down | r
y>a any pod | b
a/v timeout
n: | r | | Nothing can be created any more
# The trap snaps shut | To get the webhook running again, its pod must be created. But for that, the webhook is asked, and it's down. The cluster is stuck.
a/v new webhook pod?
# The way out | In an emergency, delete the webhook's configuration. And to prevent it: exclude its own namespace and kube-system, run several copies, short timeout.
$ kubectl delete validatingwebhookconfiguration images
-v
n: | t | | Pods can be created again
# Better without a webhook | Many rules can be written in <b>CEL</b>, as a ValidatingAdmissionPolicy or MutatingAdmissionPolicy. It's checked inside the API server: no pod, no network, no outage.
a>k object.spec… | t
k>a yes | t
`),
anim("Deleting is a conversation","Owner references and finalizers",`
box d 0,0.3,2.8 Deployment web | | a
box r 3.8,0.3,2.8 ReplicaSet | owner: web | b
pod p1 7.6,0.3,2 web-1 | owner: RS | t
pod p2 9.8,0.3,2 web-2 | owner: RS | t
box g 4.4,1.7,3 Garbage collector | | v
box b 0,3.2,2.8 Bucket photos | finalizer: cloud | g
box o 4.4,3.2,3 Cloud operator | | v
disk s 9.2,3.2,2.6 Real S3 bucket | 4 000 files | t
note n 0,4.5,11.8 A family: Deployment, ReplicaSet, pods | | x
d=r | a
r=p1 | b
r=p2 | b
# Children know their parents | Each pod carries a pointer to its ReplicaSet, and that one to its Deployment. That's the <b>ownerReference</b>.
!r p1 p2
# You delete only the Deployment | The garbage collector finds children without parents and clears them away, level by level.
$ kubectl delete deployment web
d: deleted | r
-d
g>r parent gone | v
r: deleted | r
-r
g>p1 | v
&g>p2 | v
-p1 p2
n: | r | | Parent gone, children gone
# Or keep the children | With <code>--cascade=orphan</code>, only the Deployment goes. Useful if you want to replace it without stopping its pods.
$ kubectl delete deployment web --cascade=orphan
r: no owner | b
+r p1 p2
n: | b | | The pods continue to run
# Some things live outside | This bucket exists in the cloud. If Kubernetes only deleted its own object, the real bucket would remain and cost money for years.
o>s belongs to photos | v
n: | g | | What about things outside the cluster?
# The finalizer says: wait | Deletion only sets a date (<code>deletionTimestamp</code>). As long as a finalizer is on the list, the object stays.
$ kubectl delete bucket photos
b: Terminating | r
b>o please tidy up | g
o>s delete | r
s: deleted | r
-s
o>b done, finalizer off | t
-b
n: | t | | Both are gone, in the right order
# Hanging for ever | If the operator was uninstalled beforehand, nobody removes the finalizer. The object, and with it its namespace, hangs in Terminating.
b: Terminating, 2 days | r
+b
-o
n: | r | | Who removes the finalizer now?
# Only as a last resort | You can remove the finalizer by hand. But first think: then nobody tidies up the real thing in the cloud. Do it yourself first.
$ kubectl patch bucket photos --type=merge -p '{"metadata":{"finalizers":null}}'
-b
n: | g | | Gone here, but is it also gone in the cloud?
`),
table(["Extension","When","Runs where","If it fails"],["CRD + operator","You want new object types that look after themselves","pod in the cluster","Objects stay, but aren't looked after"],["ValidatingAdmissionPolicy (CEL)","Simple yes/no rules","in the API server","practically can't fail"],["MutatingAdmissionPolicy (CEL)","Add default values (stable since 1.36)","in the API server","practically can't fail"],["Webhook","Rules that need outside information, such as a signature check","pod or outside","blocks or lets through: <code>failurePolicy</code>"],["Aggregated API","Your own storage, such as the metrics server","pod","only this API is missing"]),
code("A CRD with rules, and a policy in CEL","yaml",`apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: {name: databases.example.com}     # always <plural>.<group>
spec:
  group: example.com
  scope: Namespaced
  names: {plural: databases, singular: database, kind: Database, shortNames: [db]}
  versions:
    - name: v1
      served: true
      storage: true
      subresources: {status: {}}            # users write spec, the operator writes status
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [replicas]
              x-kubernetes-validations:
                - {rule: "self.replicas % 2 == 1", message: "use an odd number of replicas"}
              properties: {replicas: {type: integer, minimum: 1, maximum: 7}}
            status: {type: object, x-kubernetes-preserve-unknown-fields: true}
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy             # also needs a ValidatingAdmissionPolicyBinding
metadata: {name: own-registry}
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules: [{apiGroups: [""], apiVersions: [v1], operations: [CREATE, UPDATE], resources: [pods]}]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "only images from registry.example.com"`),
cards(["spec and status","teal","<b>spec</b>: what you want. You write it","<b>status</b>: how it is. The operator writes it","That's true of every Kubernetes object"],["Good operators","blue","Can repeat every step without harm","Report their state in <code>status.conditions</code>","Have as few rights as possible"],["Look around","violet","<code>kubectl get crds</code>","<code>kubectl api-resources</code>","<code>kubectl explain database.spec</code>"]));
ask("arch","After a power failure, no pods can be created: \"failed calling webhook\". The webhook itself runs as a pod. What's the quickest rescue?",["Restart etcd","Delete or change the webhook configuration","Increase the timeout to 60 seconds","Create a new Service"],1,"With failurePolicy Fail, the webhook blocks even its own restart. Without its configuration, the API server no longer asks.");
ask("arch","Which part of a custom resource should an operator write to?",["spec","status","metadata.name","Nothing"],1,"The spec belongs to the user, the status to the operator. The status subresource separates the rights.");
ask("arch","You want to replace a Deployment, but its pods must not stop. Which option helps when deleting?",["--force","--cascade=orphan","--now","--grace-period=0"],1,"orphan deletes only the parent object. ReplicaSet and pods continue to run and can be adopted later.");

into("nodeinternals",
anim("How a pod is really built","Kubelet, containerd, runc, pause and the network cable",`
box k 0,0.3,2 kubelet | | b
box c 0,1.7,2 containerd | CRI | v
box r 0,3.1,2 runc | creates, then exits | x
zone n 3,0.3,5.6,3.9 Pod web-1 | not there yet | g
box? z 3.3,0.9,2.3 pause | holds the network | x
box? i 5.9,0.9,2.4 eth0 | 10.244.1.7 | t
box? a 3.3,2.9,2.3 app | PID 1 | a
box? b 6,2.9,2.3 sidecar | PID 1 | v
box p 9.4,0.3,2.4 CNI plugin | | g
box h 9.4,1.7,2.4 Node bridge | 10.244.1.1 | t
box g 9.4,3.1,2.4 Registry | | x
# First an empty shell | The kubelet says to containerd: "RunPodSandbox". A tiny program called <b>pause</b> starts. It does nothing but sleep, and it holds the network of the pod.
k>c RunPodSandbox | b
c>r | v
n: sandbox | g
+z
r>z start | x
# The network cable | containerd calls the <b>CNI plugin</b>. It makes a virtual cable: one end in the pod as eth0, the other on the node's bridge. The pod gets its IP.
c>p ADD web-1 | g
+i
p>i 10.244.1.7 | g
p>h other end | g
n: 10.244.1.7 | b
# Fetch the image | Only layers that are missing are downloaded. They're stacked on top of each other, with a thin writable layer on top.
g>c 2 new layers | x
# The app joins | runc creates the process with its own file system and limits (cgroups), and puts it into the <b>existing</b> network of pause. Then runc itself ends.
c>r create app | v
+a
r>a start | a
# The second container | It joins the same network. That's why both reach each other on <code>localhost</code>.
+b
r>b start | v
n: 10.244.1.7, Running | t
# The app crashes | A new app container comes, but pause and the IP address stay. That's why a pod keeps its address when a container restarts.
a: crashed | r
...
a: new container | t
# See it yourself | On the node, crictl shows you both: the sandboxes and the containers inside.
$ sudo crictl pods
$ sudo crictl ps
$ sudo ls /etc/cni/net.d
!z
`),
anim("CPU throttling under the magnifying glass","Why an app with 30% CPU load is slow",`
box t1 0,0.3,3 Without a limit | 4 threads | t
box t2 0,2.5,3 With limit 1 CPU | 4 threads | g
zone w1 3.4,0.3,4.1,1.5 0 to 100 ms | | x
zone w2 7.8,0.3,4.1,1.5 100 to 200 ms | | x
zone x1 3.4,2.5,4.1,1.5 0 to 100 ms | | x
zone x2 7.8,2.5,4.1,1.5 100 to 200 ms | | x
box? a 3.6,0.7,2 works | 50 ms | t
box? b 3.6,2.9,1.2 25 ms | | t
box? s 4.9,2.9,2.4 paused | 75 ms | r
box? c 8,2.9,1.2 25 ms | | t
note n 0,4.2,11.9 One request needs 200 ms of CPU time | | x
# The task | A request needs 200 ms of computing. The app spreads it over 4 threads that work at the same time.
!t1 t2
# Without a limit | 4 threads × 50 ms = 200 ms of CPU time. After <b>50 ms</b>, the customer has the answer.
+a
t1: answer after 50 ms | t
# How the limit works | "1 CPU" doesn't mean "one processor for you". It means: in every window of 100 ms, you may use 100 ms of CPU time <b>in total</b>.
$ cat /sys/fs/cgroup/cpu.max
~ 100000 100000
!x1
# 4 threads spend it quickly | 4 × 25 ms = 100 ms. After only 25 ms, the budget of this window is gone. The kernel puts <b>all</b> threads to sleep, for 75 ms.
+b
...
+s
# In the next window it goes on | Another 25 ms of work, then it's finished. <b>125 ms</b> instead of 50, although the average CPU load looks low.
+c
t2: answer after 125 ms | r
n: | r | | 2.5 times as slow, and no alarm rings
# How you find it | The CPU graph shows an average and looks harmless. Look at the throttled periods instead.
$ cat /sys/fs/cgroup/cpu.stat
~ nr_periods 4120
~ nr_throttled 1873
# What helps | Raise the CPU limit, or leave it out and set a good request. Or tell the app how many threads make sense (<code>GOMAXPROCS</code>, <code>-XX:ActiveProcessorCount</code>).
n: | t | | Request yes, limit only with a reason
`),
anim("The node is running out of memory","Who has to go first? QoS classes and eviction",`
box m 0,0.3,5.6 Node memory | 60% used | t | 60
box k 6.4,0.3,2.4 kubelet | calm | b
box x 9.4,0.3,2.5 Kernel (OOM killer) | asleep | x
pod a 0,2,2.8 db | Guaranteed | t
pod b 3,2,2.8 api | Burstable | b
pod c 6,2,2.8 cache | Burstable | g
pod d 9,2,2.9 script | BestEffort | x
note n1 0,3.2,2.8 request = limit | | x
note n2 3,3.2,2.8 stays below its request | | x
note n3 6,3.2,2.8 far above its request | | x
note n4 9,3.2,2.9 has no request | | x
# Three classes | Nobody sets them directly. They follow from requests and limits. <b>Guaranteed</b>: both equal. <b>Burstable</b>: something is set. <b>BestEffort</b>: nothing is set.
$ kubectl get pod db -o jsonpath='{.status.qosClass}'
~ Guaranteed
!a b c d
# The memory fills up | cache uses much more than it requested. That's allowed, as long as there's room.
c: 3 GB, requested 1 | g
m: 88% used | g | 88
# The kubelet becomes nervous | If less than 100 MB are free (the default), the node reports <b>MemoryPressure</b> and accepts no new BestEffort pods.
m: 99% used | r | 99
k: MemoryPressure | r
# Who uses more than they asked for? | These go first. Among them, the less important ones (priority), then the one furthest above its request. script requested nothing, so everything it uses is too much.
k>d evicted | r
d: Evicted | r
-d
m: 95% used | r | 95
# Still not enough | Now cache goes. It had taken 2 GB more than it had ordered. Its Deployment starts a new one on another node.
k>c evicted | r
c: Evicted | r
-c
m: 55% used | t | 55
n1: | t
n2: | t
k: calm | b
# db and api stay | They keep to their word. That's the point of an honest memory request: it's your insurance.
!a b
# If it goes too quickly | The kubelet only looks every 10 seconds. If the memory is full before that, the <b>kernel</b> acts at once and kills a process, BestEffort first. Then the pod isn't "Evicted", but "OOMKilled".
x: awake | r
`));

mod("nodeinternals","net",{id:"netinternals",title:"Under the hood: the journey of a packet",short:"Internals: packets",blurb:"veth, overlay, kube-proxy rules, conntrack, eBPF, ndots and the client's IP.",
lede:"You've learned that every pod has an IP and that a Service is \"only a rule\". Here you see what that means. If you can follow a packet through the cluster, you'll find network faults where others guess.",
tags:["veth","VXLAN","MTU","iptables","nftables","conntrack","eBPF","ndots","externalTrafficPolicy"],
analogy:{icon:"✉️",t:"Think of internal post in a company",p:"Each office (pod) has a letterbox (veth). Post within the building goes through the post room (bridge). Post to another building is put into a <b>larger envelope</b> with the building's address (overlay). And \"to the accounts department\" (Service) is changed at the exit into a real person's name. A list (conntrack) remembers it, so that the answer goes back correctly."},
remember:["Service IPs exist on no network card. The sending node changes the target address before the packet leaves.","conntrack decides once per connection. Long connections therefore don't get spread again.","An overlay costs 50 bytes per packet. A wrong MTU lets small packets through and loses large ones."],
traps:["Pinging a ClusterIP and concluding that the Service is broken. In iptables mode, there's usually no answer to ping: test with the real port.","HTTP/2 or gRPC through a normal Service: one connection, so everything lands on one pod."],
qc:[{q:"Small requests work between nodes, large answers hang. What do you suspect?",o:["DNS","The MTU with the overlay","RBAC","The scheduler"],a:1,e:"The additional envelope makes packets larger than the network allows. Large ones are lost, small ones fit."},{q:"With gRPC, one of five pods gets all the load. Why?",o:["The selector is wrong","The Service balances per connection, and gRPC keeps one open","The pods are too slow","CoreDNS is faulty"],a:1,e:"Balance per request instead: in the client, with a mesh, or with a Gateway that speaks HTTP/2."}]},`
veth pair: A virtual network cable with two ends: one in the pod, the other on the node.
Overlay: A network on top of the network. Pod packets travel inside node packets.
VXLAN: The most common overlay. It puts the packet into a UDP packet.
MTU: The largest packet a network carries, usually 1500 bytes.
DNAT: Changing the target address of a packet on its way.
ndots: How many dots a name needs before it's tried directly. In pods: 5.
externalTrafficPolicy: Cluster spreads over all nodes, Local stays on the node and keeps the client's IP.`,
{h:"Watch it happen"},
anim("From pod to pod, across two machines","Cable, bridge, envelope",`
zone n1 0,0.3,5,3.9 Node 1 | 10.0.0.11 | t
zone n2 7,0.3,5,3.9 Node 2 | 10.0.0.12 | b
pod a 0.3,0.9,2 A | 10.244.1.5 | a
pod b 2.7,0.9,2 B | 10.244.1.6 | a
box br 0.3,2,4.4 Bridge cni0 | 10.244.1.1 | x
box v1 0.3,3.1,4.4 flannel.1 | packs into an envelope | v
pod c 9.7,0.9,2 C | 10.244.2.8 | a
box br2 7.3,2,4.4 Bridge cni0 | 10.244.2.1 | x
box v2 7.3,3.1,4.4 flannel.1 | unpacks | v
note p 0,4.5,12 Every pod has its own address, and no packet needs to be translated | | x
# Every pod has a cable | One end is called eth0 and is in the pod. The other end hangs on the node. Such a pair is called <b>veth</b>.
!a b c
# In the same house | From A to B: over the cable to the bridge, and over another cable to B. The packet never leaves the machine.
a>br to .1.6 | a
br>b | a
p: | t | | [ 10.244.1.5 → 10.244.1.6 ]
# To the other house | C has an address from another range: every node has its own, here 10.244.<b>2</b>.x. The bridge doesn't know it, so the node's route list decides.
$ ip route
~ 10.244.2.0/24 via 10.244.2.0 dev flannel.1 onlink
a>br to .2.8 | a
br>v1 | x
p: | a | | [ 10.244.1.5 → 10.244.2.8 ]
# Into an envelope | The company network knows no pod addresses. So the whole packet is put into another one, with the addresses of the nodes. That's <b>VXLAN</b>.
v1>v2 UDP | v
p: | v | | [ 10.0.0.11 → 10.0.0.12 [ 10.244.1.5 → 10.244.2.8 ] ]
# Unpack and deliver | Node 2 removes the envelope. The packet inside is unchanged: C sees A's real address.
v2>br2 | v
br2>c | a
p: | t | | [ 10.244.1.5 → 10.244.2.8 ]
# The envelope needs room | 50 bytes. So pods may only send 1450 instead of 1500 bytes. If this MTU is wrong, small requests work and large ones hang: a classic.
$ kubectl exec a -- cat /sys/class/net/eth0/mtu
~ 1450
!v1 v2
# Without an envelope | In AWS, the VPC CNI gives pods real addresses from the VPC. That's faster and simpler, but costs IP addresses. Calico and Cilium can also work without an overlay, with routes.
!br br2
`),
anim("What a Service really is","iptables rules, dice and a memory",`
zone n 0,0.3,8.6,3.9 Node 1 | kernel | t
pod a 0.3,0.9,2.2 web | 10.244.1.5 | b
box r 3.1,0.9,2.5 KUBE-SERVICES | 10.96.14.2:80? | a
box d 3.1,2.6,2.5 KUBE-SVC-CART | roll the dice | a
box c 0.3,2.6,2.2 conntrack | empty | v
box x 6.1,2.6,2.2 KUBE-SEP-2 | → 10.244.2.8 | g
pod p1 9.6,0.4,2.3 cart-1 | 10.244.3.4 | t
pod p2 9.6,1.7,2.3 cart-2 | 10.244.2.8 | t
pod p3 9.6,3,2.3 cart-3 | 10.244.4.9 | t
box k 6.1,0.9,2.2 kube-proxy | writes rules | x
# No one lives at this address | 10.96.14.2 is on no network card in the whole cluster. kube-proxy has only written <b>rules</b> into every node's kernel. The packet itself never passes through it.
k>r rules | x
# web sends to the Service | The packet leaves the pod and comes up against the rule: "Target 10.96.14.2, port 80? Then go on to KUBE-SVC-CART."
a>r to 10.96.14.2 | b
r>d match | a
# The dice | Three rules in a row: the first hits with probability 1/3, the second with 1/2, the last always. Work it out: every pod has exactly one third.
$ sudo iptables -t nat -L KUBE-SVC-CART
~ KUBE-SEP-1  statistic mode random probability 0.333
~ KUBE-SEP-2  statistic mode random probability 0.500
~ KUBE-SEP-3
d>x cart-2 | a
# The address is exchanged | The target becomes 10.244.2.8:8080. This is called <b>DNAT</b>. From here on it's an ordinary pod packet.
x>p2 to 10.244.2.8:8080 | g
# The memory | conntrack remembers: "this connection belongs to cart-2". All further packets go there too, without dice.
x>c remember | v
c: → cart-2 | v
# The way back | The answer comes from 10.244.2.8. But web asked 10.96.14.2! conntrack changes the sender back. web never notices anything.
p2>a answer | t
a: from 10.96.14.2 | t
# The consequence | It's decided <b>per connection</b>, not per request. Whoever keeps one connection open for hours (gRPC, databases) stays with one pod, even if you scale to 10.
!c
# Many Services, many rules | iptables goes through lists, and with thousands of Services that becomes slow. <b>nftables</b> mode looks up directly, but you have to switch it on: iptables is still the default. IPVS is deprecated since 1.35. Cilium does it with eBPF, without kube-proxy.
!k
`),
anim("eBPF: small programs in the kernel","How Cilium does without kube-proxy",`
zone u 0,0.3,12,1.6 Pods | | t
zone k 0,2.4,12,1.9 Kernel | | v
pod a 0.4,0.8,2.4 web | identity 1001 | b
pod b 8.8,0.8,2.6 cart-2 | identity 2002 | t
box s 0.4,2.9,2.5 Socket program | at connect() | a
box m 3.6,2.9,2.5 Map: Services | 10.96.14.2 → 3 pods | g
box p 6.5,2.9,2.4 Map: policies | 1001 → 2002: yes | r
box t 9.2,2.9,2.4 Program at veth | checks | a
box h 4.4,0.8,2.8 Hubble | sees every flow | x
# A safe extension | <b>eBPF</b> programs run inside the kernel, at fixed points. Before loading, a verifier checks that they always end and don't read foreign memory.
!s t
# Already when connecting | When web calls connect(10.96.14.2), the first program looks into a table. One access, no matter whether there are 10 Services or 10,000.
a>s connect() | b
s>m who? | a
m>s 10.244.2.8 | g
# The address is replaced at once | The socket connects directly to cart-2. The Service address never appears in a packet, so nothing needs to be translated for each packet.
s>a = 10.244.2.8 | a
a: → 10.244.2.8 | b
# Rules by identity | At the target, the second program checks: may identity 1001 (from the labels) reach 2002? IP addresses change, the identity stays.
a>b SYN | b
t>p 1001 → 2002? | a
p>t yes | t
b: accepted | t
# Everything becomes visible | Since every packet passes the programs, you can watch live who talks to whom, and why something was refused.
$ hubble observe --namespace shop --verdict DROPPED
t>h flows | x
# Even the content | For HTTP rules ("only GET /items"), Cilium passes the traffic to an Envoy proxy on the node. eBPF itself doesn't read whole web requests.
!p
# Do you need it? | For small clusters, kube-proxy is perfectly fine. eBPF pays off with many Services, strict policies or when you want to see the network. GKE and others already offer it built in.
!h
`),
anim("ndots:5, the hidden slowdown","One call to the outside, eight DNS questions",`
pod a 0,1.6,2.4 app | api.stripe.com | b
box d 5,1.6,2.4 CoreDNS | | v
box u 9.4,1.6,2.5 DNS outside | | x
note n 0,3.1,7.4 Questions: 0 | | x
note t 8,3.1,3.9 Time lost: 0 ms | | x
# The app wants to go out | It calls api.stripe.com. The name has 2 dots. The pod's rule says: <b>fewer than 5 dots? Then first try with the cluster's suffixes.</b>
$ cat /etc/resolv.conf
~ search shop.svc.cluster.local svc.cluster.local cluster.local
~ options ndots:5
!a
# First attempt | "api.stripe.com.shop.svc.cluster.local"? Nonsense, of course. And always twice: once for IPv4 (A), once for IPv6 (AAAA).
a>d*2 …shop.svc.cluster.local | b
d>a doesn't exist | r
n: | g | | Questions: 2
# Second and third attempt | "api.stripe.com.svc.cluster.local" and "api.stripe.com.cluster.local", again twice each. All in vain.
a>d*4 the next two suffixes | b
d>a 4 × doesn't exist | r
n: | r | | Questions: 6
t: | r | | Time lost: a few ms each
# Finally the real name | Only now does CoreDNS ask outside and get the address.
a>d*2 api.stripe.com | b
d>u | v
u>d 198.51.100.7 | t
d>a 198.51.100.7 | t
n: | r | | Questions: 8 instead of 2
# With 1 000 calls per second | 8 000 questions per second, most of them pointless. CoreDNS gets overloaded, and suddenly <b>everything</b> is slow. Then people say: "It's always DNS."
d: overloaded | r
# The cure | A dot at the end (<code>api.stripe.com.</code>) means: this name is complete. Or set <code>ndots: 2</code> in the pod's dnsConfig.
a>d*2 api.stripe.com. | b
d>a 198.51.100.7 | t
d: calm | v
n: | t | | Questions: 2
t: | t | | Nothing wasted
# Two more helpers | Keep connections open instead of looking up the name each time. And <b>NodeLocal DNSCache</b> puts a small memory on every node.
!a
`),
anim("Where did the customer's address go?","externalTrafficPolicy: Cluster or Local",`
box u 0,1.7,2.4 Customer | 203.0.113.50 | b
box l 3.2,1.7,2.2 Load balancer | | v
zone n1 6.2,0.2,5.8,1.3 Node 1 | | t
zone n2 6.2,1.8,5.8,1.3 Node 2 | no web pod | g
zone n3 6.2,3.4,5.8,1.3 Node 3 | | t
pod p1 9.4,0.35,2.3 web-1 | | a
pod p3 9.4,3.55,2.3 web-2 | | a
box r2 6.5,1.95,2.2 Rules | any pod | x
note n 0,3.6,5.6 Policy: Cluster (default) | | x
# Every node accepts | The load balancer sends the request to any node, here node 2. There's no web pod there.
u>l | b
l>r2 | v
# On to another node | The rule picks a pod on node 1. An extra hop, but the load is spread evenly.
r2>p1 | a
# But who's the sender? | So that the answer comes back via node 2, it replaces the sender with its own address (SNAT). web sees <b>10.0.0.12</b> instead of the customer. Bad for logs, limits and blocking.
p1: from 10.0.0.12 | r
# Policy Local | Now a node only hands over to pods <b>on the same node</b>. The sender stays, and the hop disappears.
$ kubectl patch svc web -p '{"spec":{"externalTrafficPolicy":"Local"}}'
n: | t | | Policy: Local
r2: none here | r
# The load balancer asks | Via a separate health check port, each node reports whether it has a pod. Node 2 says no and gets nothing more.
l/r2 have a pod?
l>p1 | t
l>p3 | t
p1: 203.0.113.50 | t
p3: 203.0.113.50 | t
# The price | The load is spread per node, not per pod. If node 1 has 1 pod and node 3 has 9, the lonely one gets half of everything. Topology spread helps.
n: | g | | Spread your pods evenly
# In the cloud, often neither | Load balancers with <b>IP targets</b> (AWS) send directly to the pods, without NodePort. And an HTTP load balancer puts the customer's address into the header <code>X-Forwarded-For</code>.
l>p1 directly | t
`),
table(["Question","Where to look"],["Does the pod answer by itself?","<code>kubectl port-forward pod/web 8080</code>, then curl localhost:8080"],["Does the Service have targets?","<code>kubectl get endpointslices -l kubernetes.io/service-name=web</code>"],["Does the name work?","<code>kubectl run t --rm -it --image=busybox -- nslookup web.shop</code>"],["Which rules does the node have?","<code>sudo iptables-save | grep web</code> or <code>sudo nft list ruleset</code>"],["What does conntrack remember?","<code>sudo conntrack -L -d 10.96.14.2</code>"],["Where does the packet disappear?","<code>sudo tcpdump -ni any host 10.244.2.8</code>, on both nodes"],["Does the MTU fit?","<code>ping -M do -s 1422 10.244.2.8</code> (1422 + 28 = 1450)"]),
cards(["Three promises of the pod network","teal","Every pod has its own IP","Every pod reaches every other without address translation","How that's done is up to the CNI plugin"],["kube-proxy modes","blue","<b>iptables</b>: still the default","<b>nftables</b>: newer, faster, kernel 5.13 or later","<b>IPVS</b>: deprecated since 1.35, so don't start with it"],["Reading order","gold","From the inside to the outside: pod, Service, node, Ingress, load balancer","One step at a time: the first that doesn't answer is the place"]));
ask("net","A new pod joins a Service, but gets no traffic from an old client that uses one long HTTP/2 connection. Why?",["The pod isn't ready","The Service decides once per connection","DNS is cached for 24 hours","The HPA is missing"],1,"conntrack ties the connection to a pod. Only new connections are spread. Solution: balancing per request, or renew connections regularly.");
ask("net","An app calls api.stripe.com very often and CoreDNS is overloaded with NXDOMAIN answers. What's the cause?",["ndots:5 tries the cluster's suffixes first","A missing NetworkPolicy","A wrong MTU","Too many EndpointSlices"],0,"The name has fewer than 5 dots. Write it with a dot at the end, or lower ndots in the dnsConfig.");
ask("net","The web servers need to see the customer's real IP behind a LoadBalancer Service. What do you set?",["sessionAffinity: ClientIP","externalTrafficPolicy: Local","clusterIP: None","type: NodePort"],1,"Local does without the second hop and thus without SNAT, so the sender stays. Only nodes with a pod receive traffic.");

// ===== ORDER, LEVELS AND OVERVIEW =====
levels([["Beginner",["zero","arch","pods","objects","deploy","svc"]],["Intermediate",["workloads","ingress","config","storage","scale","health"]],["Advanced",["scheduling","security","delivery","clusterops"]],["Expert",["apiinternals","extend","nodeinternals","netinternals"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
[["config","Configuration"],["security","Security"]].forEach(([id,s])=>{window.GUIDE.modules.find(m=>m.id===id).short=s;});
