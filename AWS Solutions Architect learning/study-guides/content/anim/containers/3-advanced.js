// ===== ADVANCED =====
mod("debug","image",{id:"buildkit",title:"Fast and safe builds with BuildKit",short:"BuildKit",blurb:"Parallel stages, cache mounts, build secrets, a shared cache for CI.",
lede:"BuildKit is the engine behind <code>docker build</code>. It doesn't simply work through your Dockerfile from top to bottom: it draws a plan, skips what nobody needs, and works on several things at once. If you know how, a ten-minute build becomes one minute, and no password ends up in the image.",
tags:["BuildKit","buildx","cache mount","secret mount","registry cache","bake"],
analogy:{icon:"👩‍🍳",t:"A kitchen with several cooks",p:"The old builder was one cook who read the recipe line by line. BuildKit is a <b>head chef</b>: first reads the whole recipe, lets one cook chop while another boils, doesn't make the dessert if nobody ordered it, and keeps yesterday's stock in the fridge."},
remember:["Stages that don't depend on each other run at the same time.","A cache mount survives even if the layer must be built again.","Secrets only through <code>--mount=type=secret</code>, never through ARG, ENV or COPY."],
traps:["A fresh CI computer has an empty cache. Without <code>--cache-from</code>, every build starts from nothing.","<code>RUN rm secret.txt</code> doesn't remove the file from the layer below."],
qc:[{q:"Where can the value of a build ARG still be found later?",o:["Nowhere","In <code>docker history</code> of the image","Only in the registry","In the volume"],a:1,e:"That's why ARG isn't suitable for passwords."},{q:"What does <code>mode=max</code> mean for the build cache?",o:["The cache may be bigger","The steps of the intermediate stages are stored too","Everything is compressed more","Only the last layer is stored"],a:1,e:"The default, mode=min, stores only the layers of the final image. With multi-stage, the expensive steps are missing then."}]},`
BuildKit: The engine that carries out docker build, with a plan, a cache and parallel steps.
buildx: The docker command for everything BuildKit can do, for example building for several processors.
Build graph: The plan of which step needs which other step.
Cache mount: A folder that's kept between builds but isn't in the image.
Secret mount: A file that's there only during one RUN and leaves no trace.
Registry cache: A build cache stored in a registry, so that every CI computer can use it.
Bake: Describes several builds in one file and runs them together.`,
{h:"Watch it happen"},
anim("From a list to a plan","Parallel stages, and work that nobody needs",`
box f 0,1.6,2.1 Dockerfile | 4 stages | x
box a 3.2,0.2,2.8 frontend | npm build, 60 s | b
box b 3.2,1.6,2.8 backend | go build, 50 s | t
box c 3.2,3,2.8 tests | go test, 40 s | g
box z 8.4,0.9,2.8 final | COPY --from … | v
note n 7.2,3,4.7 One after the other: 150 s | | x
# The recipe has four stages | frontend, backend, tests and the final image. The old builder went through everything in order.
$ docker build -t shop .
f>a | x
f>b | x
f>c | x
# BuildKit works backwards | It starts at the end and asks: "What does the final stage need?" That gives a plan.
z>a files from here | v
z>b program from here | v
a=z | b
b=z | t
# Nobody asked for the tests | No arrow leads from tests to the final image. So this stage is <b>left out</b>.
c: skipped | x
n: | t | | Without the tests: 110 s
# The rest at the same time | frontend and backend don't need each other, so they run in parallel.
a: building … | g
b: building … | g
n: | t | | At the same time: 60 s
a: done | t
b: done | t
a>z | b
&b>z | t
z: ready | t
# And if you want the tests? | Then ask for them by name. In CI, that's a step of its own.
$ docker build --target tests .
f>c | g
c: passed | t
# The trap | Many people believe their tests run in every build. Without <code>--target</code>, or a COPY from that stage, they never do.
!c
n: | g | | Tests only run if someone needs them
`),
anim("The fridge for packages","A cache mount survives even a change",`
box r 0,0.4,2.8 requirements.txt | 40 packages | b
box s 4.2,0.4,3 RUN pip install | | a
box w 8.8,0.4,3 Internet | PyPI | v
disk? k 4.2,2.4,3 Cache mount | /root/.cache/pip | t
box l 0,2.4,2.8 Layer | – | x
note n 8.2,2.4,3.7 | | x
# The first build | 40 packages are downloaded and installed. That takes 60 seconds.
~ RUN pip install -r requirements.txt
s>w*4 40 packages | v
w>s | v
s>l | a
l: 40 packages | a
n: | x | | 60 s
# You add one package | The list has changed, so the layer is void. And so <b>all 41</b> are downloaded again.
r: 41 packages | g
l: void | r
s>w*4 41 packages | r
w>s | r
n: | r | | 62 s again, for one package
# Give it a fridge | This folder lives outside the image and is kept between builds.
~ RUN --mount=type=cache,target=/root/.cache/pip \\
~     pip install -r requirements.txt
+k
s>k keeps the packages | t
k: 41 packages | t
# Another package | The layer is void again. But this time, 41 packages are in the fridge.
r: 42 packages | g
k>s 41 from the fridge | t
s>w 1 package | v
l: 42 packages | a
n: | t | | 8 s
# And the size of the image? | The fridge isn't in it. So you don't need <code>--no-cache-dir</code> any more.
!k
n: | t | | Image: not one byte bigger
# It works everywhere | npm: <code>/root/.npm</code>. Go: <code>/go/pkg/mod</code> and <code>/root/.cache/go-build</code>. Maven: <code>/root/.m2</code>.
!k s
`),
anim("The password in the layer","Why deleting doesn't help",`
box t 0,0.4,2.4 token.txt | secret | r
zone i 3.6,0.2,4.6,4.4 Image | | v
box? l1 3.9,3.4,4 FROM python | | x
box? l2 3.9,2.5,4 COPY token.txt | the file | r
box? l3 3.9,1.6,4 RUN pip install | private packages | t
box? l4 3.9,0.7,4 RUN rm token.txt | "deleted" | g
box h 9.4,1.6,2.5 Stranger | has the image | x
note n 0,4.9,11.9 To install, you need a password | | x
# The obvious way | Copy the password in, use it, delete it again. Looks clean.
+l1
+l2
t>l2 COPY | r
+l3
+l4
n: | g | | In the finished container there's no token.txt
# Layers don't forget | rm only puts a cover on top. The layer below still contains the file, and it's delivered with the image.
$ docker save shop -o shop.tar && tar -xf shop.tar
h>l2 unpack | r
h: has the token | r
n: | r | | Layer 2 still contains the password
# ARG is no better | The value is in the image's history, for all to read.
$ docker history --no-trunc shop
~ RUN |1 TOKEN=s3cr3t /bin/sh -c pip install …
!l3
# The right way: hand it over briefly | BuildKit puts the file into memory during <b>one single RUN</b>. After that it's gone.
$ docker build --secret id=token,src=token.txt .
-l2 l4
l3: with --mount=type=secret | t
t>l3 only while RUN runs | t
h: has the image | x
n: | t | | /run/secrets/token, only in this step
# The stranger looks again | No layer, no history, nothing.
h>l3 search | x
h: finds nothing | t
n: | t | | No trace in the image
# If it has already happened | A password that was in an image that others could pull is no longer secret. <b>Exchange it</b>, don't just build again.
t: exchanged | g
n: | g | | First exchange the token, then clean up
`),
anim("CI always starts from nothing","A shared cache in the registry",`
box g 0,1.4,2 Git push | | b
box c1 3.2,0.2,2.6 CI computer 1 | empty | x
box c2 3.2,2.8,2.6 CI computer 2 | empty | x
disk r 7.6,1.4,3 Registry | image | v
box? k 7.6,2.8,3 Cache shop:cache | all steps | t
note n 0,4.1,11 On your laptop: 5 s | | x
# Fast on your laptop | All the steps are in the local cache.
!g
# Slow in CI | Each job gets a fresh computer. Nothing there, so everything is built again.
g>c1 | b
c1: builds all: 6 min | r
c1>r image | v
n: | r | | CI: 6 minutes for one changed line
# Put the cache where everyone can get it | After the build, the steps go into the registry too.
$ docker buildx build --cache-to type=registry,ref=reg/shop:cache,mode=max …
+k
c1>k mode=max | t
# The next job, another computer | It's just as empty, but fetches the finished steps.
$ docker buildx build --cache-from type=registry,ref=reg/shop:cache …
g>c2 | b
k>c2 finished steps | t
c2: only the new ones: 40 s | t
c2>r image | v
n: | t | | CI: 40 seconds
# Why mode=max? | The default, <code>min</code>, stores only the layers of the final image. But the expensive part is in the build stage.
!k
n: | g | | mode=min forgets the build stage
# Who may write? | Let only the main branch write to the cache. Otherwise a strange pull request could smuggle something in.
!c1
n: | g | | Reading: everyone. Writing: main only
`),
table(["Mount","For what","In the image?"],["<code>type=cache</code>","Downloads of pip, npm, Go, apt","No, stays with the builder"],["<code>type=secret</code>","Tokens and passwords","No, gone after the RUN. Default path <code>/run/secrets/&lt;id&gt;</code>, readable only by root"],["<code>type=ssh</code>","Private Git repositories","No, only the connection to your SSH agent"],["<code>type=bind</code>","Read files without COPY","No"],["<code>type=tmpfs</code>","Short-lived files in memory","No"]),
code("A Dockerfile that uses it all","dockerfile",`# syntax=docker/dockerfile:1
FROM python:3.13-slim AS deps
WORKDIR /app
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \\
    --mount=type=secret,id=pip_token \\
    PIP_INDEX_URL="https://ci:$(cat /run/secrets/pip_token)@pypi.example/simple" \\
    pip install --prefix=/install -r requirements.txt

FROM deps AS tests
COPY . .
RUN PYTHONPATH=/install/lib/python3.13/site-packages python -m pytest -q

FROM python:3.13-slim
COPY --from=deps /install /usr/local
COPY . /app
WORKDIR /app
USER 10001
CMD ["python", "shop.py"]`),
cards(["When it's slow","teal","<code>--progress=plain</code> shows the time per step","Look for the first step that isn't CACHED","Is something in .dockerignore missing?"],["Where the cache lives","blue","<code>type=registry</code>: works everywhere","<code>type=gha</code>: GitHub Actions","<code>type=local</code>: a folder"],["Several images","gold","<code>docker buildx bake</code> builds them together","Shared stages are built only once","One file instead of five scripts"])
);
ask("images","A Dockerfile has a stage called tests, but a failing test never stops the build. Why?",["Tests don't work in Docker","The final stage doesn't need the tests stage, so BuildKit leaves it out","The cache is broken","pytest is missing"],1,"Build it explicitly with --target tests.");
ask("ops","A token was passed with --build-arg. The image is public. What do you do first?",["Delete the tag","Exchange the token","Build again with --no-cache","Make the image smaller"],1,"It's in docker history. Anyone may already have read it.");

mod("buildkit","sec",{id:"harden",title:"Attack and defence: making containers safe",short:"Hardening",blurb:"The Docker socket, root, capabilities, read-only files, scanning.",
lede:"Imagine that an attacker has found a hole in your web app and is now inside the container. What can they do? This module plays that through, once with the usual settings and once with five small changes that cost you ten minutes.",
tags:["docker.sock","non-root","cap-drop","read-only","no-new-privileges","scan"],
analogy:{icon:"🏨",t:"A hotel guest",p:"A normal guest has a key to <b>one room</b>. Running as root is a guest in a staff uniform. <code>--privileged</code> is a guest with the <b>master key</b>. And whoever has the Docker socket sits <b>at reception</b> and makes new keys."},
remember:["Whoever can reach the Docker socket is root on the host.","Not root, read-only, no capabilities, no new privileges: four switches.","The same image gets new known holes every week. Scan again and again."],
traps:["<code>--privileged</code> \"because then it works\" removes almost all walls. Look for the one right that's missing.","<code>:latest</code> in production: you don't know which holes you're running."],
qc:[{q:"A tool wants you to mount <code>/var/run/docker.sock</code>. What does that mean?",o:["It can read logs","It can do anything on this computer, like root","It gets a faster network","Nothing special"],a:1,e:"It could start a container that contains the host's whole disk."},{q:"What does <code>--cap-drop ALL --cap-add NET_BIND_SERVICE</code> achieve?",o:["The container may do everything","The container keeps only the right to open ports below 1024","It has no network","It runs faster"],a:1,e:"First take everything away, then give back what's needed."}]},`
Attack surface: Everything an attacker could try something on. Less is better.
Container escape: Breaking out of the container onto the host.
Docker socket: The file through which the daemon takes orders. Access means power over the host.
Non-root: The app runs as an ordinary user without special rights.
Read-only root: The container can't change its own files.
CVE: The public number of a known security hole.
Least privilege: Give only the rights that are really needed.`,
{h:"Watch it happen"},
anim("The most dangerous file of all","/var/run/docker.sock",`
zone h 2.6,0.2,9.4,4.2 Host | | x
box u 0,1.4,1.9 Attacker | | r
pod t 2.9,1.4,2.6 ci-tool | with the socket | b
box s 6.6,1.4,2.2 docker.sock | | g
box d 9.6,1.4,2.1 Daemon | is root | a
pod? e 9.4,3.2,2.3 new container | privileged | r
disk f 2.9,3.2,2.6 Host's disk | all files | v
note n 0,4.7,12 A tool that builds images wants the socket | | x
# A harmless wish | A CI tool wants to start containers. So somebody mounts the Docker socket.
$ docker run -v /var/run/docker.sock:/var/run/docker.sock ci-tool
t>s start a container | b
s>d | a
# A hole in the tool | An attacker gets in. Until now they have only a small container.
u>t through a hole | r
t: taken over | r
# But the socket is there | They give the daemon an order, and the daemon is <b>root</b>.
$ docker run --privileged -v /:/host alpine chroot /host
t>s start this | r
s>d | r
+e
d>e | r
# The whole computer is inside the new container | Passwords, keys, the files of all the other containers.
e>f reads everything | r
f: taken over | r
h: taken over | r
n: | r | | From a small hole to root on the host in one command
# How do you do it better? | For building: rootless BuildKit or a build service. For reading only: a socket proxy that lets few requests through.
-e
h: . | x
t: without the socket | t
f: all files | v
t/s no access
n: | t | | No socket in a container, with very few exceptions
`),
anim("Five switches against a burglar","The same attack, five times weaker",`
box a 0,1.6,2.2 Attacker | in the app | r
box g1 3.2,0.2,4.2 Write into system files | possible | r
box g2 3.2,1.2,4.2 Install tools | possible | r
box g3 3.2,2.2,4.2 Special rights | 14 capabilities | r
box g4 3.2,3.2,4.2 Become root through sudo | possible | r
box g5 3.2,4.2,4.2 Use up the computer | no limit | r
note n 8.2,0.2,3.7 The usual settings | | r
note o 8.2,2.2,3.7 0 of 5 closed | | r
# The usual settings | The app runs as root, can write everywhere and has no limit. All five ways are open.
$ docker run shop
a>g1 | r
a>g3 | r
a>g5 | r
# 1. Not as root | An ordinary user can't change system files.
$ docker run --user 10001 …
g1: no rights | t
a/g1
o: | g | | 1 of 5 closed
# 2. Read-only | The attacker can't save anything, not even their tools. Only /tmp is open, in memory.
$ docker run … --read-only --tmpfs /tmp:noexec …
g2: read-only file system | t
a/g2
o: | g | | 2 of 5 closed
# 3. Special rights away | Docker gives root in the container 14 <b>capabilities</b>. A web app needs none of them.
$ docker run … --cap-drop ALL …
g3: 0 capabilities | t
a/g3
o: | g | | 3 of 5 closed
# 4. No way up | Programs such as sudo may no longer make anyone more powerful.
$ docker run … --security-opt no-new-privileges …
g4: forbidden | t
a/g4
o: | g | | 4 of 5 closed
# 5. A fence around it | Memory, CPU and number of processes are limited. Crypto mining and fork bombs stay small.
$ docker run … --memory 512m --cpus 1 --pids-limit 200 shop
g5: limited | t
a/g5
o: | t | | 5 of 5 closed
# What's left? | The attacker is still in the app and sees its data. But they're sitting in an empty room with no tools.
n: | t | | The hole is still there. The damage is small
a: stuck | x
`),
anim("What does --privileged really do?","One switch removes almost all walls",`
pod c 0,1.7,2.4 Container | normal | t
box w1 3.8,0.2,3 seccomp | ~44 calls blocked | t
box w2 3.8,1.2,3 Capabilities | 14 of about 40 | t
box w3 3.8,2.2,3 AppArmor | protects /proc, /sys | t
box w4 3.8,3.2,3 Devices | only a few | t
box k 8.4,0.7,3.4 Kernel settings | modules, time | x
disk d 8.4,2.7,3.4 Host's hard disk | /dev/sda1 | x
note n 0,4.4,11.8 Four filters between the container and the host | | t
# The normal case | Even if the process is root in the container, there are four filters in front of it.
c/w1 change the time
c/w4 /dev/sda1
# "It doesn't work" | A VPN container wants to create a network card and isn't allowed to. Somebody finds the magic word on the internet.
$ docker run --privileged vpn
c: privileged | r
# All the filters fall | Not one, but all of them.
-w1 w2 w3 w4
n: | r | | All four filters are gone
# The way is clear | The container can mount the host's disk and change everything on it.
$ mount /dev/sda1 /mnt
c>d mount | r
d: open | r
c>k | r
k: changeable | r
# What was really missing? | The VPN needed <b>one</b> right and <b>one</b> device. Give it just that.
$ docker run --cap-add NET_ADMIN --device /dev/net/tun vpn
c: one more right | g
+w1 w2 w3 w4
w2: 15 of about 40 | g
w4: + /dev/net/tun | g
d: /dev/sda1 | x
k: modules, time | x
c/w4 /dev/sda1
n: | t | | The filters stay. Only one small door is open
`),
anim("A safe image gets old","Why you scan again and again",`
box i 0,0.4,2.8 shop:1.5 | unchanged | v
box s 4.4,0.4,2.6 Scanner | trivy | a
disk b 8.8,0.4,3 List of holes | CVE database | x
box r 0,2.4,2.8 Result | – | x
box x 4.4,2.4,2.6 New base image | – | x
note n 8.2,2.4,3.7 Monday | | x
# Monday: all good | The scanner compares the packages in the image with the list of known holes.
$ trivy image shop:1.5
s>i which packages? | a
s>b known holes? | a
r: 0 serious ones | t
n: | t | | Monday: clean
# Thursday: somebody finds a hole | In openssl. Your image hasn't changed by one byte, but the <b>list has</b>.
b: + openssl hole | r
n: | g | | Thursday: the world has changed
# Friday: the same image, a different result | If you only scan when building, you never find out.
s>i | a
s>b | a
r: 1 critical | r
n: | r | | Friday: critical
# The cure is usually simple | Not repair, but <b>build again</b> on a newer base image.
$ docker build --pull --no-cache -t shop:1.5.1 .
x: newer, patched | t
x>i new base | t
i: new | t | | shop:1.5.1
s>i | a
r: 0 serious ones | t
n: | t | | Clean again
# Automatically, please | Scan the running images every night. Let a bot (Renovate, Dependabot) suggest new base images.
!s
n: | b | | Every night, not only at the build
# Not every hole concerns you | 200 reports about packages you never call tire everyone. Start with: critical, has a fix, reachable. Small images have fewer to begin with.
$ trivy image --severity CRITICAL,HIGH --ignore-unfixed shop:1.5.1
!r
n: | g | | Few packages, few reports
`),
table(["Switch","Protects against","If something breaks"],["<code>--user 10001</code>","Changing system files, easy escapes","Set the owner of the data folders"],["<code>--read-only --tmpfs /tmp</code>","Installed tools, changed pages","Find the folder: <code>docker diff</code>"],["<code>--cap-drop ALL</code>","Misuse of root rights","Give back one, e.g. <code>NET_BIND_SERVICE</code>"],["<code>--security-opt no-new-privileges</code>","Climbing up through sudo","Hardly ever breaks anything"],["<code>--memory --cpus --pids-limit</code>","Paralysing the host","Measure, then raise"]),
code("All switches in one Compose file","yaml",`services:
  shop:
    image: registry.example/shop@sha256:77e2…
    user: "10001:10001"
    read_only: true
    tmpfs: ["/tmp:noexec,nosuid,size=64m"]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 512m
    cpus: 1
    pids_limit: 200
    secrets: [db_password]           # the file /run/secrets/db_password
    networks: [front]

secrets:
  db_password:
    file: ./db_password.txt          # not in Git!
networks:
  front: {}`),
cards(["Check yourself","teal","<code>docker run --rm -it --cap-drop ALL …</code>","<code>docker inspect --format '{{.HostConfig.Privileged}}'</code>","<code>docker bench security</code>: a whole checklist"],["Secrets","red","Not in the image, not in Git","As a file, not as an environment variable","Environment variables show up in inspect and error reports"],["When that's not enough","gold","Code from strangers: gVisor or a small VM","Rootless Docker: root inside is nobody outside","Keep the kernel and runc up to date"])
);
ask("ops","A container must listen on port 443 without root, with as few rights as possible. Which option fits?",["--privileged","--cap-drop ALL, and an app on port 8443, published with -p 443:8443","--network host as root","Mount docker.sock"],1,"The low port is opened on the host side. Inside, no special right is needed.");

into("prod",
anim("Two machines, one network","Follow a packet through the overlay",`
zone h1 0,0.2,5.2,3.4 Host 1 · 192.168.1.10 | | b
zone h2 6.8,0.2,5.2,3.4 Host 2 · 192.168.1.11 | | t
pod w 0.3,0.8,2.2 web | 10.0.5.3 | b
box v1 2.9,2.3,2 VXLAN | packs | a
box v2 7.1,2.3,2 VXLAN | unpacks | a
pod d 9.5,0.8,2.2 db | 10.0.5.4 | t
note n 0,3.9,12 [ web → db ] | | x
# Two containers, far apart | They're on different machines, but both believe they're in the network 10.0.5.0.
$ docker network create -d overlay --attachable shop
!w d
# web writes to db | An ordinary packet to 10.0.5.4. But the real network between the machines has never heard of this address.
w>v1 to 10.0.5.4 | b
n: | b | | [ 10.0.5.3 → 10.0.5.4 ]
# Into an envelope | Host 1 puts the whole packet into a UDP packet addressed to host 2.
v1: packed | a
n: | a | | [ 192.168.1.10 → 192.168.1.11 [ 10.0.5.3 → 10.0.5.4 ] ]
v1>v2 UDP 4789 | a
# Out of the envelope | Host 2 unpacks it and delivers it. Neither container has noticed anything.
v2: unpacked | a
v2>d | t
n: | t | | [ 10.0.5.3 → 10.0.5.4 ]
# If it doesn't work | Small requests often work, but nothing from one host to the other? Then the firewall is in the way.
v1/v2 blocked
n: | r | | Open: UDP 4789, and TCP + UDP 7946 (Swarm)
# Two traps | The envelope needs 50 bytes, so there's less room inside (MTU 1450). And it's <b>not encrypted</b> unless you say <code>--opt encrypted</code>.
!v1 v2
n: | g | | MTU 1450, and not secret by itself
`),
anim("An update without anybody noticing","What an orchestrator does, step by step",`
box l 0,1.6,2.4 Load balancer | | v
pod a 4.4,0.2,2.2 shop v1 | healthy | b
pod b 4.4,1.6,2.2 shop v1 | healthy | b
pod c 4.4,3,2.2 shop v1 | healthy | b
pod? x 7.6,0.2,2.2 shop v2 | starting | g
pod? y 7.6,1.6,2.2 shop v2 | starting | g
note n 0,4.2,11.9 3 copies are serving | | t
# On one host with Compose | Old one off, new one on. In between, customers see an error.
a: off | r
l/a 502
n: | r | | A gap of a few seconds
# An orchestrator goes in steps | ECS, Kubernetes or Swarm: first a new one, then an old one less.
a: healthy | b
+x
x: starting | g
l>b | b
n: | t | | 3 old ones are serving, 1 new one is warming up
# First check, then send customers | Only when the healthcheck is green does it get requests.
x: healthy | t
l>x | t
n: | t | | 4 copies are serving
# Let the old one finish | It gets nothing new, completes its requests, then SIGTERM.
a: finishing | g
a: off | x
-a
n: | t | | 3 copies are serving
# And the next | The same again, until all are new.
+y
y: healthy | t
l>y | t
-b
n: | t | | 2 new, 1 old
# What if v2 is broken? | Then it never becomes healthy. The update stops, and the old ones keep serving.
y: unhealthy | r
l/y
l>c | b
n: | g | | Stopped. Customers notice nothing
# So this is needed | A good healthcheck, an app that handles SIGTERM, and at least two copies. Without them, the best orchestrator is no help.
!l
n: | b | | Healthcheck + SIGTERM + 2 copies
`),
anim("Where do the logs go?","A container writes, and someone has to keep it",`
pod a 0,1.5,2.2 shop | print(…) | b
box d 3.2,1.5,2.4 Docker | log driver | a
disk f 7,0.2,2.6 json-file | 0 GB | x
disk l 7,1.5,2.6 local | max. 100 MB | t
box z 7,2.9,2.6 Central place | CloudWatch, Loki | v
box y 10.3,1.5,1.6 You | search | b
note n 0,4.2,11.9 The app simply writes to standard output | | x
# The simplest rule | Don't write files inside the container. Just print. Docker picks it up.
a>d lines | b
# The default has no end | json-file writes and writes. Without a limit, until the disk is full.
d>f*4 | r
f: 60 GB | r
n: | r | | json-file: no limit unless you set one
# Better for one server | The <b>local</b> driver keeps 5 files of 20 MB, compressed. Old lines are dropped.
~ { "log-driver": "local" }
f: not used | x
d>l | t
y>l docker logs | t
n: | t | | local: about 100 MB per container
# But then the container is gone | With <code>docker rm</code>, its logs disappear too. Exactly when you want to know why it crashed.
$ docker rm -f shop
a: removed | x
l: deleted | r
y/l gone
# So: to a central place | There they stay, from all servers together, and you can search.
a: print(…) | b
l: max. 100 MB | t
d>z | v
y>z search: error | v
n: | v | | Logs outlive the container
# If the central place hangs | Then by default Docker waits, and <b>your app waits too</b>. In non-blocking mode, a 1 MB buffer catches it. When it's full, lines are lost.
$ docker run --log-opt mode=non-blocking --log-opt max-buffer-size=4m shop
z: slow | r
d/z
a: keeps running | t
n: | g | | Choose: lose lines or stop the app
`),
anim("A seal on the image","Signature and list of ingredients",`
box g 0,0.4,2.2 Git | reviewed | b
box p 3.2,0.4,2.4 Pipeline | builds, scans | a
disk r 7,0.4,2.4 Registry | | v
box k 10,0.4,2 Cluster | checks | t
box? s 3.2,2.2,2.4 Signature | for sha256:77e2 | g
box? b 7,2.2,2.4 SBOM | 214 packages | t
box? e 7,3.5,2.4 Strange image | sha256:bad0 | r
note n 0,3.5,6.4 Who built this image? | | x
# From code to image | The pipeline takes only reviewed code and builds the image.
g>p | b
p>r shop@sha256:77e2 | a
r: shop | v
# A list of ingredients | The <b>SBOM</b> names every package and its version.
$ syft registry.example/shop@sha256:77e2… -o spdx-json
+b
p>b | t
# And a seal | <b>cosign</b> signs the fingerprint. Not the name: names can be moved.
$ cosign sign registry.example/shop@sha256:77e2…
+s
p>s sign | g
s>r | g
# The cluster checks | Right seal, from your pipeline? Then it may start.
r>k shop | v
k: seal is genuine | t
n: | t | | Built by our pipeline, unchanged
# Somebody smuggles one in | An attacker has stolen access to the registry and pushes their own image.
+e
e>k | r
k: no seal! | r
n: | r | | Refused: not signed
# Tomorrow, a new hole becomes known | "Who uses log4j 2.14?" You search the lists instead of opening 300 images.
$ grype sbom:sbom.json
-e
k: checks | t
b: log4j 2.14? yes! | g
n: | g | | Found in minutes instead of days
`));
