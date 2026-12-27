// Sources: MongoDB storage README (RecordId), WiredTiger hazard.c, arch-cache, arch-eviction
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("mongowt",anim("=RecordId: the number that connects an index with a document","Two B-trees for one search",`
box q 0,1.3,2.6 find | email: ana@… | b
box i 3.4,0.2,3.4 Index email_1 | key → RecordId | v
box c 3.4,2.4,3.4 Collection file | RecordId → document | g
box r 8.3,1.3,3.6 Result | | x
note n 0,4,11.9 An index doesn't contain the document, and not its position on the disk either. What's in there, then? | | x
# When inserting | The storage engine gives each document a number of 64 bits: the RecordId. In the collection file, the documents are sorted by it.
c: 4711 → {_id: …, email: …} | t
i: "ana@…" → 4711 | t
n: | t | | _id isn't the key of the collection file. It has an index of its own, _id_, which also leads to the RecordId
# Searching | First tree: find the key, take the number. Second tree: fetch the document with this number.
q>i | b
i>c 4711 | v
c>r | t
r: the document | t
n: | b | | In the explain output, that's IXSCAN and then FETCH. Every hit costs a second search
# A document grows | It's written to a new page. The RecordId stays the same.
c: 4711 → {…, larger} | g
n: | t | | That's the reason for the detour: if the index held the position, every move would mean changing all indexes
# Saving the second search | All requested fields are in the index: a covered query. FETCH is dropped.
i>r | t
c: not needed | x
n: | t | | Only with _id: 0 in the projection, otherwise _id is missing in the index
# Clustered collections | Here the RecordId is made from the _id itself. So one tree is enough, and there's no separate _id index.
$ mongosh shop --eval 'db.createCollection("events", { clusteredIndex: { key: { _id: 1 }, unique: true } })'
i: secondary index → _id | g
c: _id → document | t
q>c | t
c>r | t
n: | g | | The price: every other index carries the longer key instead of 8 bytes
# Look at it yourself | The number is different on each member of the replica set, unless the collection was created with replicated RecordIds.
$ mongosh shop --eval 'db.customers.find().showRecordId().limit(2)'
n: | r | | So never store it in the application. It's only an internal address
`),anim("=Hazard pointers: reading without a lock","How WiredTiger protects a page from eviction",`
box a 0,0.3,3 Reader | session 12 | b
box h 0,2.3,3 Hazard list of 12 | empty | x
box p 4.6,0.3,3 Page 88 | state: MEM | t
box e 9,0.3,2.9 Eviction | needs space | r
box d 9,2.3,2.9 Disk | | g
note n 0,4,11.9 Hundreds of threads read pages in the cache, while others throw pages out. A lock per page would slow everybody down | | x
# The promise | Before reading, the session writes in its own list: "I'm using page 88". Only it writes there, so no lock is needed.
a>h page 88 | b
h: page 88 | g
n: | b | | Then a memory barrier: from now on, all other processor cores must be able to see the entry
# Look again | Is the page still in state MEM? Only then may the session read.
a>p | t
p: still MEM: read | t
n: | t | | This second look is the trick. Between the first look and the entry, somebody could have locked the page
# Eviction comes | It does the same the other way round: first set the state to LOCKED, then look through all lists.
e>p | r
p: LOCKED | r
e>h | r
h: page 88 found | r
n: | r | | Whichever of the two is first: at least one sees the other. They can't both miss each other
# Step back | Somebody is reading. The page becomes MEM again, and eviction takes another one.
p: MEM | t
e: next candidate | g
n: | t | | The reader hasn't noticed anything. It didn't wait, and there was no lock in its way
# The other way round | Eviction was faster: LOCKED was already set. The reader removes its entry, waits a moment and tries again.
h: empty | x
p: LOCKED | r
a/p | r
p>d | g
n: | g | | A dirty page is first written: the newest version to the data file, older ones to the history store
# When you notice it | If eviction can't keep up, the threads of the application have to help before they may continue.
a: evicts pages itself | r
n: | r | | In serverStatus: "pages evicted by application threads" rises, and queries become slow for no visible reason. The cache is too small, or the disk too slow
`));
ask("min","Why does a MongoDB index store a RecordId instead of the document's position in the file?",["To save space","A document may move without every index having to be changed","Because of sharding","For encryption"],1,"The RecordId stays the same, even if the document is written to another page.");
terms("min",`RecordId: The internal 64-bit number under which a document is stored in the collection file.
Hazard pointer: A note by a reader: "I'm using this page, don't remove it". Replaces a lock.`);
