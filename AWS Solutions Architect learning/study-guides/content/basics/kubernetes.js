const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","Which word belongs where",`
[1,0,4,2] Cluster | b
u 0,1 Visitor | shop.example | b
i 1,1 Ingress | the front door | a
s 2,1 Service | a fixed address | g
p1 3,0 Pod | node 1 | t
p2 3,1 Pod | node 2 | t
p3 3,2 Pod | node 3 | t
d 2,0 Deployment | "I want 3 pods" | v
c 4,0 ConfigMap, Secret | settings | x
v 4,2 Volume | data that stays | g
a 1,0 Autoscaler | more when busy | v
u>i 1
i>s 2
s>p1 3 | t
s>p2 3 | t
s>p3 3 | t
d>p1 4 | v
a>d 5 | v
c>p1 6 | g
v-p3 6 | w
1. A visitor opens the website. The <b>Ingress</b> is the front door of the cluster.
2. It passes the request to the right <b>Service</b>, a name and address that never changes.
3. The Service picks one of the healthy <b>pods</b>. Your program runs there.
4. The <b>Deployment</b> makes sure that there are always three of them. If one dies, it makes a new one.
5. When it gets busy, the <b>autoscaler</b> raises the number.
6. Settings and storage are attached from outside, so the pods themselves can be replaced at any time.`));
zero("arch",{title:"Start from zero: why a conductor for containers?",blurb:"The problem, the idea of desired state, and reading YAML.",
lede:"You should know what a container is. If not, read \"Start from zero\" in the Containers guide first. Here you'll see why one machine isn't enough, what <b>desired state</b> means, and how to read the YAML files that Kubernetes understands.",
tags:["cluster","node","desired state","YAML","kubectl"],
analogy:{icon:"🌡️",t:"A thermostat",p:"You don't tell the heating \"burn gas for 12 minutes\". You say \"<b>I want 21 °C</b>\". The thermostat compares again and again: what is wanted, and what is it now? If someone opens a window, it reacts by itself. Kubernetes does this with programs: \"I want three copies of the shop\"."},
remember:["You describe the goal, and Kubernetes finds the way.","It compares wanted and actual state, again and again.","Cluster = many machines that work as one."],
traps:["Starting with Kubernetes for one small website. Compose or a simple cloud service is enough there.","Repairing a pod by hand. Change the description, and Kubernetes makes new pods."],
qc:[{q:"You want three copies. One crashes. What happens?",o:["Nothing until you notice","Kubernetes sees two instead of three and starts a new one","The cluster stops","The other two stop as well"],a:1,e:"The comparison between wanted and actual state never stops."},{q:"What is a node?",o:["A container","A machine in the cluster","A YAML file","A kind of network"],a:1,e:"It can be a real machine or a virtual one."}]},`
Cluster: A group of machines that Kubernetes manages as one.
Node: One machine in the cluster.
Pod: The smallest unit: one container, or a few that belong together.
Desired state: What you want, written down in a file.
Manifest: The YAML file with the desired state.
kubectl: The command with which you talk to the cluster. Many say "kube control".`,
fig("What goes wrong without Kubernetes","A shop on one machine, then on three",`
[0,0,2,0]:1,2 By hand | r
[0,1,2,1]:3,4,5 With Kubernetes | t
a 0,0 One server | shop + database | g
b 1,0 Server fails at 3 a.m. | shop is down | r
c 2,0 You get up | and repair it | r
d 0,1 Desired state: 3 pods | on 3 nodes | v
e 1,1 Node 2 fails | 2 pods left | r
f 2,1 New pod on node 3 | nobody woke up | t
a>b 1
b>c 2
d>e 3
e>f 4 | t
f>d 5 | g
1. All on one server. It works well until the server fails.
2. Then somebody must act, at any hour. With 50 apps on 20 servers, nobody has an overview any more.
3. Kubernetes spreads three copies over three machines.
4. A machine fails. Kubernetes notices it, after about 5 minutes by default, and starts the missing pod elsewhere. Meanwhile the other two go on serving visitors.
5. It's the same loop for everything: compare, act, compare again.`),
fig("The loop that never ends","Every controller in Kubernetes works this way",`
y 0,0 You | kubectl apply | b
w 1,0 Wanted | replicas: 3 | v
c 2,0 Compare | is it the same? | g
n 3,0 Yes: do nothing | look again | t
r 1,1 Actual | 2 pods are running | x
d 2,1 No: act | start 1 pod | a
y>w 1
w>c 2
r>c 2
c>n 3 | t
c>d 4 | a
d>r 5 | a
1. You hand in a file: "three copies, please". It's stored in the cluster.
2. A <b>controller</b> compares what's wanted with what's really there.
3. Is it the same? Then there's nothing to do.
4. Is something missing? It takes the smallest step that helps: start one pod.
5. The reality has changed, and the comparison begins again. That's why you can apply the same file ten times without harm.`),
fig("How to read a manifest","The four parts that nearly every file has",`
a 0,0:1 apiVersion: apps/v1 | which group and version | x
k 0,1:1 kind: Deployment | what kind of thing | b
m 0,2:2 metadata: | name: shop | g
s 0,3:3,4 spec: | what I want | a
ae 1,0,2:1 "I'm using the rules of apps, version 1" | | x
ke 1,1,2:1 "Please make a Deployment" | | b
me 1,2,2:2 "Call it shop, in the namespace web" | labels are stickers for finding it | g
se 1,3,2:3 "3 copies of this image, port 8080" | template = the pattern for each pod | a
st 0,4,3:4 status: is written by Kubernetes: what is it really like? | | t
a-ae 1 | w
k-ke 1 | w
m-me 2 | w
s-se 3 | w
1. The first two lines say <b>what</b> it is. <code>kubectl explain deployment</code> shows all the fields.
2. <b>metadata</b>: the name and the <b>labels</b>. Labels are important, because other objects find the pods by them.
3. <b>spec</b>: your wish. In YAML, indentation shows what belongs to what: two spaces for each level, never tabs.
4. <b>status</b> isn't written by you. Kubernetes fills it in, and you see it with <code>kubectl get … -o yaml</code>.`),
code("Your first cluster, on your laptop","bash",`# Docker Desktop can switch on a small cluster in its settings. Or use: kind create cluster

kubectl get nodes                                   # which machines are there?
kubectl create deployment web --image=nginx --replicas=3
kubectl get pods -w                                 # watch them start. Ctrl+C ends it

kubectl delete pod -l app=web --wait=false          # delete all three …
kubectl get pods                                    # … and look: new ones are already coming

kubectl expose deployment web --port=80
kubectl port-forward service/web 8080:80            # open http://localhost:8080
kubectl delete deployment,service web               # clean up`),
cards(["Four commands for the start","accent","<code>kubectl get pods</code>: what's there?","<code>kubectl describe pod NAME</code>: what happened to it?","<code>kubectl logs NAME</code>: what does the app say?","<code>kubectl apply -f file.yaml</code>: this is what I want"],["Short names","blue","po = pods, svc = services","deploy = deployments, ns = namespaces","k8s = Kubernetes: 8 letters between k and s"],["Do I need it?","gold","Yes: many services, several teams, failures must not matter","No: one app, one small team. Every hour spent on the cluster is missing elsewhere"]));
add("arch","arch",`
Control plane: The part that decides. It doesn't run your apps.
Worker node: A machine on which your pods run.
API server: The only door. Everyone talks to it, nobody talks past it.
etcd: The database in which the whole state is stored.
kubelet: The helper on each node that starts containers and reports back.`,
fig("Who does what?","Compare it with a construction site",`
[0,0,2,1]:1,2,3 Control plane: the office | v
[3,0,3,1]:4,5 Node: the site | t
y 0,0 You | kubectl | b
a 1,0 API server | reception: everything goes through here | a
e 1,1 etcd | the filing cabinet | g
s 2,0 Scheduler | which site has room? | v
c 2,1 Controllers | is everything as planned? | v
k 3,0 kubelet | the foreman | t
p 3,1 Pods | the workers | t
y>a 1
a>e 2 store | g
s>a 3 | v
c>a 3 | v
k>p 5 start | t
a>k 4 | t
1. You hand in your plan at the <b>API server</b>. It checks who you are and whether the plan is valid.
2. The plan goes into <b>etcd</b>. If it's stored there, it's official. If etcd is lost, the cluster has lost its memory, so back it up.
3. The <b>controllers</b> see that pods are missing and create them. The <b>scheduler</b> chooses a node for each.
4. The <b>kubelet</b> on that node learns that it has a new job.
5. It has the image downloaded and the container started, and reports "running". Note: nobody gives orders directly. Everyone watches the API server.`));
add("pods","wl",`
Sidecar: A second container in the pod that helps, for example by collecting logs.
Init container: Runs once before the app starts, for example to prepare a database.
Ephemeral: Short-lived. Pods are replaced, not repaired.
Namespace: A folder for objects, such as dev or shop.`,
fig("The life of a pod","The words you see under STATUS",`
a 0,0 Pending | no place yet, or downloading the image | g
b 1,0 Running | started | b
c 2,0 Ready 1/1 | gets visitors | t
d 3,0 Terminating | 30 seconds to finish | x
e 0,1 ImagePullBackOff | image not found | r
f 1,1 CrashLoopBackOff | starts and dies, again and again | r
g 2,1 OOMKilled | too little memory | r
a>b 1
b>c 2 | t
c>d 3
a>e 4 | r
b>f 5 | r
c>g 5 | r
1. First the scheduler looks for a node, and the image is downloaded.
2. The container runs. Only when the readiness check succeeds does it get visitors.
3. On deletion it gets a polite signal (SIGTERM) and 30 seconds by default to finish its work.
4. <b>ImagePullBackOff</b>: a typo in the image name, or no access to the registry.
5. <b>CrashLoopBackOff</b>: the app ends with an error. Kubernetes waits longer after each try, up to 5 minutes. Look at <code>kubectl logs NAME --previous</code>.`));
add("deploy","wl",`
Replica: One of several equal copies.
ReplicaSet: Keeps the number of copies constant. The Deployment manages it for you.
Rolling update: New pods replace old ones step by step.
Rollback: Going back to the previous version.
StatefulSet: Like a Deployment, but with fixed names and own storage. For databases.`,
fig("An update without a break","Version 1 → 2, with three copies",`
a 0,0:1 v1 v1 v1 | 3 of 3 serve visitors | b
b 1,0:2 v1 v1 v1 + v2 | the new one isn't ready yet | g
c 2,0:3 v1 v1 + v2 | one old one leaves | b
d 3,0:4 v2 v2 v2 | done | t
e 1,1:5 v2 never gets ready? | the update stops | r
f 2,1:5 kubectl rollout undo | back to v1 | a
a>b 1
b>c 3
c>d 4
b>e 5 | r
e>f 5 | a
1. Three old pods are working. You change the image in the file and apply it.
2. Kubernetes starts one new pod in addition and <b>waits until it's ready</b>.
3. Only then does an old one leave. At every moment enough pods serve visitors.
4. It goes on until all are new.
5. If the new version never gets ready, the update stops by itself, and the old pods go on working. With one command you're back.`));
add("svc","net",`
Label: A sticker on an object, such as app: shop.
Selector: A search for stickers. "All pods with app: shop".
ClusterIP: A fixed address, reachable only inside the cluster.
Endpoint: The address of one pod that is ready.
Port and targetPort: The Service's door, and the pod's door behind it.`,
fig("Stickers connect everything","The Service never knows pod names",`
s 0,1 Service shop | selector app: shop | g
a 2,0 Pod shop-7c9 | app: shop, Ready | t
b 2,1 Pod shop-x2k | app: shop, Ready | t
c 2,2 Pod shop-p8q | app: shop, not Ready | x
d 3,0 Pod blog-1 | app: blog | b
e 3,2 Typo: app: shopp | no endpoints | r
s>a 1 | t
s>b 1 | t
s-c 2 | w
a-d 3 | w
c-e 4 | w
1. The Service looks for all pods with the sticker <code>app: shop</code> and spreads requests over them.
2. A pod that isn't <b>Ready</b> gets no visitors, although it has the sticker.
3. The blog pod has another sticker, so it isn't included.
4. The most common mistake: one wrong letter. The Service then finds nobody. <code>kubectl get endpointslices</code> shows whom it has found.`));
add("ingress","net",`
Ingress: Rules for which web address leads to which Service.
Ingress controller: The program that carries out these rules, such as Traefik. Without it, nothing happens.
Host name: The name part of an address, such as api.shop.example.
Path: The part after it, such as /cart.
TLS certificate: Proof of identity for https.`,
fig("Three ways in from outside","From simple to professional",`
a 0,0:1 kubectl port-forward | only for you, for testing | x
b 0,1:2 Service type LoadBalancer | one cloud balancer for each app | g
c 0,2:3 Ingress or Gateway | one entrance for all | t
a1 1,0 One pod | | x
b1 1,1 shop | €€ | g
b2 2,1 blog | €€ | g
c1 1,2 shop.example → shop | | t
c2 2,2 shop.example/api → api | | t
a>a1 1
b>b1 2
b1-b2 2 | w
c>c1 3 | t
c1-c2 3 | w
1. <b>port-forward</b> makes a tunnel from your laptop. Good for a quick look.
2. <b>LoadBalancer</b> orders a load balancer from the cloud. It's simple, but each one costs money every month.
3. An <b>Ingress</b> needs only one load balancer. It reads the name and path and chooses the Service. It also handles https for all.`));
add("config","cfg",`
ConfigMap: Settings that aren't secret.
Secret: Passwords and keys. Only encoded by default, not encrypted.
PersistentVolume (PV): A real piece of storage.
PersistentVolumeClaim (PVC): A request: "I need 20 GB".
StorageClass: The kind of storage, such as a fast SSD.`,
fig("One image, two environments","Settings come from outside",`
i 1,0 Image shop:2.4 | exactly the same | v
d 0,1 Namespace dev | | b
p 2,1 Namespace prod | | t
dc 0,2 ConfigMap | DB_HOST=db-dev, LOG=debug | b
pc 2,2 ConfigMap | DB_HOST=db-prod, LOG=warn | t
ps 1,2 Secret | DB_PASSWORD | r
i>d 1
i>p 1
dc>d 2
pc>p 2 | t
ps>p 3 | r
1. You build the image <b>once</b> and use the same one everywhere. What you tested is what runs.
2. The differences are in a <b>ConfigMap</b> for each environment. They reach the app as environment variables or files.
3. Passwords belong in a <b>Secret</b>. It's only Base64, so limit who may read it, and have etcd encrypted. Never put it in Git as plain text.`));
add("scale","sched",`
Request: What a pod needs at least. The scheduler reserves it.
Limit: What it may use at most.
Millicore: A thousandth of a processor core. 500m is half a core.
HPA: Horizontal Pod Autoscaler. It changes the number of pods.
Taint: A sign on a node: "not for everyone".`,
fig("Fitting pods into nodes","Like suitcases in a car",`
p 0,1 New pod | asks for 2 CPU, 4 GB | v
s 1,1 Scheduler | who has room? | a
a 2,0 Node 1 | 1 of 8 CPU free | r
b 2,1 Node 2 | 3 free, but 2 GB memory | r
c 2,2 Node 3 | 4 CPU, 10 GB free | t
n 1,2 No room at all? | Pending, then a new node | g
p>s 1
s>a 2 no | r
s>b 2 no | r
s>c 3 yes | t
s>n 4 | g
1. The pod says what it needs: its <b>requests</b>.
2. Node 1 lacks processor, node 2 lacks memory. What counts is what's <b>reserved</b>, not what's used right now.
3. Node 3 fits. The kubelet there starts the pod.
4. If no node fits, the pod stays Pending. In the cloud, an autoscaler can order a new machine, which takes one to a few minutes. Without requests, the scheduler is blind and overfills nodes.`));
add("health","ops",`
Liveness probe: "Are you still alive?" If not, the container is restarted.
Readiness probe: "Can you take visitors?" If not, it gets none.
Startup probe: "Have you finished starting?" For slow apps.
Event: A short message about what happened, visible in kubectl describe.`,
fig("Two questions, two consequences","A shop loses its connection to the database",`
p 0,0 Pod shop | the database doesn't answer | r
r 1,0 Readiness: no | /ready returns 503 | g
r2 2,0 No visitors | others take over | t
b 3,0 Database is back | visitors again | t
l 1,1 Liveness: yes | the app itself is alive | t
l2 2,1 If it said no: restart | doesn't help, makes it worse | r
p>r 1
r>r2 2 | g
r2>b 3 | t
p>l 4 | t
l>l2 5 | r
1. The database has a problem for 30 seconds. The readiness check says "not now".
2. The Service stops sending visitors to this pod. The pod isn't restarted.
3. When the database is back, readiness says yes and the visitors return. Nobody had to act.
4. The liveness check asks only: is <b>this program</b> still working?
5. A common mistake is to check the database in the liveness probe. Then all pods restart at the same time, and a small fault becomes a large one.`));
add("security","sec",`
RBAC: Role-based access control: who may do what.
ServiceAccount: An account for programs in the cluster.
NetworkPolicy: A firewall between pods.
Helm: A package manager. One package = many YAML files with values to fill in.
GitOps: Git holds the truth. A tool brings the cluster to the same state.`,
fig("GitOps in one picture","Nobody types kubectl in production",`
d 0,0 Developer | changes 1 line | b
g 1,0 Git | pull request, review | v
a 2,0 Argo CD | compares every few minutes | a
c 3,0 Cluster | | t
h 3,1 Someone changes by hand | at night | r
w 2,1 Difference found | sets it back | g
d>g 1
g>a 2 | v
a>c 3 apply | t
h>c 4 | r
c>w 4
w>g 5 | w
1. A change is a pull request. A colleague checks it.
2. A tool in the cluster reads Git regularly.
3. It brings the cluster to the state that's in Git.
4. If someone changes something by hand, the tool sees the difference and can set it back.
5. So Git always shows what's running, who changed it and why. Going back means undoing a commit.`));
add("apiinternals","arch",`
Authentication: Who are you?
Authorisation: May you do this?
Admission: The last check, which may also change or refuse an object.
Watch: "Tell me when something changes", instead of asking again and again.
Raft: The method by which several etcd servers agree.`,
fig("Why three or five etcd servers?","A majority must agree",`
c 0,0 Write: replicas = 5 | | b
a 1,0 etcd 1 | leader | a
b 2,0 etcd 2 | has it | t
d 2,1 etcd 3 | not reachable | r
o 3,0 2 of 3: valid | | t
t 0,1:4 3 servers | one may fail | g
f 1,1:4 5 servers | two may fail | g
c>a 1
a>b 2 copy | t
a>d 2 | r
b>o 3 | t
1. Each write goes to the leader.
2. The leader sends it to the others. One of them doesn't answer.
3. Two of three is a <b>majority</b>, so the write counts.
4. With 3 servers one may fail, with 5 two. With 4 it's still only one, so even numbers bring nothing.`));
add("nodeinternals","net",`
Container runtime: The program that really starts containers, such as containerd.
CNI: The plugin that gives each pod its network address.
kube-proxy: Writes the rules by which Service addresses work.
Sandbox: The prepared empty shell of a pod, with its network.`,
sq("From \"you're chosen\" to \"ready\"","What happens on the node in about five seconds","kubelet|on the node ; containerd|runtime ; CNI plugin|network ; API server|control plane"+`
3>0 1 pod shop-7c9 is for you | a
0>1 2 make an empty shell | b
1>2 2 give it a network | v
2>1 2 address 10.244.2.9 | t
0>1 3 image, then start it | b
1>0 3 running, process 5121 | t
0! 4 readiness check: GET /ready → 200
0>3 5 Ready = true | t
1. The kubelet sees that a pod has been assigned to its node.
2. The shell comes first. The <b>CNI plugin</b> connects it and gives it an address. All containers of the pod share it.
3. The image is downloaded if it isn't there, and the container starts.
4. The kubelet asks the app whether it's ready.
5. It reports this to the API server. Now the Service knows the new address, and visitors arrive.`));
ask("arch","Why can you apply the same YAML file ten times without harm?",["Kubernetes ignores files","It describes a state, not an action. If nothing differs, nothing happens","Each time a new cluster is made","It only works once"],1,"This is the difference between \"I want 3\" and \"add 3\".");
ask("work","<code>kubectl get pods</code> shows CrashLoopBackOff. What do you look at first?",["The node's cable","kubectl logs NAME --previous","The Ingress","The autoscaler"],1,"The log of the previous try shows why the app ended.");
ask("net","A Service answers nobody, and its list of endpoints is empty. What are two likely reasons? (Choose 2)",["The selector doesn't match the pods' labels","No pod is Ready","The cluster has too many nodes","The image is too large"],[0,1],"Only pods with the right sticker that are ready become endpoints.");
