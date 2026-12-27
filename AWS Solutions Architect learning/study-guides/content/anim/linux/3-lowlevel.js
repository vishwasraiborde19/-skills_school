// Sources: man7 io_uring(7), futex(2), futex(7); docs.kernel.org proc and mm
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("kio",anim("=io_uring: two rings instead of many system calls","Submission queue, completion queue, shared memory",`
box a 0,0.3,2.8 Program | web server | b
box s 3.8,0.3,3.6 Submission ring | empty | x
box c 3.8,2.2,3.6 Completion ring | empty | x
box k 8.8,0.3,3.1 Kernel | | v
box d 8.8,2.2,3.1 SSD, sockets | | g
note n 0,3.9,11.9 Each read() is a jump into the kernel and back. With 500,000 small reads a second, the jumps cost more than the work | | x
# Set up | <code>io_uring_setup</code> creates two rings. mmap shows them to both sides: program and kernel see the same memory.
a>k io_uring_setup | b
s: 256 entries of 64 bytes | t
c: 512 entries of 16 bytes | t
n: | b | | The completion ring is twice as large by default, so results aren't lost so easily
# Place an order | An SQE describes what a system call would do: operation, file, position, address, length. And user_data, a note for yourself.
a>s 3 reads | b
s: 3 orders at the tail | b
>>> from struct import pack
>>> sqe = pack("<BBHiQQIIQ24x", 22, 0, 0, 7, 4096, 0x7f0000000000, 4096, 0, 4711)
>>> len(sqe)
~ 64
n: | b | | 22 is IORING_OP_READ, 7 the open file. So far there hasn't been a single system call
# Hand it over | One <code>io_uring_enter</code> for all of them together. The kernel takes from the head.
a>k io_uring_enter | b
s>k 3 at once | v
k>d | v
s: empty | x
n: | v | | 3 reads, 1 jump. With 100 orders the difference is even clearer
# Results come in any order | The kernel puts a CQE at the tail: user_data and a result. The program reads it without a system call.
d>c | t
c: 4712: 4096 bytes, 4711: -5 | t
c>a | t
n: | r | | -5 is -EIO: the error is in the result, errno isn't used. Without user_data you wouldn't know whose answer it is
# With no system call at all | SQPOLL: a kernel thread watches the ring all the time.
s>k | t
k: thread keeps looking | g
n: | g | | Costs a processor core, even with little to do. Pays off only under constant load
# epoll or io_uring? | epoll says: "you may read now". You then still have to call read(). io_uring says: "it's been read".
a: gets finished data | t
n: | r | | Many container platforms block io_uring with seccomp, because there were security holes in it. Check before you plan with it
`));
low("kproc",anim("=A futex: locking without the kernel, almost always","Compare-and-swap, FUTEX_WAIT, FUTEX_WAKE",`
box a 0,0.3,2.8 Thread A | | b
box b 0,2.2,2.8 Thread B | | v
box f 4.2,0.3,3.4 4 bytes in memory | 0: free | t
box k 8.8,0.3,3.1 Kernel | | x
box q 8.8,2.2,3.1 Waiting queue | empty | x
note n 0,3.9,11.9 pthread_mutex, Go's sync.Mutex, Java's locks: on Linux, they all end up at the same four bytes | | x
# Free | A changes 0 to 1 in a single processor instruction. Nobody can get in between.
a>f 0 → 1 | b
f: 1: locked | b
n: | t | | No system call. A lock without a queue costs about 20 nanoseconds
# Taken | B tries the same and fails. It sets 2: "locked, and somebody is waiting".
b/f | r
f: 2: locked, somebody waits | g
n: | g | | Many libraries first try a few times more. Often the lock is free a moment later
# Go to sleep | B calls <code>futex(FUTEX_WAIT, 2)</code>. The kernel looks again: is it still 2? Only then does B go to sleep.
b>k wait if 2 | v
k>q | v
q: B | v
b: asleep, needs no CPU | x
n: | v | | Without this second look, A could release it at exactly the wrong moment, and B would sleep for ever. If it's changed: EAGAIN
# Release | A sets 0. It sees that there was a 2, so somebody is waiting: FUTEX_WAKE for one.
a>f → 0 | b
f: 0: free | t
a>k wake 1 | b
q: empty | x
b: awake, tries again | t
n: | t | | If there was a 1, no call is needed at all
# How the kernel finds the queue | It takes the address, makes a hash of it, and looks in a table. Nothing has to be registered beforehand.
k: hash(address) → queue | v
n: | v | | A lock therefore only costs 4 bytes, as long as nobody is waiting
# What you see | A slow program with much contention shows many futex calls.
$ strace -c -f -p 4711
$ cat /proc/4711/task/*/wchan | sort | uniq -c
n: | r | | futex in strace isn't the cause. It means: threads are waiting for each other. Look for the lock that's held too long
`),anim("=Buddy and slab: how the kernel hands out memory","Blocks in powers of two, and trays for small objects",`
box b 0,0.2,5.6 Buddy: free blocks | 1 of order 3 (32 kB) | b
box o 6.3,0.2,5.6 Request | – | x
box s 0,1.9,5.6 Slab cache dentry | 192 bytes per object | v
box p 6.3,1.9,5.6 One page, 4 kB | | x
note n 0,3.6,11.9 malloc is for programs. Who gives the kernel its memory: for a new process, a network packet, a file name? | | x
# Powers of two | Physical memory is managed in blocks of 1, 2, 4 … 1,024 pages.
>>> [4096 << order for order in (0, 3, 9, 10)]
~ [4096, 32768, 2097152, 4194304]
n: | b | | Order 9 is a huge page of 2 MB. Order 10 is the largest block, with 4 MB
# Split | Needed is one page, but there's only one block of 8. So it's halved until it fits.
o: 1 page | b
b>o | b
b: free: 1 of order 0, 1, 2 each | g
n: | g | | 8 = 4 + 2 + 1 + the 1 that's been given away. The other halves are called buddies
# Merge | The page comes back. Is its buddy free as well? Then they become a block of two again, and so on.
>>> page = 12
>>> [page ^ (1 << order) for order in range(3)]
~ [13, 14, 8]
o>b | t
b: 1 of order 3 | t
n: | t | | The buddy's number differs in a single bit. So the kernel finds it without searching
# Too large for small things | A directory entry in the cache needs 192 bytes. A whole page for it would be a waste.
b>p 1 page | b
p: 21 trays of 192 bytes | v
s>p | v
>>> 4096 // 192, 4096 % 192
~ (21, 64)
n: | v | | A slab cache has pages full of trays of equal size. Each processor has a page of its own, so usually no lock is needed
# Fragmented | Plenty is free, but only in single pages. A request for a large block fails or takes long.
b: 90,000 of order 0, 0 of order 9 | r
o: 2 MB huge page: not possible | r
n: | r | | The kernel then moves pages together (compaction). This shows as strange pauses. Reserve huge pages at start-up
$ cat /proc/buddyinfo
# "Memory full", but no process is large | Millions of files looked at: the dentry cache grows.
s: 6 GB | g
n: | g | | SReclaimable in /proc/meminfo can be freed when needed. SUnreclaim can't: if it keeps growing, suspect a kernel driver
$ sudo slabtop -o -s c | head
$ grep -E 'Slab|SReclaimable|SUnreclaim' /proc/meminfo
`));
ask("kernel","strace shows that a slow program spends 90% of its calls in futex. What does that mean?",["The kernel is broken","Threads are waiting for a lock that another one holds for too long","The disk is slow","Too little memory"],1,"futex is only called when a lock is contested. Find out who holds it.");
terms("core",`io_uring: Two rings in shared memory, through which a program gives the kernel orders and gets results.
Futex: Four bytes in memory as a lock. The kernel is only asked if somebody has to wait.
Buddy allocator: Hands out physical memory in blocks of 1, 2, 4 … 1,024 pages.
Slab: Pages divided into trays of equal size for small kernel objects.`);
