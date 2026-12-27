mod("redispersist","rin",{id:"redisrepl",title:"Replication and Sentinel inside",short:"Replication internals",blurb:"Offsets, the backlog, full and partial sync, and how three watchers choose a new master.",
lede:"A replica is a second Redis that gets every change. If the line is interrupted for a moment, it shouldn't have to copy 20 GB again. Here you see how that's avoided, how <b>Sentinel</b> notices a failure, and which writes can still be lost.",
tags:["PSYNC","replication ID","offset","backlog","full resync","Sentinel","quorum","WAIT","min-replicas"],
analogy:{icon:"📜",t:"The serial novel",p:"You read a serial novel in the newspaper. If you miss <b>two episodes</b>, you ask the neighbour, who keeps the last ones (<b>backlog</b>). If you've been away <b>for a year</b>, that's no use: you have to buy the whole book (<b>full sync</b>). To ask, you need two things: <b>which novel</b> (replication ID) and <b>the last page you read</b> (offset)."},
remember:["Each replica knows a pair: replication ID and offset. With that, it can carry on where it left off.","The backlog has only 1 MB by default. Far too small for a busy server.","Copying is asynchronous: OK to the client comes before the copy is there."],
traps:["Leaving repl-backlog-size at 1 MB. Each short interruption then causes a full sync, which causes the next interruption.","Two Sentinels. If one is missing, there's no majority, and nobody switches over."],
qc:[{q:"The master writes 2 MB/s. A replica is cut off for 30 seconds. How large must the backlog be?",o:["1 MB","At least 60 MB","2 MB","It doesn't matter"],a:1,e:"30 s × 2 MB/s = 60 MB. Better to plan for minutes: 256 MB."},{q:"The client got OK. The master crashes immediately. Is the write certainly on the replica?",o:["Yes","No, copying is asynchronous","Yes, if AOF is on","Yes, with Sentinel"],a:1,e:"WAIT 1 100 waits for a confirmation. That makes a loss less likely, but it's no guarantee."}]},`
Replica: A copy that gets every change from the master.
Replication ID: The name of the history. A new master begins a new one.
Offset: How many bytes of the stream of changes have arrived.
Backlog: The ring with the last changes, for replicas that were away for a moment.
Partial sync: Only what's missing is sent.
Full sync: Everything is copied as a snapshot.
Sentinel: The watcher that notices failures and switches over.
Quorum: How many watchers must agree that the master is dead.`,
{h:"Watch it happen"},
anim("Carry on, or from the beginning?","PSYNC and the backlog",`
box m 0,0.2,3.4 Master | offset 9,000 | t
box b 0,1.5,3.4 Backlog | bytes 8,000–9,000 | v
box r1 8.4,0.2,3.4 Replica 1 | offset 9,000 | t
box r2 8.4,1.5,3.4 Replica 2 | offset 9,000 | t
box f 4.4,2.8,3 Snapshot | | x
note n 0,4.1,11.8 Both have the same history (ID 9a78…) and are level | | x
# The line breaks | For a short time for replica 1, for a long time for replica 2. The master goes on writing.
r1: away, at 9,000 | r
r2: away, at 9,000 | r
m: offset 9,600 | t
b: bytes 8,600–9,600 | v
# Replica 1 is back | "History 9a78, I'm at 9,000." Is that still in the backlog? Yes.
r1>m PSYNC 9a78 9001 | v
b: 9,001–9,600: here | t
m>r1 CONTINUE + 600 B | t
r1: offset 9,600 | t
n: | t | | 600 bytes instead of 20 GB. Done in milliseconds
# Replica 2 comes later | In the meantime, the master is at 12,000, and the ring has been overwritten.
m: offset 12,000 | t
r1: offset 12,000 | t
b: bytes 11,000–12,000 | r
r2>m PSYNC 9a78 9001 | v
n: | r | | 9,001 isn't there any more. Everything from the beginning
# Full sync | Snapshot, send it over, load it. At the same time, the new changes are collected.
m>f fork | g
f>r2 20 GB | g
r2: loading … | g
r2: offset 12,000 | t
# How large is yours? | In bytes: 1 MB. At 2 MB/s, that's half a second!
redis> CONFIG GET repl-backlog-size
~ 1) "repl-backlog-size"
~ 2) "1048576"
n: | g | | A good value: write rate × the longest interruption you expect. Often 256 MB
`),
anim("Three watchers","Sentinel switches over",`
box s1 0,0.1,3 Sentinel 1 | | v
box s2 0,1.3,3 Sentinel 2 | | v
box s3 0,2.5,3 Sentinel 3 | | v
box m 5,0.1,3 Master | | t
box r1 5,1.9,3 Replica 1 | offset 9,600 | b
box r2 9,1.9,2.8 Replica 2 | offset 9,100 | b
box c 9,0.1,2.8 Program | | b
note n 0,3.9,11.8 quorum 2, down-after-milliseconds 5000 | | x
# Ping, once a second | Each one asks the master, the replicas and the other watchers.
s1>m ping | v
m>s1 pong | t
# Silence | Sentinel 1 hasn't heard anything for 5 seconds. "For me, it's dead." But maybe it's only my line.
m: gone | r
s1: dead for me | g
# Ask the others | Two agree: the quorum is reached. Now it's official.
s1>s2 you too? | g
s2: dead for me | g
s2>s1 yes | t
s1: dead for all | r
n: | v | | SDOWN = I think so. ODOWN = we think so
# Who does it? | They choose a leader among them. For that, a majority of ALL watchers is needed: 2 of 3.
s1: leader | t
# Which replica? | First by replica-priority, then by offset: replica 1 has more.
s1>r1 REPLICAOF NO ONE | t
r1: master | t
r2: follows replica 1 | b
# And the program? | It never had the address of the master in its settings, but those of the watchers.
c>s2 who's master? | b
s2>c replica 1 | t
n: | t | | The old master comes back later as a replica. What only it had is lost
`),
anim("Both think they're the master","Split brain, and how to limit it",`
box a 0,0.2,2.6 Program A | | b
box m 3.6,0.2,3.4 Old master | cut off | g
box z 7.8,0.2,4 Lost later | | x
box b 0,2.4,2.6 Program B | | b
box n1 3.6,2.4,3.4 New master | | t
box s 7.8,2.4,4 Sentinels, replicas | on this side | v
note n 0,3.8,11.8 The network is cut in two. The old master lives on, together with program A | | x
# The other side switches over | It can't see the old master any more, so it chooses a new one.
s>n1 you! | v
n1: master | t
b>n1 SET x 1 | t
# And A? | It goes on writing. The old master says OK, OK, OK.
a>m SET y 1 | g
m: accepts it | r
z: 40,000 writes | r
# The network is repaired | The old one learns that it's now a replica, and throws away its own data.
m: copies from the new one | v
z: gone | r
n: | r | | 40,000 confirmed writes have disappeared
# Limit the damage | "If no replica has answered for 10 seconds, I won't accept any more writing."
$ CONFIG SET min-replicas-to-write 1
$ CONFIG SET min-replicas-max-lag 10
a/m SET y 2 | r
m: NOREPLICAS | r
n: | t | | At most 10 seconds instead of hours. Zero isn't possible with Redis
`),
sq("Full sync, step by step","Since Redis 8 over two lines",`Replica ; Master ; Child process
1>2 1 PSYNC ? -1 | v
2>1 1 +FULLRESYNC 9a78… 9000 | t
2>3 2 fork | g
3>1 3 snapshot (line 2) | g
2>1 3 new changes (line 1) | t
1! 4 loads it, then the collected changes
1>2 5 REPLCONF ACK 9600 | v
1. The replica has no history yet, so it asks with a question mark. The master names its ID and offset.
2. A child process takes the photo.
3. By default, it isn't even written to the disk, but sent directly. On a second line at the same time: everything that has changed since then.
4. While it's loading, the replica normally answers from its old data (replica-serve-stale-data yes).
5. From then on, it reports once a second how far it's got. INFO replication on the master shows it as lag.`),
table(["Setting","Default","Comment"],
["<code>repl-backlog-size</code>","1 MB","The first one you should change"],
["<code>repl-backlog-ttl</code>","3,600 s","Without any replica, the backlog is thrown away after an hour"],
["<code>repl-timeout</code>","60 s","Without a sign of life, the connection is dead"],
["<code>repl-diskless-sync</code>","yes","Straight over the network instead of via the disk"],
["<code>repl-diskless-sync-delay</code>","5 s","Wait: perhaps a second replica comes along for the same snapshot"],
["<code>replica-serve-stale-data</code>","yes","no: better an error than old data"],
["<code>replica-priority</code>","100","0 = never becomes master"],
["<code>min-replicas-to-write</code>, <code>-max-lag</code>","0 (off), 10 s","Limits split brain"],
["<code>client-output-buffer-limit replica</code>","256 MB, or 64 MB for 60 s","A replica that's too slow is thrown out. Raise it for large databases"]),
code("Three Sentinels","bash",`# sentinel.conf, the same on three different machines
port 26379
sentinel monitor shop 10.0.0.1 6379 2              # name, address, quorum
sentinel down-after-milliseconds shop 5000         # default 30000
sentinel failover-timeout shop 60000
sentinel parallel-syncs shop 1                     # only one replica at a time copies

redis-sentinel /etc/redis/sentinel.conf
redis-cli -p 26379 SENTINEL get-master-addr-by-name shop
redis-cli -p 26379 SENTINEL FAILOVER shop          # practise on purpose

# In Python: ask the watchers, not a fixed address
# from redis.sentinel import Sentinel
# master = Sentinel([("s1",26379),("s2",26379),("s3",26379)]).master_for("shop")`),
cards(["WAIT and WAITAOF","blue","<code>WAIT 1 100</code>: wait until 1 replica has it, for at most 100 ms","<code>WAITAOF 1 1 100</code>: also in the AOF, here and there","The answer is a number. Look at it: 0 means nobody!"],["Sentinel or Cluster?","gold","The data fits into one machine: Sentinel","More memory or more writing than one can handle: Cluster","In the cloud: the provider usually does both for you"]));

ask("rin","A replica reconnects and names an offset that's no longer in the backlog. What follows?",["An error message","A full sync: snapshot, transfer, load","It carries on with a gap","It becomes master"],1,"That's why the backlog should be generous.");
ask("rop","INFO replication on the master: slave0 … offset=9100, lag=1, and master_repl_offset 9600. How far behind is the replica?",["9,100 bytes","500 bytes","1 hour","Not at all"],1,"9,600 − 9,100. lag is the number of seconds since its last report.");
ask("rop","Why three Sentinels, on three machines?",["For speed","Because a majority is needed to choose who switches over, even if one is missing","Each one looks after one key","It's a licence rule"],1,"With two, the failure of one is enough to prevent any switching.");

mod("redisrepl","rin",{id:"rediscluster",title:"Cluster inside: gossip, election, moving slots",short:"Cluster internals",blurb:"How nodes find out about each other, what happens second by second in a failure, and how slots move.",
lede:"A Redis Cluster has no head office. Each node knows the whole map, and they tell each other the latest news, <b>like neighbours over the fence</b>. You see a real failure from a test cluster here, with the times from the log.",
tags:["gossip","cluster bus","PFAIL","FAIL","epoch","election","MOVED","ASK","slot migration","hash tag"],
analogy:{icon:"🏘️",t:"News in the village",p:"\"I haven't seen Mr Marino for days.\" – \"Neither have I!\" – \"Nor I.\" If <b>most of the neighbours</b> say it, it's taken for certain, and the word goes round the village. Then his <b>deputy</b> comes forward: \"I'll take over. Do you agree?\" And each neighbour has <b>one vote</b>."},
remember:["16,384 slots, spread over the masters. CRC16 of the name, modulo 16,384.","Failure: suspected (PFAIL), confirmed by the majority of the masters (FAIL), then the replica is elected.","At least 3 masters with one replica each, or a failure can't be decided."],
traps:["Several keys in one command, without a hash tag. That gives CROSSSLOT.","Everything under one hash tag. Then everything's on one node, and the cluster is useless."],
qc:[{q:"3 masters, each with 1 replica. Master 1 and its replica both fail. What happens by default?",o:["The other two take over the slots","The whole cluster refuses commands, because slots are missing","Only a warning","The data is fetched from the disk"],a:1,e:"cluster-require-full-coverage yes. With no, the other slots go on working."},{q:"A client gets MOVED 10778 10.0.0.2:7002. What should it do?",o:["Report an error to the user","Ask at the new address, and correct its map for the future","Wait 10 seconds","Delete the key"],a:1,e:"With ASK, it would only ask there once, without changing the map."}]},`
Slot: One of 16,384 drawers. Each key belongs to exactly one.
Cluster bus: The second connection between the nodes, on port + 10,000.
Gossip: Passing on news to a few others in each message.
PFAIL: "I can't reach it any more", so only a suspicion.
FAIL: The majority of the masters agrees.
Epoch: The number of the election. The higher one is right.
MOVED: "This drawer is now permanently with …"
ASK: "It's just being moved. Ask there, only this once."`,
{h:"Watch it happen"},
anim("A real failure, second by second","From the log of a test cluster",`
box a 0,0.1,3.4 Master 7001 | slots 0–5460 | t
box b 4.2,0.1,3.4 Master 7002 | 5461–10922 | t
box c 8.4,0.1,3.4 Master 7003 | 10923–16383 | t
box d 0,1.7,3.4 Replica 7004 | of 7001 | b
box t 4.2,1.7,7.6 Time since the failure | 0.0 s | x | 0
note n 0,3.1,11.8 Six nodes, cluster-node-timeout 3000 instead of 15000 | | x
# 0.0 s: 7001 is switched off | At first, nobody notices anything. The clients get errors for a third of the keys.
a: gone | r
# 3 to 5 s: suspicion | Each one waits for the answer to its ping. After 3 seconds: PFAIL.
t: 4 s: suspected | g | 55
b: 7001? | g
c: 7001? | g
b>c I can't reach 7001 | g
c>b nor can I | g
# 5.8 s: certain | Two of three masters. FAIL is sent to everyone at once.
t: 5.8 s: FAIL | r | 85
b>d FAIL 7001 | r
$ grep -hE 'FAIL|election' /tmp/7004.log
~ 02:39:33.556 * FAIL message received from 45db989b… about 027a3c82…
~ 02:39:33.563 * Start of election delayed for 875 milliseconds (rank #0, offset 514).
# A short wait | 500 ms, plus something random. The replica with the most data (rank 0) may go first.
d: waits 875 ms | g
# The vote | "Epoch 8, please vote for me." The masters vote, each only once per epoch.
d>b vote? | b
b>d yes | t
c: votes: yes | t
~ 02:39:34.467 * Starting a failover election for epoch 8.
~ 02:39:34.476 * Failover election won: I'm the new master.
# 6.8 s: over | The vote itself took 9 milliseconds. Almost all of the time was spent noticing.
d: Master, 0–5460 | t
t: 6.8 s | t | 100
b: 5461–10922 | t
c: 10923–16383 | t
n: | t | | With the default of 15 s, about 16 to 30 seconds. Less than 5 s causes false alarms
`),
anim("Which drawer?","Slots, MOVED and hash tags",`
box c 0,1.4,2.6 Client | user:1 | b
box a 4.6,0.1,3 Node 1 | 0–5460 | x
box b 4.6,1.4,3 Node 2 | 5461–10922 | x
box d 4.6,2.7,3 Node 3 | 10923–16383 | x
box m 8.6,1.4,3.2 Map of the client | empty | x
note n 0,4,11.8 No porter in front, the client has to know for itself | | x
# Just ask somebody | CRC16("user:1") modulo 16,384 = 10,778. Node 1 doesn't have that.
c>a GET user:1 | b
a: 10778: not me | g
a>c MOVED, node 2 | r
# Ask the right one | And remember it. Good clients fetch the whole map when they start.
c>b GET user:1 | t
b>c x | t
m: 5461–10922: node 2 | t
n: | t | | From now on, always straight there. No detour, so no loss of speed
# Two keys at once | MSET a 1 b 2: a is in slot 15495, b in 3300. Two different nodes.
c>d MSET a b | r
d>c CROSSSLOT | r
n: | r | | Redis doesn't do it halfway. It refuses
# What's in the brackets counts | With {u}a and {u}b, only the u is calculated. Same slot, same node.
c>d MSET {u}a {u}b | t
d: both here | t
$ redis-cli -p 7001 CLUSTER KEYSLOT '{u}a'
$ redis-cli -p 7001 CLUSTER KEYSLOT '{u}b'
n: | g | | Good for {cart:77}:items and {cart:77}:total. Bad for {shop}:everything
`),
anim("A drawer moves house","Moving slots: the old way and the new way",`
box c 0,1.3,2.4 Client | | b
box a 4,0.1,3.6 Node 1 | slot 7: k1 k2 k3 | t
box b 4,2.5,3.6 Node 4 | new, empty | x
box w 8.6,0.1,3.2 The old way | key by key | g
box v 8.6,2.5,3.2 Since 8.4 | the whole slot | t
note n 0,3.9,11.8 A new node is to take over slot 7 | | x
# The old way: key by key | While it's going on, slot 7 is in two places.
a: k2 k3, is sending | g
b: k1, is receiving | g
c>a GET k1 | b
a>c ASK node 4 | g
c>b ASKING, GET k1 | t
n: | g | | ASK: only this once. The client doesn't change its map yet
# The trouble with it | MGET k1 k2: one here, one there. TRYAGAIN! And a huge key stops both nodes while it's being moved.
c>a MGET k1 k2 | r
a>c TRYAGAIN | r
# The new way | Works like replication: a snapshot of the slot, then the changes, then a tiny pause.
a: k1 k2 k3 | t
b: is copying | v
a>b slot 7, all of it | v
$ redis-cli -p 7004 CLUSTER MIGRATION IMPORT 7 7
# Switch over | Until this moment, everything's answered by node 1, and afterwards everything by node 4.
b: slot 7: k1 k2 k3 | t
a: empty | x
c>a GET k1 | b
a>c MOVED node 4 | t
n: | t | | In the test: 11 slots in 3 milliseconds, though with hardly any data in them
`),
table(["What","Value","Why"],
["Slots","16,384","The list fits into 2 KB in every message: 16,384 bits"],
["Port of the bus","Port + 10,000","Open it in the firewall, too!"],
["Protection of the bus","<code>cluster-bus-port-protected-mode yes</code>","Redis 8.12 doesn't start as a cluster without TLS on the bus, unless you set this to <code>no</code> on purpose"],
["<code>cluster-node-timeout</code>","15,000 ms","Basis for suspicion, voting and giving up"],
["Pinging","Some each second, everyone within half the timeout","More nodes mean more chatter: at most about 1,000"],
["Delay before the vote","500 ms + 0 to 500 ms + 1,000 ms × rank","The replica with the most data goes first"],
["<code>cluster-replica-validity-factor</code>","10","A replica whose data is too old may not stand for election"],
["<code>cluster-require-full-coverage</code>","yes","no: what's still there goes on working"],
["<code>cluster-allow-reads-when-down</code>","no","yes: still reading when the majority is missing"]),
code("A cluster on one machine, for practice","bash",`for p in 7001 7002 7003 7004 7005 7006; do
  redis-server --port $p --cluster-enabled yes --cluster-config-file n$p.conf \\
    --cluster-node-timeout 3000 --cluster-bus-port-protected-mode no --save "" --daemonize yes
done
redis-cli --cluster create 127.0.0.1:700{1,2,3,4,5,6} --cluster-replicas 1 --cluster-yes

redis-cli -c -p 7001 SET user:1 ana           # -c follows MOVED by itself
redis-cli --cluster check 127.0.0.1:7001      # are all slots covered?
redis-cli -p 7004 CLUSTER FAILOVER            # planned: without losing anything
redis-cli --cluster rebalance 127.0.0.1:7001  # spread the slots evenly`),
cards(["What Cluster can't do","red","Several databases: only number 0","Commands over several slots (without a hash tag)","Pub/Sub goes to all nodes. Better: SSUBSCRIBE, SPUBLISH","A single key that's too large or too hot stays on one node"],["Planned failover","teal","<code>CLUSTER FAILOVER</code> on the replica","The master pauses writing, the replica catches up, then they swap","No loss, less than a second"]));

ask("rin","Why are at least three masters needed?",["Because of the 16,384 slots","The majority of the masters must confirm a failure and vote. With two, one failure leaves no majority","For the speed","For pub/sub"],1,"Majority of 3 is 2. Majority of 2 is also 2.");
ask("rin","What's the difference between MOVED and ASK?",["None","MOVED is permanent, so correct the map. ASK is only for this one request, during a move","MOVED is an error, ASK a question","ASK comes from the replica"],1,"After ASK, the client sends ASKING first, then the command.");
ask("rop","Your cluster is started in new servers with Redis 8.12, and stops at once with a message about cluster-bus-port-protected-mode. What's the right answer?",["Go back to version 5","tls-cluster yes with certificates, or 'no' if a firewall protects the bus port","maxmemory 0","More replicas"],1,"Whoever reaches the bus port could otherwise join the cluster.");

mod("redisdeep","rop",{id:"redisconf",title:"Configuration: redis.conf from top to bottom",short:"Configuration",blurb:"Which lines matter, what's dangerous, how to size the machine, and three ready-made profiles.",
lede:"redis.conf has more than 2,000 lines, most of them comments. You need about <b>fifteen settings</b>. And you need to know what you want: <b>a cache</b> that may forget, or <b>a database</b> that mustn't. These two want opposite things.",
tags:["redis.conf","CONFIG SET","CONFIG REWRITE","protected-mode","ACL","output buffer","sizing"],
analogy:{icon:"🎛️",t:"Two kinds of shelf",p:"One shelf is for <b>the newspapers</b>: when it's full, the oldest go into the paper bin. The other is for <b>contracts</b>: when it's full, an alarm must go off, and nothing may be thrown away. Never put contracts on the newspaper shelf."},
remember:["First decide: cache or database? Then maxmemory, policy and persistence follow by themselves.","CONFIG SET works at once, CONFIG REWRITE makes it last.","Never without a password on an open network. Redis was built for trusted ones."],
traps:["maxmemory equal to the limit of the container. Buffers and the fork come on top, and Kubernetes kills it.","Turning off protected-mode because \"it doesn't connect\"."],
qc:[{q:"A container has a limit of 4 GB. What's a good maxmemory with snapshots switched on?",o:["4gb","About 2.5gb","0","8gb"],a:1,e:"Leave room for the fork, buffers and fragmentation."},{q:"You've changed maxmemory with CONFIG SET. After a restart, the old value is back. What was missing?",o:["BGSAVE","CONFIG REWRITE","FLUSHALL","A new password"],a:1,e:"It writes the current values into redis.conf. In a container, better change the file or the start command."}]},`
redis.conf: The configuration file. One setting per line.
CONFIG SET: Changing while running.
CONFIG REWRITE: Writing the current values into the file.
protected-mode: Without a password, Redis only accepts connections from its own machine.
ACL: Who may use which commands on which keys.
Eviction policy: What's thrown out when the memory is full.
Profile: A set of settings that fit together.`,
{h:"Watch it happen"},
anim("Four things want memory","maxmemory isn't everything",`
box g 0,0.1,11.8 Limit of the container: 4 GB | | x
box d 0,1.4,6.6 Data | maxmemory 2.5 GB | t
box b 6.8,1.4,1.6 Buffers | 0.2 GB | b
box f 8.6,1.4,1.6 Holes | 0.2 GB | g
box c 10.4,1.4,1.4 Fork | | x
note n 0,2.8,11.8 Set maxmemory 4gb? It goes well for weeks, and one night it's gone | | x
# The data | Only this is counted by maxmemory, apart from the buffers for replicas and the AOF.
!d
# Buffers | Each client has one for questions and one for answers. A slow one can collect a lot.
!b
# Holes | If you often delete and write different sizes, gaps remain. 10% is normal.
!f
# The fork | At the snapshot, everything that changes is copied. That's when it gets tight.
c: + 1 GB | r
g: Limit of the container: 3.9 of 4 GB used | g
n: | g | | It just fits. With maxmemory 4gb, Linux would now kill Redis: OOMKilled, exit code 137
# Rule | Pure cache without saving: 75 to 80%. With snapshots and lots of writing: 50 to 65%.
n: | t | | And an alarm on used_memory_rss, not only on used_memory
`),
anim("The client that doesn't listen","Output buffers",`
box r 0,1.3,2.6 Redis | | t
box b 4,0.1,3.6 Buffer: slow one | | x | 0
box b2 4,2.5,3.6 Buffer: quick one | | x | 0
box s 9,0.1,2.8 Slow client | reads little | g
box q 9,2.5,2.8 Quick client | | t
note n 0,3.9,11.8 Both have subscribed to the channel prices. 5 MB per second come in | | x
# The quick one | Fetches everything at once. Its buffer is always nearly empty.
r>b2 5 MB/s | t
b2>q 5 MB/s | t
b2: 0.1 MB | t | 3
# The slow one | Only manages 1 MB/s. 4 MB per second are left over.
r>b 5 MB/s | g
b>s 1 MB/s | g
b: 8 MB after 2 s | g | 25
# Two limits | More than 8 MB for 60 seconds, or 32 MB at any time: out.
b: 32 MB after 8 s | r | 100
b/s closed | r
s: disconnected | r
n: | r | | For normal clients, there's no limit by default! They hardly ever need one, except with MONITOR
# Look at it | Class, hard limit, soft limit, seconds.
redis> CONFIG GET client-output-buffer-limit
~ 1) "client-output-buffer-limit"
~ 2) "normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60"
$ redis-cli CLIENT LIST | grep -oE 'name=[^ ]*|omem=[0-9]+' | paste - - | sort -t= -k3 -n | tail
n: | g | | omem is the size of the output buffer. Also: maxmemory-clients limits them all together
`),
anim("Who may do what?","ACL instead of one password for all",`
box s 0,0.1,2.8 Shop | user shop | b
box j 0,1.3,2.8 Report | user report | v
box x 0,2.5,2.8 Intruder | no name | r
box a 4.4,1.3,3 ACL | | x
box k 9,0.1,2.8 cart:* | | x
box g 9,1.3,2.8 stats:* | | x
box f 9,2.5,2.8 FLUSHALL | | x
note n 0,3.9,11.8 In the past, there was one password for everything. Now everyone gets their own | | x
# Make a user | on = active, > = password, ~ = keys, + and - = commands.
redis> ACL SETUSER shop on >only-for-practice ~cart:* +@all -@dangerous
~ OK
a: shop, report | t
# The shop works | On its keys, everything's allowed.
s>a SET cart:7 | b
a>k yes | t
k: written | t
# But not on others | And no dangerous commands: FLUSHALL, KEYS, CONFIG …
redis> ACL DRYRUN shop SET stats:1 x
~ "User shop has no permissions to access the 'stats:1' key"
redis> ACL DRYRUN shop FLUSHALL
~ "User shop has no permissions to run the 'flushall' command"
a/g no | r
a/f no | r
# The intruder | Without a name, he's the user "default". Switch it off, or give it a password.
x/a NOAUTH | r
$ ACL SETUSER default off
n: | t | | ACL LOG shows who tried something forbidden. ACL SAVE writes everything into the file
redis> ACL DELUSER shop
~ (integer) 1
`),
table(["Setting","Default","Cache","Database"],
["<code>maxmemory</code>","0 (no limit!)","75% of the memory","50 to 65%"],
["<code>maxmemory-policy</code>","noeviction","allkeys-lru or allkeys-lfu","noeviction"],
["<code>appendonly</code>","no","no","yes, everysec"],
["<code>save</code>","on","<code>\"\"</code>","on, or on the replica only"],
["<code>repl-backlog-size</code>","1 MB","64 MB","256 MB or more"],
["<code>min-replicas-to-write</code>","0","0","1"],
["<code>timeout</code>","0 = never","300","0"],
["<code>tcp-keepalive</code>","300 s","60","60"],
["<code>maxclients</code>","10,000","Count your pods × pool size","The same"],
["<code>io-threads</code>","1","2 to 4 with 4+ cores and a lot of traffic","The same"],
["<code>lazyfree-lazy-user-del</code>","no","yes: DEL behaves like UNLINK","yes"],
["<code>latency-monitor-threshold</code>","0 = off","100","100"]),
code("redis.conf for a database","bash",`bind 10.0.0.5 127.0.0.1          # only the internal network
protected-mode yes
port 0                           # no unencrypted port …
tls-port 6379                    # … only TLS
tls-cert-file /etc/redis/redis.crt
tls-key-file  /etc/redis/redis.key
tls-ca-cert-file /etc/redis/ca.crt
aclfile /etc/redis/users.acl     # users and permissions

maxmemory 10gb                   # the machine has 16 GB
maxmemory-policy noeviction

appendonly yes
appendfsync everysec
dir /data

repl-backlog-size 256mb
min-replicas-to-write 1
min-replicas-max-lag 10

latency-monitor-threshold 100
slowlog-log-slower-than 10000    # 10 ms, in microseconds
lazyfree-lazy-user-del yes`),
table(["On the machine","Value","Why"],
["<code>vm.overcommit_memory</code>","1","Otherwise BGSAVE may fail"],
["Transparent huge pages","never","Otherwise 2 MB are copied for every small change during a snapshot"],
["<code>net.core.somaxconn</code>","At least 511 (<code>tcp-backlog</code>)","Many new connections at the same moment"],
["<code>nofile</code>","maxclients + 32","Each connection is an open file"],
["Swap","None, or hardly any","Redis in the swap file is worse than no Redis"],
["Processor","A few fast cores rather than many slow ones","One thread does the main work"]),
cards(["Changing while running","blue","<code>CONFIG GET max*</code>: search with an asterisk","<code>CONFIG SET a 1 b 2</code>: several at once, all or none","A few need a restart: <code>port</code> is possible, <code>cluster-enabled</code> isn't"],["Several databases (SELECT 0 to 15)?","gold","They share memory, thread and eviction","Cluster only knows number 0","Better: several Redis processes, or prefixes in the names"]));

ask("rop","Which policy and persistence fit a session store that nobody may be thrown out of?",["allkeys-random, nothing","noeviction, AOF everysec, and an alarm at 80% memory","volatile-ttl, nothing","allkeys-lru, RDB"],1,"With an eviction policy, sessions would silently disappear, and users would be logged out.");
ask("rop","Redis in Kubernetes is killed with exit code 137 now and then, always during the snapshot. What do you do?",["Set maxmemory higher","Set maxmemory lower or the limit higher: the fork needs extra memory","Turn off the replica","Use another port"],1,"OOMKilled: data + copied pages + buffers were more than the limit.");
ask("rop","What does +@all -@dangerous mean in an ACL?",["All users except dangerous ones","All commands except the group of dangerous ones, such as FLUSHALL and CONFIG","Nothing is allowed","Only dangerous commands"],1,"ACL CAT dangerous shows the list.");

mod("redisconf","rop",{id:"redisops",title:"Running Redis: find what's slow, heavy or hot",short:"Operations",blurb:"Hunting for delays, big and hot keys, reading INFO, and upgrading without a break.",
lede:"\"Redis is slow\" is almost never true. Usually it's <b>one command</b>, <b>one key</b>, or <b>the network</b>. With five tools that are already built in, you find out which, usually in a few minutes.",
tags:["SLOWLOG","LATENCY DOCTOR","big key","hot key","INFO","MONITOR","rolling upgrade"],
analogy:{icon:"🚦",t:"The traffic jam",p:"The road is wide enough, but one <b>lorry</b> (big key) needs a minute to cross the crossing, and everybody waits. Or everybody wants to go to <b>the same shop</b> (hot key). A wider road helps with neither. You have to unload the lorry into small cars, or open a second shop."},
remember:["SLOWLOG shows the commands, LATENCY shows the pauses, --bigkeys shows the lorries.","A big key: split it up. A hot key: cache it in the program, or keep several copies.","Look at the 99th percentile. The average hides everything."],
traps:["MONITOR on a busy server. It can halve the speed.","DEL on a hash with 10 million fields. Use UNLINK."],
qc:[{q:"SLOWLOG is empty, but the program sometimes measures 50 ms. Where do you look?",o:["At Redis commands","At the network, the pool in the program, and pauses such as fork (LATENCY)","At the disk","At the TTL"],a:1,e:"The slow log only counts the time for executing, not waiting and transferring."},{q:"One key gets 200,000 reads a second, and one node of the cluster is at its limit. What helps?",o:["More nodes","Copies under several names, or a small cache in the program (client-side caching)","A longer TTL","A larger maxmemory"],a:1,e:"One key is always on one node. A new node doesn't change that."}]},`
Slow log: The list of commands that took longest.
Latency monitor: Notes pauses with their causes: fork, eviction, expiry.
Big key: One key with very many elements or bytes.
Hot key: One key that everybody wants.
Percentile (p99): 99% of the requests are quicker than this value.
Rolling upgrade: First the replicas, then change over, then the old master.`,
{h:"Watch it happen"},
anim("Who held up the queue?","SLOWLOG and LATENCY",`
box p 0,1.3,2.6 Shop | p99: 180 ms | r
box r 4,1.3,2.8 Redis | | t
box s 8.4,0.1,3.4 SLOWLOG | | x
box l 8.4,1.3,3.4 LATENCY | | x
box n1 8.4,2.5,3.4 Network | | x
note n 0,3.9,11.8 Normally 1 ms. Since this morning, 180 ms every now and then | | x
# 1. Is it Redis at all? | Measure on the machine itself, without the network.
$ redis-cli --latency-history -i 5
r: 0.1 ms, sometimes 170 | g
n1: it isn't the network | t
# 2. Which command? | Number, time, duration in microseconds, command, client.
$ redis-cli SLOWLOG GET 3
s: SMEMBERS tags: 171 ms | r
n: | r | | A set with 900,000 entries. While it's being read, everybody waits
# 3. Or a pause of its own? | fork, expiry, eviction, AOF: everything over 100 ms is noted.
$ redis-cli CONFIG SET latency-monitor-threshold 100
$ redis-cli LATENCY LATEST
l: command: 171 ms | g
n: | g | | LATENCY DOCTOR explains it in whole sentences, with advice
# 4. Repair it | Fetch it in portions: SSCAN instead of SMEMBERS.
s: empty | t
l: quiet | t
r: 0.1 ms | t
p: p99: 1 ms | t
# Try it | 0 means: log everything. For practice only.
redis> CONFIG SET slowlog-log-slower-than 0
~ OK
redis> SLOWLOG RESET
~ OK
redis> SADD tags a b c
~ (integer) 3
redis> SLOWLOG LEN
~ (integer) 2
redis> CONFIG SET slowlog-log-slower-than 10000
~ OK
`),
anim("Unload the lorry","A big key is split up",`
box b 0,1.2,3.4 followers:1 | 12 million entries | r | 100
box a 5,0,3 followers:1:0 | | x | 0
box c 5,1.2,3 followers:1:1 | | x | 0
box d 5,2.4,3 followers:1:63 | | x | 0
box n1 9,0,2.8 Node 1 | | x
box n2 9,1.2,2.8 Node 2 | | x
box n3 9,2.4,2.8 Node 3 | | x
note n 0,3.8,11.8 A star with 12 million followers. One key, 900 MB, on one node | | x
# What's bad about it? | Reading, deleting, expiring, moving: each one stops the node for seconds.
b: DEL: 4 s standstill | r | 100
# 64 pieces | Which piece? hash(follower) modulo 64. About 190,000 each.
b>a | t
b>c | t
b>d | t
a: 187,500 | t | 20
c: 187,500 | t | 20
d: 187,500 | t | 20
n: | t | | 12,000,000 / 64 = 187,500
# Different names, different slots | So they're spread over the nodes by themselves.
a>n1 | v
c>n2 | v
d>n3 | v
# How do you ask now? | "Does Ana follow?" One piece. "How many?" 64 × SCARD in a pipeline, or a separate counter.
n: | g | | It becomes a little more complicated. So only do it with really large keys: from about 1 MB or 100,000 entries on
# Get rid of the old one | UNLINK takes it out of the table at once. A helper thread clears it away.
$ redis-cli UNLINK followers:1
b: gone | x | 0
`),
anim("A new version without a break","Rolling upgrade",`
box p 0,1.3,2.6 Program | | b
box m 4.4,0.1,3.4 Redis A | master, 8.2 | t
box r 4.4,2.5,3.4 Redis B | replica, 8.2 | b
box s 9,1.3,2.8 Sentinel | A is master | v
note n 0,3.9,11.8 From 8.2 to 8.12, on a Tuesday morning | | x
# The replica first | Stop, new version, start. The master works all the time.
p>m | b
r: replica, 8.12 | g
m>r changes | t
r: replica, 8.12, level | t
n: | t | | A newer replica understands an older master. The other way round, it isn't guaranteed!
# Swap | Planned, so without loss: writing pauses for a moment until B is level.
s>r you're master | v
s: B is master | v
r: master, 8.12 | t
m: replica, 8.2 | b
p>r | t
n: | g | | The program gets errors for about a second. It must be able to repeat
# Now the old one | Straight away, since it now follows a newer master.
m: replica, 8.12 | t
r>m changes | t
# Afterwards | Look: errors, p99, memory. And a day later: is everything still quiet?
$ redis-cli INFO errorstats
$ redis-cli INFO replication | grep -E 'role|slave|lag'
n: | t | | With Cluster, the same: replicas first, then CLUSTER FAILOVER, then the old masters
`),
table(["In INFO","Good","Suspicious"],
["<code>used_memory_rss</code> / limit","&lt; 75%","&gt; 85%"],
["<code>mem_fragmentation_ratio</code>","1.0 to 1.5","&gt; 1.5 with large data, or &lt; 1 (swap!)"],
["<code>keyspace_hits / (hits + misses)</code>","&gt; 90% for a cache","&lt; 80%"],
["<code>evicted_keys</code>","0 for data, steady for a cache","Suddenly rising"],
["<code>latest_fork_usec</code>","&lt; 100,000","&gt; 300,000"],
["<code>rejected_connections</code>","0","&gt; 0: maxclients reached"],
["<code>connected_clients</code>","Steady","Rising all the time: a pool leaks"],
["<code>blocked_clients</code>","As many as there are workers with BLPOP","Suddenly 0: the workers have gone"],
["<code>master_link_status</code> (replica)","up","down"]),
code("The first five minutes","bash",`redis-cli INFO commandstats | sort -t= -k3 -rn | head      # which command takes most of the time?
redis-cli LATENCY HISTOGRAM get set hgetall               # how is the time distributed?
redis-cli SLOWLOG GET 10
redis-cli --bigkeys -i 0.01                               # with small pauses, so that nobody suffers
redis-cli CLIENT LIST TYPE normal | wc -l                 # who's connected?
redis-cli LATENCY DOCTOR                                  # diagnosis in words
redis-cli MEMORY DOCTOR

# Search without stopping everyone (never KEYS)
redis-cli --scan --pattern 'session:*' | head`),
cards(["Forbid dangerous commands","red","By ACL: <code>-@dangerous</code>","KEYS → SCAN, SMEMBERS → SSCAN, HGETALL → HSCAN","DEL → UNLINK, FLUSHALL → FLUSHALL ASYNC"],["Hot keys","gold","Find: <code>redis-cli --hotkeys</code> (needs an LFU policy)","Client-side caching: the program keeps it, Redis reports changes","Or: price:7:a, price:7:b, price:7:c on several nodes, read at random"]));

ask("rop","Which command shows the slow ones together with the client that sent them?",["MONITOR","SLOWLOG GET","DBSIZE","TYPE"],1,"With time, duration in microseconds, command, address and name of the client.");
ask("rop","You want to find all keys beginning with tmp: on a production server. How?",["KEYS tmp:*","redis-cli --scan --pattern 'tmp:*'","FLUSHALL","MONITOR"],1,"SCAN works in small portions, and lets the others have their turn in between.");
ask("rop","In which order do you upgrade a master with one replica?",["Master first","Replica first, then planned failover, then the old master","Both at once","It doesn't matter"],1,"A newer replica can read from an older master, but not always the other way round.");

ask("redis","You need a counter for page views that many servers increase at the same time. What do you take?",["GET, add 1, SET","INCR","A list","A lock around everything"],1,"INCR is a single command, so nobody can get in between.");
ask("rop","After a snapshot, rdb_last_cow_size shows 6 GB with 10 GB of data. What does that mean?",["The file has 6 GB","While saving, 6 GB of pages were changed and copied: so much extra memory was needed","6 GB have been lost","Compression didn't work"],1,"Plan for at least that much free memory.");
ask("redis","Which type fits \"the last 100 things this user looked at\"?",["A string","A list: LPUSH, then LTRIM 0 99","A bitmap","HyperLogLog"],1,"New ones in front, and what's behind 100 is cut off.");
ask("rin","CLUSTER KEYSLOT of cart:{77}:items and cart:{77}:total is the same. Why?",["By chance","Only what's between the curly brackets is hashed","All carts are in slot 0","Because of the length"],1,"So MULTI and MGET work over both keys.");
