// ===== INTERMEDIATE =====
mod("deploy","wl",{id:"workloads",title:"StatefulSet, DaemonSet, Job and CronJob: not everything is a web server",short:"Special workloads",blurb:"Databases, one agent per node, one-off tasks and schedules.",
lede:"A Deployment is perfect when all copies are identical and interchangeable. Databases, agents and nightly jobs are not like that. For each of them, there's a controller that knows its special rules.",
tags:["StatefulSet","DaemonSet","Job","CronJob","parallelism"],
analogy:{icon:"🎭",t:"Think of people in a theatre",p:"Ushers are interchangeable: that's a <b>Deployment</b>. Actors have a name and their own dressing room: <b>StatefulSet</b>. Every door needs exactly one guard: <b>DaemonSet</b>. The stage builders come, finish the work and go home: <b>Job</b>. And the cleaners come every evening at 23:00: <b>CronJob</b>."},
remember:["StatefulSet: fixed name, fixed order, own disk. The copying of the data is done by the database, not by Kubernetes.","DaemonSet: one pod per matching node, automatically also on new nodes.","A Job counts successes. Its work must be repeatable, because a pod may run twice."],
traps:["Deleting a StatefulSet and expecting the disks to disappear too. By default, the PVCs stay (and cost money).","A CronJob without <code>concurrencyPolicy</code>: if one run takes longer than the interval, several run at once."],
qc:[{q:"You need a log collector on every node, including nodes that join tomorrow. What do you use?",o:["Deployment with many replicas","DaemonSet","StatefulSet","CronJob"],a:1,e:"A DaemonSet places exactly one pod on every matching node and follows the cluster's size by itself."},{q:"db-1 of a StatefulSet dies. What is its replacement called?",o:["db-3","db-1","db-x7f2k","It isn't replaced"],a:1,e:"Name and disk stay the same. That's the point of a StatefulSet."}]},`
Ordinal: The fixed number in a StatefulSet pod's name: db-0, db-1, db-2.
volumeClaimTemplates: The part of a StatefulSet that orders one disk per pod.
completions: How many successful pods a Job needs.
parallelism: How many pods of a Job may work at the same time.
backoffLimit: How often a Job may fail before it gives up. Default: 6.
concurrencyPolicy: What a CronJob does if the previous run is still going: Allow, Forbid or Replace.`,
{h:"Watch it happen"},
anim("StatefulSet: pods with a name and a disk","A PostgreSQL cluster starts, fails and comes back",`
box c 0,1.6,2.2 StatefulSet | db, replicas: 3 | a
pod? p0 4,0.3,2 db-0 | starting | g
pod? p1 4,1.6,2 db-1 | starting | g
pod? p2 4,2.9,2 db-2 | starting | g
disk? d0 8.4,0.3,2.4 data-db-0 | 20 GB | v
disk? d1 8.4,1.6,2.4 data-db-1 | 20 GB | v
disk? d2 8.4,2.9,2.4 data-db-2 | 20 GB | v
note n 0,3,3 Order: 0, 1, 2 | | x
# One after the other | A StatefulSet doesn't start everything at once. First <b>db-0</b>, with its own disk. Only when it's ready does the next one follow.
+d0 p0
c>p0 start | a
p0=d0 | v
p0: ready | t
# db-1, then db-2 | Each gets its own disk, not a shared one. db-1 can now find db-0, because the name is fixed, and copy its data.
+d1 p1
p1=d1 | v
p1>p0 copy data | b
p1: ready | t
+d2 p2
p2=d2 | v
p2: ready | t
# Every name has an address | Together with a headless Service, each pod has its own DNS name. Writes go to db-0, for example, and reads to the others.
$ nslookup db-1.db.shop.svc.cluster.local
~ Address: 10.244.2.8
!p0 p1 p2
# db-1 dies | The disk isn't deleted. It waits.
p1: gone | r
-p1
!d1
# db-1 comes back as db-1 | The same name and the same disk, perhaps on another node. In a Deployment, it would be a stranger with an empty disk.
p1: starting | g
+p1
c>p1 same name | a
p1: ready, data there | t
# Going down, the last one first | When scaling down to 2, db-2 goes. Its disk stays, so that no data is lost by mistake. You delete it yourself.
$ kubectl scale statefulset db --replicas=2
c: db, replicas: 2 | a
p2: ending | r
-p2
d2: 20 GB, kept | x
n: | g | | Backups: still your job
`),
anim("DaemonSet: one on every node","A log collector follows the cluster's size",`
box c 4.6,0,2.8 DaemonSet logs | wants 2, has 0 | a
zone n1 0,1.6,2.9 Node 1 | | t
zone n2 3,1.6,2.9 Node 2 | | t
zone? n3 6,1.6,2.9 Node 3 | new | b
zone g 9.1,1.6,2.9 Control plane | taint | r
pod a1 0.2,2.1,1.3 web | | b
pod a2 3.2,2.1,1.3 web | | b
pod? l1 1.5,2.1,1.2 logs | | t
pod? l2 4.5,2.1,1.2 logs | | t
pod? l3 7.5,2.1,1.2 logs | | t
pod? l4 10.6,2.1,1.2 logs | | t
# There's no number of copies | A DaemonSet has no <code>replicas</code>. The number follows from the nodes: one pod on each matching one.
!c
# One per node | Two normal nodes, two pods. The control plane has a <b>taint</b>, a "do not enter" sign, so it's left out for now.
+l1 l2
c>n1 | a
c>n2 | a
c/g taint
c: wants 2, has 2 | t
# A new node joins | The autoscaler adds node 3. You don't have to do anything: a moment later, its log collector is running.
+n3
c: wants 3, has 2 | g
c>n3 | a
+l3
c: wants 3, has 3 | t
# The control plane too | With a <b>toleration</b>, the DaemonSet may ignore the sign. Network plugins need this, because every node needs a network.
$ kubectl get daemonset -A
~ kube-system   kube-proxy   4   4   4
c>g tolerates taint | a
+l4
c: wants 4, has 4 | t
# A node goes | Its pod goes with it. No replacement is needed elsewhere, because the other nodes already have theirs.
-l1 a1 n1
c: wants 3, has 3 | t
# Update, node by node | By default, a DaemonSet replaces at most one pod at a time (<code>maxUnavailable: 1</code>). Typical uses: logs, monitoring, network, storage.
l2: | g | | logs v2
...
l2: | t
l3: | g | | logs v2
...
l3: | t
`),
anim("Job and CronJob: work that ends","Nightly reports for six shops",`
box t 0,0.3,2.4 CronJob | 0 2 * * * | v
box j 0,1.7,2.4 Job report-2 | 0 of 6 done | a | 0
pod? p1 4,0.3,1.8 worker | shop 1 | b
pod? p2 4,1.7,1.8 worker | shop 2 | b
pod? p3 4,3.1,1.8 worker | shop 3 | b
pod? p4 7,0.3,1.8 worker | shop 4 | b
pod? p5 7,1.7,1.8 worker | shop 5 | b
pod? p6 7,3.1,1.8 worker | shop 6 | b
box r 9.8,1.7,2.1 Reports | 0 files | x
note n 0,3.1,3.2 02:00 | | x
# An alarm clock | A <b>CronJob</b> is only a clock. At 02:00 it creates a Job. The times are read in the time zone of the control plane, unless you set <code>timeZone</code>.
t>j create | v
# Three at a time | The <b>Job</b> needs 6 successes (<code>completions: 6</code>), and 3 may work at once (<code>parallelism: 3</code>).
+p1 p2 p3
j>p2 start 3 | a
# Done means done | A worker that ends with exit code 0 isn't restarted. It counts as a success, and the next one starts.
p1: done | t
p3: done | t
j: 2 of 6 done | a | 33
p1>r | t
r: 2 files | t
+p4 p5
# One fails | Exit code 1. The Job starts a new pod after 10 seconds, then 20, 40 and so on. After 6 failures (<code>backoffLimit</code>) it gives up.
p2: exit code 1 | r
...
p2: again | g
j>p2 retry | a
p2: done | t
j: 3 of 6 done | a | 50
# The same work twice? | It can happen that a pod is started again although its work was already finished. So write "report for shop 2 of 18 December", not "add one more report". Then a repetition does no harm.
!p2
# All done | The Job stays visible so that you can read the logs. With <code>ttlSecondsAfterFinished</code> it tidies itself up.
$ kubectl get jobs
~ report-2   Complete   6/6   94s
+p6
p4: done | t
p5: done | t
p6: done | t
j: 6 of 6 done | t | 100
r: 6 files | t
# What if it takes too long? | Tomorrow at 02:00 the old run may still be busy. <code>concurrencyPolicy: Forbid</code> skips the new one, <code>Replace</code> stops the old one, and <code>Allow</code>, the default, lets both run.
n: | g | | Forbid, Replace or Allow
!t
`),
table(["Question","Deployment","StatefulSet","DaemonSet","Job"],["Pod name","random: web-7c9f-x2k","fixed: db-0","random","random"],["Order at the start","all at once","0, 1, 2 …","one per node","up to <code>parallelism</code>"],["Own disk per pod","no","yes","rarely, usually the node's folder","rarely"],["Ends by itself","no","no","no","<b>yes</b>"],["restartPolicy","Always","Always","Always","OnFailure or Never"]),
code("A nightly job with safety belts","yaml",`apiVersion: batch/v1
kind: CronJob
metadata: {name: report}
spec:
  schedule: "0 2 * * *"          # minute hour day month weekday
  timeZone: "Europe/Zurich"
  concurrencyPolicy: Forbid      # never two at once
  startingDeadlineSeconds: 600   # more than 10 minutes late? Then skip it
  successfulJobsHistoryLimit: 3
  jobTemplate:
    spec:
      completions: 6
      parallelism: 3
      completionMode: Indexed    # each pod gets its number in JOB_COMPLETION_INDEX
      backoffLimit: 6
      activeDeadlineSeconds: 3600
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: Never
          containers:
            - {name: report, image: report:1.2, resources: {requests: {cpu: 250m, memory: 256Mi}}}`),
cards(["Databases in Kubernetes?","gold","Possible, best with an <b>operator</b> such as CloudNativePG","The operator does failover, backup and upgrades","A managed database (RDS) is often less work"],["Test a CronJob now","teal","<code>kubectl create job test --from=cronjob/report</code>","It runs at once, without waiting for 02:00"],["Job stuck?","red","<code>kubectl describe job</code> shows the failures","The logs are in the pods: <code>kubectl logs job/report-2</code>"]));
ask("work","A StatefulSet is scaled from 3 to 2. What happens to the disk of db-2?",["It's deleted immediately","By default, it stays","It's given to db-1","It's copied to db-0"],1,"The PVC stays by default, so that data isn't lost by mistake. persistentVolumeClaimRetentionPolicy can change that.");
ask("work","A CronJob runs every 5 minutes, but one run sometimes takes 12. Two runs at once would damage data. What do you set?",["parallelism: 2","concurrencyPolicy: Forbid","backoffLimit: 0","replicas: 1"],1,"Forbid skips a new run as long as the old one is still going.");
ask("work","How many pods does a DaemonSet with no node selector start in a cluster with 12 workers and 3 tainted control plane nodes?",["1","3","12, or 15 if it tolerates the taint","It depends on replicas"],2,"One per node it's allowed on. The taint keeps it off the control plane unless it has a matching toleration.");

into("ingress",
anim("Ingress: one door for many apps","HTTPS ends here, and the path decides",`
box u 0,1.8 Browser | shop.ch | b
box l 2.6,1.8,2 Load balancer | one for all | x
box i 5.2,1.8,2.3 Ingress controller | Envoy, Traefik … | a
box t 5.2,3.3,2.3 Secret shop-tls | certificate | g
box a 9.2,0.2,2.7 Service web | shop.ch/ | t
box b 9.2,1.8,2.7 Service cart | shop.ch/cart | t
box c 9.2,3.4,2.7 Service blog | blog.shop.ch | t
box r 5.2,0.3,2.3 Ingress object | the rules | v
# Rules and worker | The <b>Ingress object</b> is only a list of rules. The work is done by an <b>Ingress controller</b>, a proxy that you have to install. Without it, nothing happens, and there's no error.
r>i read the rules | v
# One entrance | All names point by DNS to the same load balancer. It passes everything on to the controller.
u>l https://shop.ch | b
l>i | b
# Encryption ends here | The controller has the certificate for shop.ch and decrypts. From here on, it can read the request, and therefore decide by path.
t>i certificate | g
# /cart goes to the cart | The longest matching rule wins. Here "/cart" is more exact than "/".
u>l /cart/42 | b
l>i | b
i>b /cart | t
# Everything else goes to the web app | The path "/" catches the rest.
u>l /shoes | b
l>i | b
i>a / | t
# Another name, another app | The controller looks at the name in the request. blog.shop.ch goes to the blog. So 20 apps share one load balancer.
u>l blog.shop.ch | b
l>i | b
i>c blog | t
# Unknown name or no healthy pod | If no rule matches, you get a <b>404</b> from the controller. If the rule matches but no pod is ready, you get a <b>503</b>. That tells you where to look.
u>l x.shop.ch | b
l>i | b
i>u 404 | r
`),
anim("Gateway API: the successor of Ingress","Three roles, three objects, and a 90:10 split",`
box p 0,0.2,2.3 Provider | GatewayClass | x
box o 0,1.7,2.3 Platform team | owns the Gateway | v
box d 0,3.2,2.3 App team | owns the route | b
box g 3.6,1.7,2.4 Gateway | port 443, *.shop.ch | a
box h 3.6,3.2,2.4 HTTPRoute cart | not attached | x
box a 8.8,0.8,3 cart v1 | weight 100 | t | 100
box b 8.8,2.8,3 cart v2 | weight 0 | b | 0
box u 3.6,0.2,2.4 Customers | | b
# Why something new? | Ingress knows little: name, path, certificate. Everything else was a special annotation per product. The Ingress API is <b>frozen</b>: it stays, but gets nothing new. New projects should start with the Gateway API.
!g h
# Three roles | The provider supplies the type, the platform team opens the door, and the app teams only write their own routes. Nobody needs rights to the others' objects.
p>g class | x
o>g opens port 443 | v
# The route attaches itself | The route says with <code>parentRefs</code> which Gateway it belongs to. The Gateway decides which namespaces are allowed to do so.
d>h writes | b
h>g may I? | b
h: attached | t
# All traffic to v1 | One rule, two targets, with weights. v2 is running, but gets nothing yet.
u>g | b
g>a 100% | t
# 10 percent to the new version | One changed number. It's independent of the number of pods: a real advantage over the canary with labels.
$ kubectl patch httproute cart --type=json -p '[{"op":"replace","path":"/spec/rules/0/backendRefs/1/weight","value":10}]'
a: weight 90 | t | 90
b: weight 10 | b | 10
u>g*5 | b
g>a*4 | t
g>b | b
# Or only for testers | A rule can also look at a header, for example <code>x-test: yes</code>. Then only your own team sees v2.
u>g x-test: yes | v
g>b | v
# Half, then everything | If the numbers are good: 50, then 100. Going back is again only one number.
a: weight 50 | t | 50
b: weight 50 | b | 50
...
...
a: weight 0 | x | 0
b: weight 100 | t | 100
`));

into("config",
anim("ConfigMap: change a setting without a new image","Why your change doesn't arrive",`
box y 0,1.6 You | | b
box c 2.8,1.6,2.4 ConfigMap app | LEVEL=info | a
zone p1 6.4,0.2,5.5,1.9 Pod A | as a variable | b
zone p2 6.4,2.5,5.5,1.9 Pod B | as a file | t
box e 6.8,0.7,2.2 Variable | LEVEL=info | x
box f 6.8,3,2.2 /config/LEVEL | info | x
pod a 9.6,0.7,2 app | level info | b
pod b 9.6,3,2 app | level info | t
# The same image, other settings | Settings don't belong in the image. A <b>ConfigMap</b> keeps them separately, as simple names and values.
c>e at the start | a
&c>f as a file | a
# Two ways into the pod | Pod A gets it as an environment variable, pod B as a file in a folder.
e>a | b
f>b | t
# You change the value | The ConfigMap is changed at once. And the pods?
$ kubectl edit configmap app
~ configmap/app edited
y>c LEVEL=debug | b
c: LEVEL=debug | a
# The file follows | After about a minute, the kubelet has replaced the file in pod B. (Not if it was mounted with <code>subPath</code>: then it never changes.)
...
c>f after ~1 minute | a
f: debug | t
# But does the app read it? | The file is new, but many apps read their settings only at the start. The app must watch the file, or you restart it.
b: still info | g
f>b reads again | t
b: level debug | t
# The variable never follows | A process gets its variables once, when it's born. Pod A stays on "info" for its whole life.
c/e too late
a: still info | r
# The cure | A restart of the Deployment brings new pods with new values. Many teams put a hash of the ConfigMap into the pod template, so that every change triggers the rollout automatically.
$ kubectl rollout restart deployment app
a: new pod | g
e: LEVEL=debug | t
a: level debug | t
`),
anim("Secrets: what protects them, and what doesn't","Base64 isn't a lock",`
box y 0,1.6,1.9 You | | b
box a 2.6,1.6,2.1 API server | | a
disk e 2.6,3.2,2.1 etcd | cGFzczEyMw== | r
zone n 6,0.2,5.9,2 Node | | t
box t 6.4,0.8,2 tmpfs | in memory only | v
pod p 9.4,0.8,2 app | | t
box v 6,3.2,2.6 Vault / Secrets Mgr | the real store | g
box x 9.4,3.2,2.4 Thief | stolen backup | r
# A Secret looks encrypted | But it's only <b>base64</b>, another way of writing. Anyone can turn it back, without a key.
$ echo cGFzczEyMw== | base64 -d
~ pass123
y>a password | b
a>e base64 | r
# So the backup is open | Whoever gets hold of a copy of etcd can read all passwords.
e>x | r
x: knows pass123 | r
# Encryption at rest | With an EncryptionConfiguration and a KMS key, the API server encrypts before it saves. Managed clusters often offer this as a switch. Now the copy is useless.
x: stolen backup | r
e: k8s:enc:kms:v2… | t
e>x | x
x: only gibberish | x
# The way into the pod | Only nodes that run a matching pod get the Secret. There it's kept in memory, never on the disk.
a>t only if needed | v
t>p /secrets/db | v
# Who may read it? | The most important protection is RBAC. And careful: whoever may create pods in the namespace can mount every Secret there.
$ kubectl auth can-i get secrets --as=system:serviceaccount:shop:web
~ no
!a
# The better store | Many teams keep passwords in a central vault. The <b>External Secrets Operator</b> copies them into the cluster and renews them. In Git there's only the reference, never the password.
v>a sync | g
!v
`));

mod("config","cfg",{id:"storage",title:"Storage in depth: disks that outlive their pods",short:"Storage",blurb:"PVC, PV, StorageClass, access modes, snapshots and what happens on deletion.",
lede:"Containers forget everything when they end. If data is to stay, it must live outside the pod. Kubernetes separates the order (\"I need 20 GB, fast\") from the delivery (a real disk in the cloud).",
tags:["PersistentVolumeClaim","PersistentVolume","StorageClass","CSI","access modes","snapshots"],
analogy:{icon:"🧳",t:"Think of a cloakroom",p:"You hand in your coat and get a ticket. The <b>claim</b> (PVC) is the ticket, the <b>volume</b> (PV) is the coat on its hook, and the <b>StorageClass</b> is the cloakroom's price list: normal hook, or heated cupboard. You change your seat during the show, but with the ticket, you always get the same coat back."},
remember:["PVC = the order. PV = the delivered disk. StorageClass = the recipe for making it.","ReadWriteOnce means: one <b>node</b>, not one pod.","With reclaimPolicy Delete, the normal case in the cloud, deleting the PVC also deletes the disk."],
traps:["A cloud disk such as EBS exists only in one zone. The pod can then only run in that zone.","A Deployment with several copies and one ReadWriteOnce disk: copies on other nodes hang in ContainerCreating."],
qc:[{q:"A PVC stays Pending, and the event says \"waiting for first consumer\". What's wrong?",o:["The disk is broken","Nothing: it's created as soon as a pod uses it","The quota is full","The StorageClass is missing"],a:1,e:"volumeBindingMode: WaitForFirstConsumer waits for a pod, so that the disk is created in the right zone."},{q:"Three web servers on three nodes all need to write to the same folder. Which access mode?",o:["ReadWriteOnce","ReadOnlyMany","ReadWriteMany","ReadWriteOncePod"],a:2,e:"RWX needs network storage such as NFS or EFS. A normal cloud disk can't do it."}]},`
Access mode: Who may mount the disk at once: RWO (one node), ROX (many, reading), RWX (many, writing), RWOP (a single pod).
Provisioner: The program that creates the real disk, usually a CSI driver.
Binding: A claim and a volume find each other and then belong together, one to one.
Reclaim policy: What happens to the disk when the claim is deleted: Delete or Retain.
VolumeSnapshot: A photo of a disk at one moment.
emptyDir: A folder that lives and dies with the pod.`,
{h:"Watch it happen"},
anim("From the order to the disk","Dynamic provisioning, step by step",`
pod p 0,0.4,2.1 db-0 | Pending | g
box c 0,2,2.3 PVC data | 20 GB, class fast | b
box s 3.6,2,2.4 StorageClass fast | gp3, encrypted | v
box d 3.6,3.5,2.4 CSI driver | ebs.csi.aws.com | a
disk? v 7.4,3.5,2.2 EBS volume | 20 GB, zone a | t
box? pv 7.4,2,2.2 PV pvc-8f3a | 20 GB | t
zone n 7.2,0.2,4.7,1.5 Node 2 | zone a | t
box? m 9.8,0.5,1.9 /var/lib/pg | mounted | t
note t 0,3.5,3 The order is open | | x
# The order | The app doesn't say which disk. It says <b>how much</b> and <b>what kind</b>. The claim waits.
$ kubectl get pvc
~ data   Pending   fast
!c
# First the place, then the disk | <code>WaitForFirstConsumer</code>: the scheduler chooses a node first. Otherwise the disk might be created in zone a, and the pod would want to go to zone b.
p>n zone a | v
# The recipe | The StorageClass says who makes the disk and how: type, encryption, speed.
c>s class fast | b
s>d 20 GB, zone a | v
# The disk is created | The CSI driver talks to the cloud. A few seconds later, a real disk exists.
+v
d>v create | a
# Claim and volume find each other | Kubernetes writes down a <b>PV</b> for the disk and binds both together. From now on, they belong to each other, one to one.
$ kubectl get pvc
~ data   Bound   pvc-8f3a   20Gi   RWO   fast
+pv
v>pv | t
pv>c Bound | t
t: | t | | The order is fulfilled
# Attach and mount | The disk is attached to node 2, formatted if it's new, and appears as a folder in the container. Only then does the app start.
+m
pv>m attach + mount | t
p @7.5,0.5
p: Running | t
`),
anim("The pod moves, the data stays","And why that can take six minutes",`
zone n1 0,0.3,3.8,1.8 Node 1 | zone a | t
zone n2 4.1,0.3,3.8,1.8 Node 2 | zone a | t
zone n3 8.2,0.3,3.8,1.8 Node 3 | zone b | x
pod p 0.9,0.9,2 db-0 | running | t
disk v 0.8,3.1,2.4 Disk data | zone a, RWO | v
note t 8.4,3.1,3.4 All good | | t
v=n1 | v
# Pod and disk | The disk is attached to node 1 over the network. It isn't inside the machine.
v>p data | v
# A planned move | Node 1 is drained. The pod ends cleanly, the disk is released and attached to node 2. This takes well under a minute.
p: ending | g
-p
v%n1
v @4.9,3.1
v=n2 | v
p @5,0.9
+p
p: running, data there | t
t: | t | | About 30 seconds
# Not to zone b | The disk lives in zone a. The scheduler knows that, and will never place the pod on node 3. If zone a has no room, the pod waits.
v/n3 wrong zone
# Now node 2 crashes | It no longer answers. Is it dead, or only cut off? If Kubernetes simply attached the disk elsewhere, two machines might write to it, and the data would be destroyed.
n2: no answer | r
p: ? | x
t: | g | | Safety before speed
# Waiting | After 50 seconds the node is NotReady, after 5 more minutes the pod is to be deleted. But a dead node can't confirm that its StatefulSet pod has really ended, so the pod stays "Terminating" and nothing moves.
$ kubectl get pod db-0
~ db-0   1/1   Terminating   0   9d
...
# You say: "it's really dead" | If you're <b>certain</b> that the machine is off, mark the node. Then the disk is released at once and the pod may start on a healthy node.
$ kubectl taint nodes node-2 node.kubernetes.io/out-of-service=nodeshutdown:NoExecute
-p
v%n2
v @0.8,3.1
v=n1 | v
n1: zone a, repaired | t
p @0.9,0.9
p: running | t
+p
t: | t | | Same data as before
`),
anim("Delete, keep, photograph","Reclaim policy and snapshots",`
box c 0.2,0.3,2.4 PVC data | Bound | b
disk v 4.2,0.3,2.4 Disk | policy: Delete | t
box c2 0.2,1.9,2.4 PVC prod | Bound | b
disk v2 4.2,1.9,2.4 Disk prod | policy: Retain | g
box? s 8.2,0.3,2.6 VolumeSnapshot | Monday 02:00 | v
disk? w 8.2,1.9,2.6 New disk | from the snapshot | t
note n 0.2,3.4,11 What happens when someone deletes the claim? | | x
c=v | t
c2=v2 | g
# Two disks, two policies | The reclaim policy decides what happens to the disk when its claim is deleted. For disks that were ordered dynamically, the default is <b>Delete</b>.
!v v2
# First a photo | A <b>VolumeSnapshot</b> records the disk at one moment. It's made quickly, because the cloud only copies the differences.
$ kubectl apply -f snapshot.yaml
~ volumesnapshot.snapshot.storage.k8s.io/data-monday created
+s
v>s photo | v
# Deleted with Delete | Somebody deletes the claim. The disk in the cloud goes too. Nobody asks again.
$ kubectl delete pvc data
c: deleted | r
-c
v: deleted | r
-v
# Deleted with Retain | Here the disk stays. Its status becomes <b>Released</b>: the data is there, but nobody gets it automatically. An administrator decides.
$ kubectl delete pvc prod
c2: deleted | r
-c2
v2: Released, data safe | g
# Back from the photo | A new claim names the snapshot as its <code>dataSource</code>. The new disk starts with Monday's data.
+w
s>w restore | v
n: | t | | Monday's data is back. Everything after 02:00 is lost
# A snapshot isn't a complete backup | It usually lies with the same provider, in the same account. And a database should be calm at that moment, or you photograph it in mid-movement. Tools such as <b>Velero</b> help, and only a tested restore counts.
n: | g | | Have you ever tested your restore?
`),
table(["Volume type","Lives as long as","Good for"],["<code>emptyDir</code>","the pod","Cache, sharing between containers. With <code>medium: Memory</code> it lies in RAM and counts towards the memory limit"],["<code>hostPath</code>","the node","Only for system agents. A security risk for ordinary apps"],["PVC on a block disk (EBS)","until you delete it","Databases. One node at a time, one zone"],["PVC on a network drive (EFS, NFS)","until you delete it","Shared files, many writers, slower"],["<code>configMap</code>, <code>secret</code>, <code>projected</code>","the pod","Settings, passwords, tokens"]),
code("A StorageClass, and a disk that grows","yaml",`apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata: {name: fast}
provisioner: ebs.csi.aws.com
parameters: {type: gp3, encrypted: "true"}
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: {name: data}
spec:
  storageClassName: fast
  accessModes: [ReadWriteOnce]
  resources: {requests: {storage: 20Gi}}
# Grow later: raise it to 40Gi and apply again. Shrinking isn't possible.`),
cards(["PVC is Pending","gold","<code>kubectl describe pvc</code>: read the events","Is there a default StorageClass?","Waiting for the first consumer is normal"],["Pod hangs in ContainerCreating","red","\"Multi-Attach error\": the disk is still on another node","\"FailedMount\": driver or rights"],["Disk full?","blue","Raise the size in the PVC","Most drivers enlarge it while it's running","It never gets smaller again"]));
ask("cfg","A developer deletes a PVC whose StorageClass has reclaimPolicy: Delete. What happens?",["Only the order disappears","The disk in the cloud is deleted too","The disk becomes Released","Nothing, while the StorageClass exists"],1,"Delete removes the PV and the real disk. For important data use Retain, plus backups.");
ask("cfg","A pod with an EBS volume from zone a stays Pending, although zone b has free nodes. Why?",["EBS is too slow","The disk exists only in zone a","The pod needs a Service","RWO allows only one node per cluster"],1,"A cloud block disk belongs to one zone. The scheduler respects that and waits for room in zone a.");

into("scale",
anim("Requests and limits: what happens at the edge","CPU is slowed down, memory is killed",`
zone n 0,0.3,5.2,3.4 Node | 4 CPU, 8 GB | t
pod a 0.4,0.9,2.2 app | running | t
box r 0.4,2.3,2.2 Reserved | 0.5 CPU, 1 GB | x
box s 2.9,2.3,2 Scheduler sees | 0.5 of 4 CPU | v
box c 6,0.3,5.8 CPU in use | 0.3 of at most 1.0 | t | 30
box m 6,1.6,5.8 Memory in use | 0.6 of at most 2 GB | t | 30
note x 6,3,5.8 Both are fine | | t
# Two numbers, two purposes | <b>Request</b>: "reserve this for me". The scheduler uses it to find a place. <b>Limit</b>: "never more than this". The node's kernel enforces it.
!r
...
!c m
# The scheduler counts only requests | It doesn't look at real usage. A node can be "full" although its CPU is bored, if all requests are too high.
s: 0.5 of 4 CPU | v
!s
# More than the request is allowed | If the node has spare CPU, the app may use more than it ordered, up to its limit.
c: 0.8 of at most 1.0 | g | 80
# CPU at the limit: slowed down | The app wants 1.6 CPUs but gets 1.0. It's paused for a moment in every 100 milliseconds. It doesn't crash, it becomes <b>slow</b>. This is called throttling.
c: wants 1.6, gets 1.0 | r | 100
a: slow | g
x: | g | | CPU: customers wait longer
# Memory at the limit: killed | Memory can't be given "a little slower". Anyone who wants more than 2 GB is ended by the kernel: <b>OOMKilled</b>, exit code 137.
m: 1.5 of at most 2 GB | g | 75
...
m: 2.0 of 2 GB | r | 100
a: OOMKilled | r
x: | r | | Memory: the container dies
# And again | The container is restarted and starts from zero. If it has a memory leak, the same happens again in an hour.
$ kubectl describe pod app | grep -A3 'Last State'
~ Last State:  Terminated
~   Reason:    OOMKilled
~   Exit Code: 137
m: 0.4 of at most 2 GB | t | 20
c: 0.3 of at most 1.0 | t | 30
a: restarted | t
# A good starting point | Memory: request = limit, so there are no surprises. CPU: a realistic request, and often no limit. Measure first with <code>kubectl top</code>, then set.
x: | t | | Measure, then set, then measure again
`),
anim("The HPA counts and calculates","From 2 pods to 5, and slowly back",`
box u 0,1.7,1.9 Customers | 100 per second | b
box m 3,0.2,2.6 Metrics server | average 50% | v | 50
box h 3,1.7,2.6 HPA | target 50% CPU | a
box d 3,3.2,2.6 Deployment | replicas: 2 | x
pod p1 7.2,0.2,2 web-1 | CPU 50% | t
pod p2 9.6,0.2,2 web-2 | CPU 50% | t
pod? p3 7.2,1.5,2 web-3 | starting | g
pod? p4 9.6,1.5,2 web-4 | starting | g
pod? p5 7.2,2.8,2 web-5 | starting | g
note n 9.6,2.8,2.3 ratio 1.0 | | x
# At rest | Two pods, each using half of the CPU it <b>requested</b>. The target is 50%, so there's nothing to do. Without a request, the HPA can't calculate a percentage.
p1>m 50% | v
&p2>m 50% | v
# The campaign starts | Suddenly, more than twice as many customers. Both pods work at 120% of their request.
u: 240 per second | r
u>p1*5 | r
p1: CPU 120% | r
p2: CPU 120% | r
m: average 120% | r | 100
# The formula | Every 15 seconds: copies × current ÷ target, rounded up. <b>2 × 120 ÷ 50 = 4.8</b>, so 5.
$ kubectl get hpa web
~ web   Deployment/web   cpu: 120%/50%   2   10   2
m>h 120% | v
h: 2 × 120/50 = 4.8 | a
n: | r | | ratio 2.4
# Three more pods | The HPA only changes the number in the Deployment. The rest is the well-known loop.
h>d replicas: 5 | a
d: replicas: 5 | t
+p3 p4 p5
# The load is spread | After they're ready, 240% is shared by 5 pods: 48% each. That's close enough. Differences below 10% are ignored.
p3: CPU 48% | t
p4: CPU 48% | t
p5: CPU 48% | t
p1: CPU 48% | t
p2: CPU 48% | t
m: average 48% | t | 48
h: target 50% CPU | a
n: | t | | ratio 0.96
# Up fast, down slowly | The campaign is over. But the HPA waits <b>5 minutes</b> before it removes pods. Otherwise the number would jump up and down all the time.
u: 100 per second | b
p1: CPU 20% | t
p2: CPU 20% | t
p3: CPU 20% | t
p4: CPU 20% | t
p5: CPU 20% | t
m: average 20% | t | 20
...
h>d after 5 min: 2 | a
d: replicas: 2 | x
-p3 p4 p5
p1: CPU 50% | t
p2: CPU 50% | t
m: average 50% | v | 50
n: | x | | ratio 1.0
# What it can't do | It's too slow for a load that explodes within seconds. And it's the wrong tool if the database is the bottleneck: more pods only make that worse.
!h
`),
anim("No room? Then more nodes","How node autoscaling and consolidation work",`
box h 0,0.2,2.2 HPA | wants 6 pods | a
box k 0,2.6,2.2 Karpenter | watches | v
zone n1 3.2,0.3,4.1,1.8 Node 1 | 4 CPU | t
zone? n2 7.7,0.3,4.2,1.8 Node 2 | starting | b
pod a1 3.4,1,1.2 1 CPU | | b
pod a2 4.7,1,1.2 1 CPU | | b
pod a3 6,1,1.2 1 CPU | | b
pod? w1 3.4,2.9,1.2 1 CPU | | g
pod? w2 4.7,2.9,1.2 1 CPU | | g
pod? w3 6,2.9,1.2 1 CPU | | g
note n 7.9,2.9,3.9 Price: 1 node | | t
# The cluster is nearly full | Node 1 has 4 CPUs. Three pods have reserved 3 of them, and the system itself needs some too.
!n1
# The HPA wants three more | Nothing fits. The pods stay <b>Pending</b>. That isn't an error here, but the signal for the next floor.
$ kubectl get pods
~ web-6   0/1   Pending   0   5s
+w1 w2 w3
h/n1 no room
# The node autoscaler calculates | It doesn't look at the CPU load. It looks at the waiting pods and asks: which machine would fit? Karpenter chooses the cheapest suitable type.
k>w1 3 CPU are missing | v
k: 3 CPU needed | a
# A new machine | In the cloud, it takes about one minute until the node is ready. Add to that the image download.
+n2
k>n2 order | v
...
n2: 4 CPU | t
n: | g | | Price: 2 nodes
# The pods move in | The scheduler tries again and now finds room.
w1 @7.9,1
w2 @9.2,1
w3 @10.5,1
w1: | b
w2: | b
w3: | b
k: watches | v
# Less load, half-empty nodes | In the evening, the HPA wants only 3 pods: two are left on one node, one on the other. You're paying for two nodes, but one would be enough.
h: wants 3 pods | a
-a3 w2 w3
!n1 n2
# Consolidation | Karpenter moves the pods together and returns the empty machine. PodDisruptionBudgets make sure that this happens politely.
w1 @6,1
k>n2 give back | r
-n2
n: | t | | Price: 1 node again
`),
anim("VPA and KEDA: two more ways to scale","Bigger pods, and pods that start from zero",`
zone v 0,0.2,5.8,3.9 VPA | bigger instead of more | v
zone k 6.2,0.2,5.8,3.9 KEDA | by events | a
box r 0.3,0.8,2.5 VPA | measures usage | v
pod p 3.2,0.8,2.3 db-tool | request 2 CPU | g
box g 0.3,2.4,5.2 Used / requested | 0.3 of 2 CPU | r | 15
box q 6.5,0.8,2.4 Queue | 0 messages | x | 0
box e 6.5,2.4,2.4 KEDA | 0 pods | a
pod? w1 9.4,0.8,2.3 worker | running | t
pod? w2 9.4,1.8,2.3 worker | running | t
pod? w3 9.4,2.8,2.3 worker | running | t
# Far too big | Someone ordered 2 CPUs "to be on the safe side". 0.3 are used. The rest is blocked and paid for.
!g
# The VPA measures and recommends | The <b>Vertical Pod Autoscaler</b> watches the usage over days and proposes better numbers. In the mode "Off" it only advises: a good start.
p>r usage | v
r: recommends 0.4 | v
# Applied without a restart | Since version 1.33, the CPU and memory of a running pod can be changed on the spot. Before that, a new pod was always needed.
$ kubectl patch pod db-tool --subresource resize --patch '{"spec":{"containers":[{"name":"app","resources":{"requests":{"cpu":"400m"}}}]}}'
r>p 0.4 CPU | v
p: request 0.4 CPU | t
g: 0.3 of 0.4 CPU | t | 75
# Don't let two steer | VPA and HPA must not both react to CPU. One makes the pods bigger, and the other then thinks there are too many.
!r
# KEDA: nobody there, no costs | At night there's no work, so there are <b>zero</b> pods. A normal HPA keeps at least one.
!e
# 300 messages arrive | KEDA looks into the queue itself. One pod per 100 messages: so three.
q: 300 messages | r | 100
q>e 300 | a
e: 3 pods | a
+w1 w2 w3
# Empty again | The work is done. After a pause (5 minutes by default), KEDA goes back to zero.
q: 0 messages | x | 0
...
-w1 w2 w3
e: 0 pods | a
`));

into("health",
anim("Three probes, three questions","Started? Alive? Ready for customers?",`
box k 0,1.6,2 kubelet | asks | b
box a 4.6,1.6,2.6 app (Java) | starting | g
box s 9.4,1.6,2.4 Service | 0 pods | x
box q1 0,3.3,3.6 startupProbe | not yet | x
box q2 4.1,3.3,3.6 livenessProbe | paused | x
box q3 8.2,3.3,3.6 readinessProbe | paused | x
note n 4,0.1,4 Second 0 | | x
# A slow start | The Java app needs 40 seconds. If the liveness probe asked after 10 seconds, it would kill the app again and again, and it would never finish.
k/a alive?
# Startup: have you finished starting? | The <b>startupProbe</b> keeps the other two quiet. 30 tries every 10 seconds give the app up to 5 minutes.
k>a started? | g
n: | g | | Second 40
a: started | b
q1: passed, never asked again | t
# Readiness: may customers come? | Every 10 seconds: "Can you serve someone right now?" Yes: the pod joins the Service.
k>a ready? | t
q3: yes | t
q2: yes | t
s>a customers | t
s: 1 pod | t
a: serving | t
# The database is gone for a moment | The app lives, but can't answer. Readiness says no, so the pod gets <b>no more traffic</b>. It isn't restarted: that wouldn't help.
n: | g | | An hour later
a: no database | g
k>a ready? | g
q3: no | r
s: 0 pods | r
# It recovers | The database is back, readiness says yes, the customers return. Nothing was lost.
a: serving | t
q3: yes | t
s: 1 pod | t
s>a customers | t
# Liveness: are you stuck? | Now the app hangs for good (a deadlock). After 3 failures, the kubelet <b>restarts</b> the container. That's the only cure here.
n: | r | | The next day
a: hangs | r
k/a alive? 3 × no
q2: no, so restart | r
a: restarted | g
# The most common mistake | Never ask for the database in the liveness probe. If the database has a short problem, <b>all</b> pods restart at once, and a small disturbance becomes a big one.
q2: only: do I respond? | t
q3: may check dependencies | t
!q2 q3
`),
anim("A graceful goodbye","Why a few requests fail at every update",`
box c 0,0.3,2 API server | delete web-1 | a
box k 4.4,0.3,2.2 kubelet | | b
pod p 8.8,0.3,2.6 web-1 | serving | t
box e 0,2,2.4 EndpointSlice | web-1, web-2 | v
box r 4.4,2,2.4 Rules on nodes | web-1, web-2 | v
pod q 8.8,2,2.6 web-2 | serving | t
box t 0,3.6,5.4 Grace period | 30 s left | t | 100
note n 6,3.6,5.8 | | x
# Two things start at once | When a pod is deleted, two messages set off <b>at the same time</b>: one to the kubelet ("stop it"), and one to the network ("don't send anyone there").
$ kubectl delete pod web-1
c>k stop web-1 | r
&c>e remove web-1 | v
n: | x | | A race begins
# The kubelet is often faster | It sends <b>SIGTERM</b>, the polite request to end. A simple app stops immediately.
k>p SIGTERM | r
p: stopped | r
# But the network doesn't know yet | Some nodes still have the old rule. A customer is sent to a pod that no longer exists: an error.
r/p customer
n: | r | | Connection refused
# The trick: wait a little | With <code>preStop: sleep 5</code>, the kubelet waits 5 seconds before SIGTERM. The pod continues to serve during this time.
p: serving, preStop | g
n: | g | | Second try, with preStop
t: 25 s left | t | 83
e>r only web-2 | v
r: only web-2 | t
e: only web-2 | t
# Now no one is coming any more | New customers go to web-2. Only then does SIGTERM arrive.
r>q customer | t
k>p SIGTERM | g
# The app finishes its work | A good app stops accepting new work, finishes the open requests, closes the database connection and ends with code 0.
p: finishing requests | g
t: 20 s left | t | 67
...
p: exit code 0 | x
-p
n: | t | | No customer noticed
# And if it doesn't end? | After 30 seconds (<code>terminationGracePeriodSeconds</code>) comes <b>SIGKILL</b>. It can't be ignored, and everything open is lost. The preStop time is included in the 30 seconds.
p: ignores SIGTERM | r
n: | r | | Open requests are lost
+p
t: 0 s left | r | 0
k>p SIGKILL | r
p: killed, exit 137 | r
`),
anim("Find the fault in four steps","Pending, ImagePullBackOff, CrashLoopBackOff, and \"it runs but doesn't answer\"",`
box y 0,1.8 You | shop is down | b
box g 2.8,1.8,2.2 kubectl get pods | look first | a
box a 6,0.1,2.6 Pending | no node | g
box b 6,1.2,2.6 ImagePullBackOff | no image | v
box c 6,2.3,2.6 CrashLoopBackOff | app ends | r
box d 6,3.4,2.6 Running, 0/1 | not ready | b
box a2 9.3,0.1,2.7 describe pod | events | x
box b2 9.3,1.2,2.7 Name? Password? | events | x
box c2 9.3,2.3,2.7 logs --previous | the last words | x
box d2 9.3,3.4,2.7 Probe, endpoints | port, label | x
# First the status | The status already tells you which room the fault is in. Don't guess, and don't change anything yet.
$ kubectl get pods -o wide
y>g | b
# Pending: the pod has no place | The scheduler writes its reason into the events, for each group of nodes.
$ kubectl describe pod shop-7c9
~ 0/3 nodes are available: 3 Insufficient cpu.
g>a | g
a>a2 | g
a2: too little CPU | t
# ImagePullBackOff: no image | Either the name or version is mistyped, or the password for the private registry is missing.
$ kubectl describe pod shop-7c9
~ Failed to pull image "shop:1.44": not found
g>b | v
b>b2 | v
b2: version mistyped | t
# CrashLoopBackOff: the app ends | Kubernetes did everything right. The reason is in the app's last log. Exit code 1 = the app's error, 137 = killed, often too little memory.
$ kubectl logs shop-7c9 --previous
~ Error: connect ECONNREFUSED db:5432
g>c | r
c>c2 | r
c2: db not reachable | t
# Running, but no answer | Work from the inside to the outside: does the pod itself answer? Then the Service? Then the Ingress?
$ kubectl port-forward pod/shop-7c9 8080
$ kubectl get endpointslices -l kubernetes.io/service-name=shop
g>d | b
d>d2 | b
d2: label wrong | t
# No shell in the image? | Small images contain no tools. Add a temporary container with tools to the running pod.
$ kubectl debug -it shop-7c9 --image=busybox --target=app -- sh
!d
# The habit that helps most | Events disappear after one hour by default. So look early, and sort them by time.
$ kubectl events --types=Warning
$ kubectl get events --sort-by=.lastTimestamp
!y
`),
anim("Metrics, logs and traces","Three kinds of evidence for one slow order",`
pod a 0,0.4,2 web | 1.9 s | t
pod b 0,1.7,2 orders | 1.8 s | t
pod c 0,3,2 payment | 1.7 s | t
box p 4.2,0.4,2.4 Prometheus | numbers | a
box l 4.2,1.7,2.4 Loki / Elastic | log lines | v
box t 4.2,3,2.4 Tempo / Jaeger | traces | b
box g 8.6,1.7,2.9 Grafana | all in one place | t
box? w 8.6,0.4,2.9 Alert | p95 over 1 s | r
note n 8.6,3,2.9 Customers complain | | g
# Metrics: is something wrong? | Every 15 to 30 seconds, for example, Prometheus collects numbers from all pods: requests, errors, duration. Small, cheap, perfect for alerts.
p>a /metrics | a
&p>b | a
&p>c | a
p>g | a
# The alarm | 95 of 100 customers should wait less than one second. Now it's 1.9 seconds. The metric says <b>that</b> something is slow, not why.
+w
g>w | r
# Traces: where is the time lost? | A request gets a number that every service passes on. So you see its whole path: web, then orders, then payment.
a>b id 7f3 | b
b>c id 7f3 | b
c>t 1.7 s here | b
t>g | b
# Found: payment | Of 1.9 seconds, 1.7 belong to payment. The two others were only waiting.
c: 1.7 s | r
n: | g | | It's in payment
# Logs: what exactly happened? | Search for the number 7f3 in the logs. There's the sentence that explains everything.
$ kubectl logs -l app=payment --tail=-1 | grep 7f3
~ WARN id=7f3 bank API timeout, retry 3 of 3
l>g id=7f3 | v
n: | t | | Cause: the bank answers slowly
# Write logs to the output | In a container, write to the standard output, not to a file. An agent on each node (a DaemonSet) collects the lines. When the pod is deleted, its local logs are gone.
c>l lines | v
`));
