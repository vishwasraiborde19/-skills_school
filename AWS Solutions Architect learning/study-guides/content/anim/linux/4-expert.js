// ===== EXPERT =====
into("kproc",
anim("A copy that copies nothing","fork and copy-on-write",`
box p 0,0.3,3 Redis | PID 800 | b
box? c 9,0.3,2.9 Child | PID 801 | v
box a 4.4,0.2,3.2 Page A | 1 in use | t
box b 4.4,1.4,3.2 Page B | 1 in use | t
box? a2 4.4,2.6,3.2 Page A (copy) | changed | g
box m 0,4,11.9 Memory used | 4 GB of 8 | b | 50
note n 0,5.3,11.9 A process with 4 GB wants to save its data in the background | | x
p=a | b
p=b | b
# fork | The kernel copies only the <b>page tables</b>: the list of where everything is. Both point to the same pages, and these become read-only.
+c
p>c fork() | v
c=a | v
c=b | v
a: 2 in use, read-only | g
b: 2 in use, read-only | g
n: | t | | 4 GB "copied" in a few milliseconds. Memory: still 4 GB
# Reading is free | The child writes everything to the disk in peace: a frozen picture of this moment.
c>a read | v
c>b read | v
# The parent changes something | Writing to a read-only page: the processor calls the kernel (<b>page fault</b>). It copies <b>this one page</b>, 4 KB.
p>a write | r
+a2
p%a
p=a2 | g
a: 1 in use | v
m: 4 GB + 4 KB | b | 50
n: | g | | The parent has the new one, the child keeps the old one
# With a lot of writing | Every page touched is copied. In the worst case, it ends up at double.
m: up to 8 GB | r | 98
n: | r | | That's why Redis may need twice as much memory while saving
# Huge pages make it worse | Then 2 MB are copied instead of 4 KB, for one single byte. That's why databases recommend switching off THP.
$ cat /sys/kernel/mm/transparent_hugepage/enabled
~ always [madvise] never
n: | g | | madvise: only for programs that ask for it
# And exec? | It throws the borrowed pages away at once. So starting a small program from a big one is cheap.
-c a
b: 1 in use | t
a2: 1 in use | t | | Page A (new)
m: 4 GB | b | 50
n: | t | | fork + exec: copy a list, throw it away, done
`),
anim("Promised, not given","Virtual memory and page faults",`
box p 0,1,2.8 Program | malloc(1 GB) | b
box v 4.2,0.2,3.6 Virtual (VSZ) | 0 | x | 0
box r 4.2,1.6,3.6 Real (RSS) | 2 MB | t | 1
box k 9,0.2,2.9 Kernel | | v
disk d 9,1.6,2.9 Disk | libc.so | g
note n 0,3.2,11.9 Why does ps show two completely different sizes? | | x
# Give me 1 GB | The kernel says "yes" and writes down a line. It gives <b>nothing</b>.
p>k mmap 1 GB | b
k>p address 0x7f… | v
v: 1 GB | b | 100
n: | g | | VSZ 1 GB, RSS 2 MB
# The first touch | The program writes one byte. There's no page behind the address: <b>page fault</b>.
p>v write | b
k: here's an empty page | v
r: 2 MB + 4 KB | t | 2
n: | t | | Only now does it cost real memory. Minor fault: under a microsecond
# From the disk | With a program file or a library, the page must first be read. That's a <b>major fault</b>.
p>v run a function in libc | b
d>r | g
n: | g | | Major fault: 100 µs and more. A thousand times slower
# Where's the page? | The processor looks it up in four tables, one after the other. The <b>TLB</b> remembers the last results.
k: 4 levels, 4 KB pages | v
n: | v | | A hit in the TLB: 1 ns. Otherwise up to 4 looks into memory
# Huge pages | 2 MB instead of 4 KB: one entry covers 512 times as much. That helps databases with a lot of memory.
k: 2 MB pages | t
# More promised than there is | Everybody promises: 30 GB on a server with 16. It goes well as long as not everybody comes to collect.
$ cat /proc/sys/vm/overcommit_memory
~ 0
$ grep -i commit /proc/meminfo
~ CommitLimit:     8123456 kB
~ Committed_AS:   31457280 kB
v: 30 GB promised | r | 100
n: | r | | Like an airline that sells more seats than it has. If all come: OOM
`),
anim("Who has to go?","The OOM killer calculates",`
box m 0,0.2,11.9 16 GB memory | 0 available | r | 100
box a 0,1.6,3.6 postgres | 8 GB, adj 0 | b
box b 4.1,1.6,3.6 java | 5 GB, adj 0 | t
box c 8.2,1.6,3.7 sshd | 10 MB, adj -1000 | x
box k 4.1,3,3.6 Kernel | | v
note n 0,4.4,11.9 Everything promised is being collected at once | | x
# Nothing left to take back | The cache is empty, swap is full. Somebody has to go, or everything stands still.
!m
k: who? | r
# The sum | Share of the memory in thousandths, plus a correction (adj) between -1000 and +1000.
$ cat /proc/$(pgrep -o postgres)/oom_score_adj
~ 0
a: 8 ÷ 16 = 500 points | r
b: 5 ÷ 16 = 312 points | g
c: -1000 = never | t
n: | v | | The most points lose
# The database, of all things | It's the biggest, not the guilty one. The java program had the leak.
k>a SIGKILL | r
a: killed | r
m: 8 GB free | t | 50
$ journalctl -k -g "Out of memory"
~ Out of memory: Killed process 2101 (postgres) total-vm:9120344kB, anon-rss:8388608kB
n: | r | | The log tells you who died, not who was to blame
# Tell it what's important | A number in the service file.
$ systemctl cat postgresql | grep OOM
~ OOMScoreAdjust=-800
a: 500 - 800 = -300 | t
b: 312 points | r
n: | t | | Next time, it hits java
# Better: limits | With MemoryMax, each service dies in its own room, before the others suffer.
b: MemoryMax=4G | t
n: | t | | Then the kernel doesn't have to choose
# Even earlier | systemd-oomd watches the pressure (PSI) and steps in before everything stands still.
$ oomctl
!k
`),
anim("Who gets the next milliseconds?","EEVDF, the scheduler since Linux 6.6",`
box c 4.4,0.2,3.2 Processor core | | a
box a 0,1.8,3.4 Compiler | 10 ms ahead | b
box b 4.2,1.8,3.6 Music player | exactly right | t
box d 8.5,1.8,3.4 Backup (nice 10) | 2 ms behind | g
note n 0,3.2,11.9 Everybody should get their fair share. But who's first? | | x
# The account | The kernel keeps an account for everyone: did they get <b>more or less</b> than their fair share?
!a b d
# Rule 1: who has too much waits | The compiler is 10 ms ahead. It isn't allowed to take part right now.
a: waits | x
n: | g | | Only those whose account isn't overdrawn take part ("eligible")
# Rule 2: the earliest deadline | Everyone gets a deadline: when their next slice should be finished. A <b>short</b> slice means an early deadline.
b: slice 1 ms: deadline soon | t
d: slice 3 ms: deadline later | g
b>c | t
c: Music player | t
n: | t | | The music doesn't stutter
# Then the next | The music is done after 0.3 ms and goes to sleep. The backup is next.
b: sleeping | x
d>c | g
c: Backup | g
# nice changes the share | Each step is about 10% more or less of the processor. nice 10 gets about a tenth of nice 0.
$ cat /proc/$(pgrep -o tar)/sched | grep -E 'vruntime|deadline|slice'
d: weight 110 instead of 1024 | g
a: 10 ms ahead | b
# The old one | Before 6.6, it was called CFS: always take the one with the least time so far. It was fair, but had no word for "this one is urgent".
n: | v | | EEVDF = Earliest Eligible Virtual Deadline First
# Those who skip the line | Real-time programs (SCHED_FIFO) always go first, as long as they like. A fault in there, and the core is blocked.
$ chrt -f 50 ./machine-control
c: real time always first | r
n: | r | | As a brake: at most 0.95 s in every second, by default
`));

into("kio",
anim("Saved. Really?","write, page cache and fsync",`
box p 0,1,2.6 Program | order 1042 | b
box c 4.4,1,3 Page cache | in memory | x
disk d 9.2,1,2.7 Disk | 1041 orders | g
box t 0,2.6,11.9 Time | 0 s | x | 0
note n 0,4,11.9 When is something really on the disk? | | x
# write() | The program gets "OK" after a few microseconds. But the data is only in memory.
p>c write() | b
c: 1 dirty page | g
c>p OK | t
n: | g | | "Dirty" = newer than on the disk
# The kernel waits | Perhaps more will come, and many small pieces become one big one. After about 30 seconds, it writes.
$ sysctl vm.dirty_expire_centisecs vm.dirty_writeback_centisecs
~ vm.dirty_expire_centisecs = 3000
~ vm.dirty_writeback_centisecs = 500
t: 30 s | g | 100
c>d | v
d: 1042 orders | t
c: clean | t
# Power cut after 10 seconds | The customer has seen "Thank you for your order". The disk has never heard of it.
d: 1041 orders | r
t: 10 s: power cut | r | 33
c: gone | r
n: | r | | write() is a promise, not a fact
# fsync() | "Only tell me OK when it's really on there." That takes longer, but then it's certain.
p>c write() | b
c: 1 dirty page | g
p>c fsync() | b
c>d now! | v
d: 1042 orders, safe | t
d>p OK | t
t: 1 ms | t | 3
n: | t | | Every database does this at every COMMIT
# A new file needs two | fsync on the file saves the content. The <b>name</b> is in the folder, and that needs its own fsync.
$ cat save.py
~ f.write(data); f.flush(); os.fsync(f.fileno())
~ os.rename("config.new", "config")
~ os.fsync(dir_fd)
n: | t | | Write new, fsync, rename, fsync the folder: never half a file
# Too much dirty | If 20% of memory is dirty, the kernel makes the writers wait. "Every 30 seconds, everything stands still for a moment."
c: 20% dirty: brake | r
p: waits | r
n: | g | | The cure: smaller vm.dirty_background_bytes, then it starts earlier
`),
anim("Power cut in the middle of writing","The journal of ext4",`
box w 0,0.2,3.6 Create a file | 3 changes | b
disk j 4.6,0.2,3 Journal | empty | x
box a 0,1.9,3.6 Folder entry | old | x
box b 4.1,1.9,3.6 Inode | old | x
box c 8.2,1.9,3.7 List of free blocks | old | x
note n 0,3.4,11.9 Three places on the disk have to match | | x
# Without a journal | The power goes after two of three. Now a name points to an inode that counts as "free".
w>a | b
w>b | b
a: new | t
b: new | t
w/c power cut
c: old | r
n: | r | | Inconsistent. fsck must search the whole disk: hours
# With a journal: write it down first | All three changes go into a diary. Only when they're <b>complete</b>, the word "done" (commit) follows.
a: old | x
b: old | x
c: old | x
w>j 3 changes | v
j: 3 changes + commit | t
n: | v | | By default, the file's content is written before the commit (data=ordered)
# Then to the right place | At leisure, later.
j>a | t
&j>b | t
&j>c | t
a: new | t
b: new | t
c: new | t
# Power cut before "done" | After switching on: no commit, so ignore it. The old state is whole.
a: old | t
b: old | t
c: old | t
j: 2 changes, no commit | g
n: | t | | The file is missing, but everything matches
# Power cut after "done" | After switching on, it's simply done again. That takes seconds, not hours.
j: 3 changes + commit | t
j>a | t
&j>b | t
&j>c | t
a: new | t
b: new | t
c: new | t
$ journalctl -k -g "recovery complete"
~ EXT4-fs (nvme0n1p1): recovery complete
n: | t | | The same idea as in databases (WAL), in Kafka and in etcd
# But: your data? | The journal protects the <b>order</b> of the disk, not the last seconds of your file. For that, there's fsync.
!j
`),
anim("A packet and its stops","Where rules, drops and counters are",`
box n1 0,0.8,2 Card | ring buffer | x
box a 2.5,0.8,2.1 PREROUTING | DNAT | v
box r 5.1,0.8,2 Route? | | a
box i 7.6,0,2 INPUT | filter | g
box p 10.1,0,1.8 Program | | t
box f 7.6,1.8,2 FORWARD | filter | g
box o 10.1,1.8,1.8 POSTROUTING | SNAT | v
note n 0,3.2,11.9 Every firewall rule sits at one of five places | | x
# For this server | Card, entrance, then the question: is it for us? Yes: INPUT, then the program.
n1>a | b
a>r | b
r>i for me | t
i>p | t
n: | t | | INPUT: who may talk to this server?
# Only passing through | Containers, routers, Kubernetes: it's for somebody else.
n1>a | b
a>r | b
r>f for others | g
f>o | g
n: | g | | FORWARD: that's why INPUT rules don't apply to containers
# Change the target | DNAT happens <b>before</b> the question about the route. That's how docker -p 8080:80 works.
a: 8080 → 172.17.0.2:80 | v
n1>a :8080 | v
a>r :80 | v
r>f | v
n: | v | | That's also why ufw doesn't stop published container ports
# Change the sender | SNAT comes at the very end, when the way out is clear.
o: from 172.17.0.2 to 10.0.5.40 | v
# Where do packets disappear? | Each stop has its own counter.
$ ethtool -S eth0 | grep -i drop        # card
$ sudo nft list ruleset | grep -B1 drop # rules
$ nstat -az | grep -iE 'drop|overflow'  # protocol and program
n1: full? | r
i: rule? | r
p: too slow? | r
n: | r | | Go along the way, until the packet is missing
# Live | With trace, nftables tells you which rule a packet meets.
$ sudo nft add rule inet filter prerouting ip saddr 10.0.5.21 meta nftrace set 1
$ sudo nft monitor trace
!a i f
`));

mod("kio","trace",{id:"trace",title:"Tracing: watching programs at work",short:"Tracing",blurb:"strace, perf and eBPF: seeing what a program really does.",
lede:"Logs tell you what the programmer <b>wanted</b> to tell you. Tracing shows you what <b>really</b> happens: every file, every wait, every function. With it, you solve problems that nobody can explain, even in programs whose source code you don't have.",
tags:["strace","perf","flame graph","bpftrace","eBPF"],
analogy:{icon:"🩺",t:"At the doctor's",p:"Logs are what the patient says. strace is the stethoscope: what's going in and out? perf is the X-ray: where does the time go? And eBPF is a camera that you swallow: it shows everything from the inside, while life goes on."},
remember:["Does it hang or fail? strace. Does it calculate too much? perf. In production, or across all programs? eBPF.","strace slows a program down a lot. Only briefly in production.","Read the width of a flame graph, not the height."],
traps:["strace without -f doesn't see the children.","perf without symbols shows only numbers. Install the debug symbols."],
qc:[{q:"A program ends with \"cannot open configuration\", without a name. How do you find the file?",o:["Reinstall","strace -f -e trace=openat and look for ENOENT","Restart the server","perf top"],a:1,e:"You see every file it tries, with the result."},{q:"What does the width of a box in a flame graph mean?",o:["How long a single call took","In how many samples this function was seen: its share of the time","The order","The memory"],a:1,e:"Wide = a lot of processor time in this function and what it calls."}]},`
strace: Shows every request a program makes to the kernel.
Sampling: Looking many times a second at what the processor is doing.
Flame graph: A picture of many samples: the wider a box, the more time.
Probe: A point in the kernel or program where you can hang something in.
Off-CPU time: Time in which a program isn't calculating but waiting.
Symbols: The table that turns addresses into function names.`,
{h:"Watch it happen"},
anim("\"It doesn't work.\" And nothing else","strace finds the file",`
box p 0,1,2.8 shop | ends at once | r
box k 4.6,1,2.8 Kernel | | v
box a 9,0,2.9 /etc/shop.yml | not there | x
box b 9,1.1,2.9 /opt/shop/shop.yml | not there | x
box c 9,2.2,2.9 ~/.config/shop.yml | no permission | x
note n 0,3.6,11.9 "Error: could not start." No log, no source code | | x
# Listen in at the door | Everything a program wants must go through the kernel. strace writes it all down.
$ strace -f -e trace=openat,connect ./shop
p>k openat | b
# Here's the list | One after the other, with the answer.
~ openat("/etc/shop.yml")      = -1 ENOENT (No such file or directory)
~ openat("/opt/shop/shop.yml") = -1 ENOENT (No such file or directory)
~ openat("/root/.config/shop.yml") = -1 EACCES (Permission denied)
k>a | v
a: ENOENT | g
k>b | v
b: ENOENT | g
k>c | v
c: EACCES | r
n: | t | | It's there, but it may not be read. Found in 10 seconds
# It hangs instead of ending | Attach yourself to the running process. The last line is the one it's waiting on.
$ sudo strace -f -p 3120 -T
~ connect(7, {sin_port=htons(5432), sin_addr="10.0.3.20"}, 16 …
p: hangs | g
n: | g | | No answer from the database: firewall or wrong address
# Where does the time go? | -c counts and adds up.
$ strace -c -f ./report
~ % time   seconds  usecs/call   calls  syscall
~  91.20  4.102113          41  100012  read
p: 100,012 × read | r
n: | r | | Reads byte by byte instead of in blocks. That's a fault in the program
# Be careful | Two stops for each request: a program can become 10 or even 100 times slower.
k: stops every time | r
n: | g | | In production only for a few seconds, and with -e
`),
anim("Where does the processor time go?","perf and the flame graph",`
box m 0,3.2,11.9 main | 100% | x
box h 0,2.1,9.4 handle_order | 79% | b
box g 9.7,2.1,2.2 gc | 18% | x
box j 0,1,6.4 to_json | 54% | g
box d 6.7,1,2.7 query | 22% | t
box e 0,0,5.3 escape_string | 45% | r
note n 0,4.5,11.9 From bottom to top: who called whom | | x
# Take pictures | perf looks 99 times a second at what each core is doing right now, for 30 seconds.
$ sudo perf record -F 99 -a -g -- sleep 30
~ [ perf record: Captured and wrote 4.1 MB perf.data (11880 samples) ]
!m
n: | t | | 4 cores × 99 × 30 = 11,880 pictures. It costs under 1%
# Pile them up | Equal pictures are put on top of each other. That gives the <b>flame graph</b>.
$ perf script | stackcollapse-perf.pl | flamegraph.pl > out.svg
!h j e
# How do you read it? | Width = share of the time. Height = only how deep the calls go. The order from left to right means nothing.
!h g
n: | g | | Look for wide, flat tops: that's where it's really calculating
# Found | 45% of all time goes into <b>one</b> function that replaces characters in texts.
!e
n: | r | | Nobody would have guessed that
# Before and after | A better function, and you need far fewer servers.
e: 3% | t
n: | t | | 100 − 45 + 3 = 58: the same work in 58% of the time
# If it isn't calculating at all | Then perf sees nothing: the program is waiting. For this, you need <b>off-CPU</b> time: for whom, how long?
$ sudo offcputime-bpfcc -p 3120 10
n: | v | | On-CPU: where it's working. Off-CPU: where it's waiting
`),
anim("Ask the kernel anything","bpftrace",`
box y 0,1,3 Your question | one line | b
box v 4.2,0.2,3 Checker | is it harmless? | v
box k 4.2,1.8,3 Kernel | running normally | a
box m 8.8,1,3.1 Table | counts | t
note n 0,3.3,11.9 In production, without a restart, hardly noticeable | | x
# A question | "Which programs open which files, right now, on the whole server?"
$ sudo bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\\n", comm, str(args->filename)); }'
y>v small program | b
v: no endless loop, no foreign memory | t
v>k hang in | t
# The answer | The small program runs <b>in the kernel</b>, at exactly this point.
~ nginx    /srv/www/index.html
~ postgres base/16384/2619
k>m | a
m: live | t
# Count instead of printing | With a thousand events a second, you don't want to see each one. The kernel counts, and you only get the result.
$ sudo bpftrace -e 'tracepoint:syscalls:sys_enter_* { @[comm] = count(); }'
~ @[nginx]: 48211
~ @[postgres]: 20977
m: 2 lines instead of 69,188 | t
n: | t | | That's why it's so cheap
# The distribution | The average hides the slow ones. A histogram shows them.
$ sudo biolatency-bpfcc
~      usecs       : count    distribution
~    64 -> 127     : 18211   |****************************************|
~   128 -> 255     : 3120    |******                                  |
~ 16384 -> 32767   : 412     |                                        |
m: two humps | r
n: | r | | 412 requests took 16 to 32 ms. Average: "everything's fine"
# Ready-made tools | You hardly ever have to write anything yourself.
$ execsnoop-bpfcc; opensnoop-bpfcc; tcpconnect-bpfcc; runqlat-bpfcc
n: | t | | execsnoop also finds programs that live for only 10 ms
# The same technique | Cilium (network), Falco (security) and Pixie (monitoring) are built on it.
!k
`),
table(["Question","Tool","How expensive?"],["Which file is missing?","<code>strace -f -e openat</code>","high"],["What is it waiting for?","<code>strace -p</code>, <code>cat /proc/PID/stack</code>","high / none"],["Where does it calculate?","<code>perf top</code>, <code>perf record -g</code>","low"],["Which programs are started?","<code>execsnoop-bpfcc</code>","very low"],["How slow is the disk, really?","<code>biolatency-bpfcc</code>","very low"],["Who connects to where?","<code>tcpconnect-bpfcc</code>","very low"],["Are programs waiting for a core?","<code>runqlat-bpfcc</code>","low"]),
cards(["The names of errors","gold","ENOENT: not there","EACCES: not allowed","ECONNREFUSED: nobody's listening","EAGAIN: try again later (often harmless)","ENOSPC: disk or inodes full"],["In containers","blue","From the host: strace -p with the host's PID","In Kubernetes: kubectl debug with an image that has the tools"],["Order","teal","1 Logs and numbers","2 USE method","3 Tracing, with a definite question"])
);
ask("kernel","A program hangs. strace -p shows only: connect(7, {sin_port=htons(5432) … What does it mean?",["The processor is overloaded","It's waiting for a connection to a database that doesn't answer","The disk is full","A file is missing"],1,"The last unfinished call is the one it's waiting on. No refusal means: usually a firewall.");
ask("kernel","Why is bpftrace suitable for production but strace hardly?",["It's newer","bpftrace counts inside the kernel, while strace stops the program twice for each call","strace needs root","There's no difference"],1,"Each stop and switch costs time, and with thousands of calls per second, that adds up.");

// ===== ORDER, LEVELS AND OVERVIEW =====
levels([["Beginner",["zero","arch","fs","perm","text","shell","proc"]],["Intermediate",["svc","net","disk","script","sysadmin"]],["Advanced",["access","perf","rescue","isolate","secure"]],["Expert",["kproc","kio","trace"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";
const wk=[["Week 1",["Beginner: files, permissions, pipes, the shell","A quarter of an hour a day in a real shell"]],["Week 2",["Intermediate: services, SSH, disks, scripts","Write a small service with a timer"]],["Week 3",["Advanced and expert: performance, rescue, kernel","Break a test server on purpose, and repair it"]]];
o.blocks.forEach(b=>(b.cards||[]).forEach(c=>{const w=wk.find(x=>x[0]===c.h);if(w)c.li=w[1];}));}
