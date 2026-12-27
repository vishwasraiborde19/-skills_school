into("redisdeep",
anim("Ten per minute, no more","A rate limiter in Lua",`
box a 0,0.2,2.6 Server A | | b
box b 0,2.4,2.6 Server B | | v
box r 4.6,1.3,3.4 Redis | 9 of 10 | t
box e 9.4,1.3,2.4 Let through | 9 | t
note n 0,3.9,11.8 User 7 may ask 10 times a minute. There are two servers | | x
# Read, check, write | Both see 9. Both think: one more is fine.
r>a 9 | r
&r>b 9 | r
a>r 10 | r
b>r 10 | r
e: 11 | r
n: | r | | Always the same mistake: between reading and writing, somebody gets in
# Everything in one go | A small script runs inside Redis. While it's running, nobody else gets a turn.
r: 9 of 10 | t
e: 9 | t
a>r script | t
r: 10 of 10 | g
r>a yes | t
b>r script | v
r>b no, wait 41 s | r
e: 10 | t
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 1
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 1
redis> EVAL "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end return n <= tonumber(ARGV[1]) and 1 or 0" 1 rate:7 2 60
~ (integer) 0
n: | t | | Here with a limit of 2: the third one gets a 0
# At the change of minute | 10 at 12:00:59 and 10 at 12:01:00: twenty in two seconds.
e: 20 in 2 s | r
n: | g | | If that hurts: a sliding window (sorted set with times), or a token bucket
# Keep it short | While the script is running, everyone waits. No loops over a million keys.
r: scripts under 1 ms | t
n: | t | | And if Redis is down: let everyone through, or nobody? Decide that beforehand
`),
anim("The lock that wasn't one","Distributed lock and fencing token",`
box a 0,0.2,2.8 Worker A | | b
box b 0,2.4,2.8 Worker B | | v
box r 4.8,1.3,3 Lock | free | x
disk d 9.2,1.3,2.6 Invoice 7 | | t
note n 0,3.9,11.8 Only one may write invoice 7. So take a lock | | x
# Take it | With an expiry time, in case A dies. Otherwise it would be locked for ever.
a>r SET NX EX 10 | b
r: A, 10 s | b
b/r
redis> SET lock:7 A NX EX 10
~ OK
redis> SET lock:7 B NX EX 10
~ (nil)
# A freezes | 15 seconds: garbage collection, a slow disk, the laptop closed. A doesn't notice it.
a: asleep, 15 s | r
r: expired: free | g
b>r SET NX EX 10 | v
r: B, 10 s | v
b>d writes | v
# A wakes up | It thinks it still has the lock.
a: "I've got the lock" | r
a>d writes too | r
d: mixed up | r
n: | r | | No lock in the world can prevent that on its own
# A rising number | Each time, the lock gives out a number. The storage only takes the highest.
r: A = 33, B = 34 | t
d: last: 34 | t
a/d 33
n: | t | | That's a fencing token. The storage has to join in, not only the lock
# And when letting go | Only delete it if it's still yours. Otherwise A opens B's lock.
redis> SET lock:7 B EX 10
~ OK
redis> DELEX lock:7 IFEQ A
~ (integer) 0
n: | g | | DELEX exists since Redis 8.4. Before that: a small Lua script that compares and deletes
`),
anim("A diary in Redis","Streams and consumer groups",`
box p 0,1.3,2.4 Shop | | b
box s 3.4,1.3,3.4 Stream jobs | | t
box a 8.4,0.1,3.4 Worker 1 | | x
box b 8.4,1.3,3.4 Worker 2 | | x
box w 8.4,2.5,3.4 Waiting (pending) | 0 | x
note n 0,4,11.8 Like a small Kafka: jobs that must not get lost | | x
# Write | Each entry gets a number made of time and counter.
p>s resize 1 | b
p>s resize 2 | b
s: 2 entries | t
redis> XADD jobs 1-1 pic cat
~ "1-1"
redis> XADD jobs 1-2 pic dog
~ "1-2"
redis> XGROUP CREATE jobs g 0
~ OK
# Share out | Each worker gets others. What's been handed out is remembered as "waiting".
s>a 1-1 | t
s>b 1-2 | t
w: 2 | g
redis> XREADGROUP GROUP g w1 COUNT 1 STREAMS jobs >
~ 1) 1) "jobs"
~    2) 1) 1) "1-1"
~          2) 1) "pic"
~             2) "cat"
redis> XREADGROUP GROUP g w2 COUNT 1 STREAMS jobs >
~ 1) 1) "jobs"
~    2) 1) 1) "1-2"
~          2) 1) "pic"
~             2) "dog"
# Confirm | Only now is it regarded as done.
n: | t | | XPENDING shows what has been waiting for a long time, and with whom
a>w done | t
w: 1 | g
redis> XACK jobs g 1-1
~ (integer) 1
# Worker 2 dies | Its job is still "waiting". Worker 1 takes it over.
b: dead | r
w>a 1-2 | g
a: 1-2 | t
redis> XAUTOCLAIM jobs g w1 0 0 JUSTID
~ 1) "0-0"
~ 2) 1) "1-2"
~ 3) (empty array)
n: | t | | In real life, not 0, but a minimum waiting time, for example 60000 ms
# And Kafka? | Streams lie in memory. Good for thousands of jobs, not for weeks of history.
s: MAXLEN ~ 100000 | g
n: | g | | Set a limit, or the stream grows until the memory is full
`));
