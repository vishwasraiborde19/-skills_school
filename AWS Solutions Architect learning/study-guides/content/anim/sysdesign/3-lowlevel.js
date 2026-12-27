// Sources: etcd-io/raft raft.go and log.go, Raft paper; cockroachdb/cockroach pkg/util/hlc/hlc.go; cassandra.apache.org docs (hints, read repair)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("distributed",anim("=After a leader change: how Raft repairs a log","AppendEntries, rejection and the hint",`
box l 0,0.2,11.9 New leader, term 5 | terms: 1 3 3 3 5 5 5 5 5 | b
box f 0,2,11.9 Follower, just back | terms: 1 1 1 1 2 2 | r
box m 0,3.8,5.6 Message | | x
box a 6.3,3.8,5.6 Answer | | x
note n 0,5.5,11.9 A node was cut off from the network and has entries that nobody else knows. Which ones may stay? | | x
# The question in every message | The leader never sends entries alone. It always says which entry comes <b>before</b> them: index and term.
>>> leader, follower = [1, 3, 3, 3, 5, 5, 5, 5, 5], [1, 1, 1, 1, 2, 2]
>>> def fits(log, index, term): return index == 0 or (len(log) >= index and log[index - 1] == term)
>>> fits(follower, 9, 5)
~ False
l>f | t
m: before it: index 9, term 5 | t
a: rejected | r
n: | t | | If index and term are the same, then everything before them is the same too. This property carries the whole procedure
# Slow: one step at a time | The leader could go back by one each time. With long differences, that's one round trip per entry.
>>> [i for i in range(9, 0, -1) if fits(follower, i, leader[i - 1])]
~ [1]
m: 9? 8? 7? 6? … 1? | r
n: | r | | With 100,000 different entries and 2 ms per round trip, that's over 3 minutes, in which this node doesn't count towards the majority
# Fast: with a hint | The follower says where its log ends: index 6, term 2. The leader skips everything whose term is larger than 2.
>>> def skip(log, index, term):
...     while index and log[index - 1] > term: index -= 1
...     return index
>>> skip(leader, 6, 2)
~ 1
f>l | v
a: rejected, hint: index 6, term 2 | v
m: before it: index 1, term 1 | g
n: | v | | The terms in a log only ever go up. So if the follower has term 2 at 6, it can't have a 3 or a 5 before that. This is how etcd's library does it
# Cut off and overwrite | Entry 1 matches. The follower deletes everything after it and takes over the leader's entries.
>>> follower = follower[:1] + leader[1:]
>>> follower == leader
~ True
l>f entries 2 to 9 | g
f: 1 3 3 3 5 5 5 5 5 | g
a: accepted | g
n: | g | | Isn't that data loss? No: the deleted entries never had a majority. No client ever got an "OK" for them
# When is an entry safe? | A majority has it, <b>and</b> it comes from the leader's own term. Older entries are confirmed along with it.
>>> def commit(match, term_at, term):
...     index = sorted(match, reverse=True)[len(match) // 2]
...     return index if term_at[index - 1] == term else "wait"
>>> commit([9, 9, 4], leader, 5), commit([4, 4, 2], leader, 5)
~ (9, 'wait')
m: commit index 9 | g
a: . | x
n: | g | | Without the second condition, a confirmed entry could be overwritten after another change of leader. So a new leader first writes an empty entry of its own term
# What you see of it | A node that keeps falling behind, or that flaps between two leaders, shows in the metrics.
$ etcdctl endpoint status --cluster -w table
l: raft term, raft index | t
f: raft index far behind | r
m: . | x
n: | t | | If the difference is too large, the leader sends a whole snapshot. With 8 GB over a weak line, this can bring down the next node as well
`),anim("=A hybrid logical clock, worked out","Physical time plus a counter",`
box a 0,0.2,5.4 Node A, clock is right | | b
box b 6.5,0.2,5.4 Node B, 70 ms slow | | v
box p 0,2,5.4 A's timestamp | | x
box q 6.5,2,5.4 B's timestamp | | x
note n 0,3.7,11.9 A order is written on A. The payment for it is written on B, and gets an earlier time. A report sorts it wrongly | | x
# The problem | Real clocks never match exactly. With wall time alone, the effect can lie before the cause.
a: wall clock 250 ms | b
b: wall clock 180 ms | r
p: order: 250 | b
q: payment: 180 | r
n: | r | | "The last write wins" would even throw the wrong one away here
# Two numbers | A timestamp is a pair: the highest physical time seen, and a counter for "the same time, but later".
>>> def now(clock, physical):
...     wall, counter = clock
...     return (wall, counter + 1) if wall >= physical else (physical, 0)
>>> a = now((0, 0), 250)
>>> a
~ (250, 0)
p: (250, 0) | t
q: . | x
n: | t | | As long as your own clock is ahead, it's simply normal time with a zero behind it
# Take time along | Each message carries the sender's timestamp. The receiver takes over whichever is larger.
>>> def receive(clock, other): return max(clock, other)
>>> b = receive((180, 0), a)
>>> b
~ (250, 0)
a>b order + (250, 0) | t
q: (250, 0) | t
n: | t | | B now knows: it's at least 250, whatever its own clock says
# The payment comes later | B's own clock is still behind. So the time stays, and the counter goes up.
>>> b = now(b, 181)
>>> b, b > a
~ ((250, 1), True)
b: wall clock 181 ms | r
q: (250, 1) | g
n: | g | | Whatever B does after the message is now later than the order. For everyone who compares the pairs
# Back to normal | As soon as B's own clock has overtaken, physical time counts again and the counter returns to 0.
>>> b = now(b, 260)
>>> b
~ (260, 0)
b: wall clock 260 ms | g
q: (260, 0) | g
n: | g | | So the timestamp stays close to real time, unlike a pure counter. You can still ask: "What did the data look like at 14:30?"
# The limit | If one node's clock is far in the future, it would drag all the others along. So such a time is refused.
>>> def checked(clock, other, physical, limit=500):
...     if other[0] - physical > limit: return "remote wall time is too far ahead"
...     return receive(clock, other)
>>> checked((250, 0), (90_000, 0), 251)
~ 'remote wall time is too far ahead'
a: time server wrong: 90 s ahead | r
a/b | r
n: | r | | CockroachDB does this. The clock orders what is connected by messages. For two events that know nothing of each other, it proves no order
`));
low("consistency",anim("=How replicas become equal again: hints and read repair","Cassandra, one node missing for 40 minutes",`
box c 4.2,0,3.6 Coordinator | | b
box a 0,1.8,3.6 Replica 1 | price 20 | g
box b 4.2,1.8,3.6 Replica 2 | price 20 | g
box d 8.4,1.8,3.5 Replica 3 | price 20 | g
box h 0,3.6,5.6 Hints on the coordinator | | x
box r 6.3,3.6,5.6 Reader | | x
note n 0,5.3,11.9 Replica 3 is being updated and is away for 40 minutes. During that time, prices change | | x
# Write although one is missing | Two of three are enough (QUORUM). For the third, the coordinator writes a <b>hint</b> on its own disk.
c>a | g
c>b | g
c/d | r
a: price 25 | g
b: price 25 | g
d: away, still 20 | r
h: for replica 3: price = 25, 14:02 | v
n: | v | | A hint is the complete write with its original time. It doesn't count towards the majority
# It's back | The node announces itself in the cluster. The coordinator delivers the stored writes, throttled.
c>d | v
d: price 25 | g
h: delivered, deleted | x
n: | v | | Because the original time is included, nothing newer gets overwritten, even if a hint arrives twice
# Away too long | Hints are only collected for 3 hours. After that, the gap remains.
d: 5 hours away: price 20 | r
h: stopped after 3 h | r
$ nodetool repair -pr shop
n: | r | | The setting is max_hint_window. After a longer absence, a repair is mandatory. The documentation says so: hints are "best effort"
# Reading, cleverly | One replica sends the data, the second only a checksum (<b>digest</b>). Are they the same?
c>b data | t
c>d checksum | t
r: price 25, but the checksum differs | r
n: | t | | Saves traffic, because usually they match. Here they don't
# Repaired while reading | The coordinator fetches both in full, compares the times and takes the newer one. It writes it to the old replica <b>first</b>.
>>> answers = {"replica 2": (25, "14:02"), "replica 3": (20, "11:47")}
>>> newest = max(answers.values(), key=lambda v: v[1])
>>> newest, [name for name, v in answers.items() if v != newest]
~ ((25, '14:02'), ['replica 3'])
c>d price 25 | g
d: price 25 | g
r: price 25 | g
n: | g | | Only then does the reader get the answer. Otherwise the next one might see 20 again: the price would jump back
# Three safety nets | Hints for short gaps, read repair for what's being read, and regular repair for everything else.
h: up to 3 hours | t
r: only what's read | t
c: repair: everything | t
$ nodetool tpstats | grep -i hint
n: | t | | Whatever nobody reads is only healed by repair. Run it more often than gc_grace_seconds (10 days), or deleted rows come back
`));
ask("data","A Raft follower has entries that the new leader doesn't have. What happens to them?",["They're merged","They're overwritten, because they never had a majority","The leader takes them over","The cluster stops"],1,"An entry is only confirmed with a majority. And a node without the confirmed entries can't become leader.");
ask("data","A Cassandra node was away for 5 hours. Are the hints enough?",["Yes, always","No, by default they're only collected for 3 hours, so a repair is needed","Yes, if QUORUM was used","Only for deletions"],1,"max_hint_window is 3 hours by default. Read repair only heals what's being read.");
ask("data","Why isn't a hybrid logical clock simply a counter?",["Because counters are slow","Because its time stays close to real time, so you can ask about a point in time","Because it needs GPS","Because it's shorter"],1,"It takes the physical time and only counts when that alone wouldn't give an order.");
terms("cons",`Log matching: If two Raft logs have the same term at the same index, everything before it is the same too.
Hinted handoff: The coordinator keeps a missed write and delivers it when the replica returns. Up to 3 hours by default.
Read repair: When reading, differing replicas are noticed by checksum, and the old one is updated first.
Hybrid logical clock (HLC): Physical time plus a counter. Orders events that are connected by messages.`);
