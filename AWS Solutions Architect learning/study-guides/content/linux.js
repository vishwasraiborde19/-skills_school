window.GUIDE={
id:"linux-guide",title:"Linux Visual Study Guide",brand:"Linux Study Kit",mark:"$_",
search:"A visual Linux course from beginner to expert. Learners watch step-by-step animations of files, permissions, pipes, the shell, processes, systemd, SSH, disks, scripts, SELinux, performance analysis, rescue of broken servers, namespaces and cgroups, hardening, memory, the scheduler, the page cache, strace and eBPF, try a chmod calculator and a pipeline playground, and take practice tests. Similar to an online Linux course or LFCS and RHCSA preparation.",
railTitle:"Linux modules",
conceptsTitle:"Linux commands and concepts A–Z",
conceptsLede:"Every command and idea from the modules, with a real example. Search by what you want to do (for example <b>find big files</b> or <b>open ports</b>).",
practiceTitle:"Linux practice test",
practiceLede:"Scenario questions in the style of LFCS, RHCSA and DevOps interviews. Each one has an explanation.",
domains:{arch:"Boot & architecture",fs:"Files & permissions",proc:"Processes & services",text:"Shell, text & scripting",net:"Networking & storage"},
modules:[
{id:"overview",title:"Linux, the operating system of the cloud",short:"Overview",
lede:"Almost every server, container and cloud VM you will touch runs Linux. This guide teaches it the visual way: how the pieces fit, what happens when you type a command, and the 20% of commands you will use 80% of the time.",
blocks:[
{facts:[["96%+","of the top 1M web servers run Linux"],["~100%","of containers use a Linux kernel"],["9","modules, each with diagrams and a quick check"],["40","practice questions with explanations"]]},
{h:"How to think about Linux",p:"These ideas unlock almost everything else."},
{decoder:[["Everything is a file","Disks, terminals, processes (/proc) and devices (/dev) all look like files, so the same tools work on all of them."],["Small tools, joined by pipes","Each command does one job. You build bigger jobs by piping the output of one into the next."],["The kernel is the boss","Programs never touch hardware directly. They ask the kernel through system calls."],["Users and permissions decide everything","Every file and process has an owner. Most \"it doesn't work\" problems are permission problems."],["Text is the interface","Config files, logs and command output are plain text, so you can read, search and edit them anywhere."],["Exit code 0 means success","Every command returns a number. Scripts use it to decide what to do next."]]},
{h:"Your route through the guide"},
{roadmap:true},
{cards:[{h:"Week 1",c:"accent",li:["Modules 1–5: start from zero, architecture, files, permissions, pipes","Practise navigation daily in a real shell"]},{h:"Week 2",c:"teal",li:["Modules 6–8: the shell, processes, services","Rebuild the pipeline playground examples yourself"]},{h:"Week 3",c:"blue",li:["Modules 9–12: networking, storage, scripting","Take the practice test until you score 80%+"]},{h:"Get a sandbox",c:"violet",li:["WSL on Windows, a free-tier cloud VM, or Docker: <code>docker run -it ubuntu bash</code>","Break things there, not in production"]}]}
]},

{id:"arch",title:"How Linux is put together",short:"Architecture & boot",blurb:"Kernel, shell, system calls and the boot sequence.",
lede:"Linux is a kernel plus thousands of small programs. Understanding the layers tells you where a problem lives, and the boot sequence tells you where to look when a machine won't start.",
tags:["kernel","system calls","GRUB","systemd"],
analogy:{icon:"🏢",t:"Think of a hotel",p:"Guests (your programs) never walk into the kitchen or the boiler room (the hardware). They ask the front desk (the kernel) through a fixed list of requests (system calls). The shell is the concierge you talk to."},
blocks:[
{fig:{t:"The layers: from your command to the hardware",sub:"Follow one ls command down the stack",steps:["You type <code>ls -l</code> in a terminal. The shell (bash or zsh) parses it and finds the program /usr/bin/ls.","The shell asks the kernel to start a new process: fork() makes a copy, exec() loads ls into it.","ls calls C library functions, which turn into system calls such as openat() and getdents64() to read the directory.","The kernel checks permissions, then the filesystem and disk drivers read the data from hardware.","Results travel back up. ls formats them and writes to stdout, which the terminal shows you."],
svg:S=>S.svg(820,360,
S.zone(20,20,560,92,"User space","zn-teal")+
S.box(40,40,120,56,"You","terminal","node-ghost","1")+
S.box(200,40,130,56,"Shell","bash / zsh","node-acc","1 2")+
S.box(370,40,190,56,"Program: ls","+ glibc library","node-blue","3 5")+
S.zone(20,150,560,92,"Kernel space","zn-vio")+
S.box(40,170,160,56,"System call API","openat, read, fork…","node-vio","2 3")+
S.box(220,170,160,56,"Scheduler, memory,\nVFS, security","","node","4")+
S.box(400,170,160,56,"Device drivers","disk, network, GPU","node","4")+
S.zone(20,278,560,68,"Hardware","zn-gray")+
S.box(40,290,520,44,"CPU · RAM · disk · network card","","node-ghost","4")+
S.line([[160,68],[198,68]],"flow","1")+S.line([[330,68],[368,68]],"flow","2")+
S.line("M465,96 C465,130 120,130 120,168","flow","3")+S.line([[300,226],[300,288]],"flow","4")+
S.line("M480,168 C520,130 540,120 540,98","flow flow-teal","5")+
S.lab(265,130,"system call",3,3)+S.lab(540,132,"results",5,5)+
S.box(620,40,180,300,"","","node","")+
S.txt(710,66,"Where things live","t-m")+
S.txt(632,94,"/boot  kernel image","t-xs t-mono","start")+S.txt(632,116,"/proc  live kernel data","t-xs t-mono","start")+S.txt(632,138,"/sys   device tree","t-xs t-mono","start")+S.txt(632,160,"/dev   device files","t-xs t-mono","start")+S.txt(632,182,"/bin   programs","t-xs t-mono","start")+S.txt(632,204,"/lib   libraries","t-xs t-mono","start")+S.txt(632,226,"/etc   configuration","t-xs t-mono","start")+S.txt(632,248,"/var   logs, data","t-xs t-mono","start")+S.txt(632,270,"/home  your files","t-xs t-mono","start")+
S.txt(710,306,"uname -r shows","t-xs t-mut")+S.txt(710,322,"the kernel version","t-xs t-mut")+
S.pk("M260,68 L370,68",1.6,"pkt","2")+S.pk("M300,226 L300,288",1.4,"pkt","4"),
"Linux layers: user space with shell and programs, kernel space with system calls, scheduler and drivers, then hardware"),
cap:"<b>Why it matters:</b> \"Permission denied\" comes from the kernel's security checks. \"Command not found\" comes from the shell. \"No space left on device\" comes from the filesystem. Knowing the layer tells you which tool to use."}},
{fig:{t:"The boot sequence",sub:"What happens between power-on and the login prompt",steps:["Firmware (UEFI, or BIOS on old machines) tests the hardware and finds a bootable disk.","The bootloader (GRUB) shows the menu and loads the kernel and the initramfs into memory. Kernel options live in /etc/default/grub.","The kernel starts, detects hardware and mounts the initramfs, a tiny temporary root filesystem with the drivers needed to reach the real disk.","The kernel mounts the real root filesystem and starts PID 1: systemd.","systemd starts services in parallel to reach the default target, for example multi-user.target (servers) or graphical.target (desktops).","A login prompt or SSH is ready. Read this whole story later with <code>journalctl -b</code>."],
svg:S=>{let o="";const xs=[20,155,290,425,560,695],T=[["Firmware","UEFI / BIOS"],["GRUB","bootloader"],["Kernel","+ initramfs"],["Root FS","mount /"],["systemd","PID 1 → targets"],["Login","shell / SSH"]],C=["node","node-gold","node-vio","node-teal","node-acc","node-blue"];
T.forEach((t,i)=>{o+=S.box(xs[i],60,110,64,t[0],t[1],C[i],String(i+1));if(i<5)o+=S.line([[xs[i]+110,92],[xs[i+1]-2,92]],"flow",String(i+2));o+=S.num(xs[i]+12,58,i+1,String(i+1));});
o+=S.zone(20,170,785,110,"systemd starts units in parallel","zn-acc","5");
["network.service","sshd.service","nginx.service","cron.service","docker.service"].forEach((u,i)=>{o+=S.box(40+i*152,200,140,40,u,"","node","5");});
o+=S.line("M615,124 C615,150 420,150 420,168","flow flow-teal","5");
o+=S.txt(412,312,"Stuck at boot? Firmware → check disk order · GRUB → kernel options · initramfs → missing driver · systemd → systemctl --failed","t-xs t-mut");
return S.svg(820,330,o,"Boot sequence: firmware, GRUB, kernel and initramfs, root filesystem, systemd, login");}}},
{cards:[{h:"Kernel",c:"violet",p:"The core program that manages CPU time, memory, files, devices and security. One kernel, many distributions."},{h:"Distribution",c:"accent",p:"Kernel + package manager + tools. Ubuntu/Debian use apt and .deb. RHEL/Fedora/Amazon Linux use dnf and .rpm. Alpine (tiny, for containers) uses apk."},{h:"Shell",c:"teal",p:"The program that reads your commands. bash is the default on most servers. sh is the minimal POSIX shell scripts should target for portability."},{h:"System call",c:"blue",p:"The only door from a program into the kernel: open, read, write, fork, execve, kill… Watch them live with <code>strace</code>."}]},
{code:{t:"Find out what you're running on",lang:"bash",src:"$ uname -a                 # kernel version and architecture\n$ cat /etc/os-release     # which distribution and version\n$ hostnamectl             # hostname, OS, kernel, virtualization\n$ uptime                  # time since boot + load averages\n$ systemctl get-default   # the target systemd boots into\n$ journalctl -b -p err    # errors from the current boot"}},
],
remember:["Programs reach hardware only through system calls into the kernel.","Boot order: firmware → GRUB → kernel + initramfs → root filesystem → systemd (PID 1) → targets.","Ubuntu/Debian = apt + .deb. RHEL/Fedora/Amazon Linux = dnf/yum + .rpm."],
traps:["Linux is the kernel only. \"Ubuntu\" is a distribution built around it.","initramfs is temporary. Edits inside it are lost at the next boot unless you rebuild it."],
qc:[{q:"A server hangs during boot before any systemd messages appear. Which stage is the most likely culprit?",o:["A failing nginx.service","GRUB, the kernel, or the initramfs","The user's .bashrc","A cron job"],a:1,e:"systemd starts after the kernel mounts the root filesystem. If you never reach systemd, the problem is earlier: bootloader configuration, kernel options or a missing driver in the initramfs."},{q:"Which process always has PID 1 on a modern distribution?",o:["bash","sshd","systemd","the kernel"],a:2,e:"The kernel starts one user-space process, init. On almost all modern distributions that is systemd, which then starts everything else."}]},

{id:"fs",title:"The filesystem: one tree to rule them all",short:"Files & navigation",blurb:"The directory tree, paths, inodes and links.",
lede:"There are no drive letters. Every disk, USB stick and network share is attached (mounted) somewhere inside a single tree that starts at <code>/</code>.",
tags:["FHS","paths","inodes","links"],
analogy:{icon:"🌳",t:"Think of a library catalogue",p:"The tree of directories is the catalogue. The inode is the catalogue card that says where the book's pages actually sit on the shelf. A filename is just a label pointing at a card, which is why one book can have two labels (hard links)."},
blocks:[
{fig:{t:"The standard directory tree",sub:"Where to look for what (Filesystem Hierarchy Standard)",svg:S=>{let o=S.box(360,16,100,40,"/","root","node-acc",null,{mono:true});
const d=[["/etc","config files","node-gold"],["/var","logs, caches","node-blue"],["/home","users' files","node-teal"],["/usr","programs","node-vio"],["/tmp","temporary","node"],["/proc","live processes","node-red"],["/dev","devices","node"],["/opt","3rd-party apps","node"]];
d.forEach((x,i)=>{const X=12+i*101;o+=S.line(`M410,56 C410,80 ${X+46},80 ${X+46},104`,"wire",null,true);o+=S.box(X,106,92,52,x[0],x[1],x[2],null,{mono:true});});
const kids=[[0,["/etc/ssh/","/etc/fstab","/etc/passwd"]],[1,["/var/log/syslog","/var/log/nginx/","/var/lib/docker/"]],[2,["/home/ana/","/home/ana/.ssh/","/root (admin)"]],[3,["/usr/bin","/usr/lib","/usr/local/bin"]]];
kids.forEach(([i,ks])=>{const X=12+i*101;ks.forEach((k,j)=>{o+=S.txt(X+4,184+j*20,k,"t-xs t-mono","start");});});
o+=S.txt(620,190,"/proc/cpuinfo · /proc/meminfo","t-xs t-mono t-mut");o+=S.txt(620,210,"/dev/sda · /dev/null · /dev/tty","t-xs t-mono t-mut");
o+=S.txt(410,256,"Absolute path starts at / → /var/log/syslog     Relative path starts where you are → ../log/syslog     ~ means your home directory","t-xs t-mut");
return S.svg(830,270,o,"The Linux directory tree with /etc, /var, /home, /usr, /tmp, /proc, /dev and /opt");}}},
{fig:{t:"Hard links vs symbolic links",sub:"Two names for one file, or a signpost to a name",steps:["A file's data lives in blocks on disk. Its inode stores the size, owner, permissions and where the blocks are. The directory entry report.txt points to inode 1042.","A hard link (<code>ln report.txt copy.txt</code>) is a second name pointing to the same inode. The link count becomes 2. Delete one name and the data survives.","A symbolic link (<code>ln -s report.txt latest</code>) is a tiny file of its own that stores a path. It can cross filesystems and point at directories.","Delete or move report.txt and the symlink breaks (it dangles), while the hard link still works because it points at the inode, not the name."],
svg:S=>S.svg(820,290,
S.box(30,40,150,46,"report.txt","directory entry","node-teal","1 2 4")+
S.box(30,120,150,46,"copy.txt","hard link","node-blue","2 4")+
S.box(30,210,150,46,"latest →","symlink: \"report.txt\"","node-gold","3 4")+
S.box(330,70,170,80,"inode 1042","owner, mode, size,\nlink count: 2","node-vio","1 2 4")+
S.box(600,70,190,80,"Data blocks","the bytes of the file","node","1")+
S.line("M180,63 C250,63 260,100 328,100","flow","1")+S.line("M180,143 C250,143 260,120 328,120","flow flow-blue","2")+
S.line("M30,233 C2,205 2,90 28,66","flow flow-gold","3")+
S.line([[500,110],[598,110]],"flow","1")+
S.lab(255,82,"points to",1)+S.lab(255,150,"same inode",2)+S.lab(92,190,"points to the NAME",3)+
S.raw(S.txt(420,236,"rm report.txt → copy.txt still works, latest becomes a broken link","t-s t-red"),"4")+
S.raw(S.txt(420,262,"ls -li shows inode numbers and link counts","t-xs t-mut"),"4"),
"Hard links point to the same inode, symbolic links point to a path name")}},
{code:{t:"Moving around and finding things",lang:"bash",src:"$ pwd                          # where am I?\n$ cd /var/log && ls -lah       # long listing, hidden files, human sizes\n$ cd -                         # back to the previous directory\n$ tree -L 2 /etc/nginx         # draw the tree, two levels deep\n$ find / -name '*.conf' -mtime -1 2>/dev/null   # .conf files changed in the last day\n$ find . -type f -size +100M   # files bigger than 100 MB\n$ du -sh * | sort -h           # what's using space here?\n$ cp -a src/ backup/           # copy, keeping permissions and times\n$ mv old.txt new.txt           # rename\n$ rm -ri tmp/                  # delete, asking first (there is no recycle bin!)"}},
{cards:[{h:"Viewing files",c:"teal",li:["<code>cat</code> whole file","<code>less</code> scroll (q quits, / searches)","<code>head -n 20</code> / <code>tail -n 20</code>","<code>tail -f</code> follow a growing log"]},{h:"Wildcards (globs)",c:"accent",li:["<code>*</code> anything, <code>?</code> one character","<code>[abc]</code> one of a set","<code>{jpg,png}</code> brace expansion","The shell expands them before the command runs"]},{h:"Hidden files",c:"violet",p:"Names starting with a dot (.bashrc, .ssh) are hidden from <code>ls</code>. Use <code>ls -a</code> to see them."}]}
],
remember:["One tree from /. Disks are mounted into it, never given letters.","Config in /etc, logs in /var/log, programs in /usr/bin, your files in /home/you.","Hard link = same inode (same filesystem only). Symlink = a pointer to a path (can dangle)."],
traps:["<code>rm</code> has no undo. <code>rm -rf /some/path /</code> with a stray space deletes everything.","Paths are case-sensitive: Report.txt and report.txt are different files."],
qc:[{q:"You delete the original file that a symbolic link points to. What happens to the link?",o:["It still shows the data","It becomes a broken (dangling) link","It is deleted automatically","It turns into a hard link"],a:1,e:"A symlink only stores a path. With nothing at that path any more, the link dangles. A hard link would keep working because it points at the inode."},{q:"Where would you expect to find the SSH server's configuration?",o:["/var/ssh","/home/ssh","/etc/ssh/sshd_config","/usr/ssh.conf"],a:2,e:"System-wide configuration lives under /etc. The SSH daemon reads /etc/ssh/sshd_config."}]},

{id:"perm",title:"Users, groups and permissions",short:"Permissions",blurb:"rwx, chmod, chown, sudo and special bits.",
lede:"Every file has an owner, a group and three sets of permissions. Reading <code>-rwxr-x---</code> fluently will solve half the problems you meet on a server.",
tags:["rwx","chmod","chown","sudo","umask"],
analogy:{icon:"🔑",t:"Think of an office building",p:"The owner has their own key, the team (group) shares a key, and everyone else (others) gets a visitor badge. Each key can allow reading, writing or entering (execute). Root is the building manager with a master key."},
blocks:[
{fig:{t:"Reading a permission string",sub:"ls -l output, decoded",steps:["The first character is the file type: - regular file, d directory, l symlink.","The next three are the owner's permissions (here rwx = read, write, execute).","The middle three are the group's (r-x = read and execute, no write).","The last three are for everyone else (--- = nothing).","Each triplet is also a number: r=4, w=2, x=1. So rwx r-x --- is 750."],
svg:S=>{let o="";const ch=["-","r","w","x","r","-","x","-","-","-"],cls=["node-gold","node-acc","node-acc","node-acc","node-teal","node-teal","node-teal","node-blue","node-blue","node-blue"],st=["1","2","2","2","3","3","3","4","4","4"];
ch.forEach((c,i)=>{o+=S.box(40+i*52,40,44,52,c,"",cls[i],st[i]+" 5",{mono:true});});
o+=S.raw(S.txt(62,118,"type","t-xs t-mut"),"1")+S.raw(S.txt(192,118,"owner (u)","t-s"),"2")+S.raw(S.txt(348,118,"group (g)","t-s"),"3")+S.raw(S.txt(504,118,"others (o)","t-s"),"4");
o+=S.raw(S.txt(192,160,"4+2+1 = 7","t-m t-acc")+S.txt(348,160,"4+0+1 = 5","t-m t-teal")+S.txt(504,160,"0+0+0 = 0","t-m t-blue"),"5");
o+=S.raw(S.txt(348,196,"chmod 750 deploy.sh","t-l t-mono"),"5");
o+=S.box(600,30,200,170,"","","node","");
o+=S.txt(700,56,"On a directory","t-m")+S.txt(612,84,"r = list the names inside","t-xs","start")+S.txt(612,106,"w = create / delete inside","t-xs","start")+S.txt(612,128,"x = enter it (cd), reach","t-xs","start")+S.txt(624,144,"files by name","t-xs","start")+S.txt(700,176,"Need x on every parent dir!","t-xs t-red");
o+=S.txt(300,232,"-rwxr-x---  1  ana  devops  4.2K  deploy.sh","t-m t-mono");
o+=S.txt(300,254,"perms     links owner group  size  name","t-xs t-mut t-mono");
return S.svg(820,270,o,"Permission string rwxr-x--- broken into type, owner, group and others, equal to octal 750");}}},
{widget:{t:"chmod calculator",sub:"Tick the boxes or type a number. See the symbolic and octal forms update.",
html:`<div class="tbl-wrap"><table style="min-width:420px"><thead><tr><th></th><th>Read (4)</th><th>Write (2)</th><th>Execute (1)</th><th>Digit</th></tr></thead><tbody id="cmRows"></tbody></table></div><div class="wg-row"><label for="cmOct">Octal</label><input id="cmOct" type="text" inputmode="numeric" maxlength="4" value="644" style="width:90px"><span class="pill info" id="cmSym">-rw-r--r--</span></div><div class="out" id="cmOut"></div>`,
init(root,{$,$$}){const who=["Owner (u)","Group (g)","Others (o)"],state=[6,4,4];
const draw=()=>{$("#cmRows",root).innerHTML=who.map((w,i)=>`<tr><td><b>${w}</b></td>${[4,2,1].map(b=>`<td><input type="checkbox" data-i="${i}" data-b="${b}" ${state[i]&b?"checked":""} aria-label="${w} ${b===4?"read":b===2?"write":"execute"}" style="width:20px;height:20px;accent-color:var(--accent)"></td>`).join("")}<td class="mono"><b>${state[i]}</b></td></tr>`).join("");
const sym=state.map(v=>(v&4?"r":"-")+(v&2?"w":"-")+(v&1?"x":"-")).join("");$("#cmSym",root).textContent="-"+sym;$("#cmOct",root).value=state.join("");
const tips={"644":"Typical for normal files: you edit, everyone reads.","600":"Private file, such as an SSH private key (ssh refuses keys that others can read).","755":"Typical for scripts, programs and directories.","700":"Private directory or script, such as ~/.ssh.","777":"Everyone can change it. Almost always a mistake and a security risk.","400":"Read-only even for you, such as a .pem key for EC2.","750":"Owner full access, group can run it, others locked out."};
$("#cmOut",root).innerHTML=`<code>chmod ${state.join("")} file</code> is the same as <code>chmod u=${sym.slice(0,3).replace(/-/g,"")},g=${sym.slice(3,6).replace(/-/g,"")},o=${sym.slice(6).replace(/-/g,"")} file</code><br>${tips[state.join("")]||"Tip: try 644, 755, 600, 700 or 777."}`;
$$("input[type=checkbox]",root).forEach(c=>c.addEventListener("change",()=>{const i=+c.dataset.i,b=+c.dataset.b;state[i]=c.checked?state[i]|b:state[i]&~b;draw();}));};
$("#cmOct",root).addEventListener("input",e=>{const v=e.target.value.replace(/[^0-7]/g,"").slice(-3);if(v.length===3){v.split("").forEach((d,i)=>state[i]=+d);draw();}});draw();}}},
{code:{t:"Users, ownership and permissions in practice",lang:"bash",src:"$ id                              # my user, my groups\n$ sudo useradd -m -s /bin/bash ana  # create a user with a home directory\n$ sudo usermod -aG docker ana       # add to a group (-a = append!)\n$ sudo chown ana:devops deploy.sh   # change owner and group\n$ chmod u+x deploy.sh               # add execute for the owner\n$ chmod -R g+w /srv/shared          # recursive: group can write\n$ umask                             # default mask, e.g. 0022 → new files 644\n$ sudo -l                           # what am I allowed to run as root?\n$ sudo visudo                       # edit sudo rules safely"}},
{cards:[{h:"Special bits",c:"red",li:["<b>setuid (4xxx)</b>: runs as the file's owner. That's how passwd edits /etc/shadow","<b>setgid (2xxx)</b> on a dir: new files inherit the group","<b>sticky (1xxx)</b> on /tmp: only the owner can delete their files"]},{h:"Where accounts live",c:"gold",li:["/etc/passwd: users (no passwords!)","/etc/shadow: password hashes, root-only","/etc/group: groups and members","/etc/sudoers: who may use sudo"]},{h:"root and sudo",c:"accent",p:"root (UID 0) bypasses permission checks. Work as a normal user and prefix single commands with sudo, so actions are logged and mistakes are smaller."}]}
],
remember:["r=4, w=2, x=1. Add them per triplet: rwxr-xr-x = 755, rw-r--r-- = 644.","To open a file you need x on every directory in its path.","<code>usermod -aG</code>: without -a you replace all of the user's groups."],
traps:["Fixing \"permission denied\" with <code>chmod 777</code>. Find the right owner or group instead.","Group changes apply at the next login. Run <code>newgrp docker</code> or log out and in."],
qc:[{q:"Which command makes a script runnable by its owner and readable by everyone, but writable only by the owner?",o:["chmod 777 run.sh","chmod 755 run.sh","chmod 644 run.sh","chmod 700 run.sh"],a:1,e:"755 = rwx for the owner, r-x for group and others. 644 has no execute bit, 700 hides it from everyone else, 777 lets anyone change it."},{q:"ssh refuses your private key with \"permissions are too open\". What fixes it?",o:["chmod 600 ~/.ssh/id_ed25519","chmod 777 ~/.ssh/id_ed25519","chown root the key","Move it to /tmp"],a:0,e:"SSH requires private keys to be readable only by you. 600 (or 400) does that."}]},

{id:"proc",title:"Processes, signals and jobs",short:"Processes",blurb:"fork/exec, PIDs, states, signals and priorities.",
lede:"Every running program is a process with a number (PID), a parent, an owner and a state. Learning to find, inspect and stop processes is daily work.",
tags:["ps","top","kill","signals","nice"],
analogy:{icon:"🍳",t:"Think of a restaurant kitchen",p:"Each order is a process. The head chef (the scheduler) gives each cook a few milliseconds at the stove in turn. Signals are the shouts across the kitchen: \"stop\", \"start again\", \"reload the menu\"."},
blocks:[
{fig:{t:"The life of a process",sub:"From fork to exit",steps:["A parent (here bash, PID 1200) calls fork(). The kernel makes a near-identical child with a new PID (1201).","The child calls exec() to replace itself with the new program, for example python app.py.","The process runs, waits for I/O (sleeping) or is runnable, and the scheduler shares CPU time between all runnable processes.","It finishes and calls exit(code). Until the parent reads that code with wait(), it is a zombie (state Z), which uses no memory, just a table entry.","If the parent dies first, the orphan is adopted by PID 1 (systemd), which cleans it up."],
svg:S=>S.svg(820,300,
S.box(20,110,130,60,"bash","PID 1200 · parent","node","1")+
S.box(210,40,140,60,"fork()","copy → PID 1201","node-gold","1")+
S.box(410,40,150,60,"exec()","becomes python app.py","node-acc","2")+
S.zone(400,130,250,110,"States (ps STAT column)","zn-blue","3")+
S.box(415,150,70,36,"R","running","node-teal","3")+S.box(495,150,70,36,"S","sleeping","node","3")+S.box(575,150,64,36,"D","disk wait","node","3")+S.box(415,194,70,36,"T","stopped","node","3")+S.box(495,194,144,36,"Z","zombie: exit, not reaped","node-red","4")+
S.box(680,40,120,60,"exit(0)","return code","node-vio","4")+
S.box(680,200,120,60,"systemd","PID 1 adopts orphans","node-blue","5")+
S.line("M150,130 C180,130 180,70 208,70","flow","1")+S.line([[350,70],[408,70]],"flow","2")+S.line("M485,100 L485,128","flow flow-teal","3")+S.line([[560,70],[678,70]],"flow flow-vio","4")+
S.line("M150,150 C300,280 600,280 678,240","flow flow-blue","5")+S.lab(400,262,"parent died → reparented",5)+
S.lab(180,96,"",1,1)+S.lab(380,56,"",2,2)+S.lab(620,56,"wait() reaps it",4,4),
"Process lifecycle: fork, exec, run states, exit and zombie, adoption by systemd")}},
{table:{head:["Signal","Number","What it means","How you send it"],rows:[["SIGTERM","15","Please shut down cleanly (default for kill)","<code>kill 1201</code>"],["SIGKILL","9","Die now. Cannot be caught or ignored, so no cleanup","<code>kill -9 1201</code>"],["SIGINT","2","Interrupt from the keyboard","Ctrl+C"],["SIGHUP","1","Terminal closed. Many daemons reload config on it","<code>kill -HUP $(pidof nginx)</code>"],["SIGSTOP / SIGCONT","19 / 18","Pause / resume","Ctrl+Z, then <code>fg</code> or <code>bg</code>"]]}},
{code:{t:"Find it, inspect it, stop it",lang:"bash",src:"$ ps aux --sort=-%mem | head     # top memory users\n$ ps -ef --forest                # process tree with parents\n$ pgrep -a python                # PIDs + command lines matching python\n$ top                            # live view (press P cpu, M memory, q quit)\n$ kill 4321                      # polite stop (SIGTERM)\n$ kill -9 4321                   # last resort (SIGKILL)\n$ pkill -f 'node server.js'      # kill by matching the command line\n$ nice -n 10 ./backup.sh         # start with lower priority\n$ renice +5 -p 4321              # lower priority of a running process\n$ long_task &                    # run in the background\n$ jobs; fg %1                    # list jobs, bring job 1 back\n$ nohup ./worker.sh > out.log 2>&1 &   # keep running after logout"}},
],
remember:["Try SIGTERM first; SIGKILL skips cleanup (temp files, open connections).","Zombies are already dead: fix or restart the parent that isn't calling wait().","Load average = processes running or waiting. Compare it with the number of CPUs (<code>nproc</code>)."],
traps:["<code>kill -9</code> on a database can corrupt in-flight work. Use the service manager to stop it.","Background jobs started with & die when you close the terminal unless you use nohup, tmux or a systemd service."],
qc:[{q:"A process ignores <code>kill 4321</code>. What is the correct next step?",o:["kill -9 4321","reboot the server","kill -HUP 4321","delete its binary"],a:0,e:"Plain kill sends SIGTERM, which a program may catch or ignore. SIGKILL (-9) cannot be caught, so the kernel ends it."},{q:"<code>ps</code> shows many processes in state Z. What are they?",o:["Processes stuck on disk I/O","Zombies: finished processes whose parent hasn't collected their exit code","Sleeping processes","Kernel threads"],a:1,e:"Z means zombie. They use no CPU or memory, but a parent that never calls wait() leaks entries in the process table."}]},

{id:"text",title:"Streams, pipes and text tools",short:"Pipes & text",blurb:"stdin/stdout/stderr, redirection, grep, sed, awk.",
lede:"The real power of Linux is combining small tools. Learn three streams, four redirections and six text tools and you can answer almost any question about a log file in one line.",
tags:["pipes","redirection","grep","awk","sed"],
analogy:{icon:"🏭",t:"Think of a factory assembly line",p:"Each tool is one station. Raw material (text) flows in from the left on a conveyor belt (the pipe), each station does one small job, and the finished product comes out at the end."},
blocks:[
{fig:{t:"Every process has three streams",sub:"And a pipe connects one process's stdout to the next one's stdin",steps:["Every process starts with three open streams: 0 stdin (input), 1 stdout (normal output) and 2 stderr (errors).","A pipe <code>|</code> connects the stdout of the left command to the stdin of the right command. Both run at the same time.","<code>&gt;</code> sends stdout to a file (overwrite), <code>&gt;&gt;</code> appends.","<code>2&gt;</code> redirects only the errors. <code>2&gt;&amp;1</code> sends errors to wherever stdout is going. <code>/dev/null</code> throws output away."],
svg:S=>S.svg(820,300,
S.box(20,90,120,60,"keyboard\nor file","","node-ghost","1")+
S.box(200,70,150,100,"grep ERROR","process 1","node-acc","1 2")+
S.box(460,70,150,100,"sort | uniq -c","process 2","node-blue","2")+
S.box(670,40,130,50,"terminal","","node-ghost","1")+
S.box(670,130,130,50,"report.txt","> or >>","node-teal","3")+
S.box(380,220,150,50,"errors.log","2> errors.log","node-red","4")+
S.box(600,220,190,50,"/dev/null","the black hole","node","4")+
S.line([[140,120],[198,120]],"flow","1")+S.lab(170,106,"0 stdin",1)+
S.line([[350,110],[458,110]],"flow","2")+S.lab(404,96,"| pipe",2,2)+
S.line("M610,100 C640,100 640,65 668,65","flow flow-teal","1")+S.lab(640,52,"1 stdout",1)+
S.line("M610,140 C640,140 640,155 668,155","flow flow-teal","3")+S.lab(640,180,"> file",3,3)+
S.line("M275,170 C275,245 320,245 378,245","flow flow-red","4")+S.lab(300,204,"2 stderr",4,4)+
S.line("M535,170 C560,210 600,230 600,240","wire","4")+
S.pk("M140,120 L198,120",1.2,"pkt","1")+S.pk("M350,110 L458,110",1.4,"pkt","2"),
"Standard input, output and error, with a pipe connecting two processes and redirections to files")}},
{widget:{t:"Pipeline playground",sub:"A real web-server access log. Add stages one at a time and watch the data shrink to an answer.",
html:`<div class="wg-row" id="ppBtns"></div><div class="term" id="ppCmd"></div><div class="term" id="ppOut" style="max-height:260px;overflow:auto"></div><div class="wg-row"><button class="btn ghost" type="button" id="ppUndo">Remove last stage</button><button class="btn ghost" type="button" id="ppReset">Reset</button><span class="small muted" id="ppN"></span></div>`,
init(root,{$,$$,esc}){
const ips=["203.0.113.9","198.51.100.4","192.0.2.77","203.0.113.9","198.51.100.23","203.0.113.9","192.0.2.77","198.51.100.4"],paths=["/","/login","/api/orders","/api/orders","/img/logo.png","/checkout","/api/cart","/login"],codes=[200,200,500,200,304,502,200,401,500,200];
const LOG=[];for(let i=0;i<24;i++){const ip=ips[(i*5+i%3)%ips.length],p=paths[(i*3+1)%paths.length],c=codes[(i*7)%codes.length];LOG.push(`${ip} - - [17/Dec/2026:10:${String(10+i).padStart(2,"0")}:0${i%10}] "GET ${p} HTTP/1.1" ${c} ${300+i*37}`);}
const ST=[["grep ' 500 '",a=>a.filter(l=>l.includes(" 500 ")),"only server errors"],["grep -v ' 200 '",a=>a.filter(l=>!l.includes(" 200 ")),"drop the successful requests"],["awk '{print $1}'",a=>a.map(l=>l.split(" ")[0]),"keep column 1 (the IP)"],["awk '{print $7}'",a=>a.map(l=>l.split(" ")[6]),"keep column 7 (the path)"],["awk '{print $9}'",a=>a.map(l=>l.split(" ")[8]),"keep column 9 (status code)"],["sort",a=>a.slice().sort(),"sort lines so duplicates sit together"],["uniq -c",a=>{const o=[];a.forEach(l=>{const t=o[o.length-1];if(t&&t[1]===l)t[0]++;else o.push([1,l]);});return o.map(([n,l])=>String(n).padStart(7)+" "+l);},"count adjacent duplicates"],["sort -nr",a=>a.slice().sort((x,y)=>parseFloat(y)-parseFloat(x)),"sort numbers, biggest first"],["head -3",a=>a.slice(0,3),"keep the first 3 lines"],["wc -l",a=>[String(a.length)],"count lines"]];
let pipe=[];
const draw=()=>{let d=LOG.slice();pipe.forEach(i=>d=ST[i][1](d));
$("#ppCmd",root).innerHTML=`<span class="k">$</span> cat access.log${pipe.map(i=>` <span class="y">|</span> ${esc(ST[i][0])}`).join("")}`;
$("#ppOut",root).textContent=d.join("\n")||"(no lines)";$("#ppN",root).textContent=`${d.length} line${d.length===1?"":"s"} out`;
$("#ppBtns",root).innerHTML=ST.map((s,i)=>`<button class="btn ghost" type="button" data-i="${i}" title="${esc(s[2])}"><code>${esc(s[0])}</code></button>`).join("");
$$("#ppBtns button",root).forEach(b=>b.addEventListener("click",()=>{pipe.push(+b.dataset.i);draw();}));};
$("#ppUndo",root).addEventListener("click",()=>{pipe.pop();draw();});$("#ppReset",root).addEventListener("click",()=>{pipe=[];draw();});draw();}}},
{cards:[{h:"Try these recipes in the playground",c:"accent",li:["Which IPs cause 500 errors, most first? <code>grep ' 500 '</code> → <code>awk $1</code> → <code>sort</code> → <code>uniq -c</code> → <code>sort -nr</code>","How many requests failed? <code>grep -v ' 200 '</code> → <code>wc -l</code>","Top 3 paths: <code>awk $7</code> → <code>sort</code> → <code>uniq -c</code> → <code>sort -nr</code> → <code>head -3</code>"]},{h:"sed: stream editor",c:"teal",li:["<code>sed 's/old/new/g' f</code> replace on every line","<code>sed -i.bak 's/8080/9090/' app.conf</code> edit in place, keep a backup","<code>sed -n '10,20p' f</code> print lines 10–20"]},{h:"More essentials",c:"violet",li:["<code>cut -d: -f1 /etc/passwd</code> fields by delimiter","<code>tr a-z A-Z</code> translate characters","<code>tee out.txt</code> save and pass through","<code>xargs</code> turn lines into arguments"]}]},
{code:{t:"Redirection cheat sheet",lang:"bash",src:"$ cmd > out.txt          # stdout to file (overwrite)\n$ cmd >> out.txt         # append\n$ cmd 2> err.txt         # only errors\n$ cmd > all.txt 2>&1     # both streams to one file (order matters!)\n$ cmd &> all.txt         # bash shortcut for the same thing\n$ cmd 2>/dev/null        # hide errors\n$ cmd < input.txt        # file as stdin\n$ grep -rn 'TODO' src/ | tee todo.txt | wc -l   # save AND count\n$ find . -name '*.log' -mtime +7 | xargs rm     # delete week-old logs"}},
],
remember:["0 = stdin, 1 = stdout, 2 = stderr.","<code>&gt; file 2&gt;&amp;1</code> (correct) is not the same as <code>2&gt;&amp;1 &gt; file</code> (errors still go to the screen).","<code>uniq</code> only merges adjacent lines, so always <code>sort</code> first."],
traps:["<code>&gt;</code> truncates the file immediately: <code>sort f &gt; f</code> leaves you with an empty file.","grep uses regular expressions: a dot matches any character. Use <code>grep -F</code> for literal text."],
qc:[{q:"Which command saves both normal output and errors of <code>./build.sh</code> to build.log?",o:["./build.sh 2>&1 > build.log","./build.sh > build.log 2>&1","./build.sh | build.log","./build.sh 2> build.log"],a:1,e:"Redirections apply left to right: first stdout goes to the file, then stderr is pointed at the same place. The other order sends errors to the old stdout, the terminal."},{q:"Why does <code>uniq -c</code> show the same IP several times with small counts?",o:["uniq is case-sensitive","The input wasn't sorted, and uniq only merges adjacent duplicates","uniq needs -n","The IPs have trailing spaces"],a:1,e:"uniq compares each line with the previous one only. Sorting first puts identical lines next to each other."}]},

{id:"svc",title:"Packages, services and logs",short:"Services & logs",blurb:"apt/dnf, systemd units, journalctl and cron.",
lede:"Installing software, keeping it running across reboots, and reading its logs is the heart of server administration. On modern distributions systemd does the last two.",
tags:["apt","dnf","systemctl","journalctl","cron"],
analogy:{icon:"🎛️",t:"Think of a stage manager",p:"systemd is the stage manager with a script (unit files): who goes on in which order, who must be ready first, and who to restart if they trip. The journal is the stage manager's notebook of everything that happened."},
blocks:[
{fig:{t:"How systemd runs a service",sub:"Example: a Python API that must start after the network and restart if it crashes",steps:["You write a unit file in /etc/systemd/system/api.service describing the command, user and dependencies.","<code>systemctl daemon-reload</code> makes systemd read it, and <code>systemctl enable --now api</code> starts it and links it into multi-user.target so it starts at boot.","<code>Wants=</code> asks for network-online.target, and <code>After=</code> makes systemd wait for it. You need both lines. Then it starts the process as the api user and tracks it in its own cgroup.","stdout and stderr go to the journal. Read them with <code>journalctl -u api -f</code>.","If the process crashes, Restart=on-failure brings it back after RestartSec. <code>systemctl status api</code> shows the restarts."],
svg:S=>S.svg(820,310,
S.box(20,30,210,120,"api.service","Wants/After=network-online\n[Service] ExecStart=…\nUser=api  Restart=on-failure\n[Install] WantedBy=multi-user","node-gold","1",{mono:true})+
S.box(300,60,160,60,"systemd","PID 1","node-acc","2 3 5")+
S.box(300,190,160,50,"multi-user.target","boot goal","node-vio","2")+
S.box(540,30,120,50,"network-online","target","node","3")+
S.zone(530,110,270,90,"cgroup: api.service","zn-teal","3")+
S.box(550,130,230,52,"python /srv/api/app.py","user: api · PID 2210","node-teal","3 5")+
S.box(540,240,260,50,"journal","journalctl -u api -f","node-blue","4")+
S.line([[230,90],[298,90]],"flow","1")+S.lab(265,76,"daemon-reload",2)+
S.line("M380,120 L380,188","flow flow-vio","2")+S.lab(380,155,"enable",2,2)+
S.line("M460,80 C500,60 510,55 538,55","wire","3")+S.lab(500,46,"After=",3)+
S.line("M460,100 C500,120 520,150 548,155","flow","3")+S.lab(500,128,"start",3,3)+
S.line("M665,182 L665,238","flow flow-blue","4")+S.lab(665,212,"stdout/stderr",4,4)+
S.line("M550,170 C480,200 460,160 440,122","flow flow-red","5")+S.lab(470,178,"crash → restart",5,5),
"systemd reads a unit file, starts the service after the network, captures logs in the journal and restarts it on failure")}},
{code:{t:"A production-ready unit file",lang:"ini",src:"# /etc/systemd/system/api.service\n[Unit]\nDescription=Orders API\nAfter=network-online.target\nWants=network-online.target\n\n[Service]\nUser=api\nWorkingDirectory=/srv/api\nEnvironmentFile=/etc/api.env\nExecStart=/srv/api/venv/bin/gunicorn app:app -b 0.0.0.0:8000\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target",note:"Then: <code>sudo systemctl daemon-reload && sudo systemctl enable --now api</code>"}},
{table:{head:["Task","Debian / Ubuntu","RHEL / Fedora / Amazon Linux"],rows:[["Refresh package lists","<code>apt update</code>","(automatic) <code>dnf check-update</code>"],["Install","<code>apt install nginx</code>","<code>dnf install nginx</code>"],["Upgrade everything","<code>apt upgrade</code>","<code>dnf upgrade</code>"],["Which package owns a file?","<code>dpkg -S /usr/bin/curl</code>","<code>rpm -qf /usr/bin/curl</code>"],["List installed","<code>apt list --installed</code>","<code>dnf list installed</code>"],["Low-level package tool","dpkg (.deb)","rpm (.rpm)"]]}},
{code:{t:"Everyday systemd, logs and scheduling",lang:"bash",src:"$ systemctl status nginx          # running? recent log lines?\n$ sudo systemctl restart nginx    # stop + start\n$ sudo systemctl reload nginx     # re-read config without dropping connections\n$ systemctl is-enabled nginx      # starts at boot?\n$ systemctl --failed              # everything that failed\n$ journalctl -u nginx --since '1 hour ago'\n$ journalctl -p err -b            # errors since boot\n$ crontab -e                      # edit your scheduled jobs\n# m h dom mon dow  command\n  30 2 *   *   *   /usr/local/bin/backup.sh   # every day at 02:30\n$ systemctl list-timers           # systemd's alternative to cron"}},
],
remember:["enable = start at boot. start = start now. <code>enable --now</code> does both.","After editing a unit file, run <code>systemctl daemon-reload</code>.","Cron fields: minute, hour, day of month, month, day of week."],
traps:["Cron runs with a tiny PATH and no profile: use full paths in cron jobs.","<code>restart</code> drops connections. Prefer <code>reload</code> when the service supports it."],
qc:[{q:"You edited /etc/systemd/system/api.service but systemd still uses the old settings. What did you forget?",o:["systemctl daemon-reload","apt update","journalctl --rotate","reboot is the only way"],a:0,e:"systemd caches unit files. daemon-reload makes it read the changes; then restart the service."},{q:"A service must start automatically after every reboot. Which command ensures that?",o:["systemctl start api","systemctl enable api","systemctl reload api","systemctl status api"],a:1,e:"enable creates the links that pull the service into its target at boot. start only runs it now."}]},

{id:"net",title:"Networking and SSH",short:"Networking & SSH",blurb:"IP, ports, DNS, curl, firewalls and SSH keys.",
lede:"Most server problems are really \"can A talk to B?\" problems. Learn to check each layer in order: interface → route → DNS → port → firewall → application.",
tags:["ip","ss","dig","curl","ssh"],
analogy:{icon:"📬",t:"Think of the postal system",p:"The IP address is the building, the port is the apartment number, DNS is the phone book that turns a name into an address, and the firewall is the doorman who decides who gets in."},
blocks:[
{fig:{t:"What happens when you run curl https://api.example.com",sub:"Each step is a place things can break, with the command that checks it",steps:["curl asks the resolver for the IP. It checks /etc/hosts, then the DNS server in /etc/resolv.conf. Check with <code>dig api.example.com</code>.","The kernel looks up the route to that IP: usually the default gateway. Check with <code>ip route</code>.","A TCP connection opens to port 443 (SYN, SYN-ACK, ACK). A firewall on either side may drop it. Check with <code>nc -zv host 443</code>.","TLS is negotiated and the certificate checked, then the HTTP request is sent. Check with <code>curl -v</code>.","On the server, a process must be listening on 443. Check with <code>ss -tlnp</code>."],
svg:S=>S.svg(820,300,
S.zone(20,30,240,250,"Your machine","zn-teal")+
S.box(40,60,200,50,"curl","app","node-acc","1 3 4")+
S.box(40,130,200,50,"resolver","/etc/hosts → resolv.conf","node","1")+
S.box(40,205,200,50,"routing table","ip route: default via 10.0.0.1","node","2")+
S.box(310,120,140,60,"DNS server","8.8.8.8 or VPC DNS","node-blue","1")+
S.box(310,215,140,50,"gateway / router","","node-vio","2")+
S.zone(500,30,300,250,"Server 93.184.216.34","zn-blue")+
S.box(520,60,120,50,"firewall","ufw / iptables / SG","node-red","3")+
S.box(670,60,110,50,":443","ss -tlnp","node-gold","5")+
S.box(570,170,200,60,"nginx","TLS + HTTP","node-teal","4 5")+
S.line("M240,150 C280,150 280,150 308,150","flow flow-blue","1")+S.lab(275,136,"A record?",1,1)+
S.line("M240,230 C280,230 280,240 308,240","flow flow-vio","2")+S.lab(275,256,"",2,2)+
S.line("M450,240 C490,240 480,100 518,90","flow","3")+S.lab(480,170,"TCP SYN :443",3,3)+
S.line([[640,85],[668,85]],"flow","3")+
S.line("M725,110 L700,168","flow flow-teal","5")+S.lab(745,140,"listening",5,5)+
S.line("M240,80 C400,10 520,20 568,180","wire","4")+S.lab(420,30,"TLS handshake + GET",4,4)+
S.pk("M240,150 L308,150",1.2,"pkt-blue","1"),
"DNS lookup, routing through a gateway, TCP connection through a firewall to a listening port, then TLS and HTTP")}},
{fig:{t:"SSH key authentication",sub:"Why you never need to send a password",steps:["You create a key pair once: <code>ssh-keygen -t ed25519</code>. The private key stays on your laptop (chmod 600). The public key is safe to share.","You put the public key on the server in ~/.ssh/authorized_keys (<code>ssh-copy-id user@host</code>).","When you connect, both sides first agree on fresh keys. That gives this connection a <b>session ID</b> that never existed before.","Your SSH client signs the session ID and your user name with the private key. The server verifies the signature with the public key. Because the session ID is new each time, an old signature is worthless. The private key never leaves your machine."],
svg:S=>S.svg(820,250,
S.zone(20,30,280,200,"Your laptop","zn-teal")+S.box(40,60,240,50,"~/.ssh/id_ed25519","PRIVATE key · chmod 600","node-red","1 4")+S.box(40,150,240,50,"~/.ssh/id_ed25519.pub","public key","node-teal","1 2")+
S.zone(520,30,280,200,"Server","zn-blue")+S.box(540,60,240,50,"sshd :22","/etc/ssh/sshd_config","node-acc","3 4")+S.box(540,150,240,50,"~/.ssh/authorized_keys","list of allowed public keys","node-blue","2 4")+
S.line("M280,175 L538,175","flow flow-teal","2")+S.lab(410,160,"ssh-copy-id",2,2)+
S.line("M538,78 C450,60 380,60 282,78","flow flow-gold","3")+S.lab(410,52,"key exchange → session ID",3,3)+
S.line("M282,95 C380,115 450,115 538,95","flow","4")+S.lab(410,118,"signature ✓",4,4),
"SSH key pair: private key stays on the laptop, public key in authorized_keys, server verifies a signature over the session ID")}},
{code:{t:"The network troubleshooting kit",lang:"bash",src:"$ ip -br addr                 # interfaces and IPs\n$ ip route                     # routes and default gateway\n$ ping -c 3 10.0.1.5           # reachable? (ICMP may be blocked)\n$ dig +short api.example.com   # DNS answer\n$ ss -tlnp                     # what's listening, on which port, which process\n$ nc -zv db.internal 5432      # can I open a TCP connection?\n$ curl -sv https://api.example.com/health   # full HTTP + TLS conversation\n$ traceroute 8.8.8.8           # where does the path stop?\n$ sudo ufw allow 443/tcp       # open a port (Ubuntu firewall)\n$ ssh -i key.pem -L 5433:db.internal:5432 ec2-user@bastion   # tunnel to a private DB"}},
{cards:[{h:"Ports to know",c:"accent",li:["22 SSH · 80 HTTP · 443 HTTPS","53 DNS · 25 SMTP · 123 NTP","3306 MySQL · 5432 PostgreSQL · 6379 Redis","Ports below 1024 need root to bind"]},{h:"Addresses",c:"blue",li:["127.0.0.1: this machine only","0.0.0.0 when listening: every interface","10/8, 172.16/12, 192.168/16: private ranges","/24 = 256 addresses, /16 = 65,536"]},{h:"Harden SSH",c:"red",li:["PasswordAuthentication no","PermitRootLogin no","Keys only, ideally with a passphrase","Or skip SSH entirely: AWS SSM Session Manager"]}]}
],
remember:["Debug in order: IP/route → DNS → port reachable → firewall → app listening.","An app listening on 127.0.0.1 can't be reached from other machines; it must bind 0.0.0.0.","Private key: chmod 600, never shared. Public key: goes in authorized_keys."],
traps:["\"Connection refused\" = reached the host, nothing listening. \"Timed out\" = a firewall dropped it or there's no route.","ping failing doesn't prove a host is down: many networks block ICMP."],
qc:[{q:"<code>curl http://10.0.2.15:8080</code> immediately returns \"Connection refused\". What is most likely?",o:["A firewall silently drops the packets","The host is reachable but nothing is listening on port 8080 (or it's bound to 127.0.0.1)","DNS is broken","The TLS certificate expired"],a:1,e:"Refused means a TCP reset came back, so the host answered. Check ss -tlnp on the server. A silent firewall drop gives a timeout instead."},{q:"Which file on the server decides which public keys may log in as a user?",o:["/etc/passwd","~/.ssh/known_hosts","~/.ssh/authorized_keys","/etc/hosts"],a:2,e:"authorized_keys lists allowed public keys for that account. known_hosts is the client's list of server fingerprints."}]},

{id:"disk",title:"Disks, filesystems and mounts",short:"Storage",blurb:"Block devices, partitions, mount, fstab, LVM, df/du.",
lede:"Running out of disk space is the most common production outage on Linux. Learn how disks become directories and how to find what is eating space.",
tags:["lsblk","mount","fstab","LVM","df / du"],
analogy:{icon:"🧱",t:"Think of LEGO",p:"A disk is a baseplate, partitions divide it, LVM lets you snap several plates into one big flexible area, a filesystem draws the grid lines, and mounting places the finished piece somewhere in the directory tree."},
blocks:[
{fig:{t:"From raw disk to a directory you can use",sub:"Example: adding a data volume to a server, with LVM for flexibility",steps:["The kernel sees block devices: /dev/sda (root disk) and /dev/nvme1n1 (a new EBS volume). List them with <code>lsblk</code>.","Optionally partition the disk (fdisk / parted), or use the whole device.","LVM turns disks into physical volumes (PV), pools them into a volume group (VG) and carves logical volumes (LV) you can grow later.","A filesystem (ext4 or xfs) is created on the LV with mkfs.","The filesystem is mounted on a directory, and an /etc/fstab line (by UUID) mounts it at every boot."],
svg:S=>{let o="";
o+=S.box(20,40,150,50,"/dev/sda","root disk 30G","node","1")+S.box(20,120,150,50,"/dev/nvme1n1","new disk 100G","node-acc","1 2")+S.box(20,200,150,50,"/dev/nvme2n1","added later 100G","node-ghost","3");
o+=S.box(220,120,110,50,"partition","nvme1n1p1","node-gold","2");
o+=S.zone(370,90,210,190,"LVM","zn-vio","3");
o+=S.box(385,110,85,44,"PV","pvcreate","node-vio","3")+S.box(385,170,85,44,"PV","(2nd disk)","node-ghost","3")+S.box(485,130,85,64,"VG","datavg\n200G pool","node-vio","3")+S.box(420,228,150,40,"LV  datalv 150G","lvcreate / lvextend","node-vio","3");
o+=S.box(620,180,170,50,"ext4 / xfs","mkfs.xfs /dev/datavg/datalv","node-teal","4");
o+=S.box(620,60,170,60,"/data","mount point","node-blue","5");
o+=S.line([[170,145],[218,145]],"flow","2")+S.line("M330,145 L383,132","flow flow-vio","3")+S.line("M170,225 C300,240 330,200 383,192","wire","3")+S.line("M470,132 L483,150","flow flow-vio","3")+S.line("M470,192 L483,178","flow flow-vio","3")+S.line("M527,194 L520,226","flow flow-vio","3")+S.line("M570,248 C600,248 600,205 618,205","flow flow-teal","4")+S.line("M705,180 L705,122","flow flow-blue","5");
o+=S.lab(705,152,"mount",5,5)+S.raw(S.txt(410,40,"/etc/fstab:  UUID=…  /data  xfs  defaults,nofail  0 2","t-s t-mono"),"5");
return S.svg(820,300,o,"Disks to partition, LVM physical volumes, volume group, logical volume, filesystem and mount point");}}},
{code:{t:"Add a disk, grow it, find what's using space",lang:"bash",src:"$ lsblk -f                          # devices, filesystems, mount points\n$ sudo mkfs.ext4 /dev/nvme1n1       # create a filesystem (erases the disk!)\n$ sudo mkdir /data && sudo mount /dev/nvme1n1 /data\n$ sudo blkid /dev/nvme1n1           # get the UUID for /etc/fstab\n$ sudo mount -a                     # test fstab before you reboot\n$ df -h                             # free space per filesystem\n$ df -i                             # free inodes (millions of tiny files!)\n$ sudo du -xh / --max-depth=1 | sort -h   # biggest top-level dirs\n$ sudo lvextend -r -L +50G /dev/datavg/datalv   # grow LV and filesystem together\n$ sudo lsof +L1                     # deleted files still held open by a process"}},
{cards:[{h:"Disk full but du disagrees?",c:"red",p:"A process still has a deleted log file open, so the space isn't freed. Find it with <code>lsof +L1</code> and restart the process (or truncate the file instead of deleting it next time)."},{h:"ext4 vs xfs",c:"teal",li:["ext4: default on Ubuntu, can shrink","xfs: default on RHEL/Amazon Linux, great for big files, can only grow","Both: journaling filesystems"]},{h:"Swap",c:"violet",p:"Disk space used as overflow memory. It prevents crashes but is slow. Heavy swapping (si/so in <code>vmstat</code>) means you need more RAM."}]}
],
remember:["Device → (partition) → (LVM PV → VG → LV) → filesystem → mount point.","Use UUIDs in /etc/fstab, and run <code>mount -a</code> before rebooting.","<code>df</code> = per filesystem. <code>du</code> = per directory."],
traps:["A typo in /etc/fstab can stop the server from booting; add nofail for non-root disks.","\"No space left\" with free GBs means you ran out of inodes: check <code>df -i</code>."],
qc:[{q:"<code>df -h</code> says /var is 100% full, but <code>du -sh /var</code> shows only 40% used. What's the likely cause?",o:["The filesystem is corrupted","A deleted file is still held open by a running process","du doesn't count hidden files","The disk is mounted twice"],a:1,e:"Deleting a file a process still has open removes the name but not the data. lsof +L1 finds it; restarting the process frees the space."},{q:"Why does LVM make storage easier to manage?",o:["It encrypts disks","It lets you pool disks and grow logical volumes online","It makes disks faster","It replaces filesystems"],a:1,e:"LVM pools physical volumes into a volume group, so you can extend a logical volume (and its filesystem) by adding disks without repartitioning."}]},

{id:"script",title:"Shell scripting and troubleshooting",short:"Scripting & debugging",blurb:"Variables, tests, loops, exit codes, and finding bottlenecks.",
lede:"Once you've typed the same commands three times, script them. And when a server is slow, a short checklist finds the bottleneck in minutes.",
tags:["bash","exit codes","set -euo pipefail","top / vmstat"],
analogy:{icon:"📋",t:"Think of a pilot's checklist",p:"A script is a checklist the computer follows exactly, every time. Good scripts, like good checklists, stop the moment something unexpected happens instead of carrying on blindly."},
blocks:[
{code:{t:"A safe, real-world bash script",lang:"bash",src:"#!/usr/bin/env bash\n# backup.sh: compress a directory and upload it, keeping 7 days locally\nset -euo pipefail          # stop on errors, unset variables and failed pipes\n\nSRC=\"${1:?usage: backup.sh <dir>}\"     # first argument, required\nDEST=/var/backups\nSTAMP=$(date +%F)          # e.g. 2026-12-17\nFILE=\"$DEST/$(basename \"$SRC\")-$STAMP.tar.gz\"\n\nlog() { echo \"[$(date +%T)] $*\" >&2; }\n\nif [[ ! -d \"$SRC\" ]]; then\n  log \"no such directory: $SRC\"; exit 1\nfi\n\ntar -czf \"$FILE\" -C \"$(dirname \"$SRC\")\" \"$(basename \"$SRC\")\"\nlog \"created $FILE ($(du -h \"$FILE\" | cut -f1))\"\n\nfor f in \"$DEST\"/*.tar.gz; do          # loop over files\n  if [[ $(find \"$f\" -mtime +7) ]]; then rm -- \"$f\"; log \"pruned $f\"; fi\ndone\n\naws s3 cp \"$FILE\" \"s3://my-backups/\" || { log 'upload failed'; exit 2; }",note:"Run it with <code>bash -x backup.sh /srv/app</code> to see every command as it executes."}},
{cards:[{h:"Variables and quoting",c:"accent",li:["<code>NAME=ana</code> no spaces around =","Always quote: <code>\"$FILE\"</code>, or spaces split it","<code>$(cmd)</code> captures output","<code>${VAR:-default}</code> fallback value"]},{h:"Tests",c:"teal",li:["<code>[[ -f f ]]</code> file exists, <code>-d</code> directory","<code>[[ $a == $b ]]</code> strings, <code>-eq -lt -gt</code> numbers","<code>&&</code> run next if success, <code>||</code> if failure","<code>$?</code> last exit code (0 = success)"]},{h:"Loops",c:"blue",li:["<code>for h in web1 web2; do ssh $h uptime; done</code>","<code>while read -r line; do …; done &lt; file</code>","<code>for i in {1..5}</code>","<code>case $1 in start) …;; esac</code>"]}]},
{fig:{t:"The \"server is slow\" checklist (the USE method)",sub:"Check Utilization, Saturation and Errors for each resource",steps:["Start broad: <code>uptime</code>. Load average higher than the CPU count means work is queuing.","CPU: <code>top</code> or <code>mpstat</code>. High %us = your app; high %sy = kernel; high %wa = waiting for disk.","Memory: <code>free -h</code>. Look at \"available\", not \"free\" (Linux uses spare RAM as cache). Swapping or OOM kills (<code>dmesg | grep -i oom</code>) mean too little RAM.","Disk: <code>iostat -xz 1</code> for %util and await, <code>df -h</code> for space.","Network: <code>ss -s</code> for connection counts, <code>sar -n DEV 1</code> for throughput, then the app's own logs."],
svg:S=>{let o="";const R=[["Load","uptime","node-acc"],["CPU","top · mpstat","node-blue"],["Memory","free -h · dmesg","node-vio"],["Disk","iostat · df","node-teal"],["Network","ss · sar","node-gold"]];
R.forEach((r,i)=>{const x=20+i*160;o+=S.box(x,50,140,64,r[0],r[1],r[2],String(i+1),{});if(i<4)o+=S.line([[x+140,82],[x+158,82]],"flow",String(i+2));});
o+=S.raw(S.txt(90,150,"load > nproc?","t-xs"),"1")+S.raw(S.txt(250,150,"%us · %sy · %wa","t-xs"),"2")+S.raw(S.txt(410,150,"available, swap, OOM","t-xs"),"3")+S.raw(S.txt(570,150,"%util, await, space","t-xs"),"4")+S.raw(S.txt(730,150,"conns, errors, drops","t-xs"),"5");
o+=S.box(20,180,780,44,"","","node-ghost","");o+=S.txt(410,207,"Then: application logs (journalctl -u app) · recent changes (deploys, config) · dmesg for hardware and kernel errors","t-s");
return S.svg(820,240,o,"Troubleshooting checklist: load, CPU, memory, disk, network");}}},
],
remember:["Start scripts with <code>set -euo pipefail</code> and quote every variable.","Exit code 0 = success; anything else = failure. Use it with && and ||.","Linux uses free RAM as cache: judge memory by \"available\"."],
traps:["<code>for f in $(ls)</code> breaks on spaces. Use a glob: <code>for f in *</code>.","<code>cd dir; rm -rf *</code> without set -e: if cd fails, you delete the wrong directory."],
qc:[{q:"What does <code>set -o pipefail</code> change?",o:["Pipes run in parallel","A pipeline fails if any command in it fails, not just the last one","Scripts can't use pipes","Errors are hidden"],a:1,e:"By default a pipeline's exit code is the last command's. With pipefail, a failure anywhere in the pipe makes the whole pipeline fail, which set -e can then catch."},{q:"top shows a high %wa value. What is the server mostly waiting for?",o:["Network packets","Disk I/O","User input","Locks in the database"],a:1,e:"%wa (iowait) is CPU time spent idle while waiting on disk I/O. Investigate with iostat -xz 1."}]}
],

conceptCats:{core:"Architecture & boot",files:"Files & navigation",perm:"Users & permissions",proc:"Processes & services",text:"Text & pipes",net:"Networking",disk:"Storage",sh:"Scripting & debugging"},
concepts:[
["Kernel","core","The core of the OS: schedules CPU, manages memory, files, devices and security. Programs reach it via system calls.","uname -r"],
["System call","core","The fixed API from a program into the kernel (open, read, write, fork, execve…).","strace -c ls","strace shows them live, great for \"why is this hanging?\""],
["systemd","core","PID 1 on modern distributions. Starts services, manages dependencies, logs (journald) and timers.","systemctl status"],
["GRUB","core","The bootloader that loads the kernel and initramfs. Settings in /etc/default/grub.","sudo update-grub"],
["initramfs","core","A small temporary root filesystem with the drivers needed to mount the real root disk.","sudo update-initramfs -u"],
["Distribution","core","Kernel + package manager + tools: Ubuntu, Debian, RHEL, Amazon Linux, Alpine.","cat /etc/os-release"],
["/proc","files","Virtual files exposing live kernel and process data.","cat /proc/cpuinfo\ncat /proc/1/status"],
["Inode","files","The record holding a file's metadata and block locations. Filenames point to inodes.","ls -li"],
["Hard link","files","Another name for the same inode. Same filesystem only; survives deletion of the original name.","ln a.txt b.txt"],
["Symbolic link","files","A small file containing a path. Can cross filesystems; breaks if the target moves.","ln -s /opt/app/current app"],
["find","files","Search for files by name, size, age, type, owner, and run actions on them.","find /var/log -name '*.gz' -mtime +30 -delete"],
["less","files","Page through a file. / searches, n next match, G end, q quits.","less +F app.log","+F follows like tail -f"],
["tail -f","files","Follow a file as it grows, ideal for logs.","tail -f /var/log/nginx/access.log"],
["chmod","perm","Change permission bits, in octal or symbolic form.","chmod 640 secrets.env\nchmod g+w,o-r file"],
["chown","perm","Change owner and group.","sudo chown -R www-data:www-data /var/www"],
["sudo","perm","Run one command as root (or another user), logged and controlled by /etc/sudoers.","sudo -u postgres psql"],
["umask","perm","Bits removed from new files' permissions. 022 → files 644, dirs 755.","umask 027"],
["setuid / setgid / sticky","perm","Special bits: run as owner; inherit group; only owners delete in shared dirs.","ls -ld /tmp   # drwxrwxrwt"],
["/etc/passwd & /etc/shadow","perm","User accounts and (root-only) password hashes.","getent passwd ana"],
["ps","proc","Snapshot of processes.","ps aux --sort=-%cpu | head"],
["top / htop","proc","Live view of CPU, memory and processes.","top -o %MEM"],
["kill / signals","proc","Send a signal to a process: TERM (15) polite, KILL (9) forced, HUP (1) reload.","kill -TERM 1234"],
["Zombie process","proc","Finished process whose parent hasn't read its exit code. Fix the parent.","ps -eo pid,ppid,stat,cmd | grep ' Z'"],
["nice / renice","proc","Process priority from -20 (high) to 19 (low).","nice -n 15 ./report.sh"],
["systemctl","proc","Control systemd units: start, stop, restart, enable, status.","sudo systemctl enable --now nginx"],
["journalctl","proc","Read the systemd journal (logs).","journalctl -u api -f --since today"],
["cron","proc","Run commands on a schedule: minute hour day month weekday.","*/5 * * * * /usr/local/bin/check.sh"],
["apt / dnf","proc","Package managers for Debian/Ubuntu and RHEL/Fedora/Amazon Linux.","sudo apt install -y htop"],
["Pipe |","text","Connects one command's stdout to the next command's stdin.","ps aux | grep nginx"],
["Redirection","text","Send streams to files: > overwrite, >> append, 2> errors, 2>&1 merge.","make > build.log 2>&1"],
["grep","text","Search text with patterns. -r recursive, -i ignore case, -v invert, -n line numbers, -E extended regex.","grep -rn 'timeout' /etc/nginx/"],
["awk","text","Process text by columns; mini language for reports.","awk -F, '{sum+=$3} END {print sum}' sales.csv"],
["sed","text","Stream editor for find-and-replace and line selection.","sed -i 's/DEBUG/INFO/' app.conf"],
["sort / uniq","text","Order lines; collapse adjacent duplicates (-c counts).","sort | uniq -c | sort -nr"],
["xargs","text","Build commands from input lines.","cat hosts.txt | xargs -I{} ssh {} uptime"],
["ip","net","Show and configure interfaces, addresses and routes.","ip -br a\nip route"],
["ss","net","List sockets and listening ports (replaces netstat).","ss -tlnp"],
["dig","net","Query DNS.","dig +short MX example.com"],
["curl","net","Make HTTP(S) requests, debug APIs and TLS.","curl -sS -o /dev/null -w '%{http_code}\\n' https://example.com"],
["ssh","net","Encrypted remote shell; also tunnels and file copy (scp, rsync).","ssh -J bastion app-server"],
["Firewall (ufw / firewalld / iptables)","net","Allow or block traffic by port and source.","sudo ufw allow from 10.0.0.0/16 to any port 5432"],
["lsblk","disk","Tree of block devices, partitions and mounts.","lsblk -f"],
["mount & /etc/fstab","disk","Attach a filesystem to a directory, now or at every boot.","UUID=… /data xfs defaults,nofail 0 2"],
["LVM","disk","Pool disks into volume groups and carve resizable logical volumes.","sudo lvextend -r -L +20G /dev/vg/lv"],
["df / du","disk","Free space per filesystem / space used per directory.","df -h; du -sh /var/* | sort -h"],
["set -euo pipefail","sh","Make bash scripts stop on errors, unset variables and failed pipes.","#!/usr/bin/env bash\nset -euo pipefail"],
["Exit code","sh","Number returned by every command; 0 means success.","grep -q root /etc/passwd && echo found"],
["Load average","sh","Average runnable + waiting processes over 1, 5, 15 minutes. Compare with nproc.","uptime; nproc"],
["dmesg","sh","Kernel ring buffer: hardware errors, OOM kills, disk problems.","sudo dmesg -T | tail"],
["OOM killer","sh","Kernel feature that kills a process when memory runs out.","journalctl -k | grep -i 'killed process'"]
],

bank:[
{d:"arch",q:"Which component checks permissions when a program opens a file?",o:["The shell","The kernel","The terminal emulator","GRUB"],a:1,e:"All file access goes through system calls, and the kernel enforces permissions."},
{d:"arch",q:"Which command shows the running kernel version?",o:["cat /etc/os-release","uname -r","lsb_release -k","systemctl version"],a:1,e:"uname -r prints the kernel release. /etc/os-release describes the distribution."},
{d:"arch",q:"What is the role of the initramfs?",o:["It stores user home directories","It's a temporary root filesystem that loads drivers needed to mount the real root","It's the swap partition","It holds GRUB's menu"],a:1,e:"The initramfs contains just enough drivers and tools to find and mount the real root filesystem."},
{d:"arch",q:"You want to read every log message from the current boot that is an error or worse. Which command?",o:["dmesg -c","journalctl -b -p err","cat /var/log/boot","systemctl --failed"],a:1,e:"journalctl -b limits to this boot; -p err filters to priority error and higher."},
{d:"arch",q:"Which package manager would you use on Amazon Linux 2023?",o:["apt","dnf","apk","pacman"],a:1,e:"Amazon Linux is in the RHEL/Fedora family and uses dnf with .rpm packages."},
{d:"fs",q:"Where are most system log files stored?",o:["/etc/log","/var/log","/usr/log","/tmp/log"],a:1,e:"/var holds variable data: logs, caches, spools and databases."},
{d:"fs",q:"Which command finds files larger than 1 GB under /data?",o:["ls -S /data","find /data -type f -size +1G","du -1G /data","grep -size 1G /data"],a:1,e:"find's -size +1G matches files bigger than 1 GiB; -type f limits to regular files."},
{d:"fs",q:"A hard link and the original file share what?",o:["Only the name","The same inode and data","A path string","Nothing, it's a copy"],a:1,e:"A hard link is another directory entry for the same inode, so data and metadata are shared."},
{d:"fs",q:"What does <code>chmod 640 app.env</code> give the group?",o:["Read and write","Read only","Nothing","Execute only"],a:1,e:"6 (rw-) for owner, 4 (r--) for group, 0 for others."},
{d:"fs",q:"A user can't <code>cat /srv/app/conf/settings.yml</code> even though the file is 644. What else must be true?",o:["The user needs x permission on /srv, /srv/app and /srv/app/conf","The file must be 777","The user must be in the root group","SELinux must be disabled"],a:0,e:"Reaching a file by path requires execute (search) permission on every directory along the way."},
{d:"fs",q:"Which command adds user ana to the docker group without removing her other groups?",o:["usermod -G docker ana","usermod -aG docker ana","groupadd ana docker","chgrp docker ana"],a:1,e:"-a means append. -G alone replaces the supplementary group list."},
{d:"fs",q:"With a umask of 027, what permissions does a newly created file get?",o:["644","640","750","600"],a:1,e:"Files start at 666; removing 027 gives 640 (rw-r-----)."},
{d:"fs",q:"Why can any user write to /tmp but not delete other users' files there?",o:["The setuid bit","The sticky bit","The setgid bit","ACLs"],a:1,e:"The sticky bit on a directory (the t in drwxrwxrwt) restricts deletion to the file's owner."},
{d:"proc",q:"Which signal asks a process to terminate cleanly and is the default for <code>kill</code>?",o:["SIGKILL (9)","SIGTERM (15)","SIGHUP (1)","SIGSTOP (19)"],a:1,e:"SIGTERM lets the program clean up. SIGKILL can't be caught."},
{d:"proc",q:"A worker started with <code>./worker.sh &amp;</code> stops when you log out. Best fix for a long-running service?",o:["Run it with sudo","Make it a systemd service (or at least use nohup / tmux)","Add it to .bashrc","Use kill -CONT"],a:1,e:"A systemd unit survives logouts and reboots, restarts on failure and logs to the journal."},
{d:"proc",q:"What does a load average of 8.0 mean on a 2-CPU server?",o:["The server is idle","Work is heavily queuing: about 4× more demand than CPUs","8% CPU used","8 users logged in"],a:1,e:"Load counts runnable (and uninterruptible) tasks. 8 on 2 CPUs means a lot of waiting."},
{d:"proc",q:"You need nginx to re-read its config without dropping connections. Which is best?",o:["systemctl restart nginx","systemctl reload nginx","kill -9 nginx","reboot"],a:1,e:"reload sends nginx a signal to load new config gracefully; restart stops and starts it."},
{d:"proc",q:"Which crontab line runs a script every 15 minutes?",o:["15 * * * * script","*/15 * * * * script","* */15 * * * script","0 15 * * * script"],a:1,e:"*/15 in the minute field = every 15 minutes. 15 * * * * runs once an hour at minute 15."},
{d:"proc",q:"How do you see the last 100 lines of logs for the api service and keep following them?",o:["tail -100 api","journalctl -u api -n 100 -f","systemctl logs api","dmesg -u api"],a:1,e:"-u selects the unit, -n the number of lines and -f follows new entries."},
{d:"proc",q:"A cron job works when you run it by hand but fails in cron with \"command not found\". Most likely cause?",o:["Cron is disabled","Cron uses a minimal PATH; use full paths or set PATH in the crontab","The script needs chmod 777","Cron only runs Python"],a:1,e:"Cron doesn't load your shell profile. Use absolute paths like /usr/local/bin/aws."},
{d:"proc",q:"Which command lists all systemd units that failed?",o:["systemctl list-failed-units","systemctl --failed","journalctl --failed","service --status-all"],a:1,e:"systemctl --failed (or systemctl list-units --state=failed) shows them."},
{d:"text",q:"Which command counts how many lines in app.log contain ERROR?",o:["grep ERROR app.log | wc -l","wc -l ERROR app.log","count ERROR app.log","awk ERROR app.log"],a:0,e:"grep filters the lines, wc -l counts them. grep -c ERROR app.log is a shortcut."},
{d:"text",q:"What is wrong with <code>sort data.txt &gt; data.txt</code>?",o:["Nothing","The shell truncates data.txt before sort reads it, leaving it empty","sort can't write files","It sorts in reverse"],a:1,e:"Redirection happens before the command runs. Use sort -o data.txt data.txt or a temp file."},
{d:"text",q:"Print just the usernames (first field) from /etc/passwd:",o:["cut -d: -f1 /etc/passwd","cut -f1 /etc/passwd","awk '{print $1}' /etc/passwd","grep -o user /etc/passwd"],a:0,e:"Fields in /etc/passwd are separated by colons, so set the delimiter with -d:. awk -F: '{print $1}' also works."},
{d:"text",q:"Replace every \"http://\" with \"https://\" inside config.yml in place, keeping a backup:",o:["sed -i.bak 's#http://#https://#g' config.yml","grep -r http https config.yml","tr http https < config.yml","awk -i s/http/https/"],a:0,e:"sed -i.bak edits in place and saves the original as config.yml.bak. Using # as the delimiter avoids escaping slashes."},
{d:"text",q:"Which redirect discards error messages only?",o:["> /dev/null","2> /dev/null","&> /dev/null","< /dev/null"],a:1,e:"File descriptor 2 is stderr; 2> /dev/null throws it away while stdout still shows."},
{d:"text",q:"In a bash script, how do you stop immediately if any command fails, including inside pipelines?",o:["set -x","set -euo pipefail","trap EXIT","exit 0 at the end"],a:1,e:"-e exits on errors, -u on unset variables, pipefail makes pipelines report failures."},
{d:"text",q:"Why should you write <code>\"$FILE\"</code> instead of <code>$FILE</code>?",o:["It's faster","Without quotes, a value with spaces or wildcards is split into several words","Quotes make it read-only","Bash requires it"],a:1,e:"Unquoted variables undergo word splitting and globbing, a classic source of script bugs."},
{d:"text",q:"What does <code>$?</code> contain right after a command runs?",o:["The PID","Its exit code","The number of arguments","The last argument"],a:1,e:"$? holds the exit status of the last command: 0 for success."},
{d:"text",q:"Which TWO commands show the 10 most frequent IPs in an access log (IP in column 1)? Choose 2.",o:["awk '{print $1}' access.log | sort | uniq -c | sort -nr | head","cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -10","uniq -c access.log | head","sort access.log | head -10"],a:[0,1],e:"Both extract the IP, sort so duplicates are adjacent, count with uniq -c and sort by count."},
{d:"net",q:"Which command shows which process is listening on port 5432?",o:["ss -tlnp | grep 5432","ping 5432","dig 5432","ip route 5432"],a:0,e:"ss -tlnp lists TCP listening sockets with numeric ports and owning processes."},
{d:"net",q:"A connection to a remote port hangs and then times out. What does that usually indicate?",o:["Nothing listening on the port","A firewall or security group is dropping the packets, or there's no route","Bad DNS","Expired TLS certificate"],a:1,e:"\"Connection refused\" comes back fast when nothing listens. A silent timeout typically means packets are dropped."},
{d:"net",q:"Your app works with curl on the server itself but not from other machines. It shows as listening on 127.0.0.1:8000. Fix?",o:["Open port 8000 in DNS","Make it bind to 0.0.0.0 (or the server's IP)","Use port 80","Restart sshd"],a:1,e:"127.0.0.1 is loopback only. Binding to 0.0.0.0 listens on all interfaces."},
{d:"net",q:"Which file lists the DNS servers a Linux machine uses?",o:["/etc/hosts","/etc/resolv.conf","/etc/dns.conf","/etc/network"],a:1,e:"/etc/resolv.conf holds nameserver lines (often managed by systemd-resolved). /etc/hosts holds static name-to-IP entries."},
{d:"net",q:"What's the safest way to harden SSH on a public server? Choose 2.",o:["Disable password authentication and use keys","Disable root login over SSH","Set the private key to 777","Allow SSH from 0.0.0.0/0 on every port"],a:[0,1],e:"Keys instead of passwords and no direct root login are the two standard hardening steps."},
{d:"net",q:"Which command opens an SSH tunnel so localhost:5433 reaches a private database at db.internal:5432 via a bastion?",o:["ssh -L 5433:db.internal:5432 user@bastion","ssh -R 5432:localhost user@db","scp db.internal:5432 .","ssh -D 5433 db.internal"],a:0,e:"-L local_port:target_host:target_port forwards a local port through the SSH server to the target."},
{d:"net",q:"<code>df -h</code> shows plenty of space but writing a file fails with \"No space left on device\". What do you check?",o:["df -i for inode exhaustion","free -h","ip a","ulimit -n"],a:0,e:"Millions of tiny files can use up all inodes even with free blocks. df -i shows inode usage."},
{d:"net",q:"You added a new disk and an /etc/fstab line. How do you test the fstab entry safely before rebooting?",o:["reboot and hope","sudo mount -a","sudo fsck -A","lsblk --apply"],a:1,e:"mount -a mounts everything in fstab that isn't mounted yet, revealing typos without a failed boot."},
{d:"net",q:"Which command grows a logical volume by 20 GB and resizes its filesystem in one step?",o:["lvextend -r -L +20G /dev/vg/lv","pvcreate +20G","mkfs -L +20G","resize2fs +20G"],a:0,e:"lvextend -r calls the matching filesystem resize tool after extending the LV."},
{d:"net",q:"Which tool helps find which top-level directories use the most space on the root filesystem only?",o:["du -xh / --max-depth=1 | sort -h","df -a /","ls -S /","find / -big"],a:0,e:"du -x stays on one filesystem, --max-depth=1 summarizes per directory, sort -h orders human sizes."}
]
};
