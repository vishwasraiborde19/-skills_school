const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","Where each part of this guide belongs",`
you 0,0 You | at the keyboard | b
shell 1,0 Shell | understands your commands | a
prog 2,0 Programs | ls, grep, nginx | t
kern 1,1,2 Kernel | the only part that may touch the hardware | r
cpu 0,2 Processor | runs programs | x
mem 1,2 Memory | fast, forgets | x
disk 2,2 Disk | slow, remembers | x
net 3,2 Network | other machines | x
log 3,0 Logs | what happened? | g
you>shell 1 type | b
shell>prog 2 starts | a
prog>kern 3 asks | r
shell>kern 3 | r
kern>cpu 4
kern>mem 4
kern>disk 4
kern>net 4
prog>log 5 writes | g
1. You type a command as text. There's no magic behind it: <code>ls</code> is simply the name of a small program.
2. The <b>shell</b> reads your line, finds the program and starts it. Modules 7 and 11 are about this.
3. A program may not touch the disk or network by itself. It asks the <b>kernel</b>.
4. The kernel checks whether it's allowed, does the work and shares the hardware among all programs.
5. Programs that run all the time (servers) write down what they do in <b>logs</b>. When something breaks, you read those first.`));
zero("core",{title:"Start from zero: computer, terminal, command",blurb:"What a computer does, and how to talk to it with text.",
lede:"You don't need any Linux experience. First you'll see what happens inside a computer, then what a terminal is, and finally how every command is built. After this page, <code>ls -l /home</code> will look like a normal sentence.",
tags:["terminal","shell","command","option","path"],
analogy:{icon:"👩‍🍳",t:"A restaurant kitchen",p:"The <b>disk</b> is the storeroom: big, but far away. <b>Memory</b> is the worktop: small, and quickly reached. The <b>processor</b> is the cook, who can only work with what's on the worktop. The <b>kernel</b> is the head chef: nobody goes into the storeroom without asking. And the <b>shell</b> is the waiter who takes your order."},
remember:["A command is: program, options, what to work on.","Programs ask the kernel, and the kernel controls the hardware.","No message usually means success."],
traps:["Copying commands from the internet that start with <code>sudo</code> or contain <code>rm -rf</code> without understanding them.","Forgetting that Linux sees File.txt and file.txt as two different files."],
qc:[{q:"What does the shell do?",o:["It stores files","It reads your command and starts the right program","It cools the processor","It's another word for the kernel"],a:1,e:"The shell is a program itself. The usual one is called bash."},{q:"In <code>ls -l /var/log</code>, what is <code>-l</code>?",o:["The program","An option that changes how the program works","A file","An error"],a:1,e:"ls is the program, -l means long format, and /var/log is the folder."}]},`
Operating system: The software between your programs and the hardware. Linux, Windows and macOS are examples.
Distribution: Linux plus a selection of programs, such as Ubuntu, Debian or Red Hat.
Terminal: The window where you type text and read answers.
Prompt: The text that says "I'm ready", for example ana@web1:~$
Command: A line of text that starts a program.
Server: A computer that does work for others. Most of them have no screen.`,
fig("Four parts of every computer","Opening a 5 MB photo",`
disk 0,0 Disk | 500 GB, keeps data without power | g
ram 1,0 Memory (RAM) | 16 GB, empty after power-off | b
cpu 2,0 Processor (CPU) | billions of steps a second | a
scr 3,0 Screen or network | the result | t
disk>ram 1 load | g
ram>cpu 2 read | b
cpu>scr 3 show | t
cpu>ram 4 | b
1. The photo is on the <b>disk</b>. A modern disk (SSD) needs about 0.1 ms to find it. The program copies it into memory.
2. The processor works only with data from <b>memory</b>. Memory answers in about 0.0001 ms, a thousand times faster than the disk.
3. The processor calculates every dot of the picture and sends the result to the screen.
4. Results go back to memory. Only when you press <b>Save</b> do they go to the disk. That's why a power cut costs you unsaved work.`),
fig("How to read a command","ls -l --human-readable /var/log",`
p 0,0:1 ls | the program | a
o 1,0:2 -l | short option | b
l 2,0:3 --human-readable | long option | v
a 3,0:4 /var/log | argument: what to work on | t
out 0,1,4:5 -rw-r----- 1 root adm 1.2M syslog | one line of the answer for each file | x
1. First comes the <b>program</b>. ls means list: show the files in a folder.
2. <b>Options</b> change how it works. Short ones have one dash and one letter. <code>-l</code> = long format. You can join them: <code>-lh</code>.
3. Long options have two dashes and a whole word. <code>--human-readable</code> does the same as <code>-h</code>: 1.2M instead of 1258291.
4. The <b>argument</b> says what to work on. Without it, ls takes the folder where you are.
5. Press Enter and the program answers. Parts are separated by <b>spaces</b>, so a name with a space needs quotes: <code>"my file.txt"</code>.`),
sq("What happens after you press Enter","You type: cat notes.txt","You|terminal ; Shell|bash ; Program|cat ; Kernel|Linux"+`
0>1 1 cat notes.txt | b
1! 2 look for "cat" in the PATH → /usr/bin/cat
1>3 2 please start /usr/bin/cat | a
3>2 2 running, as process 4312 | t
2>3 3 open and read notes.txt | r
3! 3 may this user read this file? yes
3>2 3 the contents | t
2>0 4 text appears on the screen | t
2>1 5 finished, code 0 = success | t
1. You send one line of text to the shell.
2. The shell searches a list of folders called <b>PATH</b> for a program with that name, and asks the kernel to start it. Not found? Then you see "command not found".
3. The program asks the kernel for the file. The kernel checks your permissions first. Not allowed? "Permission denied".
4. The text goes to your terminal.
5. The program ends and leaves a number, the <b>exit code</b>. 0 means fine, anything else means a problem. <code>echo $?</code> shows it.`),
table(["Try this first","What it does","In words"],["<code>pwd</code>","Print working directory","Where am I?"],["<code>ls</code>","List","What's here?"],["<code>cd /tmp</code>","Change directory","Go there. <code>cd ..</code> goes up, <code>cd</code> alone goes home"],["<code>cat file</code>","Show a file","Read it to me"],["<code>less file</code>","Show it page by page","q quits, / searches"],["<code>man ls</code>","Manual","How does ls work?"],["<code>whoami</code>","Your user name","Who am I?"]),
code("Your first five minutes","bash",`pwd                         # where am I?
mkdir practice              # make a folder
cd practice                 # go into it
echo "hello linux" > a.txt  # write text into a file
cat a.txt                   # read it
cp a.txt b.txt              # copy
mv b.txt notes.txt          # rename (move)
ls -l                       # what's here now?
rm notes.txt                # delete. There is NO recycle bin
cd ..                       # back up`),
cards(["Keys that save time","accent","<b>Tab</b> completes names","<b>↑</b> brings back the last command","<b>Ctrl+C</b> stops the running program","<b>Ctrl+R</b> searches old commands"],["Error messages","red","<b>command not found</b>: typo, or not installed","<b>No such file or directory</b>: wrong path. Check with pwd and ls","<b>Permission denied</b>: not your file"],["Where to practise","teal","Windows: install WSL, then open Ubuntu","Mac: the Terminal app is very similar","With Docker: <code>docker run -it ubuntu bash</code>"]));
add("arch","core",`
Kernel: The core of the system. It shares processor, memory and devices among programs.
System call: A program's request to the kernel, such as "open this file".
User space: Where normal programs run, without direct access to the hardware.
Boot: Everything that happens between pressing the power button and the login.
Firmware: A small program built into the computer that finds the disk and starts the first software.
Driver: The part of the kernel that knows how to talk to one kind of device.`,
fig("Two worlds: user space and kernel space","A crash on the left stays on the left",`
[0,0,1,1]:1,2 User space | b
[3,0,3,1]:2,3 Hardware | g
b 0,0 Browser | a normal program | b
e 0,1 Editor | a normal program | b
l 1,0 Library (glibc) | turns open() into a system call | v
k 2,0 Kernel | checks, then acts | r
d 2,1 Driver | speaks the device's language | r
s 3,0 Disk | | g
n 3,1 Network card | | g
b>l 1
l>k 2 system call | r
k>s 3 read
k>d 3
d>n 3
e>l 4 | w
1. Programs use <b>libraries</b>: ready-made functions such as "open a file".
2. The library makes a <b>system call</b>. This is the only door into the kernel. The processor switches into a privileged mode for it.
3. The kernel checks the request and works with the device.
4. If the editor crashes, only the editor is gone. If the kernel crashes, the whole machine stops: a <b>kernel panic</b>.`));
add("fs","files",`
Directory: A folder.
Path: The address of a file, such as /home/ana/notes.txt.
Root directory: The top of the tree, written as a single slash.
Home directory: Your own folder, such as /home/ana. Its short name is ~.
Absolute path: Starts with / and works from anywhere.
Relative path: Starts from where you are now.`,
fig("Walking through the tree","You are in /home/ana/docs",`
r 1,0 / | root, the top | g
h 1,1 home | | b
e 2,1 etc | settings | b
v 3,1 var | logs and data | b
a 1,2 ana | your home, ~ | a
d 0,3 docs | you are here | t
p 1,3 photos | | x
g 3,2 log | /var/log | x
r-h 1 | w
r-e 1 | w
r-v 1 | w
h-a 1 | w
a-d 1,2 | w
a-p 1,3 | w
v-g 1,4 | w
1. Everything hangs on one tree. The full address of your folder, read from the top: <code>/home/ana/docs</code>.
2. <code>..</code> means one up. From docs, <code>cd ..</code> takes you to <code>/home/ana</code>.
3. To get to photos, go up and down again: <code>cd ../photos</code>. This is a <b>relative</b> path.
4. Or say the whole address: <code>cd /var/log</code>. This is an <b>absolute</b> path, and it works from anywhere.`));
add("perm","perm",`
User: An account with a name and a number (UID).
Group: Several users who share the same rights.
Owner: The user a file belongs to.
root: The administrator with number 0. Nothing is forbidden to root.
sudo: Runs one single command as root, after asking for your password.
Permission bits: Read, write and execute, for owner, group and everyone else.`,
fig("May Ben read this file?","report.txt: -rw-r----- ana finance",`
q 0,0 Ben wants to read | | b
o 1,0 Is Ben the owner? | the owner is ana | g
g 2,0 Is Ben in the group? | the group is finance | g
x 3,0 Everyone else | --- = nothing | r
yo 1,1 Use rw- | read and write | t
yg 2,1 Use r-- | read only | t
no 3,1 Permission denied | | r
q>o 1
o>g 2 no
g>x 3 no
o>yo 1 yes | t
g>yg 2 yes | t
x>no 3 | r
1. Linux asks one question at a time. First: are you the <b>owner</b>? Then only the first three letters count.
2. If not: are you in the <b>group</b>? Then the middle three count. Ben is in finance, so <code>r--</code> applies and reading is allowed.
3. If neither, the last three count. Here they're empty, so access is denied. The first match decides, even if a later one would allow more.`),
fig("Where do 640 and 755 come from?","Each letter is a number: r = 4, w = 2, x = 1",`
a 0,0:1 Owner: rw- | 4 + 2 + 0 = 6 | b
b 1,0:2 Group: r-- | 4 + 0 + 0 = 4 | t
c 2,0:3 Others: --- | 0 + 0 + 0 = 0 | r
s 3,0:4 chmod 640 | rw-r----- | a
p 0,1,2:5 755 = rwxr-xr-x | programs and folders | v
f 2,1,2:5 644 = rw-r--r-- | normal files | v
a>b 2
b>c 3
c>s 4
1. Owner: read (4) and write (2) make <b>6</b>.
2. Group: only read makes <b>4</b>.
3. Others: nothing makes <b>0</b>.
4. Together: <code>chmod 640 report.txt</code>.
5. Two numbers to know by heart: <b>755</b> for programs and folders, <b>644</b> for normal files. A folder needs <b>x</b>, or you can't enter it.`));
add("proc","proc",`
Process: A running program. Start a program twice and you have two processes.
PID: The number of a process.
Parent process: The process that started this one.
Signal: A short message to a process, such as "please stop".
Background: The program runs, and you can keep typing.
Load: How many processes want the processor at the same time.`,
fig("Program or process?","One recipe, three cakes",`
f 0,0 /usr/bin/python3 | a file on the disk | g
p1 1,0 PID 2101 | Ana's script, 40 MB | b
p2 2,0 PID 2102 | Ana's second script | b
p3 3,0 PID 2250 | web server, user www | t
t 1,1 SIGTERM (15) | please finish | a
k 2,1 SIGKILL (9) | gone at once | r
f>p1 1 start | g
t>p1 2
k>p2 3 | r
1. The <b>program</b> is a file that just lies there. When it starts, it becomes a <b>process</b> with a number and its own memory. The same file can run many times, for different users.
2. <code>kill 2101</code> sends SIGTERM: "please finish". The program can save its data first. Always try this one.
3. <code>kill -9 2102</code> sends SIGKILL. The kernel removes the process at once, and unsaved data is lost. Use it only as a last resort.`));
add("text","text",`
Standard input: Where a program reads from. Normally your keyboard.
Standard output: Where it writes results. Normally your screen.
Standard error: A second way out, only for error messages.
Pipe: The sign | sends one program's output into the next program.
Redirect: The sign > sends output into a file.
Regular expression: A pattern for searching text, such as "a line that starts with ERROR".`,
fig("Building a pipeline step by step","Which visitor sends the most requests?",`
a 0,0 access.log | 1,000,000 lines | g
b 1,0 cut | keep only the address | b
c 2,0 sort | same ones together | b
d 3,0 uniq -c | count each one | b
e 3,1 sort -rn | largest first | b
f 2,1 head -3 | only three lines | b
g 1,1 Your answer | 9120 198.51.100.7 | t
a>b 1
b>c 2
c>d 3
d>e 4
e>f 5
f>g 5
1. <code>cut -d' ' -f1 access.log</code> takes the first word of every line: the visitor's address.
2. <code>sort</code> puts equal lines next to each other. The next tool needs that.
3. <code>uniq -c</code> turns equal neighbours into one line with a count.
4. <code>sort -rn</code> sorts by number, largest first.
5. <code>head -3</code> keeps three lines. A million lines became an answer, and each tool did only one simple job. Build such a line piece by piece and look at the result each time.`));
add("svc","proc",`
Package: A program with everything it needs, ready to install.
Repository: The server where your system gets its packages.
Service: A program that runs in the background all the time, such as a web server. Also called a daemon.
systemd: The first process. It starts all services and watches them.
Unit file: A small text file that tells systemd how to run a service.
Journal: The place where systemd collects log messages.`,
fig("Start, enable, and what's the difference?","A web server over one day",`
i 0,0 dnf install nginx | files are on the disk | g
s 1,0 systemctl start | runs now | b
r 2,0 Machine restarts | at night | r
n 3,0 nginx is off | not enabled | x
e 1,1 systemctl enable | also after a restart | t
y 3,1 nginx is running | | t
i>s 1
s>r 2
r>n 2 | r
i>e 3 | t
e>y 3 | t
1. Installing puts the files on the disk. On Red Hat, Fedora and Amazon Linux, that's all. On Ubuntu and Debian, <code>apt install</code> also starts and enables nginx for you, so there you'd skip the trouble below.
2. <code>start</code> is only for <b>now</b>. After a restart, the service is off again. This is a classic cause of a broken Monday morning.
3. <code>enable</code> is for <b>every start from now on</b>. Both at once: <code>systemctl enable --now nginx</code>.`));
add("net","net",`
IP address: The number of a machine on the network, such as 10.0.5.21.
Port: The number of a program on that machine. Web 443, SSH 22.
DNS: Translates names such as example.com into IP addresses.
SSH: A safe way to type commands on another machine.
Key pair: Two files that belong together. The private one stays with you, the public one goes to the server.
Localhost: The machine itself, 127.0.0.1.`,
fig("Address and port","One server, four programs",`
u 0,1 Your laptop | 192.0.2.55 | b
f 1,1 Firewall | which ports are open? | r
a 2,0 sshd, port 22 | remote work | t
w 2,1 nginx, port 443 | website | t
d 2,2 PostgreSQL, port 5432 | listens only on 127.0.0.1 | g
u>f 1 to 203.0.113.10 : 443
f>w 2 | t
f>a 3 | t
f-d 4 | w
1. The <b>address</b> leads to the machine, like a street and house number. The <b>port</b> says which program, like the name on the bell.
2. The firewall lets 443 through, and nginx answers.
3. SSH on port 22 is also open, but only for administrators.
4. The database listens only on 127.0.0.1. That means: only programs on this same machine can reach it, whatever the firewall says. <code>ss -tlnp</code> shows you this list.`));
add("disk","disk",`
Disk: The device itself, such as /dev/nvme0n1.
Partition: One section of a disk.
File system: The order on the disk, with which files can be found. Common ones are ext4 and XFS.
Mount: Attach a file system to a folder, so you can use it.
Inode: A small entry with a file's owner, size and place on the disk.
LVM: A layer that lets you join disks and enlarge them later.`,
fig("Disk full? Find out who it was","df asks the file system, du counts files",`
a 0,0 df -h | which file system is full? | b
b 1,0 /var is 100% full | 50 of 50 GB | r
c 2,0 du -sh /var/* | which folder? | b
d 3,0 /var/log: 41 GB | found it | g
e 1,1 df -i | or no inodes left? | v
f 2,1 lsof +L1 | or deleted but still open? | v
g 3,1 Clean up, then limit | logrotate | t
a>b 1
b>c 2
c>d 2
d>g 3 | t
b>e 4 | v
b>f 5 | v
1. <code>df -h</code> shows each mounted file system and how full it is.
2. <code>du -sh</code> adds up the sizes of folders. Go down level by level until you find the big one.
3. Delete old logs, and set up <b>logrotate</b>, so it doesn't happen again.
4. There's space left, but you can't create files? Millions of tiny files have used up the <b>inodes</b>.
5. df says full, but du finds little? A deleted file is still held open by a running program. Restart that program.`));
add("script","sh",`
Script: A text file with commands, run one after another.
Shebang: The first line, #!/bin/bash. It says which program should read the script.
Variable: A name for a value. name=Ana, and later $name.
Exit code: 0 = success, 1 to 255 = some problem.
Cron: Runs commands at fixed times.
Loop: Repeats commands for every item in a list.`,
fig("A backup script, line by line","What the computer does, and where it stops",`
a 0,0 #!/bin/bash | read this with bash | x
b 1,0 set -euo pipefail | stop at the first error | r
c 2,0 day=$(date +%F) | day is 2026-12-18 | b
d 2,1 tar -czf "$day.tgz" docs | pack the folder | a
e 1,1 Did it work? | exit code 0? | g
f 0,1 echo "done" | | t
g 1,2 Stop here | no false "done" | r
a>b 1
b>c 2
c>d 3
d>e 4
e>f 4 yes | t
e>g 5 no | r
1. The first line chooses the reader. Make the file executable once: <code>chmod +x backup.sh</code>.
2. This line makes bash strict: stop on errors, on unknown variables, and on errors inside pipes.
3. <code>$( )</code> runs a command and puts its answer into the variable.
4. tar packs the folder. The <b>quotes</b> around the variable protect names with spaces.
5. Without line 2, the script would go on after an error and cheerfully say "done", with no backup at all.`));
add("kproc","mem",`
Virtual memory: Every process believes it has the whole memory for itself. The kernel translates.
Page: A block of 4 KB, the unit in which memory is managed.
Swap: Space on the disk for pages that don't fit in memory. Much slower.
Scheduler: The part of the kernel that decides who may use the processor next.
OOM killer: When memory runs out completely, the kernel ends a process to save the system.`,
fig("One processor, three programs","The scheduler gives each a few milliseconds",`
q 0,0 Ready queue | who is waiting? | g
s 1,0 Scheduler | who had the least time? | a
c 2,0 Processor | runs one of them | t
w 2,1 Waits for the disk | needs no processor | x
q>s 1
s>c 2 your turn
c>q 3 time is up | g
c>w 4 read a file
w>q 5 data is here | b
1. Programs that could run wait in a queue.
2. The scheduler picks the one that has had the least time so far.
3. After a few milliseconds, the next one gets its turn. It's so quick that everything seems to run at once.
4. A program that waits for the disk steps aside and costs no processor time.
5. When the data arrives, it joins the queue again. So a high <b>load</b> can mean two things: too much to calculate, or a slow disk.`));
add("kio","io",`
Page cache: Unused memory that keeps copies of files, so the second read is fast.
Dirty page: A change that's in memory but not on the disk yet.
Flush: Really writing to the disk. A program forces it with fsync.
Buffer: A waiting area for data on its way.
Tracing: Watching what a program or the kernel does, for example with strace.`,
fig("Why the second read is so fast","cat big.log, twice",`
p 0,0 cat big.log | 1 GB | b
k 1,0 Page cache | in memory | g
d 2,0 SSD | 2 GB per second | x
f 1,1 free -h | buff/cache: 1.0G | t
p>k 1 read
k>d 2 not here yet
d>k 2 | g
k>p 3 second time | t
k>f 4 | t
1. The program asks the kernel for the file.
2. The first time, the data comes from the disk and takes about half a second. The kernel keeps a copy.
3. The second time it comes from memory, many times faster.
4. That's why <code>free -h</code> shows little "free" memory on a healthy server. Look at <b>available</b>: the cache is given back at once when a program needs it.`));
ask("arch","You type <code>htop</code> and get \"command not found\". What does it mean?",["The computer is broken","The shell found no program with this name in the PATH folders","You're not allowed to run it","The file is empty"],1,"Check the spelling, or install the package.");
ask("fs","You are in /home/ana/docs and type <code>cd ../photos</code>. Where are you then?",["/photos","/home/ana/photos","/home/photos","/home/ana/docs/photos"],1,"Two dots go up to /home/ana, and then down into photos.");
ask("proc","A service runs after you start it, but is gone after a restart. What did you forget?",["chmod","systemctl enable","sudo","A faster disk"],1,"start is for now, enable is for every boot.");
