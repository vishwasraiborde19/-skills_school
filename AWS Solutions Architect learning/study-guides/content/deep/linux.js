(G=>{
const M=id=>G.modules.find(m=>m.id===id);
// ---- review fixes ----
M("proc").blocks.forEach(b=>{if(b.table)b.table.rows=b.table.rows.map(r=>r[0]==="SIGSTOP / SIGCONT"?["SIGSTOP / SIGCONT","19 / 18","Pause (cannot be caught) / resume","<code>kill -STOP 1201</code>, <code>kill -CONT 1201</code>"]:r).concat([["SIGTSTP","20","Polite pause from the terminal (can be caught)","Ctrl+Z, then <code>fg</code> or <code>bg</code>"],["SIGCHLD","17","A child exited or stopped; parent should wait() for it","sent by the kernel"],["SIGSEGV","11","Invalid memory access (segfault); default: core dump","sent by the kernel"],["SIGPIPE","13","Wrote to a pipe/socket nobody is reading","e.g. <code>yes | head -1</code>"]]);});
M("net").blocks.forEach(b=>{if(b.cards)b.cards.forEach(c=>{if(c.h==="Ports to know")c.li[3]="Ports below 1024 need CAP_NET_BIND_SERVICE (root has it); tunable via net.ipv4.ip_unprivileged_port_start";});});

// ---- deep module 1: processes & memory ----
G.modules.push({id:"kproc",title:"Under the hood: processes, scheduling and memory",short:"Kernel: processes & memory",blurb:"fork/exec, task states, the scheduler, virtual memory, page cache, OOM.",
lede:"Every command you run becomes a task_struct inside the kernel. Knowing how processes are created, scheduled and given memory explains load averages, zombie processes, \"free\" memory that isn't, and why the OOM killer picked your database.",
tags:["fork/exec","copy-on-write","task states","CFS/EEVDF","virtual memory","page cache","OOM score"],
analogy:{icon:"🏭",t:"A factory floor manager",p:"The kernel is the floor manager. New workers are cloned from existing ones (fork) then retrained (exec). The manager hands out time on the machines (scheduler) and lockers of space (virtual memory), and when lockers run out, someone gets sent home (OOM killer)."},
blocks:[
{fig:{t:"What happens when bash runs ls -l",sub:"fork → exec → wait, with copy-on-write",steps:["bash calls clone() (what fork() uses): the kernel copies the task_struct and page tables, but NOT the memory pages. Parent and child share pages marked read-only (copy-on-write).","The child calls execve(\"/usr/bin/ls\"): the kernel throws away the copied address space, maps the ELF binary's segments, loads the dynamic linker (ld-linux.so) and libc via mmap, sets up the stack with argv and envp.","The child runs; if it writes a shared page before exec, a page fault makes the kernel copy just that 4 KiB page.","ls exits with exit(0): its memory is freed but the task_struct stays as a zombie (state Z) holding the exit status.","bash, blocked in wait4(), receives SIGCHLD, collects the status ($? = 0) and the zombie is reaped. If a parent never waits, zombies pile up; if the parent dies, init (PID 1, systemd) adopts and reaps them."],
svg:S=>S.svg(820,300,
S.box(20,30,170,70,"bash (PID 900)","task_struct + mm","node-acc","1 5")+
S.box(250,30,170,70,"child (PID 901)","shares pages (COW)","node-blue","1 3")+
S.box(480,30,170,70,"execve(ls)","new mm: ELF + ld.so\n+ libc + stack","node-teal","2")+
S.box(480,150,170,70,"exit(0)","memory freed","node-gold","4")+
S.box(250,150,170,70,"zombie (Z)","holds exit status","node-red","4")+
S.box(20,150,170,70,"wait4() returns","$? = 0 · reaped","node-acc","5")+
S.box(680,30,120,70,"page fault","copy 4 KiB page","node-vio","3")+
S.line([[190,65],[248,65]],"flow","1")+S.lab(219,52,"clone()",1)+S.line([[420,65],[478,65]],"flow flow-teal","2")+S.line([[650,65],[678,65]],"flow flow-vio","3")+
S.line("M565,100 L565,148","flow flow-gold","4")+S.line([[478,185],[422,185]],"flow flow-red","4")+S.line([[248,185],[192,185]],"flow","5")+S.lab(219,172,"SIGCHLD",5)+
S.raw(S.txt(410,265,"Copy-on-write makes fork cheap: only pages that are written get copied","t-s t-mut","middle"),"3"),
"bash forks a child with copy-on-write, the child execs ls, exits as a zombie, and bash reaps it via wait")}},
{table:{head:["State (ps STAT)","Meaning","Counts in load average?"],rows:[["R","Running or runnable (on a run queue)","Yes"],["S","Interruptible sleep (waiting for an event, e.g. socket read)","No"],["D","Uninterruptible sleep, usually disk or NFS I/O; can't be killed until I/O completes","<b>Yes</b> — why load can be high with idle CPUs"],["Z","Zombie: exited, waiting to be reaped","No"],["T / t","Stopped (signal) / traced (debugger)","No"],["I","Idle kernel thread","No"]]}},
{fig:{t:"Virtual memory: what a process actually owns",sub:"A Java service showing VSZ 8 GB, RSS 1.2 GB",steps:["Each process sees its own virtual address space: text, data, heap (brk), mmap regions (shared libs, files, big mallocs), stack. VSZ counts all of it, even never-touched reservations.","The MMU translates virtual pages to physical frames using per-process page tables (4-level, 4 KiB pages; huge pages 2 MiB). The TLB caches translations.","Pages are allocated lazily: touching a new page causes a minor fault; reading a file page not in RAM causes a major fault (disk I/O). RSS = pages actually resident.","Free RAM is used as page cache for file data. \"available\" in free -h = free + reclaimable cache: that's the number that matters, not \"free\".","When memory is exhausted, the kernel reclaims cache, swaps anonymous pages, and finally the OOM killer picks the task with the highest oom_score (mostly RSS, adjusted by oom_score_adj; -1000 = never kill). In containers, the cgroup memory.max limit triggers OOM inside that cgroup (exit code 137)."],
svg:S=>S.svg(820,320,
S.zone(20,20,230,280,"Virtual address space","zn-blue","1")+["stack ↓","mmap: libs, files","heap ↑ (brk)","data / bss","text (code)"].map((t,i)=>S.box(40,45+i*50,190,40,t,"","node","1",{rx:6})).join("")+
S.box(300,110,140,80,"MMU + TLB","page tables\n4 KiB / 2 MiB","node-vio","2")+
S.zone(490,20,310,190,"Physical RAM","zn-teal","3 4")+S.box(510,50,130,50,"RSS pages","anon + file","node-acc","3")+S.box(655,50,130,50,"page cache","reclaimable","node-teal","4")+S.box(510,120,275,50,"free (small is fine!)","","node-ghost","4")+
S.box(490,230,310,70,"Pressure → reclaim cache → swap →\nOOM killer (highest oom_score)","cgroup memory.max → exit 137","node-red","5")+
S.line([[250,150],[298,150]],"flow flow-vio","2")+S.line([[440,140],[508,80]],"flow flow-teal","3")+S.line("M645,170 L645,228","flow flow-red","5"),
"Virtual address space mapped through the MMU to resident pages and page cache, with reclaim, swap and OOM under pressure")}},
{code:{t:"Inspect processes and memory like a kernel engineer",lang:"bash",src:"cat /proc/1201/status | egrep 'State|VmRSS|VmSize|Threads|voluntary'\ncat /proc/1201/smaps_rollup        # RSS / PSS / swap breakdown\ncat /proc/1201/oom_score /proc/1201/oom_score_adj\nls -l /proc/1201/fd | head          # open file descriptors\nps -eo pid,stat,wchan:20,cmd | awk '$2 ~ /D/'   # stuck in D: what are they waiting on?\nfree -h; vmstat 1 5                  # si/so = swap in/out, wa = I/O wait\ncat /proc/pressure/memory /proc/pressure/cpu /proc/pressure/io   # PSI stall info\nchrt -p 1201; taskset -cp 1201       # scheduling policy and CPU affinity\ndmesg -T | grep -i 'killed process'  # OOM kills"}},
{cards:[{h:"The scheduler",c:"blue",li:["Normal tasks: CFS picks the task with the least virtual runtime; since kernel 6.6 the EEVDF algorithm replaces CFS's pick logic","nice -20..19 changes weight (each step ≈ 10% CPU share)","Real-time policies SCHED_FIFO / SCHED_RR always preempt normal tasks","cgroup cpu.max (quota/period) throttles containers — watch nr_throttled in cpu.stat"]},{h:"Threads are tasks too",c:"teal",li:["Threads are clone()d tasks sharing mm, files and signal handlers","Each has its own TID; ps -L or top -H shows them","Load average counts runnable + D-state tasks, including threads"]},{h:"File descriptors",c:"gold",li:["Per-process table → open file description (offset, flags) → inode","0, 1, 2 = stdin, stdout, stderr","Limits: ulimit -n (soft/hard), fs.file-max system-wide","\"Too many open files\" = EMFILE: raise LimitNOFILE in the systemd unit"]}]}
],
remember:["fork is cheap thanks to copy-on-write; exec replaces the address space.","D-state tasks count in load average; RSS is resident memory, VSZ is reserved.","\"available\" memory includes reclaimable page cache; OOM picks the highest oom_score."],
traps:["Panicking about low \"free\" memory on a healthy server (it's page cache).","Trying to kill -9 a process stuck in D state (it waits for I/O first)."],
qc:[{q:"Load average is 12 on a 4-CPU box but CPUs are 90% idle. Most likely?",o:["CPU-bound processes","Many tasks in uninterruptible sleep (D), e.g. waiting on slow disk or NFS","Too much free memory","DNS problems"],a:1,e:"Linux load counts D-state tasks."},{q:"A container exits with code 137. Usually means:",o:["Syntax error","Killed by SIGKILL (128+9), often the OOM killer at the cgroup memory limit","Exited normally","Network timeout"],a:1,e:"Check dmesg / kubectl describe for OOMKilled."}]});

// ---- deep module 2: I/O, networking, tracing ----
G.modules.push({id:"kio",title:"Under the hood: storage I/O, the network stack and tracing",short:"Kernel: I/O, network & tracing",blurb:"VFS and page cache writeback, TCP states, netfilter, sysctls, strace/perf/eBPF.",
lede:"A write() rarely touches the disk immediately, and a packet passes a dozen kernel hooks before your app sees it. These paths explain lost data after crashes, TIME_WAIT floods, dropped connections and how to trace any of it live.",
tags:["VFS","writeback","fsync","I/O scheduler","TCP states","netfilter","conntrack","eBPF"],
analogy:{icon:"📮",t:"A post room",p:"Your letters (writes) go into an out-tray (page cache) and the post room sends them in batches (writeback). If the building burns down first, unsent letters are lost — unless you insisted on hand delivery (fsync)."},
blocks:[
{fig:{t:"The life of a write() on ext4",sub:"Why databases call fsync()",steps:["write(fd, buf, 4096) enters the kernel via a syscall; the VFS layer finds the inode and the filesystem's write method.","Data is copied into the page cache and the page is marked dirty. write() returns immediately — the data is NOT on disk yet.","Writeback threads flush dirty pages later (after ~30 s, dirty_expire_centisecs=3000, or when dirty_ratio/dirty_background_ratio thresholds are hit).","fsync(fd) forces the file's dirty pages and metadata to stable storage: ext4's journal (jbd2) commits, the block layer queues requests, the I/O scheduler (mq-deadline / none for NVMe) dispatches them and a FLUSH/FUA reaches the device.","Only after fsync returns is the write durable. O_DIRECT bypasses the page cache (databases manage their own cache); a crash before writeback loses un-fsynced data."],
svg:S=>S.svg(820,310,
S.box(20,30,140,60,"app write()","4 KiB","node-ghost","1")+
S.box(200,30,150,60,"VFS → ext4","inode, offset","node-blue","1")+
S.box(390,30,170,60,"page cache","dirty page ✎","node-gold","2")+
S.box(600,30,200,60,"writeback threads","~30 s or dirty_ratio","node-vio","3")+
S.box(200,150,150,70,"fsync()","journal commit\n(jbd2)","node-red","4")+
S.box(390,150,170,70,"block layer","mq-deadline / none\nmerge · queue","node-teal","4")+
S.box(600,150,200,70,"NVMe / EBS","FLUSH / FUA\n→ durable","node-acc","4 5")+
S.box(20,250,780,44,"O_DIRECT skips the page cache · un-fsynced data can be lost on crash","","node-ghost","5")+
S.line([[160,60],[198,60]],"flow","1")+S.line([[350,60],[388,60]],"flow flow-gold","2")+S.line([[560,60],[598,60]],"flow flow-vio","3")+
S.line("M700,90 L700,148","flow flow-vio","3")+S.line("M275,90 L275,148","flow flow-red","4")+S.line([[350,185],[388,185]],"flow flow-teal","4")+S.line([[560,185],[598,185]],"flow","4"),
"write goes to page cache as dirty pages, writeback or fsync push it through the journal and block layer to the device")}},
{fig:{t:"An inbound packet's path through the kernel",sub:"A SYN to nginx on port 443",steps:["The NIC DMA-writes the frame into a ring buffer and raises an interrupt; NAPI polling (softirq) pulls packets into sk_buffs. Drops here show in ethtool -S / ip -s link.","netfilter hooks run in order: PREROUTING (raw → conntrack → mangle → nat DNAT), routing decision, then INPUT (filter) for local delivery. nftables or iptables rules and the conntrack table live here; Kubernetes kube-proxy and Docker use these hooks.","TCP: the SYN creates a request in the SYN queue; the kernel replies SYN-ACK. When the client ACKs, the connection moves to the accept queue (size = listen backlog, capped by net.core.somaxconn).","nginx calls accept() (via epoll) and gets a new socket fd. If the accept queue is full, new connections are dropped — check ss -ltn (Recv-Q vs Send-Q) and nstat ListenOverflows.","Closing: the side that closes first enters TIME_WAIT for 2×MSL (60 s on Linux) to absorb stray packets. Thousands of TIME_WAIT sockets on a busy client are normal; ephemeral port exhaustion (net.ipv4.ip_local_port_range) is the real risk."],
svg:S=>S.svg(820,320,
S.box(20,40,130,70,"NIC","ring buffer\nIRQ → NAPI","node-ghost","1")+
S.zone(180,20,250,190,"netfilter hooks","zn-red","2")+S.box(195,50,220,40,"PREROUTING: raw · conntrack · DNAT","","node-red","2",{rx:6})+S.box(195,100,220,40,"routing decision","","node","2",{rx:6})+S.box(195,150,220,40,"INPUT: filter (nft / iptables)","","node-red","2",{rx:6})+
S.box(470,30,150,60,"SYN queue","half-open","node-gold","3")+S.box(470,120,150,60,"accept queue","backlog ≤ somaxconn","node-gold","3 4")+
S.box(660,120,140,60,"nginx accept()","epoll → new fd","node-acc","4")+
S.box(470,230,330,70,"close → TIME_WAIT 60 s\nwatch ephemeral port range","","node-vio","5")+
S.line([[150,75],[193,70]],"flow","1")+S.line([[430,170],[468,60]],"flow flow-red","2")+S.line("M545,90 L545,118","flow flow-gold","3")+S.line([[620,150],[658,150]],"flow","4")+S.line("M730,180 L730,228","wire","5"),
"Packet from NIC through netfilter hooks, TCP SYN and accept queues to nginx, and TIME_WAIT on close")}},
{table:{head:["Tool","What it shows","Example"],rows:[["strace","Every syscall a process makes, with timing","<code>strace -f -tt -e trace=network,file -p 1201</code>"],["ltrace","Library calls","<code>ltrace -c ./app</code>"],["perf","CPU profiling via hardware counters and sampling","<code>perf top</code>; <code>perf record -g -p 1201</code>"],["bpftrace / BCC (eBPF)","Safe in-kernel tracing programs with near-zero overhead","<code>bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf(\"%s %s\\n\", comm, str(args->filename)); }'</code>"],["iostat / biolatency","Device utilisation, queue depth, I/O latency histograms","<code>iostat -xz 1</code>"],["ss / nstat","Socket states, queues, TCP counters (retransmits, overflows)","<code>ss -tanp state time-wait | wc -l</code>"],["tcpdump","Packets on the wire","<code>tcpdump -ni eth0 'tcp port 443 and tcp[tcpflags] & tcp-syn != 0'</code>"]]}},
{table:{head:["sysctl","Default (typical)","Why you'd change it"],rows:[["net.core.somaxconn","4096 (kernel ≥ 5.4)","Larger accept queues for busy servers"],["net.ipv4.ip_local_port_range","32768 60999","More ephemeral ports for many outbound connections"],["net.ipv4.tcp_tw_reuse","2 (loopback only)","1 lets clients reuse TIME_WAIT sockets for new outbound connections"],["vm.swappiness","60","Lower (e.g. 10) to prefer dropping cache over swapping"],["vm.dirty_ratio / dirty_background_ratio","20 / 10 (% of RAM)","Smaller on big-RAM hosts to avoid huge write bursts"],["fs.inotify.max_user_watches","8192 (varies by distro)","IDEs, file watchers, log shippers"],["net.netfilter.nf_conntrack_max","Depends on RAM","\"nf_conntrack: table full, dropping packet\" on NAT gateways and K8s nodes"]]}},
{cards:[{h:"Inodes and the VFS",c:"blue",li:["Inode: metadata (mode, owner, size, timestamps, block pointers / extents); filenames live in directory entries","Out of inodes = 'No space left on device' with free blocks (df -i)","dentry and inode caches speed path lookups (slabtop)"]},{h:"Namespaces & cgroups",c:"teal",li:["Namespaces isolate views: pid, net, mnt, uts, ipc, user, cgroup, time","cgroup v2 limits resources: cpu.max, memory.max, io.max, pids.max","Containers = namespaces + cgroups + a root filesystem (see the Containers guide)"]},{h:"Boot, deeper",c:"violet",li:["UEFI firmware → shim/GRUB (or systemd-boot) → kernel + initramfs","initramfs finds and mounts the real root (LVM, LUKS, RAID)","systemd (PID 1) builds a dependency graph of units to reach default.target","systemd-analyze blame / critical-chain to find slow boots"]}]}
],
remember:["write() lands in the page cache; only fsync makes it durable.","Packets pass netfilter hooks and TCP SYN/accept queues before your app sees them.","strace for syscalls, perf for CPU, eBPF (bpftrace) for anything else."],
traps:["Assuming data is safe on disk right after write() returns.","Tuning tcp_tw_recycle (removed in kernel 4.12) from old blog posts."],
qc:[{q:"A database must guarantee a commit survives power loss. It must:",o:["Call write() only","Call fsync()/fdatasync() (or use O_DIRECT + flush) before acknowledging","Use a bigger page cache","Use ext4 only"],a:1,e:"Durability needs a flush to stable storage."},{q:"New connections to a busy server are silently dropped; ss shows Recv-Q equal to the backlog on the listening socket. Cause?",o:["DNS","Accept queue full: the app isn't accepting fast enough or backlog/somaxconn too small","Firewall","Disk full"],a:1,e:"ListenOverflows in nstat confirms it."}]});

// ---- concepts & questions ----
G.concepts.push(
["fork / exec / wait","proc","Create a copy, replace its program, collect its exit status.","strace -f -e trace=process bash -c ls"],
["Copy-on-write (COW)","proc","Share pages until one side writes, then copy that page.",""],
["Process states R/S/D/Z/T","proc","Runnable, sleeping, uninterruptible, zombie, stopped.","ps -eo pid,stat,cmd"],
["task_struct","proc","Kernel structure describing every process/thread.",""],
["CFS / EEVDF","proc","Linux fair scheduler; EEVDF replaced CFS's pick logic in 6.6.",""],
["Real-time scheduling","proc","SCHED_FIFO / SCHED_RR preempt normal tasks.","chrt -f 50 cmd"],
["Virtual memory","mem","Per-process address space mapped to RAM by page tables.",""],
["RSS vs VSZ vs PSS","mem","Resident / reserved / proportional share of memory.","smem, /proc/PID/smaps_rollup"],
["Page cache","mem","RAM caching file data; reclaimable.","free -h (available)"],
["Page fault (minor/major)","mem","Mapping a page in memory / reading it from disk.",""],
["OOM killer / oom_score_adj","mem","Kills the highest-score task when memory runs out.","echo -1000 > /proc/PID/oom_score_adj"],
["Huge pages / THP","mem","2 MiB pages reduce TLB misses.",""],
["PSI (pressure stall information)","mem","Time tasks stalled on CPU, memory or I/O.","cat /proc/pressure/memory"],
["File descriptor","io","Per-process handle to an open file/socket.","ls -l /proc/PID/fd"],
["VFS","io","Kernel layer unifying all filesystems.",""],
["Dirty pages / writeback","io","Modified cache pages flushed to disk later.",""],
["fsync / O_DIRECT","io","Force durability / bypass the page cache.",""],
["Journal (jbd2)","io","ext4's write-ahead log for metadata (and optionally data).",""],
["I/O scheduler","io","Orders block requests: mq-deadline, bfq, none.","cat /sys/block/nvme0n1/queue/scheduler"],
["netfilter / nftables","net","Kernel packet hooks and the modern rule framework.","nft list ruleset"],
["conntrack","net","Kernel table tracking connections for NAT and stateful rules.","conntrack -L"],
["SYN queue / accept queue","net","Half-open and established-but-unaccepted connections.","ss -ltn"],
["TIME_WAIT","net","Closed-connection state lasting 2×MSL (60 s).",""],
["Ephemeral ports","net","Client-side ports for outbound connections.","sysctl net.ipv4.ip_local_port_range"],
["epoll","net","Scalable readiness notification for many sockets.",""],
["sysctl","net","Read/write kernel parameters at runtime.","sysctl -w vm.swappiness=10"],
["strace","trace","Trace system calls.","strace -f -p PID"],
["perf","trace","CPU profiling and performance counters.","perf top"],
["eBPF / bpftrace","trace","Safe programs run in the kernel for tracing and networking.","bpftrace -l"],
["Namespaces / cgroup v2","trace","Isolation and resource limits behind containers.",""]
);
G.conceptCats.mem=G.conceptCats.mem||"Memory internals";G.conceptCats.io=G.conceptCats.io||"I/O internals";G.conceptCats.trace=G.conceptCats.trace||"Tracing & isolation";
if(!G.conceptCats.proc)G.conceptCats.proc="Processes";if(!G.conceptCats.net)G.conceptCats.net="Networking";
const d=Object.keys(G.domains);const D=k=>G.domains[k]?k:d[d.length-1];
G.domains.kernel="Kernel internals";
G.bank.push(
{d:"kernel",q:"Why is fork() fast even for a process using 4 GB?",o:["It copies memory very quickly","Copy-on-write: pages are shared until written","It uses swap","It doesn't copy page tables"],a:1,e:"Only written pages get copied."},
{d:"kernel",q:"A process shows state Z in ps. What should you fix?",o:["Kill -9 the zombie","The parent, which isn't calling wait() — or restart the parent so init reaps it","Add RAM","Reboot only"],a:1,e:"Zombies are already dead; their parent must reap them."},
{d:"kernel",q:"free -h shows 200 MB free, 11 GB available on a 16 GB server. Is memory short?",o:["Yes, add RAM","No: most RAM is reclaimable page cache; 'available' is what matters","Yes, OOM imminent","Swap is broken"],a:1,e:"Linux uses spare RAM as cache."},
{d:"kernel",q:"Which signal does Ctrl+Z send?",o:["SIGSTOP","SIGTSTP","SIGINT","SIGQUIT"],a:1,e:"SIGTSTP can be caught; SIGSTOP cannot."},
{d:"kernel",q:"Load average 20 on 8 CPUs with high %wa in vmstat. Likely bottleneck?",o:["CPU","Storage I/O","Network","DNS"],a:1,e:"I/O wait and D-state tasks inflate load."},
{d:"kernel",q:"Data written with write() is lost after a power cut. Why?",o:["Bad disk","It was still dirty in the page cache; fsync was never called","Filesystem full","Wrong permissions"],a:1,e:"Writeback is asynchronous."},
{d:"kernel",q:"\"nf_conntrack: table full, dropping packet\" appears on a NAT gateway. Fix?",o:["Restart nginx","Raise nf_conntrack_max (and hash size) or reduce tracked connections","Disable DNS","Add swap"],a:1,e:"The conntrack table is exhausted."},
{d:"kernel",q:"Best tool to see which files a running process opens, live, with minimal overhead?",o:["top","An eBPF tool such as bpftrace/opensnoop","df","free"],a:1,e:"eBPF tracing is low-overhead; strace works too but is slower."}
);
})(window.GUIDE);
