mod("redis","redis",{id:"cachepat",title:"Caching without surprises",short:"Caching patterns",blurb:"What belongs in a cache, how it stays correct, and why it brings the database down when it fails.",
lede:"A cache is the simplest way to make something fast, and the easiest way to show people <b>wrong numbers</b>. Phil Karlton said that there are only two hard things in computer science: cache invalidation and naming things. Here you see the four classic accidents and the cure for each.",
tags:["cache-aside","TTL","jitter","stampede","penetration","write-through","hot key"],
analogy:{icon:"📋",t:"The board at the station",p:"The departure board is a copy of the timetable. It's quick to read, but somebody has to <b>change</b> it when a train is late. If everybody ran to the information desk at the same moment because the board has gone blank, the desk would <b>collapse</b>."},
remember:["First change the original, then delete the copy.","Every entry gets an expiry time, with a bit of chance in it.","Ask: what happens if the cache is empty? The database has to survive that."],
traps:["Caching without an expiry date. An error then stays for ever.","Caching personal things under a general key. Then Ben sees Ana's data."],
qc:[{q:"Why do you delete the entry after a change instead of overwriting it?",o:["It's shorter","With two changes at the same time, the older value could end up in the cache","Redis can't overwrite","It saves memory"],a:1,e:"Deleting is harmless in any order. The next one reads the original."},{q:"All 10,000 entries were written at 8 o'clock with 1 hour TTL. What happens at 9?",o:["Nothing","They all expire together, and the database gets 10,000 queries at once","Redis stops","They're extended"],a:1,e:"Add a random bit to each: 3,600 s plus 0 to 600 s."}]},`
Cache-aside: The program looks in the cache itself, and otherwise in the database.
Hit rate: Share of the questions that the cache could answer.
Invalidation: Making an old entry invalid.
Stampede: Everyone finds the cache empty at the same time and runs to the database.
Cache penetration: Questions for something that doesn't exist, which always go through.
Jitter: A small random bit, so that not everything happens at the same time.
Write-through: Writes go to the cache and the database at once.
Hot key: One key that everybody wants.`,
{h:"Watch it happen"},
anim("Everyone runs at once","The stampede",`
box u 0,1.3,2.6 5,000 people | | b
disk r 4.8,0.1,3 Redis | start page | t
disk d 4.8,2.6,3 Database | 5% busy | t
box t 9.2,1.3,2.6 Answer | 1 ms | t
note n 0,4.1,11.8 The start page takes 2 seconds to calculate, and is cached for 60 seconds | | x
# Second 59 | Everything's calm.
u>r*5 | t
# Second 60 | The entry has expired. In the next 2 seconds, everyone finds nothing.
r: expired | r
u>r*5 | r
u>d*8 calculate! | r
d: 5,000 times the same thing | r
t: 30 s, errors | r
n: | r | | The database collapses, so nobody can fill the cache. And it stays like that
# Only one may go | Whoever gets the lock calculates. The others wait briefly, or get the old version.
d: 5% busy | t
u>r lock? | g
r: 1 is calculating, old version for the rest | g
u>d 1 time | t
d>r | t
r: start page | t
t: 1 ms | t
redis> SET lock:start worker-7 NX EX 10
~ OK
redis> SET lock:start worker-9 NX EX 10
~ (nil)
n: | t | | NX: only if it doesn't exist yet. The second one gets (nil), so: "someone else is doing it"
# Better still: before it expires | Renew it in the background at second 50. Then there's never a gap.
r: renewed at 50 s | t
n: | t | | And a random bit on every expiry time, so that not everything expires together
`),
anim("Delete in the wrong order","Why old data stays in the cache",`
box a 0,0.2,2.6 Writer | price 17 | b
box b 0,2.4,2.6 Reader | | v
disk r 5,0.2,3 Redis | 19 | t
disk d 5,2.4,3 Database | 19 | t
box s 9.4,1.3,2.4 Page shows | 19 | x
note n 0,3.9,11.8 The price drops from 19 to 17. Two copies want to be changed | | x
# First delete the cache | And before the database has the 17, a reader comes along.
a>r DEL | b
r: empty | x
b>d price? | v
d>b 19 | r
b>r SET 19 | r
r: 19 | r
a>d 17 | b
d: 17 | t
s: 19, for hours | r
n: | r | | The cache now has the old price, and nobody will delete it any more
# First the original | Then the cache. That's the right order.
r: 19 | t
d: 19 | t
a>d 17 | t
d: 17 | t
a>r DEL | t
r: empty | x
b>d price? | t
d>b 17 | t
b>r SET 17 | t
r: 17 | t
s: 17 | t
n: | t | | There's still a tiny gap: whoever read the 19 just before and only writes it now
# If the DEL gets lost | The program crashes in between. That's why there's an expiry time.
r: 19, 60 s left | g
s: wrong for 60 s at most | g
n: | g | | The expiry time is your guarantee: this is how long it can be wrong at most
# If that isn't enough | Have it deleted by the change log of the database, not by the program.
r: 17 | t
s: 17 | t
n: | t | | Then every change is noticed, even one that somebody makes by hand
`),
anim("Asked for something that isn't there","Cache penetration",`
box u 0,1.3,2.6 Robot | product 99999999? | r
disk r 4.8,0.1,3 Redis | | t
disk d 4.8,2.6,3 Database | | t
box z 9.2,1.3,2.6 Queries | 0 a second | t
note n 0,4.1,11.8 Someone asks for numbers that don't exist. Thousands of them | | x
# It isn't in the cache | It isn't in the database either. So nothing is ever remembered.
u>r | r
r>u no | r
u>d*5 | r
d: searches in vain | r
z: 8,000 a second | r
n: | r | | The cache is no help at all. Every question goes through
# Remember "doesn't exist" | With a short expiry time.
u>r | t
r: 99999999: none, 30 s | t
d: rests | t
z: 1 per number | g
redis> SET product:99999999 "" EX 30
~ OK
redis> GET product:99999999
~ ""
n: | t | | An empty text is something different from (nil)
# Always another number | Then even that doesn't help. A Bloom filter says "definitely not" with very little memory.
n: | v | | The filter is a bit field: about 1.2 MB for a million products
r: Bloom filter | v
z: almost 0 | t
redis> BF.RESERVE products 0.01 1000000
~ OK
redis> BF.ADD products lamp
~ (integer) 1
redis> BF.EXISTS products 99999999
~ (integer) 0
# Better questions from the start | A number that can't exist (too long, wrong check digit) doesn't even get as far as the cache.
u/r
r: asked by real people only | t
n: | v | | 0 is certain. 1 means "probably": about 1% wrong here, and then you simply look
`),
anim("The cache is gone","What if Redis falls over?",`
box s 0,1.3,2.6 Shop | 10,000/s | b
disk r 4.8,0.1,3 Redis | 95% hits | t
disk d 4.8,2.6,3 Database | gets 500/s | t
box t 9.2,1.3,2.6 Shop is | fast | t
note n 0,4.1,11.8 95% are answered by the cache. The database is built for 1,000 a second | | x
# Redis is down | Now all 10,000 go to the database.
r: down | r
s>d*8 | r
d: 10,000/s, max. 1,000 | r
t: down | r
n: | r | | "It's only a cache" isn't true any more. Without it, nothing works
# Restarted, but empty | The same flood once more.
r: empty | g
s>d*6 | r
n: | r | | That's called a cold cache. Also after every update without copies
# Have a copy ready | A replica takes over within seconds, with a full memory.
n: | t | | A replica costs a second machine. Cheaper than a dead Friday
r: replica takes over | t
s>r*4 | t
d: gets 500/s | t
t: fast | t
# And a valve | Let at most 800 a second through to the database. The rest gets a simple version or "please wait".
s: at most 800 to the DB | t
t: slower, but there | g
n: | t | | Try it out: switch off Redis in a test under load. Better now than on Black Friday
# Time limits | If Redis hangs, don't wait 30 seconds for it, but 50 ms.
s: timeout 50 ms | t
n: | t | | A cache that's slower than the database isn't one
`),
table(["Pattern","This is how it works","Good for","Price"],["Cache-aside","The program asks the cache, then the database","nearly everything","first question is slow"],["Read-through","The cache fetches it itself","simple programs","needs a library"],["Write-through","Write to both","read soon after writing","writing takes longer"],["Write-behind","First the cache, later the database","counters, statistics","can lose data"],["Refresh-ahead","Renew before it expires","few, very popular things","sometimes calculated in vain"]),
cards(["Does it belong in the cache?","teal","Read often, changed rarely","Expensive to calculate","May be a bit old","All three? Then yes"],["A good key","blue","<code>shop:v2:product:4711:de</code>","Version inside: changing the form = new keys","Everything the answer depends on: language, currency, <b>user</b>"],["Measure","gold","Hit rate: <code>keyspace_hits / (hits + misses)</code>","Below about 80%? Ask whether it's worth it","Share of the time saved, not only the rate"])
);
ask("redis","A user suddenly sees somebody else's cart. What's the most likely reason in the cache?",["Redis is full","The key doesn't contain the user","The TTL is too short","AOF is switched off"],1,"Everything that the answer depends on belongs in the key.");
ask("redis","What's the safest order when a price changes?",["Delete cache, then change database","Change database, then delete cache, with a TTL as a safety net","Change only the cache","Delete both"],1,"Otherwise a reader can put the old value back in between.");

into("redisprod",
anim("Power off","RDB and AOF",`
box r 0,1.3,2.8 Redis | 5 values in memory | t
disk a 5,0.1,3.4 Snapshot (RDB) | | x
disk b 5,2.5,3.4 Diary (AOF) | | x
box z 9.4,1.3,2.4 Lost | | x
note n 0,4.1,11.8 Redis keeps everything in memory. And then somebody pulls the plug | | x
# Nothing set up | Memory without power is empty.
r: empty | r
z: everything | r
n: | g | | For a pure cache, that's all right
# Now and then a photo | A copy of everything on the disk, for example every 5 minutes.
r: 5 values in memory | t
r>a | b
a: 12:00, 3 values | b
z: up to 5 minutes | g
n: | b | | Small file, quick to load. Good as a backup
# Write everything down | Each command into a diary. Once a second, it's really put onto the disk.
r>b SET … | t
b: every command | t
z: up to 1 second | t
redis> CONFIG GET appendfsync
~ 1) "appendfsync"
~ 2) "everysec"
redis> CONFIG GET appendonly
~ 1) "appendonly"
~ 2) "no"
n: | t | | It's switched off by default! appendonly yes
# The diary gets thick | A thousand times INCR is the same as one SET 1000. So it's rewritten now and then.
b: tidied up: SET n 1000 | t
n: | g | | For this and for snapshots, Redis splits itself (fork). While writing, it can need up to double the memory
# Both together | The diary for the last second, the photo for the backup in another building.
a: backup, off-site | t
z: up to 1 second | t
n: | t | | And if not even one second may be lost? Then it doesn't belong only in Redis
`),
anim("Copied, but not confirmed","Failover with Redis",`
box s 0,1.3,2.4 Shop | | b
box m 4.4,0.2,3 Master | | a
box r 4.4,2.4,3 Replica | | t
box w 9,1.3,2.8 3 Sentinels | watching | v
note n 0,3.9,11.8 Master and copy, and three guards who keep an eye on them | | x
# Write | The master says OK at once. The copy gets it a moment later.
s>m order 7 | b
m: order 7 | t
m>s OK | t
# Breaks too soon | Before the copy had it.
m: dead | r
w: 2 of 3: it's gone | r
n: | v | | The guards agree so that a single one with a bad connection doesn't decide alone
# The copy takes over | It doesn't know order 7. Nobody gets an error message.
w>r you're master | v
r: master, without order 7 | r
s: thinks it's saved | r
n: | r | | That's how Redis is built: fast, but with a small gap
# Wait for a copy | WAIT 1 100: until one copy has it, at most 100 ms.
redis> SET order:7 lamp
~ OK
redis> WAIT 1 100
~ (integer) 0
s: WAIT says 0 | g
n: | g | | The answer is the number of copies that have it. 0 here, because this test Redis has none
# And the old master? | It comes back and becomes a copy. What only it had is thrown away.
m: replica | t
r: master | a
n: | r | | So orders and payments don't belong only in Redis. Caches, sessions and counters: gladly
`),
anim("16,384 drawers","Redis Cluster",`
box c 0,1.3,2.6 Shop | | b
box a 5,0.1,3.4 Node A | slots 0 – 5460 | t
box b 5,1.3,3.4 Node B | 5461 – 10922 | v
box d 5,2.5,3.4 Node C | 10923 – 16383 | g
box k 9.6,1.3,2.2 Key | | x
note n 0,4,11.8 One server isn't enough any more. Who has which key? | | x
# From the key to the drawer | A checksum (CRC16) modulo 16,384. Always the same result.
k: foo | b
c: foo: slot 12182 | b
c>d GET foo | b
n: | b | | 12182 lies between 10923 and 16383. So: node C
# Asked the wrong one? | It knows who has it, and says so.
c>a GET foo | r
a>c MOVED 12182 C | g
c>d GET foo | t
c: remembers the map | t
n: | t | | A good client library keeps the map and asks the right one straight away
# Two keys, two nodes | MGET over both? Refused: CROSSSLOT.
k: cart:ana, order:ana | r
c: slots differ | r
n: | r | | Transactions, Lua and MGET only work within one slot
# Tie them together | Only what's in the curly brackets is counted.
k: {ana}:cart, {ana}:order | t
c: the same slot | t
n: | t | | But don't tie everything to one: {shop}:… for everything, and one node does all the work
# A new node | Drawers move over, one at a time, while everything keeps running.
a: slots 0 – 4095 | t
n: | t | | That's why there are fixed drawers: only their owner changes, not the calculation
`));
