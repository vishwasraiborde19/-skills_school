// Loaded into the storage module by 5-internals.js
const firstLook=anim("Where's message 4,711,000?","Kafka on the disk",`
box q 0,1.3,2.6 Reader | from 4,711,000 | b
box a 4,0.1,3.6 000…0.log | 0 – 1,999,999 | x
box b 4,1.3,3.6 000…2000000.log | 2,000,000 – 4,699,999 | x
box c 4,2.5,3.6 000…4700000.log | from 4,700,000 | x
box i 8.6,2.5,3.2 .index | | x
note n 0,4,11.8 A partition is a folder with files. 1 GB each, by default | | x
# Which file? | The name says where it begins. So: the third one.
q>c | b
c: here! | t
n: | t | | These files are called segments. Kafka only ever appends to the newest one
# Where in the file? | The index has an entry for about every 4 KB: "4,710,950 is at byte 38,114,207".
c>i | v
i: 4,710,950: byte 38,114,207 | v
n: | v | | It's tiny and lies completely in memory
# Jump and read on | Jump to there, and read the last few forwards.
i>c jump | t
c>q | t
q: found | t
n: | t | | It takes the same time whether there's 1 GB or 1 TB
# See for yourself | There's a tool that takes a segment apart.
n: | t | | The file name is the first offset: 0 here, because the topic is new
kafka$ kafka-topics.sh $BS --create --topic seg-a --partitions 1 | tail -1
~ Created topic seg-a.
kafka$ echo "lamp" | kafka-console-producer.sh $BS --topic seg-a; kafka-dump-log.sh --files $(ls -d /tmp/*/seg-a-0 | head -1)/00000000000000000000.log --print-data-log | grep -o 'payload: .*'
~ payload: lamp
q: . | b
# Deleting | Whole files, never single messages. That's why it's so cheap.
a: older than 7 days: gone | r
n: | g | | And why old messages sometimes live longer than 7 days: a file only goes when even its newest message is that old
# Why is it so fast? | Read one after the other, in batches, and send straight from the operating system's memory to the network.
c>q straight through | t
n: | t | | It's called zero copy (sendfile). With TLS, that shortcut doesn't work: more CPU
`);
