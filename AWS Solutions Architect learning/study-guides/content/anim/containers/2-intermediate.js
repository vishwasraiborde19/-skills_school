// ===== INTERMEDIATE =====
into("storage",
anim("The container goes, the data stays","Updating a database with a volume",`
pod? a 0,0.4,2.6 postgres 17.5 | | x
pod? b 0,0.4,2.6 postgres 17.6 | new | t
disk? l 4,0.4,2.6 Writable layer | empty | x
disk? v 4,2.4,2.6 Volume pgdata | empty | t
note n 7.4,0.4,4.5 Orders: 0 | | x
box? h 7.4,2.4,4.5 On the host | /var/lib/docker/volumes/pgdata | x
# First without a volume | The database writes into its own thin layer. Looks fine at first.
$ docker run -d --name db postgres:17.5
+a l
a>l orders | a
l: 5 000 orders | a
n: | a | | Orders: 5 000
# Then comes the update | Out with the old container, in with the new one. The layer is gone, and the orders with it.
$ docker rm -f db
-a l
n: | r | | Orders: 0. All gone!
# Once more, with a volume | A <b>volume</b> is a folder that Docker looks after. It belongs to no container.
$ docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:17.5
+v h
+a
a>v orders | t
v: 5 000 orders | t
n: | t | | Orders: 5 000
# The same update | The container goes. The volume doesn't care.
$ docker rm -f db
-a
!v h
# The new one picks up where the old one left off | Same volume, new version. Every order is there.
$ docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:17.6
+b
v>b all there | t
n: | t | | Orders: 5 000. Nothing lost
# Two warnings | This works within one main version (17.5 to 17.6). From 17 to 18 you must convert the data. And a volume is <b>not a backup</b>: make one before.
n: | g | | Before every update: a backup
!v
`),
anim("Volume, bind mount, tmpfs","Three places, three purposes",`
pod c 0,1.7,2.4 App | | b
disk v 5,0.2,2.6 Volume | managed by Docker | t
box b 5,1.7,2.6 Bind mount | your folder | g
box t 5,3.2,2.6 tmpfs | only in memory | v
box d 9.2,0.2,2.7 Database files | | x
box e 9.2,1.7,2.7 Your editor | shop.py | x
box s 9.2,3.2,2.7 Short-lived keys | | x
# Three doors | Inside, all three look like an ordinary folder. The difference is what's behind them.
!v b t
# Volume: for data that must stay | Docker decides where it is. Fast, and independent of your folders. First choice for databases.
$ docker run -v pgdata:/var/lib/postgresql/data postgres:17
c>v write | t
v=d | t
# Bind mount: your own folder | What you save in the editor is in the container in the same moment, without a new build. Ideal for developing.
$ docker run -v "$PWD:/app" shop
e>b save | g
b>c new code | g
c: reloaded | t
# It works in both directions | If the container deletes something there, it's gone <b>on your computer</b> too. With <code>:ro</code>, it may only read.
$ docker run -v "$PWD:/app:ro" shop
c/b delete
# tmpfs: never on the disk | It lives in memory and vanishes when the container stops.
$ docker run --tmpfs /run/keys shop
c>t key | v
# Switch off and on | The volume stays, your folder stays, the memory is empty.
c: stopped | x
t: empty | x
!v b
# What you don't put anywhere | … lands in the writable layer and disappears with the container.
c: running | b
!c
`),
anim("A backup of a volume, and back again","The trick with the helper container",`
pod db 0,0.4,2.2 db | running | t
disk v 0,2.6,2.2 Volume pgdata | 2 GB | t
pod? h 4.2,2.6,2.2 Helper | alpine + tar | a
box? f 8.4,2.6,2.6 pgdata.tgz | on your computer | g
pod? h2 4.2,0.4,2.2 Helper 2 | unpacks | a
disk? v2 8.4,0.4,2.6 Volume pgdata2 | empty | x
note n 0,4,11 How do you get at the files in a volume? | | x
# The volume is hidden | It belongs to Docker. You don't copy from there directly.
db>v writes | t
!v
# First: stop the database | While it's writing, the copy would be half old and half new. Or use its own tool: <code>pg_dump</code> works while it runs.
$ docker stop db
db: stopped | x
n: | g | | No copy of a running database!
# A helper with two doors | A throwaway container gets the volume <b>and</b> your folder. It only lives for one command.
$ docker run --rm -v pgdata:/data:ro -v "$PWD:/backup" alpine tar czf /backup/pgdata.tgz -C /data .
+h
v>h read | t
+f
h>f pack | g
-h
# Back to work | The helper is gone, the file is there. Now take it to another place, for example S3.
$ docker start db
db: running | t
n: | t | | One copy, one file, another place
# Practise going back | A backup that you've never restored is only a hope. Unpack it into a <b>new</b> volume.
$ docker run --rm -v pgdata2:/data -v "$PWD:/backup" alpine tar xzf /backup/pgdata.tgz -C /data
+v2 h2
f>h2 read | g
h2>v2 unpack | t
v2: 2 GB | t
-h2
# Start a test database from it | Are all tables there? Only now do you have a backup.
n: | t | | Restored and checked
!v2
`),
anim("\"Permission denied\"","Why numbers count, not names",`
zone c 0,0.2,5.4,3.6 Container | | b
pod a 0.3,1.5,2.2 app | user 10001 | b
box m 3,1.5,2.1 /data | the mount | x
zone h 6.6,0.2,5.4,3.6 Host | | x
box f 6.9,1.5,2.2 ./data | owner: 1000 | g
box y 9.6,0.7,2.1 You | user 1000 | g
box r 9.6,2.4,2.1 root | user 0 | r
note n 0,4.1,12 The kernel compares only numbers | | x
# A folder of yours | You create ./data. You're user number 1000, so it belongs to 1000.
y>f creates | g
# The container wants to write | Inside, the app runs as number 10001. That's good: it isn't root.
$ docker run --user 10001 -v "$PWD/data:/data" shop
a>m write | b
m/f 10001 is not 1000
a: denied | r
n: | r | | Permission denied: 10001 may not write for 1000
# The bad solution | Run as root and it works. But then all the files belong to root, even on your computer. You can't delete them any more.
$ docker run -v "$PWD/data:/data" shop
a: as root | r
a>m | r
m>f owner: 0 | r
f: files of root | r
n: | g | | It works, but now everything belongs to root
y/f delete?
# The good solution | The same number on both sides.
$ sudo chown -R 10001 ./data
f: owner: 10001 | t
a: user 10001 | t
a>m write | t
m>f 10001 = 10001 | t
n: | t | | Same number, no problem
# For your own computer | Use your own number instead. Then the files belong to you.
$ docker run --user "$(id -u):$(id -g)" -v "$PWD/data:/data" shop
a: user 1000 | t
f: owner: 1000 | t
a>m write | t
# With named volumes it's easier | An empty volume takes over the owner of the folder in the image. So set it there: <code>RUN mkdir /data && chown 10001 /data</code>.
!m
n: | t | | Named volume: the owner comes from the image
`));

into("compose",
anim("docker compose up: who starts when?","Network, volume, database, api, web",`
box f 0,1.6,2.2 compose.yaml | 3 services | a
zone n 3,0.2,9,4.2 Network shop_default | | x
disk? v 3.3,3.1,2.4 Volume dbdata | | t
pod? d 3.3,1.6,2.4 db | starting | g
pod? a 6.4,1.6,2.4 api | starting | g
pod? w 9.4,1.6,2.3 web | starting | g
note t 6.4,3.1,5.3 One file, one command | | x
# One file describes everything | Instead of three long docker run commands, you write down once what you want.
$ docker compose up -d
!f
# First the surroundings | Compose creates a network of its own for the project, and the volume.
f>n | x
n: created | b
+v
v: created | t
# Then the database | The others depend on it, so it goes first.
+d
d=v | t
d: Up (starting) | g
t: | g | | The api waits …
# Started isn't ready | Postgres needs a few seconds to prepare. An api that starts now would crash.
d: asks itself: ready? | g
...
d: healthy | t
t: | t | | condition: service_healthy
# Now the api | Its wait is over. It finds the database by its name.
+a
a>d db:5432 | t
a: running | t
# Last, the web server | Only it opens a door to the outside.
+w
w>a api:8000 | t
w: running :80 | t
t: | t | | Everything's running
# Away with it | <code>down</code> removes the containers and the network. The volume stays. Only <code>down -v</code> deletes your data too.
$ docker compose down
-w a d
n: removed | x
t: | g | | dbdata is still there
`),
anim("Change one thing: what is restarted?","up again and again, without fear",`
box f 0,1.6,2.4 compose.yaml | wish | a
box k 3.4,1.6,2.4 Compose | compares | v
pod d 7,0.2,2.4 db | unchanged | t
pod a 7,1.6,2.4 api | v1 | t
pod w 7,3,2.4 web | unchanged | t
disk v 10,0.2,1.9 dbdata | | t
note n 0,3.2,5.8 Wish = reality | | t
d=v | t
# The same command again | Compose compares the file with what's running. No difference, so nothing happens.
$ docker compose up -d
f>k wanted | a
k>d same? | v
&k>a same? | v
&k>w same? | v
~ Container shop-db-1  Running
# You change one line | A new version for the api.
f: api: v2 | r
n: | r | | Wish is no longer reality
# Only this one is replaced | db and web keep running. Compose removes the old api and creates a new one.
$ docker compose up -d
f>k api is different | a
k>a replace | r
a: removed | r
a: v2 | t
f: api: v2 | a
n: | t | | Wish = reality
!d w
# There's a gap | For a moment, there's no api. Compose doesn't do updates without interruption. That's what orchestrators are for.
n: | g | | A few seconds without the api
w/a 502
# Changed the code, not the file? | Then Compose notices nothing, because the image has the same name. Say it: <code>--build</code>.
$ docker compose up -d --build
k>a build and replace | a
a: v3 | t
n: | t | | Built, then replaced
w>a 200 | t
# restart isn't enough | <code>docker compose restart</code> starts the <b>old</b> container again. New settings in the file are ignored.
$ docker compose restart api
a: still the old settings | g
n: | g | | Changed the file? Always "up -d"
`),
anim("Change code and see it at once","docker compose watch",`
box e 0,1.5,2.2 Editor | save | b
box w 3.2,1.5,2.4 compose watch | looks at files | a
box s 6.6,0.2,2.2 sync | copy the file | t
box r 6.6,1.5,2.2 sync+restart | copy and restart | g
box b 6.6,2.8,2.2 rebuild | build again | r
pod a 9.9,1.5,2 api | running | t
note n 0,4,11.9 Three kinds of change, three reactions | | x
# The daily problem | After each change: build, replace, look. That's too slow for ten changes an hour.
$ docker compose watch
!w
# You change code | shop.py only has to be copied. The app's reloader does the rest. Less than a second.
e>w shop.py | b
w>s | t
s>a copy | t
a: new code | t
n: | t | | Code: copy, under 1 s
# You change a setting | nginx.conf is only read at the start. So: copy <b>and</b> restart.
e>w nginx.conf | b
w>r | g
r>a copy, restart | g
a: restarted | t
n: | g | | Settings: copy and restart, 2 s
# You add a library | requirements.txt changes the image. There's no way around building.
e>w requirements.txt | b
w>b | r
b>a new container | r
a: new image | t
n: | r | | Libraries: build again, 30 s
# What about a bind mount? | That works too, and for small projects it's enough. But on Windows and Mac, it's often slow with many files. And watch leaves folders such as node_modules alone.
!s
n: | x | | You write the rules under develop: watch:
`));

mod("compose","image",{id:"registry",title:"Registries: how images travel",short:"Registries",blurb:"Push only what's missing, tags that move, one name for two processors, pull limits.",
lede:"A registry is the warehouse between your computer and the server. It looks boring until a tag suddenly means something else, an ARM server refuses your image, or a build stops because you've downloaded too much. Then it helps to know what really travels.",
tags:["registry","tag","digest","multi-arch","rate limit","pull-through cache"],
analogy:{icon:"🏬",t:"A warehouse with removable labels",p:"Every box has a <b>number burned into it</b> (digest) that comes from its content. On top is a <b>sticky label</b> (tag) such as \"1.4\" or \"latest\". Anyone with access can move the label to another box. The number never changes."},
remember:["Only missing layers travel, in both directions.","A tag is a sticky label. A digest is the fingerprint of the content.","A multi-platform image is a list: one entry per processor."],
traps:["<code>latest</code> isn't \"the newest\". It's just the name Docker uses if you give none.","Deleting a tag usually doesn't delete the data. Registries need a clean-up rule (lifecycle policy)."],
qc:[{q:"You push a new version after a small code change. The image is 180 MB. How much is sent?",o:["180 MB","Only the changed layers, often less than 1 MB","Nothing","Twice 180 MB"],a:1,e:"The registry already has the other layers, recognised by their digest."},{q:"What does a multi-platform tag such as <code>nginx:1.27</code> point to?",o:["A single image for all processors","A list with one image for each platform","The source code","A Dockerfile"],a:1,e:"The client picks the entry for its own processor."}]},`
Registry: The warehouse for images, such as Docker Hub, Amazon ECR or GitHub's ghcr.io.
Repository: One shelf in it: all versions of one image.
Image index: A list that says which image fits which processor.
Pull limit: How many downloads a registry allows in a certain time.
Pull-through cache: A registry of your own that fetches from outside once and then keeps it.
Lifecycle policy: A rule such as "keep the last 20 versions, delete the rest".`,
{h:"Watch it happen"},
anim("docker push: only what's missing","180 MB on paper, 0.3 MB on the wire",`
zone l 0,0.2,4.2,4.3 Your computer: shop:1.5 | | b
box a 0.3,0.7,3.6 Code | sha256:9f… new | a
box b 0.3,1.9,3.6 Libraries | sha256:4c… · 60 MB | t
box c 0.3,3.1,3.6 Python | sha256:a1… · 120 MB | x
zone r 7.8,0.2,4.2,4.3 Registry: shop | | v
box? ra 8.1,0.7,3.6 Code | sha256:9f… | a
box rb 8.1,1.9,3.6 Libraries | sha256:4c… | t
box rc 8.1,3.1,3.6 Python | sha256:a1… | x
note n 0,4.7,12 Version 1.4 is already there | | x
# A new version | You've changed two lines of code and built 1.5. The registry already knows 1.4.
$ docker push registry.example/shop:1.5
!a
# Is this layer there? | Docker asks for each fingerprint separately.
c>rc a1… ? | x
rc>c yes | t
c: already exists | t
b>rb 4c… ? | x
rb>b yes | t
b: already exists | t
# One is missing | Only this one is sent.
+ra
a>ra 0.3 MB | a
ra: sha256:9f… | t
n: | t | | Sent: 0.3 MB instead of 180 MB
# Last, the list of contents | The <b>manifest</b> names the layers in the right order. Only with it is the version complete.
~ 1.5: digest: sha256:77e2… size: 1573
a>ra manifest | v
r: 1.4 and 1.5 | t
# The server does the same | It has 1.4, so it fetches only the new layer. That's why updates are fast.
$ docker pull registry.example/shop:1.5
~ a1…: Already exists
ra>a 0.3 MB | t
# The fingerprint also protects | After each download Docker calculates it again. If one byte is different, the layer is refused.
!ra
n: | t | | The content determines the name: cheating is noticed
`),
anim("The tag moves, the digest stays","The same name, two programs",`
box t 4.6,0.2,2.8 Tag shop:1.4 | a sticky label | a
box i1 1.6,2,3 Image | sha256:aaa… | b
box i2 7.4,2,3 Image | sha256:bbb… | v
pod s1 0.2,3.9,2.4 Server 1 | | x
pod s2 3.4,3.9,2.4 Server 2 | | x
note n 6.6,3.9,5.3 Both want shop:1.4 | | x
t=i1 | a
# On Monday | The label 1.4 is on image aaa. Server 1 fetches it.
$ docker pull shop:1.4
i1>s1 aaa | b
s1: runs aaa | b
# On Tuesday, someone builds again | A small fix, pushed under the <b>same name</b>. The label moves.
$ docker push shop:1.4
t%i1
t=i2 | a
t>i2 | a
n: | g | | 1.4 now means bbb
# On Wednesday comes server 2 | The same command, but a different program.
$ docker pull shop:1.4
i2>s2 bbb | v
s2: runs bbb | v
n: | r | | Same name, different programs!
# And now find the bug | "It happens on server 2 only, but they have the same version." No, they don't.
!s1 s2
# Use the fingerprint | The digest is calculated from the content. It can <b>never</b> point to something else.
$ docker pull shop@sha256:bbb…
i2>s1 bbb | v
s1: runs bbb | v
n: | t | | By digest: both surely the same
# Or forbid it | Many registries can lock tags: "immutable tags". Then nobody can stick 1.4 on something else.
t: locked | t
n: | t | | Immutable tags + deploy by digest
`),
anim("One name, two processors","Multi-platform images",`
box b 0,1.6,2.4 Your build | Intel laptop | b
box x 3.6,1.6,2.6 shop:1.5 | only amd64 | x
pod s1 9.4,0.4,2.4 Intel server | amd64 | x
pod s2 9.4,2.8,2.4 Graviton server | arm64 | x
box? i1 6.5,0.4,2.2 Image amd64 | | b
box? i2 6.5,2.8,2.2 Image arm64 | | t
note n 0,4.1,11.8 Programs are translated for one kind of processor | | x
# You build on your laptop | It has an Intel processor (amd64). So the image contains Intel programs.
$ docker build -t shop:1.5 --push .
b>x | b
# The Intel server is happy | It understands every word.
x>s1 | t
s1: running | t
# The ARM server isn't | Cheaper servers such as AWS Graviton have ARM processors. They speak a different language.
x/s2 | r
s2: exec format error | r
n: | r | | exec format error = wrong processor
# Build both | <b>buildx</b> builds once per processor and puts a small list in front.
$ docker buildx build --platform linux/amd64,linux/arm64 -t shop:1.5 --push .
b>x | b
x: a list | v
n: | b | | Built twice, once per processor
+i1 i2
x=i1 | b
x=i2 | t
# Each one gets the right one | The name is the same for everybody. Docker reads the list and picks the matching entry.
x>i1 amd64? | b
i1>s1 | b
x>i2 arm64? | t
i2>s2 | t
s2: running | t
n: | t | | One name, two images
# It may take a while | On an Intel computer, ARM is imitated (QEMU). That can be many times slower. Better: one build machine per processor.
!b
n: | g | | Imitated is slow. Native builders are fast
`),
anim("\"Too many requests\"","The pull limit, and a cache of your own",`
zone o 0,0.2,4.4,3.6 Your company | one address to the outside | b
box c1 0.3,0.7,1.9 CI job 1 | | x
box c2 2.2,0.7,1.9 CI job 2 | | x
box c3 0.3,2.4,1.9 CI job 3 | | x
box c4 2.2,2.4,1.9 CI job 4 | | x
box? k 5.4,1.6,2.4 Your own cache | empty | t
box h 9.4,1.6,2.5 Docker Hub | 0 of 100 | v | 0
note n 0,4.1,11.9 Without login: 100 pulls in 6 hours per address | | x
# Every CI job starts from nothing | A fresh computer each time, so it downloads its base image each time.
c2>h nginx | x
c4>h python | x
h: 60 of 100 | g | 60
# To the outside, you're one | All jobs share one address. Docker Hub counts them together.
c2>h*3 | x
c4>h*3 | x
h: 100 of 100 | r | 100
# The door closes | Suddenly every build fails, although nobody changed anything.
~ 429 Too Many Requests: You have reached your unauthenticated pull rate limit.
c2/h 429
c2: failed | r
n: | r | | All builds are red
# First aid: log in | With a free account it's 200 in 6 hours, counted per account. Paid plans have no such limit.
$ docker login
h: 100 of 200 | g | 50
c2: . | x
n: | g | | Logged in: 200 in 6 hours
# The real cure: a cache in between | A registry of your own (such as ECR pull-through cache) fetches each image <b>once</b> and keeps it.
+k
c2>k nginx? | b
k>h first time only | v
h>k | v
k: nginx | t
# From now on, from next door | Faster, without a limit, and it even works if Docker Hub is down.
k>c2 | t
k>c4 | t
n: | t | | One download instead of hundreds
`),
table(["Registry","Good to know"],["Docker Hub","The default if you give no address. Without login 100 pulls in 6 hours per IPv4 address, with a free account 200"],["Amazon ECR","Private, login through IAM, the token is valid for 12 hours. Can scan, lock tags and cache other registries"],["ghcr.io","Next to your GitHub code, login with the workflow's token"],["Harbor","To run yourself, with scanning, signatures and copies to other places"]),
code("What's behind a name?","bash",`docker buildx imagetools inspect nginx:1.27        # the list: one digest per platform
docker image inspect nginx:1.27 --format '{{index .RepoDigests 0}}'
docker manifest inspect nginx:1.27 | head -20

# The same content under a new name costs nothing
docker tag shop:1.5 registry.example/shop:1.5
docker push registry.example/shop:1.5

# Amazon ECR: the login is valid for 12 hours
aws ecr get-login-password | docker login --username AWS --password-stdin 123456789012.dkr.ecr.eu-west-1.amazonaws.com`),
cards(["Names that work","teal","Version for people: <code>shop:1.5.2</code>","Commit for machines: <code>shop:git-3fa9c1d</code>","In production: the digest"],["Keep it clean","blue","Delete what no one uses after 30 days","Always keep the versions that are in production","Old layers cost money every month"],["Reading a name","gold","<code>ghcr.io/acme/shop:1.5</code>","Registry / owner / image : tag","Nothing in front means: docker.io/library"])
);
ask("images","All CI jobs suddenly fail with \"429 Too Many Requests\" when pulling python:3.13-slim. What helps for good?",["Restart the jobs","A pull-through cache in your own registry, with login to Docker Hub","A bigger CI machine","Use the tag latest"],1,"The whole company shares one address. A cache fetches each image once.");
ask("images","Two servers run <code>shop:1.4</code>, but behave differently. What's the most likely cause?",["The tag was pushed again in between, so it points to another image","Docker is broken","Different time zones","Too little memory"],0,"Compare the digests with docker image inspect. Deploy by digest, or lock the tags.");

mod("registry","run",{id:"limits",title:"Limits: memory, processor and disk",short:"Limits",blurb:"What happens at 100%: killed, slowed down, or the disk is full.",
lede:"Without limits, one container may eat up the whole computer. With limits, it's the container that has the problem, not its neighbours. Memory, processor and disk react very differently when they're used up.",
tags:["--memory","--cpus","OOM","throttling","prune"],
analogy:{icon:"🏠",t:"A shared flat",p:"<b>Memory</b> is the fridge: when it's full, something has to go. <b>The processor</b> is the shower: if it's busy, you wait. <b>The disk</b> is the cellar: nobody looks, until one day nothing fits in any more."},
remember:["Too much memory: the process is killed (137). Too much CPU: it's only slowed down.","Set a memory limit for every container in production.","Logs, old images and build cache fill the disk unnoticed."],
traps:["<code>docker system prune -a --volumes</code> also deletes unused volumes that have no name, and every image no container uses.","Inside a container, <code>free</code> shows the memory of the whole computer, not your limit."],
qc:[{q:"A container with <code>--cpus=0.5</code> has a lot to do. What happens?",o:["It's killed","It's slowed down, but continues","It gets more anyway","It's restarted"],a:1,e:"CPU can be rationed. Only memory leads to a kill."},{q:"You set <code>--memory=512m</code> and nothing for swap. How much swap may the container use?",o:["None","Another 512 MB, if the host has swap","Unlimited","1 MB"],a:1,e:"Without --memory-swap, it's the same amount again. With the same value for both, there's no swap."}]},`
Memory limit: The highest amount of memory a container may use.
OOM killer: A part of the Linux kernel that ends a process when memory is used up.
CPU quota: How much computing time a container gets in each time slice.
CPU shares: How to divide when everyone wants the processor at once.
Throttling: Forced pauses because the CPU quota is used up.
Swap: Space on the disk that stands in for memory. Very slow.
Prune: Clearing away what's no longer used.`,
{h:"Watch it happen"},
anim("Out of memory","With and without a limit",`
zone h 0,0.2,9,3.6 Server with 8 GB | | x
box m 0.3,0.7,8.4 Memory | 3 GB used | t | 38
pod a 0.3,2.3,2.4 report | 1 GB | b
pod b 3.3,2.3,2.4 shop | 1 GB | t
pod c 6.3,2.3,2.4 db | 1 GB | t
box k 9.6,1.6,2.3 Kernel | calm | v
note n 0,4.1,11.9 No container has a limit | | x
# Three neighbours | All share the memory of the server.
$ docker run -d --name report report
!a b c
# One has a leak | report forgets to clean up and takes more and more.
a: 3 GB | g
m: 5 GB used | g | 62
a: 5.8 GB | r
m: 7.8 GB used | r | 98
n: | r | | The whole server is getting tight
# The kernel has to choose | When nothing is left, the <b>OOM killer</b> ends a process. Often the biggest, but not always the guilty one.
k: OOM killer! | r
k>c kill? | r
c: killed | r
n: | r | | The database is dead, but report is guilty
# The same with a limit | Now everyone has their own fence.
$ docker run -d --name report --memory 2g --memory-swap 2g report
k: calm | v
c: 1 GB | t
a: 1 GB of 2 | b
m: 3 GB used | t | 38
n: | t | | report may use 2 GB at most
# The leak hits its own fence | At 2 GB, it's over, but only for report.
a: 2 GB of 2 | r
m: 4 GB used | t | 50
k>a kill | r
a: code 137 | r
n: | t | | shop and db notice nothing
# How to recognise it | 137 = 128 + 9. And Docker remembers the reason.
$ docker inspect report --format '{{.State.OOMKilled}}'
~ true
!a
# How much is right? | Watch it under real load, then add about a third.
$ docker stats
a: 1.4 GB of 2 | t
k: calm | v
n: | t | | Measure first, then set the limit
`),
anim("The processor is shared differently","--cpus and --cpu-shares",`
box a 0,0.3,2.6 shop | no limit | b
box b 0,1.7,2.6 video | no limit | g
box ca 3.4,0.3,8.4 CPU time of shop | 10% | b | 10
box cb 3.4,1.7,8.4 CPU time of video | 90% | g | 90
note n 0,3.1,11.8 A computer with 1 processor core | | x
# Nobody sets a rule | video converts films and takes everything it can get. shop needs only a little.
!a b
# A rush in the shop | Now both want the processor. Without a rule they share equally.
ca: 50% | b | 50
cb: 50% | g | 50
n: | x | | Equal weight: half each
# A weight | <code>--cpu-shares</code> says who is more important <b>when it's tight</b>. The default is 1024.
$ docker run --cpu-shares 3072 shop
a: weight 3072 | b
b: weight 1024 | g
ca: 75% | b | 75
cb: 25% | g | 25
n: | b | | 3 to 1, but only when both want it
# Nobody's in the shop | The weight doesn't waste anything. video gets what's left over.
ca: 5% | b | 5
cb: 95% | g | 95
# A hard limit | <code>--cpus</code> is a ceiling. video never gets more, <b>even if the processor is bored</b>.
$ docker run --cpus 0.3 video
b: --cpus 0.3 | r
cb: 30% | r | 30
n: | r | | 65% of the processor is doing nothing
# How the ceiling works | Time is cut into slices of 100 ms. After 30 ms, video has to pause until the next slice. That's called <b>throttling</b>.
!cb
n: | g | | 30 ms work, 70 ms pause, 30 ms work …
# Slow, but alive | Unlike with memory, nothing is ever killed. The bad thing: it's just slow, without an error message.
$ docker exec video cat /sys/fs/cgroup/cpu.stat
~ nr_throttled 8412
!b
`),
anim("The disk fills up","No space left on device",`
zone d 0,0.2,8.6,4.4 /var/lib/docker, 100 GB | | x
box i 0.3,0.7,3.8 Old images | 10 GB | v
box b 4.4,0.7,3.8 Build cache | 5 GB | b
box l 0.3,1.9,3.8 Logs | 1 GB | g
disk v 4.4,1.9,3.8 Volumes | 15 GB | t
box t 0.3,3.2,7.9 In total | 31 GB | t | 31
box y 9.4,1.5,2.5 You | look away | x
note n 0,4.8,11.9 Everything's fine on the first day | | x
# The first day | 100 GB, and 31 of them are used. Who looks at that?
!t
# Three months later | Each deployment leaves an old image. Each build leaves cache. And the logs have <b>no limit</b> by default.
i: 34 GB | v
b: 22 GB | b
l: 28 GB | r
t: 99 GB | r | 99
n: | g | | Nobody has looked for three months
# Suddenly nothing works | The database can't write any more. Often this happens at night.
~ no space left on device
v: can't write | r
n: | r | | Database down
# First look, then delete | Docker shows you who it was.
$ docker system df
y: awake | g
y>t who was it? | g
v: 15 GB | t
# Clean up safely | Old images and build cache can be made again at any time.
$ docker image prune -a && docker builder prune
i: 4 GB | v
b: 0 GB | b
t: 47 GB | g | 47
n: | g | | It works again. But for how long?
# Solve it for good | Limit the logs, for new containers too. Docker's <code>local</code> driver keeps about 100 MB per container.
~ "log-driver": "local"
l: 1 GB | t
t: 20 GB | t | 20
n: | t | | Limit the logs, clean up every week
# Hands off the volumes | <code>--volumes</code> deletes those that no container uses right now. A stopped database that was removed may be one of them.
$ docker system prune -a --volumes
~ WARNING! This will remove: - all anonymous volumes not used by at least one container
v: careful! | r
n: | r | | Read before you confirm
`),
table(["What's used up?","What happens","How you see it","What helps"],["Memory","Process killed, code 137","<code>OOMKilled: true</code>","Raise the limit or find the leak"],["CPU time","Slower, no error","<code>nr_throttled</code> in cpu.stat","Raise --cpus or do less"],["Disk","Nobody can write","<code>docker system df</code>","prune, limit the logs"],["Number of processes","\"can't fork\"","<code>pids.events</code>","<code>--pids-limit</code>, find the cause"]),
code("Set limits, and see them from the inside","bash",`docker run -d --name shop \\
  --memory 512m --memory-swap 512m \\
  --cpus 1.5 --pids-limit 200 shop:1.5

docker stats --no-stream shop
docker exec shop cat /sys/fs/cgroup/memory.max      # 536870912  (cgroup v2)
docker exec shop cat /sys/fs/cgroup/cpu.max         # 150000 100000
docker exec shop cat /sys/fs/cgroup/pids.max        # 200

docker update --cpus 2 shop                         # change it while running`),
cards(["Memory","red","Always set a limit","Same value for --memory-swap: no slow swapping","Java and Node: check whether the version knows about limits"],["CPU","blue","Weight instead of a ceiling, if you can","A ceiling where customers pay for a fixed share","Look at throttling before you look at the code"],["Disk","gold","Logs: driver local, or max-size","Prune with <code>--filter until=168h</code>","Alarm at 80%, not at 99%"])
);
ask("run","An app with <code>--cpus=0.5</code> often answers slowly, although the server is almost idle. What's going on?",["The memory is full","It's throttled: the ceiling applies even if the processor is free","The image is too big","DNS"],1,"Look at nr_throttled in /sys/fs/cgroup/cpu.stat.");

mod("limits","run",{id:"debug",title:"Debugging: from \"it doesn't work\" to the cause",short:"Debugging",blurb:"Exit codes, logs, connection refused, and containers without a shell.",
lede:"Nearly every container problem belongs to one of four families: it doesn't start, it stops, it can't be reached, or it's slow. With a fixed order of questions, you'll find the cause in minutes instead of guessing for hours.",
tags:["docker logs","exit code","connection refused","docker debug","netshoot"],
analogy:{icon:"🩺",t:"Like at the doctor's",p:"First the simple questions: is the patient <b>awake</b> (ps)? What does it <b>say</b> (logs)? What did the <b>last doctor write</b> (inspect)? Only then do you <b>look inside</b> (exec)."},
remember:["Order: ps -a, logs, inspect, exec.","\"Refused\": somebody's there, but the door is closed. \"Timeout\": nobody answers at all.","No shell in the image? Bring your tools along in a second container."],
traps:["Repairing inside the running container: at the next start, it's all gone. Repair the image.","An app that listens on 127.0.0.1 can't be reached from outside its container, even with -p."],
qc:[{q:"A container ends immediately with code 127. What do you check?",o:["The memory","Whether the command in CMD or ENTRYPOINT exists","The network","The volume"],a:1,e:"127 means: command not found. 126 means: found, but not executable."},{q:"You get \"connection refused\" from a published port, and the container is running. What's the most common cause?",o:["The app listens only on 127.0.0.1 inside the container","The internet is down","The image is old","Too many layers"],a:0,e:"It must listen on 0.0.0.0, that is, on all its network cards."}]},`
Exit code: The number a program leaves behind when it ends. 0 means fine.
Standard output: What a program prints. Docker collects it as the log.
Connection refused: The computer is there, but nothing listens on this port.
Timeout: Nobody answers. Often a firewall or a wrong address.
0.0.0.0: "On all network cards." An app in a container must listen there.
Sidecar container: A second container that uses the network or the processes of the first.`,
{h:"Watch it happen"},
anim("The container won't stay up","Four questions in a fixed order",`
box y 0,1.6,2.2 You | it doesn't work! | r
pod c 4.6,1.6,2.6 shop | ? | x
box q1 9,0.2,2.9 1 ps -a | is it running? | x
box q2 9,1.3,2.9 2 logs | what does it say? | x
box q3 9,2.4,2.9 3 inspect | why did it stop? | x
box q4 9,3.5,2.9 4 run ... sh | look inside | x
note n 0,3.5,7.6 Don't guess. Ask in order | | x
# Where is it? | <code>docker ps</code> shows nothing. That's normal: it only shows running containers.
$ docker ps
y>c hello? | r
# Question 1: is it still there? | With -a you see the stopped ones too, and the first clue: the code.
$ docker ps -a
~ shop   Exited (1) 4 seconds ago
y>c ps -a | b
q1: Exited (1) | r
c: Exited (1) | r
n: | g | | Code 1: the app itself reported an error
# Question 2: what did it say? | The last lines almost always contain the answer.
$ docker logs --tail 20 shop
~ KeyError: 'DB_HOST'
y>c logs | b
q2: DB_HOST is missing | r
n: | r | | A setting is missing
# Question 3: what did Docker notice? | Settings, mounts, reason for the end. Here you see: really no DB_HOST.
$ docker inspect shop --format '{{.Config.Env}} {{.State.OOMKilled}}'
y>c inspect | b
q3: no DB_HOST, no OOM | g
# Question 4: go in and look | It's not running, so exec doesn't work. Start a new one with a shell instead.
$ docker run --rm -it --entrypoint sh shop
y>c sh | b
q4: files are all there | t
# The cure | Now you know it instead of guessing.
$ docker run -d --name shop2 -e DB_HOST=db shop
c: running | t | | shop2
y: solved in 2 minutes | t
n: | t | | Found: a missing setting
`),
anim("Connection refused, or timeout?","Follow the request, door by door",`
box b 0,1.4,1.9 Browser | | b
box p 3.4,1.4,2.1 Host port | 8080 | x
zone c 6.8,0.2,5.2,3.3 Container shop | | a
box e 7.1,1.4,1.9 Port 8000 | eth0 | x
pod a 9.9,1.4,1.9 App | | t
note n 0,3.8,12 Three doors one after the other | | x
# The request has to go through three doors | The port of the host, the port of the container, and an app that listens.
!p e a
# Door 1: is the port published? | No PORTS entry, no door.
$ docker ps --format '{{.Names}} {{.Ports}}'
~ shop   0.0.0.0:8080->80/tcp
b>p :8080 | b
p: to port 80 | g
# Door 2: the right number inside? | It points to 80, but the app listens on 8000. Nobody's at home on port 80.
p/e :80
n: | r | | "Connection reset" or "refused": wrong port inside
# Fixed, and still nothing | Now the number is right.
$ docker run -d --name shop -p 8080:8000 shop
p: to port 8000 | t
p>e :8000 | t
e/a refused
n: | r | | The app is running, but not listening here
# Door 3: where does the app listen? | On 127.0.0.1. That's the container's own loopback: only the container itself gets in.
$ docker exec shop ss -tln
~ LISTEN  127.0.0.1:8000
a: only 127.0.0.1 | r
# Listen everywhere | <b>0.0.0.0</b> means: on all network cards. In a container that's right, because the wall is around it.
$ uvicorn shop:app --host 0.0.0.0 --port 8000
a: 0.0.0.0:8000 | t
b>p | t
p>e | t
e>a 200 OK | t
n: | t | | All three doors are open
# And if it's a timeout? | Then nobody answered at all, not even a "no". Think of a firewall, a wrong address, or a security group.
n: | g | | Refused: somebody says no. Timeout: silence
!b
`),
anim("No shell inside? Bring your own tools","Debugging a distroless container",`
zone c 3.2,0.2,4.4,3.4 Container shop (distroless) | | t
pod a 3.5,0.8,3.8 shop | process 1 | t
box k 3.5,2.2,3.8 No shell, no curl, no ps | | x
box y 0,0.8,2 You | | b
pod? d 8.9,0.8,3 netshoot | 100 tools | a
box? p 8.9,2.2,3 db:5432 | | v
note n 0,3.9,11.9 Small and safe images have no tools | | x
# The normal way fails | A good image contains only the app. There's no shell in it.
$ docker exec -it shop sh
~ exec: "sh": executable file not found in $PATH
y/a sh
# Don't put tools in the image | They'd be there for an attacker too, for ever.
!k
n: | r | | Please don't: apt install curl vim …
# A second container moves in | It gets its <b>own files</b>, but shares the <b>network and the processes</b> of shop.
$ docker run --rm -it --network container:shop --pid container:shop nicolaka/netshoot
+d
d=a | a
n: | a | | Same network, same processes, own tools
# It sees what shop sees | Its localhost is the localhost of shop.
$ curl -s localhost:8000/healthz
d>a localhost:8000 | a
a>d ok | t
# Follow the traffic | Does the database answer? Is the name right?
$ nc -vz db 5432
+p
d>p | v
p>d open | t
# Look at the files | Through /proc, even the files of shop can be read.
$ ls /proc/1/root/app
d>a /proc/1/root | a
# Then it disappears | Exit, and it's gone. shop has been running all the time.
-d p
n: | t | | Nothing left behind
# The same idea elsewhere | Docker Desktop has <code>docker debug shop</code>. In Kubernetes it's called <code>kubectl debug</code>.
!a
`),
table(["Message","Usually means","First step"],["<code>port is already allocated</code>","Another container or program has the port","<code>docker ps</code>, or <code>ss -tlnp</code>"],["<code>exec format error</code>","Wrong processor, or a script without <code>#!/bin/sh</code>","<code>docker image inspect … {{.Architecture}}</code>"],["<code>no such file or directory</code> for a file that's there","Windows line endings in the script, or a missing library (Alpine)","<code>file start.sh</code>, save with LF"],["<code>could not resolve host: db</code>","Not in the same network, or in the default bridge","<code>docker network inspect</code>"],["<code>permission denied</code>","Wrong user number on the mount","<code>ls -ln</code> on the host"],["<code>manifest unknown</code>","This tag doesn't exist","Check the name in the registry"]),
code("The first five minutes","bash",`docker ps -a --filter name=shop
docker logs --tail 50 --timestamps shop
docker inspect shop --format '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}} {{.State.Error}}'
docker inspect shop --format '{{json .NetworkSettings.Networks}}'
docker events --since 30m --until 0s --filter container=shop

docker top shop                      # processes, without a shell in the container
docker diff shop                     # which files has it changed?
docker cp shop:/app/config.yml .     # fetch a file, even from a stopped container`),
cards(["It doesn't start","red","125: Docker itself, wrong option","126 and 127: the command","1: read the log"],["It can't be reached","blue","Published? Right number inside?","Listening on 0.0.0.0?","Same network, right name?"],["It's slow","gold","<code>docker stats</code>: CPU, memory, disk","Throttled? Swapping?","Is it waiting for something else?"])
);
ask("run","An app runs, the port is published correctly, but the browser gets no answer. <code>ss -tln</code> in the container shows 127.0.0.1:8000. What do you change?",["Publish another port","Let the app listen on 0.0.0.0","Open the firewall","Restart Docker"],1,"127.0.0.1 in the container is only the container itself.");
