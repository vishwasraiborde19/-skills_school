const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","An online shop uses all four",`
u 0,1 Customer | | b
a 1,1 Shop app | | a
r 2,0 Redis | cart, login: in under 1 ms | r
m 2,1 MongoDB | products, orders: the truth | t
e 2,2 Elasticsearch | search "lamp" | g
k 3,1 Kafka | "order 77 was placed" | v
w 4,0 Mail, invoice | | x
s 4,1 Warehouse | | x
x 4,2 Analysis | | x
u>a 1
a>r 2 | r
a>m 3 | t
a>e 4 | g
m>k 5 | v
k>w 6 | v
k>s 6 | v
k>x 6 | v
1. A customer uses the shop.
2. What must be fast and may be lost if need be is in <b>Redis</b>.
3. What must stay is in the database, here <b>MongoDB</b>.
4. Searching for words is <b>Elasticsearch</b>'s job. It gets a copy of the products.
5. If something happens, a message goes to <b>Kafka</b>.
6. Any number of others read it there, each at their own speed. The shop doesn't have to know them.`));
zero("gen",{title:"Start from zero: why isn't one database enough?",blurb:"What databases do, where data lives, and four tools with four jobs.",
lede:"No previous knowledge needed. First: what does a database do that a file can't? Then you'll see what each of the four systems is for, with an everyday picture for each. After that, the details in the other modules are much easier.",
tags:["memory","disk","key","document","event"],
analogy:{icon:"🏢",t:"An office",p:"<b>Redis</b> is the note on your desk: at hand, but it might be gone tomorrow. <b>MongoDB</b> is the filing cabinet: one folder per customer, with everything in it. <b>Elasticsearch</b> is the index at the back of a thick book: it tells you at once on which pages a word appears. <b>Kafka</b> is the logbook: everything that happens is written down in order, and nobody crosses anything out."},
remember:["One system holds the truth. The others have copies.","Memory is fast and forgets. Disk is slower and remembers.","Start with one database. Add others only when you have a real reason."],
traps:["Using all four from the start because large companies do.","Using Redis or Elasticsearch as the only place for important data."],
qc:[{q:"Where does the truth about orders belong?",o:["In Redis only","In a database that stores safely on disk","In Elasticsearch only","In the browser"],a:1,e:"If the cache or the search index is lost, you can rebuild them from it."},{q:"What is an event in Kafka?",o:["A party","A note that something has happened, such as \"order 77 was placed\"","A table","An error"],a:1,e:"Events describe the past, so they're never changed."}]},`
Database: A program that stores data safely and finds it again, for many users at once.
Key: The name under which you find something, such as cart:7.
Document: One record with all its fields, written as JSON.
Event: A note that something has happened.
Memory (RAM): Very fast, but empty after a power cut.
Cluster: Several machines that work as one.
Replica: A copy on another machine.`,
fig("Why not simply a file?","Two people sell the last ticket",`
[0,0,2,0]:1,2 A file | r
[0,1,3,1]:3,4 A database | t
a 0,0 Ana reads: 1 left | Ben reads: 1 left | b
b 1,0 Both write: 0 left | at the same time | g
c 2,0 2 tickets sold | one seat | r
d 0,1 Ana: take one | if there is one | b
e 1,1 Done, 0 left | one after the other | t
f 2,1 Ben: take one | if there is one | b
g 3,1 "Sold out" | correct | t
a>b 1
b>c 2 | r
d>e 3 | t
e>f 3
f>g 4 | t
1. Both programs read the file and see one ticket.
2. Both write, and the ticket is sold twice.
3. A database carries out such steps <b>one after the other</b>, or checks before writing.
4. It also finds one record among millions, survives power cuts and knows who may read what. That's why we have databases.`),
fig("The same shop, four ways to store","What does the data look like?",`
r 0,0 Redis | key → value | r
r2 1,0,3 cart:7 → { lamp: 1, bulb: 2 } | by name, at once | x
m 0,1 MongoDB | document | t
m2 1,1,3 { _id: 77, name: "Ana", items: [ lamp, bulb ], total: 65 } | all in one place | x
e 0,2 Elasticsearch | word → documents | g
e2 1,2,3 "lamp" → product 3, 18, 42 · "blue" → product 18, 90 | backwards, like an index | x
k 0,3 Kafka | log, in order | v
k2 1,3,3 0: placed 77 · 1: paid 77 · 2: placed 78 · 3: sent 77 | only append at the end | x
r>r2 1 | r
m>m2 2 | t
e>e2 3 | g
k>k2 4 | v
1. <b>Redis</b>: you know the name and get the value. Nothing is faster.
2. <b>MongoDB</b>: a whole document with lists inside it. Good if you need it together.
3. <b>Elasticsearch</b>: turned around. From the word to the documents that contain it.
4. <b>Kafka</b>: a list that only grows. Readers remember how far they've got.`),
fig("Which one do I take?","Four questions, one after the other",`
q 0,0 Is it the truth that must stay? | | b
d 0,1 Database | PostgreSQL or MongoDB | t
s 1,0 Do people search for words? | | b
e 1,1 + Elasticsearch | as a copy | g
c 2,0 Is it read very often? | | b
r 2,1 + Redis | as a cache | r
k 3,0 Must many others know? | | b
f 3,1 + Kafka | for events | v
q>d 1 yes | t
q>s 2
s>e 2 yes | g
s>c 3
c>r 3 yes | r
c>k 4
k>f 4 yes | v
1. Every system begins with one database. For most projects, that's enough for a long time.
2. If searching in the database isn't good enough, put a search engine next to it.
3. If the database has too much to read, add a cache.
4. If more and more systems want to know what happened, events help. Each additional system must be looked after, updated and monitored.`),
code("Try them out with Docker","bash",`docker run -d --name redis redis            # a note on the desk
docker exec -it redis redis-cli
  SET hello "world"
  GET hello
  INCR visits            # 1, then 2, 3 …

docker run -d --name mongo mongo            # a filing cabinet
docker exec -it mongo mongosh
  db.orders.insertOne({ customer: "Ana", items: ["lamp"], total: 40 })
  db.orders.find({ customer: "Ana" })

docker rm -f redis mongo                    # clean up`),
table(["System","Good at","Not good at","Everyday picture"],["Redis","Speed, counters, rankings","Large amounts, safe storage","A note on the desk"],["MongoDB","Whole records with changing fields","Many links between records","A folder in a cabinet"],["Elasticsearch","Searching text, filtering logs","Being the only copy","The index of a book"],["Kafka","Passing on events, replaying","Finding a single record","A logbook"]));
add("choose","gen",`
Source of truth: The one system whose data counts.
Transaction: All steps together, or none.
Schema: The rules about which fields a record has.
Access pattern: How you'll ask for the data. Think of this first.`,
fig("Keeping copies up to date","The price of a lamp changes",`
[0,0,2,0]:1,2 Writing to both yourself | r
[0,1,3,1]:3,4 Change log | t
a 0,0 App: new price | | b
b 1,0 Database: 29 € | worked | t
c 2,0 Search: still 35 € | was just restarting | r
d 0,1 App: new price | | b
e 1,1 Database: 29 € | notes every change | t
f 2,1 Kafka | reads the notes | v
g 3,1 Search: 29 € | a moment later | g
a>b 1
b>c 2 fails | r
d>e 3
e>f 3 | v
f>g 4 | g
1. The app writes first to the database and then to the search.
2. If the second step fails, they say different things, for good.
3. Better: write only to the database. A tool reads its change log and passes everything on. That's <b>change data capture</b>.
4. If the search is down, the changes wait in Kafka. It catches up later.`));
add("internals","gen",`
Append: Write at the end, without changing anything. The fastest way to write.
Segment: A file that isn't changed any more.
Merge: Make one large file out of several small ones.
Page cache: The operating system keeps files in memory.
Bloom filter: Says quickly "definitely not in here" or "perhaps".`,
fig("The trick that many systems share","Collect, sort, write, merge",`
w 0,0 Writes | in any order | b
l 1,0 Log | append at once, for safety | g
m 1,1 Collect in memory | sorted | v
f 2,1 File 1, file 2, file 3 | never changed again | a
g 3,1 One large file | old versions are dropped | t
r 2,0 Read | memory first, then files | x
w>l 1 | g
w>m 2 | v
m>f 3 full
f>g 4 merge | t
r-m 5 | w
r-f 5 | w
1. First each change goes to the end of a log. If the power fails, nothing is lost.
2. At the same time it's collected in memory.
3. When enough has come together, it's written to disk as one sorted file. One large piece is much faster than many small ones.
4. In the background, files are merged and old versions thrown away.
5. Reading must look in several places. So these systems write quickly and have to make an effort when reading. Elasticsearch works nearly like this, and many databases too.`));
ask("choose","Your small shop has 200 customers. What do you start with?",["All four systems","One ordinary database","Kafka and Elasticsearch","Only Redis"],1,"Add others when you can name the problem that they solve.");
