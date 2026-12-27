// Loaded into the storage module by 5-internals.js
const firstLook=anim("One cook, 100,000 orders","The event loop in Redis",`
box a 0,0.2,2.4 Client 1 | GET a | b
box b 0,1.4,2.4 Client 2 | INCR n | b
box c 0,2.6,2.4 Client 3 | KEYS * | b
box q 3.8,1.4,2.6 Queue | | x
box r 7.6,1.4,2 One thread | | t
box t 10.2,1.4,1.6 Waiting | 0 | t
note n 0,4,11.8 Redis executes commands with one single thread. How can that be fast? | | x
# One after the other | Every command only takes about a microsecond, as everything's in memory.
a>q | b
&b>q | b
q: GET a, INCR n | b
q>r | t
r: 1 µs each | t
n: | t | | No waiting for each other, no locks. That's why INCR is always exact
# And then KEYS * | It looks at all 10 million keys. In one go.
c>q | r
q: GET, INCR, GET … | r
r: KEYS *: 4 s | r
t: everybody, 4 s | r
n: | r | | Sentinel may even think that Redis is dead, and switch over
# In small portions | SCAN gets a few at a time. In between, the others have their turn.
c: SCAN 0 | t
r: 1 µs each | t
t: 0 | t
q: . | x
redis> CONFIG GET io-threads
~ 1) "io-threads"
~ 2) "1"
n: | t | | Reading and writing on the network can have more threads. Executing remains one
# What's slow? | The slow log remembers it. The time counts without the network and without waiting.
redis> CONFIG GET slowlog-log-slower-than
~ 1) "slowlog-log-slower-than"
~ 2) "10000"
n: | t | | In microseconds: so everything over 10 ms. Then: SLOWLOG GET 10
# Small things are packed | A small hash is a compact list. If it gets large, it becomes a real table.
redis> HSET u name ana
~ (integer) 1
redis> OBJECT ENCODING u
~ "listpack"
redis> SET n 42
~ OK
redis> OBJECT ENCODING n
~ "int"
n: | t | | Up to 512 fields of at most 64 bytes, it stays compact. Many small hashes save a lot of memory
`);
