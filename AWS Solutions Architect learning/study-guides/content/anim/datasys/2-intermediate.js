// ===== INTERMEDIATE =====   Lines with redis> mongo> es> kafka$ are run by content/anim/dbtest.js
mod("choose","gen",{id:"copies",title:"Several copies: who's right, and who may write?",short:"Copies & majority",blurb:"Leader and follower, majorities, falling behind, split brain and CAP. The ideas that all four systems share.",
lede:"All four systems store your data on <b>several computers</b>, so that one may break. That sounds simple, until the copies say different things. This module explains the four ideas behind it <b>once</b>. After that, you'll recognise them in Kafka, MongoDB, Redis and Elasticsearch under different names.",
tags:["leader","follower","quorum","replication lag","split brain","CAP","RPO"],
analogy:{icon:"👩‍🏫",t:"The class register",p:"Only the <b>teacher</b> writes in the register. Three pupils copy it. If the teacher is ill, the class elects a substitute, but only if <b>more than half</b> of the class is there. Otherwise, two rooms could each elect their own, and in the evening, there'd be two different registers."},
remember:["One writes, the others copy. If it fails, a majority elects a new one.","Confirmed by the majority means: survives the loss of one.","Copies are always a little behind. Decide who may see that."],
traps:["Reading from a copy and expecting to find what you've just written.","Two or four voters. Two don't survive anything, and four no more than three."],
qc:[{q:"How many of 5 voters may fail so that one can still be elected?",o:["1","2","3","4"],a:1,e:"The majority of 5 is 3. So 2 may be missing."},{q:"A copy is regarded as a backup. What's wrong with that?",o:["Nothing","A mistaken delete is copied too, within milliseconds","Copies are too slow","Copies are encrypted"],a:1,e:"Copies help against broken machines, not against mistakes. You need backups as well."}]},`
Leader: The copy that everyone writes to. Called leader in Kafka, primary in MongoDB and Elasticsearch, master in Redis.
Follower: A copy that reads along. Also called replica or secondary.
Quorum: The majority that must agree: 2 of 3, 3 of 5.
Replication lag: How far a copy is behind.
Failover: Another copy takes over.
Split brain: Two that both think they're the leader.
CAP: If the network is cut, you have to choose: answer, or be certainly right.
RPO: How much data you may lose at most. For example: 5 seconds.
RTO: How long it may be down at most.`,
{h:"Watch it happen"},
anim("When does it count as saved?","One copy or the majority",`
box c 0,1.4,2.2 Shop | | b
box l 3.6,1.4,2.6 Leader | | a
box f1 8.6,0.2,3.2 Copy 1 | | x
box f2 8.6,2.6,3.2 Copy 2 | | x
note n 0,4.1,11.8 "Order 4711 is saved." When may the shop say that? | | x
# As soon as one has it | Quick. The copies come a moment later.
c>l 4711 | b
l: 4711 | t
l>c OK | t
c: says thank you | t
# And right then, it breaks | Before it was copied. A copy takes over and knows nothing about it.
l: dead | r
f1: new leader, no 4711 | r
c: order gone! | r
n: | r | | The customer has a confirmation, but there's no order
# As soon as the majority has it | Wait until one more has it. A few milliseconds longer.
n: | t | | Two of three have it. Only then does the shop say thank you
l: 4711 | t
c: waiting | g
f1: . | x
l>f1 | t
f1: 4711 | t
l>c OK | t
c: says thank you | t
# The same accident | Now the new leader knows the order.
l: dead | r
f1: new leader, has 4711 | t
n: | t | | Kafka: acks=all. MongoDB: w: "majority" (default). Redis: WAIT, with limits. Elasticsearch: writes to all copies in sync
`),
anim("Who's the boss?","Electing with a majority",`
box a 0,0.3,3.2 Server A | leader | a
box b 4.3,0.3,3.2 Server B | | t
box c 8.6,0.3,3.2 Server C | | t
box t 0,1.9,11.8 Term | 7 | x
note n 0,3.3,11.8 Three servers. A sends a sign of life every second | | x
# All's well | "I'm still here."
a>b still here | a
&a>c still here | a
# Silence | A no longer reports. After a few seconds, B gets nervous.
a: . | r
b: anyone there? | g
c: anyone there? | g
n: | g | | How long should they wait? Too short: elections for every hiccup. Too long: longer downtime
# Stand for election | "I'd like to lead term 8. Do I have your vote?"
n: | t | | A majority is 2 of 3. B's own vote counts as well
t: 8 | v
b>c vote for me? | v
c>b yes | t
b: 2 of 3 votes: leader | a
n: | t | | Each has one vote per term. And nobody votes for someone who knows less than they do
# A comes back | It still believes it's in term 7. The others: "We're already at 8."
a: leader of term 7 | r
a/b term 7
a: steps back, copies | t
n: | t | | The number of the term prevents an old boss from interfering
# Called Raft | Kafka (KRaft) and MongoDB work according to this idea. Elasticsearch in a similar way.
n: | t | | Redis Sentinel and Cluster vote too, but the copying itself has no majority. That's the difference
`),
anim("The cable between the rooms","Split brain and CAP",`
zone z1 0,0.2,5.4,2.6 Room 1 | | b
zone z2 6.4,0.2,5.4,2.6 Room 2 | | v
box a 0.3,1,2.4 Server A | leader | a
box b 2.8,1,2.4 Server B | | t
box c 7.8,1,2.6 Server C | | t
note n 0,3.3,11.8 The cable between the two rooms breaks. All the servers are running! | | x
# Without a rule | C hears nobody any more, and makes itself leader. Now there are two.
c: also leader! | r
a: leader | r
n: | r | | Both accept orders. When the cable is repaired, you have two truths: split brain
# With a majority | Room 1 has 2 of 3. Room 2 has 1 of 3.
a: leader, 2 of 3 | t
c: only 1 of 3: read only | g
n: | t | | The minority may not write. There can never be two majorities
# That's CAP | With a cut, room 2 has a choice: give no answer, or one that may be wrong.
c: refuses, or old data | g
n: | g | | You can't choose away the cut. It just happens. So you only choose how it behaves
# Why an odd number? | With 4, the majority is 3. So one may fail, exactly as with 3. The fourth is no use.
z2: . | g
n: | t | | 3 survive one, 5 survive two. And put them in three rooms, not two
# With two rooms only | If the room with the majority fails, everything stands still.
z1: dark | r
a: off | r
b: off | r
c: 1 of 3: may do nothing | r
n: | r | | That's why there are three availability zones in the cloud
`),
anim("But I've just saved it!","Reading from a copy",`
box u 0,1.4,2.4 Ana | | b
box l 4.8,0.2,3 Leader | name: Ana | a
box f 4.8,2.6,3 Copy | name: Ana | t
box s 9.2,1.4,2.6 Sees | | x
note n 0,4.1,11.8 Ana changes her name, and the page is loaded again straight away | | x
# Write to the leader | Fine: "Anna".
u>l Anna | b
l: name: Anna | t
# Read from the copy | It's 80 milliseconds behind.
u>f name? | b
f>s Ana | r
s: Ana (old) | r
n: | r | | She types it in again. And again. And then she rings your support
# A moment later | The copy has caught up. Nobody can reproduce the fault.
l>f | t
f: name: Anna | t
s: . | x
n: | g | | It's called eventual consistency: at some point, everyone's the same
# Read your own things from the leader | Everybody else may read from the copy.
u>l name? | t
l>s Anna | t
s: Anna | t
n: | t | | Or pass on a bookmark: "I want at least state 88". MongoDB calls that a causally consistent session
# When is old all right? | A product page, a counter, a report: yes. Stock when buying, or a balance: no.
f: reports, product page | t
n: | t | | Decide it for each page, not for the whole system
`),
table(["Idea","Kafka","MongoDB","Redis","Elasticsearch"],["Who writes?","partition leader","primary","master","primary shard"],["Copy","follower","secondary","replica","replica shard"],["Safely saved","acks=all + min.insync.replicas=2","w: \"majority\"","WAIT (without a guarantee after a failover)","all in-sync copies"],["Who elects?","KRaft controllers","the members themselves","Sentinel, or the masters in the cluster","master-eligible nodes"],["If only a minority is left","NotEnoughReplicas when writing","no primary, read only","cluster stops for these slots (default)","no master: no changes to the cluster"]),
cards(["The arithmetic of majorities","teal","1 voter: survives 0","3 voters: survive 1","5 voters: survive 2","2 or 4: no better than 1 or 3"],["Copies aren't backups","red","DROP is copied as well","A backup is somewhere else and from an earlier time","Practise restoring it once a quarter"],["Two numbers for every system","gold","RPO: how much may be lost?","RTO: how long may it take?","Ask the business. The answer decides the price"])
);
ask("choose","Your system has 3 copies, and you write with \"one is enough\". The leader dies immediately after confirming. What can happen?",["Nothing, there are 3 copies","The confirmed write may be lost","All data is lost","The other two refuse"],1,"It may not have been copied yet. That's why there's acks=all and w: majority.");
ask("choose","Why three availability zones rather than two?",["It's cheaper","With two, one of them always holds the majority, and if it fails, everything stands still","Two are forbidden","For speed"],1,"With one voter in each of three zones, any one may fail.");
