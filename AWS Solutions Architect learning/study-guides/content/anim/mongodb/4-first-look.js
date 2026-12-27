// Loaded into the storage module by 5-internals.js
const firstLook=anim("Saved, and yet not in the file","WiredTiger in MongoDB",`
box w 0,1.3,2.4 Write | total: 40 | b
box c 3.8,0.1,3.6 Cache in memory | | x
disk j 3.8,2.5,3.6 Journal | | x
disk f 9,1.3,2.8 Data file | total: 20 | t
note n 0,4,11.8 The change should be quick and still survive a power cut | | x
# Two places at once | The page in memory is changed, and a short note goes into the journal.
w>c | b
&w>j | b
c: total: 40 | t
j: total = 40 | t
n: | t | | Appending a note is quick. Rebuilding the data file would be slow
# The data file knows nothing yet | It still says 20. That's all right.
n: | g | | Whoever reads gets the 40 from memory
f: total: 20 | g
# Every 60 seconds | A checkpoint: everything changed goes neatly into the data file.
c>f | t
f: total: 40 | t
j: can be tidied up | x
n: | t | | Nothing is overwritten: the new version is written next to it, and then the pointer is moved
# Power cut in between | The memory is gone. The file has the state of the last checkpoint.
n: | r | | The 40 is only in the notes now
c: empty | r
f: last checkpoint | g
j: 35 seconds of notes | t
# Rebuild | Checkpoint plus notes. After that, everything's there.
j>f replay | t
f: total: 40 | t
n: | t | | PostgreSQL does it the same way (WAL). Redis has the AOF, Elasticsearch the translog. One idea, four names
# How large is the cache? | Half of the memory minus 1 GB, at least 256 MB. In a container, check that it knows the limit.
c: 50% of (RAM - 1 GB) | v
n: | g | | If your working set no longer fits, everything is read from the disk. You notice it at once
`);
