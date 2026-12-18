mod("security","ops",{id:"clusterops",title:"Building and running a cluster: kubeadm, static pods, audit, upgrades",short:"Running a cluster",blurb:"How a cluster starts itself, who did what, upgrades, etcd backup, service mesh and KEDA.",
lede:"With a managed cluster such as EKS, others take care of the control plane. But anyone who wants to understand Kubernetes (or pass the CKA exam) should have built one themselves once. Then nothing about it is magic any more.",
tags:["kubeadm","static pod","audit log","upgrade","etcd backup","kubeconfig","service mesh","KEDA"],
analogy:{icon:"🥚",t:"The chicken and the egg",p:"The API server starts all pods. But the API server is itself a pod. So who starts it? The <b>kubelet</b>: it looks in a folder on the disk and starts whatever lies there, without asking anyone. These are <b>static pods</b>. The egg lies ready in the nest."},
remember:["Static pods lie in /etc/kubernetes/manifests. The kubelet starts them without an API server.","Upgrade: first the control plane, then the nodes, one minor version at a time.","An etcd backup that you've never restored isn't a backup."],
traps:["Skipping a minor version during an upgrade, such as 1.33 → 1.35.","Passing the admin kubeconfig around. It has all rights, and can't be blocked individually."],
qc:[{q:"The API server doesn't answer. Where do you look on the control plane node?",o:["kubectl get pods","/etc/kubernetes/manifests, journalctl -u kubelet and crictl ps -a","In the Ingress","In the registry"],a:1,e:"kubectl needs the API server. crictl talks directly to the container runtime."},{q:"Someone deleted the namespace prod. How do you find out who?",o:["In the app's logs","In the audit log of the API server","In etcd","In the Service"],a:1,e:"It must have been switched on beforehand. In EKS, you turn it on in the cluster's logging settings."}]},`
kubeadm: The official tool for building a cluster.
Static pod: A pod that the kubelet starts from a file, without an API server.
kubeconfig: A file with cluster address, user and context for kubectl.
Audit log: A record of every request to the API server: who, what, when.
Drain: Moving all pods off a node politely.
Version skew: How far apart the versions of the parts may be.
Service mesh: A network of small proxies for encryption, rules and measurements between services.
KEDA: Scales by events such as queue length, also down to zero.`,
fig("How a cluster is born","kubeadm init",`
a 0,0 Prepare machine | containerd, kubelet, no swap | b
b 1,0 kubeadm init | certificates, 1 year | a
c 2,0 4 files | in /etc/kubernetes/manifests | g
d 3,0 kubelet | starts static pods | v
e 3,1 etcd, API server | controller, scheduler | t
f 2,1 CNI plugin | or all nodes stay NotReady | r
g 1,1 kubeadm join | token, valid for 24 h | b
h 0,1 Worker nodes | Ready | t
a>b 1
b>c 2
c>d 3
d>e 3 | t
e>f 4
f>g 5
g>h 5 | t
1. Each machine needs a container runtime and the kubelet.
2. kubeadm makes certificates and writes four files.
3. The kubelet finds the files and starts the four programs as pods. Now there's an API server.
4. You install a network plugin, such as Cilium or Calico. Without it, pods get no addresses.
5. Further machines join with a token. Mark in the calendar: the certificates expire after a year. An upgrade renews them, or <code>kubeadm certs renew all</code>.`),
code("The whole thing, and the most important repairs","bash",`sudo kubeadm init --pod-network-cidr=10.244.0.0/16
mkdir -p ~/.kube && sudo cp /etc/kubernetes/admin.conf ~/.kube/config && sudo chown $USER ~/.kube/config
kubeadm token create --print-join-command            # for further nodes

# Several clusters in one kubeconfig
kubectl config get-contexts
kubectl config use-context prod
kubectl config set-context --current --namespace=shop

# Back up etcd, and check it
sudo ETCDCTL_API=3 etcdctl snapshot save /backup/etcd.db \\
  --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt \\
  --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key
sudo etcdutl snapshot status /backup/etcd.db -w table

# The API server is gone: work without kubectl
sudo crictl ps -a | grep kube-apiserver
sudo crictl logs <id>
sudo journalctl -u kubelet --since '10 min ago'
sudo ls /etc/kubernetes/manifests                    # a typo in a file is enough`),
fig("An upgrade without downtime","1.34 → 1.35",`
a 0,0 Read the notes | removed APIs? | b
b 1,0 Back up etcd | | g
c 2,0 Control plane 1 | kubeadm upgrade apply | a
d 3,0 Control plane 2, 3 | upgrade node | a
e 3,1 Drain node | respects PDBs | r
f 2,1 Upgrade kubelet | restart | v
g 1,1 Uncordon | pods come back | t
h 0,1 Next node | one after the other | t
a>b 1
b>c 2
c>d 2
d>e 3
e>f 3
f>g 4 | t
g>h 4 | t
1. Which old APIs disappear? Tools such as <code>pluto</code> or <code>kubent</code> find them in your files.
2. The control plane always comes first. The kubelet may be up to <b>three</b> minor versions older than the API server, but never newer.
3. <code>kubectl drain</code> moves the pods. PodDisruptionBudgets make sure that enough copies stay.
4. Node by node. In the cloud, you often simply replace nodes with new ones.`),
fig("Who deleted that?","The path of a request and the audit log",`
u 0,0 ana | kubectl delete ns test | b
n 1,0 Who are you? | authentication | g
z 2,0 May you? | RBAC | g
d 3,0 Admission | rules | r
e 4,0 etcd | | v
l 2,1:5 Audit log | ana · delete · namespaces/test · 14:03 · allowed | a
s 3,1 To the centre | nobody can change it | t
u>n 1
n>z 2
z>d 3
d>e 4 | v
z-l 5 | w
l>s 5 | t
1. Every request has a user.
2. RBAC decides.
3. Admission checks the content and may change it.
4. Only then is it stored.
5. For every request, an entry can be written. The audit policy says how much: <b>None, Metadata, Request, RequestResponse</b>. For Secrets, only Metadata: otherwise the passwords are in the log.`),
code("A sensible audit policy, and scaling by queue","yaml",`apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  - level: None                       # noise
    users: ["system:kube-proxy"]
    verbs: ["watch"]
  - level: Metadata                   # never write the contents of Secrets
    resources: [{group: "", resources: ["secrets", "configmaps"]}]
  - level: RequestResponse            # changes: everything
    verbs: ["create", "update", "patch", "delete"]
  - level: Metadata
---
# KEDA: 1 pod per 100 messages, and 0 pods when the queue is empty
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: {name: mailer}
spec:
  scaleTargetRef: {name: mailer}
  minReplicaCount: 0
  maxReplicaCount: 30
  triggers:
    - type: aws-sqs-queue
      metadata: {queueURL: https://sqs.eu-west-1.amazonaws.com/111122223333/mail, queueLength: "100", awsRegion: eu-west-1}
      authenticationRef: {name: aws}`),
fig("What does a service mesh do?","Orders calls Payments",`
a 0,0 Orders | ordinary HTTP | b
p 1,0 Proxy | on the same node or in the pod | a
q 2,0 Proxy | checks: may Orders do this? | a
b 3,0 Payments | ordinary HTTP | t
c 1,1 Control plane | Istio, Linkerd | v
m 2,1 What you get | mTLS, retries, 5% canary, metrics | g
n 3,1 What it costs | latency, memory, knowledge | r
a>p 1
p>q 2 mTLS
q>b 3 | t
c>p 4 | v
m-n 5 | w
1. The app knows nothing about it.
2. The proxy encrypts automatically and shows its certificate.
3. The other side checks the identity and the rule.
4. The control plane distributes certificates and rules.
5. Ask first whether you need it. For encryption alone, your CNI may be enough (Cilium, Calico with WireGuard). Istio also has an <b>ambient</b> mode without a sidecar in every pod.`),
table(["Canary: 5% on the new version","With","Finer?"],["2 Deployments, 19 old + 1 new pods, one Service","Plain Kubernetes","Only by number of pods"],["Weights in Gateway API: 95 / 5","HTTPRoute","Per request"],["Argo Rollouts, Flagger","Automatically, with a look at the metrics","Goes back by itself"])
);
ask("arch","You put a pod file into /etc/kubernetes/manifests on a node. What happens?",["Nothing until kubectl apply","The kubelet starts it at once, without a scheduler","It's deleted","It runs on all nodes"],1,"That's a static pod. In the API you see only a mirror that you can't delete there.");
ask("ops","The cluster runs 1.33. You want 1.35. What's right?",["Directly","First 1.34, then 1.35, control plane before the nodes","Nodes first","Only update kubectl"],1,"The control plane mustn't skip a minor version.");
ask("ops","A worker processes messages from SQS, mostly there's nothing to do. Which scaler is suitable?",["HPA on CPU","KEDA by queue length, down to 0","VPA","A DaemonSet"],1,"The HPA on CPU can't see the queue, and normally doesn't go to zero.");
lab({title:"Hands-on lab: build, break, repair a cluster",blurb:"With kind on your laptop. Typical CKA and everyday problems.",lede:"<code>kind</code> builds a cluster with several \"nodes\" from Docker containers. Delete it and start again as often as you like. Always try it alone first, then look it up with <code>kubectl explain</code>.",
remember:["First <code>describe</code>, then <code>logs --previous</code>, then <code>get events</code>. That solves most cases."],traps:["Practising in the wrong context. Check <code>kubectl config current-context</code>."],
qc:[{q:"A pod is Pending for minutes. What's your first command?",o:["kubectl logs","kubectl describe pod: the events say why","kubectl delete","docker ps"],a:1,e:"There are no logs yet, because nothing has started."}]},
[["A file with 1 control plane and 2 workers, <code>kind create cluster --config c.yaml</code>","3 nodes, Ready. If it fails and mentions cgroup v1, run <code>wsl --update</code> on Windows, or set <code>failCgroupV1: false</code> for the kubelet","Building a cluster"],["Deployment with 3 copies, Service, then <code>kubectl delete pod</code>","A new pod within seconds","Desired state"],["Wrong image name","ImagePullBackOff","describe, events"],["A command that ends at once","CrashLoopBackOff","logs --previous"],["Request 100 CPUs","Pending, Insufficient cpu","Scheduler"],["Wrong label in the Service selector","No answer, EndpointSlice is empty","<code>kubectl get endpointslices</code>"],["Readiness probe to a wrong path, then update","The rollout stops, old pods keep running","Rolling update, rollout undo"],["<code>docker exec</code> into the control plane, put an error into kube-apiserver.yaml","kubectl is dead","crictl, static pods. Then repair it"],["Back up etcd, delete a namespace, restore","The namespace is back","Backup and restore"],["ServiceAccount that may only read pods, test with <code>kubectl auth can-i --as</code>","yes / no","RBAC"],["Set a default-deny NetworkPolicy, then allow only web → db","The rest times out. If everything still answers, your Linux kernel or CNI doesn't support policies: the API accepts the rule, but nothing enforces it","Network rules"],["<code>kubectl drain</code> a worker with a PDB minAvailable 2","It waits until a new pod is ready","Maintenance"]]);
