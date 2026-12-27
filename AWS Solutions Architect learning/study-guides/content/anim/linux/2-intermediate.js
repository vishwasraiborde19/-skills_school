// ===== INTERMEDIATE =====
into("svc",
anim("Start isn't enable","Why the shop was gone on Monday",`
box y 0,1.2,2.4 You | systemctl | b
box s 4,1.2,2.8 systemd | PID 1 | v
box a 8.8,0.2,3.1 shop | not running | x
box l 8.8,2.2,3.1 List for the start | empty | x
note n 0,3.7,11.9 Two questions: is it running now? Does it start by itself? | | x
# Start | It runs, right now.
$ sudo systemctl start shop
y>s start | b
s>a | t
a: running | t
n: | t | | Friday evening: everything's fine
# The server restarts | Updates, power cut, a new kernel. systemd goes through its list. The shop <b>isn't on it</b>.
a: not running | x
s: starts again | a
s>l who should run? | v
n: | r | | Monday morning: the shop is gone
# Enable | This puts a link in the list. It starts nothing <b>now</b>.
$ sudo systemctl enable shop
~ Created symlink /etc/systemd/system/multi-user.target.wants/shop.service → …
y>s enable | b
s: PID 1 | v
s>l | v
l: shop | t
n: | g | | Enabled, but still not running
# Both at once | This is the command you really want nearly always.
$ sudo systemctl enable --now shop
y>s enable --now | b
s>a | t
a: running | t
n: | t | | Runs now, and after every restart
# Ask | Two questions, two answers.
$ systemctl is-active shop; systemctl is-enabled shop
~ active
~ enabled
!a l
`),
anim("=Restart=, and when systemd gives up","Restart, and when systemd gives up",`
box s 0,1.2,2.8 systemd | watches | v
box a 4.8,1.2,2.8 shop | PID 3001 | t
box c 9,0.2,2.9 Starts | in the last 10 s | x
box j 9,2.2,2.9 Journal | | x
note n 0,3.7,11.9 [Service] without Restart= | | x
# It crashes | Without a setting, systemd does nothing. The default is Restart=no.
a: crashed | r
a>s code 1 | r
n: | r | | Down until somebody notices
# Restart=on-failure | If it ends with an error, systemd starts it again. If you stop it yourself, it stays off.
$ sudo systemctl edit shop
~ [Service]
~ Restart=on-failure
~ RestartSec=5
s>a after 5 s | v
a: PID 3044 | t
n: | t | | At 3 a.m. Nobody even woke up
# But what if it never works? | A typing error in the settings. It crashes immediately, every time. With the default pause of 0.1 seconds, that's quick.
a: crashes at once | r
s>a*5 again | g
c: 5 | r
# Then systemd gives up | More than 5 starts in 10 seconds is the limit.
$ systemctl status shop
~ Active: failed (Result: exit-code)
~ shop.service: Start request repeated too quickly.
s: gives up | r
a: failed | r
n: | r | | Better than trying 10 times a second for ever
# What to do? | First the reason, then start afresh. reset-failed clears the counter.
$ journalctl -u shop -n 20
~ shop[3101]: config.yml line 12: unknown key "prot"
$ sudo systemctl reset-failed shop && sudo systemctl start shop
j: line 12: "prot" | g
c: 1 | t
s: watches | v
a: PID 3120 | t
n: | t | | A restart hides errors. So look at the counter: systemctl show -p NRestarts shop
`),
anim("=What systemctl stop does","What happens on systemctl stop",`
box s 0,1.2,2.6 systemd | | v
box a 4.4,1.2,3 shop | 3 open orders | t
box k 9.2,1.2,2.7 Kernel | | x
box t 0,2.8,11.9 Time | 0 s | b | 0
note n 0,4.2,11.9 TimeoutStopSec = 90 seconds if you say nothing | | x
# Please stop | systemd sends SIGTERM to <b>all</b> processes of the service. It knows them through their cgroup.
$ sudo systemctl stop shop
s>a SIGTERM | v
a: finishes the orders | g
# A good program | It takes no new orders, finishes the open ones and ends.
a: ended | x
t: 2 s | t | 2
n: | t | | No customer noticed
# A program that doesn't listen | It ignores the signal, or a script in front of it doesn't pass it on.
a: carries on | r
t: 45 s | g | 50
n: | g | | "A stop job is running …" You know that from shutting down
# The patience is over | After 90 seconds, SIGKILL comes. Whatever was open is lost.
t: 90 s | r | 100
s>k SIGKILL | r
k>a | r
a: gone | r
$ systemctl show -p TimeoutStopUSec shop
~ TimeoutStopUSec=1min 30s
# The usual reason | A start script that starts the program as a child. With <b>exec</b>, the script <b>becomes</b> the program and gets the signals itself.
$ cat start.sh
~ #!/bin/bash
~ exec /opt/shop/bin/shop --port 8080
a: 3 open orders | t
s>a SIGTERM | v
a: ended | x
t: 2 s | t | 2
n: | t | | One word, 88 seconds saved
`),
anim("Where do the messages go?","The journal",`
box a 0,0.2,2.6 shop | stdout | t
box b 0,1.4,2.6 nginx | stdout | b
box k 0,2.6,2.6 Kernel | dmesg | v
box j 4.4,1.4,3 journald | adds time, unit, PID | a
disk d 9.4,0.4,2.5 /var/log/journal | permanent | g
box m 9.4,2.4,2.5 /run/log/journal | until the restart | x
note n 0,4,11.9 Programs only need to print text | | x
# Everything comes together | No program needs to manage a file of its own.
a>j | t
&b>j | b
&k>j | v
j>d | a
# One service | -u for unit, -f to keep following.
$ journalctl -u shop -f
~ Dec 18 10:41:02 web-1 shop[3120]: order 1042 paid
!a
n: | t | | The most frequent command of all
# Filter | By time and by how serious it is. Filters can be combined.
$ journalctl -p err --since "1 hour ago"
~ Dec 18 10:12:44 web-1 nginx[812]: connect() failed (111: Connection refused)
!b
n: | t | | -p err: errors and worse
# What happened before the crash? | -b is this start, -b -1 the one before. The last lines before the restart often give the reason.
$ journalctl -b -1 -n 50
~ Dec 18 03:12:07 web-1 kernel: Out of memory: Killed process 2101 (postgres)
!k
n: | r | | Found it: memory ran out at 03:12
# If -b -1 finds nothing | Then the journal was only in memory. Without the folder /var/log/journal, it's gone after each restart.
$ sudo mkdir -p /var/log/journal && sudo systemctl restart systemd-journald
j>m | x
n: | g | | Do this before you need it
# Does it fill the disk? | No: at most 10% of the file system, and never more than 4 GB. Then the oldest goes.
$ journalctl --disk-usage
~ Archived and active journals take up 1.2G in the file system.
!d
n: | t | | Your own limit: SystemMaxUse=1G
`),
anim("Every night at two","cron and timers",`
box c 0,0.3,3.2 cron | 0 2 * * * | x
box t 0,2.3,3.2 systemd timer | OnCalendar=02:00 | v
box b 5,1.3,2.8 backup.sh | | t
box r 9.2,1.3,2.7 Server | on | t
note n 0,3.8,11.9 The backup should run every night at 2 | | x
# Five fields | Minute, hour, day, month, weekday. A star means "every".
$ crontab -e
~ 0 2 * * *  /opt/backup.sh >> /var/log/backup.log 2>&1
c>b 02:00 | g
b: running | t
n: | t | | */15 * * * * = every 15 minutes
# Cron has no idea | It doesn't know your .bashrc, and its PATH is very short.
c>b | g
b: aws: command not found | r
n: | r | | Full paths, and write the output somewhere
# The server was off at two | For cron, the time has passed. No backup tonight, and nobody says so.
r: off from 01:30 to 06:00 | r
c/b
b: no backup | r
# A timer catches up | Persistent=true remembers the last run. After switching on, it makes up for it.
$ cat /etc/systemd/system/backup.timer
~ [Timer]
~ OnCalendar=*-*-* 02:00
~ Persistent=true
~ RandomizedDelaySec=10m
r: on | t
t>b 06:00 | v
b: running | t
n: | t | | And 200 servers don't all start in the same second
# The rest comes for free | The output is in the journal, and two runs can't overlap.
$ systemctl list-timers
~ NEXT                        LEFT     LAST                        UNIT
~ Sat 2026-12-19 02:04:11 UTC 15h left Fri 2026-12-18 06:00:12 UTC backup.timer
!t
n: | t | | Small and simple: cron. Important: timer
`));

into("net",
anim("Listening, but for whom?","127.0.0.1 and 0.0.0.0",`
box y 0,0.3,2.6 Your laptop | 10.0.5.21 | b
zone z 4,0.1,7.9,3.5 Server 10.0.5.40 | | x
box f 4.4,0.9,2.2 Firewall | 22, 443 open | a
box n 8.4,0.6,3.2 nginx | 0.0.0.0:443 | t
box p 8.4,2.1,3.2 Postgres | 127.0.0.1:5432 | v
box l 4.4,2.1,2.2 psql | on the server | g
note n2 0,4,11.9 Who can reach whom? | | x
# Who's listening? | t = TCP, l = listening, n = numbers, p = which program.
$ sudo ss -tlnp
~ LISTEN 0 511    0.0.0.0:443    0.0.0.0:*  users:(("nginx",pid=812))
~ LISTEN 0 244  127.0.0.1:5432   0.0.0.0:*  users:(("postgres",pid=901))
!n p
# 0.0.0.0 = for everybody | nginx accepts connections on all network cards. The firewall allows 443.
y>f 443 | t
f>n | t
n2: | t | | Reachable
# 127.0.0.1 = only for this machine | Programs on the server itself get through.
l>p | g
n2: | g | | "But it works on the server!"
# From outside, nothing | Even if you open the firewall: nobody's listening on the outside.
y>f 5432 | r
f/p
n2: | r | | Not a firewall problem. Look at the address in ss
# Is that bad? | On the contrary. A database doesn't belong on the internet. This is the best protection.
p: 127.0.0.1:5432 | t
n2: | t | | Need it from outside? Use an SSH tunnel, or the private address
# And if it's really meant to be open | Change the address in the program's settings. Then firewall, then security group: three doors.
$ sudo ufw allow from 10.0.5.0/24 to any port 5432
!f
n2: | g | | ss, then firewall, then cloud rules: in this order
`),
anim("A lock that everyone may see","Logging in with an SSH key",`
box c 0,0.4,3.2 Your laptop | private key | b
box s 8.6,0.4,3.3 Server | | t
box a 8.6,2,3.3 authorized_keys | empty | x
note n 0,3.4,11.9 The key stays at home. Only the lock travels | | x
# Make a pair | Two files that belong together. The one without .pub is <b>secret</b>.
$ ssh-keygen -t ed25519
~ Your identification has been saved in /home/ana/.ssh/id_ed25519
~ Your public key has been saved in /home/ana/.ssh/id_ed25519.pub
!c
# Hang up the lock | The public half goes into a file on the server. For this one time, you need the password.
$ ssh-copy-id ana@10.0.5.40
c>s public key | b
s>a | t
a: ana's lock | t
# Log in | Your laptop says which key it wants to use.
$ ssh ana@10.0.5.40
c>s may I, with this key? | b
s>a is it there? | t
s>c yes, prove it | t
# The proof | It <b>signs</b> the session number with the private key. Only someone who has the key can do that, and anyone with the lock can check it.
c>s signature | b
s: correct: logged in | t
n: | t | | The private key never went over the network
# Nothing to steal | The server holds only locks. If it's hacked, nobody can log in anywhere with them.
!a
n: | t | | So: passwords off. PasswordAuthentication no
# "Permission denied (publickey)"? | Nearly always the rights. If others can write to your files, sshd doesn't trust them.
$ chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys
s: . | g | | Server
n: | g | | Look from both sides: ssh -v, and journalctl -u ssh on the server
`),
anim("\"The authenticity can't be established\"","What the question on first contact means",`
box c 0,1,3 Your laptop | known_hosts: empty | b
box s 8.6,0.2,3.3 The real server | fingerprint SHA256:k3… | t
box x 8.6,2.2,3.3 Somebody else | fingerprint SHA256:9q… | r
note n 0,3.7,11.9 You prove who you are. But who's on the other end? | | x
# First contact | Your laptop has never seen this server, and asks you.
$ ssh ana@10.0.5.40
~ The authenticity of host '10.0.5.40' can't be established.
~ ED25519 key fingerprint is SHA256:k3…
~ Are you sure you want to continue connecting (yes/no)?
c>s hello | b
s>c my fingerprint | t
n: | g | | Nearly everyone types "yes" without looking
# Then it remembers | The fingerprint goes into ~/.ssh/known_hosts.
c: 10.0.5.40 = k3… | t
n: | t | | Safe from now on, if the first time was real
# Somebody gets in between | They have the address, but not the server's secret key. Another fingerprint comes.
c>x | r
x>c my fingerprint | r
~ @ WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! @
~ Host key verification failed.
n: | r | | ssh refuses. And that's right
# Usually it's harmless | The server was rebuilt and has the same address. But <b>ask</b> first, then remove the old line.
$ ssh-keygen -R 10.0.5.40
c: known_hosts: empty | b
n: | g | | Never switch the check off with StrictHostKeyChecking=no
# With many servers | The company signs the servers' keys. Then every laptop needs only <b>one</b> line and never has to ask.
c: trusts the company's CA | t
c>s | t
s: with certificate | t
n: | t | | In AWS, Session Manager gets by without SSH keys altogether
`),
anim("The tunnel to the database","ssh -L and the jump server",`
box c 0,1,2.8 Your laptop | localhost:5433 | b
box b 4.4,1,2.8 Jump server | public | a
zone z 8.4,0.3,3.5,2.2 Private network | | v
disk d 8.9,1,2.6 db.internal | 5432 | v
note n 0,3,11.9 The database has no public address. And that's how it should stay | | x
# Directly? | There's no way there from the internet.
$ psql -h db.internal
~ could not translate host name "db.internal" to address
!d
# Dig a tunnel | "Whatever arrives at port 5433 <b>on my laptop</b>, take it through the jump server to db.internal:5432."
$ ssh -N -L 5433:db.internal:5432 ana@jump.example.com
c=b | t
c>b SSH | t
b: digs a tunnel | a
# Use it | Your program thinks the database is on your laptop.
$ psql -h localhost -p 5433
c>b encrypted | t
b>d 5432 | v
d>b | v
b>c | t
n: | t | | The name db.internal is looked up by the jump server, not by you
# Only as a stopover | If you want to log in to a machine behind it, use -J.
$ ssh -J ana@jump.example.com ana@10.0.2.15
c>b | t
b>d | t
d: | t | | 10.0.2.15
n: | t | | Your key stays on your laptop. The jump server only passes it through
# Write it down once | After that, "ssh db1" is enough.
$ cat ~/.ssh/config
~ Host db1
~   HostName 10.0.2.15
~   User ana
~   ProxyJump jump.example.com
!c
# Better not: -A | Agent forwarding lets the jump server's root use your keys while you're logged in. With -J, you don't need it.
b: root can join in | r
n: | r | | -J instead of -A
`));

into("disk",
anim("From a new disk to a folder","Partition, file system, mount, fstab",`
disk d 0,0.4,2.4 nvme1n1 | 100 GB, raw | x
box f 3.4,0.4,2.4 File system | none | x
box m 6.6,0.4,2.4 /data | an empty folder | x
box t 9.6,0.4,2.3 /etc/fstab | – | x
note n 0,2,11.9 A new disk is plugged in. And now? | | x
# It's there | But nobody can use it yet. It's only a long row of bytes.
$ lsblk
~ NAME        SIZE TYPE MOUNTPOINTS
~ nvme0n1      20G disk
~ └─nvme0n1p1  20G part /
~ nvme1n1     100G disk
!d
# Draw the lines | A <b>file system</b> is the order on the disk: where is which file? Attention: this deletes everything on it.
$ sudo mkfs.ext4 /dev/nvme1n1
d>f | v
f: ext4 | v
n: | r | | Check the name three times. The wrong disk is gone for good
# Hang it into the tree | From now on, everything in /data is on the new disk.
$ sudo mkdir -p /data && sudo mount /dev/nvme1n1 /data
f>m | t
m: 98 GB, mounted | t
# After the next restart | It's empty again. mount is only for now.
m: an empty folder | r
n: | r | | The data is still on the disk, only not hung up
# Write it down | Use the <b>UUID</b>, not the name: nvme1n1 can be called something else tomorrow.
$ sudo blkid /dev/nvme1n1
~ /dev/nvme1n1: UUID="5c1f…" TYPE="ext4"
$ echo 'UUID=5c1f… /data ext4 defaults,nofail 0 2' | sudo tee -a /etc/fstab
t: UUID=5c1f… /data | t
# And test it | A typing error here, and the server doesn't start any more. With <b>nofail</b>, it starts even without this disk.
$ sudo findmnt --verify && sudo mount -a
t>m | t
m: 98 GB, mounted | t
n: | t | | First mount -a, then restart. Never the other way round
`),
anim("100% full, but where?","df, du, and the file that isn't there",`
disk d 0,0.6,2.6 /var | 50 GB | r | 100
box a 4,0.1,3.6 /var/log | 4 GB | x
box b 4,1.3,3.6 /var/lib | 6 GB | x
box g 8.6,0.7,3.3 debug.log | 38 GB, deleted | x
box p 4,2.5,3.6 shop | PID 3120 | t
note n 0,4,11.9 "No space left on device" | | x
# Which file system? | df asks the file system how much is taken.
$ df -h /var
~ Filesystem  Size  Used Avail Use% Mounted on
~ /dev/sdb1    50G   48G     0 100% /var
!d
# Who was it? | du adds up the files. Go one level down each time, at the biggest.
$ sudo du -xh --max-depth=1 /var | sort -rh | head -4
~ 10G  /var
~ 6.0G /var/lib
~ 4.0G /var/log
a: 4 GB | g
b: 6 GB | g
n: | r | | 48 GB in use, but only 10 GB of files? 38 GB are missing
# The deleted file | Somebody removed a huge log with rm. But the shop <b>still has it open</b>. Without a name, but with content.
p=g | r
g: 38 GB, deleted | r
p>g still writing | r
# Find it | lsof +L1 shows open files with no name left.
$ sudo lsof +L1
~ shop  3120  ana  4w  REG  8,17  40802189312  0  /var/log/debug.log (deleted)
!g
n: | g | | No lsof? Look for "(deleted)" in ls -l /proc/*/fd
# Let go | When the program closes the file, the space is free. Restarting it is enough.
$ sudo systemctl restart shop
p: PID 3377 | t
p%g
g: – | x
d: 10 GB used | t | 21
n: | t | | 38 GB back in one second
# Next time | Don't delete, but empty it. The program can simply go on writing.
$ sudo truncate -s 0 /var/log/debug.log
n: | t | | And set up logrotate, so there's no next time
`),
anim("Space left, and still full","Inodes and the 5% for root",`
box s 0,0.3,5.6 Space | 12 of 50 GB | t | 24
box i 6.3,0.3,5.6 Inodes (index cards) | 3.2 of 3.2 million | r | 100
box a 0,1.8,3.6 A big file | 10 GB, 1 card | b
box b 4.1,1.8,3.6 3 million small ones | 2 GB, 3 million cards | r
box r 8.2,1.8,3.7 Reserved for root | 5% | v
note n 0,3.3,11.9 One file system, two things that can run out | | x
# Strange | There's plenty of space, and still nothing can be written.
$ touch /data/x
~ touch: cannot touch '/data/x': No space left on device
$ df -h /data | tail -1
~ /dev/sdc1  50G  12G  36G  25% /data
n: | r | | 25% used, and yet "no space"
# Every file needs an index card | With ext4, their number is fixed when the file system is made: one for each 16 KB.
$ df -i /data | tail -1
~ /dev/sdc1  3276800 3276800  0  100% /data
!i
n: | r | | The cards have run out, not the space
# Who was it? | Session files, mail queues, thumbnails: folders with millions of tiny files.
$ sudo du --inodes -x /data | sort -rn | head -2
~ 3012445 /data/sessions
!b
# Tidy up | With find, not with rm *: that many names don't fit on one command line.
$ find /data/sessions -type f -mtime +2 -delete
b: 40,000 small ones | t | | What's left
i: 0.3 of 3.2 million | t | 9
n: | t | | xfs makes index cards as needed, so this hardly ever happens there
# The other riddle | 100% full for you, but root can still write. ext4 keeps 5% back, so the system can still work in an emergency.
!r
$ sudo tune2fs -m 1 /dev/sdc1       # only 1% on a big data disk
n: | v | | On a 10 TB disk, 5% is half a terabyte
`),
anim("Bigger, without switching off","LVM, and growing a cloud disk",`
disk p1 0,2.6,2.6 Disk 1 | 100 GB | b
disk? p2 3.2,2.6,2.6 Disk 2 | 100 GB | t
zone v 0,0.9,6,1.7 Pool (volume group) | | v
box v1 0.3,1.4,2.4 Space | 100 GB | b
box? v2 3.1,1.4,2.4 Space | 100 GB | t
box l 7.4,1.3,4.5 /data | 100 GB, 98% full | r | 98
note n 0,4.2,11.9 The database is running, and the disk is nearly full | | x
p1=v1 | b
v1=l | v
# A layer in between | LVM puts disks into a pool. The folder gets its space from the pool, not from one particular disk.
!v
# A second disk joins | It goes into the pool.
$ sudo pvcreate /dev/nvme2n1 && sudo vgextend data /dev/nvme2n1
+p2 v2
p2>v2 | t
n: | t | | 100 GB free in the pool
# Make it longer | -r makes the file system bigger too. Without it, you'd have a bigger disk with a small file system on it.
$ sudo lvextend -r -l +100%FREE /dev/data/vol
v2>l | t
l: 200 GB, 49% full | t | 49
n: | t | | The database didn't notice anything
# In the cloud, often even easier | Make the EBS disk itself bigger. Then three layers have to grow, one after the other.
-p2 v2
p1: | g | | 1 AWS: 200 GB
v1: | g | | 2 Partition
l: 100 GB, 98% full | r | 98 | 3 File system
$ aws ec2 modify-volume --volume-id vol-0ab… --size 200
p1: 200 GB | t
# Partition, then file system | If you forget the last one, df still shows the old size.
$ sudo growpart /dev/nvme1n1 1
$ sudo resize2fs /dev/nvme1n1p1       # xfs: xfs_growfs /data
p1>v1 | t
v1: 200 GB | t
v1>l | t
l: 200 GB, 49% full | t | 49
n: | t | | Growing is easy. Shrinking isn't: hardly possible with xfs
`),
anim("One disk dies. So what?","RAID, and what it isn't",`
box f 0,0.2,11.9 Your file | A   B   C | b
disk a 0,1.6,2.4 Disk 1 | A, B, C | t
disk b 3.2,1.6,2.4 Disk 2 | A, B, C | t
disk c 6.4,1.6,2.4 Disk 3 | – | x
disk d 9.5,1.6,2.4 Disk 4 | – | x
note n 0,3.2,11.9 RAID 1: everything twice | | x
# RAID 1: a mirror | Every block goes to both disks. You pay for two and get one.
f>a | t
&f>b | t
# One dies | Everything's still on the other one. The server runs on.
a: dead | r
n: | t | | No break. But from now on, there's no safety net
# RAID 5: calculate instead of copying | Three or more disks, one of them for the <b>check sum</b>: P = A xor B. If B is missing, you can calculate it: A xor P.
a: A | b
b: B | b
c: A xor B | v
n: | v | | RAID 5: three disks, space of two
b: dead | r
a>c | v
# RAID 10: mirror, then distribute | Fast, and the rebuild is short. The usual choice for databases.
a: A, C | t
b: A, C | t
c: B, D | b
d: B, D | b
n: | t | | RAID 10: four disks, space of two
# What RAID doesn't help against | A wrong rm goes to all disks at once. So does ransomware.
f: rm -rf | r
f>a | r
&f>b | r
a: empty | r
b: empty | r
c: empty | r
d: empty | r
n: | r | | RAID is not a backup. It only helps against broken disks
# In the cloud | EBS already stores your data several times in its zone. You take RAID 0 there only for speed. For safety: snapshots.
f: A   B   C | b
a: A, C | t
b: A, C | t
c: B, D | b
d: B, D | b
n: | g | | Look at the state with cat /proc/mdstat
`));

into("script",
anim("The script that just carried on","set -euo pipefail",`
box a 0,0.3,3.5 1 cd /srv/old | | x
box b 4.1,0.3,3.5 2 rm -rf * | | x
box c 8.2,0.3,3.7 3 echo "done" | | x
box w 0,1.9,5.7 Where are we? | /home/ana | b
box e 6.2,1.9,5.7 Exit code of the script | – | x
note n 0,3.3,11.9 Three harmless lines | | x
# The folder doesn't exist | Somebody renamed it yesterday. cd fails.
$ bash cleanup.sh
~ cleanup.sh: line 1: cd: /srv/old: No such file or directory
a: error | r
# Bash carries on | That's the normal behaviour! Now rm runs, but <b>where you were before</b>.
b: deletes /home/ana/* | r
w: /home/ana: empty | r
n: | r | | Your home folder is gone
# And at the end: "done" | The last command worked, so the script reports success.
c: "done" | t
e: 0 = everything's fine | r
# One line at the top | -e: stop at the first error.
$ head -2 cleanup.sh
~ #!/usr/bin/env bash
~ set -euo pipefail
a: error: stop | t
b: never reached | x
c: never reached | x
w: /home/ana: all there | t
e: 1 = error | t
n: | t | | Better a script that stops than one that destroys
# -u: unknown variables | A typing error in a name becomes an error instead of nothing.
$ rm -rf "/srv/$PROJET"
~ bash: PROJET: unbound variable
a: . | x
n: | t | | Without -u: rm -rf /srv/
# pipefail: errors in the middle | Otherwise only the <b>last</b> one in the pipe counts. Here, gzip is happy with an empty input.
$ pg_dump shop | gzip > backup.gz
~ pg_dump: error: connection refused
n: | t | | Without pipefail: exit code 0, and a backup with nothing in it
# But not blind trust | -e doesn't apply in if, with &amp;&amp; and with ||. So check what's really important yourself.
$ cd /srv/old || exit 1
!a
`),
anim("Whatever happens: tidy up","trap and temporary files",`
box s 0,1,3 Script | running | b
box t 4.6,0.2,3.4 /tmp/tmp.Xk29 | 8 GB | g
box l 4.6,1.8,3.4 Lock | taken | v
box r 9.2,1,2.7 Result | – | x
note n 0,3.4,11.9 A script that needs a temporary folder | | x
# Make a folder with a random name | mktemp makes sure that two runs don't get in each other's way.
$ tmp=$(mktemp -d)
s>t | g
# Ctrl+C in the middle | The line with rm at the end is never reached.
s: stopped | r
n: | r | | 8 GB remain. Every time. Until the disk is full
# trap … EXIT | "When this script ends, <b>no matter how</b>, do this."
$ trap 'rm -rf "$tmp"' EXIT
s: running | b
t: 8 GB | g
n: | t | | Directly after mktemp, not at the end
# Once more Ctrl+C | Now the tidying up runs: after an error, after Ctrl+C, and after a normal end.
s: stopped | r
s>t rm -rf | t
t: gone | x
n: | t | | Only kill -9 and a power cut get around it
# Never two at once | The backup takes 70 minutes and starts every hour. Then two are running, then three …
s: the 2nd run | b
$ flock -n /run/lock/backup.lock ./backup.sh
s/l
r: "already running" | g
n: | t | | With flock, the second one goes home at once
# The lock can't be forgotten | The kernel lets go of it when the process ends, even after a crash. With a lock file of your own, it would stay there for ever.
l: free | t
s>l | t
r: running | t
`),
anim("Three kinds of loop, one trap","Files with spaces",`
box f 0,0.2,3.6 a.txt | | b
box g 0,1.4,3.6 my notes.txt | | b
box l 4.8,0.8,2.8 Loop | | a
box r 8.8,0.8,3.1 Gets | – | x
note n 0,3,11.9 Do something with every file | | x
# The wrong way | ls prints text, and the shell cuts it at every space.
$ for f in $(ls); do echo "[$f]"; done
~ [a.txt]
~ [my]
~ [notes.txt]
f>l | b
g>l | r
l>r | r
r: 3 instead of 2 | r
# The right way | The star gives whole names. And quotes around the variable.
$ for f in *.txt; do echo "[$f]"; done
~ [a.txt]
~ [my notes.txt]
f>l | t
g>l | t
l>r | t
r: 2, correct | t
# Nothing there? | Without a hit, the star stays as it is, and you get a file called "*.txt".
$ shopt -s nullglob
f: | x | | (no files)
g: | x | | (no files)
r: 0 rounds | t
n: | g | | With nullglob, the loop simply doesn't run
# Line by line | IFS= keeps spaces at the beginning, -r keeps backslashes.
$ while IFS= read -r host; do ping -c1 "$host"; done < hosts.txt
f: | b | | web-1
g: | b | | web-2
f>l | t
g>l | t
r: 2 lines | t
n: | t | | hosts.txt goes in at the end of the loop
# Trap: ssh in the loop | ssh reads the rest of the list as its own input. After one round, it's over.
l: ssh eats the list | r
r: only 1 round | r
n: | r | | The cure: ssh -n
# Many files, many processors | find separates with a zero byte, which can't occur in names. -P 4 runs four at the same time.
$ find . -name '*.jpg' -print0 | xargs -0 -P 4 -n 1 optimise
l: 4 at once | t
r: all of them | t
n: | t | | Safe with every name, and four times as fast
`),
anim("Find the fault in your script","bash -x and shellcheck",`
box s 0,0.8,3.4 if [ $user = admin ] | | b
box b 4.6,0.8,2.6 bash | | a
box o 8.4,0.8,3.5 sees | – | x
note n 0,2.4,11.9 It's always worked. Today it doesn't | | x
# The message | Not very helpful.
$ ./check.sh
~ ./check.sh: line 4: [: =: unary operator expected
s>b | b
o: ? | r
# Watch what bash does | -x prints every line <b>after</b> replacing, just before it runs.
$ bash -x check.sh
~ + user=
~ + '[' = admin ']'
b>o | r
o: [ = admin ] | r
n: | g | | user is empty! So there's nothing left of the equals sign
# Quotes | Then an empty text remains: that's allowed.
s: | t | | if [ "$user" = admin ]
b>o | t
o: [ "" = admin ] | t
n: | t | | Or use [[ … ]]: bash doesn't cut anything up there
# Let somebody else read it | shellcheck finds such errors before you start the script.
$ shellcheck check.sh
~ In check.sh line 4:
~ if [ $user = admin ]
~      ^---^ SC2086: Double quote to prevent globbing and word splitting.
!s
n: | t | | Put it into your editor and the build pipeline
# When is bash the wrong tool? | With lists inside lists, JSON, calculations with decimals, or more than about 100 lines.
n: | g | | Then take Python. You'll find it in this library
!b
`));

into("sysadmin",
anim("Where do the updates come from?","Repository, signature and kernel",`
box r 0,1,2.8 Repository | nginx 1.28.1 | v
box a 4.4,1,2.8 apt | knows 1.28.0 | a
box s 8.8,0.1,3.1 nginx | 1.28.0 running | t
box k 8.8,1.9,3.1 Kernel | 6.12.48 running | b
note n 0,3.5,11.9 Updates are the most effective protection there is | | x
# Two steps | update only fetches the <b>list</b>. Nothing is installed yet.
$ sudo apt update
r>a list | v
a: 1.28.1 available | g
# Is it genuine? | The list is signed. Without the matching key, apt refuses.
~ W: GPG error: … NO_PUBKEY
!a
n: | g | | Never switch this check off. Anyone in between could give you anything
# Install | upgrade replaces the files.
$ sudo apt upgrade
r>a package | v
a>s | t
s: 1.28.1 running | t
n: | t | | Most services are restarted too
# But the kernel | The new one lies on the disk. The <b>old</b> one is still running, with its holes.
a>k | g
k: 6.12.48 running, 6.12.57 there | g
$ ls /var/run/reboot-required
~ /var/run/reboot-required
# And old libraries | A program that started yesterday still has yesterday's library in its memory.
$ sudo needrestart
~ Services to be restarted: shop.service
n: | g | | Updated isn't the same as "in use"
# So restart, planned | One server after another, behind a load balancer. Nobody notices.
$ sudo systemctl reboot
k: 6.12.57 running | t
n: | t | | Security updates by themselves: unattended-upgrades (Debian) or dnf-automatic (Red Hat)
`),
anim("Only what's changed","How rsync copies",`
box a 0,0.2,4 report.txt | 10 KB, 09:00 | b
box b 0,1.4,4 film.mkv | 50 GB, yesterday | b
box c 0,2.6,4 new.txt | 2 KB, 10:00 | b
box a2 7.9,0.2,4 report.txt | 10 KB, 08:00 | g
box b2 7.9,1.4,4 film.mkv | 50 GB, yesterday | t
box c2 7.9,2.6,4 old.txt | 1 KB, last week | x
note n 0,4,11.9 Left: your server. Right: the backup | | x
# Compare | For every file: same <b>size</b> and same <b>time</b>? Then it's skipped, without reading it.
$ rsync -avn --delete /srv/data/ backup:/srv/data/
b>b2 the same: skip | t
n: | t | | 50 GB checked in a millisecond
# Only what's needed | -n means: only show it, don't do it. Without -n, it gets serious.
$ rsync -av --delete /srv/data/ backup:/srv/data/
a>a2 changed | b
a2: 10 KB, 09:00 | t
# --delete | What's no longer on the left disappears on the right. Without this option, it stays.
c2: deleted | r
c>c2 | b
c2: 2 KB, 10:00 | t | | new.txt
n: | t | | Now both sides are the same
# The slash at the end | <b>/data/</b> means the content, <b>/data</b> the folder itself. The wrong one gives you data/data.
$ rsync -a /srv/data backup:/srv/data/
a2: in the wrong place | r | | data/data/report.txt
n: | r | | The most frequent rsync error. So: always -n first
# Is that a backup? | Not yet. If somebody encrypts your files, the copy is faithfully encrypted too.
a: encrypted | r
a>a2 | r
a2: encrypted | r | | report.txt
n: | r | | You need older versions as well
# With versions | --link-dest makes a new folder each day. Unchanged files are only hard links, and take up no space.
$ rsync -a --link-dest=../2026-12-17 /srv/data/ backup:/backups/2026-12-18/
a: 10 KB, 09:00 | b
a2: 7 days, 7 versions | t
n: | t | | And test the way back. A backup nobody has restored is only a hope
`),
anim("What time is it really?","chrony",`
box a 0,0.4,3 Server A | 10:00:00.000 | b
box b 0,2.2,3 Server B | 10:00:07.000 | r
box t 8.6,1.2,3.3 Time server | 10:00:00.000 | t
box l 4.2,1.2,3.2 Log | | x
note n 0,3.8,11.9 Every clock runs a little wrong: up to some seconds a day | | x
# Seven seconds | That doesn't matter to people. It does to computers.
a>l paid 10:00:03 | b
b>l ordered 10:00:08 | r
l: paid BEFORE ordered?! | r
n: | r | | Logs are useless, certificates "not valid yet", logins refused
# Ask | chrony asks several time servers and measures the way there and back.
b>t what time is it? | b
t>b 10:00:00 | t
n: | t | | Half of the round trip is taken off
# Don't jump | If the clock jumped back, 10:00:05 would happen <b>twice</b>. So chrony lets it run a little slower until it's right.
b: runs slower | g
...
b: 10:00:00.001 | t
n: | t | | Only right after the start may it jump
# Check | Below a millisecond is normal in the cloud.
$ chronyc tracking
~ Reference ID    : A9FEA97B (169.254.169.123)
~ System time     : 0.000012 seconds fast of NTP time
!b
n: | t | | 169.254.169.123 is the time service inside AWS
# And one rule | Servers always run on <b>UTC</b>. Then there's no hour that happens twice in autumn.
$ timedatectl set-timezone UTC
a>l | b
b>l | t
l: in the right order | t
n: | t | | Convert to local time only when showing it to people
`),
anim("Logs that don't grow for ever","logrotate and its two ways",`
box p 0,1,2.8 nginx | writes | t
box f 4.4,0.2,3.4 access.log | 2 GB | g
box o 4.4,1.8,3.4 access.log.1 | – | x
box z 9,1.8,2.9 access.log.2.gz | – | x
note n 0,3.4,11.9 Once a day, logrotate comes by | | x
# Rename | access.log becomes access.log.1. But nginx has the file <b>open</b>, and a name isn't the file.
f>o | g
o: 2 GB | g
f: – | x
p>o keeps writing here! | r
n: | r | | A new access.log would stay empty
# Tell it | logrotate creates a new file and sends nginx a signal: "Open your files again."
$ cat /etc/logrotate.d/nginx
~ /var/log/nginx/*.log {
~   daily
~   rotate 14
~   compress
~   delaycompress
~   postrotate
~     systemctl kill -s USR1 nginx
~   endscript
~ }
f: new, 0 KB | t
p>f | t
n: | t | | Now it's right
# Compress | delaycompress waits one day, in case somebody is still writing to the old one.
o>z | v
z: 150 MB | v
n: | t | | Text becomes 10 to 15 times smaller
# After 14 days | the oldest is deleted. The disk never gets full.
z: oldest one deleted | x
!z
# And programs that don't know a signal? | copytruncate: copy, then empty the original. A few lines in between can get lost.
f>o copy | g
f: emptied | g
p>f | t
n: | g | | Easiest of all: write to stdout, and the journal takes care of it
# Test it | -d only shows what would happen.
$ sudo logrotate -d /etc/logrotate.d/nginx
!f o z
`));
