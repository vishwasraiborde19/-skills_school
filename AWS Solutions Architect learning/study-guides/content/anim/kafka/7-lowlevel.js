// Sources: kafka.apache.org/41 message format, DefaultRecordBatch.java, KIP-227
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("kafkalog",anim("=One record, varint by varint","The record format inside a batch (magic 2)",`
box b 0,0.2,11.9 Record batch | header 61 bytes, then the records | b
box l 0,1.8,2.2 length | | x
box m 2.5,1.8,2.8 attributes, deltas | | x
box k 5.6,1.8,2.8 key | | x
box v 8.7,1.8,3.2 value, headers | | x
note n 0,3.4,11.9 A topic with small events: order number as the key, a few bytes as the value. How much does Kafka add per record? | | x
# Numbers of variable length | 7 bits per byte. The top bit says "one more byte follows". ZigZag first turns small negative numbers into small positive ones.
>>> def varint(n):
...     n = (n << 1) ^ (n >> 63); out = []
...     while n > 127: out.append(n % 128 + 128); n //= 128
...     return bytes(out + [n])
>>> [varint(x).hex(" ") for x in (0, -1, 1, 63, 64, 300)]
~ ['00', '01', '02', '7e', '80 01', 'd8 04']
n: | b | | The same encoding as in Protobuf. -1 is needed often: it means "no key"
# Differences instead of values | Time and offset are in the batch header once, in 8 bytes each. A record only stores the distance to it.
m: 00, +3 ms, +2 | t
>>> meta = bytes([0]) + varint(3) + varint(2)
>>> meta.hex(" ")
~ '00 06 04'
n: | t | | Three bytes instead of 17. That's why larger batches pay off, even without compression
# Key and value | Each with its length in front. Kafka doesn't look inside.
>>> key, value = b"o-4711", b'{"status":"paid"}'
>>> body = meta + varint(len(key)) + key + varint(len(value)) + value + varint(0)
k: 1 + 6 bytes | t
v: 1 + 17 + 1 bytes | t
n: | t | | The last byte is the number of headers: 0
# The whole record | The length comes last, and stands first.
>>> record = varint(len(body)) + body
>>> len(record), len(record) - len(key) - len(value)
~ (30, 7)
l: 1 byte | t
b: 61 + 30 + 30 + 30 … bytes | t
n: | t | | 7 bytes of overhead per record. With one record per batch it would be 68
# Compression | It covers all records of the batch together. The header stays readable, so the broker needn't unpack them to find offsets.
l: compressed | v
m: compressed | v
k: compressed | v
v: compressed | v
n: | v | | Similar records next to each other shrink best. linger.ms and batch.size decide how many there are
`));
low("kafkagroup",anim("=Fetch sessions: only say what has changed","Incremental fetch requests (KIP-227)",`
box f 0,0.3,3.2 Follower | copies 2,000 partitions | b
box s 8.7,0.3,3.2 Leader | | v
box w 4.2,0.3,3.6 Request | – | x
box c 8.7,2.2,3.2 Session cache | 1,000 slots | x
note n 0,3.9,11.9 A quiet cluster at night. Almost nothing is written, but the network cards still have work to do | | x
# A full request | For each partition 32 bytes: number, epoch, offset, log start, maximum size. Several times a second.
f>s all 2,000 | b
w: 64 KB, for 0 new messages | r
>>> fields = {"partition": 4, "leader epoch": 4, "fetch offset": 8, "last epoch": 4, "log start": 8, "max bytes": 4}
>>> sum(fields.values()) * 2000
~ 64000
n: | r | | The size depends on the number of partitions, not on the data
# Open a session | Session ID 0 and epoch 0 mean: remember this list. The leader answers with a random number of 32 bits.
f>s ID 0, epoch 0 | b
s>c | v
c: 0x5F3A…: 2,000 partitions | t
s>f ID 0x5F3A… | t
w: full, one last time | g
n: | v | | The leader now holds the list with all offsets in its memory
# From now on, only differences | A partition is only in the request if its offset, its log start or its maximum size has changed, or if it's added or removed.
f>s ID, epoch 1 | t
w: 3 partitions, 96 bytes | t
s>f only 3 with data | t
n: | t | | The epoch goes up by one with each request. So both notice if one gets lost
# A gap | The leader has restarted, or the epoch doesn't match.
c: unknown | r
s>f FETCH_SESSION_ID_NOT_FOUND | r
f>s ID 0, epoch 0 | b
w: full again | g
n: | g | | Not a fault, no data is lost. Just a new start with a full request
# When the slots run out | 1,000 per broker (<code>max.incremental.fetch.session.cache.slots</code>). Followers may push out consumers. Others only go after two minutes.
c: 1,000 of 1,000 | r
w: many full requests | r
n: | r | | Thousands of consumers and a sudden rise in CPU and network: look at the metric IncrementalFetchSessionEvictionsPerSec
`));
low("kafkatxn",anim("=The transaction marker, byte by byte","Control batches with ABORT and COMMIT",`
box a 0,0.3,2.6 Offset 100 | txn A, order | b
box b 2.9,0.3,2.6 Offset 101 | txn B, order | v
box c 5.8,0.3,2.6 Offset 102 | | x
box d 8.7,0.3,3.2 Offset 103 | | x
box r 0,2.2,5.5 Consumer with read_committed | | x
box p 6.4,2.2,5.5 .txnindex | aborted transactions | x
note n 0,3.9,11.9 Data is written to the log at once, long before anybody knows if the transaction succeeds. How does a consumer find out? | | x
# Two bits in the header | Bit 4 of the attributes: "belongs to a transaction". Bit 5: "this is a control batch, not data".
>>> transactional, control = 1 << 4, 1 << 5
>>> hex(transactional), hex(transactional + control)
~ ('0x10', '0x30')
a: attributes 0x10 | b
b: attributes 0x10 | v
n: | b | | The producer ID in the batch header says which transaction it is
# The marker | The coordinator has it written to every partition of the transaction. It's a batch with exactly one record. The key: version and type, 16 bits each.
>>> from struct import pack
>>> pack(">hh", 0, 1).hex(" "), pack(">hh", 0, 0).hex(" ")
~ ('00 00 00 01', '00 00 00 00')
c: B: ABORT, type 0 | r
d: A: COMMIT, type 1 | t
n: | g | | A marker takes up an offset of its own. That's why offsets have gaps, and "end minus start" isn't the number of messages
# Which ones are aborted? | The broker notes aborted transactions in an index file next to the segment: producer ID, first and last offset.
c>p | r
p: B: 101 to 102 | r
n: | r | | The data of B stays in the log. Nobody deletes it, not even after an abort
# The consumer reads | The fetch answer contains the list of aborted transactions. The consumer skips their batches itself.
p>r | r
a>r | t
b/r | r
r: gets 100, skips 101, 102, 103 | t
n: | t | | The filter is in the client. With read_uncommitted, it would get 101 as well
# A transaction that doesn't end | A producer hangs. Without a marker, the last stable offset (LSO) doesn't move.
d: no marker yet | r
r: waits at 100 | r
n: | r | | read_committed consumers stand still, for all producers on this partition, until transaction.timeout.ms has passed
`));
ask("kin","A partition runs from offset 0 to 999, but a consumer with read_committed only counts 940 messages. Is something lost?",["Yes, 60 messages","Not necessarily: markers use up offsets, and aborted messages are skipped","The consumer is broken","The offsets are wrong"],1,"Each COMMIT or ABORT marker takes an offset, too. Compaction also leaves gaps.");
terms("kafka",`Varint: A number stored in as few bytes as it needs, 7 bits per byte.
Fetch session: The leader remembers which partitions a reader wants, so requests only contain changes.
Control batch: A batch written by Kafka itself, with a COMMIT or ABORT marker.`);
