const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
add("redis","redis",`
String: One value under one name.
Hash: Several fields under one name, like a small record.
List: Values in order, such as a waiting line.
Set: Each value only once.
Sorted set: Each value has a number and is kept in order.
TTL: After how many seconds a key disappears by itself.
Atomic: Nobody can get in between.`,
fig("The right data type for each job","Five kinds of data in Redis",`
a 0,0 Count visits | | b
b 0,1 User profile | | b
c 0,2 Waiting line | | b
d 0,3 Who was here today? | | b
e 0,4 High scores | | b
a1 1,0 String | INCR visits | r
b1 1,1 Hash | HSET user:7 name Ana | r
c1 1,2 List | LPUSH and RPOP | r
d1 1,3 Set | SADD today 7 | r
e1 1,4 Sorted set | ZADD score 950 Ana | r
a2 2,0 1842 | never counts wrongly | t
b2 2,1 One field at a time | | t
c2 2,2 First in, first out | | t
d2 2,3 Doubles don't count | | t
e2 2,4 Top 10 at once | always sorted | t
a>a1 1
a1>a2 1 | t
b>b1 2
b1>b2 2 | t
c>c1 3
c1>c2 3 | t
d>d1 4
d1>d2 4 | t
e>e1 5
e1>e2 5 | t
1. A string can also be a number. <code>INCR</code> adds one, and even with a thousand users at once, none is lost.
2. A hash holds a small record. You can read or change single fields.
3. A list is a waiting line: in at the front, out at the back.
4. A set contains each value only once. Ideal for "how many different visitors?"
5. A sorted set is always in order. Rankings need no calculation.`));
add("redisprod","redis",`
Persistence: Writing memory to disk as well, so that it survives a restart.
RDB: A photo of everything, every few minutes.
AOF: A diary of every change.
maxmemory: How much memory Redis may use.
Eviction: Deleting old entries when it's full.
Sentinel: Watches the servers and appoints a new one after a failure.`,
fig("How much may you lose?","The power fails at 12:04:30",`
n 0,0 Nothing saved | | r
r 0,1 RDB: a photo every 5 min | last one at 12:00 | g
a 0,2 AOF: diary, saved every second | last one at 12:04:29 | t
n1 1,0 Everything gone | starts empty | r
r1 1,1 4½ minutes gone | starts quickly | g
a1 1,2 About 1 second gone | starts more slowly | t
n2 2,0 Fine for a pure cache | it fills up again | x
r2 2,1 Good as a backup | small file | x
a2 2,2 For logins and carts | both together is common | x
n>n1 1 | r
n1-n2 1 | w
r>r1 2 | g
r1-r2 2 | w
a>a1 3 | t
a1-a2 3 | w
1. Without saving, Redis starts empty. That's all right for a pure cache. But be careful: all requests then hit the database at once.
2. <b>RDB</b> takes a photo from time to time. Everything since the last photo is lost.
3. <b>AOF</b> writes down every change. At most about a second is missing. Many use both.`));
ask("redis","A counter is used by 1,000 users at once. Why <code>INCR</code> and not GET, +1, SET?",["INCR is shorter","INCR is one step that nobody can get in between","GET is forbidden","SET is slower"],1,"Otherwise two users read the same number, and one count is lost.");
