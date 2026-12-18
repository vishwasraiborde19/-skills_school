const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","From your code to a running app, and where each module belongs",`
c 0,0 Your code | app.py, requirements.txt | b
f 1,0 Dockerfile | the recipe | g
i 2,0 Image | packed and frozen | v
r 3,0 Registry | the shop for images | x
k 3,1 Container | the image, running | t
n 2,1 Network | who can reach it? | a
v 1,1 Volume | data that must stay | g
m 0,1 Compose | several containers together | b
c>f 1
f>i 2 build | g
i>r 3 push | v
r>k 4 run | t
n>k 5 | a
v-n 5 | w
m-v 6 | w
1. You write code. A <b>Dockerfile</b> describes what it needs to run.
2. <code>docker build</code> follows the recipe and makes an <b>image</b>: one package with your app and everything around it.
3. <code>docker push</code> puts the image in a <b>registry</b>, so that other machines can get it.
4. <code>docker run</code> starts a <b>container</b> from it. It behaves the same on your laptop and on the server.
5. The container gets a network, and a volume if its data must survive.
6. Real apps have several containers. <b>Compose</b> starts them all with one command.`));
zero("basic",{title:"Start from zero: why apps break, and what a package is",blurb:"Programs, dependencies, images and containers, without any background.",
lede:"You don't need Docker experience. First you'll see the problem that containers solve. Then you'll learn the two words that everything rests on, <b>image</b> and <b>container</b>, and run your first one.",
tags:["dependency","image","container","host","registry"],
analogy:{icon:"🍱",t:"A lunch box",p:"You could send a friend a recipe and hope they have the right oven, spices and pans. Or you send a <b>lunch box</b>: everything is inside, ready to eat anywhere. The <b>image</b> is the closed lunch box, and you can make a thousand identical ones. The <b>container</b> is one that somebody has opened and is eating."},
remember:["Image = frozen package. Container = a running copy of it.","One image can start many containers.","Deleting a container deletes everything that was written inside it."],
traps:["Saying \"image\" and \"container\" as if they were the same.","Changing something inside a running container and expecting it to be there next time. Change the Dockerfile and build again."],
qc:[{q:"You start the same image three times. What do you have?",o:["Three images","One image and three containers","One container","An error"],a:1,e:"Like three running copies of the same program, each separated from the others."},{q:"What does a container image contain?",o:["Only your code","Your code plus the runtime, libraries and settings it needs","A whole computer with its own kernel","Only a list of commands"],a:1,e:"The kernel isn't included. It comes from the machine on which the container runs."}]},`
Dependency: Something your program needs to run, such as Python 3.13 or a library.
Runtime: The program that executes your code, such as Python, Node.js or Java.
Image: A read-only package with an app and all its dependencies.
Container: A running copy of an image, separated from other programs.
Host: The machine on which containers run.
Docker: The best-known tool for building images and running containers.`,
fig("\"But it works on my machine\"","The same code on three computers",`
[0,0,3,0]:1,2 Without containers | r
[0,1,3,1]:3,4 With a container | t
a 0,0 Same code | app.py | b
b 1,0:1 Ana's laptop | Python 3.13, works | t
c 2,0:2 Ben's laptop | Python 3.8, error | r
d 3,0:2 Server | library missing, error | r
e 0,1 Image | code + Python 3.13 + libraries | v
f 1,1 Ana's laptop | works | t
g 2,1 Ben's laptop | works | t
h 3,1:3,4 Server | works | t
a>b 1
e>f 3 | t
f-g 4 | w
g-h 4 | w
1. Ana writes a program. On that laptop it works, because the Python version and libraries happen to fit.
2. Ben and the server have other versions, and the same code fails. Everyone loses hours.
3. Now Ana packs the code <b>together with</b> the right Python and the libraries into an image.
4. Each computer only needs Docker. Inside, it looks exactly the same everywhere.`),
fig("Image and container","One frozen package, three running copies",`
i 0,1 Image nginx:1.29 | read-only, about 70 MB to download | v
a 2,0 Container web1 | port 8081 | t
b 2,1 Container web2 | port 8082 | t
c 2,2 Container test | stopped | x
l 3,0 Own writable layer | changes of web1 | g
r 3,2 docker rm test | layer is gone, image stays | r
i>a 1 run | t
i>b 2 run | t
i>c 2 run | t
a>l 3 | g
c>r 4 | r
1. <code>docker run</code> makes a container from the image. If the image isn't there, Docker downloads it first.
2. Do it again and you get another container. They all share the same image, so this takes almost no extra space.
3. What a container writes goes into its own thin <b>writable layer</b>. The image never changes.
4. If you remove the container, its writable layer is gone too. That's good for tests and bad for a database. The cure is called <b>volume</b>.`),
sq("Your first container, in slow motion","docker run hello-world","You|terminal ; Docker client|docker ; Docker daemon|does the work ; Docker Hub|registry"+`
0>1 1 docker run hello-world | b
1>2 1 start this image | a
2! 2 is the image here? no
2>3 2 give me hello-world:latest | v
3>2 2 a few KB | t
2! 3 create container, start its process
2>1 4 "Hello from Docker!" | t
1>0 4 text in your terminal | t
2! 5 process ended → container stopped
1. The <b>client</b> is the command you type. It passes your wish on to the <b>daemon</b>, which runs in the background.
2. The daemon looks for the image on this machine. If it's missing, it downloads it from the registry.
3. It creates the container and starts the program that's written down in the image.
4. Everything the program prints comes to your terminal.
5. <b>A container lives exactly as long as its main program.</b> This one ends at once, and a web server runs until you stop it.`),
code("Your first ten minutes","bash",`docker run hello-world                        # does everything work?

docker run -d --name web -p 8080:80 nginx     # -d: in the background
# open http://localhost:8080 in the browser

docker ps                                     # what is running?
docker logs web                               # what does it say?
docker exec -it web sh                        # look around inside. "exit" leaves
docker stop web && docker rm web              # stop it, remove it
docker images                                 # which images are on this machine?`),
table(["Part of the command","Meaning"],["<code>docker run</code>","Make a container and start it"],["<code>-d</code>","Detached: run in the background"],["<code>--name web</code>","Call it web. Otherwise it gets a funny random name"],["<code>-p 8080:80</code>","Port 8080 on your machine leads to port 80 in the container. <b>Left is outside, right is inside</b>"],["<code>nginx</code>","The image. Without a tag, Docker takes <code>:latest</code>"]));
add("why","basic",`
Virtual machine (VM): A complete computer made of software, with its own operating system.
Hypervisor: The program that runs several virtual machines on one real one.
Kernel: The core of the operating system. Containers share the host's kernel.
Isolation: Programs can't see or disturb each other.`,
fig("Starting one more small app","Virtual machine or container?",`
[0,0,3,0]:1,2 Virtual machine | g
[0,1,3,1]:3,4 Container | t
a 0,0 Reserve memory | for example 2 GB | g
b 1,0 Boot an operating system | 20 to 60 seconds | g
c 2,0 Start the app | | g
d 3,0 Ready | strong wall around it | g
e 0,1 Kernel already runs | on the host | t
f 1,1 Set up walls | milliseconds | t
g 2,1 Start the app | | t
h 3,1 Ready | under a second | t
a>b 1
b>c 1
c>d 2
e>f 3 | t
f>g 3 | t
g>h 4 | t
1. A VM is a whole computer. It reserves memory and starts its own operating system, even if your app is tiny.
2. In return, the separation is very strong. Clouds use VMs to separate customers.
3. A container uses the kernel that already runs. It's really only a normal process with walls around it.
4. So it starts in under a second, and dozens fit on a laptop. In practice you combine both: containers inside VMs.`));
add("images","image",`
Layer: One step of an image. Each stores only what changed.
Tag: A readable name for a version, such as python:3.13-slim.
Digest: The exact fingerprint of an image, sha256:… It never changes.
Base image: The image you start from.
Pull and push: Download an image, and upload an image.`,
fig("An image is a stack of changes","Two apps share the same lower layers",`
a 0,0 Layer 4: your code | 200 KB, changes daily | a
b 0,1 Layer 3: libraries | 45 MB | b
c 0,2,3 Layer 2: Python 3.13 | 40 MB, stored only once | v
d 0,3,3 Layer 1: small Debian | 30 MB, stored only once | g
e 2,0 Layer 4: other code | 1 MB | a
f 2,1 Layer 3: other libraries | 90 MB | b
d-c 1 | w
c-b 2 | w
b-a 3 | w
c-f 4 | w
f-e 4 | w
1. At the bottom is a small set of Linux files: the base image.
2. Each instruction adds a layer on top. A layer holds only the <b>difference</b> to the one below.
3. Your own code comes last. It changes most often, and then only this small layer must be built and sent again.
4. A second app with the same base uses the same lower layers. They're stored and downloaded only once.`));
add("dockerfile","image",`
Instruction: One line of a Dockerfile, such as FROM, COPY or RUN.
Build context: The folder that is sent to Docker for building.
Build cache: Docker reuses steps that haven't changed.
.dockerignore: A list of files that must not go into the build, such as secrets or .git.
Multi-stage build: Build in a big image, and copy only the result into a small one.`,
fig("Reading a Dockerfile","Every line and what it's for",`
a 0,0 FROM python:3.13-slim | start from here | v
b 1,0 WORKDIR /app | work in this folder | b
c 2,0 COPY requirements.txt . | only the list | g
d 2,1 RUN pip install -r … | install libraries | r
e 1,1 COPY . . | now the code | g
f 0,1 USER 1000 | not as administrator | t
g 0,2 CMD ["python","app.py"] | start this program | a
a>b 1
b>c 2
c>d 2
d>e 3
e>f 4
f>g 5
1. Start with a ready-made small image and choose a folder to work in.
2. Copy only the <b>list</b> of libraries and install them. This step is slow, so it should be repeated rarely.
3. Then copy the code. If only the code changes, Docker takes steps 1 and 2 from the <b>cache</b>, and the build takes seconds.
4. Don't run as root. If someone breaks in, they have fewer rights.
5. CMD doesn't run during the build. It says what happens when a container <b>starts</b>.`));
add("run","run",`
Detached: The container runs in the background (-d).
Environment variable: A setting you pass in, such as -e DB_HOST=db.
Restart policy: What happens when the program ends, such as unless-stopped.
Exit code: The number a program leaves behind. 0 means fine, 137 means it was killed.
Memory limit: How much memory a container may use at most.`,
fig("Why did my container stop?","Read the exit code with docker ps -a",`
s 0,0 Container has stopped | docker ps -a | b
l 1,0 docker logs NAME | always look here first | a
c 2,0 Which exit code? | | g
z 0,1 0 | the program was finished | t
o 1,1 1 | error in the app | r
n 2,1 127 | program not found | r
k 3,1 137 | killed, often no memory | r
s>l 1
l>c 2
c>z 3 | t
c>o 3 | r
c>n 4 | r
c>k 5 | r
1. <code>docker ps</code> shows only running containers. Add <code>-a</code> to see the stopped ones.
2. The log usually tells you the reason in its last lines.
3. <b>0</b>: the program did its job and ended. Normal for a script. <b>1</b>: the app reported an error.
4. <b>127</b>: the command in CMD doesn't exist. Check for typos.
5. <b>137</b> = 128 + 9: it was killed. Often it needed more memory than allowed. <code>docker inspect</code> shows <code>OOMKilled: true</code>.`));
add("network","net",`
Port mapping: A door from the host into a container, -p 8080:80.
Bridge network: A private network inside the host, to which containers are connected.
Container DNS: Containers in the same own network find each other by name.
localhost: The machine itself. Inside a container it means the container itself.`,
fig("Why does localhost not work?","An app wants to reach its database",`
[1,0,3,1] Host: your laptop | b
u 0,0 Browser | localhost:8080 | b
a 1,0 Container app | listens on port 80 | t
d 3,0 Container db | listens on port 5432 | g
x 1,1 localhost:5432 | that's the app container itself! | r
y 3,1 db:5432 | the right address | t
u>a 1 -p 8080:80 | b
a>x 2 wrong | r
a>d 3 db:5432 | t
d-y 3 | w
1. From outside you need a published port. Left is your laptop, right is the container.
2. The app asks for the database at <b>localhost</b>. But in a container, localhost is the container itself, and there's no database there. "Connection refused".
3. Put both in one network: <code>docker network create shop</code>. Then the container's <b>name</b> is its address. The database needs no published port at all.`));
add("storage","sto",`
Volume: Storage that Docker manages. It survives the container.
Bind mount: A folder of your machine appears inside the container.
tmpfs: Storage in memory only. Gone when the container stops.
Stateless: The app keeps nothing important by itself, so it can be replaced at any time.`,
fig("Updating a database without losing data","PostgreSQL 17.1 → 17.2",`
a 0,0 Container db, 17.1 | running | b
v 1,0 Volume pgdata | all tables | g
b 2,0 Container db, 17.2 | new | t
r 0,1 docker rm -f db | container is gone | r
n 1,1 Volume still there | | g
w 2,1 Without a volume | all data would be gone | r
a>v 1 writes | g
a>r 2 | r
v-n 2 | w
b>v 3 reads | t
1. The database writes into a volume: <code>-v pgdata:/var/lib/postgresql/data</code>. It isn't part of the container.
2. For the update you remove the old container. The volume stays.
3. The new container gets the same volume and finds all its tables. Make a backup first anyway.`));
add("compose","comp",`
YAML: A text format in which indentation shows what belongs together.
Service: One kind of container in Compose, such as web or db.
Healthcheck: A small test of whether the program inside is really ready.
Project: All containers, networks and volumes of one Compose file.`,
fig("What Compose does with your file","docker compose up -d",`
f 0,1 compose.yaml | 25 lines | g
n 1,0 1. Network shop_default | | a
v 1,1 2. Volume shop_pgdata | | g
d 2,0 3. db | waits until healthy | v
w 2,1 4. web | starts after db | t
u 3,1 You | localhost:8080 | b
f>n 1
f>v 1
n>d 2
v>d 2
d>w 3 ready | t
w-u 4 8080 | w
1. Compose reads the file and first creates the network and the volumes.
2. Then it starts the database and runs its <b>healthcheck</b>: "can you answer questions yet?"
3. Only then does it start the web app. Without this, the app would start too early and fail.
4. Everything is ready. <code>docker compose logs -f</code> shows what's going on, and <code>docker compose down</code> removes it. With <code>-v</code> it also removes the volumes, <b>with your data</b>.`));
add("internals","sec",`
Namespace: A wall in the Linux kernel. The process sees only its own network, processes and files.
Cgroup: A limit in the Linux kernel: at most this much memory and processor.
Capability: One small piece of administrator rights.
Root: The administrator. Root in a container is by default also root for the kernel.`,
fig("A container is a process with walls","The host sees 4321, the container sees 1",`
h 0,0,3 Host kernel (Linux) | one kernel for everyone | r
p 0,1:1,4 Process list on the host | 4321 nginx, 4399 python | b
c 2,1:2 Inside the container | 1 nginx. Nothing else | t
n 0,2:2 Namespaces | what can I see? | v
g 1,2:3 Cgroups | how much may I use? | g
s 2,2:4 Capabilities, seccomp | what may I do? | a
h>p 1
h>c 2 | t
1. On the host, the container is a normal process. <code>ps aux</code> shows it.
2. <b>Namespaces</b> give it its own view. It believes it's number 1 and alone.
3. <b>Cgroups</b> limit what it may use. 512 MB allowed means: at 513 MB it's stopped.
4. More filters take away dangerous rights. But the kernel is shared, so a hole in it is a hole for all. That's why you keep the host updated and don't run as root.`));
ask("basics","A friend says: \"I changed a file inside the container, and after docker rm and docker run it was back to the old version.\" Why?",["Docker has a bug","The change was in the writable layer, which was deleted with the container","The image was changed","The network was off"],1,"Change the Dockerfile and build a new image, or use a volume for data.");
ask("run","A container stops right after the start, with exit code 0. What's the most likely reason?",["No memory","Its main program was finished","The port is in use","The image is broken"],1,"A container lives as long as its main program.");
ask("netsto","You run <code>-p 3000:80</code>. Which address do you open in the browser?",["localhost:80","localhost:3000","3000:80","The container's name"],1,"Left is the host, right is the container.");
