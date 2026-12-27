mod("redisprod","redis",{id:"redisdeep",title:"Redis: Lua, bitmaps, geo and caching in the client",short:"Redis in depth",blurb:"Atomic scripts, rate limiters, special data types, client-side caching, locks and ACLs.",
lede:"Redis looks like a table of keys and values. Its real power is in the operations that happen inside the server: count, sort, find places nearby, and several steps at once without anyone getting in between.",
tags:["Lua","bitmap","HyperLogLog","geo","client-side caching","ACL"],
analogy:{icon:"👨‍🍳",t:"The cook with a recipe",p:"Instead of calling \"Salt!\", waiting, \"Stir!\", waiting, you give the cook a whole <b>recipe</b> (Lua script). They work through it without interruption. No other order gets in between, and you walk to the kitchen only once."},
remember:["A Lua script or function runs as a whole: nobody gets in between.","Bitmaps: yes/no for millions. HyperLogLog: how many different ones, about. Geo: what's nearby.","A lock needs an expiry time and an owner, and you may only release your own."],
traps:["Long Lua scripts. They block everyone.","<code>KEYS *</code> in production. Use <code>SCAN</code>."],
qc:[{q:"You want to check and count in one step, with 500 servers at the same time. What do you use?",o:["GET, then SET","A Lua script","Two connections","KEYS"],a:1,e:"The script runs completely before the next command."},{q:"How many different visitors came today, with 1% error allowed and almost no memory?",o:["A list","HyperLogLog","A stream","A lock"],a:1,e:"PFADD and PFCOUNT need at most 12 KB, even for billions."}]},`
Lua script: A small program that runs inside the server, without interruption.
Bitmap: A long row of zeros and ones, one per user.
HyperLogLog: Estimates how many different things there were, in at most 12 KB.
Geo: Stores places and finds those nearby.
Client-side caching: The client keeps values itself, and Redis tells it when they change.
Pipeline: Sending many commands at once without waiting for each answer.
Fencing token: A rising number that tells late lock holders apart from the current one.`,
sq("Rate limiter: at most 10 requests per minute","Why one script instead of three commands",`Server A|shop ; Redis| ; Server B|shop
0>1 1 GET n → 9 | r
2>1 1 GET n → 9 | r
0>1 1 both write 10: 11 get through | r
0>1 2 EVAL script(user:7) | b
1! 2 INCR → 10, set expiry, check
1>0 2 allowed
2>1 3 EVAL script(user:7) | b
1>2 3 refused, 41 s left
1. With separate commands, both servers read 9 and both let their request through.
2. The script counts, sets the expiry time and checks, all in one go.
3. The next one gets a clear answer. No race is possible any more.`),
code("The script, and the special data types","bash",`# Rate limiter: 10 per 60 s. Returns 1 = allowed, 0 = refused
redis-cli EVAL "
  local n = redis.call('INCR', KEYS[1])
  if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
  if n > tonumber(ARGV[1]) then return 0 end
  return 1" 1 rate:user:7 10 60

# Bitmap: was user 4711 here today? 10 million users = 1.25 MB
redis-cli SETBIT seen:2026-12-18 4711 1
redis-cli BITCOUNT seen:2026-12-18                        # how many today
redis-cli BITOP AND both seen:2026-12-17 seen:2026-12-18  # here on both days

# HyperLogLog: different visitors, roughly
redis-cli PFADD visitors ana ben ana
redis-cli PFCOUNT visitors                                # 2

# Geo: shops within 2 km (longitude, latitude)
redis-cli GEOADD shops 13.40 52.52 berlin1 13.45 52.51 berlin2
redis-cli GEOSEARCH shops FROMLONLAT 13.41 52.52 BYRADIUS 2 km ASC WITHDIST

# A lock: only if free (NX), 10 s at most (PX), with an owner
redis-cli SET lock:order:77 server-a-91c NX PX 10000`),
fig("Client-side caching","Even faster than 1 ms",`
a 0,0 App | own small memory | b
r 1,0 Redis | remembers who read what | r
b 2,0 Another app | changes the price | g
a2 0,1:1 Second read | 0 ms, no network | t
i 1,1 "product:3 changed" | message to the app | v
a-a2 1 | w
a>r 2 CLIENT TRACKING | b
b>r 3 SET | g
r>i 4 | v
i>a2 4 | v
1. The app keeps values it has read in its own memory. The second time, there's no request at all.
2. With <code>CLIENT TRACKING ON</code>, Redis remembers who has which key.
3. If somebody changes the value …
4. … Redis tells the app, and it throws its copy away. Good for hot keys that everyone reads constantly.`),
table(["Problem","How to find it","Remedy"],["One key is read constantly (hot key)","<code>redis-cli --hotkeys</code> (needs an LFU policy)","Client-side caching, copies under several names"],["One value is huge (big key)","<code>redis-cli --bigkeys</code>","Divide it up, delete with <code>UNLINK</code>"],["One command is slow","<code>SLOWLOG GET 10</code>","SCAN instead of KEYS, smaller ranges"],["Memory is full","<code>INFO memory</code>, <code>maxmemory-policy</code>","TTL on everything that's a cache"]),
cards(["Who may do what? ACL","teal","<code>ACL SETUSER shop on >secret ~cart:* +@read +@write -@dangerous</code>","Only keys beginning with cart:, and no dangerous commands","Never open Redis to the internet without TLS and a password"],["Valkey","blue","A free continuation of Redis 7.2 under the Linux Foundation, since 2024","The same commands for almost everything","AWS ElastiCache offers it, usually cheaper"],["Is a Redis lock safe?","red","Good enough to avoid double work","Not for money: a pause in your program can outlast the lock","If it must be right: fencing token, or a lock in the database"])
);
ask("redis","Why does a lock in Redis need an expiry time?",["So that it isn't held for ever if its owner crashes","To save memory","Because NX demands it","For encryption"],0,"Without PX, nobody could continue after a crash.");
