into("kafka",
anim("A diary, not a mailbox","The log and its offsets",`
box p 0,0.4,2.2 Shop | writes | b
box a 3,0.4,1.7 0 | order A | x
box b 4.9,0.4,1.7 1 | order B | x
box? c 6.8,0.4,1.7 2 | order C | t
box? d 8.7,0.4,1.7 3 | order D | t
box m 3,1.9,2 Mail | next: 0 | g
box s 3,3,2 Statistics | next: 0 | v
note n 0,4.4,11.8 A topic is a diary. You only ever write at the end | | x
# Write | Every entry gets the next number: its <b>offset</b>. Nothing is changed or crossed out.
p>a | b
kafka$ kafka-topics.sh $BS --create --topic diary-a --partitions 1
~ Created topic diary-a.
+c d
n: | b | | $BS stands for: --bootstrap-server localhost:9092
# Read | The mail service reads along, and remembers how far it's got. The entries stay.
m @6.8,1.9
m: next: 2 | g
kafka$ seq 0 3 | kafka-console-producer.sh $BS --topic diary-a; kafka-console-consumer.sh $BS --topic diary-a --from-beginning --max-messages 2
~ 0
~ 1
~ Processed a total of 2 messages
n: | g | | In a mailbox, the letter would be gone now. Here it isn't
# A second reader | Statistics starts at the beginning, at its own speed. They don't disturb each other.
s @4.9,3
s: next: 1 | v
n: | v | | Each group has its own bookmark
# Made a mistake? | Put the bookmark back and read everything again.
m @3,1.9
m: next: 0 | g
n: | t | | That's the big difference from a classic queue: you can repeat history
# Not for ever | After 7 days (default), the oldest pages are thrown out, whether read or not.
a: deleted | x
b: deleted | x
m: too late! | r
n: | r | | Anyone who sleeps for longer than that misses something. So watch how far behind the readers are
`),
anim("Which lane?","Key and partition",`
box p 0,1.6,2.6 Order events | | b
box h 3.6,1.6,2.4 hash(key) | mod 3 | v
box p0 7.4,0.2,4.4 Partition 0 | | x
box p1 7.4,1.6,4.4 Partition 1 | | x
box p2 7.4,3,4.4 Partition 2 | | x
note n 0,4.5,11.8 One diary is too slow for a million customers. So split it into three | | x
# The key decides | Same key, same partition. Always.
p>h key: ana | b
h>p1 | v
p1: ana: ordered | t
# Again Ana | "Paid" comes to the same place, behind "ordered". The order is right.
p>h key: ana | b
h>p1 | v
p1: ana: ordered, ana: paid | t
n: | t | | Within a partition, the order is guaranteed. Between partitions, it isn't
# Somebody else | Ben may land somewhere else. Then both can be worked on at the same time.
n: | t | | Ben's messages don't have to wait for Ana's. That's where the speed comes from
p>h key: ben | b
h>p2 | v
p2: ben: ordered | t
# Without a key | Spread out, nicely even. But "paid" may be read before "ordered".
p>h no key | r
h>p0 | r
p0: paid?? | r
n: | r | | So ask: for whom must the order be right? That's your key
# More partitions later | From 3 to 6: now hash mod 6. Ana lands somewhere else from today on.
h: mod 6 | r
p1: ana: old events | g
p0: ana: new events | r
n: | r | | So plan a few more partitions from the beginning, for example 12
`),
anim("Share the work","The consumer group",`
box p0 0,0.1,3 Partition 0 | | b
box p1 0,1.3,3 Partition 1 | | b
box p2 0,2.5,3 Partition 2 | | b
box a 6,0.1,3 Worker 1 | | t
box? b 6,1.3,3 Worker 2 | | t
box? c 6,2.5,3 Worker 3 | | t
box? d 6,3.7,3 Worker 4 | | x
note n 0,5,11.8 One team, the "mail" group, sends the confirmations | | x
# One worker | Takes all three partitions.
p0>a | b
&p1>a | b
&p2>a | b
a: 0, 1 and 2 | g
# A second and a third join | Kafka shares them out again. Each partition has exactly <b>one</b> reader in the group.
+b c
p0>a | b
&p1>b | b
&p2>c | b
a: 0 | t
b: 1 | t
c: 2 | t
n: | t | | That way, nobody sends a mail twice, and the order stays right
# A fourth | There's no partition left. It sits on the bench.
+d
d: has nothing to do | r
n: | r | | The number of partitions is the upper limit for the workers in a group
# One falls over | After a while without a sign of life, its partition is given to another one.
b: dead | r
p1>d | b
d: 1 | t
n: | t | | The bench wasn't quite useless after all. The new one starts at the saved bookmark
`),
anim("How far behind are you?","Consumer lag",`
box p 0,1,2.6 Producers | 1,000 a second | b
disk t 3.6,1,3 Topic | 6 partitions | x
box c 8,1,3.8 Mail service | reads 1,000 a second | t
box l 0,2.5,11.8 Lag | 0 | t | 0
note n 0,3.9,11.8 End of the diary minus bookmark: that's the lag | | x
# In balance | What comes in goes out again.
p>t*3 | b
t>c*3 | t
l: about 200 | t | 2
# Sale! | Three times as much comes in. The mail service manages the same as always.
p: 3,000 a second | r
p>t*6 | r
t>c*3 | g
l: + 2,000 every second | g | 40
n: | g | | Nothing breaks, nothing is lost. Kafka is the buffer. But the mails arrive later and later
# Look at it | LAG, for each partition. Here: 5 written, nobody has read yet.
n: | b | | The bookmark is at 0, the end at 5: five are still waiting
kafka$ kafka-topics.sh $BS --create --topic lag-a --partitions 1
~ Created topic lag-a.
kafka$ seq 5 | kafka-console-producer.sh $BS --topic lag-a; kafka-consumer-groups.sh $BS --group mail-a --topic lag-a --reset-offsets --to-earliest --execute | grep -v '^$' | awk '{print $1,$2,$3,$4}'
~ GROUP TOPIC PARTITION NEW-OFFSET
~ mail-a lag-a 0 0
kafka$ kafka-consumer-groups.sh $BS --describe --group mail-a 2>/dev/null | grep lag-a | awk '{print "end:",$5,"bookmark:",$4,"LAG:",$6}'
~ end: 5 bookmark: 0 LAG: 5
# More workers | Five instead of one, as long as there are enough partitions.
c: 5 workers: 5,000 a second | t
t>c*6 | t
l: getting less | t | 15
n: | t | | The alarm belongs on "lag has been growing for 10 minutes", not on a fixed number
`));
