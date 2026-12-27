// ===== ARCHITECTURE AND INTERNALS =====   Lines with redis> are run by content/anim/dbtest.js
mod("redis","rin",{id:"redisarch",title:"Architecture: the event loop and the wire protocol",short:"Architecture",blurb:"One thread, thousands of connections, a protocol you can type by hand, and why pipelining is ten times faster.",
lede:"Redis executes your commands with <b>one single thread</b>, and still manages 100,000 a second and more. The secret: it never waits. Here you see what it does in one round, what goes over the line byte by byte, and where the time is really lost.",
tags:["event loop","epoll","RESP","pipelining","io-threads","serverCron","output buffer"],
analogy:{icon:"👩‍🍳",t:"The cook at the counter",p:"A cook serves 1,000 guests alone. They never stand beside a guest who's still thinking. They look: <b>who has an order ready?</b> Takes all of them, cooks one after the other, and puts the plates on the counter. The walk to the table (<b>the network</b>) takes much longer than the cooking. So order <b>ten dishes at once</b>."},
remember:["One thread executes. Everything in memory, never waiting for a disk or a client.","The network is the slow part: 0.2 ms there and back, 0.001 ms for the command itself.","Pipelining: many commands in one go. The easiest way to be ten times faster."],
traps:["Sending 1,000 GETs one after the other in a loop. Take MGET or a pipeline.","Turning on io-threads and hoping that slow commands become faster. They only help with the network."],
qc:[{q:"One client sends KEYS * on 10 million keys. What do the others notice?",o:["Nothing","They all wait until it has finished","Only reading is slow","They're moved to another thread"],a:1,e:"There's only one thread for commands. SCAN does it in small bites."},{q:"200 commands, one at a time, with 0.5 ms network time each. How long does it take, and how long with a pipeline?",o:["100 ms and about 1 ms","1 ms and 1 ms","100 ms and 100 ms","10 s and 1 s"],a:0,e:"200 × 0.5 = 100 ms of pure waiting. In the pipeline, you only wait once."}]},`
Event loop: The endless round: who has something? Do it. Answer. And again.
epoll: The question to Linux: "which of my 10,000 connections has something to read?"
RESP: The language on the line. Readable text with lengths.
Pipelining: Sending many commands without waiting for each answer.
Round trip: There and back over the network.
io-threads: Helpers for reading and writing on the network. They don't execute commands.
Output buffer: Answers that a client hasn't fetched yet.`,
{h:"Watch it happen"},
firstLook,
anim("One round of the loop","What Redis does thousands of times a second",`
box a 0,0.1,2.2 Client 1 | GET a | b
box b 0,1.3,2.2 Client 2 | INCR n | b
box c 0,2.5,2.2 9,998 others | nothing | x
box e 3.4,1.3,2.4 Who has something? | | x
box q 6.8,0.1,2.4 Input | | x
box x 6.8,1.3,2.4 Execute | | x
box o 6.8,2.5,2.4 Answers | | x
disk f 10,1.3,1.8 AOF | | x
note n 0,3.9,11.8 10,000 connections are open. Two of them want something | | x
# Ask Linux | One question for all 10,000: epoll. The answer: only 1 and 2.
a>e | b
&b>e | b
e: 2 ready | t
n: | t | | The 9,998 others cost nothing but a little memory
# Read and understand | The bytes become commands.
e>q | b
q: GET a, INCR n | b
# One after the other | Look in the hash table, done. About 1 microsecond each.
q>x | t
x: GET a, then INCR n | t
o: "7", 42 | t
# Before going to sleep | First into the log file, then the answers go out. In exactly this order.
x>f INCR n | v
f: + INCR n | v
n: | v | | With appendfsync always, it also waits for the disk here. With everysec, a second thread does that
# Send | All the answers go out in one go.
!a b
a: "7" | t
b: 42 | t
o: . | x
# Ten times a second: tidying up | Expired keys, statistics, enlarging hash tables. In very small portions.
x: serverCron | g
redis> CONFIG GET hz
~ 1) "hz"
~ 2) "10"
n: | g | | If that's all there is to do, it goes to sleep until the next one comes
`),
anim("What goes over the line?","RESP, byte by byte",`
box c 0,0.4,2.6 Client | SET a 7 | b
box w 3.8,0.4,4.4 On the line | | x
box s 9.4,0.4,2.4 Redis | | t
box p1 0,2,2.2 *3 | 3 parts | b
box p2 2.4,2,2.2 $3 SET | 3 characters | b
box p3 4.8,2,2.2 $1 a | 1 character | b
box p4 7.2,2,2.2 $1 7 | 1 character | b
note n 0,3.3,11.8 You could type it by hand. The protocol is called RESP | | x
# A command is a list | An asterisk and the number of parts. Then for each part: a dollar, its length, and the text.
c>w | b
w: *3 $3 SET $1 a $1 7 | b
!p1 p2 p3 p4
n: | b | | Because of the length in front, Redis never has to search for the end. And any bytes are allowed, even pictures
# The answer | The first character says what it is. + is a simple yes.
w>s | b
s>w +OK | t
w: +OK | t
# A number | A colon.
w: :8 | t
n: | t | | That's the answer to INCR a
# A text, and nothing at all | A dollar with the length. And minus one means: it doesn't exist.
w: $1 8 or $-1 | g
# An error | A minus, and the first word is the kind of error.
w: -WRONGTYPE Operation … | r
n: | r | | You'd get that for LLEN a: a is a number, not a list
# Try it by hand | Without a client. The answers here are real.
$ exec 3<>/dev/tcp/127.0.0.1/6379
$ printf '*2\\r\\n$4\\r\\nINCR\\r\\n$1\\r\\na\\r\\n' >&3; head -1 <&3
~ :8
n: | v | | HELLO 3 switches on RESP3: it also has real lists of pairs, true/false, and messages without being asked
`),
anim("Ten letters in one envelope","Pipelining, measured",`
box a 0,0.2,2.8 One at a time | | b
box r 9,0.2,2.8 Redis | | t
box b 0,1.6,2.8 16 at a time | pipeline | v
box s 9,1.6,2.8 Redis | | t
box t1 3.4,0.2,5 commands a second | | x | 0
box t2 3.4,1.6,5 commands a second | | x | 0
note n 0,3,11.8 100,000 times SET, with 50 connections. Measured in a container | | x
# One at a time | Send, wait, get the answer. Most of the time, both sides do nothing.
a: waiting … | g
t1: 93,000 | g | 8
n: | g | | Every command costs a system call for reading and one for writing. That takes longer than the command
# 16 in one go | One packet there, one packet back.
b: 16 commands | t
t2: 1,110,000 | t | 100
s: 16 × in one go | t
n: | t | | Twelve times as fast, without any change to the server
# Measure it yourself | -P is the size of the pipeline.
$ redis-benchmark -q -n 100000 -c 50 -t set,get
$ redis-benchmark -q -n 100000 -c 50 -P 16 -t set,get
# Is it a transaction? | No. Commands from others may slip in between. If that mustn't happen: MULTI or a Lua script.
n: | g | | And not a million in one go: the answers have to be kept in memory. 100 to 1,000 is a good size
`),
table(["Who works?","What does it do?","Setting"],
["Main thread","Executes all commands, expiry, eviction, cluster","—"],
["I/O threads","Read, take apart, and write on the network","<code>io-threads</code>, default 1 (off). From 4 cores on: 2 to 4"],
["bio threads","Close files, fsync, free large objects (UNLINK)","By itself"],
["Child process","Writes a snapshot or a new AOF","Only when needed, by fork"],
["jemalloc thread","Gives memory back","<code>jemalloc-bg-thread yes</code>"]),
table(["First character","Meaning","Example"],
["<code>+</code>","Simple text","<code>+OK</code>"],["<code>-</code>","Error","<code>-ERR unknown command</code>"],["<code>:</code>","Whole number","<code>:42</code>"],["<code>$</code>","Text with its length","<code>$5 hello</code>, <code>$-1</code> = nothing"],["<code>*</code>","List","<code>*2 …</code>"],["<code>%</code> (RESP3)","Pairs","Answer of HGETALL"],["<code>&gt;</code> (RESP3)","Message without being asked","Client-side caching: \"a has changed\""]),
code("Pipeline in Python","python",`import redis                                   # pip install redis
r = redis.Redis(decode_responses=True)         # contains a pool of connections: one object is enough

# Slow: 1,000 times there and back
for i in range(1000):
    r.set(f"user:{i}", i)

# Quick: one envelope
with r.pipeline(transaction=False) as p:       # True would put MULTI/EXEC around it
    for i in range(1000):
        p.set(f"user:{i}", i, ex=3600)
    answers = p.execute()                      # list with 1,000 answers`),
cards(["How fast is one command?","accent","GET, SET, INCR, HGET: about 1 µs","ZADD, ZRANK with a million entries: a few µs","HGETALL, LRANGE 0 -1, SMEMBERS: grows with the size","KEYS, FLUSHALL without ASYNC: stops everything"],["Why not several threads?","blue","No locks, so no waiting and no deadlock","Every command is atomic, without your doing anything","Need more? Several Redis processes: that's what Cluster is"]));

ask("rin","What does Redis do while 9,999 of 10,000 connected clients are silent?",["It asks each one regularly","Nothing: Linux reports only the connections that have something","It closes them","It starts a thread for each"],1,"epoll reports what's ready. Silent connections only cost some memory.");
ask("rin","What does $-1 mean as an answer?",["An error","The key doesn't exist (nil)","The number minus one","An empty text"],1,"An empty text would be $0.");
ask("rop","INFO shows one CPU core at 100%, mostly for network reading and writing. Commands are all quick. What can help?",["io-threads 4","maxmemory","appendfsync always","A larger hz"],0,"I/O threads take the network work off the main thread. Pipelining on the client's side helps as well.");

mod("redisarch","rin",{id:"redismem",title:"What's in the memory: tables, packed lists and trees",short:"Data structures",blurb:"How a key is found, how a table grows without a break, and why one more element can cost eighteen times the memory.",
lede:"For you, a set is a set. For Redis, there are <b>three quite different ways of storing it</b>, and it changes over silently. If you know when, you can put many times more into the same memory. All the sizes here are measured with Redis 8.12.",
tags:["dict","rehash","listpack","intset","quicklist","btree","embstr","MEMORY USAGE"],
analogy:{icon:"🧳",t:"The suitcase and the wardrobe",p:"Ten things fit into a <b>suitcase</b> (listpack): tightly packed, you just look through it. For a thousand things, you need a <b>wardrobe</b> with drawers and labels (hash table): you find everything at once, but the furniture itself takes up room. Redis buys the wardrobe as soon as the suitcase is full, and <b>never goes back</b> to the suitcase."},
remember:["All the keys are in a hash table: finding one takes the same time with 100 or with 100 million.","Small collections are packed in one piece of memory. That saves a factor of 5 to 18.","The limits: hash 512 fields, set of numbers 512, sorted set 128, each value at most 64 bytes."],
traps:["One long value of 65 bytes in a small hash. The whole hash is converted.","Millions of tiny keys with long names. The name is stored with each one."],
qc:[{q:"A set with 512 numbers takes 1 KB. You add one more. Now it's 19 KB. Why?",o:["A leak","From 513 on, it's a real hash table instead of a packed list of numbers","The number was very large","Backups are included"],a:1,e:"set-max-intset-entries is 512. That's the measured value."},{q:"Redis has to double its table for 50 million keys. Does it stop for that?",o:["Yes, for several seconds","No: it moves a small piece with each command","Only at night","It refuses new keys"],a:1,e:"Incremental rehashing: for a while, there are two tables."}]},`
Hash table: From the name, a number is calculated, and it says in which drawer to look.
Rehash: Moving to a table twice as large.
Listpack: Many small values packed one after the other in one piece of memory.
Intset: A sorted, packed list of whole numbers.
Quicklist: A chain of listpacks. That's how long lists are stored.
Encoding: The way Redis is storing the value at the moment.
Pointer: An address in memory, 8 bytes. Many small objects need many of them.`,
{h:"Watch it happen"},
anim("The table grows while the shop is open","Incremental rehash",`
box k 0,1.4,2.6 GET user:7 | | b
box h 3.4,1.4,2.2 Hash | | v
box a 6.6,0.2,5.2 Table 1: 4 drawers | 4 keys: full | g
box? b 6.6,2.6,5.2 Table 2: 8 drawers | empty | x
note n 0,4,11.8 Real tables have millions of drawers. Always a power of two | | x
# Finding | The hash of the name gives a large number. The last bits are the drawer.
k>h user:7 | b
h: …0110 | v
h>a drawer 2 | v
n: | v | | With 4 drawers, two bits count: 10, that's drawer 2
# Full | As many keys as drawers: time for a table twice the size. But 50 million at once would take seconds!
+b
n: | g | | So: put the new one beside it, and move bit by bit
# Moving in small steps | With each command, one drawer moves. And ten times a second, 1 ms worth more.
a: moving: drawer 0 | g
a>b drawer 0 | t
b: 1 key | t
# In the meantime | It looks in both tables. New keys only go into the new one.
h>a not here | g
h>b here! | t
b: 3 keys | t
# Finished | The old one is thrown away.
a: gone | x
b: 5 keys, room for 8 | t
n: | t | | For a short time, it needs memory for both. With 100 million keys, that's 2 GB more. Plan for it
`),
anim("Suitcase or wardrobe?","One more element, and everything's different",`
box z 0,0.1,3.4 Sorted set | 128 entries | t
box z2 4.4,0.1,3 listpack | 944 bytes | t
box z3 8.4,0.1,3.4 | | x
box h 0,1.4,3.4 Hash | 512 fields | t
box h2 4.4,1.4,3 listpack | 4,400 bytes | t
box h3 8.4,1.4,3.4 | | x
box s 0,2.7,3.4 Set of numbers | 512 numbers | t
box s2 4.4,2.7,3 intset | 1,052 bytes | t
box s3 8.4,2.7,3.4 | | x
note n 0,4,11.8 Everything's packed. Measured with MEMORY USAGE | | x
# Sorted set: number 129 | The suitcase is full. A tree and a table are built.
z: 129 entries | r
z3: btree: 7,172 bytes | r
n: | r | | 7.6 times as much, for one more entry
# Hash: field 513 | Here, too, the whole hash is rebuilt.
h: 513 fields | r
h3: hashtable: 22,927 bytes | r
# Set: number 513 | The packed numbers become a hash table.
s: 513 numbers | r
s3: hashtable: 18,933 bytes | r
n: | r | | 18 times as much
# Watch it change | 128 entries, and then one more.
redis> EVAL "for i=1,128 do redis.call('ZADD','z',i,'m'..i) end return redis.call('OBJECT','ENCODING','z')" 0
~ "listpack"
redis> ZADD z 129 m129
~ (integer) 1
redis> OBJECT ENCODING z
~ "btree"
# Why not always packed? | In the suitcase, you have to look through everything. With 128 things, that's quick. With a million, it isn't.
n: | t | | You can raise the limits: hash-max-listpack-entries. Saves memory, costs a bit of CPU
`),
anim("What does a key really cost?","A million sessions",`
box a 0,0.2,5.6 A: one key per field | session:4711:name, … | r
box b 0,1.6,5.6 B: one hash per session | s:4711 with 5 fields | t
box ra 6.4,0.2,5.4 Entries in the table | | x | 0
box rb 6.4,1.6,5.4 Entries in the table | | x | 0
note n 0,3,11.8 A million sessions with 5 small fields each | | x
# A: five keys each | Each key needs an entry in the big table, its name, and the value.
ra: 5,000,000 | r | 100
redis> SET session:4711:name ana
~ OK
redis> MEMORY USAGE session:4711:name
~ (integer) 48
# B: one hash | One entry, and the five fields are packed one after the other.
rb: 1,000,000 | t | 20
redis> HSET s:4711 name ana lang pt cart 3 seen 171 role user
~ (integer) 5
redis> MEMORY USAGE s:4711
~ (integer) 82
redis> OBJECT ENCODING s:4711
~ "listpack"
# Compare | 5 × 48 = 240 bytes against 82. Almost three times as much for the same data.
ra: 240 bytes per session | r | 100
rb: 82 bytes per session | t | 34
n: | t | | Plus 8 to 16 bytes per key in the big table, in both cases
# An expiry date per field? | That's possible as well, since 7.4. In the past, it was the reason against hashes.
redis> HEXPIRE s:4711 60 FIELDS 1 cart
~ 1) (integer) 1
n: | t | | Short names help, too: s:4711 instead of session:4711 saves 6 bytes, a million times
`),
anim("Who's in 48,213th place?","Sorted sets: a table and a tree",`
box q 0,1.4,2.6 ZRANK | ana? | b
box d 3.6,0.2,3.2 Table | name to points | x
box t 3.6,2.6,3.2 Tree, root | 100,000 below | x
box l 8.4,1.4,3.4 Left branch | 48,000 below | x
box r 8.4,2.6,3.4 Right branch | 52,000 below | x
note n 0,4,11.8 A leaderboard with 100,000 players | | x
# Two structures for one thing | ZSCORE looks in the table: straight there.
q>d ana | b
d: ana: 7,310 | t
n: | v | | The tree is sorted by points. The table finds the points for a name
# And the place? | Go down the tree with 7,310 points, and count along.
d>t 7,310 | v
t: which way? | v
t>r to the right | v
l: skipped: 48,000 | g
n: | v | | What's on the left needn't be counted: the branch knows how many are in it
# There | 48,000 skipped, and 213 more before ana.
r: + 213 | t
r>t | t
q: place 48,213 | t
n: | t | | About 17 steps instead of 48,213. That's what's meant by O(log N)
# From … to … | The top ten: go to the edge once, and then simply along the leaves.
redis> ZADD board 50 ana 80 ben 65 cleo
~ (integer) 3
redis> ZREVRANGE board 0 1 WITHSCORES
~ 1) "ben"
~ 2) "80"
~ 3) "cleo"
~ 4) "65"
redis> ZREVRANK board ana
~ (integer) 2
n: | g | | Before Redis 8.12, it was a skiplist: a list with express lanes. The result and the speed class are the same
`),
table(["Type","Small and packed","Up to","After that"],
["String","<code>int</code> (whole number), <code>embstr</code> (name and value in one block)","About 40 characters","<code>raw</code>: a block of its own"],
["Hash","<code>listpack</code>","512 fields, 64 bytes per value","<code>hashtable</code>"],
["Set","<code>intset</code> for numbers, <code>listpack</code> for text","512 numbers, or 128 texts of 64 bytes","<code>hashtable</code>"],
["Sorted set","<code>listpack</code>","128 entries, 64 bytes","<code>btree</code> plus table (before 8.12: skiplist)"],
["List","<code>listpack</code>","8 KB (<code>list-max-listpack-size -2</code>)","<code>quicklist</code>: a chain of 8 KB pieces"],
["Stream","Tree with listpacks","100 entries or 4 KB per piece","Always the same"]),
code("Where has the memory gone?","bash",`redis-cli --bigkeys                      # the largest one of each type (by number of elements)
redis-cli --memkeys                      # the largest ones in bytes
redis-cli MEMORY USAGE cart:77 SAMPLES 0 # exactly, for one key
redis-cli OBJECT ENCODING cart:77
redis-cli INFO memory | grep -E 'used_memory_human|used_memory_rss_human|mem_fragmentation_ratio'
redis-cli MEMORY DOCTOR                  # a diagnosis in words

# Delete a large one without stopping everything
redis-cli UNLINK big:list                # out of sight at once, cleaned up in the background`),
cards(["Save memory, in this order","teal","An expiry date for everything that may go","Hashes instead of many keys","Short names for keys and fields","Compress large values yourself, from about 1 KB on","Only then: a bigger machine"],["used_memory and rss","gold","<code>used_memory</code>: what Redis has asked for","<code>rss</code>: what Linux really gives","rss much larger: fragmentation. <code>activedefrag yes</code> helps","rss smaller: something's in the swap file. Bad!"]));

ask("rin","A hash has 30 fields. One of them gets a value of 200 characters. What happens?",["Nothing","The whole hash changes from listpack to hashtable","The value is cut off","An error"],1,"hash-max-listpack-value is 64 bytes. Put long texts into a key of their own.");
ask("rin","Why can Redis tell the place of a player among 100,000 so quickly?",["It counts them all, only very fast","Each branch of the sorted tree knows how many entries are below it","It's stored with each player","It estimates"],1,"So whole branches can be skipped.");
ask("rop","mem_fragmentation_ratio is 1.9 with 10 GB of data. What does that mean?",["Everything's fine","Redis occupies almost 19 GB: there are many holes in the memory","9 GB of keys have been lost","The disk is fragmented"],1,"activedefrag yes, or a restart of the replica followed by a failover.");

mod("cachepat","rin",{id:"redisexp",title:"Forgetting: expiry and eviction inside",short:"Expiry & eviction",blurb:"When an expired key really goes, how LRU works without a list, and what the LFU counter counts.",
lede:"A cache must be able to forget. Redis does it in two situations: <b>the time is up</b> (expiry), or <b>the memory is full</b> (eviction). Both are done with clever shortcuts, because looking at all keys would take far too long.",
tags:["TTL","lazy expire","active expire","maxmemory","LRU","LFU","LRM","sampling","noeviction"],
analogy:{icon:"🥛",t:"The fridge at work",p:"Nobody checks all the yoghurts every day. If you <b>reach for one</b> and it's out of date, you throw it away (lazy). Now and then, somebody picks out <b>20 at random</b> (active). And if the fridge is <b>full</b>, you look at five, and throw out the one that hasn't been touched for the longest time (eviction)."},
remember:["Expired keys are never handed out, even if they're still in the memory.","Without maxmemory, Redis takes all the memory there is, until Linux kills it.","For a cache: allkeys-lru or allkeys-lfu. For data that must stay: noeviction, and an alarm."],
traps:["maxmemory set, but the policy left at noeviction in a cache. When it's full, all writing fails.","A million keys that all expire at the same second. Add a random part to the TTL."],
qc:[{q:"The policy is volatile-lru, and no key has a TTL. The memory is full. What happens on SET?",o:["The oldest key is deleted","An error (OOM), as there's nothing that may be evicted","Redis restarts","The key goes to the disk"],a:1,e:"volatile-… only looks at keys with an expiry date."},{q:"DBSIZE says 1,000,000, although half of them have expired. How can that be?",o:["A bug","They're no longer visible, but not all of them have been cleared away yet","DBSIZE counts twice","The clock is wrong"],a:1,e:"They go when somebody asks for them, or when the regular check finds them."}]},`
TTL: Time to live: the seconds that are left for a key.
Lazy expiry: Only when somebody asks is it noticed that the time is up.
Active expiry: Ten times a second, random samples are taken.
Eviction: Deleting keys because the memory is full.
LRU: Least recently used: what hasn't been touched for the longest time goes.
LFU: Least frequently used: what's rarely needed goes.
LRM: Least recently modified: reading doesn't count. New since Redis 8.6.
maxmemory: The upper limit for data.`,
{h:"Watch it happen"},
anim("Two ways to forget","Lazy and active expiry",`
box g 0,1.3,2.6 GET code | | b
box k1 4,0.1,2.4 code | 3 s left | t
box k2 6.7,0.1,2.4 cart:1 | 5 s left | t
box k3 9.4,0.1,2.4 cart:2 | 900 s left | t
box a 4,2.5,3.6 Regular check | 10 × a second | x
box m 8.4,2.5,3.4 Expired in the sample | | x | 0
note n 0,3.9,11.8 Next to the big table, there's a second one: key and expiry time in milliseconds | | x
# The time is up | Nothing happens! The key simply lies there. No alarm clock for each of 10 million keys.
k1: expired | g
k2: expired | g
# Lazy | Somebody asks. Redis looks at the time first, deletes it, and says: doesn't exist.
g>k1 | b
k1: gone | x
g: (nil) | t
n: | t | | So you never get anything that's expired
# Active | And what about cart:1, that nobody asks for? The regular check takes 20 keys with a TTL.
a>k2 | v
a>k3 | v
k2: gone | x
m: 1 of 2 | g | 50
n: | v | | It takes at most a quarter of the CPU time
# Many hits? Go on! | If more than 10% of the sample has expired, it takes the next one at once.
a: again … | g
m: 4% | t | 4
n: | t | | So at most about a tenth of what's in the memory is rubbish
# And on the replica? | It doesn't delete anything by itself. It waits for the DEL of the master, but hides what's expired.
redis> SET code 4711 PX 5
~ OK
redis> GET code
~ (nil)
redis> TTL code
~ (integer) -2
n: | v | | TTL -2: doesn't exist. TTL -1: exists, without an expiry date
`),
anim("Full! Who has to go?","LRU by sampling",`
box s 0,1.4,2.4 SET new | | b
box m 3.2,1.4,2.8 Memory | 100% | r | 100
box a 7,0,2.2 a | 2 s ago | x
box b 9.6,0,2.2 b | 3 h ago | x
box c 7,1.2,2.2 c | 40 s ago | x
box d 9.6,1.2,2.2 d | 9 min ago | x
box e 7,2.4,2.2 e | 1 min ago | x
box p 9.6,2.4,2.2 Shortlist | 16 places | x
note n 0,3.9,11.8 maxmemory-policy allkeys-lru, 10 million keys | | x
# Before the command | Redis checks before every command: is there still room? No.
s>m | b
n: | r | | A perfect list "who was used when" would cost 16 bytes per key and work with each read. Too expensive
# Take five | At random, five keys. Each one has 24 bits: when was I last used?
m>c | v
!a b c d e
n: | v | | maxmemory-samples 5. With 10 it's more precise, but takes more CPU
# On the shortlist | The oldest ones are remembered, also for the next time.
!b d
p: b, d | g
# Away with it | b hasn't been needed for the longest time. Repeat until there's room.
b: gone | r
m: 99.9% | t | 99
s: OK | t
n: | t | | It isn't always the very oldest, but nearly always a very old one
# Count along | The settings can be changed while running.
redis> CONFIG GET maxmemory-samples
~ 1) "maxmemory-samples"
~ 2) "5"
redis> CONFIG SET maxmemory-policy allkeys-lru
~ OK
redis> CONFIG SET maxmemory-policy noeviction
~ OK
$ redis-cli INFO stats | grep evicted_keys
n: | g | | evicted_keys rising all the time isn't an error in a cache. But look at the hit rate
`),
anim("Often or recently?","The LFU counter",`
box a 0,0.2,3 top-article | read all the time | b
box b 0,1.6,3 old-report | read once just now | b
box ca 4.4,0.2,3.4 Counter | 5 | x | 2
box cb 4.4,1.6,3.4 Counter | 5 | x | 2
box l 9,0.2,2.8 LRU says | | x
box f 9,1.6,2.8 LFU says | | x
note n 0,3,11.8 A nightly job reads all the old reports once. Bad for a cache with LRU! | | x
# LRU | The report was used one second ago, the top article two seconds ago. So the article goes. Nonsense!
l: top-article goes | r
# LFU counts | One byte per key, so up to 255. How do you count a million with that?
a>ca | b
ca: 10 after 100 reads | v | 4
n: | v | | Not every read counts. The higher the counter, the less likely it goes up
# On and on | 18 after 1,000, 142 after 100,000, 255 after a million.
ca: 142 after 100,000 | t | 56
# And forgetting | Each minute without a hit, it goes down by 1. Yesterday's star has to go at some time as well.
cb: 5: only once | r | 2
f: old-report goes | t
n: | t | | lfu-log-factor 10, lfu-decay-time 1
# What do you choose? | LFU if there are favourites, and if jobs sweep through everything. LRU if what's new is important.
n: | g | | Change it while running, and compare keyspace_hits and keyspace_misses
`),
table(["Policy","Which keys?","Who goes?","For"],
["<code>noeviction</code> (default)","—","Nobody. Writing reports an error","Queues, sessions, everything that must stay"],
["<code>allkeys-lru</code>","All","Not used for the longest time","The usual cache"],
["<code>allkeys-lfu</code>","All","Rarely used","Cache with favourites"],
["<code>allkeys-lrm</code>, <code>volatile-lrm</code>","All / with TTL","Not changed for the longest time","Reading alone shouldn't keep anything alive"],
["<code>volatile-lru</code>, <code>-lfu</code>, <code>-random</code>","Only with TTL","As above","Cache and permanent data in one Redis. Better: two"],
["<code>volatile-ttl</code>","Only with TTL","What would expire next","If you set the TTL wisely"],
["<code>allkeys-random</code>","All","By chance","If all are equally important"]),
table(["Setting","Default","Meaning"],
["<code>maxmemory</code>","0 = no limit","At most 60 to 75% of the machine: the fork needs room"],
["<code>maxmemory-samples</code>","5","Keys per look"],
["<code>maxmemory-eviction-tenacity</code>","10","How long it may spend evicting at a time"],
["<code>active-expire-effort</code>","1 (up to 10)","More CPU, less rubbish"],
["<code>lazyfree-lazy-eviction</code>, <code>-expire</code>","no","yes: large keys are freed in the background"],
["<code>notify-keyspace-events</code>","off","<code>Ex</code>: message when something expires. Without a guarantee, and only when it's really deleted"]),
code("A cache with a hit rate","bash",`redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lfu
redis-cli CONFIG REWRITE                 # writes it into redis.conf, so that it survives a restart

# Hit rate = hits / (hits + misses). Below 80%? Too small, TTL too short, or the wrong things
redis-cli INFO stats | grep -E 'keyspace_(hits|misses)|evicted_keys|expired_keys'

redis-cli OBJECT FREQ article:1          # the LFU counter
redis-cli OBJECT IDLETIME article:1      # seconds since the last use (with LRU)
redis-cli --hotkeys                      # the most frequent ones (needs an LFU policy)`),
cards(["Don't let everything expire together","red","Loaded at 8:00 with TTL 3600: at 9:00, everything's gone","TTL = 3600 + random(0, 600)"],["Expired and still counted","gold","A key that nobody reads can stay in memory a little longer","If you need the exact moment, don't rely on the message. Use a sorted set with times"]));

ask("rin","Why doesn't Redis keep an exact list for LRU?",["It wasn't invented yet","It would cost memory for each key and work for each read. Five random samples are nearly as good","It's forbidden","Because of the disk"],1,"24 bits per key and a shortlist of 16 are enough.");
ask("rop","A pure cache reports: OOM command not allowed when used memory > 'maxmemory'. What's wrong?",["The disk is full","The policy is noeviction: set allkeys-lru or allkeys-lfu","Too many clients","The TTL is too short"],1,"With noeviction, nothing's thrown out. Reading still works, writing doesn't.");
ask("rop","A nightly job reads all keys once. In the morning, the favourites have disappeared from the cache. What helps?",["volatile-ttl","allkeys-lfu: a single read barely counts","More databases","appendonly yes"],1,"LRU takes what was read last night to be important.");

mod("redisprod","rin",{id:"redispersist",title:"Persistence inside: fork, copy-on-write, append-only file",short:"Persistence internals",blurb:"How a snapshot is made without stopping, why the memory grows during that, and what's in the AOF.",
lede:"Everything's in memory, so everything's gone when the power fails. Unless you save it. Redis has two ways: a <b>photo</b> (RDB) and a <b>diary</b> (AOF). Both use a trick of Linux that you should know, because it's behind most nightly outages.",
tags:["RDB","fork","copy-on-write","THP","AOF","fsync","manifest","rewrite"],
analogy:{icon:"📸",t:"The photo of a busy kitchen",p:"You can't stop the kitchen for the photo. So you make a <b>second kitchen appear by magic</b>, frozen, that looks exactly the same (<b>fork</b>). A photographer goes through it at leisure. At first, both share all the shelves. Only when the cook <b>changes</b> a shelf is it really copied (<b>copy-on-write</b>)."},
remember:["fork copies the directory of the memory, not the memory. What's changed during the saving is copied then.","AOF with everysec: at most about one second is lost.","Both together: AOF for safety, RDB as a compact backup to take away."],
traps:["90% of the machine full of data. If a lot is changed during a snapshot, memory runs out and Linux kills Redis.","Leaving Transparent Huge Pages on. Then 2 MB are copied for each small change, instead of 4 KB."],
qc:[{q:"Redis has 10 GB of data. During BGSAVE, a third of the memory pages change. How much extra memory is needed, roughly?",o:["None","About 3.3 GB","10 GB","20 GB"],a:1,e:"Only what's changed is copied. In the worst case, everything: twice as much."},{q:"appendfsync everysec, power cut. What's missing?",o:["Nothing","Up to about a second of writes","Everything since the last snapshot","The whole file"],a:1,e:"With always, at most the last command, but much slower."}]},`
RDB: A snapshot of the whole database in one compact file.
Fork: Linux makes a second process that at first shares the memory with the first one.
Copy-on-write: A page is only copied when somebody changes it.
AOF: Append-only file: every writing command, one after the other.
fsync: "Linux, please put it onto the disk now, really."
AOF rewrite: The long diary is replaced by a short summary.
Manifest: The list saying which AOF files belong together.`,
{h:"Watch it happen"},
anim("The photo without stopping","fork and copy-on-write",`
box r 0,0.2,3 Redis | goes on working | t
box? c 0,2.6,3 Child | writes the photo | v
box p1 4.4,0.2,2.4 Page 1 | a = 7 | b
box p2 4.4,1.4,2.4 Page 2 | b = 3 | b
box? p1b 7.4,0.2,2.4 Copy of page 1 | a = 8 | g
disk f 8.4,2.6,3.4 dump.rdb | the old one | x
note n 0,4,11.8 BGSAVE. In reality, these are millions of pages of 4 KB | | x
# Fork | Linux creates a child. Only the table with the addresses is copied: about 10 ms per GB.
+c
r>c | v
n: | g | | During this moment, Redis stands still. With 50 GB, that's half a second
# They share | Both look at the same pages. The child writes them into a new file.
c>p2 read | v
c>f | v
f: temp-….rdb: 40% | g
# Somebody writes | SET a 8. The page is copied first, then Redis changes its own copy.
+p1b
r>p1b a = 8 | g
n: | g | | The child still sees a = 7, the state from when it was started
# Finished | The new file takes the place of the old one in one move. There's never half a file.
c>f | v
f: new, complete | t
-c
p1: free | x
n: | t | | By default: after an hour with 1 change, 5 minutes with 100, or 1 minute with 10,000
# How was it the last time? | cow_size: this much had to be copied.
$ redis-cli INFO persistence | grep -E 'rdb_last_bgsave_status|rdb_last_cow_size'
$ redis-cli INFO stats | grep latest_fork_usec
~ latest_fork_usec:…
redis> CONFIG GET save
~ 1) "save"
~ 2) "3600 1 300 100 60 10000"
`),
anim("The diary, really looked at","What's in the append-only file",`
box r 0,1.3,2.4 INCR x | | b
box m 3.2,1.3,2.8 Redis | x = 2 | t
box b 7,0,4.8 1.base.rdb | the state at the start | v
box i 7,1.3,4.8 1.incr.aof | | x
box l 7,2.6,4.8 manifest | which files count? | x
note n 0,4,11.8 appendonly yes. In the folder appendonlydir, there are three files | | x
# Every writing command | Is appended exactly as it came over the line.
r>m | b
m>i INCR x | t
i: … SET x 1, INCR x | t
n: | t | | Look into the file, and you recognise RESP: *2 $4 INCR $1 x
# When is it really on the disk? | "Written" only means: Linux has it. Once a second, a second thread says fsync.
n: | g | | always: before each answer. everysec: the default. no: whenever Linux feels like it, up to 30 s
# The real files | From a test with SET x 1 and INCR x.
$ cat /data/appendonlydir/appendonly.aof.manifest
~ file appendonly.aof.1.base.rdb seq 1 type b
~ file appendonly.aof.1.incr.aof seq 1 type i startoffset 0
$ head -c 9 /data/appendonlydir/appendonly.aof.1.base.rdb
~ REDIS0017
n: | v | | The first file is an RDB: quicker to load. Only what came afterwards is there as commands
# After four million INCRs | The diary has four million entries for a single number. Time to tidy up.
i: 84 MB | r
`),
anim("Rewriting the diary","AOF rewrite",`
box m 0,1.3,2.8 Redis | x = 4,000,000 | t
box? c 0,2.7,2.8 Child | | v
box b1 4,0.1,3.6 1.base.rdb | old | x
box i1 4,1.3,3.6 1.incr.aof | 84 MB | r
box? b2 8.2,0.1,3.6 2.base.rdb | | v
box? i2 8.2,1.3,3.6 2.incr.aof | | t
box l 4,2.7,7.8 manifest | base 1 + incr 1 | b
note n 0,4,11.8 The file has doubled since the last time, and is over 64 MB: it starts by itself | | x
# A new diary | From now on, Redis writes into a new file. The child begins with the summary.
+i2
+c
m>i2 | t
i2: + new commands | t
l: base 1 + incr 1 + incr 2 | g
n: | g | | If there's a crash now: load these three, and everything's there
# The summary | Not the four million steps, but the result: x = 4,000,000.
+b2
c>l | v
b2: x = 4,000,000 | v
# Swap | One line in the manifest is all it takes.
l: base 2 + incr 2 | t
-c
b1: deleted | x
i1: deleted | x
n: | t | | From 84 MB to about 100 bytes
# The two limits | Twice as large as after the last rewrite, and at least 64 MB.
redis> CONFIG GET auto-aof-rewrite-percentage
~ 1) "auto-aof-rewrite-percentage"
~ 2) "100"
redis> CONFIG GET auto-aof-rewrite-min-size
~ 1) "auto-aof-rewrite-min-size"
~ 2) "67108864"
`),
table(["","RDB","AOF (everysec)","Both"],
["What can be lost?","Minutes","About a second","About a second"],
["File","Small, compact","Larger, is tidied up","Both"],
["Restart with 10 GB","About a minute","Longer, depending on the part with commands","AOF is loaded, as it's more complete"],
["Load while running","Fork now and then","fsync every second, fork now and then","Both"],
["Good for","Backups, a cache that should be warm","Data that matters","The usual choice"]),
table(["Setting","Default","Comment"],
["<code>save</code>","<code>3600 1 300 100 60 10000</code>","<code>save \"\"</code> turns snapshots off"],
["<code>appendonly</code>","no","For data: yes. While running: <code>CONFIG SET appendonly yes</code>"],
["<code>appendfsync</code>","everysec","always / everysec / no"],
["<code>aof-use-rdb-preamble</code>","yes","The base file is an RDB"],
["<code>no-appendfsync-on-rewrite</code>","no","yes: fewer pauses, but up to 30 s of risk during a rewrite"],
["<code>stop-writes-on-bgsave-error</code>","yes","Disk full: no more writing. It's meant as an alarm"],
["<code>aof-load-truncated</code>","yes","A torn last line after a crash is cut off"],
["<code>rdbcompression</code>, <code>rdbchecksum</code>","yes","Leave it"]),
code("Turn it on, back up, restore","bash",`# RIGHT: switch on the AOF while running. It then writes everything that's in memory
redis-cli CONFIG SET appendonly yes
redis-cli CONFIG REWRITE
# WRONG: write appendonly yes into the file and restart. Redis finds an empty AOF, and starts EMPTY

# Backup: the file is always complete, so you can copy it while running
redis-cli BGSAVE; sleep 5; redis-cli LASTSAVE
cp /data/dump.rdb /backup/dump-$(date +%F).rdb

redis-check-rdb /backup/dump-2027-01-15.rdb            # is it in one piece?
redis-check-aof --fix /data/appendonlydir/appendonly.aof.manifest

# On the machine, once
echo never > /sys/kernel/mm/transparent_hugepage/enabled
sysctl vm.overcommit_memory=1                           # otherwise the fork may be refused`),
cards(["A trick for large ones","teal","Snapshots only on the replica","The master never has to fork","But then: never restart the master by itself with an empty memory. The replica would copy the emptiness!"],["Why overcommit_memory=1?","blue","At the fork, Linux counts as if everything were copied","10 GB of data and 6 GB free: \"not possible\"","With 1, it agrees, and hardly any of it is ever needed"]));

ask("rin","Why can Redis go on writing while the snapshot is being made?",["It stops all clients","The child process sees the memory frozen, and changed pages are copied","It writes to a second server","It only saves at night"],1,"fork and copy-on-write.");
ask("rop","You write appendonly yes in redis.conf and restart. The database is empty. Why?",["The AOF is encrypted","Redis loads the AOF if it's switched on, and it didn't exist yet","The RDB was deleted","The memory is broken"],1,"Better: CONFIG SET appendonly yes while running, then CONFIG REWRITE.");
ask("rop","Every hour, all requests take 300 ms for a moment. latest_fork_usec shows 290,000. What's the reason?",["The network","The fork for the snapshot, with a lot of memory","A slow client","The TTL"],1,"Smaller instances, or snapshots only on the replica.");
