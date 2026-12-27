// ===== BEGINNER =====
into("zero",
anim("\"But it works on my machine\"","One app, three computers, without and with a container",`
zone l 0,0.2,3.8,3.2 Ana's laptop | | b
zone b 4.1,0.2,3.8,3.2 Ben's laptop | | x
zone s 8.2,0.2,3.8,3.2 Server | | x
box a1 0.2,0.8,3.4 shop | needs Python 3.13 | b
box p1 0.2,2.1,3.4 Python 3.13 | installed last week | t
box? a2 4.3,0.8,3.4 shop | needs Python 3.13 | b
box p2 4.3,2.1,3.4 Python 3.9 | old | g
box? a3 8.4,0.8,3.4 shop | needs Python 3.13 | b
box p3 8.4,2.1,3.4 No Python | never installed | x
note n 0,3.7,12 Ana: it works! | | t
# It works for Ana | The shop program needs Python 3.13. That version happens to be on Ana's laptop, so everything is fine.
a1>p1 uses | t
a1: running | t
# Ben gets a copy | Only the code travels. Python stays behind, because it belongs to the laptop and not to the code.
+a2
a1>a2 code | b
a2/p2 needs 3.13
a2: SyntaxError | r
n: | r | | Ben: it's broken!
# The server is even worse | There's no Python at all here. Now everybody loses hours comparing versions.
+a3
a1>a3 code | b
a3/p3 not found
a3: won't start | r
n: | r | | Ana: but it works on my machine!
# The idea: pack it all together | Put the code <b>and</b> the right Python <b>and</b> the libraries into one package. That package is called an <b>image</b>.
-a2 a3
p1>a1 goes into the package | t
a1: Python 3.13 inside | v | | Image shop
n: | v | | One package with everything in it
# Send the package instead of the code | Each computer only needs Docker. The old or missing Python outside doesn't matter any more.
+a2 a3
a2: Python 3.13 inside | v | | Image shop
a3: Python 3.13 inside | v | | Image shop
a1>a2 image | v
&a1>a3 image | v
# Now it runs everywhere | The running copy of an image is called a <b>container</b>. It sees only what's in its package.
a1: running | t | | Container shop
a2: running | t | | Container shop
a3: running | t | | Container shop
n: | t | | The same on all three computers
`),
anim("docker run, in slow motion","What happens after you press Enter",`
box y 0,0.6,2.2 You | docker CLI | b
zone h 2.8,0.2,5.8,3.8 Your computer | | x
box d 3.6,0.6,2.4 Docker daemon | waits for orders | a
disk i 3,2.6,2.4 Local images | empty | x
pod? c 6.2,2.6,2.2 hello | | t
box r 9.4,1.6,2.5 Registry | Docker Hub | v
# You give an order | The <code>docker</code> command is only a messenger. The work is done by the <b>daemon</b>, a program in the background.
$ docker run hello-world
y>d run hello-world | b
# Is the image already here? | The daemon looks at its own shelf first. The first time, it's empty.
~ Unable to find image 'hello-world:latest' locally
d/i here?
# So it's downloaded | The <b>registry</b> is a big shelf on the internet. The daemon gets the image and keeps it.
~ Pulling from library/hello-world
d>r please | a
r>i image | v
i: hello-world | v
# A container is made from it | The daemon prepares a closed space and starts the one program that's written down in the image.
+c
i>c start | t
c: running | t
# The output comes to you | What the program prints travels through the daemon to your terminal.
~ Hello from Docker!
c>d output | t
d>y | t
# The program ends, so the container ends | A container lives exactly as long as its main program. This one only wanted to say hello.
$ docker ps -a
~ hello-world   Exited (0) 2 seconds ago
c: Exited (0) | x
# The second time is fast | The image is already here. No download, only a start.
$ docker run hello-world
y>d | b
i>c start | t
c: running | t
`),
anim("One image, many containers","And what happens to what they write",`
disk i 0,1.4,2.6 Image web | never changes | v
pod? a 4,0.2,2 web-1 | running | t
pod? b 4,1.4,2 web-2 | running | t
pod? c 4,2.6,2 web-3 | running | t
disk? wa 7,0.2,2.4 own layer | empty | x
disk? wb 7,1.4,2.4 own layer | empty | x
disk? wc 7,2.6,2.4 own layer | empty | x
note n 0,3.8,9.4 Disk: 180 MB for the image | | x
# One image | It is read-only. Every container started from it reads the same layers.
!i
# Three containers from it | All three use the same files of the image. Starting them takes almost no extra space.
$ docker run -d --name web-1 web
+a b c
i>a | v
&i>b | v
&i>c | v
n: | t | | Disk: 180 MB + almost nothing
# Each one gets its own thin layer | Whatever a container writes lands there. The neighbours don't see it.
+wa wb wc
a>wa notes.txt | a
wa: notes.txt | a
# Remove a container | Its layer goes with it, and notes.txt is gone. The image hasn't noticed any of this.
$ docker rm -f web-1
a: removed | r
-a wa
# A new one starts clean | The same name, the same image, but an empty layer. That's good for tests and <b>bad for databases</b>. The cure is called volume, and you'll see it later.
a: running | t
+a
i>a fresh start | v
+wa
wa: empty | x
n: | g | | notes.txt is gone for good
`));

into("why",
anim("=Start time: virtual machine against container","Both want to start the same small app",`
box o1 0,0.3,1.8 Start | 0 s | x
box v1 2.4,0.3,2.2 Reserve memory | 2 GB | x
box v2 5.1,0.3,2.2 Boot a kernel | its own | x
box v3 7.8,0.3,2 Services | login, logs … | x
pod v4 10.3,0.3,1.6 App | waits | x
box o2 0,2,1.8 Start | 0 s | x
box c1 2.4,2,2.2 Walls | namespaces | x
pod c2 5.1,2,1.6 App | waits | x
note n 0,3.3,11.9 Both start at the same moment | | x
# Ready, steady | Above, a <b>virtual machine</b> (VM): a whole computer inside the computer. Below, a <b>container</b>: a normal program with walls around it.
!o1 o2
# The container takes two steps | The kernel, the heart of the operating system, is already running. It only has to draw a few walls.
o2>c1 | t
c1: done | t
c1>c2 | t
c2: running | t
o2: 0.5 s | t
n: | t | | Container: ready in about half a second
# The VM is still building its house | It reserves memory, even if the app needs very little of it.
o1>v1 | g
v1: 2 GB taken | g
# Then it boots | It starts its own kernel, then a whole operating system with all its services.
v1>v2 | g
v2: booting … | g
v2>v3 | g
v3: starting … | g
# Now the app can start | That took many seconds to a minute, and it costs disk space for a whole system.
v3>v4 | g
v4: running | t
o1: 30 s | g
n: | g | | VM: ready in about half a minute
# Why are there still VMs? | Because their walls are thicker: they have their own kernel. Containers share one. In the cloud you use both: containers inside VMs.
!v2 c1
n: | b | | VM: thick walls. Container: light and fast
`),
anim("One kernel for all","What containers share, and what that means",`
pod a 0.2,0.2,2.4 shop | Debian files | b
pod b 3.2,0.2,2.4 mail | Alpine files | t
pod c 6.2,0.2,2.4 report | Ubuntu files | v
zone k 0,1.9,8.9,1.6 Linux kernel of the host | | x
box s 0.3,2.35,2.4 Memory | shared out | x
box f 3.2,2.35,2.4 Files and disk | | x
box p 6.1,2.35,2.4 CPU time | | x
pod? w 9.6,0.2,2.3 Windows app | needs Windows | g
note n 9.3,2.1,2.6 One kernel | | x
# Three different systems? | Inside they look like Debian, Alpine and Ubuntu. But those are only their <b>files</b>. No one brings a kernel.
!a b c
# Every wish goes to the same kernel | Memory, files, network: a program can't do anything without asking the kernel. All three ask the same one.
a>s more memory | b
b>f open a file | t
c>p compute | v
# See for yourself | Ask for the kernel version inside and outside: it's the same number.
$ uname -r && docker run --rm alpine uname -r
~ 6.8.0-45-generic
~ 6.8.0-45-generic
!k
# That's why it's so light | Ten containers are ten more programs, not ten more operating systems.
n: | t | | Cheap: no extra kernel
# And why some things don't work | A Windows program needs a Windows kernel. It can't run on Linux. Docker Desktop on Windows and Mac quietly runs a small Linux VM for this reason.
+w
w/k wrong kernel
w: can't start | r
# The other side of the coin | If an attacker breaks the shared kernel, all the containers are open. For programs you don't trust at all, you add a VM.
a>k attack | r
n: | r | | One hole affects all
`));

into("images",
anim("How an image is stacked","Layers, and why two apps share them",`
zone z1 0,0.2,5.2,4.9 Image shop | | b
zone z2 6.4,0.2,5.2,4.9 Image blog | | v
box? a1 0.4,3.9,4.4 python:3.13-slim | 120 MB | x
box? a2 0.4,2.8,4.4 Libraries | 60 MB | t
box? a3 0.4,1.7,4.4 Your code | 0.2 MB | a
box? a4 0.4,0.6,4.4 Settings | start command, user | g
box? b1 6.8,3.9,4.4 python:3.13-slim | the same one! | x
box? b2 6.8,2.8,4.4 Other libraries | 35 MB | t
box? b3 6.8,1.7,4.4 Blog code | 0.5 MB | a
note n 0,5.3,11.6 Disk: 0 MB | | x
# At the bottom: the base image | A small Linux plus Python. Someone else maintains it for you.
~ FROM python:3.13-slim
+a1
n: | | | Disk: 120 MB
# Libraries on top | Each instruction that changes files adds a <b>layer</b>. It holds only what's new.
~ RUN pip install -r requirements.txt
+a2
n: | | | Disk: 180 MB
# Then your code | Tiny, and changes every day. That's why it's near the top.
~ COPY . .
+a3
n: | | | Disk: 180.2 MB
# Settings weigh nothing | Start command, user and port are only notes in the image. They add no files.
~ CMD ["python", "shop.py"]
+a4
# A second app with the same base | The bottom layer is already on the disk. It's <b>not stored twice</b>.
+b1
a1>b1 same layer | x
+b2 b3
n: | t | | Disk: 215.7 MB instead of 335.7 MB
# New code, new top layer | Only the 0.2 MB are built and sent again. Everything below stays.
a3: new version | r
a3: 0.2 MB, new | a
n: | t | | To send: 0.2 MB
`),
anim("Copy-on-write","What happens if a container changes a file of the image",`
pod p 0,1.7,2 web | running | t
zone w 3,0.2,9,1.6 Writable layer | only for this container | a
zone r 3,2.2,9,1.6 Image layers | read-only | x
box f1 3.4,2.65,2.4 index.html | from the image | x
box f2 6.2,2.65,2.4 config.yml | from the image | x
box f3 9,2.65,2.4 logo.png | from the image | x
box? g2 6.2,0.65,2.4 config.yml | copy | a
box? g3 9,0.65,2.4 logo.png | deleted | r
note n 3,4.1,9 The container sees: index.html, config.yml, logo.png | | x
# One view of everything | The container sees one normal folder. In reality, it's looking through several layers from above.
p>f1 read | t
# Reading is simple | If the file isn't at the top, it's taken from below. Nothing is copied.
p>f3 read | t
# Writing: first a copy | The image is read-only. So the file is <b>copied up</b>, and only the copy is changed.
$ docker exec web sed -i 's/80/8080/' config.yml
+g2
f2>g2 copy up | a
p>g2 change | a
g2: changed | a
# The copy covers the original | Looking from above, you see only the new one. The neighbour container still sees the old one.
f2: covered | x
n: | a | | The container sees: the new config.yml
# Deleting is a cover too | The file is still in the image. A little marker above says: "pretend it isn't there". So deleting in a container never makes the image smaller.
$ docker exec web rm logo.png
+g3
p>g3 rm | r
f3: hidden | x
n: | r | | The container sees: index.html, config.yml
# What has changed? | Docker can show you the upper layer.
$ docker diff web
~ C /app/config.yml
~ D /app/logo.png
!g2 g3
# Big files are expensive | Change one byte in a 2 GB file, and all 2 GB are copied up first. Databases therefore belong in a <b>volume</b>.
!w
n: | g | | Many writes? Use a volume
`));

into("dockerfile",
anim("From the recipe to the image","docker build reads the Dockerfile line by line",`
box f1 0,0.2,3.6 FROM python:3.13-slim | | x
box f2 0,1.2,3.6 COPY requirements.txt . | | x
box f3 0,2.2,3.6 RUN pip install … | | x
box f4 0,3.2,3.6 COPY . . | | x
box f5 0,4.2,3.6 CMD ["python", …] | | x
box b 4.6,2.2,2.6 Builder | BuildKit | a
box? l1 8.6,4.2,3.2 Base | Linux + Python | x
box? l2 8.6,3.2,3.2 requirements.txt | 1 KB | b
box? l3 8.6,2.2,3.2 Libraries | 60 MB | t
box? l4 8.6,1.2,3.2 Code | 0.2 MB | a
box? l5 8.6,0.2,3.2 Note: start command | 0 MB | g
# A recipe | The <b>Dockerfile</b> is a text file. Each line is an instruction, and they run from top to bottom.
$ docker build -t shop:1.0 .
!f1 f2 f3 f4 f5
# FROM: what do we start with? | Nobody starts from nothing. The base image brings a small Linux and Python.
f1>b | b
f1: done | t
+l1
b>l1 | x
# COPY: bring a file in | Only the list of libraries, for now. You'll see why in the next animation.
f2>b | b
f2: done | t
+l2
b>l2 | b
# RUN: do something while building | The builder starts a short-lived container, runs the command and keeps the files that changed.
f3>b | b
f3: done | t
+l3
b>l3 | t
# COPY again: your code | Now everything else from your folder.
f4>b | b
f4: done | t
+l4
b>l4 | a
# CMD: only a note | This doesn't run now. It says what should happen later, when a <b>container starts</b>.
f5>b | b
f5: done | t
+l5
b>l5 | g
# Finished | The stack gets a name and a tag. RUN happens <b>once, while building</b>. CMD happens <b>each time you start</b>.
~ naming to docker.io/library/shop:1.0 done
b: shop:1.0 | t
!l1 l2 l3 l4 l5
`),
anim("The order decides: 40 seconds or 1 second","How the build cache works",`
zone z1 0,0.2,5.8,4 Wrong order | | r
zone z2 6.2,0.2,5.8,4 Right order | | t
box a1 0.3,0.7,3.4 FROM python | 2 s | x
box a2 0.3,1.8,3.4 COPY . . | 1 s | x
box a3 0.3,2.9,3.4 RUN pip install | 37 s | x
box b1 6.5,0.5,3.4 FROM python | 2 s | x
box b2 6.5,1.4,3.4 COPY requirements.txt | 0 s | x
box b3 6.5,2.3,3.4 RUN pip install | 37 s | x
box b4 6.5,3.2,3.4 COPY . . | 1 s | x
note n1 0,4.4,5.8 First build: 40 s | | x
note n2 6.2,4.4,5.8 First build: 40 s | | x
# The first build | Both take equally long. Docker remembers the result of every step: that's the <b>cache</b>.
a1: built | t
b1: built | t
a2: built | t
b2: built | t
a3: built | t
b3: built | t
b4: built | t
# You change one line of code | Now you build again. The rule: the cache holds <b>up to the first change</b>. From there on, everything is redone.
$ docker build -t shop .
!z1 z2
# Left: the change comes early | "COPY . ." contains your code, so it's different. Everything below has to run again, even the libraries.
a1: CACHED | t
a2: changed | r
a3: again, 37 s | r
n1: | r | | Second build: 38 s
# Right: the change comes late | requirements.txt is still the same, so the libraries come from the cache.
b1: CACHED | t
b2: CACHED | t
b3: CACHED | t
b4: changed, 1 s | g
n2: | t | | Second build: 1 s
# Twenty builds a day | That's 12 minutes of waiting, or 20 seconds.
!n1 n2
# The rule to remember | <b>What rarely changes goes at the top, what often changes goes at the bottom.</b>
n1: | r | | Code before libraries: slow
n2: | t | | Libraries before code: fast
`),
anim("Two stages: the workshop stays behind","Multi-stage build, from 1 GB to 25 MB",`
zone w 0,0.2,6.6,3.6 Stage 1: build | a big workshop | g
zone s 8,0.2,4,3.6 Stage 2: final | empty | x
box g 0.3,0.7,2.8 Go compiler | 800 MB | g
box l 3.5,0.7,2.8 Libraries | 150 MB | g
box c 0.3,2.4,2.8 Source code | main.go | b
box? x 3.5,2.4,2.8 shop | one file, 20 MB | t
box? y 8.5,2.4,3 shop | 20 MB | t
box? d 8.5,0.7,3 distroless | 5 MB, no shell | v
note n 0,4.1,12 To build you need a workshop. To run you don't. | | x
# The workshop | To turn Go code into a program, you need a compiler, libraries and tools.
~ FROM golang:1.25 AS build
!g l
# Build | The result is one single file. Everything else was only tooling.
~ RUN CGO_ENABLED=0 go build -o /shop
g>c | g
+x
c>x compile | t
# If we stopped here … | … then the whole workshop would be in the image: 1 GB to download, and lots of tools for an attacker.
w: 1 GB | r
n: | r | | One stage: 1 GB
# A second FROM starts over | An almost empty base. It knows nothing about stage 1.
~ FROM gcr.io/distroless/static
+d
s: tiny | v
# Only the result moves over | <code>COPY --from=build</code> takes exactly this one file.
~ COPY --from=build /shop /shop
+y
x>y COPY --from=build | t
# The workshop is left behind | It isn't in the final image. No compiler, no shell, no source code.
-g l c x
w: not delivered | x
s: 25 MB | t
n: | t | | 25 MB instead of 1 GB, and far fewer holes
`),
anim("ENTRYPOINT and CMD","Who decides what starts?",`
box e 0,0.4,3.2 ENTRYPOINT | ["ping"] | v
box c 4,0.4,3.2 CMD | ["localhost"] | b
box u 8,0.4,3.9 After the image name | nothing | x
pod r 3,2.5,4.6 Process 1 | – | x
note n 0,3.9,11.9 ENTRYPOINT = the program · CMD = the default words behind it | | x
# Two notes in the image | ENTRYPOINT says <b>which program</b>. CMD says what stands behind it if <b>nobody says otherwise</b>.
!e c
# You say nothing | Both are put together.
$ docker run pinger
e>r ping | v
c>r localhost | b
r: ping localhost | t
# You write something behind the image | Your words <b>replace CMD</b>. The program stays.
$ docker run pinger example.com
u: example.com | a
c: replaced | x
u>r example.com | a
e>r ping | v
r: ping example.com | t
# Only CMD, without ENTRYPOINT | Many images do it this way. Then your words replace everything, for example with a shell for looking around.
$ docker run -it python:3.13-slim bash
e: not set | x
c: ["python3"] | x
u: bash | a
u>r bash | a
r: bash | t
# The trap with the missing brackets | <code>CMD python shop.py</code> without brackets starts a shell first. The shell is then process 1 and <b>doesn't pass the stop signal on</b>.
c: python shop.py | r
u: nothing | x
c>r /bin/sh -c … | r
r: sh, then python | r
n: | r | | Shell form: docker stop waits 10 seconds
# Better: always with brackets | Exec form: your program is process 1 and hears the signal itself.
c: ["python","shop.py"] | t
c>r | t
r: python shop.py | t
n: | t | | Exec form: the program hears SIGTERM
`),
anim("What goes into the build?","Build context and .dockerignore",`
zone f 0,0.2,4.6,4.4 Your folder | | b
box a 0.3,0.7,4 shop.py | 8 KB | b
box g 0.3,1.6,4 .git | 400 MB of history | x
box m 0.3,2.5,4 .venv | 250 MB | x
box s 0.3,3.4,4 .env | database password! | r
box d 6.2,2,2.2 Builder | | a
zone i 9.2,0.2,2.8,4.4 Image | | v
box? x1 9.4,0.7,2.4 shop.py | | b
box? x2 9.4,1.6,2.4 .git, .venv | 650 MB | r
box? x3 9.4,2.5,2.4 .env | password! | r
box? ig 5.5,3.5,3 .dockerignore | .git .venv .env | t
# The dot at the end | <code>docker build .</code> means: "this folder is the material". It's called the <b>build context</b>.
$ docker build -t shop .
!f
# Everything comes along | With "COPY . .", the whole folder goes into the image.
a>d | b
g>d 400 MB | r
m>d 250 MB | r
s>d password | r
# The result is fat and dangerous | Anyone who gets the image can read your password.
+x1 x2 x3
d>x2 | r
d>x3 | r
i: 650 MB too much | r
# A list of exceptions | Put a file called <b>.dockerignore</b> next to the Dockerfile. What's in it never leaves your folder.
-x1 x2 x3
i: . | v
+ig
ig>d | t
# Build again | Only the code arrives. The build is faster too.
a>d | b
g/d stays here
m/d stays here
s/d stays here
+x1
d>x1 | b
i: small and clean | t
# If a password was already in there | Deleting the file isn't enough: the old image still exists. <b>Change the password.</b>
!s
s: change it now! | g
`));

into("run",
anim("The life of a container","Created, running, paused, stopped, gone",`
box cr 0,0.4,2.2 Created | prepared | x
box ru 3.2,0.4,2.2 Running | process lives | x
box pa 6.6,0.4,2.2 Paused | frozen | x
box ex 3.2,2.5,2.2 Exited | process ended | x
box go 6.6,2.5,2.2 Gone | | x
disk l 0,2.5,2.2 Writable layer | – | x
note n 9.2,0.4,2.7 docker ps shows only running ones | | x
# Create | Docker prepares everything: files, network, settings. But no program is running yet.
$ docker create --name web nginx
cr: web | b
l: exists, empty | b
# Start | Now process 1 starts. <code>docker run</code> does both at once: create and start.
$ docker start web
cr>ru start | t
cr: prepared | x
ru: web | t
ru>l writes logs | a
l: has files | a
# Pause | The processes are frozen, as if time stood still. They stay in memory but use no CPU.
$ docker pause web
ru>pa pause | v
ru: process lives | x
pa: web | v
# And on again | It continues at exactly the same point.
$ docker unpause web
pa>ru unpause | t
pa: frozen | x
ru: web | t
# Stop | The program ends. The container is <b>still there</b>, with its files and logs.
$ docker stop web
ru>ex stop | g
ru: process lives | x
ex: web, code 0 | g
n: | g | | docker ps -a also shows stopped ones
# Start again or look | You can start it again or read its logs. This is a good moment to find out why it stopped.
$ docker logs web
ex>ru start | t
ru>ex stop | g
# Remove | Only now is it all gone: container, writable layer and logs.
$ docker rm web
ex>go rm | r
ex: process ended | x
go: web | r
l: deleted | r
n: | r | | docker run --rm does this by itself
`),
anim("docker stop: please, then by force","Why some containers need 10 seconds to stop",`
box d 0,1.5,2.2 Docker | docker stop | a
zone a 3.4,0.2,5,1.9 Container good | | t
zone b 3.4,2.4,5,1.9 Container deaf | | r
pod p1 3.7,0.7,2.2 shop | process 1 | t
box w1 6.2,0.7,2 Customers | 3 requests | b
pod p2 3.7,2.9,2.2 sh -c shop | process 1 | g
box w2 6.2,2.9,2 Customers | 3 requests | b
note t 9,0.4,2.9 0 s | | x
note n 9,2.6,2.9 Give me time to finish | | x
# The polite request | <code>docker stop</code> sends the signal <b>SIGTERM</b>: "please finish".
$ docker stop good deaf
d>p1 SIGTERM | a
d>p2 SIGTERM | a
# The good one listens | It accepts no new customers, finishes the three and closes the files.
p1: finishing … | t
w1: all served | t
p1>w1 done | t
a: code 0 | x
t: | t | | good: 1 s
# The deaf one doesn't react | Here a shell is process 1. It doesn't pass the signal on, so the shop has no idea.
p2: hears nothing | g
...
t: | g | | deaf: 5 s … 9 s …
# After 10 seconds: force | <b>SIGKILL</b> can't be refused. The process is gone immediately, and so are the open requests.
d>p2 SIGKILL | r
p2: killed | r
w2: lost | r
b: code 137 | r
t: | r | | deaf: 10 s
# Why process 1 is special | For process 1, the kernel ignores signals that the program has no plan for. An ordinary process would simply end at SIGTERM.
!p2
n: | g | | Process 1 must handle SIGTERM itself
# Three cures | Use the exec form with brackets. Handle SIGTERM in the program. Or start with <code>--init</code>: then a tiny helper is process 1 and passes signals on.
$ docker run --init shop
b: with --init | t
p2: tini, then shop | t
d>p2 SIGTERM | a
w2: all served | t
n: | t | | Stops in 1 s
`),
anim("Who gets it back on its feet?","Restart policies compared",`
box d 0,1.6,2.2 Docker daemon | watches | a
pod a 3.4,0.2,2.8 no | the default | x
pod b 3.4,1.2,2.8 on-failure:3 | | b
pod c 3.4,2.2,2.8 always | | t
pod u 3.4,3.2,2.8 unless-stopped | | v
note n 7.2,0.2,4.7 Four containers, four rules | | x
note e 7.2,2.7,4.7 All are running | | t
# Four containers, four rules | With <code>--restart</code> you tell Docker what to do when the program ends.
$ docker run -d --restart unless-stopped shop
!a b c u
# All of them crash | An error, code 1.
a: crashed | r
b: crashed | r
c: crashed | r
u: crashed | r
e: | r | | Exit code 1
# Three get up again | Without a rule, the container stays down. The others are restarted, with a growing pause in between.
d>b | t
&d>c | t
&d>u | t
b: attempt 1 of 3 | g
c: running | t
u: running | t
e: | t | | "no" stays down
# on-failure gives up at some point | After three failed attempts it stops. Good for jobs that shouldn't try for ever.
b: gave up | r
e: | g | | on-failure:3 stops after 3 attempts
# You stop them yourself | Both stay down: you wanted it.
$ docker stop always unless-stopped
c: stopped by you | x
u: stopped by you | x
e: | x | | Stopped on purpose
# Now the server restarts | Here's the only difference between the two. "always" starts again, even though you stopped it. "unless-stopped" remembers.
d: started again | a
d>c start | t
c: running | t
u: stays stopped | v
e: | t | | That's why unless-stopped is usually right
`),
anim("Running isn't the same as healthy","What a HEALTHCHECK sees",`
box d 0,1.2,2.2 Docker | every 30 s | a
pod w 5,1.2,2.4 shop | Up 2 minutes | t
box db 9.4,1.2,2.4 Database | ok | v
note n 0,2.9,11.8 Status: Up | | t
# Docker sees a process | The program is running, so Docker says "Up". It doesn't know more.
$ docker ps
~ shop   Up 2 minutes
d>w alive? | a
w>db query | v
# The program hangs | The database connection is stuck. No customer gets an answer, but the process is still alive.
w/db hangs
w: hangs | r
# Docker doesn't notice | "Up" only means: the process exists.
d>w alive? | a
n: | r | | Status: Up. Customers: nothing works!
# A healthcheck asks properly | Now Docker runs a small command in the container every 30 seconds.
~ HEALTHCHECK CMD curl -fsS http://localhost:8080/healthz || exit 1
n: | b | | Status: Up (health: starting)
d>w /healthz ? | a
# Three failures in a row | Only then does the status change. A single hiccup doesn't count.
d/w 1st
d/w 2nd
d/w 3rd
w: hangs | r
n: | r | | Status: Up (unhealthy)
# And what does Docker do now? | <b>Nothing!</b> Docker alone only displays it. Compose waits for it at the start, and Swarm replaces unhealthy containers. Kubernetes uses its own probes instead.
!d
n: | g | | Plain Docker doesn't restart unhealthy containers
`));

into("network",
anim("Which localhost?","The most common beginner's mistake",`
zone h 0,0.2,12,4.1 Your laptop | localhost = the laptop | x
box b 0.3,1.8,2 Browser | | b
zone c 3.4,0.7,3.6,3.2 Container api | localhost = api | a
pod a 3.8,1.8,2.8 api | port 8000 | a
zone d 8.2,0.7,3.6,3.2 Container db | localhost = db | v
pod p 8.6,1.8,2.8 postgres | port 5432 | v
note n 0,4.5,12 Every container has its own localhost | | x
# Three worlds | The laptop and each container have their own network. "localhost" always means: <b>me, myself</b>.
!h c d
# The api looks for the database | In the settings it says DB_HOST=localhost. So the api knocks on its own door. Nobody's there.
~ connection refused: localhost:5432
a: asks itself … | r
n: | r | | localhost:5432 inside api = api itself
# Put both in one network | In your own network, Docker provides a phone book: the <b>container's name is the address</b>.
$ docker network create shop
$ docker run -d --network shop --name db postgres:17
n: | t | | DB_HOST=db
a: DB_HOST=db | t
# Now it works | Docker's built-in DNS turns "db" into the right address.
a>p db:5432 | t
p: connected | t
# And your browser? | It sits outside, on the laptop. Without a published port it can't get in.
b/a localhost:8000
# Open a door | <code>-p 8000:8000</code> connects a port of the laptop with a port of the container.
$ docker run -d -p 8000:8000 --network shop --name api api
b>a localhost:8000 | b
# The database doesn't need a door | Only the api talks to it. What isn't published can't be attacked from outside.
a>p db:5432 | t
n: | t | | Publish only what people outside need
`),
anim("-p 8080:80, read slowly","Left is outside, right is inside",`
box u 0,1.6,2 Browser | | b
zone h 2.8,0.2,9.2,3.9 Server 192.168.1.20 | | x
box o1 3.2,0.7,2.2 Port 8080 | closed | x
box o2 3.2,1.8,2.2 Port 8081 | closed | x
box o3 3.2,2.9,2.2 Port 5432 | closed | x
pod w1 8.6,0.7,3 web-1 | listens on 80 | t
pod w2 8.6,1.8,3 web-2 | listens on 80 | t
pod db 8.6,2.9,3 db | listens on 5432 | v
# Doors in the wall | From outside, people see only the server. All its doors are closed at first.
u/o1 :8080
# Open the first door | Left the port of the server, right the port in the container. Remember: <b>outside : inside</b>.
$ docker run -d -p 8080:80 --name web-1 nginx
o1: to web-1:80 | t
u>o1 :8080 | b
o1>w1 :80 | t
# A second copy | Both use port 80 inside, without a quarrel, because each has its own network. Outside, they need <b>different</b> ports.
$ docker run -d -p 8081:80 --name web-2 nginx
o2: to web-2:80 | t
u>o2 :8081 | b
o2>w2 :80 | t
# The same door twice? | That doesn't work. A port of the server can only be used once.
$ docker run -d -p 8080:80 nginx
~ Bind for 0.0.0.0:8080 failed: port is already allocated
o1: taken | r
# Careful: open to everyone | Without an address, Docker opens the door on <b>all</b> network cards. And it bypasses the ufw firewall.
$ docker run -d -p 5432:5432 --name db postgres:17
o1: to web-1:80 | t
o3: open to all! | r
u>o3 attacker | r
o3>db | r
# Only for yourself | Put 127.0.0.1 in front. Then only programs on the server itself get in.
$ docker run -d -p 127.0.0.1:5432:5432 --name db postgres:17
o3: local only | t
u/o3 attacker
`),
anim("Two networks as a wall","The web server must not talk to the database",`
box u 0,1.4,1.8 Internet | | x
zone f 2.6,0.2,5.4,3.4 Network front | | b
zone k 8.3,0.2,3.7,3.4 Network back | | v
pod w 2.9,1.4,1.8 web | port 80 | b
pod a 6,1.4,1.8 api | in front | t
pod d 9.2,1.4,2 db | in back | v
note n 2.6,3.9,9.4 web and api are in front, db is in back | | x
# Three containers, two networks | In one big network, everyone could talk to everyone. Here there's a wall in between.
$ docker network create front && docker network create --internal back
!f k
# The api can't reach the database yet | It's only in "front". The wall works.
a/d db:5432
# One container in both | The api gets a second network card and becomes the only door.
$ docker network connect back api
a=d | t
a: front + back | t
n: | t | | Only the api is in both networks
# The normal way | Internet, web, api, database. Each step is allowed.
u>w :80 | b
w>a :8000 | b
a>d :5432 | t
# An attacker takes over web | They look for the database from there. But web doesn't know the name "db", and there's no way through.
w: hacked | r
w/d db?
n: | r | | web: "could not resolve host: db"
# --internal closes the other side | Containers in "back" can't reach the internet. So stolen data can't simply be sent out.
d/u send data
n: | t | | Two walls for two commands
`));
