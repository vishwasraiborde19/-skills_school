// Loaded into the storage module by 5-internals.js
const firstLook=anim("Written, but not to be found yet","Segments in Lucene",`
box w 0,1.3,2.2 New product | | b
box b 3.2,0.1,2.8 In memory | | x
disk t 3.2,2.5,2.8 Translog | | x
box s1 7,0.1,2.2 Segment 1 | 1000 | t
box s2 9.6,0.1,2.2 Segment 2 | 800 | t
box? s3 7,1.3,2.2 Segment 3 | 1 | t
box? s4 9.6,1.3,2.2 Segment 4 | 1801 | t
note n 0,4,11.8 Elasticsearch: saved with 201, and the search finds nothing? | | x
# Arrives | Into memory, and as a safeguard into the translog on the disk.
w>b | b
&w>t | b
b: 1 product | b
t: + 1 | t
n: | g | | Safe, but not searchable yet
# Once a second: refresh | From memory, a small, finished segment is made. Now it can be found.
+s3
b>s3 | t
b: . | x
n: | t | | "Near real time". For tests: ?refresh=wait_for. Not on every write, that's expensive
# Never changed | Update? The old one is marked as deleted, and the new one is written.
s1: 1000, 1 crossed out | g
s3: 2 | t
n: | g | | That's why deleting doesn't make anything smaller at first
# Merge | Many small ones become one large one, in the background. What's crossed out drops out.
+s4
s1>s4 | v
s1: gone | x
s2: gone | x
s3: gone | x
n: | v | | It's here that memory is really freed. It costs a lot of disk work
# Flush | Now and then, everything goes properly onto the disk, and the translog is emptied.
t: empty | x
n: | t | | For a large import: refresh_interval = -1, and back to 1s afterwards. Much quicker
`);
