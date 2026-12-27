into("redis",
anim("The sticky note on the screen","Cache-aside",`
box s 0,1.3,2.6 Shop | | b
disk r 5,0.1,3 Redis | empty | x
disk d 5,2.5,3 Database | 40 ms | v
box t 9.4,1.3,2.4 Took | | x
note n 0,4,11.8 The product page of the lamp is asked for 5,000 times a minute | | x
# First time | Not on the note. So look it up in the database, and write it down.
s>r GET lamp | b
r>s nothing | g
s>d lamp? | v
d>s 19 $ | v
s>r SET, 60 s | t
r: lamp: 19 $, 60 s | t
t: 41 ms | g
# From then on | Straight from the note. The database doesn't notice anything.
s>r GET lamp | t
r>s 19 $ | t
t: under 1 ms | t
redis> SET product:lamp 19 EX 60
~ OK
redis> GET product:lamp
~ "19"
redis> TTL product:lamp
~ (integer) …
d: rests | x
# The price changes | The database has 17. The note still says 19.
d: 17 $ | r
r: lamp: 19 $ (old) | r
n: | r | | Two copies, two truths. That's the price of every cache
# So: tear off the note | After changing the original, delete the note. The next one writes a new one.
s>r DEL lamp | t
r: empty | x
redis> DEL product:lamp
~ (integer) 1
n: | t | | And the 60 seconds are the safety net, in case the deleting is ever forgotten
`),
anim("The right drawer","Five data types, five jobs",`
box q 0,1.6,3 I need … | | b
box s 4.6,0,3.4 String | | x
box h 4.6,1,3.4 Hash | | x
box l 4.6,2,3.4 List | | x
box e 4.6,3,3.4 Set | | x
box z 4.6,4,3.4 Sorted set | | x
box r 9,1.6,2.8 Example | | x
note n 0,5.4,11.8 Redis isn't only name and value. The value can be a small tool | | x
# Count | INCR reads, adds and writes in one step. Even with a thousand at the same time.
q: a counter | b
s: one value | t
r: visits | t
redis> INCR visits
~ (integer) 1
redis> INCRBY visits 9
~ (integer) 10
# A thing with fields | Change one field without rewriting the whole thing.
q: a small record | b
h: fields and values | t
r: a cart | t
redis> HSET cart:ana lamp 2 bulb 4
~ (integer) 2
redis> HINCRBY cart:ana lamp 1
~ (integer) 3
# One after the other | Put in at the back, take out at the front: a simple queue.
q: a queue | b
l: front and back | t
r: jobs | t
redis> RPUSH jobs a b c
~ (integer) 3
redis> LPOP jobs
~ "a"
# Is it in there? | Each one only once.
q: belongs to it, or not | b
e: each one once | t
r: who has voted? | t
redis> SADD voted ana ben ana
~ (integer) 2
redis> SISMEMBER voted eva
~ (integer) 0
# A ranking | Each entry has a number, and it's always sorted by it.
q: a leaderboard | b
z: sorted by points | t
r: top 2 | t
redis> ZADD game 310 ana 280 ben 455 eva
~ (integer) 3
redis> ZRANGE game 0 1 REV WITHSCORES
~ 1) "eva"
~ 2) "455"
~ 3) "ana"
~ 4) "310"
n: | t | | The top 10 of a million players in under a millisecond. In SQL, you'd have to sort each time
`),
anim("One cook, very fast","Why a single thread is enough",`
box a 0,0.1,2.4 Shop 1 | | b
box b 0,1.3,2.4 Shop 2 | | v
box c 0,2.5,2.4 Shop 3 | | g
box k 5,1.3,3 Redis | one thread | t
box q 9.2,1.3,2.6 Waiting | | x
note n 0,4,11.8 Redis works through its commands one after another. Isn't that slow? | | x
# Everyone orders | Each dish takes about a millionth of a second. So nobody waits noticeably.
a>k INCR | b
&b>k GET | v
&c>k SET | g
k: 100,000 or more a second | t
q: 0.0001 s | t
n: | t | | No locks, no getting in each other's way. That's why INCR never miscounts
# One orders for 10 million | KEYS * looks at every single key. All the others wait.
a>k KEYS * | r
k: busy for 5 s | r
b/k
c/k
q: everyone, 5 s | r
n: | r | | The whole shop is standing still because of one curious command
# In small portions | SCAN brings a few at a time, and lets the others in between.
k: 100 at a time | t
q: 0.0001 s | t
redis> MSET user:1 a user:2 b other:1 c
~ OK
redis> SCAN 0 MATCH user:* COUNT 100
~ 1) "0"
~ 2) 1) "user:…"
~    2) "user:…"
n: | t | | A 0 at the top means: that was all. Otherwise, ask again with that number
# The same with large things | HGETALL with a million fields, DEL on a giant list. Better: HSCAN, UNLINK.
q: watch the slow ones | g
redis> UNLINK user:1
~ (integer) 1
n: | t | | SLOWLOG GET 10 shows you who was too slow
`),
anim("Gone after a minute","Expiry and a full memory",`
box a 0,0.2,3.4 session:ana | | x
box b 0,1.3,3.4 code:ben | | x
box c 0,2.4,3.4 cart:eva | | x
box m 5.4,1.3,6.4 Memory | | x | 0
note n 0,3.8,11.8 Memory is expensive. So most things get an expiry date | | x
# With a clock | 30 minutes after the last visit, the session disappears.
a: 1800 s left | t
b: 300 s left | t
m: 40% | t | 40
redis> SET code:ben 8841 EX 300
~ OK
redis> EXPIRE code:ben 60
~ (integer) 1
# SET takes the clock off | A new SET without EX, and it stays for ever.
b: no expiry any more | r
redis> SET code:ben 1234
~ OK
redis> TTL code:ben
~ (integer) -1
n: | r | | -1 means: never. -2 means: doesn't exist. A favourite trap (KEEPTTL keeps the clock)
# Full | What happens when maxmemory is reached? By default: every writing command gets an error.
m: 100% | r | 100
c/m OOM
n: | r | | noeviction is the default. For a cache, that's the wrong setting
# Make room | allkeys-lru: throw out whatever hasn't been used for longest.
c>m | t
a: thrown out | x
m: stays at 100% | t | 97
redis> CONFIG SET maxmemory-policy allkeys-lru
~ OK
redis> CONFIG SET maxmemory-policy noeviction
~ OK
n: | t | | Cache: allkeys-lru or -lfu. Sessions, queues, locks: a separate Redis with noeviction. Never mix them
`));
