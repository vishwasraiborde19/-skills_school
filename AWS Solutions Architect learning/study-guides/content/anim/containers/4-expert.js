// ===== EXPERT =====
mod("prod","sec",{id:"byhand",title:"Build a container yourself, without Docker",short:"By hand",blurb:"Namespaces, cgroups, overlayfs and chroot, with ordinary Linux commands.",
lede:"There's no such thing as a \"container\" in the Linux kernel. There are only processes, and a few tools that hide things from them or limit them. Put them together with your own hands once, and the magic is gone for good.",
tags:["unshare","namespaces","cgroup v2","overlayfs","pivot_root","nsenter"],
analogy:{icon:"🕶️",t:"A stage set",p:"The actor (process) stands on a normal stage. <b>Namespaces</b> are the scenery: they decide what can be seen. <b>Cgroups</b> are the budget: how much may be used. The <b>root file system</b> is the costume room. Docker is only the stage manager who sets it all up in half a second."},
remember:["Namespaces decide what a process sees. Cgroups decide how much it uses.","The file system is an overlay of layers plus a change of the root folder.","docker run = these steps, fully automatic."],
traps:["<code>chroot</code> alone is no prison: root can break out. Runtimes use <code>pivot_root</code> and detach the old root.","A new PID namespace needs its own /proc. Otherwise <code>ps</code> still shows the host's processes."],
qc:[{q:"Which tool starts a program in new namespaces?",o:["chmod","unshare","mount","systemctl"],a:1,e:"unshare creates new ones, nsenter enters existing ones."},{q:"You're in a new PID namespace, but <code>ps</code> shows all the host's processes. What's missing?",o:["A cgroup","A newly mounted /proc","The network","A capability"],a:1,e:"ps reads /proc. With <code>--mount-proc</code>, unshare does it for you."}]},`
unshare: A command that starts a program in new namespaces.
nsenter: A command that enters the namespaces of a running process.
PID namespace: Its own numbering of processes, starting at 1.
Mount namespace: Its own view of which file systems are mounted where.
Network namespace: Its own network cards, addresses and firewall rules.
UTS namespace: Its own computer name.
User namespace: Its own user numbers: root inside, nobody outside.
pivot_root: Swaps the root folder of a process for another one.`,
{h:"Watch it happen"},
anim("Wall by wall","What each namespace hides",`
box p 0,1.7,2.4 sh | an ordinary process | b
box n1 4,0.2,3.6 PID | sees 312 processes | x
box n2 4,1.2,3.6 UTS | name: server-7 | x
box n3 4,2.2,3.6 Network | eth0, docker0, lo | x
box n4 4,3.2,3.6 Mount | all disks | x
box n5 4,4.2,3.6 User | root = real root | x
note n 8.4,0.2,3.5 0 walls: it sees everything | | x
note m 8.4,2.2,3.5 The kernel gives every process its glasses | | x
# An ordinary process | It sees all the others, the real name, the real network.
$ ps aux | wc -l
~ 312
p>n1 | x
p>n3 | x
# Wall 1: processes | It believes it's the first process in the world: number 1.
$ unshare --pid --fork --mount-proc sh
$ ps
~ PID 1 sh     PID 2 ps
p>n1 | t
n1: sees only itself | t
n: | t | | 1 wall
# Wall 2: the name | A name of its own. The host keeps its own.
$ unshare --uts sh -c 'hostname box; hostname'
~ box
n2: name: box | t
n: | t | | 2 walls
# Wall 3: the network | An empty network, with just a loopback that's still switched off. Docker then lays a cable to it.
$ unshare --net ip link
~ 1: lo: <LOOPBACK> state DOWN
n3: only lo | t
n: | t | | 3 walls
# Wall 4: mounts | What's mounted here, the host doesn't see.
$ unshare --mount sh
n4: its own table | t
n: | t | | 4 walls
# Wall 5: users | Inside root, outside an ordinary user without rights. That's the basis of rootless containers.
$ unshare --user --map-root-user id -u
~ 0
n5: root only inside | t
n: | t | | 5 walls
# More are available | IPC (shared memory), cgroup, time. And the important thing: these walls limit only the <b>view</b>. They don't limit how much is used.
p: in a container? | t
n: | g | | A view, but no limit yet
`),
anim("A limit made of three files","cgroup v2 by hand",`
zone g 3.4,0.2,5,3.4 /sys/fs/cgroup/box | | x
box m 3.7,0.7,4.4 memory.max | max (no limit) | x
box c 3.7,1.6,4.4 cpu.max | max 100000 | x
box i 3.7,2.6,4.4 cgroup.procs | empty | x
box y 0,1.5,2.2 You | root | b
pod p 9.6,0.4,2.2 Process | PID 4711 | t
box k 9.6,2.4,2.2 Kernel | watches | v
note n 0,3.9,11.8 A cgroup is a folder. Really | | x
# Create a folder | The kernel immediately fills it with control files.
$ mkdir /sys/fs/cgroup/box
y>g mkdir | b
# Write a number | That's the whole memory limit: one number in one file.
$ echo 52428800 > /sys/fs/cgroup/box/memory.max
y>m 50 MB | b
m: 50 MB | g
# CPU: two numbers | 50 ms of computing time in each 100 ms. That's half a processor, just like <code>--cpus 0.5</code>.
$ echo "50000 100000" > /sys/fs/cgroup/box/cpu.max
y>c half a processor | b
c: 50 of 100 ms | g
# Put a process in | Write its number into the file. From now on, the rules apply to it and all its children.
$ echo 4711 > /sys/fs/cgroup/box/cgroup.procs
p>i 4711 | t
i: 4711 | t
# It wants too much | At 50 MB, the kernel steps in. Docker isn't needed for that at all.
p: 50 MB | g
k/p more memory | r
p: killed | r
n: | r | | memory.events: oom_kill 1
# What does Docker do? | Exactly this. Look into the folder of a running container.
$ cat /sys/fs/cgroup/system.slice/docker-<id>.scope/memory.max
n: | t | | docker run --memory 50m = this one number
!m
`),
anim("Its own root folder","Layers, overlay and pivot_root",`
box l1 0.2,3.4,3 base | /bin /lib /etc | x
box l2 0.2,2.2,3 app | /app/shop | b
box? u 0.2,1,3 upper | empty, writable | a
disk? m 4.4,2.2,2.4 merged | one view | t
pod p 8.6,1,2.4 Process | sees the host's / | x
box h 8.6,3.4,2.8 The host's / | everything | v
note n 0,4.7,11.4 Two unpacked layers | | x
# Two folders | That's all that remains of an image when it's unpacked: one folder per layer.
!l1 l2
p>h sees | x
# Put them on top of each other | <b>overlayfs</b> shows several folders as one. Plus an empty one on top for writing.
$ mount -t overlay overlay -o lowerdir=app:base,upperdir=upper,workdir=work merged
+u
+m
l1>m | x
&l2>m | b
&u>m | a
n: | t | | merged contains /bin /lib /etc /app
# A new root | <b>pivot_root</b> swaps the process's root folder. From now on, "/" is for it the merged view.
$ pivot_root . old && umount -l old
m>p this is your / | t
p: sees merged | t
# The way back is closed | The old root is detached. Not hidden, but no longer there for this process.
p/h gone
h: can't be reached | x
n: | t | | chroot only hides. pivot_root removes
# It writes a file | That lands in the upper folder. The layers stay clean.
p>m write | a
m>u notes.txt | a
u: notes.txt | a
# It deletes a file from the base | In "upper" appears a <b>whiteout</b>: a strange device with the numbers 0, 0. It means: "pretend this isn't there".
$ ls -l upper/etc
~ c--------- 1 root root 0, 0 motd
u: whiteout for motd | r
n: | r | | The base still contains motd
# Finished | Walls, limit, root folder: that's your container. Docker does the same, plus network, downloads and cleaning up.
p: a container! | t
n: | t | | Namespaces + cgroup + overlay = container
`),
table(["Docker option","Behind it in Linux"],["<code>--memory 512m</code>","<code>memory.max</code> in the cgroup"],["<code>--cpus 1.5</code>","<code>cpu.max</code>: 150000 100000"],["<code>--pids-limit 200</code>","<code>pids.max</code>"],["<code>--network none</code>","A new, empty network namespace"],["<code>--network host</code>","No new network namespace"],["<code>--pid host</code>","No new PID namespace"],["<code>--hostname box</code>","<code>sethostname</code> in the UTS namespace"],["<code>-v /data:/data</code>","A bind mount in the mount namespace"],["<code>docker exec</code>","Enter existing namespaces, as with <code>nsenter</code>"]),
code("Your own container in ten lines (in a test VM, as root)","bash",`mkdir -p /tmp/box/{base,upper,work,merged} && cd /tmp/box
docker export $(docker create alpine) | tar -x -C base     # borrow only the files

mount -t overlay overlay -o lowerdir=base,upperdir=upper,workdir=work merged

mkdir /sys/fs/cgroup/box
echo 52428800 > /sys/fs/cgroup/box/memory.max
echo $$ > /sys/fs/cgroup/box/cgroup.procs                  # this shell, and its children

unshare --pid --fork --mount --uts --ipc --net \\
  chroot merged /bin/sh -c 'mount -t proc proc /proc; hostname box; exec sh'
# inside:  ps ; hostname ; ip link ; touch /hello
# afterwards, on the host:  ls upper     -> hello`),
cards(["Look into it","teal","<code>lsns</code>: all the namespaces on the computer","<code>ls -l /proc/&lt;pid&gt;/ns</code>: the ones of a process","<code>systemd-cgls</code>: the tree of cgroups"],["Go in","blue","<code>nsenter -t &lt;pid&gt; -n ss -tln</code>","Only the network, with the host's tools","Works even for images without a shell"],["What's still missing","gold","Dropping capabilities","seccomp and AppArmor","A network cable (veth)"])
);
ask("basics","What's the difference between namespaces and cgroups?",["None","Namespaces limit what a process sees, and cgroups how much it uses","Namespaces are for images, cgroups for volumes","Cgroups are only for Kubernetes"],1,"View and budget. A container needs both.");

into("internals",
anim("From docker run to your process","Who calls whom",`
box c 0,0.4,1.9 docker | CLI | b
box d 2.8,0.4,1.9 dockerd | API, network | a
box t 5.6,0.4,2 containerd | images, files | t
box s 8.6,0.4,2 shim | stays | v
box? r 8.6,2.1,2 runc | works briefly | g
zone z 2.8,2.3,4.8,1.9 Kernel: namespaces, cgroup | | x
pod? p 3.1,2.8,3 shop | PID 1 inside | t
note n 8.2,3.4,3.7 Five programs, one start | | x
# The messenger | The CLI translates your command into an HTTP request, through a socket.
$ docker run -d shop
c>d POST /containers | b
# dockerd | It looks after names, networks, volumes and the API. It passes on the container itself.
d>t create, start | a
# containerd | It fetches images, unpacks layers and prepares the file system. Kubernetes talks to it directly, without dockerd.
t: prepares files | t
t>s starts | t
# The shim | One little helper per container. It keeps the input and output open and remembers the exit code.
s: for shop | v
# runc does the real work | It asks the kernel for namespaces and a cgroup, sets the limits and starts your program.
+r
s>r create | v
r>z clone, mount … | g
+p
r>p exec | g
# And then it's gone | runc lives for a fraction of a second. Only your process and the shim remain.
-r
p: running | t
s: waits for shop | v
n: | t | | What's left: your process and a shim
# See for yourself | No Docker above your process: its parent is the shim.
$ ps -ef --forest | grep -A1 containerd-shim
!p s
`),
anim("Docker restarts, the shop keeps running","What the shim is good for",`
box d 0,0.4,2.4 dockerd | running | a
box t 3.6,0.4,2.4 containerd | running | t
box s 7.2,0.4,2 shim | | v
pod p 10,0.4,1.9 shop | running | t
box u 0,2.4,2.4 Admin | update | b
box o 7.2,2.4,4.7 daemon.json | "live-restore": false | x
note n 0,3.6,11.9 You want to update Docker | | x
# An update of Docker | The daemon has to restart for it. What happens to the containers?
$ sudo systemctl restart docker
u>d restart | b
# The default: all off | When dockerd stops, it stops all the containers too. Your shop has a break.
d: stopped | r
p: stopped | r
n: | r | | Shop closed
# One setting changes that | With <b>live-restore</b>, the containers may go on running without dockerd.
~ { "live-restore": true }
o: "live-restore": true | t
d: running | a
p: running | t
n: | t | | Shop open
# Another update | Now dockerd is gone, but the shim holds the process. Nobody notices.
u>d restart | b
d: stopped | r
s>p holds on | v
n: | t | | Shop still open, without dockerd
# What doesn't work meanwhile | No docker ps, no new containers. And the logs are kept in a small buffer: when it's full, the app has to wait.
u/d docker ps
n: | g | | 64 KB buffer for logs, so be quick
# dockerd is back | It asks the shims what's running and takes over again.
d: running | a
d>t who's there? | a
t>s | t
n: | t | | Everything is as before
# Know the limits | Only meant for small updates (patch versions), and not for Swarm services. Over several servers, you simply move the load to another one.
!o
n: | g | | On one server: useful. With several: move the load
`));

into("deepint",
anim("docker pull, message by message","From a name to files",`
box c 0,1.4,2.2 Docker | pull python | b
box r 4.6,0.2,3 Registry API | /v2/library/python | v
disk b 9.2,0.2,2.7 Blobs | by fingerprint | x
box? x 4.6,1.6,3 Index | 6 processors | a
box? m 4.6,2.8,3 Manifest | config + 4 layers | g
disk? l 0,2.8,2.2 Local store | | t
note n 0,4.1,11.9 python:3.13-slim is only a name | | x
# Name → list | Docker asks: "What's behind 3.13-slim?" It gets an <b>index</b> with one line per processor.
~ GET /v2/library/python/manifests/3.13-slim
c>r 3.13-slim? | b
+x
r>x | v
n: | a | | Name → index: amd64, arm64 …
# List → manifest | It picks its processor and asks for this fingerprint.
~ GET /v2/library/python/manifests/sha256:b2…
c>x amd64 | b
+m
x>m sha256:b2… | a
n: | g | | Index → manifest for amd64
# Manifest → parts | Here it says what's needed: a config and the layers, each with size and fingerprint.
m>c config, 4 layers | g
# Only what's missing | One layer is already there from another image. The other three are fetched at the same time.
~ GET /v2/library/python/blobs/sha256:…
+l
c>l known? | b
r>b | v
r>c*3 3 layers | v
c>l unpack | t
l: 4 layers | t
n: | t | | 3 loaded, 1 was already there
# Check every fingerprint | Docker calculates SHA-256 over each part. One flipped byte, and it's refused.
!l
n: | t | | The name of a part is its checksum
# So this is safe | If you know the fingerprint of the manifest, you know <b>every byte</b> in the image. That's why digests are so valuable.
$ docker pull python@sha256:b2…
!m
n: | t | | Digest → manifest → layers: an unbroken chain
`),
anim("Through the wall: -p 8080:80","A packet from the browser into the container",`
box u 0,0.5,2.2 Browser | 203.0.113.7 | b
zone h 2.8,0.2,9.2,4.2 Host 192.168.1.20 | | x
box e 3.1,0.7,2.1 eth0 | | x
box d 6.2,0.7,2.4 DNAT rule | 8080 → .0.2:80 | a
box k 6.2,2.8,2.4 conntrack | empty | v
box b 9.6,0.7,2.1 Bridge | 172.18.0.1 | t
pod c 9.6,2.8,2.1 nginx | 172.18.0.2 | g
box f 3.1,2.8,2.1 ufw | 8080 closed | r
note n 0,4.7,12 to: 192.168.1.20:8080 | | x
# The packet arrives | It wants to go to the host, port 8080.
$ docker run -d -p 8080:80 nginx
u>e :8080 | b
# The address is exchanged | Right at the start (PREROUTING), a rule from Docker replaces the destination.
$ sudo iptables -t nat -L DOCKER -n
~ DNAT tcp dpt:8080 to:172.18.0.2:80
e>d | b
n: | a | | to: 172.18.0.2:80
# The kernel remembers | So that the answer can be turned back later.
d>k note it down | v
k: 1 connection | v
# Through the bridge | The bridge is a switch made of software. A virtual cable (<b>veth</b>) leads into the container.
d>b | a
b>c veth | t
c: 200 OK | t
# The way back | conntrack puts the old address in again. The browser sees only the host.
c>k answer | g
k>e from 192.168.1.20:8080 | v
e>u 200 OK | t
n: | t | | from: 192.168.1.20:8080
# And where was ufw? | Its rules are for packets <b>to the host itself</b> (INPUT). But after the exchange, the packet only passes through (FORWARD). So ufw never sees it.
!f
f: never asked | r
n: | r | | Published = open, despite ufw
# What helps | Publish only on 127.0.0.1, put a firewall in front (security group), or use the chain DOCKER-USER, which comes first in FORWARD.
$ sudo iptables -I DOCKER-USER -i eth0 ! -s 203.0.113.0/24 -j DROP
d: your own rule | t | | DOCKER-USER
n: | t | | Own rules belong in DOCKER-USER
`),
anim("One system call, four checks","seccomp, capabilities, AppArmor, kernel",`
pod a 0,1.3,2.2 Process | in the container | b
box s 3,1.3,2.1 seccomp | call allowed? | g
box c 5.9,1.3,2.1 Capability | right there? | a
box m 8.8,1.3,2.1 AppArmor | path allowed? | v
box k 5.9,2.9,2.1 Kernel | does it | x
note n 0,4.1,11 Every wish to the kernel is a system call | | x
# An ordinary wish | Open a file. Everyone allows that, hundreds of thousands of times per second.
$ open("/app/config.yml")
a>s openat | b
s>c | t
c>m | t
m>k | t
n: | t | | Allowed
# A rare call | <code>keyctl</code> works with the kernel's key store. No web app needs that. The list says no at once.
a>s keyctl | r
s: not on the list | r
s>a EPERM | r
n: | r | | seccomp: about 44 of over 300 calls are blocked
# Change the time | The same for the clock. If seccomp were off, the second check would catch it: the right SYS_TIME is missing.
s: call allowed? | g
a>s clock_settime | r
s: blocked | r
s>a EPERM | r
# Open a low port | bind is an ordinary call, so seccomp lets it through. For ports below 1024, the kernel checks a right.
s: call allowed? | g
a>s bind :80 | b
s>c | t
c: NET_BIND_SERVICE ok | t
n: | t | | One of the 14 standard rights
# Write to /proc/sysrq-trigger | Call allowed, process is root. But AppArmor knows the path and stops it.
a>s write | b
s>c | t
c>m | t
m: denied | r
n: | r | | The third filter catches it
# Several thin walls | None of them is perfect. Together they stop most of what would be needed to break out. <code>--privileged</code> switches them off.
s: list | t
c: rights | t
m: paths | t
n: | t | | Defence in depth
`));

mod("deepint","sec",{id:"runtimes",title:"Other runtimes: rootless, gVisor, Kata and Podman",short:"Runtimes",blurb:"When one shared kernel isn't enough, or nobody should be root.",
lede:"Docker with runc is the usual case, but not the only one. Because the standards (OCI) are open, you can swap parts: a daemon that isn't root, a second kernel in between, or a tiny virtual machine per container. What you gain in safety, you usually pay for in speed.",
tags:["rootless","user namespace","gVisor","Kata","Firecracker","Podman"],
analogy:{icon:"🧤",t:"How do you handle it?",p:"<b>runc</b>: with bare hands, fast and direct. <b>gVisor</b>: with gloves, an extra layer between you and the thing. <b>Kata</b>: through a glove box, completely separated. Which one you take depends on how dangerous the content is."},
remember:["Rootless: root in the container is an ordinary user outside.","gVisor answers system calls itself. Kata gives each container its own kernel.","The same image runs with all of them: that's what the OCI standard is for."],
traps:["gVisor doesn't support every system call perfectly. Test your app before you switch.","In rootless mode, ports below 1024 need an extra setting."],
qc:[{q:"You run code that strangers upload. Which runtime gives the strongest separation?",o:["runc","runc with --privileged","Kata or Firecracker: an own small VM","It doesn't matter"],a:2,e:"An attacker would first have to break out of the kernel inside and then out of the VM."},{q:"In rootless mode, a process has UID 0 in the container. Who is it on the host?",o:["root","An ordinary user without special rights","nobody","It doesn't exist there"],a:1,e:"The user namespace translates the numbers."}]},`
Rootless mode: Docker's daemon and its containers run without root rights.
subuid: A range of user numbers that belongs to an ordinary user and is used for containers.
gVisor: A runtime with a kernel of its own in user space that answers system calls.
Sentry: The part of gVisor that plays the kernel.
Kata Containers: Each container (or pod) runs in its own small VM.
Firecracker: A very small VM program from AWS, used for Lambda and Fargate.
Podman: A tool like Docker, but without a permanent daemon.
RuntimeClass: The setting in Kubernetes that selects the runtime for a pod.`,
{h:"Watch it happen"},
anim("root, but only inside","Rootless containers and user namespaces",`
zone c 0,0.2,4.6,3.4 Container | | b
pod a 0.3,0.7,4 root | UID 0 | r
pod b 0.3,2.2,4 app | UID 10001 | b
box m 5.4,1.5,2 Translation | – | x
zone h 8.2,0.2,3.8,3.4 Host | | x
box x 8.5,0.7,3.2 root | UID 0 | r
box y 8.5,2.2,3.2 – | | x
note n 0,3.9,12 Usually: 0 inside = 0 outside | | x
# The usual case | Without a translation, root in the container is <b>the same</b> root as on the host. Only the walls are in between.
a>x the same! | r
n: | r | | If a wall has a hole, the attacker is root
# A table in between | A <b>user namespace</b> translates the numbers. Your user gets a range for it.
$ cat /etc/subuid
~ ana:100000:65536
m: user namespace | t
n: | t | | 0 → 1000 (ana) · 1 to 65536 → from 100000
# Root becomes ana | Inside UID 0, outside an ordinary user.
$ dockerd-rootless-setuptool.sh install
a>m 0 | b
y: UID 1000 | t | | ana
m>y 1000 | t
# The app becomes a nobody | 10001 inside is 110000 outside. Nobody has this number, and nothing belongs to it.
b>m 10001 | b
y: UID 110000 | t | | nobody in particular
m>y 110000 | t
# Breaking out brings little | The attacker gets out, and is an ordinary user.
a>m escape! | r
m/x not root
n: | t | | Outside: no rights to the system
# What you pay | No ports below 1024 without an extra setting, a somewhat slower network, and limits only with cgroup v2 and systemd.
!m
n: | g | | Good for laptops and CI. In production, test first
`),
anim("Three ways to the kernel","runc, gVisor and Kata compared",`
pod a 0,0.3,2 App | runc | b
pod b 0,1.7,2 App | gVisor | t
pod c 0,3.1,2 App | Kata | v
box s 3.6,1.7,2.6 Sentry | a kernel as a program | t
box g 3.6,3.1,2.6 Guest kernel | in a small VM | v
box v 7,3.1,2 KVM | hardware wall | v
box k 10,0.3,1.9,3.8 Host kernel | shared by all | x
note n 0,4.4,11.9 All three run the same image | | x
# runc: directly | Each system call goes straight to the host's kernel, after the filters. Fast, but a kernel hole affects everyone.
$ docker run shop
a>k open, read, write … | b
# gVisor: someone in between | The <b>Sentry</b> takes the calls and answers most of them itself. The real kernel sees only a few, harmless ones.
$ docker run --runtime=runsc shop
b>s*3 open, read … | t
s>b answer | t
s>k a few | t
# Kata: a kernel of its own | The app has a complete Linux of its own in a small VM. Between it and the host stands the hardware.
$ docker run --runtime=kata shop
c>g*3 | v
g>v | v
v>k very few | v
# An attacker finds a hole in the kernel | With runc, the host falls.
a>k exploit | r
k: taken over | r
n: | r | | runc: one hole is enough
# With the others, it gets stuck | With gVisor it hits a program, not the real kernel. With Kata it hits only its own small one.
k: shared by all | x
b/s exploit
c>g exploit | r
g: taken over, but alone | r
n: | t | | gVisor, Kata: two holes are needed
# What does it cost? | gVisor: programs with many system calls (databases, small files) get slower. Kata: some memory and a moment for the VM to start.
g: in a small VM | v
n: | g | | Own code: runc. Code from strangers: gVisor or a VM
# You use it every day | AWS Lambda and Fargate put each customer's code into a tiny Firecracker VM. Containers for packing, VMs for separating.
!v
n: | t | | Both together: practical and separated
`),
anim("Docker or Podman?","With and without a boss",`
zone d 0,0.2,5.8,3.2 Docker | | b
zone p 6.2,0.2,5.8,3.2 Podman | | v
box c1 0.2,1.3,1.5 docker | | b
box m1 2.2,1.3,1.5 dockerd | root | r
pod a1 4.1,0.6,1.5 web | | t
pod b1 4.1,2,1.5 db | | t
box c2 6.4,1.3,1.6 podman | | v
pod a2 10.2,0.6,1.5 web | | t
pod b2 10.2,2,1.5 db | | t
note n 0,3.7,12 The same commands, a different structure | | x
# Docker: one boss for all | A program runs permanently in the background, usually as root. Everything goes through it.
$ docker run -d web
c1>m1 | b
m1>a1 | a
m1>b1 | a
# Podman: no boss | The command starts the container itself and is done. A little helper (conmon) stays with it.
$ podman run -d web
c2>a2 | v
c2>b2 | v
# The boss falls over | With Docker, everything depends on one program. With Podman there's nothing that could fall over.
m1: gone | r
c1/m1
a1: stopped? | r
b1: stopped? | r
n: | g | | Docker: live-restore helps against it
# Who starts it after a reboot? | With Docker, the daemon does it (--restart). Podman leaves it to systemd, the ordinary starter of Linux.
m1: root | r
m1>a1 restart | a
a1: running | t
b1: running | t
$ systemctl --user start web      # from a Quadlet file web.container
c2>a2 systemd | v
# The images are the same | Both follow OCI. What one builds, the other can run.
a1>a2 same image | t
n: | t | | One standard, many tools
# Which one? | Docker: the most help, Compose, Desktop. Podman: no daemon, rootless by default, common on Red Hat. In Kubernetes neither: there it's containerd or CRI-O.
!c1 c2
n: | b | | Learn one, and you can use the other
`),
table(["Runtime","Wall","Start","Cost","When"],["runc (the default)","Namespaces and filters","Fastest","Almost none","Your own code"],["crun","The same, written in C","A little faster","Less memory","Many small containers"],["gVisor (runsc)","A kernel as a program","Fast","Slower with many system calls","Code from customers, AI agents"],["Kata, Firecracker","A small VM with its own kernel","Slightly later","Memory per VM","Many customers on one machine"],["Rootless","User namespace","Like runc","Network a little slower","Laptops, CI, shared computers"]),
code("Which runtime is it?","bash",`docker info --format '{{.DefaultRuntime}}  {{json .Runtimes}}'
docker info --format '{{.SecurityOptions}}'            # name=rootless, name=userns …

# Register gVisor and use it for one container
sudo runsc install && sudo systemctl reload docker
docker run --rm --runtime=runsc alpine dmesg | head -3 # "Starting gVisor..."

# Who is it on the host?
docker run -d --name t alpine sleep 60
ps -o user,uid,pid,args -p $(docker inspect t --format '{{.State.Pid}}')
cat /proc/$(docker inspect t --format '{{.State.Pid}}')/uid_map

# In Kubernetes:  spec.runtimeClassName: gvisor`),
cards(["What's new in Docker","teal","Since Engine 29, fresh installations keep images in <b>containerd</b>","Older installations stay with overlay2 until you switch","nftables instead of iptables: still experimental"],["The OCI standards","blue","<b>image-spec</b>: what an image looks like","<b>runtime-spec</b>: how to start it","<b>distribution-spec</b>: how it travels"],["When a hole becomes known","red","Example: CVE-2024-21626 in runc, an escape through an open folder","Update runc and Docker, then restart the containers","Rootless and gVisor limit the damage"])
);
ask("deep","Why does a database often run noticeably slower under gVisor than under runc?",["gVisor limits the memory","Each system call first goes through the Sentry, and databases make very many of them","The image is bigger","gVisor has no network"],1,"Computing is just as fast. What costs extra is every wish to the kernel.");
ask("deep","In /etc/subuid it says <code>ana:100000:65536</code>. Which UID does a process with UID 10001 in a rootless container have on the host?",["10001","0","110000","1000"],2,"0 becomes ana's own number, 1 becomes 100000, so 10001 becomes 100000 + 10000 = 110000.");

// ===== ORDER, LEVELS AND OVERVIEW =====
levels([["Beginner",["zero","why","images","dockerfile","run","network"]],["Intermediate",["storage","compose","registry","limits","debug"]],["Advanced",["buildkit","harden","prod"]],["Expert",["byhand","internals","deepint","runtimes"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
