// ===== BEGINNER =====
into("zero",
anim("What survives a power cut?","Memory, disk and fsync on a database server",`
box c 0,1,2.6 PostgreSQL | on the processor | b
box m 4.6,1,2.8 Memory | page cache: empty | t | 0
disk d 9.2,1,2.7 NVMe disk | orders | v
note n 0,2.6,11.9 An order is changed from "open" to "paid" | | x
# Two places for data | The disk is big and keeps everything, but it's slower. Memory is small and fast, but it's <b>empty after a power cut</b>.
!m d
# Read the row | Linux copies the block from the disk into memory. The original stays on the disk.
d>m block 4711 | v
m: block 4711 | t | 20
n: | v | | From an NVMe disk: about 0.1 ms. From memory: about 0.0001 ms. That's why the second read is so much faster
# Change it | The processor works only with what's in memory.
m>c | t
c>m paid | b
m: block 4711, changed | g | 20
n: | g | | This is called a dirty page. The disk still says "open"
$ grep Dirty /proc/meminfo
# The power fails now | write() had returned without an error. The change is still gone.
m: empty | r | 0
c: off | x
n: | r | | write() only means: Linux has it in memory. By default, dirty pages are written to the disk after up to about 30 seconds
# With fsync | The database says "paid" to the customer only when the disk has confirmed it.
c: on the processor | b
m: log record, changed | g | 20
m>d fsync | g
d: log record safe | t
m: block 4711 | t | 20
n: | t | | PostgreSQL writes a short log record first (the WAL) and calls fsync at each COMMIT. After a crash it repeats the log
# Memory runs out | Linux moves pages to the disk (<b>swap</b>). Every access then waits for the disk.
m: full | r | 100
m>d swap | r
$ vmstat 1
n: | r | | Look at the columns si and so: if they stay above 0, the server is swapping. Queries that took 2 ms now take 200
`),
anim("You type ls and press Enter","Four helpers in a hundredth of a second",`
box y 0,1,2.2 You | keyboard | b
box s 3.3,1,2.4 Shell | bash | a
box k 6.8,1,2 Kernel | the boss | v
disk d 9.9,0.2,2 Disk | | g
box? l 9.9,2,2 ls | process 2101 | t
note n 0,3.4,11.9 ls = "list": show me the files here | | x
# One line of text | You type two letters. The <b>shell</b> is the program that reads them.
$ ls
y>s ls | b
# Where is this program? | ls isn't magic. It's a file, /usr/bin/ls, and the shell looks for it in a list of folders.
s: found /usr/bin/ls | a
# "Please start it" | The shell can't do that itself. It asks the <b>kernel</b>, the core of Linux.
s>k start | a
+l
k>l | v
# ls wants to read a folder | It may not touch the disk either. It asks the kernel too, and the kernel checks if you're allowed.
l>k read /home/ana | t
k>d | v
d>k | g
k>l 3 names | v
# The answer | ls writes the names to your terminal and ends.
~ notes.txt  photo.jpg  shop
-l
n: | t | | The little number it leaves behind: 0 = everything's fine
# And if there's a typing error? | The shell finds no program with this name.
$ sl
~ bash: sl: command not found
s: not found | r
n: | r | | "command not found": typing error, or not installed
`),
anim("=pwd, ls, cd: finding your way","Where am I, what's here, and how do I get back?",`
zone h 0,0.2,12,3.4 /home/ana | | x
box p 0.3,0.9,2.8 You are here | /home/ana | a
box n 4,0.9,2.4 notes.txt | 1 KB | b
zone s 7.2,0.8,4.6,2.4 shop | | t
box? a 7.5,1.25,2 app.py | | b
box? b 9.6,1.25,2 copy.txt | | b
note m 0,3.9,11.9 Seven commands are enough for the first week | | x
# Where am I? | pwd means "print working directory". You always stand in some folder.
$ pwd
~ /home/ana
!p
# What's here? | A d at the front means directory, so a folder.
$ ls -l
~ -rw-r--r-- 1 ana ana 1024 Dec 18 10:00 notes.txt
~ drwxr-xr-x 2 ana ana 4096 Dec 18 10:02 shop
!n s
# Go inside | cd means "change directory".
$ cd shop
p @7.4,2.15
p: /home/ana/shop | a
$ touch app.py       # creates an empty file
+a
# Copy something here | Two dots mean "the folder above", one dot means "here".
$ cp ../notes.txt ./copy.txt
+b
n>b | b
m: | t | | .. = one up, . = here, ~ = home
# Rename is moving | mv does both. There's no command of its own for renaming.
$ mv copy.txt ideas.txt
b: | b | | ideas.txt
# Deleting is final | There's <b>no wastebasket</b>. What rm deletes is gone.
$ rm ideas.txt
-b
m: | r | | rm doesn't ask and doesn't give anything back
# Back home | cd alone always brings you home, wherever you are.
$ cd
p @0.3,0.9
p: /home/ana | a
m: | t | | pwd, ls, cd, cp, mv, rm, and less for reading
`));

into("arch",
anim("From the power button to the login","The boot sequence, and who hands over to whom",`
box f 0,0.5,2.1 UEFI | in the board | x
box g 2.5,0.5,2.1 GRUB | menu | x
box k 5,0.5,2.1 Kernel | + initramfs | x
box s 7.5,0.5,2.1 systemd | process 1 | x
box l 10,0.5,1.9 Login | | x
box t 0,2.1,11.9 Time | 0 s | b | 0
note n 0,3.5,11.9 Each one starts the next, then steps aside | | x
# The board wakes up | The firmware checks memory and devices and looks for a disk it can start from.
f: checks | a
t: 2 s | b | 15
# GRUB chooses a kernel | Usually you see it only briefly. It's useful if a new kernel doesn't start: you can choose the <b>old one</b>.
f>g | a
g: loads | a
f: done | t
t: 4 s | b | 30
# The kernel takes over | It has a problem: to read the disk, it needs a driver, but the driver is <b>on the disk</b>.
g>k | a
k: where's my disk? | g
g: done | t
n: | g | | The chicken and the egg
# The initramfs | That's why GRUB also loads the <b>initramfs</b>: a tiny system in memory with exactly the drivers that are needed.
k: / found | t
t: 6 s | b | 45
n: | t | | initramfs unpacked, driver loaded, real disk mounted
# Process number 1 | The kernel starts a single program: systemd. Everything else comes from it.
k>s | a
s: starts services | a
t: 8 s | b | 60
# Many at once | systemd doesn't start one service after another, but everything that doesn't have to wait, at the same time.
$ systemd-analyze
~ Startup finished in 2.1s (firmware) + 1.9s (loader) + 2.2s (kernel) + 6.4s (userspace)
s>l | a
s: running | t
l: ready | t
t: 12.6 s | t | 100
n: | t | | Who's the slowest? systemd-analyze blame
`),
anim("The only door to the kernel","What a system call is",`
zone u 0,0.2,12,2 User space: here you may make mistakes | | b
zone k 0,2.6,12,2 Kernel space: here you may not | | r
box a 0.3,0.9,2.6 Editor | process 900 | b
box b 4.6,0.9,2.6 Shop | process 901 | t
box c 9,0.9,2.6 Bad program | process 902 | x
box d 4.6,3.3,2.6 Door | checks everything | v
disk p 9,3.3,2.6 Disk | | g
note n 0,4.9,11.9 Programs can't reach the hardware themselves | | x
# Two worlds | The processor itself enforces it. A normal program can't even try to touch the disk.
!u k
# "Please open this file" | The only way is a request: a <b>system call</b>. The processor switches over for a moment.
b>d openat("/srv/menu.txt") | t
d: may 901 do that? | v
d>p | v
p>d | g
d>b here you are | t
# A request that isn't allowed | The kernel says no. Nothing happens, except for an error.
c>d openat("/etc/shadow") | r
d/c Permission denied
c: no chance | r
# A program crashes | It reads where it has no business. The kernel ends it, and only it.
a: Segmentation fault | r
d: carries on | v
n: | t | | Editor dead, shop still running. That's what the wall is for
# The kernel crashes | Then the floor is gone for everybody. This is called a <b>kernel panic</b>, and it's rare.
d: panic | r
a: . | x
b: stopped | r
c: stopped | r
n: | r | | That's why drivers are the most delicate part
# Look through the keyhole | strace shows every single request a program makes.
$ strace -c ls
~ % time  calls  syscall
~  22.10     17  mmap
~  14.80      9  openat
d: checks everything | v
b: process 901 | t
n: | t | | Even a small ls makes about a hundred requests
`),
anim("Everything is a file","Even the things that aren't",`
box y 0,1.6,2.4 You | cat, echo | b
box r 5,0.2,3.4 /etc/hostname | a real file | t
box p 5,1.6,3.4 /proc/loadavg | invented on request | v
box d 5,3,3.4 /dev/null | a device | g
disk s 9.8,0.2,2.1 Disk | | x
box k 9.8,1.6,2.1 Kernel | | a
note n 0,4.4,11.9 One way of speaking for everything: open, read, write, close | | x
# An ordinary file | It lies on the disk and contains text.
$ cat /etc/hostname
~ web-1
s>r | t
r>y web-1 | t
# A file that doesn't exist | It isn't on any disk. The kernel makes up the content <b>at the moment you read it</b>.
$ cat /proc/loadavg
~ 0.42 0.31 0.25 1/412 2207
k>p | v
p>y | v
n: | v | | /proc and /sys: windows into the kernel
# You can even write into some | That changes a setting at once, without a restart.
$ echo 1 > /proc/sys/net/ipv4/ip_forward
y>p 1 | a
p>k | a
p: ip_forward = 1 | v | | /proc/sys/net/…
n: | g | | Only until the next restart. Permanently: /etc/sysctl.d/
# The black hole | Whatever you write there disappears. Handy if you don't want to see something.
$ ls /nothere 2>/dev/null
y>d error messages | g
n: | x | | /dev/zero gives only zeros, /dev/urandom gives chance
# Why is that so good? | Every tool that can read files can also read these. cat, grep and less need to know nothing about kernels.
!r p d
n: | t | | Learn one way, use it everywhere
`));

into("fs",
anim("One tree for everything","Absolute and relative paths",`
box r 4.8,0.1,2.4 / | the root | x
box e 0.4,1.5,2.4 etc | settings | x
box h 4.8,1.5,2.4 home | people | x
box v 9.2,1.5,2.4 var | things that grow | x
box a 4.8,2.9,2.4 ana | | b
box l 9.2,2.9,2.4 log | | g
box d 2.6,4.3,2.4 docs | | t
box p 7,4.3,2.4 photos | | v
note n 0,5.7,11.9 No drive C: and D:. Only one tree | | x
r=e | x
r=h | x
r=v | x
h=a | x
v=l | x
a=d | x
a=p | x
# You're in docs | The full address, read from the top: /home/ana/docs.
$ pwd
~ /home/ana/docs
d: you are here | a
# One up | Two dots mean the folder above.
$ cd ..
d>a | a
d: . | t
a: you are here | a
# To the photos | From here simply by name. This is a <b>relative</b> path: it depends on where you stand.
$ cd photos
a>p | a
a: . | b
p: you are here | a
# Across in one go | Up, and down again on the other side.
$ cd ../docs
p>a | a
a>d | a
p: . | v
d: you are here | a
n: | a | | Relative: starts with a name or ..
# From anywhere | An <b>absolute</b> path starts with / and always works.
$ cd /var/log
d: . | t
l: you are here | a
n: | a | | Absolute: starts with /
# And back | A dash means: where I was before.
$ cd -
~ /home/ana/docs
l: . | g
d: you are here | a
n: | t | | In scripts, take absolute paths. Then it doesn't matter where they're started
`),
anim("A name isn't the file","Inodes, hard links and symbolic links",`
box a 0,0.3,3.2 report.txt | name | b
box? b 0,1.7,3.2 copy.txt | name | t
box? s 0,3.1,3.2 latest | → report.txt | v
box i 5,1,3 Inode 1042 | 1 name | a
disk d 9.8,1,2.1 Content | 4 KB | g
note n 0,4.5,11.9 Name → inode → content | | x
a=i | b
i=d | g
# Three parts | The <b>name</b> is only a line in the folder. The <b>inode</b> holds owner, rights, size and where the content is.
$ ls -li report.txt
~ 1042 -rw-r--r-- 1 ana ana 4096 report.txt
a>i | b
i>d | a
# A second name | A <b>hard link</b> points to the same inode. No copy: both are equally real.
$ ln report.txt copy.txt
+b
b=i | t
i: 2 names | a
n: | t | | Change one, and the other has changed too
# A signpost | A <b>symbolic link</b> is a small file that only contains a path.
$ ln -s report.txt latest
+s
s>a see there | v
s=a | v
# Delete the first name | rm removes only the name. One is left, so the content stays.
$ rm report.txt
a%i
s%a
-a
i: 1 name | a
b>i | t
n: | t | | copy.txt still works perfectly
# But the signpost leads nowhere | It knows only the path, and that's gone.
$ cat latest
~ cat: latest: No such file or directory
s: leads nowhere | r
n: | r | | A broken symbolic link. ls shows it in red
# The last name | Only when <b>no</b> name is left, and no program has the file open, is the space freed.
$ rm copy.txt
b%i
-b
i: 0 names | r
d: free | x
n: | g | | That's why the system call is called unlink, not delete
`),
anim("Moving 50 GB in a millisecond","mv on the same disk, and on another",`
zone a 0,0.2,5.6,3 Disk 1 | | b
zone b 6.4,0.2,5.6,3 Disk 2 | | t
box f1 0.3,0.9,2.3 downloads | film.mkv | b
box f2 3,0.9,2.3 films | | x
disk d1 1.6,2.1,2.4 50 GB | | g
box f3 6.8,0.9,2.3 archive | | x
disk? d2 8.4,2.1,2.4 50 GB | | g
note n 0,3.5,11.9 One film, two disks | | x
f1=d1 | b
# Within one disk | Only the name moves from one folder to the other. Not one byte of the film is touched.
$ mv downloads/film.mkv films/
f1%d1
f2=d1 | b
f1>f2 the name | b
f1: . | x
f2: film.mkv | b
n: | t | | 0.001 seconds
# To another disk | Names can't point to another disk. So mv must <b>copy everything</b> and then delete the old one.
$ mv films/film.mkv /mnt/disk2/archive/
+d2
d1>d2*5 50 GB | r
f3: film.mkv | b
f3=d2 | t
n: | g | | At 200 MB/s: 250 seconds
f2%d1
-d1
f2: . | x
# What if it breaks off? | Then there's half a film over there, and the original is still here. For big things, rsync is better: it can continue.
$ rsync -a --partial --progress films/ /mnt/disk2/archive/
!d2
n: | g | | Big and important: rsync, check, then delete
# The trick for safe writing | Because moving on the same disk happens <b>in one step</b>, programs use it: write a new file next to it, then rename it over the old one.
$ cp settings.conf settings.conf.new && vi settings.conf.new
$ mv settings.conf.new settings.conf
!f3
n: | t | | Nobody ever sees a half-written file
`),
anim("=find and grep","find walks through the tree, grep reads the content",`
box q 0,1.4,2.8 You're looking for | | b
box a 4.2,0.1,3.6 /var/log/syslog | 40 MB, today | x
box b 4.2,1.2,3.6 /var/log/old.log.gz | 900 MB, 200 days | x
box c 4.2,2.3,3.6 /var/log/nginx/error.log | 2 MB, today | x
box d 4.2,3.4,3.6 /var/log/notes.txt | 1 KB, 400 days | x
box r 9,1.4,2.9 Found | – | x
note n 0,4.8,11.9 find: name, size, age. grep: what's inside | | x
# By name | The quotes are important. Otherwise the shell replaces the star before find sees it.
$ find /var/log -name '*.log'
q: *.log | b
c: fits | t
c>r | t
r: 1 file | t
# By size | Who's filling the disk?
$ find /var/log -size +100M
c: 2 MB, today | x
q: bigger than 100 MB | b
b: fits | t
b>r | t
# By age | -mtime +180 means: last changed more than 180 days ago.
$ find /var/log -mtime +180
q: older than 180 days | b
d: fits | t
b>r | t
&d>r | t
r: 2 files | t
# And do something with it | First look, then delete. Put -delete at the <b>very end</b>: the order counts.
$ find /var/log -name '*.gz' -mtime +180 -delete
d: 1 KB, 400 days | x
b: deleted | r
r: 1 deleted | r
n: | r | | find /var/log -delete -name '*.gz' would delete EVERYTHING
# By content | grep opens the files and reads them.
$ grep -rn 'timeout' /var/log --include='*.log'
~ /var/log/nginx/error.log:18: upstream timeout (110)
b: gone | x
q: the word "timeout" | b
c: line 18 | t
c>r | t
r: line 18 | t
n: | t | | -r all folders, -n line number, -i ignore capitals
`));

into("perm",
anim("=Permission check: owner, group, others","One question at a time",`
pod u 0,1.6,2.4 Ben | group finance | b
box q1 3.6,0.2,3.4 1 Are you the owner? | ana | x
box q2 3.6,1.6,3.4 2 In the group? | finance | x
box q3 3.6,3,3.4 3 Everyone else | | x
box r1 8.4,0.2,3.4 rw- | read, write | x
box r2 8.4,1.6,3.4 r-- | read only | x
box r3 8.4,3,3.4 --- | nothing | x
note n 0,4.4,11.9 -rw-r-----  ana finance  report.txt | | x
# Three groups of three letters | The first three are for the owner, the next for the group, the last for everyone else.
$ ls -l report.txt
~ -rw-r----- 1 ana finance 4096 report.txt
!r1 r2 r3
# Is Ben the owner? | No. On to the next question.
u>q1 | b
q1: no | g
# Is he in the group? | Yes! So the middle three count, and only they.
u>q2 | b
q2: yes | t
q2>r2 | t
r2: this counts | t
# Reading: yes. Writing: no | There's an r there, but no w.
$ cat report.txt
~ Sales 2026 …
$ echo hi >> report.txt
~ bash: report.txt: Permission denied
n: | t | | r-- : read only
# Now Carla comes | Neither owner nor in the group. Only the last three are left, and they're empty.
u: group sales | v | | Carla
q1: no | g
q2: no | g
r2: read only | x
u>q3 | r
q3: that's you | r
q3>r3 | r
r3: this counts | r
n: | r | | Permission denied
# A surprise: Ana locks herself out | With ----r----- the group may read, but Ana, the owner, may <b>not</b>. The first answer that fits decides.
u: owner | b | | Ana
q3: . | x
r3: nothing | x
q1: yes | t
u>q1 | b
q1>r1 | r
r1: --- nothing | r
n: | g | | Later, better answers are no longer looked at
`),
anim("Numbers instead of letters","How 640 and 755 come about",`
box a 0,0.3,3.4 Owner | rw- | b
box b 4.2,0.3,3.4 Group | r-- | t
box c 8.4,0.3,3.4 Others | --- | x
box x 0,1.8,3.4 4 + 2 + 0 | ? | x
box y 4.2,1.8,3.4 4 + 0 + 0 | ? | x
box z 8.4,1.8,3.4 0 + 0 + 0 | ? | x
note n 0,3.2,11.9 r = 4, w = 2, x = 1 | | x
# Every letter has a value | r is 4, w is 2, x is 1. Add them up in each group of three.
!n
# Owner: rw- | 4 and 2 make 6.
a>x | b
x: 6 | b
# Group: r-- | Only 4.
b>y | t
y: 4 | t
# Others: --- | Nothing is 0. Together: 640.
c>z | x
z: 0 | x
$ chmod 640 report.txt
n: | t | | 640 = rw- r-- ---
# For programs and folders: 755 | The owner may do everything, the others may read and run it.
$ chmod 755 backup.sh
a: rwx | b
b: r-x | t
c: r-x | t
x: 7 | b | | 4 + 2 + 1
y: 5 | t | | 4 + 0 + 1
z: 5 | t | | 4 + 0 + 1
n: | t | | 755 = rwx r-x r-x
# Never 777 | Then everybody on this machine can change the file. "But now it works" is no reason.
c: rwx | r
z: 7 | r | | 4 + 2 + 1
n: | r | | Better: ask who really needs it, and put them in the group
`),
anim("What does x mean on a folder?","The right that's forgotten most often",`
pod u 0,1.2,2.2 web server | user www-data | b
box h 3.4,1.2,2.4 /home | r-x for all | t
box a 6.6,1.2,2.4 ana | --- for others | r
box f 9.6,1.2,2.3 index.html | r-- for all | t
note n 0,2.8,11.9 The file itself may be read by everyone | | x
# The file is open to all | 644. And still: "Permission denied".
$ sudo -u www-data cat /home/ana/index.html
~ cat: /home/ana/index.html: Permission denied
u: denied?! | r
# The way there | To reach the file, you must get through <b>every</b> folder. For that, you need <b>x</b>.
u>h x: yes | t
h/a x: no
n: | r | | It already fails at /home/ana
# See all the doors at once | namei lists the rights along the whole path.
$ namei -l /home/ana/index.html
~ drwxr-xr-x root root home
~ drwxr-x--- ana  ana  ana
~ -rw-r--r-- ana  ana  index.html
!a
# r and x on a folder | <b>r</b>: you may see the list of names. <b>x</b>: you may go through. Only x means: "I'll get there if I know the name."
a: --x for others | g
u: user www-data | b
u>h | t
h>a x: yes | t
a>f r: yes | t
n: | g | | Works. But does a web page belong in a home folder?
# Better | Put web pages where the web server may go anyway.
$ sudo mv index.html /srv/www/
h: r-x for all | t | | /srv
a: r-x for all | t | | www
u>h | t
h>a | t
a>f | t
n: | t | | Don't drill holes into doors. Choose the right room
`),
anim("=sudo and /etc/sudoers","And who's allowed to",`
pod a 0,1.2,2.4 Ana | normal user | b
box s 4,1.2,2.6 sudo | checks | a
box r 8.4,1.2,3.5 Command as root | | r
box l 4,2.8,2.6 Log | | x
note n 0,4.2,11.9 root may do everything. So you are root only briefly | | x
# Not as a normal user | Installing programs changes the whole system.
$ apt install nginx
~ E: Could not open lock file … are you root?
a/r
# With sudo | It asks for <b>your own</b> password, not root's. So nobody needs to know the root password.
$ sudo apt install nginx
~ [sudo] password for ana:
a>s | b
s: in group sudo? yes | t
s>r | t
r: installs nginx | t
# Everything is written down | Who did what and when. With a shared root login, you'd never know that.
s>l | g
$ journalctl -t sudo -n 1
~ ana : PWD=/home/ana ; USER=root ; COMMAND=/usr/bin/apt install nginx
l: ana: apt install nginx | g
# Only certain commands | The deployer may restart one service, and nothing else.
$ sudo visudo -f /etc/sudoers.d/deploy
~ deploy ALL=(root) /usr/bin/systemctl restart shop
a: user deploy | v | | Deploy
a>s restart shop | v
s>r | t
r: restarts shop | t
a>s cat /etc/shadow | r
s: not allowed | r
n: | t | | As little as possible. visudo checks for typing errors
# The classic trap | sudo applies to the command, not to the <b>&gt;</b>. Your normal shell opens the file.
$ sudo echo hi > /etc/motd
~ bash: /etc/motd: Permission denied
$ echo hi | sudo tee /etc/motd
a: normal user | b | | Ana
s: checks | a
n: | g | | Writing as root: tee
`),
anim("A folder for the team","setgid, sticky bit and umask",`
pod a 0,0.3,2.2 Ana | group team | b
pod b 0,2.1,2.2 Ben | group team | t
zone z 4,0.2,7.9,3 /srv/project | | x
box? f1 4.3,0.9,3.4 plan.txt | ana ana | b
box? f2 8.1,0.9,3.4 todo.txt | | b
note n 0,3.6,11.9 Everyone in the team should be able to change everything | | x
# Simple idea | The folder belongs to the group "team", and the group may write.
$ chgrp team /srv/project && chmod 775 /srv/project
!z
# Ana creates a file | But it belongs to <b>her own</b> group, not the team's. Ben can't change it.
+f1
a>f1 | b
b/f1 write
n: | r | | New files get the group of the person who creates them
# The s for the group | With <b>setgid</b> on the folder, new files inherit the folder's group.
$ chmod g+s /srv/project
~ drwxrwsr-x ana team /srv/project
+f2
a>f2 | b
f2: ana team, rw-r--r-- | g
n: | g | | Right group. But the w is still missing
# umask takes rights away | A new file would be 666. The umask 022 removes w from group and others: 644. With 002, it stays 664.
$ umask 002
f2: ana team, rw-rw-r-- | t
b>f2 write | t
n: | t | | 666 without 002 = 664
# But Ben can also delete it | Deleting is a right on the <b>folder</b>, not on the file. If that mustn't happen: the <b>sticky bit</b>. Then only the owner may delete.
$ chmod +t /srv/project
b/f2 rm
n: | t | | /tmp has the same one: drwxrwxrwt
`));

into("text",
anim("A million lines, one answer","Who visits us most often?",`
box f 0,0.4,2 access.log | 1,000,000 lines | x
box c 2.6,0.4,1.8 cut | first word | x
box s 5,0.4,1.8 sort | in order | x
box u 7.4,0.4,1.8 uniq -c | count | x
box r 9.8,0.4,2.1 sort -rn | biggest first | x
box o 0,2,11.9 What comes out | – | x
note n 0,3.4,11.9 Five small tools, each can do only one thing | | x
# The raw data | Every line is one visit. You want to know which address appears most often.
$ head -2 access.log
~ 10.0.5.21 - - [18/Dec/2026:10:00:01] "GET / HTTP/1.1" 200 5120
~ 10.0.5.40 - - [18/Dec/2026:10:00:02] "GET /menu HTTP/1.1" 200 912
!f
# Only the first word | cut takes what comes before the first space.
$ cut -d' ' -f1 access.log
f>c | b
c: cuts | t
o: .21   .40   .21   .21   .99   .40 | b
# Equal ones next to each other | uniq only compares <b>neighbours</b>. So you must sort first.
$ cut -d' ' -f1 access.log | sort
c>s | b
s: sorts | t
o: .21   .21   .21   .40   .40   .99 | b
# Count | Three equal neighbours become one line with a 3.
$ cut -d' ' -f1 access.log | sort | uniq -c
s>u | b
u: counts | t
o: 3 × .21     2 × .40     1 × .99 | b
# The biggest on top | -n by number, -r the other way round. And head keeps only the top.
$ cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -3
~ 48211 10.0.5.21
~ 20977 10.0.5.40
~   312 10.0.5.99
u>r | b
r: done | t
o: 48211 × .21 | t
n: | t | | Build it piece by piece, and look after each one
`),
anim("Three pipes in every program","stdin, stdout, stderr, and why the order matters",`
box p 4.2,1.2,3 Program | | b
box i 0,1.2,2.6 0 Input | keyboard | x
box o 9,0.2,2.9 1 Output | screen | t
box e 9,2.2,2.9 2 Errors | screen | r
note n 0,3.6,11.9 Both end up on the screen, so they look the same | | x
# Three open pipes | Every program gets them at the start: 0 for input, 1 for normal output, 2 for errors.
i>p | x
p>o result | t
p>e complaint | r
# Output into a file | &gt; redirects only number 1. The errors stay on the screen.
$ ls /etc /nothere > list.txt
~ ls: cannot access '/nothere': No such file or directory
o: list.txt | a
p>o | t
p>e | r
n: | g | | > overwrites, >> adds at the end
# Errors somewhere else | 2&gt; redirects number 2.
$ ls /etc /nothere > list.txt 2> errors.txt
e: errors.txt | a
p>e | r
n: | t | | Good and bad neatly separated
# Both into one file | 2&gt;&1 means: "2 goes <b>where 1 goes right now</b>".
$ ls /etc /nothere > all.txt 2>&1
o: all.txt | a
e: all.txt | a
p>o | t
p>e | r
# The wrong way round | It's read from left to right. At that moment, 1 still goes to the screen, so 2 goes there too.
$ ls /etc /nothere 2>&1 > all.txt
o: all.txt | a
e: screen | r
n: | r | | Errors on the screen again. First the file, then 2>&1
# A pipe takes only number 1 | Errors go past it. If grep should see them too: 2&gt;&1 before the pipe.
$ ./shop 2>&1 | grep -i error
o: next program | v
e: next program | v
n: | t | | Now grep sees the errors too
`),
anim("The file that ate itself","Why sort data.txt > data.txt destroys everything",`
box s 0,1,2.4 Shell | reads the line | a
box p 4.6,1,2.4 sort | not started yet | x
disk d 9.4,1,2.5 data.txt | 5,000 lines | t
note n 0,2.6,11.9 sort data.txt > data.txt | | x
# It looks so logical | Read the file, sort it, write it back.
$ sort data.txt > data.txt
!s
# But who does what first? | The <b>shell</b> prepares the redirection <b>before</b> it starts the program. And &gt; empties the file.
s>d open and empty | r
d: 0 lines | r
n: | r | | The data is already gone
# Now sort starts | It reads an empty file and sorts nothing.
s>p start | a
p: sorts 0 lines | r
d>p nothing | r
p>d nothing | r
# The right way | sort has an option for this. It reads everything first and writes afterwards.
$ sort -o data.txt data.txt
d: 5,000 lines, sorted | t
p: reads all, then writes | t
n: | t | | sort -o
# And for all the others | Write into a new file, then rename. Only if it worked (&amp;&amp;).
$ grep -v test data.txt > data.new && mv data.new data.txt
d: 4,812 lines | t
n: | t | | New file, then mv
# A safety belt | With this setting, bash refuses to overwrite files with &gt;.
$ set -o noclobber
$ echo hi > data.txt
~ bash: data.txt: cannot overwrite existing file
!d
`),
anim("awk and sed: tables and replacing","Two tools, 90% of everyday life",`
box i 0,0.2,5.8 ana    sales   4200 | line 1 | b
box j 0,1.3,5.8 ben    shop    3100 | line 2 | b
box k 0,2.4,5.8 carla  sales   5200 | line 3 | b
box w 6.6,1.3,2.2 awk | | a
box o 9.4,1.3,2.5 Result | – | x
note n 0,3.8,11.9 staff.txt: name, department, salary | | x
# Columns | awk cuts each line into words: $1 is the first, $2 the second.
$ awk '{print $1}' staff.txt
i>w | b
j>w | b
k>w | b
w>o | t
o: ana ben carla | t
# Only certain lines | In front of the brackets is the condition.
$ awk '$2 == "sales" {print $1}' staff.txt
j: doesn't fit | x
o: ana carla | t
w>o | t
# Adding up | END comes after the last line.
$ awk '$2 == "sales" {s += $3} END {print s}' staff.txt
i>w 4200 | t
k>w 5200 | t
w>o | t
o: 9400 | t
n: | t | | awk: choose, calculate, columns
# Replacing with sed | s for "substitute", g for "every time, not just the first".
$ sed 's/sales/trade/g' staff.txt
w: | v | | sed
i: line 1 | v | | ana    trade   4200
k: line 3 | v | | carla  trade   5200
j: line 2 | b
o: on the screen only | g
n: | g | | The file itself hasn't been changed yet
# In the file | -i changes it. With .bak, you keep a copy.
$ sed -i.bak 's/sales/trade/g' staff.txt
o: staff.txt + .bak | t
n: | t | | First without -i, look, then with -i.bak
# When better not? | For JSON use jq, for YAML yq. Those formats have rules that awk and sed don't know.
$ curl -s api/orders | jq '.[] | .price'
!w
`));

mod("text","sh",{id:"shell",title:"The shell: what happens before your command starts",short:"The shell",blurb:"PATH, quotes, variables, start files, and surviving in vim.",
lede:"You think you're giving orders to <code>rm</code> or <code>ls</code>. In fact, the <b>shell</b> reads your line first, replaces things in it and cuts it into pieces. Only then does the program start. Anyone who knows this understands 90% of all \"strange\" errors, and won't delete the wrong folder.",
tags:["bash","PATH","quoting","export",".bashrc","vim"],
remember:["First the shell replaces variables and stars, then the program starts.","Double quotes: variables work, spaces stay together. Single quotes: nothing is touched.","export gives a variable to the programs you start, never back to their parents."],
traps:["<code>rm -rf $DIR/</code> with an empty DIR becomes <code>rm -rf /</code>.","A change in .bashrc only takes effect in a new shell, or after <code>source ~/.bashrc</code>."],
qc:[{q:"What does <code>echo '$HOME'</code> print?",o:["/home/ana","$HOME","Nothing","An error"],a:1,e:"Nothing is replaced inside single quotes."},{q:"You set <code>PORT=80</code> without export and start a script. What does the script see?",o:["80","Nothing: the variable stays in your shell","0","An error"],a:1,e:"Only exported variables are passed on."}]},`
Shell: The program that reads your lines and starts others, usually bash or zsh.
PATH: The list of folders where the shell looks for programs.
Expansion: The shell replaces $NAME, * and $(…) before the program starts.
Quoting: Quotes tell the shell what it mustn't touch or cut up.
Environment variable: A name with a value that's passed on to started programs.
Alias: A short name of your own for a longer command.
Builtin: A command that the shell does itself, such as cd.`,
{h:"Watch it happen"},
anim("Where does it find the program?","PATH, from left to right",`
box s 0,1.4,2.4 Shell | | a
box a 4,0.2,3.8 /usr/local/bin | empty | x
box b 4,1.4,3.8 /usr/bin | python3, ls, cat … | x
box c 4,2.6,3.8 /home/ana/shop | start.sh | x
box r 9.2,1.4,2.7 Result | – | x
note n 0,4,11.9 PATH=/usr/local/bin:/usr/bin | | x
# A list of folders | The colon separates them. The shell searches from left to right and takes the <b>first hit</b>.
$ echo $PATH
~ /usr/local/bin:/usr/bin
s>a python3? | a
s>b python3? | a
b>r | t
r: /usr/bin/python3 | t
# Why isn't start.sh found? | The folder where you are is <b>not</b> in the list. On purpose: otherwise somebody could leave a false "ls" there for you.
$ start.sh
~ bash: start.sh: command not found
s/c
r: not found | r
# With a path, nobody searches | ./ means: the file here in this folder.
$ ./start.sh
s>c ./ | t
c>r | t
r: running | t
n: | t | | With a / in the name, PATH doesn't matter
# The wrong version | Somebody installed a second python3 in /usr/local/bin. Now that one wins.
a: python3 (3.14) | g
$ type -a python3
~ python3 is /usr/local/bin/python3
~ python3 is /usr/bin/python3
s>a python3? | a
a>r | g
r: /usr/local/bin/python3 | g
n: | g | | type -a shows everyone who has this name
# Your own folder | Put it in front. And never forget the old $PATH, or nothing works any more.
$ export PATH="$HOME/bin:$PATH"
n: | t | | Permanently: in ~/.bashrc
!s
`),
anim("What rm really gets to see","Variables, spaces and quotes",`
box y 0,0.3,4.2 You type | rm $FILE | b
box s 5,0.3,2.4 Shell | replaces, cuts | a
box a 8.4,0.3,3.5 rm gets | – | x
box f1 0,2.1,3.7 My Report.txt | the old one | t
box f2 4.1,2.1,3.7 My | something else | t
box f3 8.2,2.1,3.7 Report.txt | something else | t
note n 0,3.6,11.9 FILE="My Report.txt" | | x
# A name with a space | You want to delete "My Report.txt".
$ FILE="My Report.txt"
!f1
# Without quotes | The shell first replaces, then <b>cuts at every space</b>.
$ rm $FILE
y>s | b
s>a | r
a: 2 names: My, Report.txt | r
f2: deleted | r
f3: deleted | r
n: | r | | Two wrong files gone, the right one still there
# With double quotes | It's replaced, but stays in one piece.
$ rm "$FILE"
y: rm "$FILE" | b
f2: something else | t
f3: something else | t
y>s | b
s>a | t
a: 1 name: My Report.txt | t
f1: deleted | r
n: | t | | Always quotes around variables
# With single quotes | Nothing is replaced. rm looks for a file that's really called $FILE.
$ rm '$FILE'
~ rm: cannot remove '$FILE': No such file or directory
y: rm '$FILE' | b
f1: the old one | t
a: 1 name: $FILE | g
n: | g | | '…' = exactly as it stands there
# The most expensive space in the world | DIR is empty because of a typing error. What's left is the slash.
$ rm -rf $DRI/*
y: rm -rf $DRI/* | r
a: rm -rf /* | r
n: | r | | In scripts: set -u, or \${DIR:?is empty}. Then it stops here
# Look first | Put echo in front. Then you see what the program would get.
$ echo rm -rf "$DIR"/*
~ rm -rf /srv/tmp/a /srv/tmp/b
y: echo rm … | t
a: only shown | t
n: | t | | The star is replaced by the shell too, not by rm
`),
anim("Who gets the variable?","export, children and parents",`
box p 0,1.4,2.8 Your shell | PID 1200 | b
box? c 4.6,0.4,2.8 Program | PID 1300 | t
box? d 9.1,0.4,2.8 Its child | PID 1301 | v
box? s 4.6,2.6,2.8 setup.sh | PID 1310 | g
note n 0,4,11.9 Variables are passed on downwards only | | x
# Only for yourself | Without export, only your shell knows it.
$ PORT=8080
p: PORT=8080 | b
+c
p>c | x
c: PORT? unknown | r
n: | r | | The program doesn't see it
# With export | Every program you start from now on gets a <b>copy</b>. And its children too.
$ export PORT=8080
p>c PORT=8080 | t
c: PORT=8080 | t
+d
c>d PORT=8080 | t
d: PORT=8080 | t
n: | t | | Like a note that's copied when a child is born
# A child changes it | Only its own copy. You notice nothing.
d: PORT=9999 | r
d/c
n: | t | | Never upwards
# So this doesn't work | The script sets variables, but in its <b>own</b> shell. That's over afterwards, and so are they.
-c d
$ ./setup.sh && echo $TOKEN
+s
p>s start | g
s: TOKEN=abc | g
s/p
n: | r | | Empty
# source instead of starting | With source (or a dot), <b>your own</b> shell reads the file. No child, so everything stays.
$ source ./setup.sh && echo $TOKEN
~ abc
-s
p: PORT, TOKEN=abc | t
n: | t | | That's why you say "source venv/bin/activate"
# For one command only | Written in front of it, it applies only to this one call.
$ PORT=3000 ./shop
+c
c: PORT=3000 | t
p>c PORT=3000 | t
n: | g | | Who sees it? cat /proc/PID/environ. So be careful with passwords
`),
anim("Help, I'm in vim!","Three modes and the way out",`
box n 4.6,0.4,2.8 Normal mode | keys are commands | b
box i 0,2.4,2.8 Insert mode | keys are letters | x
box c 9.1,2.4,2.8 Command line | : at the bottom | x
box f 4.6,2.4,2.8 The file | Port 22 | g
note m 0,3.8,11.9 vim file.conf: you land in normal mode | | x
# You type, and strange things happen | vim starts in <b>normal mode</b>. Here x deletes a letter, and dd a whole line.
!n
# i for insert | Now you can write as in any editor. It says -- INSERT -- at the bottom.
n>i i | t
i: you can write now | t
n: keys are commands | x
i>f Port 2222 | t
f: Port 2222 | g
m: | t | | i = insert
# Esc brings you back | Always, from anywhere. If in doubt: press it twice.
i>n Esc | b
n: keys are commands | b
i: keys are letters | x
m: | b | | Esc = back to normal
# Save and out | Colon, then w for write and q for quit.
n>c : | v
c: wq | t
c>f saved | t
m: | t | | :wq = save and quit
# Out without saving | You've broken something? The exclamation mark means: "Yes, I'm sure."
c: q! | r
m: | r | | :q! = throw everything away and quit
# Five more | <b>/word</b> search, <b>n</b> next hit, <b>u</b> undo, <b>dd</b> delete a line, <b>G</b> to the end.
!n
c: : at the bottom | x
m: | t | | That's enough to change a setting on any server
# Too much for now? | nano shows its keys at the bottom: Ctrl+O saves, Ctrl+X quits.
$ nano file.conf
$ export EDITOR=nano      # for sudoedit, crontab -e, git
m: | g | | But nearly every server has vi. So learn these five
`),
table(["You write","The shell makes of it","Example"],["<code>$NAME</code>","the value","<code>echo $HOME</code> → /home/ana"],["<code>$(command)</code>","what the command prints","<code>backup-$(date +%F).tgz</code>"],["<code>*.log</code>","all matching names","<code>ls *.log</code>"],["<code>{a,b}</code>","both","<code>cp app.conf{,.bak}</code> copies app.conf to app.conf.bak"],["<code>~</code>","your home folder","<code>cd ~/shop</code>"],["<code>&amp;&amp;</code>","the second only if the first worked","<code>make &amp;&amp; make test</code>"],["<code>||</code>","the second only if the first failed","<code>ping -c1 db || echo gone</code>"],["<code>;</code>","one after the other, whatever happens","<code>date; uptime</code>"]),
code("A useful ~/.bashrc","bash",`# is read by every new interactive shell
export EDITOR=vim
export PATH="$HOME/bin:$PATH"

# remember more, with the time
HISTSIZE=50000
HISTTIMEFORMAT='%F %T  '
HISTCONTROL=ignoreboth      # a space at the front = don't remember this line

alias ll='ls -alh'
alias ports='ss -tlnp'

# a function can take arguments, an alias can't
mkcd() { mkdir -p "$1" && cd "$1"; }

# try it out
source ~/.bashrc
type ll mkcd cd ls          # alias? function? builtin? file?`),
cards(["Keys that save hours","teal","<b>Tab</b>: complete the name","<b>Ctrl+R</b>: search in old commands","<b>Ctrl+A / Ctrl+E</b>: start / end of the line","<b>!!</b>: the last command, for example sudo !!"],["Which file is read when?","blue","Login (SSH): /etc/profile, then ~/.bash_profile or ~/.profile","New window: ~/.bashrc","A script or cron: none of these"],["tmux: don't lose your work","gold","<code>tmux new -s work</code>, then start the long job","Ctrl+B, then d: leave it running","<code>tmux attach -t work</code>: back again, even after the connection broke"])
);
ask("text","A script does <code>cd \"$TARGET\"</code> and then <code>rm -rf *</code>. TARGET is empty. What happens in bash?",["Nothing","cd with an empty name changes nothing, and the files in the CURRENT folder are deleted","It deletes the home folder only","An error stops everything"],1,"That's why you write: cd \"${TARGET:?}\" || exit 1, and use set -u.");
ask("text","A program runs fine in your terminal, but cron says \"command not found\". Why?",["cron is broken","cron doesn't read .bashrc and has only a very short PATH","The program needs root","The clock is wrong"],1,"Use full paths in cron, or set PATH at the top of the crontab.");

into("proc",
anim("A copy, then a new self","fork, exec and wait",`
box b 0,0.8,3 bash | PID 1200 | b
box? c 4.6,0.8,3 bash (copy) | PID 1201 | b
disk d 9.2,0.8,2.6 /usr/bin/date | the program | g
box z 0,2.6,3 Exit code $? | – | x
note n 0,4,11.9 How does one program start another? | | x
# fork: an exact copy | bash asks the kernel for a twin. It's the same program, with the same variables, but a <b>new number</b>.
+c
b>c fork() | b
n: | b | | For a moment, there are two bashes
# exec: become somebody else | The twin throws away its own content and loads date. The number stays the same.
d>c exec() | g
c: PID 1201 | t | | date
n: | t | | Same PID, new program
# wait | bash waits until the child has finished. That's why you don't see a new prompt until then.
b: waits | x
~ Fri Dec 18 10:00:00 UTC 2026
c>b output | t
# The child ends | It leaves a number: 0 for "everything fine". bash picks it up.
c: exit(0) | g
c>b 0 | t
-c
z: 0 | t
b: PID 1200 | b
$ echo $?
~ 0
n: | t | | 0 = good. Everything else = an error
# With & at the end | Then bash doesn't wait. You get the prompt back at once.
$ ./long-job &
~ [1] 1202
+c
c: PID 1202 | v | | long-job
b>c fork, exec | v
n: | v | | jobs shows them, fg brings one to the front
# Why so complicated? | Between copy and new self, bash can still set things up: redirect the output, close files, change the user. The new program notices nothing.
!b c
n: | t | | This is how > and the pipe work
`),
anim("Please stop. Stop! Now.","Signals",`
box y 0,1.4,2.6 You | kill | b
box k 4.6,1.4,2.4 Kernel | delivers | v
pod p 9,0.3,2.9 Database | PID 2101 | t
disk d 9,2.6,2.9 Its files | clean | g
note n 0,4,11.9 A signal is a short message with a number | | x
# Politely: SIGTERM (15) | "Please finish." The program may tidy up first.
$ kill 2101
y>k 15 | b
k>p SIGTERM | b
p: tidies up … | g
p>d save everything | t
p: ended | x
n: | t | | Always try this first, and wait 10 seconds
# By force: SIGKILL (9) | This one doesn't even reach the program. The <b>kernel</b> removes it. No saving, no goodbye.
p: PID 2101 | t
$ kill -9 2101
y>k 9 | r
k>p | r
p: gone | r
d: half written | r
n: | r | | Only as a last resort
# Ctrl+C: SIGINT (2) | The same polite request, only from the keyboard.
p: PID 2101 | t
d: clean | g
y>k Ctrl+C | b
k>p SIGINT | b
p: ended | x
# Ctrl+Z: pause | The program freezes but stays in memory. With fg or bg, it goes on.
p: PID 2101 | t
y>k Ctrl+Z | g
k>p SIGTSTP | g
p: paused | g
$ bg
p: PID 2101 | t
n: | g | | Paused isn't ended! It keeps its memory
# SIGHUP: read the settings again | Many services reload their configuration with it, without stopping.
$ kill -HUP 2101        # or: systemctl reload nginx
k>p SIGHUP | t
p: new settings | t
n: | t | | Nobody notices a break
# Kill doesn't help? | State D: the process is waiting deep in the kernel, for example for a dead network drive. Not even 9 reaches it.
$ ps -o pid,stat,wchan:20,cmd -p 2101
~ 2101 D    nfs_wait_bit_killabl  postgres
p: state D | r
k/p 9
n: | r | | Repair the disk or network, not the process
`),
anim("Zombies and orphans","What happens when nobody looks after the children",`
box i 0,0.3,2.8 systemd | PID 1 | v
box p 4.6,0.3,2.8 Parent | PID 500 | b
box? c 9.1,0.3,2.8 Child | PID 501 | t
box t 4.6,2.1,7.3 Process table | – | x
note n 0,3.5,11.9 Every child leaves a number when it ends | | x
# Normal | The child ends. The parent picks up the number with wait(), and the line in the table disappears.
+c
c>p exit(0) | t
p>c wait() | b
-c
t: clean | t
# A zombie | The parent doesn't pick it up. The child is dead, but its <b>line</b> is still there.
+c
c: dead | r | | Child <defunct>
t: 501  Z  <defunct> | r
$ ps aux | awk '$8 ~ /^Z/'
~ ana  501  0.0  0.0  0  0 ?  Z  10:00  0:00 [child] <defunct>
n: | g | | A zombie needs no memory and no processor time
# Can you kill it? | No, it's already dead. The fault is with the <b>parent</b>.
c: dead: kill -9 does nothing | r
!p
n: | r | | Only thousands of them are a problem: then the numbers run out
# The cure | Restart the parent, or repair its program. If the parent ends, systemd adopts the children.
-p
i>c adopts | v
i>c wait() | v
-c
t: clean | t
n: | t | | PID 1 always tidies up
# An orphan | The other way round: the parent ends, the child is still working. That's no fault. It gets PID 1 as its new parent.
+c
c: working | t | | Child
i>c adopts | v
n: | t | | Orphan: lives without a parent. Zombie: dead without a burial
# In a container | There, <b>your program</b> is PID 1. If it doesn't know this duty, zombies collect. That's what docker run --init is for.
!i
n: | g | | PID 1 has duties
`),
anim("You close the laptop. And the job?","Terminal, background and what survives",`
box l 0,1.2,2.4 Your laptop | SSH | b
box s 4,1.2,2.4 Shell | on the server | a
box? j 8.2,0.2,3.6 Job 1 | in the foreground | g
box? k 8.2,2.4,3.6 Job 2 | in tmux | t
note n 0,4,11.9 An import that takes 3 hours | | x
# Simply started | The job hangs on your shell, and the shell on your connection.
$ ./import.sh
+j
l>s | b
s>j | g
# The train goes into a tunnel | The connection breaks. The shell gets SIGHUP and passes it on to its children.
l/s gone
s: ended | r
s>j SIGHUP | r
j: ended after 2 h | r
n: | r | | Two hours for nothing
# tmux: a shell that stays | It runs on the server, independent of your connection.
-j
s: on the server | a
$ tmux new -s import
$ ./import.sh
+k
l>s | b
s>k | t
# The connection breaks again | Only your window is gone. The job doesn't even notice.
l/s gone
s: ended | r
k: runs on | t
# Look in again | From anywhere, as often as you like.
$ tmux attach -t import
s: new connection | a
l>s | b
s>k | t
n: | t | | Ctrl+B, then d leaves without stopping
# And what should run for ever? | Not in tmux, but as a <b>service</b> with a file of its own. Then it can start after every reboot and be restarted after a crash.
$ sudo systemctl enable --now shop
k: as a service | v
n: | t | | Once and long: tmux. Always: systemd
`),
anim("Everybody wants the processor","nice, and what the load average says",`
box a 0,0.2,4 Shop | nice 0 | b | 50
box b 0,1.4,4 Video export | nice 0 | g | 50
box c 5,0.8,2.8 1 core | 100% busy | a
box l 8.8,0.8,3.1 Load average | 2.0 | r
note n 0,2.9,11.9 Two programs, one processor core | | x
# Both want everything | So each one gets half. The shop feels slow.
a>c | b
&b>c | g
n: | r | | Load 2.0 on 1 core: one is always waiting
# Be nicer | A high nice value means: "I'll let others go first." 19 is the most polite.
$ nice -n 19 ./export.sh
$ renice -n 19 -p 2202      # already running
b: nice 19 | x | 2
a: nice 0 | b | 98
n: | t | | The shop now gets about 98% (weights 1024 to 15)
# When the shop is asleep | Then the export gets everything. nice takes nothing away, it only lets others go first.
a: asleep | x | 0
b: nice 19 | g | 100
b>c | g
l: 1.0 | t
n: | t | | No time is wasted
# What does load mean? | The average number of those who are <b>running or waiting</b>: over 1, 5 and 15 minutes.
$ uptime
~ load average: 8.10, 4.20, 1.90
l: 8.1 / 4.2 / 1.9 | r
n: | r | | 1 minute bigger than 15: it's getting worse right now
# Always divide by the cores | 8 on one core is a traffic jam. 8 on 16 cores is half empty.
$ nproc
~ 16
c: half empty | t | | 16 cores
l: 8.1 ÷ 16 = 0.5 | t
n: | t | | Over 1 per core: somebody is waiting
# Careful | On Linux, those who wait for the <b>disk</b> (state D) count too. High load with an idle processor? Then look at the disk.
c: 5% busy | x | | 16 cores
l: 40 | r
n: | g | | You'll see how to tell them apart in the Performance module
`));
