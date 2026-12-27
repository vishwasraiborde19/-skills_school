// Sources: kubernetes.io scheduling framework, kubelet pleg/generic.go, bbolt README and page.go, etcd 3.6 maintenance
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("scheduling",anim("=The scheduling framework, plug-in by plug-in","Queue, scheduling cycle, binding cycle",`
box q 0,0.2,2.8 Queue | active, backoff, unschedulable | b
box f 3.4,0.2,2.6 PreFilter, Filter | | x
box s 6.4,0.2,2.6 PreScore, Score | | x
box r 9.4,0.2,2.5 Reserve, Permit | | x
box p 3.4,2.1,2.6 PostFilter | preemption | x
box b 9.4,2.1,2.5 PreBind, Bind | | x
box a 0,2.1,2.8 API server | | v
note n 0,3.8,11.9 The scheduler is a frame with fixed places. Everything it can do is a plug-in in one of these places, and you can add your own | | x
# Into the queue | PreEnqueue decides if a pod may join at all, for example not while it has scheduling gates. QueueSort puts high priority first.
a>q | v
q: pod web-7, priority 1000 | b
n: | b | | A pod held back by PreEnqueue doesn't even get the condition "Unschedulable"
# Filter | For each node, all filter plug-ins one after the other. The first "no" ends the check of this node. Several nodes are checked at the same time.
q>f | b
f: 5,000 nodes, 212 left | t
n: | t | | NodeResourcesFit, NodeAffinity, TaintToleration, VolumeBinding, PodTopologySpread …
# No node left? | Only then PostFilter runs. The usual plug-in looks for pods with less priority that could be evicted.
f>p | r
p: evict 2 pods on node-31? | g
p>q | g
n: | g | | The pod goes back into the queue. It doesn't get the space at once, and somebody else could still take it
# Score | Each plug-in gives points. NormalizeScore brings them to 0 to 100, then they're multiplied by a weight and added up.
f>s | t
s: node-17: 412 points | t
n: | t | | With many nodes, not all are scored: percentageOfNodesToScore ends the search early
# Reserve | The scheduler notes in its own memory: this space is taken. The next pod is calculated with it, though nothing has been written yet.
s>r | t
r: node-17: 500m reserved | t
n: | t | | The scheduling cycle runs for ONE pod at a time. This keeps the calculation free of contradictions
# Bind | The slow part runs in parallel, for many pods: attach volumes (PreBind), then write the node's name to the API server (Bind).
r>b | t
b>a spec.nodeName | t
a: web-7 on node-17 | t
n: | t | | If something fails here, Unreserve runs backwards through all plug-ins, and the pod goes back into the queue
# Waiting sensibly | A rejected pod isn't tried again and again. Its plug-in says which event could help: a QueueingHint (stable since 1.34).
q: web-9 waits for: node added | v
a>q new node | v
n: | v | | If only the CPU was missing, a new ConfigMap doesn't wake the pod
`));
low("nodeinternals",anim("=PLEG: how the kubelet notices that a container has died","Pod Lifecycle Event Generator",`
box r 0,0.3,3 containerd | 60 pods | b
box g 4.3,0.3,3.2 PLEG | once a second | v
box o 4.3,2.2,3.2 Old list | web: running | x
box e 8.8,0.3,3.1 Event channel | room for 1,000 | x
box w 8.8,2.2,3.1 Pod worker web-7 | asleep | x
note n 0,3.9,11.9 A process crashes on the node. Nobody tells the kubelet. So how does it know? | | x
# Relist | Once a second, one single thread asks the runtime for all pods and containers.
g>r list all | v
r>g | b
g: web: exited | r
n: | v | | Before PLEG, every pod worker asked by itself. With 100 pods, that was a constant load
# Compare | The new state is compared with the old one. Only a difference becomes an event.
o>g | x
g>e ContainerDied | r
e: web-7: ContainerDied | r
n: | r | | ContainerStarted, ContainerDied, ContainerRemoved, ContainerChanged. Not more than that
# Wake only one | The event goes to exactly one worker. It compares the wish and the reality, as always.
e>w | r
w: restart, after back-off | t
o: web: exited | t
n: | t | | The event only says "look at it". The worker doesn't rely on its content, so a lost event does no lasting harm
# When the runtime hangs | containerd doesn't answer, for example because the disk is overloaded.
g/r | r
g: last relist 3 min 05 s ago | r
n: | r | | After 3 minutes the kubelet reports: PLEG is not healthy. The node becomes NotReady
# What follows | The control plane no longer trusts the node. After 5 minutes, its pods are replaced elsewhere, although they may still be running.
w: replaced on another node | g
n: | g | | So don't look at the pods first, but at containerd and the disk: crictl ps, journalctl -u containerd, iostat -x 1
$ journalctl -u kubelet | grep -i pleg
$ kubectl describe node node-17
`));
low("apiinternals",anim("=The file under etcd: pages, copies and gaps","bbolt: B+ tree, copy-on-write, free list",`
box m 0,0.2,2.6 Meta page 0 | txn 41, root 7 | b
box k 0,1.6,2.6 Meta page 1 | txn 40, root 5 | x
box r 4,0.2,2.6 Page 7 | branch | b
box l 7.6,0.2,2.6 Page 9 | leaf: rev 880 … | b
box x 4,1.8,2.6 New page 12 | | x
box y 7.6,1.8,2.6 New page 13 | | x
box f 0,3.2,10.2 Free list | pages 5, 6 | x
note n 0,4.7,11.9 All objects of the cluster are in one file: /var/lib/etcd/member/snap/db. It's a B+ tree of 4 KB pages, mapped into memory | | x
# One page | 16 bytes of header: number, kind, number of entries, extra pages. Then the entries, then keys and values.
>>> from struct import calcsize
>>> calcsize("=QHHI"), {0x01: "branch", 0x02: "leaf", 0x04: "meta", 0x10: "free list"}[0x02]
~ (16, 'leaf')
r>l | b
n: | b | | Keys in etcd's tree are revisions, not names. Which name has which revision is held in a separate index in memory
# Writing means copying | A used page is never overwritten. The leaf is copied and changed, and then everything above it up to the root.
l>y copy | t
r>x copy | t
y: rev 880 … 881 | t
x: points to 13 | t
n: | t | | Readers keep seeing the old tree in the meantime, without any lock. Only one may write at a time
# Two fsyncs | First the new pages go to disk. Only then the meta page, with a higher transaction number and a checksum.
k: txn 42, root 12 | t
k>x | t
n: | t | | If the power fails in between, meta page 0 still counts, with a complete old tree. No repair needed
# Free, but not smaller | The old pages 7 and 9 go on the free list and are used again. The file itself doesn't shrink.
r: free | x
l: free | x
f: pages 5, 6, 7, 9 | g
n: | g | | Compaction deletes old revisions, so it only fills this list. The size on the disk stays the same
# The quota | 2 GB by default. It counts the file size, gaps included. Beyond that, etcd only accepts reads and deletes.
f: 1.6 GB of 2 GB are free | r
n: | r | | "etcdserver: mvcc: database space exceeded". No new pods, no changes, and nodes can't even report their status any more
# Defragment | Copies the used pages to a new file. This member doesn't answer in the meantime, so one after the other, the leader last.
f: none, file 0.4 GB | t
$ etcdctl endpoint status -w table
$ etcdctl defrag --endpoints=https://10.0.1.12:2379
$ etcdctl alarm disarm
n: | t | | Watch the gap between etcd_mvcc_db_total_size_in_bytes and …_in_use_in_bytes. It shows what defrag would give back
`));
ask("internals","A node turns NotReady with \"PLEG is not healthy\". Where do you look first?",["At the pods' logs","At the container runtime and the disk on that node","At the Ingress","At the scheduler"],1,"PLEG asks the runtime for all containers every second. If that hasn't worked for 3 minutes, usually containerd or the disk is overloaded.");
ask("internals","etcd reports a full database. You compact the history, but the file stays just as big. Why?",["Compaction failed","The freed pages stay in the file, only defrag gives them back","The quota is wrong","etcd needs a restart"],1,"bbolt keeps free pages in a list and uses them again. It never cuts the file off.");
terms("arch",`PLEG: The part of the kubelet that compares the container list every second and reports changes.
Scheduling framework: The fixed places in the scheduler where plug-ins filter, score, reserve and bind.
bbolt: The B+ tree in a single file in which etcd stores its data.
Free list: The pages in the file that may be used again.`);
