mod("perm","perm",{id:"access",title:"Access in depth: ACLs, PAM, capabilities, SELinux and AppArmor",short:"Access in depth",blurb:"Five checks one after the other, and how to find out which one said no.",
lede:"You have chmod 777, you're root, and you still get \"Permission denied\". This happens to everyone once. The reason: Linux has not one lock but several, one behind the other.",
tags:["ACL","PAM","capabilities","SELinux","AppArmor","chroot"],
analogy:{icon:"🛂",t:"The airport",p:"The ticket (<b>chmod</b>) is only the first check. There's also a guest list (<b>ACL</b>), a check of who you are at the entrance (<b>PAM</b>), special passes for staff (<b>capabilities</b>), and the border police with rules of their own (<b>SELinux</b>, <b>AppArmor</b>). Only those who pass <b>all</b> of them get on the plane."},
remember:["Every lock must say yes. One no is enough.","Never switch off SELinux: read the log and fix the label.","Instead of root, give a program only the one capability it needs."],
traps:["<code>chmod -R 777</code>. It doesn't solve SELinux problems and opens everything to everyone.","Editing PAM files without a second root session open. One typo, and nobody can log in."],
qc:[{q:"nginx can't read a file. The permissions are right, and <code>ls -Z</code> shows user_home_t. What is it?",o:["SELinux: the label is wrong, use restorecon","The disk is full","chmod 777 is missing","DNS"],a:0,e:"Files moved from a home folder keep their old label."},{q:"A program should use port 80 without being root. What's the best way?",o:["Set setuid root","<code>setcap cap_net_bind_service=+ep</code>","chmod 777","Disable the firewall"],a:1,e:"It gets exactly this one ability and nothing more."}]},`
ACL: Extra rights for single users or groups, in addition to owner, group and others.
PAM: The building blocks for logging in: password, MFA, lockout, limits.
Capability: One piece of root's power, such as opening low ports.
SELinux: Every file and process has a label, and rules say which may touch which. On Red Hat and Fedora.
AppArmor: One profile per program with allowed paths. On Ubuntu and Debian.
chroot: Gives a program another folder as its "/". The grandfather of containers.`,
fig("One access, five checks","nginx wants to read /srv/shop/index.html",`
n 0,0 nginx | user www-data | b
a 1,0 Every folder: x? | /srv, /srv/shop | g
b 2,0 ACL or chmod | may www-data read? | g
c 3,0 SELinux / AppArmor | does the label fit? | r
d 4,0 File | | t
x 1,1 namei -l path | shows every folder | x
y 2,1 getfacl file | shows extra rights | x
z 3,1 ausearch -m avc | shows refusals | x
r 0,1 root? | skips only the chmod check | v
n>a 1
a>b 2
b>c 3
c>d 4 | t
a-x 1 | w
b-y 2 | w
c-z 3 | w
n-r 5 | w
1. To reach a file, you need <code>x</code> on <b>every</b> folder on the way. This is the most common cause.
2. If there's an ACL, it's checked. Otherwise owner, group, others. The first match counts.
3. Then comes mandatory access control. The owner of the file can't change anything about it.
4. Only now is it opened.
5. Even root is stopped by step 3. Under each step, you see the command that tells you whether it's the culprit.`),
code("The tools for it","bash",`# ACL: Ana may write, without changing the group
setfacl -m u:ana:rw report.txt
setfacl -d -m g:team:rwx /srv/team      # d = also applies to new files
getfacl report.txt                      # ls -l shows a + at the end
setfacl -b report.txt                   # remove all

# Capabilities
sudo setcap cap_net_bind_service=+ep /usr/local/bin/shop
getcap /usr/local/bin/shop
grep CapEff /proc/$$/status             # what may my shell do?

# SELinux
getenforce                              # Enforcing, Permissive, Disabled
ls -Z /srv/shop ; ps -eZ | grep nginx
sudo ausearch -m avc -ts recent         # what was refused?
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/shop(/.*)?'
sudo restorecon -Rv /srv/shop           # apply the labels

# AppArmor
sudo aa-status
sudo aa-complain /usr/sbin/nginx        # only log, while you search
sudo journalctl -k | grep -i apparmor`),
fig("What happens at login? PAM","ssh ana@server",`
s 0,0 sshd | asks PAM | b
a 1,0 auth | who are you? | a
c 2,0 account | may you, now? | g
p 3,0 password | only when changing it | x
e 4,0 session | limits, home folder | t
a1 1,1 password, MFA, faillock | 5 errors: locked | x
c1 2,1 expired? allowed hours? | | x
e1 4,1 limits.conf, systemd | log entry | x
s>a 1
a>c 2
c>e 4 | t
c-p 3 | w
a-a1 1 | w
c-c1 2 | w
e-e1 4 | w
1. The program itself knows nothing about passwords. It asks PAM, and the files in <code>/etc/pam.d/</code> say what's checked. An SSH key is checked by sshd itself, without this step.
2. The password was right, but is the account still valid?
3. Rules for new passwords, such as length.
4. Everything that should happen at the beginning and end of a session. <b>required</b> = must succeed, but the rest is still checked. <b>sufficient</b> = enough by itself.`),
table(["Capability","Allows","How dangerous?"],["CAP_NET_BIND_SERVICE","Ports below 1024","Low"],["CAP_NET_RAW","Own packets (ping, tcpdump)","Medium"],["CAP_CHOWN, CAP_DAC_OVERRIDE","Change owners, ignore chmod","High"],["CAP_NET_ADMIN","Network and firewall","High"],["CAP_SYS_PTRACE","Look into other processes","High"],["CAP_SYS_ADMIN","Almost everything: \"the new root\"","Very high"])
);
mod("script","core",{id:"sysadmin",title:"Running a server: modules, time, storage, packages and tuning",short:"Running a server",blurb:"Kernel modules, context switches, RAID, rsync, chrony, users and heredocs.",
lede:"These are the tasks of a normal week on the job: a driver is missing, the clock is wrong, a disk is dying, and a hundred files must go to another server, without breaking anything.",
tags:["modprobe","sysctl","context switch","RAID","rsync","chrony","useradd"],
analogy:{icon:"🏨",t:"The caretaker of a hotel",p:"Guests see only their rooms. The caretaker knows the cellar: heating (<b>kernel modules</b>), clocks (<b>chrony</b>), the second boiler for emergencies (<b>RAID</b>), and the list of all keys (<b>users</b>). When everything runs, nobody notices them. That's the aim."},
remember:["RAID protects against a broken disk, not against deleting. It's no backup.","rsync: first with <code>--dry-run</code>, and pay attention to the slash at the end of the source.","Wrong time breaks TLS, Kerberos, logs and tokens."],
traps:["<code>rsync --delete</code> with source and destination swapped.","Changing sysctl values from a ten-year-old blog without measuring."],
qc:[{q:"What's the difference between <code>rsync -a src dst</code> and <code>rsync -a src/ dst</code>?",o:["None","Without a slash, the folder src itself is created in dst. With a slash, only its contents are copied","The second one deletes","The first one encrypts"],a:1,e:"That's the classic mistake with rsync."},{q:"<code>vmstat 1</code> shows 400,000 context switches a second, and the app is slow. What does that suggest?",o:["Too many threads that constantly wait for each other","The disk is full","RAID is broken","The clock is wrong"],a:0,e:"The processor spends its time on changing over instead of working."}]},`
Kernel module: A part of the kernel that's loaded when needed, usually a driver.
Context switch: The processor puts one task aside and takes up another.
RAID: Several disks work together as one, for speed or against failure.
Hot spare: A disk that stands ready and jumps in.
rsync: Copies only what's different.
chrony: Keeps the clock exact through the network time protocol NTP.
Heredoc: Several lines of text directly in a script, between two markers such as EOF.`,
fig("A module for new hardware","You plug in a network card",`
h 0,0 Hardware | says: 8086:1533 | b
u 1,0 udev | who can do this? | g
m 2,0 modprobe igb | loads what it needs too | a
k 3,0 Kernel | can now talk to it | v
d 4,0 /dev, ip link | you can use it | t
l 2,1 /lib/modules/6.8 | files igb.ko | x
b 1,1 /etc/modprobe.d | options, blacklist | x
h>u 1
u>m 2
m>k 3 | v
k>d 4 | t
m-l 3 | w
u-b 2 | w
1. Every device carries a number for its maker and type.
2. <b>udev</b> looks up which module fits. In <code>/etc/modprobe.d</code>, you can set options or forbid modules.
3. <code>modprobe</code> also loads other modules it needs. <code>insmod</code> doesn't.
4. The device appears. Look with <code>lsmod</code>, <code>modinfo igb</code> and <code>dmesg</code>.`),
fig("What a context switch costs","4 cores, 400 busy threads",`
a 0,0 Thread A is calculating | its data is in the cache | t
b 1,0 Time is up, or A waits | | g
c 2,0 Store registers, load B | about 1 to 5 µs | r
d 3,0 Cache is cold | B is slow at first | r
e 1,1 cs in vmstat | total per second | x
f 2,1 pidstat -w 1 | who does it? | x
g 3,1 Pool of 4 to 8 threads | instead of 400 | t
a>b 1
b>c 2 | r
c>d 3 | r
d>g 4 | t
e-f 5 | w
1. A thread works with data that's close by.
2. <b>Voluntary</b>: it waits for disk or network. <b>Involuntary</b>: its time is up, because others want their turn.
3. The change itself is short. More expensive: the other one's data isn't in the fast cache yet.
4. For pure calculation, you don't need more threads than cores.
5. <code>cswch/s</code> is voluntary, <code>nvcswch/s</code> involuntary. Many involuntary ones mean: too little CPU for too many threads.`),
table(["RAID","Disks","Usable from 4 × 4 TB","May fail","Good for"],["0","from 2","16 TB","0","Temporary data only"],["1","2","(2 disks) 4 TB","1","System disk"],["5","from 3","12 TB","1","Risky with large disks: rebuilding takes days"],["6","from 4","8 TB","2","Large archives"],["10","from 4","8 TB","1, with luck 2","Databases"]),
code("A normal week","bash",`# Monday: is a disk dying?
cat /proc/mdstat ; sudo mdadm --detail /dev/md0        # software RAID
sudo smartctl -H /dev/sda                              # what does the disk say?
sudo mdadm /dev/md0 --fail /dev/sdb1 --remove /dev/sdb1
sudo mdadm /dev/md0 --add /dev/sdc1                    # rebuild begins

# Tuesday: move files. First look, then do
rsync -avh --dry-run --delete /srv/shop/ backup:/srv/shop/
rsync -avh --delete /srv/shop/ backup:/srv/shop/

# Wednesday: a new colleague, with a key
sudo useradd -m -s /bin/bash -G sudo ana
ssh-keygen -t ed25519 -C ana@laptop                    # on Ana's computer
ssh-copy-id ana@server
sudo chage -l ana                                      # when does what expire?

# Thursday: why are the tokens "from the future"?
timedatectl ; chronyc tracking ; chronyc sources -v

# Friday: modules and kernel values
lsmod | head ; modinfo br_netfilter
echo br_netfilter | sudo tee /etc/modules-load.d/k8s.conf
echo 'net.core.somaxconn = 4096' | sudo tee /etc/sysctl.d/90-shop.conf
sudo sysctl --system`),
code("Heredocs, and scripts that clean up after themselves","bash",`#!/usr/bin/env bash
set -euo pipefail                      # stop at errors and unknown variables
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT              # runs at the end, also after an error or Ctrl+C

name="shop"
cat > "$tmp/app.conf" <<EOF            # variables are filled in
server_name $name.example;
EOF

cat > "$tmp/run.sh" <<'EOF'            # in quotes: everything stays as it is
echo "I am $USER on $(hostname)"
EOF

ssh web1 'bash -s' < "$tmp/run.sh"     # run it on another computer

while IFS=, read -r user group; do     # read a CSV file line by line
  echo "$user → $group"
done < users.csv`),
fig("The grandfather of containers","chroot, step by step towards Docker",`
a 0,0 chroot | another "/" | g
b 1,0 + namespaces | own processes, own network | b
c 2,0 + cgroups | limits for CPU, memory | v
d 3,0 + images | layers, registry | a
e 4,0 = container | | t
x 0,1 Still today | repairing a system that won't boot | x
y 1,1 No protection alone | root can get out | r
a>b 1
b>c 2
c>d 3
d>e 3 | t
a-x 4 | w
a-y 1 | w
1. chroot only changes which folder looks like "/". Processes and network are shared with everyone, so it's no security boundary.
2. Namespaces give each group its own view.
3. cgroups limit, and images make it easy to pass on.
4. You still need it: boot from a USB stick, mount the disk, <code>chroot /mnt</code>, and reinstall the boot loader.`)
);
terms("perm",`
faillock: Locks an account after several wrong passwords (a PAM module).
MAC: Mandatory access control: rules of the system that even the owner can't change. SELinux and AppArmor.`);
ask("fs","A file has <code>-rw-r--r--+</code>. What does the + mean?",["The file is new","There's an ACL with extra rights","It's encrypted","It's a link"],1,"Look with getfacl.");
ask("kernel","After each restart, the module br_netfilter is missing. Where do you enter it permanently?",["/etc/modules-load.d/","/etc/fstab","~/.bashrc","/proc/modules"],0,"systemd loads all modules listed there at boot.");
ask("proc","A script creates a temporary folder. How do you make sure that it's deleted even after an error?",["At the end of the script","With trap … EXIT","With sleep","With chmod"],1,"trap runs the command whenever the script ends (except with kill -9).");
lab({title:"Hands-on lab: a server to break",blurb:"Ten tasks in a virtual machine that you may ruin.",lede:"Take a virtual machine (VirtualBox, Multipass, a small cloud server), not your computer. Make a snapshot before you begin. <code>multipass launch --name lab</code> gives you an Ubuntu in a minute.",
remember:["A snapshot makes you brave. Courage makes you good."],traps:["Trying these commands on a machine that someone else needs."],
qc:[{q:"\"No space left on device\", but <code>df -h</code> shows 40% free. What do you check?",o:["<code>df -i</code>: are the inodes used up?","The CPU","The clock","The kernel version"],a:0,e:"Millions of tiny files use up the inodes, although there's space."}]},
[["Set up a user with an SSH key, switch off password login, keep the old session open","A new login works with the key only","SSH, caution"],["Write a systemd service that restarts your script, then kill the process with <code>kill -9</code>","It's back after a few seconds","Restart=on-failure. A plain kill counts as a clean stop, so it doesn't restart"],["Fill a small test file system: <code>fallocate -l 100M disk; mkfs.ext4 disk; sudo mount -o loop disk /mnt</code>","No space left on device","Finding and clearing full disks"],["Create 100,000 empty files in it","Space is there, but inodes are gone","<code>df -i</code>"],["Delete a large log file that a program has open","Space isn't freed","<code>lsof +L1</code>"],["Limit a service to 100 MB with <code>MemoryMax=</code>, and let it use more","Killed, seen in <code>journalctl -k</code>","cgroups, OOM"],["Take away <code>x</code> from a folder on the way to your website","403, although the file is readable","<code>namei -l</code>"],["Build a RAID 1 from two loop files and mark one as faulty","[U_] in /proc/mdstat, data still there","RAID"],["Put a wrong line with <code>nofail</code> missing into /etc/fstab and restart","Emergency mode","Repairing over the console"],["Run <code>strace -f -e trace=file</code> on a program that \"doesn't find something\"","The path it's really looking for","The last resort that almost always helps"]]);
