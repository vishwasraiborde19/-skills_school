window.GUIDE={
id:"k8s-guide",title:"Kubernetes Visual Study Guide",brand:"Kubernetes Study Kit",mark:"k8s",
search:"A visual study guide to Kubernetes for CKAD, CKA and KCNA preparation. Learners go from beginner to expert with step-by-step animations of every topic: control plane, pods, deployments, services, storage, scheduling, autoscaling, probes, RBAC, GitOps, etcd, operators and the pod network. They run a rolling-update simulator, browse a searchable kubectl and concept reference, and take practice tests. Similar to a Kubernetes course or certification prep.",
railTitle:"Kubernetes modules",
conceptsTitle:"Kubernetes objects and kubectl A–Z",
conceptsLede:"Every object, field and command from the modules with a YAML or kubectl example. Search by goal, for example <b>expose a deployment</b> or <b>restart pods</b>.",
practiceTitle:"Kubernetes practice test",
practiceLede:"Scenario questions in the style of KCNA, CKAD and CKA, plus interview favourites.",
domains:{arch:"Architecture",work:"Workloads",net:"Services & networking",cfg:"Config & storage",ops:"Scaling, security & troubleshooting"},
modules:[
{id:"overview",title:"Kubernetes: you describe the goal, it does the work",short:"Overview",
lede:"Kubernetes runs containers across a fleet of machines. You don't tell it <i>how</i> to deploy; you declare <i>what</i> you want (\"3 copies of this image, reachable on port 80\") and its controllers work non-stop to make reality match.",
blocks:[
{facts:[["~96%","of organizations use or evaluate Kubernetes (CNCF survey)"],["EKS · GKE · AKS","managed control planes on every cloud"],["9","modules with animated diagrams"],["38","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Declarative, not imperative","You submit desired state as YAML. Controllers continuously reconcile actual state toward it."],["Everything is an API object","Pods, Deployments, Services, Secrets… all live in the API server and are stored in etcd."],["Labels glue things together","Services, Deployments and policies find their pods by label selectors, not by name or IP."],["Pods are cattle, not pets","Pods get replaced, rescheduled and renumbered. Never depend on a pod's IP or name."],["Requests drive scheduling","The scheduler places pods using their CPU/memory requests. Limits cap usage at run time."],["Self-healing","Crashed containers restart, failed nodes' pods move, unhealthy pods leave the load balancer."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Practise locally",c:"accent",li:["<code>kind</code>, <code>minikube</code> or k3d: a cluster on your laptop","Docker Desktop also has a Kubernetes switch","Use <code>kubectl explain</code> to learn any field"]},{h:"Certification map",c:"teal",li:["KCNA: Beginner and Intermediate","CKAD: plus Scheduling, Security and Helm","CKA: plus Running a cluster and both node internals modules"]},{h:"Before this guide",c:"blue",p:"Know containers first: images, ports, volumes. See the Containers guide."}]}
]},

{id:"arch",title:"Cluster architecture: control plane and nodes",short:"Architecture",blurb:"API server, etcd, scheduler, controllers, kubelet.",
lede:"A cluster has a control plane (the brain) and worker nodes (the muscle). Every change flows through the API server, is stored in etcd, and is acted on by controllers and kubelets watching for changes.",
tags:["API server","etcd","scheduler","controller manager","kubelet"],
analogy:{icon:"✈️",t:"Think of an airport",p:"The control tower (control plane) keeps the flight plan (etcd) and assigns gates (scheduler). Ground crews at each gate (kubelets) do the physical work and radio back status. Nobody talks to the crews directly: everything goes through the tower (API server)."},
blocks:[
{fig:{t:"What happens when you run kubectl apply -f deployment.yaml",sub:"Follow one Deployment of 3 replicas",steps:["kubectl sends the Deployment to the API server, which authenticates you, checks RBAC and admission policies, and validates the object.","The API server stores it in etcd, the cluster's consistent key-value database. Nothing else talks to etcd.","The Deployment controller (in the controller manager) sees the new Deployment and creates a ReplicaSet, which creates 3 Pod objects with no node yet.","The scheduler sees unscheduled pods and picks a node for each, based on requests, affinity, taints and spread.","The kubelet on each chosen node sees its pod, asks the container runtime (containerd) to pull the image and start containers, then reports status back. kube-proxy / the CNI make it reachable."],
svg:S=>S.svg(820,350,
S.box(20,40,110,56,"kubectl","you / CI / GitOps","node-ghost","1")+
S.zone(160,20,360,310,"Control plane (managed by EKS/GKE/AKS)","zn-vio")+
S.box(190,50,150,60,"kube-apiserver","authn · RBAC · admission","node-acc","1 2 3 4 5")+
S.box(380,50,120,60,"etcd","cluster state","node-gold","2")+
S.box(190,170,150,60,"controller-manager","Deployment, ReplicaSet,\nNode, Job controllers…","node-vio","3")+
S.box(380,170,120,60,"scheduler","picks a node","node-vio","4")+
S.box(190,260,310,50,"cloud-controller-manager","load balancers, volumes, node lifecycle","node","")+
S.zone(560,20,240,150,"Worker node 1","zn-teal","5")+
S.box(580,50,200,40,"kubelet","node agent","node-teal","5")+S.box(580,100,95,50,"pod","app:v1","node-blue","5")+S.box(685,100,95,50,"pod","app:v1","node-blue","5")+
S.zone(560,190,240,140,"Worker node 2","zn-teal","5")+
S.box(580,220,200,40,"kubelet","+ containerd + kube-proxy","node-teal","5")+S.box(580,270,95,46,"pod","app:v1","node-blue","5")+
S.line([[130,68],[188,75]],"flow","1")+S.lab(160,52,"",1,1)+
S.line([[340,80],[378,80]],"flow flow-gold","2")+S.lab(360,64,"",2,2)+
S.line("M240,110 L240,168","flow flow-vio","3")+S.lab(226,140,"watch",3,3)+
S.line("M440,170 C440,140 330,130 320,112","flow flow-vio","4")+S.lab(425,157,"bind pod→node",4,4)+
S.line("M340,100 C400,160 500,150 578,78","flow flow-teal","5")+S.line("M340,104 C430,150 510,120 578,230","flow flow-teal","5")+S.lab(540,150,"watch: my pods",5,5),
"Kubectl to API server, stored in etcd, controllers create pods, scheduler assigns nodes, kubelets start containers")}},
{cards:[{h:"Control plane",c:"violet",li:["<b>kube-apiserver</b>: the only front door; REST API","<b>etcd</b>: source of truth; back it up (CKA!)","<b>scheduler</b>: assigns pods to nodes","<b>controller-manager</b>: reconcile loops"]},{h:"Every node",c:"teal",li:["<b>kubelet</b>: runs the node's pods, reports status","<b>container runtime</b>: containerd or CRI-O via CRI","<b>kube-proxy</b>: Service routing (iptables or nftables), or replaced by eBPF CNIs","<b>CNI plugin</b>: pod networking (VPC CNI, Calico, Cilium)"]},{h:"The reconcile loop",c:"accent",p:"Every controller runs the same loop forever: <i>observe</i> actual state → <i>compare</i> with desired → <i>act</i> to close the gap. Delete a pod by hand and the ReplicaSet simply creates another."}]},
{code:{t:"First commands",lang:"bash",src:"$ kubectl cluster-info\n$ kubectl get nodes -o wide              # nodes, versions, IPs\n$ kubectl get pods -A                    # every pod in every namespace\n$ kubectl api-resources                  # every object type the cluster knows\n$ kubectl explain deployment.spec.strategy   # built-in docs for any field\n$ kubectl config get-contexts            # which cluster am I talking to?\n$ kubectl config use-context prod-eks    # switch (careful!)"}}
],
remember:["Everything goes through the API server; only the API server talks to etcd.","Scheduler decides WHERE; kubelet makes it HAPPEN on the node.","Controllers reconcile desired vs actual state continuously."],
traps:["Running kubectl against the wrong context. Show the context in your prompt.","On managed services (EKS/GKE/AKS) you don't see or manage control-plane nodes."],
qc:[{q:"Which component decides which node a new pod runs on?",o:["kubelet","kube-scheduler","etcd","kube-proxy"],a:1,e:"The scheduler binds pods to nodes. The kubelet on that node then starts it."},{q:"You delete a pod that belongs to a Deployment. What happens?",o:["It's gone until you re-apply","The ReplicaSet controller notices fewer pods than desired and creates a replacement","The Deployment is deleted","The node restarts"],a:1,e:"Reconciliation: desired replicas = 3, actual = 2, so the controller creates one more."}]},

{id:"pods",title:"Pods: the smallest unit",short:"Pods",blurb:"Containers that share a network and volumes.",
lede:"Kubernetes doesn't run containers directly; it runs pods. A pod is one or more containers that always run together on the same node, share one IP address and can share volumes.",
tags:["pod","sidecar","init container","namespace"],
analogy:{icon:"🫛",t:"Peas in a pod",p:"Containers in a pod are peas in one pod: they travel together, share the same address, and can pass things to each other through a shared drawer (volume). Most pods hold just one pea."},
blocks:[
{fig:{t:"Inside a pod",sub:"An app container with a logging sidecar and an init container",steps:["Init containers run first, one at a time, to completion. Here one waits for the database and runs migrations.","Then the main containers start together. They share one network namespace: same IP, and they can reach each other on localhost.","They can share volumes. The app writes logs to an emptyDir volume; the sidecar ships them.","The pod gets one cluster IP from the CNI. When the pod is replaced, the new one gets a different IP, which is why we need Services."],
svg:S=>S.svg(820,300,
S.zone(40,30,740,250,"Pod: orders-7d9f  ·  IP 10.0.3.27  ·  node ip-10-0-3-5","zn-blue","2 4")+
S.box(70,70,170,70,"init: migrate","runs once,\nmust exit 0","node-gold","1")+
S.box(290,70,200,90,"app container","orders-api:1.4\nlistens :8080","node-acc","2 3")+
S.box(540,70,200,90,"sidecar","fluent-bit\nreads /logs","node-teal","2 3")+
S.box(290,200,450,50,"shared volume: emptyDir /logs","lives as long as the pod","node-vio","3")+
S.line([[240,105],[288,105]],"flow flow-gold","1")+S.lab(264,90,"then",1,1)+
S.line([[490,115],[538,115]],"flow","2")+S.lab(514,100,"localhost",2,2)+
S.line("M390,160 L390,198","flow flow-vio","3")+S.line("M640,198 L640,162","flow flow-vio","3")+
S.box(70,190,170,60,"Same network ns","one IP for all\ncontainers","node","2 4"),
"A pod with an init container, an app container and a sidecar sharing one IP and an emptyDir volume")}},
{code:{t:"A pod manifest (you'll usually wrap this in a Deployment)",lang:"yaml",src:"apiVersion: v1\nkind: Pod\nmetadata:\n  name: orders\n  namespace: shop\n  labels: { app: orders, tier: backend }   # how Services and Deployments find it\nspec:\n  initContainers:\n  - name: migrate\n    image: myorg/orders:1.4\n    command: [\"python\", \"manage.py\", \"migrate\"]\n  containers:\n  - name: app\n    image: myorg/orders:1.4\n    ports: [{ containerPort: 8080 }]\n    resources:\n      requests: { cpu: 250m, memory: 256Mi }   # used for scheduling\n      limits:   { memory: 512Mi }              # hard cap\n  - name: log-shipper\n    image: fluent/fluent-bit:3.1\n    volumeMounts: [{ name: logs, mountPath: /logs }]\n  volumes:\n  - name: logs\n    emptyDir: {}"}},
{cards:[{h:"Namespaces",c:"accent",p:"Virtual clusters inside a cluster: dev, staging, team-a. Names are unique per namespace; RBAC, quotas and network policies apply per namespace. Nodes and PVs are cluster-wide."},{h:"Multi-container patterns",c:"teal",li:["<b>Sidecar</b>: helper alongside the app (log shipper, proxy like Envoy/Istio)","<b>Ambassador</b>: proxy to the outside world","<b>Adapter</b>: reformat output (metrics)","<b>Init</b>: setup before the app starts"]},{h:"Pod phases",c:"blue",li:["Pending: accepted, not running yet (scheduling, pulling)","Running","Succeeded / Failed: all containers exited","Unknown: node not reporting"]}]}
],
remember:["Containers in a pod share IP and localhost, and can share volumes.","Init containers run to completion, in order, before the app starts.","Pods are ephemeral: use controllers (Deployment, StatefulSet, Job) to manage them."],
traps:["Putting several independent apps in one pod: they can't scale separately. One app per pod; sidecars only for helpers.","Bare pods (no controller) aren't recreated if their node dies."],
qc:[{q:"Two containers in the same pod need to talk. What address does one use to reach the other?",o:["The pod's DNS name","localhost and the port","A Service","The node IP"],a:1,e:"Containers in a pod share a network namespace, so localhost works."},{q:"Which container type must finish successfully before the app containers start?",o:["Sidecar","Init container","Ephemeral container","Ambassador"],a:1,e:"Init containers run sequentially to completion first."}]},

{id:"deploy",title:"Deployments, ReplicaSets and other controllers",short:"Deployments",blurb:"Scaling, rolling updates, rollbacks, StatefulSets, Jobs.",
lede:"A Deployment manages ReplicaSets, which manage pods. Changing the image creates a new ReplicaSet and gradually shifts pods to it: a rolling update with zero downtime, and one-command rollback.",
tags:["Deployment","ReplicaSet","rolling update","StatefulSet","DaemonSet","Job"],
analogy:{icon:"🔁",t:"Changing the tyres while driving",p:"A rolling update swaps a few pods at a time, making sure enough healthy ones are always serving, like replacing a car's tyres one by one without stopping the car."},
blocks:[
{widget:{t:"Rolling update simulator",sub:"Update a Deployment from v1 to v2. Tune maxSurge and maxUnavailable, then press Step to watch the controller.",
html:`<div class="wg-row"><label for="ruR">Replicas <b id="ruRv">4</b></label><input id="ruR" type="range" min="2" max="8" value="4"><label for="ruS">maxSurge <b id="ruSv">1</b></label><input id="ruS" type="range" min="0" max="4" value="1" style="width:120px"><label for="ruU">maxUnavailable <b id="ruUv">0</b></label><input id="ruU" type="range" min="0" max="4" value="0" style="width:120px"></div><div id="ruPods" style="display:flex;flex-wrap:wrap;gap:8px;min-height:64px"></div><div class="wg-row"><button class="btn" type="button" id="ruStep">Step ›</button><button class="btn ghost" type="button" id="ruAuto">▶ Auto</button><button class="btn ghost" type="button" id="ruReset">Reset</button><span id="ruStat" class="pill info"></span></div><div class="out" id="ruLog"></div>`,
init(root,{$}){let R,S,U,old,nw,t,timer=null,log=[];
const reset=()=>{R=+$("#ruR",root).value;S=+$("#ruS",root).value;U=+$("#ruU",root).value;$("#ruRv",root).textContent=R;$("#ruSv",root).textContent=S;$("#ruUv",root).textContent=U;old=R;nw=[];t=0;log=[S===0&&U===0?"maxSurge and maxUnavailable can't both be 0: the rollout could never make progress.":`Start: ${R} pods on v1. Rules: at most ${R+S} pods in total, at least ${R-U} available at all times.`];stop();draw();};
const step=()=>{if(S===0&&U===0)return;const ready=nw.filter(p=>p==="ready").length;if(old===0&&ready===R){log.push("Rollout complete: every pod runs v2.");stop();draw();return;}t++;let msg=[];
const becoming=nw.filter(p=>p==="new").length;nw=nw.map(p=>p==="new"?"ready":p);if(becoming)msg.push(`${becoming} new pod(s) passed readiness`);
const nReady=nw.filter(p=>p==="ready").length;let killed=0;while(old>0&&old-1+nReady>=R-U){old--;killed++;}if(killed)msg.push(`terminated ${killed} v1 pod(s)`);
let added=0;while(old+nw.length<R+S&&nw.length<R){nw.push("new");added++;}if(added)msg.push(`created ${added} v2 pod(s)`);
log.push(`Step ${t}: ${msg.join(", ")||"waiting"}. Available: ${old+nw.filter(p=>p==="ready").length}/${R}.`);draw();};
const draw=()=>{const pods=[...Array(old)].map(()=>`<div class="pill" style="padding:12px 14px;background:var(--blue-soft);color:var(--blue)">v1 ✓</div>`).concat(nw.map(p=>p==="ready"?`<div class="pill ok" style="padding:12px 14px">v2 ✓</div>`:`<div class="pill warn blink" style="padding:12px 14px">v2 starting</div>`));$("#ruPods",root).innerHTML=pods.join("");const av=old+nw.filter(p=>p==="ready").length;$("#ruStat",root).textContent=`total ${old+nw.length} · available ${av}/${R}`;$("#ruLog",root).innerHTML=log.slice(-6).join("<br>");};
const stop=()=>{clearInterval(timer);timer=null;$("#ruAuto",root).textContent="▶ Auto";};
$("#ruStep",root).addEventListener("click",()=>{stop();step();});$("#ruAuto",root).addEventListener("click",()=>{if(timer){stop();return;}timer=setInterval(step,1100);$("#ruAuto",root).textContent="❚❚ Pause";});$("#ruReset",root).addEventListener("click",reset);["#ruR","#ruS","#ruU"].forEach(id=>$(id,root).addEventListener("input",reset));reset();}}},
{fig:{t:"Deployment → ReplicaSets → Pods during a rollout",sub:"kubectl set image deploy/orders orders=orders:1.5",steps:["The Deployment owns ReplicaSets. Before the update, ReplicaSet orders-6b4 (v1.4) has 3 pods.","Changing the pod template (new image) creates a new ReplicaSet orders-9c1 (v1.5) and scales it up.","As new pods become Ready, the old ReplicaSet is scaled down, within maxSurge/maxUnavailable.","The old ReplicaSet is kept with 0 replicas: <code>kubectl rollout undo</code> just scales it back up."],
svg:S=>S.svg(820,270,
S.box(20,100,150,70,"Deployment","orders\nreplicas: 3","node-acc","1 2 3 4")+
S.box(250,30,170,60,"ReplicaSet 6b4","image 1.4 · 3 → 0","node-blue","1 3 4")+
S.box(250,170,170,60,"ReplicaSet 9c1","image 1.5 · 0 → 3","node-teal","2 3")+
[0,1,2].map(i=>S.box(470+i*110,30,95,56,"pod 1.4",i<2?"terminating":"Ready","node-blue","1 3")).join("")+
[0,1,2].map(i=>S.box(470+i*110,170,95,56,"pod 1.5",i===2?"starting":"Ready","node-teal","2 3")).join("")+
S.line("M170,120 C210,120 210,60 248,60","flow flow-blue","1")+S.line("M170,150 C210,150 210,200 248,200","flow flow-teal","2")+
S.line([[420,60],[468,58]],"flow flow-blue","1")+S.line([[420,200],[468,198]],"flow flow-teal","2")+
S.raw(S.txt(640,128,"kubectl rollout undo deploy/orders  →  6b4 scales back to 3","t-s t-mono"),"4")+
S.lab(210,92,"owns",1)+S.lab(445,110,"old shrinks as new becomes Ready",3,3),
"A Deployment owning an old ReplicaSet scaling down and a new ReplicaSet scaling up")}},
{table:{head:["Controller","Use it for","Example"],rows:[["Deployment","Stateless apps, rolling updates","Web/API servers"],["StatefulSet","Stable names (db-0, db-1), ordered start, a volume per pod","Databases, Kafka, ZooKeeper"],["DaemonSet","Exactly one pod per node","Log shippers, node exporters, CNI agents"],["Job","Run to completion, with retries","Migrations, batch processing"],["CronJob","Jobs on a schedule","Nightly reports, cleanups"]]}},
{code:{t:"Deployment essentials",lang:"bash",src:"$ kubectl create deployment orders --image=myorg/orders:1.4 --replicas=3 \\\n    --dry-run=client -o yaml > deploy.yaml   # generate YAML (exam trick!)\n$ kubectl apply -f deploy.yaml\n$ kubectl scale deploy/orders --replicas=5\n$ kubectl set image deploy/orders orders=myorg/orders:1.5   # container name = new image\n$ kubectl rollout status deploy/orders\n$ kubectl rollout history deploy/orders\n$ kubectl rollout undo deploy/orders               # back to the previous version\n$ kubectl rollout restart deploy/orders            # recreate pods (e.g. new Secret)"}}
],
remember:["Deployment → ReplicaSet → Pods. A template change creates a new ReplicaSet.","maxSurge = extra pods allowed; maxUnavailable = pods allowed to be missing.","StatefulSet for stable identity and per-pod storage; DaemonSet for one per node."],
traps:["Without readiness probes, \"Ready\" happens instantly and a broken version rolls out fully.","Strategy Recreate kills all old pods first: downtime."],
qc:[{q:"replicas: 4, maxSurge: 1, maxUnavailable: 0. What is guaranteed during the rollout?",o:["At most 4 pods exist","At least 4 pods are available, and never more than 5 exist","Pods are replaced all at once","Only 1 pod runs"],a:1,e:"maxUnavailable 0 keeps all 4 available; maxSurge 1 allows one extra pod above 4."},{q:"Which controller fits a log collector that must run on every node, including new ones?",o:["Deployment with replicas = node count","DaemonSet","StatefulSet","CronJob"],a:1,e:"A DaemonSet schedules one pod per (matching) node automatically, including nodes added later."}]},

{id:"svc",title:"Services and cluster networking",short:"Services",blurb:"Stable virtual IPs, label selectors, DNS, Service types.",
lede:"Pods come and go with new IPs. A Service gives a set of pods (chosen by label) one stable name and virtual IP, and load-balances across whichever of them are Ready.",
tags:["ClusterIP","NodePort","LoadBalancer","DNS","EndpointSlice"],
analogy:{icon:"☎️",t:"A company switchboard number",p:"Customers call one number (the Service). The switchboard forwards each call to whoever is on shift and available (Ready pods with matching labels). Staff change; the number never does."},
blocks:[
{fig:{t:"How a Service finds and balances pods",sub:"Service orders selecting app=orders",steps:["The Service has a selector app=orders and a stable ClusterIP (10.96.40.12) and DNS name orders.shop.svc.cluster.local.","The EndpointSlice controller keeps a list of IPs of pods that match the selector AND are Ready.","A client pod calls http://orders. CoreDNS resolves it to the ClusterIP.","kube-proxy (iptables/IPVS) or an eBPF CNI on the node rewrites the ClusterIP to one of the endpoint pod IPs.","A pod failing its readiness probe is removed from the endpoints and gets no traffic. A pod with a different label (app=payments) is never selected."],
svg:S=>S.svg(820,320,
S.box(20,120,120,60,"client pod","curl http://orders","node-ghost","3 4")+
S.box(180,30,150,54,"CoreDNS","orders → 10.96.40.12","node-vio","3")+
S.box(200,120,170,70,"Service: orders","ClusterIP 10.96.40.12\nselector app=orders","node-acc","1 3 4")+
S.box(200,240,170,50,"EndpointSlice","10.0.3.27, 10.0.5.9","node-gold","2")+
S.box(420,120,110,60,"kube-proxy","iptables / eBPF","node","4")+
S.box(600,30,190,50,"pod app=orders","10.0.3.27 · Ready","node-teal","2 4")+
S.box(600,100,190,50,"pod app=orders","10.0.5.9 · Ready","node-teal","2 4")+
S.box(600,170,190,50,"pod app=orders","10.0.4.3 · NOT ready","node-red","5")+
S.box(600,240,190,50,"pod app=payments","not selected","node-ghost","5")+
S.line("M80,120 C80,60 120,57 178,57","flow flow-vio","3")+S.lab(110,70,"DNS",3,3)+
S.line([[140,150],[198,155]],"flow","3")+S.line([[370,150],[418,150]],"flow","4")+S.lab(394,134,"",4,4)+
S.line("M530,140 C560,140 570,60 598,55","flow flow-teal","4")+S.line("M530,150 C560,150 570,125 598,125","flow flow-teal","4")+
S.line("M285,190 L285,238","flow flow-gold","2")+S.lab(285,214,"watches labels + readiness",2,2)+
S.line("M530,160 C560,170 570,195 598,195","flow flow-red","5")+S.lab(560,226,"✕ excluded",5,5)+
S.pk("M140,150 L198,155 L370,150 L418,150 L530,140 C560,140 570,60 598,55",2.4,"pkt","4"),
"A Service resolves through CoreDNS to a ClusterIP and kube-proxy forwards to Ready pods matched by label")}},
{table:{head:["Service type","Reachable from","Typical use"],rows:[["ClusterIP (default)","Inside the cluster only","Internal APIs, databases"],["NodePort","Every node's IP on a port 30000–32767","Bare-metal, quick tests"],["LoadBalancer","A cloud load balancer (e.g. AWS NLB) → nodes/pods","Exposing a TCP/UDP service publicly"],["ExternalName","DNS CNAME to an outside name","Pointing at RDS or a SaaS endpoint"],["Headless (clusterIP: None)","DNS returns each pod IP","StatefulSets (db-0.db.ns.svc)"]]}},
{code:{t:"A Service and DNS in practice",lang:"yaml",src:"apiVersion: v1\nkind: Service\nmetadata: { name: orders, namespace: shop }\nspec:\n  type: ClusterIP\n  selector: { app: orders }        # must match the pod labels exactly\n  ports:\n  - port: 80                       # the Service's port\n    targetPort: 8080               # the container's port\n---\n# From any pod:  http://orders            (same namespace)\n#                http://orders.shop       (other namespace)\n#                orders.shop.svc.cluster.local  (fully qualified)",note:"Debug: <code>kubectl get endpointslices -l kubernetes.io/service-name=orders</code>. Empty list = selector doesn't match or no pod is Ready."}},
{cards:[{h:"Pod networking rules",c:"blue",li:["Every pod gets its own IP","Pods talk to all pods without NAT (by default)","The CNI plugin implements it: AWS VPC CNI gives pods real VPC IPs; Calico/Cilium use overlays or routing"]},{h:"Restrict traffic",c:"red",p:"By default every pod can reach every pod. NetworkPolicies (see “Security, RBAC and delivery”) add firewall rules by label and namespace, if your CNI supports them."}]}
],
remember:["Service = stable name + virtual IP + load balancing over Ready pods matched by labels.","port is the Service's port; targetPort is the container's port.","DNS: service.namespace.svc.cluster.local."],
traps:["A typo in the selector or labels = a Service with no endpoints and \"connection refused\".","One LoadBalancer Service per app gets expensive. Use an Ingress or the Gateway API instead."],
qc:[{q:"A Service returns connection errors and its EndpointSlice is empty. Most likely cause?",o:["CoreDNS is down","The selector doesn't match the pods' labels, or no pods are Ready","The Service type is wrong","etcd is full"],a:1,e:"Endpoints only include Ready pods whose labels match the selector."},{q:"From namespace web, how do you reach Service db in namespace data?",o:["http://db","http://db.data","http://data.db","Only by ClusterIP"],a:1,e:"Short names resolve within your own namespace. Add the namespace (db.data) to cross namespaces."}]},

{id:"ingress",title:"Ingress and the Gateway API",short:"Ingress",blurb:"HTTP routing by host and path behind one load balancer.",
lede:"An Ingress (or its successor, the Gateway API) routes external HTTP(S) traffic to Services by hostname and path, handling TLS, so dozens of apps can share one load balancer.",
tags:["Ingress","IngressClass","Gateway API","TLS","cert-manager"],
analogy:{icon:"🛎️",t:"A hotel reception desk",p:"One entrance (load balancer) for everyone. The receptionist (Ingress controller) reads the booking (host and path) and sends each guest to the right room (Service)."},
blocks:[
{fig:{t:"One load balancer, many apps",sub:"shop.example.com/ and /api, plus admin.example.com",steps:["DNS points shop.example.com and admin.example.com at one cloud load balancer created for the Ingress controller (e.g. AWS ALB via the Load Balancer Controller, or NGINX behind an NLB).","TLS is terminated with a certificate (from ACM, or cert-manager + Let's Encrypt stored as a Secret).","The controller reads Ingress rules: host shop.example.com, path /api → Service api; path / → Service web.","Host admin.example.com → Service admin. Each Service then balances across its Ready pods."],
svg:S=>S.svg(820,290,
S.box(20,110,120,60,"Users","HTTPS","node-ghost","1")+
S.box(180,110,140,60,"Load balancer","one public IP / DNS","node-vio","1 2")+
S.box(360,100,170,80,"Ingress controller","ALB / NGINX / Traefik\nTLS: *.example.com","node-acc","2 3 4")+
S.box(580,30,110,50,"svc: web","","node-blue","3")+S.box(580,120,110,50,"svc: api","","node-blue","3")+S.box(580,210,110,50,"svc: admin","","node-blue","4")+
S.box(720,30,80,50,"pods","","node-teal","3")+S.box(720,120,80,50,"pods","","node-teal","3")+S.box(720,210,80,50,"pods","","node-teal","4")+
S.line([[140,140],[178,140]],"flow","1")+S.line([[320,140],[358,140]],"flow","2")+
S.line("M530,125 C555,110 555,60 578,55","flow flow-blue","3")+S.lab(552,82,"shop/",3)+
S.line([[530,145],[578,145]],"flow flow-blue","3")+S.lab(555,160,"shop/api",3)+
S.line("M530,165 C555,190 555,230 578,235","flow flow-blue","4")+S.lab(552,212,"admin.*",4,4)+
[55,145,235].map(y=>S.line([[690,y],[718,y]],"flow flow-teal")).join("")+
S.lab(160,96,"",1,1)+S.lab(340,96,"TLS",2,2)+S.lab(445,206,"rules",3,3),
"Users reach one load balancer; the Ingress controller routes by host and path to web, api and admin Services")}},
{code:{t:"An Ingress with TLS and path routing",lang:"yaml",src:"apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: shop\n  annotations:\n    cert-manager.io/cluster-issuer: letsencrypt   # auto TLS certificates\nspec:\n  ingressClassName: nginx            # which controller handles it\n  tls:\n  - hosts: [shop.example.com]\n    secretName: shop-tls\n  rules:\n  - host: shop.example.com\n    http:\n      paths:\n      - path: /api\n        pathType: Prefix\n        backend: { service: { name: api, port: { number: 80 } } }\n      - path: /\n        pathType: Prefix\n        backend: { service: { name: web, port: { number: 80 } } }",note:"An Ingress does nothing without an <b>Ingress controller</b> installed in the cluster. The best-known one, <code>ingress-nginx</code>, was retired in March 2026. For something new, take a maintained controller (such as Traefik or your cloud's own) or the Gateway API, and change <code>ingressClassName</code> to match."}},
{cards:[{h:"Gateway API",c:"teal",p:"The newer, more expressive standard: GatewayClass (infrastructure), Gateway (listeners, owned by the platform team) and HTTPRoute (owned by app teams). Supports header matching, traffic splitting and more protocols."},{h:"Service mesh",c:"violet",p:"Istio, Linkerd or Cilium add mTLS between pods, retries, canary splits and rich telemetry via sidecars or eBPF. Powerful but adds complexity: adopt when you need it."}]}
],
remember:["Ingress = HTTP routing rules; Ingress controller = the software that enforces them.","Host and path routing let many Services share one load balancer.","The Ingress API is <b>frozen</b>: it stays, but gets nothing new. The Gateway API is its successor, with clearer roles."],
traps:["Creating an Ingress with no controller installed: nothing happens.","pathType Exact vs Prefix: /api with Exact won't match /api/orders."],
qc:[{q:"You created an Ingress but no load balancer or routing appears. What's missing?",o:["A NodePort","An Ingress controller (and possibly the right ingressClassName)","A StatefulSet","A ConfigMap"],a:1,e:"Ingress objects are only rules. A controller such as NGINX or the AWS Load Balancer Controller implements them."},{q:"Why use an Ingress instead of a LoadBalancer Service for each of 20 web apps?",o:["Ingress is required for TLS","One shared load balancer with host/path routing is cheaper and simpler than 20","LoadBalancer Services can't do HTTP","Ingress is faster for UDP"],a:1,e:"Each LoadBalancer Service usually creates its own cloud LB. Ingress consolidates HTTP routing."}]},

{id:"config",title:"Configuration, secrets and storage",short:"Config & storage",blurb:"ConfigMaps, Secrets, PV, PVC and StorageClass.",
lede:"Keep images generic: inject configuration with ConfigMaps and Secrets. For data that must outlive pods, claim storage with a PersistentVolumeClaim and let a StorageClass provision a disk on demand.",
tags:["ConfigMap","Secret","PVC","PV","StorageClass","CSI"],
analogy:{icon:"🅿️",t:"Booking a parking space",p:"A pod doesn't build its own garage. It fills in a request form (PVC: \"20 GiB, fast\"). The parking operator (StorageClass + CSI driver) finds or creates a space (PV, e.g. an EBS volume) and reserves it for that request."},
blocks:[
{fig:{t:"Dynamic storage provisioning",sub:"A Postgres StatefulSet asking for 20 GiB",steps:["The pod (via a StatefulSet volumeClaimTemplate) references a PersistentVolumeClaim: 20Gi, ReadWriteOnce, storageClassName gp3.","The StorageClass names a CSI driver (e.g. ebs.csi.aws.com) and parameters (type gp3, encrypted).","The CSI driver creates a real disk in the cloud (an EBS volume) and a PersistentVolume object representing it.","The PV is bound to the PVC, and the volume is attached to the node and mounted into the container at /var/lib/postgresql/data.","If the pod moves, the volume follows it (in the same AZ for EBS). reclaimPolicy decides whether deleting the PVC deletes the disk."],
svg:S=>S.svg(820,300,
S.box(20,40,160,60,"Pod: db-0","mounts /var/lib/pg","node-acc","1 4")+
S.box(230,40,170,60,"PVC: data-db-0","20Gi · RWO · gp3","node-gold","1 4")+
S.box(450,40,150,60,"StorageClass gp3","provisioner:\nebs.csi.aws.com","node-vio","2")+
S.box(650,40,150,60,"CSI driver","controller","node","3")+
S.box(450,180,150,60,"PV pvc-7f3a","20Gi · Bound","node-teal","3 4")+
S.box(650,180,150,60,"EBS volume","vol-0abc · us-east-1a","node-blue","3 5")+
S.line([[180,70],[228,70]],"flow","1")+S.line([[400,70],[448,70]],"flow flow-vio","2")+S.line([[600,70],[648,70]],"flow flow-vio","3")+
S.line("M725,100 L725,178","flow flow-blue","3")+S.lab(745,140,"creates",3,3)+
S.line([[648,210],[602,210]],"flow flow-teal","3")+
S.line("M450,200 C350,200 320,140 315,102","flow flow-teal","4")+S.lab(360,170,"bind",4,4)+
S.line("M650,230 C400,280 120,260 100,102","wire","5")+S.lab(380,262,"attached to the node, mounted in the pod",5,5)+
S.lab(204,56,"",1,1)+S.lab(424,56,"",2,2),
"Pod references a PVC, the StorageClass's CSI driver creates an EBS volume and PV, which binds to the PVC")}},
{code:{t:"ConfigMap and Secret, consumed two ways",lang:"yaml",src:"apiVersion: v1\nkind: ConfigMap\nmetadata: { name: orders-config }\ndata:\n  LOG_LEVEL: info\n  app.yaml: |\n    featureFlags: { newCheckout: true }\n---\napiVersion: v1\nkind: Secret\nmetadata: { name: orders-db }\ntype: Opaque\nstringData: { DB_PASSWORD: change-me }   # stored base64, NOT encrypted by default\n---\n# in the Deployment's container spec:\nenvFrom:\n- configMapRef: { name: orders-config }      # every key → env var\nenv:\n- name: DB_PASSWORD\n  valueFrom: { secretKeyRef: { name: orders-db, key: DB_PASSWORD } }\nvolumeMounts:\n- { name: cfg, mountPath: /etc/orders }      # files update live; env vars don't\nvolumes:\n- name: cfg\n  configMap: { name: orders-config }"}},
{cards:[{h:"Secrets, honestly",c:"red",li:["base64 is encoding, not encryption","Enable encryption at rest (KMS) for etcd","Limit who can get/list Secrets with RBAC","Better: External Secrets Operator or Secrets Store CSI with AWS Secrets Manager / Vault"]},{h:"Access modes",c:"blue",li:["RWO: one node read-write (EBS)","RWX: many nodes (EFS, NFS)","ROX: many nodes read-only","RWOP: exactly one pod"]},{h:"Ephemeral options",c:"teal",li:["emptyDir: scratch space for the pod's life","configMap / secret volumes","projected: combine several sources"]}]}
],
remember:["ConfigMap = non-secret config; Secret = sensitive values (base64, encrypt etcd).","PVC = request; PV = actual storage; StorageClass = how to create it.","Env vars from ConfigMaps don't update in running pods; mounted files do."],
traps:["Committing Secret YAML to git: anyone can base64-decode it. Use sealed or external secrets.","EBS volumes are AZ-bound: a pod with an EBS PVC can't move to another AZ."],
qc:[{q:"A PVC stays Pending forever. Which is a likely cause?",o:["The pod has no labels","No StorageClass/provisioner can satisfy it (wrong class name, no default class, or no CSI driver)","The Service type is ClusterIP","The image is too large"],a:1,e:"Dynamic provisioning needs a matching StorageClass with a working CSI driver."},{q:"You updated a ConfigMap used via envFrom, but pods still see old values. Why?",o:["ConfigMaps are read-only","Environment variables are read only when the container starts; restart the pods (kubectl rollout restart)","You need a Secret instead","etcd hasn't synced"],a:1,e:"Env vars are fixed at container start. Mounted ConfigMap files update after a short delay."}]},

{id:"scale",title:"Scheduling, resources and autoscaling",short:"Scaling",blurb:"Requests and limits, HPA, cluster autoscaling, affinity, taints.",
lede:"Kubernetes schedules by resource requests, enforces limits at run time, and scales at two levels: more pods (HPA) and more nodes (Cluster Autoscaler or Karpenter).",
tags:["requests","limits","HPA","Karpenter","taints","affinity"],
analogy:{icon:"🧳",t:"Packing suitcases",p:"Requests are the space each item reserves in the suitcase (node); the scheduler packs by reservations, not by actual size. Limits are the maximum an item can expand to. When suitcases are full, you buy another (node autoscaling)."},
blocks:[
{fig:{t:"Two-level autoscaling under load",sub:"Black Friday traffic on the orders Deployment",steps:["metrics-server reports pod CPU. The HorizontalPodAutoscaler targets 60% average CPU utilization (measured against requests).","Utilization reaches 90%, so the HPA raises the Deployment's replicas: desired = ceil(current × 90 / 60), here ceil(3 × 1.5) = 5.","New pods can't fit on existing nodes and stay Pending (insufficient cpu).","Karpenter (or Cluster Autoscaler) sees Pending pods and launches right-sized nodes, often Spot, within about a minute.","The scheduler places the pending pods on the new nodes. When load drops, the HPA scales in and empty nodes are consolidated away."],
svg:S=>S.svg(820,310,
S.box(20,40,150,56,"metrics-server","pod CPU usage","node","1")+
S.box(220,40,170,56,"HPA","target 60% CPU\nmin 3 · max 30","node-acc","1 2")+
S.box(440,40,170,56,"Deployment orders","replicas 3 → 5","node-blue","2")+
S.zone(20,140,380,150,"Existing nodes (full)","zn-gray","3")+
[0,1,2].map(i=>S.box(40+i*120,170,105,40,"pod ✓","","node-teal","3")).join("")+
S.box(40,230,340,40,"pods Pending: Insufficient cpu","","node-red","3 4")+
S.box(450,150,160,56,"Karpenter","or Cluster Autoscaler","node-vio","4")+
S.zone(650,140,150,150,"New node (Spot)","zn-teal","4 5")+
S.box(665,170,120,40,"pod ✓","","node-teal","5")+S.box(665,225,120,40,"pod ✓","","node-teal","5")+
S.line([[170,68],[218,68]],"flow","1")+S.line([[390,68],[438,68]],"flow","2")+S.lab(414,54,"scale",2,2)+
S.line("M460,98 C430,130 425,190 384,236","flow flow-red","3")+
S.line("M380,250 C420,250 440,200 448,185","flow flow-vio","4")+S.lab(475,224,"sees Pending",4,4)+
S.line([[610,178],[648,178]],"flow flow-vio","4")+S.lab(630,164,"launch",4)+
S.line("M380,260 C520,300 640,280 663,245","flow flow-teal","5")+S.lab(520,288,"scheduler places pods",5,5)+
S.lab(195,54,"",1,1),
"HPA scales pods based on CPU; pending pods trigger Karpenter to add nodes; the scheduler places them")}},
{table:{head:["Setting","Effect","If you get it wrong"],rows:[["<b>requests.cpu / memory</b>","Reserved capacity; scheduler uses it; HPA % is relative to it","Too low: overpacked nodes. Too high: wasted money"],["<b>limits.memory</b>","Hard cap","Exceed it → OOMKilled (exit 137)"],["<b>limits.cpu</b>","Throttles above the cap","Latency spikes; many teams set only CPU requests"],["<b>QoS class</b>","Guaranteed (req = lim) › Burstable › BestEffort","BestEffort pods are evicted first under pressure"]]}},
{cards:[{h:"Placement controls",c:"blue",li:["<b>nodeSelector</b>: simple label match (disktype=ssd)","<b>node affinity</b>: required / preferred rules","<b>pod anti-affinity</b> or <b>topologySpreadConstraints</b>: spread replicas across AZs/nodes","<b>taints + tolerations</b>: keep pods OFF nodes unless they tolerate (GPU nodes)"]},{h:"Other scalers",c:"violet",li:["<b>VPA</b>: recommends/adjusts requests","<b>KEDA</b>: scale on queue depth, Kafka lag, cron, even to zero","<b>PodDisruptionBudget</b>: keep N pods up during node drains"]}]},
{code:{t:"Requests, limits and an HPA",lang:"yaml",src:"# container resources\nresources:\n  requests: { cpu: 500m, memory: 512Mi }   # 500m = half a CPU core\n  limits:   { memory: 512Mi }\n---\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata: { name: orders }\nspec:\n  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: orders }\n  minReplicas: 3\n  maxReplicas: 30\n  metrics:\n  - type: Resource\n    resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }",note:"Quick version: <code>kubectl autoscale deploy orders --cpu-percent=60 --min=3 --max=30</code>"}}
],
remember:["Scheduler uses requests; kernel enforces limits.","HPA adds pods; Cluster Autoscaler/Karpenter adds nodes when pods are Pending.","Spread replicas across zones with topologySpreadConstraints."],
traps:["An HPA on CPU with no CPU requests set can't compute utilization.","Memory limit too tight → OOMKilled restarts that look like random crashes."],
qc:[{q:"Pods are stuck Pending with \"0/5 nodes available: insufficient cpu\". What scales the cluster?",o:["HPA","Cluster Autoscaler or Karpenter","VPA","kube-proxy"],a:1,e:"Node autoscalers react to unschedulable pods by adding nodes. The HPA only changes replica counts."},{q:"You want GPU nodes to run only GPU workloads. What's the standard mechanism?",o:["Pod anti-affinity","Taint the GPU nodes and add a matching toleration to GPU pods","A NetworkPolicy","A LimitRange"],a:1,e:"Taints repel pods; only pods with a matching toleration can schedule there (usually combined with node affinity)."}]},

{id:"health",title:"Health checks, observability and troubleshooting",short:"Health & debugging",blurb:"Probes, pod states, logs, events and a debugging flow.",
lede:"Probes tell Kubernetes when to restart a container and when to send it traffic. When things go wrong, a fixed order of kubectl commands finds the cause quickly.",
tags:["liveness","readiness","startup","CrashLoopBackOff","events"],
analogy:{icon:"🩺",t:"A nurse's checks",p:"Liveness asks \"is the patient alive?\" (if not, resuscitate: restart). Readiness asks \"can they see visitors?\" (if not, keep visitors away: no traffic). Startup gives a slow patient time to wake up before the other checks begin."},
blocks:[
{table:{head:["Probe","Question","On failure"],rows:[["<b>startupProbe</b>","Has the app finished starting?","Keeps liveness/readiness paused; eventually restarts"],["<b>livenessProbe</b>","Is it stuck or dead?","Container restarted"],["<b>readinessProbe</b>","Can it serve traffic right now?","Removed from Service endpoints (no restart)"]]}},
{fig:{t:"The debugging flow",sub:"Start at the top and stop when you find the cause",steps:["<code>kubectl get pods</code>: read STATUS and RESTARTS. Pending, ImagePullBackOff, CrashLoopBackOff and OOMKilled each point somewhere different.","<code>kubectl describe pod</code>: the Events at the bottom explain scheduling failures, image pull errors, failed probes and OOM kills.","<code>kubectl logs pod</code> (add <code>--previous</code> for the crashed attempt): the application's own error.","<code>kubectl get endpointslices</code> / <code>describe svc</code>: is traffic reaching Ready pods? Then check Ingress and NetworkPolicies.","<code>kubectl exec</code> or <code>kubectl debug</code> to test from inside, and <code>kubectl get events -A --sort-by=.lastTimestamp</code> for the cluster view."],
svg:S=>{let o="";const R=[["get pods","STATUS · RESTARTS","node-acc"],["describe pod","Events","node-gold"],["logs --previous","app errors","node-blue"],["endpoints / svc","traffic path","node-vio"],["exec / debug","test inside","node-teal"]];
R.forEach((r,i)=>{const x=20+i*160;o+=S.box(x,40,140,60,r[0],r[1],r[2],String(i+1),{mono:false});if(i<4)o+=S.line([[x+140,70],[x+158,70]],"flow",String(i+2));});
const T=[["Pending","→ describe: resources, taints, PVC",1],["ImagePullBackOff","→ describe: tag typo, registry auth",2],["CrashLoopBackOff","→ logs --previous: app error, bad config",3],["OOMKilled","→ raise memory limit / fix leak",2],["Running, no traffic","→ readiness, selector, endpoints",4]];
T.forEach((t,i)=>{o+=S.raw(S.box(20+i*160,140,140,70,t[0],t[1].replace("→ ","").replace(": ",":\n"),"node",""),String(t[2]));});
o+=S.txt(410,250,"Exit code 137 = killed (often OOM) · 1 = app error · 143 = SIGTERM","t-s t-mut");
return S.svg(820,270,o,"Debugging flow: get pods, describe, logs, endpoints, exec, with common statuses and causes");}}},
{code:{t:"Probes on a real container",lang:"yaml",src:"startupProbe:\n  httpGet: { path: /health, port: 8080 }\n  failureThreshold: 30          # up to 30 × 5s = 150s to start\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: { path: /health, port: 8080 }   # cheap: is the process OK?\n  periodSeconds: 10\nreadinessProbe:\n  httpGet: { path: /ready, port: 8080 }    # can it reach its dependencies?\n  periodSeconds: 5\nlifecycle:\n  preStop: { exec: { command: [\"sleep\", \"5\"] } }   # let LB drain before SIGTERM"}},
{cards:[{h:"Observability stack",c:"teal",li:["Metrics: Prometheus + Grafana (or CloudWatch Container Insights)","Logs: stdout → Fluent Bit → OpenSearch/Loki/CloudWatch","Traces: OpenTelemetry → Jaeger/X-Ray/Tempo","<code>kubectl top pods</code> needs metrics-server"]},{h:"Graceful shutdown",c:"accent",p:"On delete, the pod is removed from endpoints and gets SIGTERM, then SIGKILL after terminationGracePeriodSeconds (30 s). Handle SIGTERM: finish requests, close connections."}]}
],
remember:["Readiness failure = no traffic. Liveness failure = restart.","Events in <code>kubectl describe</code> explain most Pending/ImagePull problems.","<code>kubectl logs --previous</code> shows why the last container crashed."],
traps:["A liveness probe that checks the database: when the DB blips, every pod restarts at once.","Missing startupProbe on slow apps: liveness kills them before they finish booting."],
qc:[{q:"A pod is Running but receives no traffic, and its readiness probe fails. What does Kubernetes do?",o:["Restarts it","Keeps it out of Service endpoints until the probe passes","Deletes the node","Scales the Deployment to 0"],a:1,e:"Readiness controls traffic only. Liveness controls restarts."},{q:"A pod shows CrashLoopBackOff. Which command most directly shows why the app crashed?",o:["kubectl get nodes","kubectl logs &lt;pod> --previous","kubectl get svc","kubectl top nodes"],a:1,e:"--previous shows logs from the last terminated container, where the crash happened."}]},

{id:"security",title:"Security, RBAC and delivery",short:"Security & GitOps",blurb:"RBAC, ServiceAccounts, NetworkPolicy, Pod Security, Helm, GitOps.",
lede:"Lock down who can do what (RBAC), what pods can reach (NetworkPolicy) and what pods may do (Pod Security). Then deliver changes reproducibly with Helm or Kustomize, through GitOps.",
tags:["RBAC","ServiceAccount","NetworkPolicy","Pod Security","Helm","Argo CD"],
analogy:{icon:"🛡️",t:"Badges, doors and house rules",p:"RBAC is the badge system (who may open which doors), NetworkPolicy is the walls between rooms (who can talk to whom), and Pod Security is the house rules (no running as root, no host access)."},
blocks:[
{fig:{t:"How RBAC grants permissions",sub:"Letting a CI pipeline deploy to one namespace only",steps:["A subject makes the request: a user, a group, or a ServiceAccount (identity for pods and automation).","A Role lists allowed verbs on resources in one namespace (get, list, create, update, patch on deployments). A ClusterRole is the cluster-wide version.","A RoleBinding connects the subject to the Role in that namespace.","The API server allows the request only if some binding grants it. Everything else is denied: RBAC is allow-only, there are no deny rules.","On EKS, a pod's ServiceAccount can also map to an AWS IAM role (IRSA / Pod Identity) to reach S3, DynamoDB and so on."],
svg:S=>S.svg(820,280,
S.box(20,60,170,60,"ServiceAccount","ci-deployer (ns: shop)","node-blue","1 3")+
S.box(300,60,200,60,"RoleBinding","ci-deployer-binding","node-gold","3")+
S.box(600,40,200,100,"Role: deployer","ns: shop\ndeployments: get, list,\ncreate, update, patch","node-acc","2")+
S.box(300,180,200,60,"kube-apiserver","RBAC authorizer","node-vio","4")+
S.box(600,180,200,60,"AWS IAM role","via IRSA / Pod Identity","node-teal","5")+
S.box(20,180,170,60,"✕ delete secrets","✕ other namespaces","node-red","4")+
S.line([[190,90],[298,90]],"flow flow-gold","3")+S.line([[500,90],[598,90]],"flow flow-gold","3")+
S.line("M150,120 C170,165 230,195 298,200","flow","4")+S.lab(245,170,"request",4,4)+
S.line("M300,225 C250,240 230,225 192,220","flow flow-red","4")+
S.line("M190,110 C300,165 500,130 598,195","wire","5")+S.lab(560,160,"annotated",5,5)+
S.lab(244,76,"subject",1,1)+S.lab(550,76,"roleRef",2,2),
"A ServiceAccount bound by a RoleBinding to a namespaced Role; the API server allows only granted verbs")}},
{code:{t:"Default-deny, then allow just what's needed (NetworkPolicy)",lang:"yaml",src:"apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: default-deny, namespace: shop }\nspec:\n  podSelector: {}                 # every pod in the namespace\n  policyTypes: [Ingress]          # no rules = deny all inbound\n---\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: db-from-api, namespace: shop }\nspec:\n  podSelector: { matchLabels: { app: postgres } }\n  ingress:\n  - from: [{ podSelector: { matchLabels: { app: orders } } }]\n    ports: [{ port: 5432 }]",note:"Needs a CNI that enforces policies (Calico, Cilium, or VPC CNI with network policy enabled)."}},
{cards:[{h:"Pod hardening",c:"red",li:["Pod Security Admission: label namespaces <code>restricted</code>","<code>runAsNonRoot: true</code>, <code>readOnlyRootFilesystem: true</code>","<code>allowPrivilegeEscalation: false</code>, drop ALL capabilities","Policy engines: Kyverno / OPA Gatekeeper"]},{h:"Helm & Kustomize",c:"accent",li:["<b>Helm</b>: charts = templated YAML + values.yaml, versioned releases, <code>helm upgrade --install</code>, rollback","<b>Kustomize</b>: base + overlays (dev/prod) patching plain YAML; built into kubectl -k"]},{h:"GitOps",c:"teal",p:"Git is the source of truth. Argo CD or Flux in the cluster continuously syncs manifests from the repo and reverts manual drift. Deploy = merge a pull request."}]}
],
remember:["RBAC: (Cluster)Role = permissions, (Cluster)RoleBinding = who gets them. Allow-only.","Pods use ServiceAccounts; map them to cloud IAM roles instead of storing keys.","NetworkPolicies are additive allows; start with a default deny."],
traps:["Giving CI cluster-admin \"to make it work\".","NetworkPolicies silently do nothing if your CNI doesn't enforce them."],
qc:[{q:"A CI ServiceAccount must update Deployments only in namespace shop. What do you create?",o:["ClusterRole + ClusterRoleBinding","Role in shop + RoleBinding in shop","A NetworkPolicy","A PodSecurityPolicy"],a:1,e:"Namespaced Role + RoleBinding scope the permissions to that namespace."},{q:"How should a pod on EKS get access to an S3 bucket?",o:["Put AWS keys in a ConfigMap","Use IRSA or EKS Pod Identity to map its ServiceAccount to an IAM role","Run it as root","Use the node's SSH key"],a:1,e:"The pod gets short-lived, scoped credentials with no static keys."}]}
],

conceptCats:{arch:"Architecture",wl:"Workloads",net:"Networking",cfg:"Config & storage",sched:"Scheduling & scaling",ops:"Health & operations",sec:"Security & delivery",cmd:"kubectl"},
concepts:[
["kube-apiserver","arch","Front door of the control plane; validates and stores every object; the only component that talks to etcd.",""],
["etcd","arch","Consistent key-value store holding all cluster state. Back it up.","ETCDCTL_API=3 etcdctl snapshot save backup.db"],
["kube-scheduler","arch","Assigns pending pods to nodes using requests, affinity, taints and spreading.",""],
["Controller manager","arch","Runs reconcile loops (Deployment, ReplicaSet, Node, Job, EndpointSlice…).",""],
["kubelet","arch","Agent on each node that runs pods via the container runtime and reports status.","systemctl status kubelet"],
["CRI / containerd","arch","Container Runtime Interface; containerd or CRI-O actually run the containers.",""],
["Namespace","arch","Logical partition for names, RBAC, quotas and policies.","kubectl create ns staging"],
["Labels & selectors","arch","Key/value tags; selectors pick objects by them. The glue of Kubernetes.","kubectl get pods -l app=orders,tier=backend"],
["Pod","wl","One or more containers sharing network and volumes; the smallest deployable unit.","kubectl run tmp --image=busybox -it --rm -- sh"],
["Init container","wl","Runs to completion before app containers start.","initContainers:\n- name: wait-db\n  image: busybox"],
["Sidecar","wl","Helper container beside the app: proxy, log shipper. Native sidecars use restartPolicy: Always in initContainers.",""],
["Deployment","wl","Declarative stateless app: replicas, rolling updates, rollbacks.","kubectl create deploy web --image=nginx --replicas=3"],
["ReplicaSet","wl","Keeps N identical pods running; managed by a Deployment.",""],
["StatefulSet","wl","Stable pod names and per-pod volumes, ordered rollout. For databases.","db-0, db-1, db-2"],
["DaemonSet","wl","One pod per node (or per matching node).",""],
["Job / CronJob","wl","Run-to-completion tasks, optionally on a schedule.","kubectl create cronjob report --image=r --schedule='0 2 * * *'"],
["Rolling update","wl","Gradual replacement controlled by maxSurge and maxUnavailable.","kubectl rollout status deploy/web"],
["Service","net","Stable virtual IP + DNS name load-balancing to Ready pods matched by selector.","kubectl expose deploy web --port=80 --target-port=8080"],
["ClusterIP / NodePort / LoadBalancer","net","Service types: internal only / port on every node / cloud load balancer.",""],
["Headless Service","net","clusterIP: None; DNS returns individual pod IPs. Used by StatefulSets.",""],
["EndpointSlice","net","List of Ready pod IPs behind a Service.","kubectl get endpointslices"],
["CoreDNS","net","Cluster DNS: svc.ns.svc.cluster.local.","kubectl run -it --rm d --image=busybox -- nslookup web"],
["Ingress","net","HTTP(S) host/path routing rules, implemented by an Ingress controller.",""],
["Gateway API","net","Successor to Ingress: GatewayClass, Gateway, HTTPRoute with role separation.",""],
["CNI","net","Plugin that gives pods IPs and connectivity: AWS VPC CNI, Calico, Cilium.",""],
["NetworkPolicy","net","Label-based firewall rules for pod traffic (needs a supporting CNI).",""],
["ConfigMap","cfg","Non-secret configuration as key/values or files.","kubectl create configmap app --from-file=app.yaml"],
["Secret","cfg","Sensitive data, base64-encoded; enable encryption at rest.","kubectl create secret generic db --from-literal=PASSWORD=…"],
["PersistentVolumeClaim","cfg","A pod's request for storage (size, access mode, class).",""],
["PersistentVolume","cfg","A piece of storage in the cluster, usually created dynamically.",""],
["StorageClass","cfg","Defines how to provision volumes (CSI driver + parameters).","provisioner: ebs.csi.aws.com"],
["CSI driver","cfg","Plugin that creates/attaches cloud or SAN volumes (EBS, EFS, Azure Disk…).",""],
["Requests & limits","sched","Requests reserve capacity for scheduling; limits cap usage.","resources: { requests: { cpu: 250m } }"],
["QoS class","sched","Guaranteed, Burstable or BestEffort; decides eviction order.",""],
["HorizontalPodAutoscaler","sched","Scales replicas on CPU, memory or custom metrics.","kubectl autoscale deploy web --cpu-percent=60 --min=2 --max=10"],
["Cluster Autoscaler / Karpenter","sched","Add/remove nodes based on pending pods and utilization.",""],
["Taints & tolerations","sched","Taints repel pods from nodes unless they tolerate the taint.","kubectl taint nodes gpu1 gpu=true:NoSchedule"],
["Affinity / topology spread","sched","Rules to attract pods to nodes or spread them across zones.","topologyKey: topology.kubernetes.io/zone"],
["PodDisruptionBudget","sched","Minimum available pods during voluntary disruptions (drains, upgrades).","minAvailable: 2"],
["Liveness / readiness / startup probes","ops","Restart when stuck / gate traffic / allow slow starts.",""],
["CrashLoopBackOff","ops","Container keeps crashing; Kubernetes waits longer between restarts.","kubectl logs pod --previous"],
["ImagePullBackOff","ops","Image can't be pulled: wrong name/tag or missing registry credentials.","kubectl describe pod"],
["kubectl debug","ops","Attach an ephemeral debug container to a running pod or node.","kubectl debug -it pod/web --image=busybox --target=app"],
["Drain & cordon","ops","Cordon stops new pods on a node; drain evicts existing ones for maintenance.","kubectl drain node1 --ignore-daemonsets"],
["RBAC","sec","Role/ClusterRole + RoleBinding/ClusterRoleBinding. Allow-only.","kubectl auth can-i create deploy -n shop --as=system:serviceaccount:shop:ci"],
["ServiceAccount","sec","Identity for pods and automation.",""],
["IRSA / EKS Pod Identity","sec","Map a ServiceAccount to an AWS IAM role for short-lived credentials.",""],
["Pod Security Admission","sec","Enforces privileged/baseline/restricted profiles per namespace.","kubectl label ns shop pod-security.kubernetes.io/enforce=restricted"],
["Helm","sec","Package manager: templated charts, values, releases, rollback.","helm upgrade --install web bitnami/nginx -f values.yaml"],
["Kustomize","sec","Patch plain YAML with overlays; built into kubectl.","kubectl apply -k overlays/prod"],
["GitOps (Argo CD / Flux)","sec","Controllers sync the cluster to manifests in Git and revert drift.",""],
["kubectl get / describe","cmd","List objects / show details and events.","kubectl get pods -o wide -w\nkubectl describe pod web-abc"],
["kubectl apply","cmd","Create or update objects declaratively from files.","kubectl apply -f k8s/"],
["--dry-run=client -o yaml","cmd","Generate YAML from imperative commands (huge exam time-saver).","kubectl run x --image=nginx --dry-run=client -o yaml"],
["kubectl port-forward","cmd","Tunnel a local port to a pod or Service.","kubectl port-forward svc/web 8080:80"],
["kubectl rollout","cmd","Status, history, undo and restart for Deployments.","kubectl rollout undo deploy/web --to-revision=3"]
],

bank:[
{d:"arch",q:"Which component is the only one that reads and writes etcd directly?",o:["kubelet","kube-apiserver","kube-scheduler","kube-proxy"],a:1,e:"All other components go through the API server."},
{d:"arch",q:"What does the kubelet do?",o:["Schedules pods across the cluster","Runs and monitors the pods assigned to its node through the container runtime","Stores cluster state","Provides cluster DNS"],a:1,e:"kubelet is the node agent: it ensures assigned pods' containers are running and reports status."},
{d:"arch",q:"What is the main idea of a Kubernetes controller?",o:["It runs a command once","It continuously reconciles actual state toward desired state","It encrypts secrets","It builds images"],a:1,e:"Observe, compare, act, forever."},
{d:"arch",q:"Which is cluster-scoped rather than namespaced?",o:["Deployment","Service","Node","ConfigMap"],a:2,e:"Nodes, PersistentVolumes, StorageClasses and ClusterRoles are cluster-scoped."},
{d:"arch",q:"What's the most critical thing to back up in a self-managed cluster?",o:["The kubelet config","etcd","CoreDNS pods","The container images on nodes"],a:1,e:"etcd holds every object. Its snapshot is the cluster's state."},
{d:"work",q:"Which controller suits a database needing stable network IDs and a dedicated volume per replica?",o:["Deployment","DaemonSet","StatefulSet","ReplicaSet"],a:2,e:"StatefulSets give ordinal names (db-0) and per-pod PVCs via volumeClaimTemplates."},
{d:"work",q:"During a rolling update with replicas 6, maxSurge 2, maxUnavailable 1, what's the maximum number of pods at once?",o:["6","7","8","9"],a:2,e:"replicas + maxSurge = 8."},
{d:"work",q:"A new version is broken in production. Fastest way back?",o:["Delete the Deployment","kubectl rollout undo deployment/app","Edit each pod","Scale to zero"],a:1,e:"undo scales the previous ReplicaSet back up."},
{d:"work",q:"How do you run a database migration once before the app container starts in each pod?",o:["Sidecar","Init container","DaemonSet","Readiness probe"],a:1,e:"Init containers run to completion before app containers."},
{d:"work",q:"Which TWO describe a pod correctly? Choose 2.",o:["Its containers share one IP address","It is always scheduled onto a single node","Its containers run on different nodes for HA","Its IP never changes when it is recreated"],a:[0,1],e:"Containers in a pod share a network namespace and are co-located on one node. Recreated pods get new IPs."},
{d:"work",q:"Which object runs a cleanup task every night at 02:00?",o:["Job","CronJob","DaemonSet","Deployment"],a:1,e:"CronJobs create Jobs on a schedule."},
{d:"work",q:"Which kubectl trick quickly creates a Deployment YAML without applying it?",o:["kubectl get deploy -o yaml","kubectl create deployment web --image=nginx --dry-run=client -o yaml","kubectl explain deployment","kubectl edit deploy"],a:1,e:"--dry-run=client -o yaml prints the object, ready to edit and apply."},
{d:"net",q:"What gives a set of changing pods one stable IP and DNS name?",o:["Ingress","Service","ConfigMap","EndpointSlice alone"],a:1,e:"Services provide stable virtual IPs and DNS over pods selected by labels."},
{d:"net",q:"A Service has port: 80 and targetPort: 8080. What does that mean?",o:["Clients connect to 8080, pods listen on 80","Clients connect to the Service on 80, traffic goes to container port 8080","Both are 80","NodePort 8080"],a:1,e:"port is the Service's port; targetPort is where the container listens."},
{d:"net",q:"Which Service type gets a cloud load balancer automatically?",o:["ClusterIP","NodePort","LoadBalancer","ExternalName"],a:2,e:"The cloud controller (or AWS Load Balancer Controller) provisions one."},
{d:"net",q:"Pods in namespace web need Service api in namespace backend. Which DNS name works?",o:["api","api.backend","backend.api","api.web"],a:1,e:"service.namespace (or the full api.backend.svc.cluster.local)."},
{d:"net",q:"Many web apps must share one public load balancer with host- and path-based routing and TLS. Use:",o:["A LoadBalancer Service per app","An Ingress (or Gateway API) with an Ingress controller","NodePorts","ExternalName"],a:1,e:"Ingress/Gateway routes HTTP by host and path behind a single LB."},
{d:"net",q:"By default, can a pod in namespace dev reach a pod in namespace prod?",o:["No, namespaces isolate networks","Yes, unless NetworkPolicies (enforced by the CNI) block it","Only through Ingress","Only with hostNetwork"],a:1,e:"Kubernetes networking is flat by default; namespaces are not network boundaries."},
{d:"net",q:"A Service returns connection refused and kubectl get endpointslices shows no addresses. Which TWO are likely? Choose 2.",o:["The selector doesn't match the pods' labels","The pods are not passing their readiness probes","CoreDNS is using too much CPU","The Service is ClusterIP"],a:[0,1],e:"Endpoints include only Ready pods matching the selector."},
{d:"cfg",q:"Where should a database password be stored for a pod?",o:["In the image","In a ConfigMap","In a Secret (ideally synced from a secrets manager, with etcd encryption)","In a pod annotation"],a:2,e:"Secrets are designed for sensitive values; combine with encryption at rest and tight RBAC."},
{d:"cfg",q:"Is a Kubernetes Secret encrypted by default?",o:["Yes, AES-256","No, values are only base64-encoded unless encryption at rest is configured","Only on EKS","Only in YAML files"],a:1,e:"base64 is encoding. Enable KMS envelope encryption and restrict access."},
{d:"cfg",q:"What creates a PersistentVolume automatically when a PVC is made?",o:["The kubelet","A StorageClass with a CSI provisioner","A ConfigMap","The scheduler"],a:1,e:"Dynamic provisioning uses the StorageClass's CSI driver."},
{d:"cfg",q:"Several pods on different nodes must read and write the same files. Which access mode and backing store?",o:["RWO on EBS","RWX on EFS/NFS","ROX on EBS","emptyDir"],a:1,e:"ReadWriteMany requires shared storage like EFS."},
{d:"cfg",q:"You changed a ConfigMap consumed as environment variables. How do running pods pick it up?",o:["Automatically within seconds","Restart them, e.g. kubectl rollout restart deployment/app","They never can","Delete the ConfigMap"],a:1,e:"Env vars are fixed at container start."},
{d:"cfg",q:"A StatefulSet pod with an EBS-backed PVC can't be rescheduled after its AZ failed. Why?",o:["StatefulSets can't move","EBS volumes are bound to one AZ","PVCs are deleted","The image is missing"],a:1,e:"EBS is zonal. Use replication at the app level or zone-aware storage."},
{d:"ops",q:"What does the scheduler use to decide whether a pod fits on a node?",o:["Limits","Requests","Current actual usage only","Labels only"],a:1,e:"Scheduling is based on resource requests (and constraints)."},
{d:"ops",q:"A container exceeds its memory limit. What happens?",o:["It's throttled","It's OOMKilled and restarted","Nothing","The node is drained"],a:1,e:"Memory can't be throttled; the kernel kills the process. CPU over the limit is throttled."},
{d:"ops",q:"HPA targets 50% CPU. Pods have no CPU requests. What happens?",o:["Scales normally","HPA can't compute utilization and won't scale on CPU","Scales to max","Scales to zero"],a:1,e:"Utilization is usage divided by requests."},
{d:"ops",q:"Pods stay Pending with \"insufficient memory\" on all nodes. What adds capacity automatically?",o:["HPA","Cluster Autoscaler or Karpenter","PodDisruptionBudget","Readiness probe"],a:1,e:"Node autoscalers add nodes for unschedulable pods."},
{d:"ops",q:"Which probe failure removes a pod from Service endpoints WITHOUT restarting it?",o:["Liveness","Readiness","Startup","None"],a:1,e:"Readiness gates traffic; liveness triggers restarts."},
{d:"ops",q:"A Java app takes 2 minutes to start and gets killed repeatedly by its liveness probe. Fix?",o:["Remove all probes","Add a startupProbe with enough failureThreshold × periodSeconds","Increase replicas","Use a DaemonSet"],a:1,e:"The startup probe holds off liveness checks until startup completes."},
{d:"ops",q:"Which command explains why a pod is stuck in ImagePullBackOff?",o:["kubectl logs","kubectl describe pod (Events)","kubectl top","kubectl get svc"],a:1,e:"Events show the pull error: bad tag, auth failure, rate limit."},
{d:"ops",q:"You must spread 6 replicas evenly across 3 AZs. Which feature?",o:["nodeSelector","topologySpreadConstraints with topologyKey zone","Taints","HPA"],a:1,e:"Topology spread constraints balance pods across zones or nodes."},
{d:"ops",q:"Which object keeps at least 2 replicas running while nodes are drained for an upgrade?",o:["HPA","PodDisruptionBudget","ResourceQuota","LimitRange"],a:1,e:"PDBs limit voluntary evictions."},
{d:"ops",q:"Least-privilege access for a CI pipeline deploying to one namespace:",o:["cluster-admin","Role + RoleBinding in that namespace for a ServiceAccount","ClusterRoleBinding to view","Share an admin kubeconfig"],a:1,e:"Namespaced Role and RoleBinding grant only what's needed, only where needed."},
{d:"ops",q:"Which TWO settings harden a pod? Choose 2.",o:["runAsNonRoot: true","readOnlyRootFilesystem: true","privileged: true","hostNetwork: true"],a:[0,1],e:"Non-root and read-only root filesystem reduce impact. Privileged and hostNetwork weaken isolation."},
{d:"ops",q:"In GitOps with Argo CD, someone edits a Deployment with kubectl in production. What happens?",o:["The change is permanent","Argo CD detects drift and (if self-heal is on) reverts to what Git says","Git is updated automatically","The cluster is locked"],a:1,e:"Git is the source of truth; the controller reconciles the cluster to it."},
{d:"ops",q:"What's the recommended way for EKS pods to access DynamoDB?",o:["Node instance role for everything","IRSA / EKS Pod Identity per ServiceAccount","Access keys in a Secret","Public endpoint without auth"],a:1,e:"Per-workload IAM roles give scoped, short-lived credentials."}
]
};
