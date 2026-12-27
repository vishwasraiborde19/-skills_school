// Sources: PostgreSQL 18 docs: storage-page-layout, wal-internals, routine-vacuuming; buffer/README, buf_internals.h
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("internals",anim("=A PostgreSQL page and what UPDATE does to it","8 kB pages, item pointers, xmin and xmax",`
box h 0,0.2,2.4 Page header | 24 bytes | b
box i 2.7,0.2,2.6 Pointers | 1, 2 | v
box f 5.6,0.2,2.4 Free space | | x
box b 8.3,0.2,3.6 Row 2 | xmin 700, xmax 0 | t
box a 8.3,1.6,3.6 Row 1 | xmin 690, xmax 0 | t
box x 0,1.6,2.4 Index | id 1 → (0,1) | g
box s 0,3,11.9 Session with snapshot | sees up to transaction 800 | b
note n 0,4.6,11.9 Each table is a file made of pages of 8 kB. Pointers grow from the front, rows from the back | | x
# Address of a row | Page number and pointer number: (0,1). An index stores just that. The pointer says where in the page the row begins.
x>i | g
x>a pointer 1 | v
n: | v | | 4 bytes per pointer. The row can be moved within the page, and no index has to know
# The row header | 23 bytes before each row: who created it (xmin), who deleted it (xmax), where the next version is (ctid), flags.
>>> from struct import calcsize
>>> calcsize("=IIIHHHHHB"), (8192 - 24) // (24 + 40 + 4)
~ (23, 120)
n: | t | | So about 120 rows of 40 bytes per page. For narrow tables, the header is often larger than the data
# UPDATE copies | Transaction 801 changes row 1. The old version gets xmax = 801, the new one is written into the free space.
a: xmin 690, xmax 801 | r
i: 1, 2, 3 | v
f: Row 3: xmin 801 | t
n: | r | | An UPDATE is a DELETE and an INSERT. Even if you only change one bit
# Who sees what? | The session with the older snapshot: 801 is still in the future. So for it, row 1 is valid.
s>a | t
s/f | x
n: | t | | No lock is needed for reading. Writers don't block readers, and readers don't block writers
# Does the index have to change? | Not if no indexed column changes and the page has space: then the old version points to the new one (HOT).
x>i | g
a>f ctid (0,3) | t
n: | t | | That's what fillfactor is for: leave 10% of each page empty, and updates become cheaper
# Dead | Once nobody has a snapshot older than 801, row 1 is only ballast.
a: dead | x
n: | r | | It still takes up space, and every sequential scan reads it. Who cleans up? The next animation
$ psql -c "SELECT ctid, xmin, xmax, * FROM orders LIMIT 3"
`),anim("=VACUUM: what it removes, and what stops it","Dead rows, autovacuum and the transaction ID wraparound",`
box t 0,0.2,3.4 Table orders | 10 million rows | b
box d 0,1.7,3.4 Dead rows | 0 | x
box v 4.4,0.2,3.2 autovacuum | asleep | x
box m 8.6,0.2,3.3 Visibility map | 2 bits per page | v
box l 8.6,1.7,3.3 Old transaction | | x
box w 4.4,1.7,3.2 Transaction IDs | 32 bits | g
note n 0,3.4,11.9 Every UPDATE leaves a dead row behind. Somebody has to clean up, while the shop goes on selling | | x
# When it starts | 50 rows plus 20% of the table, but not more than 100 million (since PostgreSQL 18).
>>> def threshold(rows): return min(100_000_000, 50 + 0.2 * rows)
>>> threshold(10_000_000), threshold(2_000_000_000)
~ (2000050.0, 100000000)
d: 2,000,050 | g
v: starts | t
n: | g | | For large tables, 20% is a lot. Set autovacuum_vacuum_scale_factor = 0.01 for these tables
# What it does | Remove dead rows from the indexes, then from the pages. The space is marked as free.
v>d | t
d: 0 | t
t: file as large as before | g
n: | g | | The file doesn't shrink. New rows fill the gaps. Only VACUUM FULL makes it smaller, and it locks the table completely
# The visibility map | Pages in which everybody can see all rows get a mark.
v>m | v
m: 98% all-visible | t
n: | t | | Two benefits: the next VACUUM skips them, and an index-only scan needn't open the table
# What stops it | Somebody has left a transaction open since this morning. Its snapshot could still need the old rows.
l: idle in transaction, 6 h | r
v: removes nothing | r
d: 9 million | r
n: | r | | VACUUM runs and runs, and the table keeps growing. An abandoned replication slot does the same
$ psql -c "SELECT pid, age(backend_xmin), state FROM pg_stat_activity ORDER BY 2 DESC NULLS LAST LIMIT 3"
$ psql -c "SELECT relname, n_dead_tup, last_autovacuum FROM pg_stat_user_tables ORDER BY 2 DESC LIMIT 5"
# The second task | Transaction numbers have 32 bits and are compared in a circle: 2 billion are older, 2 billion are newer.
>>> def older(a, b): return (a - b) % 2**32 > 2**31
>>> older(100, 200), older(4_294_967_000, 200)
~ (True, True)
w: 1.9 billion used | r
n: | r | | After 2 billion, very old rows would suddenly be in the future, so invisible
# Freeze | So VACUUM marks old rows as "visible to all, for ever". After 200 million transactions at the latest, it does so even if autovacuum is off.
w: frozen up to 1.85 billion | t
v: to prevent wraparound | g
n: | t | | Never cancel this one. If the numbers run out, the database accepts no more writes
`),anim("=LSN, shared buffers and the clock hand","How a changed page gets to the disk",`
box u 0,0.2,2.6 UPDATE | | b
box p 3.9,0.2,3.4 Page 88 in memory | usage 3 | t
box w 0,1.8,3.3 WAL | next: 16/B374D848 | v
box q 8.4,0.2,3.5 Page 91 in memory | usage 1 | t
box d 8.4,1.8,3.5 Data files | | g
box c 4.4,1.8,2.4 Clock hand | | x
note n 0,3.4,11.9 PostgreSQL keeps pages in shared_buffers. When do they get to the disk, and which one has to go if a new one needs the space? | | x
# First the WAL | The change is written to the log. Its position is the LSN: simply the number of bytes since the beginning, 64 bits.
u>w | v
>>> lsn = (0x16 << 32) + 0xB374D848
>>> f"{1:08X}{lsn >> 32:08X}{(lsn & 0xFFFFFFFF) >> 24:08X}"
~ '0000000100000016000000B3'
n: | v | | From it follows the file name: time line, upper half, and the number of the 16 MB segment
# Then the page | The page is changed in memory only. In its header it notes the LSN of the last change.
u>p | t
p: dirty, LSN 16/B374D848 | g
n: | g | | The rule: a page may only go to disk when the WAL up to its LSN is there. That's what makes it safe
# Difference = distance | How far is a replica behind? Subtract two LSNs.
>>> (0x16 << 32) + 0xB374D848 - ((0x16 << 32) + 0xB2000000)
~ 24434760
n: | v | | In bytes. The function pg_wal_lsn_diff does the same
# Space needed | All buffers are full. The clock hand goes round: usage above 0? Take one off and go on.
c>p | b
p: usage 2 | g
c>q | b
q: usage 0 | r
n: | b | | Each access adds one, up to 5 at most. A popular page survives several rounds. No list has to be sorted
# Out | At the next pass, page 91 is at 0 and nobody is using it. If it's dirty, it's written first.
c>q | r
q>d | g
q: now page 407 | t
n: | g | | Better if the background writer or the checkpoint has done that already. Otherwise your query waits for the disk
# A large scan | A report reads 500 GB. It would push out everything. So it only gets a small ring of 256 kB.
q: ring, 32 pages | v
p: stays | t
n: | t | | VACUUM and COPY work with rings of their own, too. So a report at noon doesn't empty the cache of the shop
$ psql -c "SELECT pg_current_wal_lsn(), pg_walfile_name(pg_current_wal_lsn())"
`));
ask("int","A PostgreSQL table grows although autovacuum runs all the time. n_dead_tup doesn't fall. What do you look for?",["A missing index","A transaction or replication slot that has been open for a long time","Too much memory","A wrong password"],1,"VACUUM may only remove rows that nobody can need any more. The oldest snapshot decides.");
terms("gen",`LSN: Log sequence number: the position in the write-ahead log, in bytes.
xmin, xmax: In PostgreSQL: the transactions that created and deleted this version of a row.
VACUUM: Clears away dead row versions and freezes old transaction numbers.
shared_buffers: PostgreSQL's own cache for pages.`);
