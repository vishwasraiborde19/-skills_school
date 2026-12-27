window.GUIDE={
id:"containers-guide",title:"Containers & Docker Visual Study Guide",brand:"Containers Study Kit",mark:"[ ]",
search:"A visual study guide to containers and Docker. Learners go from beginner to expert with step-by-step animations of every topic: containers versus VMs, image layers, builds, networks, volumes, Compose, registries, limits, debugging, hardening and internals (namespaces, cgroups, runc, gVisor). They try a layer-cache simulator, browse a searchable command reference, and take practice tests. Similar to a Docker course or DCA exam prep.",
railTitle:"Container modules",
conceptsTitle:"Container concepts and commands A–Z",
conceptsLede:"Docker commands, Dockerfile instructions and container ideas with examples. Search for what you want to do, for example <b>shrink image</b> or <b>persist data</b>.",
practiceTitle:"Containers practice test",
practiceLede:"Scenario questions in the style of the Docker Certified Associate exam and DevOps interviews.",
domains:{basics:"Container fundamentals",images:"Images & Dockerfiles",run:"Running containers",netsto:"Networking & storage",ops:"Security & production"},
modules:[
{id:"overview",title:"Containers: ship the app with its whole world",short:"Overview",
lede:"\"It works on my machine\" stops being a problem when you ship the machine's contents with the app. Containers package code, runtime, libraries and config into one image that runs the same on a laptop, in CI and in production.",
blocks:[
{facts:[["~ms","to start a container (VMs take minutes)"],["1 kernel","shared by every container on a host"],["8","modules with animated diagrams"],["37","practice questions"]]},
{h:"Big ideas to hold on to"},
{decoder:[["An image is a recipe result, a container is a running copy","One image can run as many containers. Like a class and its objects."],["Images are made of read-only layers","Each Dockerfile step adds a layer. Layers are cached and shared, which makes builds and pulls fast."],["Containers are just Linux processes","Isolated with namespaces and limited with cgroups. No guest OS inside."],["Containers are disposable","Anything written inside disappears with the container. Put data in volumes."],["One process per container","Run the web server, the worker and the database as separate containers and connect them over a network."],["Build once, run anywhere","The same image (same digest) moves from dev to test to production."]]},
{h:"Your route through the guide"},{roadmap:true},
{cards:[{h:"Set up",c:"accent",li:["Install Docker Desktop (Windows/macOS) or Docker Engine (Linux)","Check: <code>docker run hello-world</code>","Alternatives: Podman, Rancher Desktop"]},{h:"How to practise",c:"teal",li:["Containerize one of your own small apps","Then add a database with Compose","Then shrink the image with a multi-stage build"]},{h:"Where this leads",c:"blue",p:"Kubernetes (the next guide) runs these same images across many machines. Everything here carries over."}]}
]},

{id:"why",title:"Containers vs virtual machines",short:"Containers vs VMs",blurb:"What a container really is, and why it starts in milliseconds.",
lede:"A virtual machine emulates a whole computer with its own operating system. A container is an isolated process sharing the host's kernel. That one difference explains the speed, size and density of containers, and their weaker isolation.",
tags:["isolation","density","kernel sharing"],
analogy:{icon:"🏘️",t:"Houses vs apartments",p:"VMs are detached houses: each has its own foundation, plumbing and wiring (a full OS). Containers are apartments in one building: private rooms, but they share the foundation and the water mains (the kernel). Faster to build and cheaper, but neighbours share more."},
blocks:[
{fig:{t:"Side by side: VMs and containers on one server",sub:"Same three apps, two ways",steps:["Both start with the same hardware and a host operating system (or a bare-metal hypervisor).","VMs: a hypervisor emulates hardware and each VM boots its own full guest OS, often 1–2 GB each and minutes to start.","Containers: a container runtime (Docker / containerd) starts each app as an isolated process on the same host kernel.","Each container image holds only the app and its libraries, often 20–200 MB, starting in milliseconds. You fit many more per server."],
svg:S=>{let o="";
o+=S.zone(20,24,380,300,"Virtual machines","zn-vio","2");o+=S.zone(420,24,380,300,"Containers","zn-teal","3 4");
for(let i=0;i<3;i++){const x=36+i*122;o+=S.box(x,44,110,36,["App A","App B","App C"][i],"","node-acc","2")+S.box(x,84,110,30,"bins / libs","","node","2")+S.box(x,118,110,50,"Guest OS","1–2 GB · boots","node-red","2");}
o+=S.box(36,180,354,40,"Hypervisor","ESXi · KVM · Nitro","node-vio","2");
for(let i=0;i<3;i++){const x=436+i*122;o+=S.box(x,74,110,36,["App A","App B","App C"][i],"","node-acc","4")+S.box(x,114,110,40,"bins / libs","the image","node","4");}
o+=S.box(436,170,354,50,"Container runtime","Docker Engine · containerd · runc","node-teal","3");
o+=S.box(36,232,354,40,"Host OS","","node","1")+S.box(436,232,354,40,"Host OS  ·  ONE shared Linux kernel","","node-blue","1 3");
o+=S.box(36,280,354,34,"Hardware","","node-ghost","1")+S.box(436,280,354,34,"Hardware","","node-ghost","1");
return S.svg(820,340,o,"Virtual machines each run a guest OS on a hypervisor; containers share one host kernel through a container runtime");}}},
{table:{head:["","Virtual machine","Container"],rows:[["Isolates","Whole OS, via hardware virtualization","Processes, via kernel namespaces and cgroups"],["Size","GBs","MBs"],["Start time","Minutes","Milliseconds to seconds"],["Runs a different OS kernel?","Yes (Windows VM on a Linux host)","No: Linux containers need a Linux kernel (Docker Desktop runs a small Linux VM for you)"],["Security boundary","Strong","Weaker: a kernel bug can affect all containers. Use VMs or microVMs (Firecracker, Fargate) for hostile multi-tenancy"],["Best for","Different OSes, strong isolation, legacy apps","Microservices, CI jobs, consistent dev/prod, high density"]]}},
{code:{t:"Prove a container is just a process",lang:"bash",src:"$ docker run -d --name web nginx:1.27      # start nginx in the background\n$ docker top web                           # processes inside the container\n$ ps aux | grep nginx                      # the SAME processes, seen from the host\n$ docker exec -it web cat /etc/os-release  # Debian userland inside…\n$ uname -r && docker exec web uname -r     # …but the SAME kernel as the host"}}
],
remember:["Container = isolated process on a shared kernel. VM = full guest OS on a hypervisor.","Containers start fast and pack densely; VMs isolate more strongly.","Linux containers need a Linux kernel."],
traps:["Containers are not \"lightweight VMs\": there's no separate kernel to protect you.","Docker Desktop on Windows/macOS quietly runs a Linux VM. That's why it needs WSL 2 or a hypervisor."],
qc:[{q:"Why do containers start so much faster than VMs?",o:["They use faster disks","They don't boot an operating system: they're processes on an already-running kernel","They're always smaller than 1 MB","They skip networking"],a:1,e:"Starting a container is starting a process with extra isolation. A VM has to boot a whole guest OS."},{q:"Which workload is the WEAKEST fit for plain containers on a shared host?",o:["Stateless microservices","CI build jobs","Running untrusted code from many different customers side by side","A web API"],a:2,e:"Containers share the kernel, so hostile multi-tenant code is better isolated with VMs or microVMs such as Firecracker."}]},

{id:"images",title:"Images and layers",short:"Images & layers",blurb:"How images are built from cached, shared layers.",
lede:"An image is a stack of read-only layers plus some metadata (the command to run, environment variables, the exposed port). Understanding layers is the key to fast builds and small images.",
tags:["layers","cache","union filesystem","tags & digests"],
analogy:{icon:"🍰",t:"Think of a layer cake",p:"Each Dockerfile instruction adds a layer on top. If you change the strawberry layer, you have to redo it and everything above it, but the sponge underneath can be reused. A running container adds one thin, writable layer of icing on top."},
blocks:[
{fig:{t:"Image layers and the container's writable layer",sub:"Example: a Python API image",steps:["FROM python:3.12-slim brings the base layers (a minimal Debian plus Python), shared with every image that uses the same base.","Each later instruction that changes files (COPY, RUN) adds a new read-only layer containing just the changes.","When a container starts, the runtime adds a thin writable layer on top. A union filesystem (overlay2) merges all layers into one view.","Writing to an existing file copies it up into the writable layer first (copy-on-write). Delete the container and the writable layer is gone.","Two containers from the same image share all read-only layers on disk, so 10 containers cost almost no extra space."],
svg:S=>{let o="";const L=[["FROM python:3.12-slim","~45 MB · base layers","node-blue","1"],["COPY requirements.txt .","1 KB","node","2"],["RUN pip install -r requirements.txt","~60 MB","node-gold","2"],["COPY . .","your code · 200 KB","node-acc","2"]];
L.forEach((l,i)=>{o+=S.box(40,240-i*52,330,44,l[0],l[1],l[2],l[3]+" 5",{mono:false});});
o+=S.zone(20,66,370,232,"Image (read-only)","zn-gray","2");
o+=S.box(40,12,150,40,"writable layer","container 1","node-teal","3 4");o+=S.box(220,12,150,40,"writable layer","container 2","node-teal","5");
o+=S.box(470,90,320,80,"Merged view (overlay2)","/app, /usr/lib/python3, /etc …\nwhat the process sees","node-vio","3");
o+=S.line("M370,32 C420,32 430,110 468,120","flow flow-vio","3")+S.line("M370,200 C420,200 430,150 468,150","flow flow-vio","3");
o+=S.box(470,200,320,70,"Edit /etc/app.conf","copy-up: file copied into the\nwritable layer, then changed","node-red","4");
o+=S.raw(S.txt(415,310,"docker history my-api   ·   docker image inspect my-api","t-xs t-mut t-mono"),"1");
return S.svg(820,320,o,"Image layers stacked from base image up, with per-container writable layers merged by overlay2");}}},
{widget:{t:"Layer cache simulator",sub:"Change one thing and see which layers Docker has to rebuild. Compare the two Dockerfile orders.",
html:`<div class="wg-row"><label>Dockerfile order</label><div class="seg" id="lcOrd"><button type="button" class="btn ghost" data-v="bad">Copy everything first</button><button type="button" class="btn ghost" data-v="good">Copy requirements first</button></div></div><div class="wg-row"><label>What changed since the last build?</label><div class="seg" id="lcChg"><button type="button" class="btn ghost" data-v="code">One line of app code</button><button type="button" class="btn ghost" data-v="req">requirements.txt</button><button type="button" class="btn ghost" data-v="none">Nothing</button></div></div><div id="lcOut" class="stack"></div>`,
init(root,{$,$$}){let ord="bad",chg="code";
const F={bad:[["FROM python:3.12-slim",0,2],["WORKDIR /app",0,0],["COPY . .","any",1],["RUN pip install -r requirements.txt",0,48],["CMD [\"python\",\"app.py\"]",0,0]],good:[["FROM python:3.12-slim",0,2],["WORKDIR /app",0,0],["COPY requirements.txt .","req",1],["RUN pip install -r requirements.txt",0,48],["COPY . .","any",1],["CMD [\"python\",\"app.py\"]",0,0]]};
const draw=()=>{$$("#lcOrd button",root).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===ord)));$$("#lcChg button",root).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===chg)));
let broken=false,secs=0;const rows=F[ord].map(([ins,dep,t])=>{const hit=chg!=="none"&&(dep==="any"||(dep==="req"&&chg==="req"));if(hit)broken=true;const rebuild=broken;if(rebuild)secs+=t;return `<div class="wg-row" style="justify-content:space-between;background:var(--surface-2);border-radius:10px;padding:8px 12px"><code>${ins}</code><span class="pill ${rebuild?"bad":"ok"}">${rebuild?`rebuild · ${t}s`:"CACHED"}</span></div>`;}).join("");
$("#lcOut",root).innerHTML=rows+`<div class="out"><b>Build time ≈ ${secs}s.</b> ${ord==="bad"&&chg==="code"?"Changing one line of code invalidated the COPY . . layer, and every layer after it, so pip reinstalls every dependency. Slow!":ord==="good"&&chg==="code"?"Only the last COPY reruns: dependencies stay cached because requirements.txt didn't change. This is the pattern to use.":chg==="req"?"New dependencies really do need reinstalling, in either order.":"Nothing changed, so everything comes from cache."}</div>`;};
$$("#lcOrd button",root).forEach(b=>b.addEventListener("click",()=>{ord=b.dataset.v;draw();}));$$("#lcChg button",root).forEach(b=>b.addEventListener("click",()=>{chg=b.dataset.v;draw();}));draw();}}},
{cards:[{h:"Tags vs digests",c:"accent",li:["Tag: a movable label, e.g. <code>nginx:1.27</code>. Someone can push a new image under it","Digest: the content hash, e.g. <code>nginx@sha256:…</code>. Never changes","Pin digests in production for repeatable deploys","<code>latest</code> is just a default tag, not \"newest\""]},{h:"Image names",c:"blue",p:"<code>registry/namespace/repo:tag</code>, e.g. <code>123456789012.dkr.ecr.us-east-1.amazonaws.com/shop/api:1.4.2</code>. No registry means Docker Hub."},{h:"Base image choices",c:"teal",li:["<code>-slim</code> Debian: small, compatible","<code>alpine</code>: tiny, uses musl (some Python wheels break)","<code>distroless</code>: no shell or package manager","<code>scratch</code>: empty, for static Go/Rust binaries"]}]}
],
remember:["Each RUN/COPY/ADD creates a layer. Layers are cached until something they depend on changes.","A change invalidates that layer and every layer after it: order from least to most frequently changing.","Containers share read-only layers; each gets a thin writable layer that dies with it."],
traps:["Deleting files in a later layer doesn't shrink the image: the bytes are still in the earlier layer.","Relying on <code>:latest</code> in production makes deploys unpredictable."],
qc:[{q:"Why should you <code>COPY requirements.txt</code> and install dependencies BEFORE <code>COPY . .</code>?",o:["It makes the image more secure","So code changes don't invalidate the cached dependency layer","Docker requires that order","It reduces the number of layers to one"],a:1,e:"Layers after a changed layer are rebuilt. Copying the rarely changing dependency file first keeps the slow install step cached."},{q:"Two containers run from the same 300 MB image. Roughly how much disk do the image layers use?",o:["600 MB","300 MB, shared, plus small writable layers","300 MB each, plus 300 MB","Nothing until they write"],a:1,e:"Read-only layers are shared on disk. Each container only adds its own thin writable layer."}]},

{id:"dockerfile",title:"Writing production Dockerfiles",short:"Dockerfiles",blurb:"Instructions, multi-stage builds and best practices.",
lede:"A good Dockerfile builds fast, produces a small image, runs as a non-root user and contains nothing you don't need at runtime. Multi-stage builds get you most of the way.",
tags:["Dockerfile","multi-stage","CMD vs ENTRYPOINT",".dockerignore"],
analogy:{icon:"🧑‍🍳",t:"Cook in the kitchen, serve in the dining room",p:"A multi-stage build is like cooking in a fully equipped kitchen (compilers, build tools), then carrying only the finished plate to the dining room. The customer never sees the mess, and the plate is light."},
blocks:[
{fig:{t:"Multi-stage build: from 1 GB to 25 MB",sub:"Example: a Go API",steps:["Stage 1 (named build) starts from a big image with the full Go toolchain and downloads dependencies.","It compiles the source into a single static binary.","Stage 2 starts fresh from a tiny base (distroless or scratch). Nothing from stage 1 comes along unless you copy it.","COPY --from=build takes only the compiled binary. The final image has no compiler, no source code and no shell: smaller and with far fewer vulnerabilities."],
svg:S=>S.svg(820,280,
S.zone(20,30,340,230,"Stage 1: build  (golang:1.23 · ~900 MB)","zn-gold","1 2")+
S.box(40,60,300,40,"Go compiler + tools","","node","1")+S.box(40,108,300,40,"go mod download","dependencies","node","1")+S.box(40,156,300,40,"source code  /src","","node","1")+
S.box(110,206,160,44,"./server","static binary 15 MB","node-acc","2 4")+
S.zone(470,30,330,230,"Stage 2: final  (distroless/static · ~2 MB)","zn-teal","3 4")+
S.box(500,70,270,44,"CA certificates, /etc/passwd","from the base","node","3")+
S.box(500,130,270,44,"/server","copied from build","node-acc","4")+
S.box(500,190,270,50,"USER nonroot","ENTRYPOINT [\"/server\"]","node-teal","4")+
S.line("M270,228 C390,228 400,152 498,152","flow","4")+S.lab(390,200,"COPY --from=build",4,4)+
S.pk("M270,228 C390,228 400,152 498,152",2,"pkt","4"),
"A build stage with the compiler produces a binary that is copied into a tiny final stage")}},
{code:{t:"A production Python Dockerfile",lang:"dockerfile",src:"# syntax=docker/dockerfile:1\nFROM python:3.12-slim AS base\nENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1\nWORKDIR /app\n\nFROM base AS deps\nCOPY requirements.txt .\nRUN pip install --no-cache-dir --prefix=/install -r requirements.txt\n\nFROM base AS runtime\nCOPY --from=deps /install /usr/local\nCOPY . .\nRUN useradd --uid 10001 --no-create-home app\nUSER app                     # never run as root\nEXPOSE 8000                  # documentation only, doesn't publish\nHEALTHCHECK CMD python -c \"import urllib.request;urllib.request.urlopen('http://localhost:8000/health')\"\nENTRYPOINT [\"gunicorn\", \"app:app\"]\nCMD [\"-b\", \"0.0.0.0:8000\", \"-w\", \"4\"]   # default args, easy to override",note:"Add a <b>.dockerignore</b> with <code>.git</code>, <code>__pycache__</code>, <code>.env</code>, <code>node_modules</code> so they never reach the build context."}},
{table:{head:["Instruction","What it does","Watch out for"],rows:[["<code>FROM</code>","Base image; starts a stage","Pin a version, not latest"],["<code>RUN</code>","Runs a command at build time, creates a layer","Chain apt-get update && install && clean in ONE RUN"],["<code>COPY</code> / <code>ADD</code>","Copy files into the image","Prefer COPY. ADD also unpacks tars and fetches URLs"],["<code>ENV</code> / <code>ARG</code>","Runtime env vars / build-time variables","Never put secrets in either: they stay in the image history"],["<code>CMD</code>","Default command or arguments","Overridden by anything after the image name in docker run"],["<code>ENTRYPOINT</code>","The fixed executable","CMD then supplies its default arguments"],["<code>USER</code>","User for following steps and at runtime","Default is root"],["<code>EXPOSE</code>","Documents the port","Doesn't publish it: use -p"],["<code>HEALTHCHECK</code>","Command that reports healthy/unhealthy","Orchestrators like Kubernetes use their own probes"]]}}
],
remember:["Multi-stage: build with the big toolchain, ship only the artefact.","Use exec form <code>[\"cmd\",\"arg\"]</code> so your app is PID 1 and receives SIGTERM. Your app must also <b>handle</b> it: PID 1 ignores SIGTERM if the program has no handler. Otherwise use <code>docker run --init</code>.","ENTRYPOINT = the program, CMD = its default arguments."],
traps:["Secrets in ENV, ARG or a COPY'd .env file end up in the image layers. Use BuildKit secrets or runtime injection.","<code>apt-get update</code> in its own RUN layer gets cached and goes stale."],
qc:[{q:"<code>docker run myimg --debug</code>: the image has ENTRYPOINT [\"python\",\"app.py\"] and CMD [\"--port\",\"80\"]. What runs?",o:["python app.py --port 80 --debug","python app.py --debug","--debug","python app.py --port 80"],a:1,e:"Arguments after the image name replace CMD, and they are appended to ENTRYPOINT."},{q:"What's the main benefit of a multi-stage build?",o:["Faster networking","The final image contains only runtime artefacts, so it's smaller and has a smaller attack surface","It runs stages in parallel containers","It enables GPU support"],a:1,e:"Build tools and source stay in earlier stages; only what you COPY --from reaches the final image."}]},

{id:"run",title:"Running and managing containers",short:"Running containers",blurb:"docker run flags, lifecycle, logs, exec and limits.",
lede:"<code>docker run</code> has dozens of flags, but about ten cover everyday use: naming, detaching, ports, environment, volumes, restart policies and resource limits.",
tags:["docker run","lifecycle","logs","exec","limits"],
analogy:{icon:"🎬",t:"Think of a film reel",p:"The image is the reel. Every time you press play (docker run) you get a new screening (container). You can pause it, stop it, or watch backstage (docker exec), but when you throw the screening away, nothing it did is kept unless it was saved outside (a volume)."},
blocks:[
{fig:{t:"Container lifecycle",sub:"The states shown by docker ps -a",steps:["<code>docker create</code> (or the first half of run) prepares the container and its writable layer: state Created.","<code>docker start</code> runs the main process: state Running. <code>docker run</code> = create + start.","<code>docker pause</code> freezes all its processes with the cgroup freezer: state Paused.","<code>docker stop</code> sends SIGTERM, waits 10 s, then SIGKILL: state Exited (with an exit code). The writable layer still exists.","<code>docker rm</code> deletes the container and its writable layer. <code>--rm</code> on run does this automatically on exit."],
svg:S=>{let o="";const st=[["Created",60,130,"node","1"],["Running",260,130,"node-teal","2 3 4"],["Paused",260,30,"node-gold","3"],["Exited","460,130","node-red","4"],["Deleted",660,130,"node-ghost","5"]];
o+=S.box(40,130,140,56,"Created","writable layer ready","node","1 2");o+=S.box(250,130,140,56,"Running","main process alive","node-teal","2 3 4");o+=S.box(250,20,140,56,"Paused","frozen","node-gold","3");o+=S.box(460,130,140,56,"Exited","exit code kept","node-red","4 5");o+=S.box(660,130,140,56,"Removed","layer deleted","node-ghost","5");
o+=S.line([[180,158],[248,158]],"flow","2")+S.lab(214,144,"start",2,2);
o+=S.line("M300,130 L300,78","flow flow-gold","3")+S.line("M340,78 L340,128","flow flow-teal","3")+S.lab(270,104,"pause",3)+S.lab(372,104,"unpause",3);
o+=S.line([[390,158],[458,158]],"flow flow-red","4")+S.lab(424,144,"stop / crash",4,4);
o+=S.line("M530,186 C530,240 320,240 320,188","flow flow-teal","4")+S.lab(425,236,"start again (same layer)",4);
o+=S.line([[600,158],[658,158]],"wire","5")+S.lab(630,144,"rm",5,5);
o+=S.raw(S.txt(410,276,"Restart policy --restart unless-stopped: the daemon starts it again after crashes and reboots","t-xs t-mut"),"4");
return S.svg(820,290,o,"Container lifecycle: created, running, paused, exited, removed");}}},
{code:{t:"The docker run flags you'll actually use",lang:"bash",src:"# -p: host port 8080 → container port 8000\n# -v: a named volume for the data\n# --memory, --cpus: cgroup limits.  --read-only, --user: hardening\n$ docker run -d --name api \\\n    -p 8080:8000 \\\n    -e DATABASE_URL=postgres://db/shop \\\n    --env-file ./api.env \\\n    -v api-data:/var/lib/api \\\n    --restart unless-stopped \\\n    --memory 512m --cpus 1.5 \\\n    --read-only --user 10001 \\\n    myorg/api:1.4.2\n$ docker ps                           # running containers\n$ docker logs -f --tail 100 api       # follow stdout/stderr\n$ docker exec -it api sh              # a shell inside the running container\n$ docker stats                        # live CPU / memory per container\n$ docker inspect api | less           # every detail as JSON\n$ docker stop api && docker rm api\n$ docker system prune                 # clean up stopped containers, dangling images"}},
{cards:[{h:"Logs",c:"teal",p:"Write logs to stdout/stderr, not files. Docker (and Kubernetes) collect them, and <code>docker logs</code> just works. Logging drivers can ship them to CloudWatch, Fluentd or Splunk."},{h:"Exit codes",c:"red",li:["0: finished normally","1: application error","137: killed by SIGKILL, often out of memory (OOMKilled)","143: stopped by SIGTERM"]},{h:"Configuration",c:"accent",p:"Same image everywhere; config comes from environment variables, mounted files or a secrets store at run time (12-factor app)."}]}
],
remember:["<code>-p HOST:CONTAINER</code>, e.g. -p 8080:80.","stop = SIGTERM then SIGKILL after 10 s; kill = SIGKILL straight away.","Exit 137 usually means the container hit its memory limit."],
traps:["Running a container \"to keep it alive\" with <code>tail -f /dev/null</code>: the main process should be your app.","Data written inside a container without a volume vanishes when it's removed."],
qc:[{q:"A container keeps restarting and <code>docker inspect</code> shows exit code 137 and OOMKilled: true. What fix makes sense?",o:["Open more ports","Raise its memory limit or reduce the app's memory use","Change the restart policy to always","Use a bigger base image"],a:1,e:"137 = SIGKILL. With OOMKilled true, the kernel killed it for exceeding its cgroup memory limit."},{q:"You run <code>docker run -p 8080:80 nginx</code>. Where do you browse to?",o:["http://localhost:80","http://localhost:8080","http://nginx:8080","http://172.17.0.2:8080"],a:1,e:"The left side is the host port. Traffic to host 8080 is forwarded to container port 80."}]},

{id:"network",title:"Container networking",short:"Networking",blurb:"Bridge networks, DNS by name, port publishing.",
lede:"Containers on the same user-defined network find each other by name. Only ports you publish are reachable from outside the host.",
tags:["bridge","DNS","-p","host network"],
analogy:{icon:"🏨",t:"Think of a hotel's internal phones",p:"Inside the hotel (a Docker network), guests dial each other by room name. Calls from outside only reach the rooms the front desk has given a public extension (published ports)."},
blocks:[
{fig:{t:"A web app on a user-defined bridge network",sub:"Browser → nginx → api → postgres",steps:["A browser hits the host on port 80. Docker's published port (-p 80:80) forwards it to the nginx container through NAT rules.","nginx proxies to http://api:8000. Docker's embedded DNS server (127.0.0.11) resolves the container name api to its private IP.","api connects to postgres:5432 by name. That port is not published, so the database is unreachable from outside the host.","Containers on the default bridge network can't resolve each other by name: always create your own network (Compose does this for you)."],
svg:S=>S.svg(820,300,
S.box(20,110,120,56,"Browser","laptop","node-ghost","1")+
S.zone(180,30,620,250,"Docker host","zn-gray")+
S.box(200,110,110,56,"eth0 :80","host port","node-vio","1")+
S.zone(350,60,430,200,"network: shopnet (bridge 172.20.0.0/16)","zn-teal","2 3")+
S.box(370,100,120,56,"nginx","172.20.0.2 · :80","node-acc","1 2")+
S.box(520,100,120,56,"api","172.20.0.3 · :8000","node-blue","2 3")+
S.box(650,180,120,56,"postgres","172.20.0.4 · :5432","node-teal","3")+
S.box(520,190,100,44,"DNS 127.0.0.11","name → IP","node","2")+
S.line([[140,138],[198,138]],"flow","1")+S.line([[310,138],[368,128]],"flow","1")+S.lab(250,170,"-p 80:80 (NAT)",1,1)+
S.line([[490,128],[518,128]],"flow flow-blue","2")+S.lab(504,86,"http://api:8000",2,2)+
S.line("M640,140 C700,140 710,150 710,178","flow flow-teal","3")+S.lab(720,156,"postgres:5432",3,3)+
S.line("M570,156 L570,188","wire","2")+
S.box(40,220,120,44,"Internet","","node-ghost","3")+S.line("M160,242 C400,280 600,280 648,220","flow flow-red","3")+S.lab(420,272,"no published port → unreachable",3)+
S.raw(S.txt(590,20,"default \"bridge\" network: no DNS by name → docker network create","t-xs t-red"),"4")+
S.pk("M140,138 L198,138 L368,128",1.8,"pkt","1"),
"Browser reaches nginx through a published port; nginx, api and postgres talk by name on a user-defined bridge network")}},
{table:{head:["Network driver","Use it for"],rows:[["bridge (user-defined)","Default choice on one host. Name-based DNS, isolation per app"],["host","Container uses the host's network stack directly. No port mapping, best raw performance, no isolation"],["none","No networking at all (batch jobs on secret data)"],["overlay","Spans several hosts (Docker Swarm). Kubernetes uses CNI plugins instead"],["macvlan","Container gets its own MAC/IP on the physical LAN (legacy apps)"]]}},
{code:{t:"Networking commands",lang:"bash",src:"$ docker network create shopnet\n$ docker run -d --name db  --network shopnet -e POSTGRES_PASSWORD=dev postgres:16\n$ docker run -d --name api --network shopnet -e DB_HOST=db myorg/api\n$ docker run -d --name web --network shopnet -p 80:80 nginx\n$ docker exec api getent hosts db     # DNS works by container name\n$ docker network inspect shopnet      # who's connected, their IPs\n$ docker port web                     # which ports are published\n$ docker run -p 127.0.0.1:5432:5432 postgres   # publish only on localhost"}}
],
remember:["Same user-defined network = reachable by container name.","Publish (-p) only what users need; keep databases internal.","EXPOSE documents; -p publishes."],
traps:["<code>localhost</code> inside a container is the container itself, not the host or another container.","Publishing -p 5432:5432 on a cloud VM exposes your DB to anyone the firewall allows."],
qc:[{q:"Inside the api container, <code>curl http://localhost:5432</code> fails, although postgres runs in another container on the same network. Why?",o:["Postgres needs -p","localhost inside a container means that container itself; use the service name, e.g. db:5432","The network driver must be host","DNS is disabled by default"],a:1,e:"Each container has its own network namespace. Reach other containers by name on a shared user-defined network."},{q:"Which network mode removes network isolation and gives the container the host's IP and ports?",o:["bridge","none","host","overlay"],a:2,e:"--network host shares the host network namespace: no NAT and no port mapping."}]},

{id:"storage",title:"Persisting data: volumes and mounts",short:"Volumes & storage",blurb:"Named volumes, bind mounts, tmpfs.",
lede:"A container's writable layer is temporary and slow. Anything that must survive (databases, uploads) goes in a volume. Development code usually goes in a bind mount.",
tags:["volumes","bind mounts","tmpfs"],
analogy:{icon:"🎒",t:"Think of a hotel room and a locker",p:"The container is a hotel room: it's cleaned out when you check out. A volume is a locker you keep between stays. A bind mount is bringing your own suitcase from home and opening it in the room."},
blocks:[
{fig:{t:"Three ways to get data into a container",sub:"Where the bytes really live",steps:["Named volume: Docker creates and manages a directory (under /var/lib/docker/volumes). Survives container removal. Best for databases.","Bind mount: maps any host path into the container. Great for live-editing code in development; depends on the host's directory layout.","tmpfs: lives only in RAM, never on disk. For secrets or scratch files that must not persist.","Everything else goes in the container's writable layer and disappears with the container."],
svg:S=>S.svg(820,300,
S.zone(20,30,500,250,"Container: postgres","zn-teal")+
S.box(40,60,200,50,"/var/lib/postgresql/data","database files","node-blue","1")+
S.box(40,130,200,50,"/app/src","your code (dev)","node-acc","2")+
S.box(40,200,200,50,"/run/secrets-tmp","scratch","node-vio","3")+
S.box(300,200,200,50,"writable layer","everything else","node-red","4")+
S.zone(560,30,240,250,"Host","zn-gray")+
S.box(580,60,200,50,"volume: pgdata","/var/lib/docker/volumes/…","node-blue","1")+
S.box(580,130,200,50,"~/projects/shop/src","any host path","node-acc","2")+
S.box(580,200,200,50,"RAM","tmpfs","node-vio","3")+
S.line([[240,85],[578,85]],"flow flow-blue","1")+S.lab(410,72,"-v pgdata:/var/lib/postgresql/data",1,1)+
S.line([[240,155],[578,155]],"flow","2")+S.lab(410,142,"-v $(pwd)/src:/app/src",2,2)+
S.line("M240,215 C275,190 300,190 400,190 S540,195 578,220","flow flow-vio","3")+S.lab(420,190,"--tmpfs",3,3)+
S.raw(S.txt(400,272,"docker rm → gone","t-s t-red"),"4"),
"Named volumes, bind mounts and tmpfs map container paths to Docker-managed storage, host paths and RAM")}},
{code:{t:"Working with volumes",lang:"bash",src:"$ docker volume create pgdata\n$ docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:16\n$ docker rm -f db && docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:16\n#   …the data is still there\n$ docker volume ls\n$ docker run --rm -v pgdata:/data -v $(pwd):/backup alpine \\\n    tar czf /backup/pgdata.tgz -C /data .     # back up a volume\n$ docker run -v $(pwd):/app:ro node:22 node /app/test.js   # read-only bind mount"}},
],
remember:["Named volumes for persistent data; bind mounts for development; tmpfs for in-memory scratch.","Volumes outlive containers. <code>docker volume rm</code> deletes a named one. <code>volume prune</code> clears unused volumes without a name, and with <code>-a</code> the named ones too.","Mount read-only (:ro) whenever the container doesn't need to write."],
traps:["Bind mounts hide whatever the image had at that path.","File ownership: the container's UID must be allowed to write to the bind-mounted host directory."],
qc:[{q:"Your Postgres container is recreated during an upgrade and all data is lost. What was missing?",o:["A published port","A volume for /var/lib/postgresql/data","A restart policy","A healthcheck"],a:1,e:"Without a volume, data lives in the container's writable layer, which is deleted with the container."},{q:"Which option keeps sensitive scratch data in memory only?",o:["Named volume","Bind mount","tmpfs mount","COPY in the Dockerfile"],a:2,e:"tmpfs mounts live in RAM, not in a file on the host. (If the host swaps, pages can still reach its swap space.)"}]},

{id:"compose",title:"Docker Compose: multi-container apps",short:"Compose",blurb:"Define the whole stack in one YAML file.",
lede:"Real apps are several containers. Compose describes them all (images, networks, volumes, environment, dependencies) in one file, so <code>docker compose up</code> starts the whole stack.",
tags:["compose.yaml","services","depends_on","profiles"],
analogy:{icon:"🎼",t:"Think of an orchestra score",p:"Each instrument (service) has its part, and the score (compose.yaml) says who plays what and when. One conductor command brings everyone in together."},
blocks:[
{fig:{t:"What docker compose up creates",sub:"For the compose.yaml below",steps:["Compose creates one network for the project (shop_default), so every service can reach the others by service name.","It creates the named volume dbdata and attaches it to db.","It starts db first. depends_on with condition: service_healthy waits until the healthcheck passes.","Then api starts with its environment, and web publishes port 80 to the host.","<code>docker compose down</code> removes containers and the network but keeps the volume (add -v to delete it)."],
svg:S=>S.svg(820,280,
S.box(20,100,150,80,"compose.yaml","3 services\n1 volume","node-gold","1 2 3 4")+
S.zone(220,30,580,230,"project: shop · network shop_default","zn-teal","1")+
S.box(250,70,140,56,"web","nginx · ports 80:80","node-acc","4")+
S.box(430,70,140,56,"api","build: ./api","node-blue","4")+
S.box(610,70,160,56,"db","postgres:16 · healthcheck","node-teal","3")+
S.box(610,180,160,50,"volume: dbdata","survives down","node-vio","2 5")+
S.line([[170,140],[248,110]],"flow flow-gold","1")+
S.line([[390,98],[428,98]],"flow flow-blue","4")+S.line([[570,98],[608,98]],"flow flow-teal","3")+
S.line("M690,126 L690,178","flow flow-vio","2")+
S.lab(410,150,"starts after db is healthy",3,3)+S.lab(310,172,"published :80",4,4)+
S.raw(S.txt(470,248,"compose down → containers + network removed, volume kept","t-xs t-mut"),"5"),
"Compose file creates a project network with web, api and db services and a named volume")}},
{code:{t:"compose.yaml for a three-tier app",lang:"yaml",src:"services:\n  web:\n    image: nginx:1.27\n    ports: [\"80:80\"]\n    volumes: [\"./nginx.conf:/etc/nginx/conf.d/default.conf:ro\"]\n    depends_on: [api]\n  api:\n    build: ./api                 # builds from ./api/Dockerfile\n    environment:\n      DATABASE_URL: postgres://shop:${DB_PASSWORD}@db:5432/shop\n    depends_on:\n      db: { condition: service_healthy }\n    deploy:\n      resources: { limits: { memory: 512M } }\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: shop\n      POSTGRES_PASSWORD: ${DB_PASSWORD}   # from .env, not committed\n    volumes: [\"dbdata:/var/lib/postgresql/data\"]\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U shop\"]\n      interval: 5s\n      retries: 10\nvolumes:\n  dbdata: {}",note:"Commands: <code>docker compose up -d --build</code> · <code>docker compose logs -f api</code> · <code>docker compose exec db psql -U shop</code> · <code>docker compose down</code>"}}
],
remember:["Services reach each other by service name on the project network.","depends_on controls start order; add a healthcheck condition to wait for readiness.","Compose is great for local dev and single hosts; use Kubernetes or ECS for clusters."],
traps:["Plain depends_on doesn't wait for the database to be ready, only for its container to start.","Committing passwords in compose.yaml. Use a .env file (git-ignored) or secrets."],
qc:[{q:"Your api crashes on startup because Postgres isn't accepting connections yet, despite depends_on: [db]. What fixes it best?",o:["Add sleep 30 to the api","Add a db healthcheck and depends_on with condition: service_healthy","Publish the db port","Use network_mode: host"],a:1,e:"depends_on alone only orders container start. The healthy condition waits until the healthcheck passes. Apps should also retry connections."},{q:"What does <code>docker compose down</code> keep by default?",o:["Containers","The project network","Named volumes","Nothing"],a:2,e:"down removes containers and networks. Named volumes are kept unless you add -v."}]},

{id:"internals",title:"Under the hood, security and registries",short:"Internals & security",blurb:"Namespaces, cgroups, OCI, runtimes, hardening, registries.",
lede:"Knowing what Docker actually does (namespaces for isolation, cgroups for limits, a chain of runtimes underneath) makes you better at debugging and securing containers in production.",
tags:["namespaces","cgroups","containerd","runc","OCI","scanning"],
analogy:{icon:"🔍",t:"Blinkers and a budget",p:"Namespaces are blinkers: the process only sees its own files, processes and network. cgroups are a budget: it may only spend so much CPU and memory. Put both on an ordinary process and you have a container."},
blocks:[
{fig:{t:"From docker run to a running process",sub:"The runtime chain that Kubernetes also uses",steps:["The docker CLI sends a request over a socket to the Docker daemon (dockerd).","dockerd pulls the image if needed and asks containerd to create the container.","containerd prepares the filesystem (snapshotter) and calls runc, the low-level OCI runtime, via a small shim process.","runc asks the kernel to create namespaces (pid, net, mnt, uts, ipc, cgroup) and a cgroup with the limits, then executes your process inside them and exits. A user namespace comes on top only in rootless mode or with userns-remap.","Your app runs as a normal Linux process. Kubernetes talks to containerd directly through the CRI, skipping dockerd."],
svg:S=>S.svg(820,290,
S.box(20,40,110,50,"docker CLI","","node-ghost","1")+S.box(170,40,130,50,"dockerd","API, builds, networks","node-blue","1 2")+S.box(340,40,140,50,"containerd","images, snapshots","node-vio","2 3 5")+S.box(520,40,110,50,"shim","","node","3")+S.box(670,40,130,50,"runc","OCI runtime","node-gold","3 4")+
S.box(170,150,140,50,"kubelet","Kubernetes node","node-ghost","5")+
S.zone(380,120,420,150,"Kernel features","zn-teal","4")+
S.box(400,150,190,44,"namespaces","pid · net · mnt · uts · ipc","node-teal","4")+S.box(600,150,190,44,"cgroups v2","cpu · memory · pids · io","node-teal","4")+
S.box(470,210,250,44,"your app (PID 1 inside)","a normal Linux process","node-acc","4")+
S.line([[130,65],[168,65]],"flow","1")+S.line([[300,65],[338,65]],"flow flow-blue","2")+S.line([[480,65],[518,65]],"flow flow-vio","3")+S.line([[630,65],[668,65]],"flow","3")+
S.line("M735,90 C735,130 700,140 690,148","flow flow-gold","4")+
S.line("M250,148 C250,115 360,125 360,92","flow flow-vio","5")+S.lab(295,120,"CRI",5,5)+
S.lab(149,50,"",1,1)+S.lab(319,50,"",2,2)+S.lab(649,50,"",3,3),
"Docker CLI to dockerd to containerd to shim to runc, which uses namespaces and cgroups to start the app")}},
{cards:[{h:"Harden every image",c:"red",li:["Run as non-root (<code>USER 10001</code>)","Minimal base: distroless, slim, or scratch","Read-only root filesystem, drop Linux capabilities","Never mount <code>/var/run/docker.sock</code> into an app container: it's root on the host"]},{h:"Supply chain",c:"accent",li:["Scan images for CVEs: Trivy, Grype, Docker Scout, ECR/Inspector scanning","Sign images (cosign / Notation) and verify at deploy","Generate an SBOM (software bill of materials)","Pin base images by digest; rebuild often to pick up patches"]},{h:"Registries",c:"blue",li:["Docker Hub (public, rate-limited pulls)","Amazon ECR, Google Artifact Registry, Azure ACR, GitHub GHCR","Private registries need <code>docker login</code> and IAM permissions","Lifecycle rules delete old tags"]},{h:"OCI standards",c:"teal",p:"The Open Container Initiative defines the image format, the runtime spec and the distribution API. That's why images built by Docker run on containerd, CRI-O, Podman, ECS and Kubernetes alike."}]},
{code:{t:"Build, scan, tag and push to a registry",lang:"bash",src:"$ docker build -t shop/api:1.4.2 .\n$ trivy image --severity HIGH,CRITICAL shop/api:1.4.2   # vulnerability scan\n$ aws ecr get-login-password | docker login --username AWS --password-stdin \\\n    123456789012.dkr.ecr.us-east-1.amazonaws.com\n$ docker tag shop/api:1.4.2 123456789012.dkr.ecr.us-east-1.amazonaws.com/shop/api:1.4.2\n$ docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/shop/api:1.4.2\n$ docker buildx build --platform linux/amd64,linux/arm64 -t … --push .   # multi-arch (Graviton!)"}}
],
remember:["Namespaces isolate what a process sees; cgroups limit what it uses.","Chain: docker → dockerd → containerd → shim → runc → kernel. Kubernetes uses containerd via CRI.","Non-root, minimal base, scanned, signed, pinned by digest."],
traps:["Mounting the Docker socket into a container gives it full control of the host.","Building only for amd64 and deploying on ARM (Graviton, Apple silicon) gives \"exec format error\"."],
qc:[{q:"Which Linux kernel feature enforces a container's memory limit?",o:["Namespaces","cgroups","SELinux","seccomp"],a:1,e:"cgroups account for and limit CPU, memory, PIDs and I/O. Namespaces control visibility."},{q:"A pod on an ARM (Graviton) node fails with \"exec format error\". What's the fix?",o:["Increase memory","Build a multi-arch image (linux/amd64 and linux/arm64) with buildx","Use the host network","Run as root"],a:1,e:"The image only contains amd64 binaries. Multi-arch builds publish a manifest list so each node pulls the right architecture."}]}
],

conceptCats:{basic:"Fundamentals",image:"Images & builds",run:"Running containers",net:"Networking",sto:"Storage",comp:"Compose",sec:"Security & internals"},
concepts:[
["Container","basic","An isolated, resource-limited process (or group) built from an image and sharing the host kernel.","docker run -it ubuntu bash"],
["Image","basic","A read-only template: stacked filesystem layers plus config (entrypoint, env, ports).","docker image ls"],
["Container runtime","basic","Software that runs containers: containerd and CRI-O (high-level), runc and crun (low-level OCI).",""],
["Docker Engine (dockerd)","basic","The daemon behind the docker CLI: builds, images, networks, volumes.","docker info"],
["Podman","basic","Daemonless, rootless Docker-compatible engine.","podman run -d -p 8080:80 nginx"],
["Layer","image","A set of filesystem changes created by one Dockerfile instruction; cached and shared.","docker history myimg"],
["Build cache","image","Docker reuses an unchanged layer and everything below it. A change rebuilds it and all later layers.","docker build --no-cache ."],
["Multi-stage build","image","Several FROM stages in one Dockerfile; copy only artefacts into the final stage.","COPY --from=build /out/app /app"],
["Tag","image","A human label pointing at an image; can be moved.","docker tag api:dev api:1.4.2"],
["Digest","image","The SHA-256 content address of an image. Immutable.","docker pull nginx@sha256:…"],
[".dockerignore","image","Excludes files from the build context: faster builds, no leaked secrets.",".git\nnode_modules\n.env"],
["CMD vs ENTRYPOINT","image","ENTRYPOINT is the fixed program, CMD its default (overridable) arguments.","ENTRYPOINT [\"python\",\"app.py\"]\nCMD [\"--port\",\"80\"]"],
["Exec form vs shell form","image","[\"a\",\"b\"] runs directly as PID 1 and gets signals; a plain string runs via /bin/sh -c.","CMD [\"node\",\"server.js\"]"],
["Distroless / scratch","image","Minimal base images without shells or package managers: smaller, fewer CVEs.","FROM gcr.io/distroless/static-debian12"],
["BuildKit / buildx","image","Modern builder: parallel stages, cache mounts, secrets, multi-platform images.","docker buildx build --platform linux/arm64 ."],
["Build secrets","image","Mount a secret only during one RUN step, never stored in a layer.","RUN --mount=type=secret,id=npmrc npm ci"],
["docker run","run","Create and start a container.","docker run -d --name web -p 8080:80 nginx"],
["docker exec","run","Run a command in a running container.","docker exec -it web sh"],
["docker logs","run","Show a container's stdout/stderr.","docker logs -f --since 10m api"],
["Restart policy","run","no, on-failure, always, unless-stopped.","docker run --restart unless-stopped …"],
["Resource limits","run","cgroup-backed CPU and memory caps.","docker run --memory 256m --cpus 0.5 …"],
["Exit code 137","run","Killed with SIGKILL, usually by the OOM killer for exceeding the memory limit.","docker inspect -f '{{.State.OOMKilled}}' api"],
["HEALTHCHECK","run","Command Docker runs to mark a container healthy/unhealthy.","HEALTHCHECK CMD curl -f http://localhost/health || exit 1"],
["docker stats","run","Live CPU, memory, network and I/O per container.","docker stats --no-stream"],
["Bridge network","net","Private virtual network on one host. User-defined bridges give DNS by container name.","docker network create appnet"],
["Port publishing","net","-p HOST:CONTAINER forwards host traffic into a container.","-p 127.0.0.1:8080:80"],
["Host network","net","Container shares the host's network stack; no isolation or NAT.","docker run --network host …"],
["Embedded DNS","net","Docker's resolver at 127.0.0.11 inside containers on user-defined networks.","getent hosts db"],
["Named volume","sto","Docker-managed persistent storage that outlives containers.","-v pgdata:/var/lib/postgresql/data"],
["Bind mount","sto","Maps a host directory or file into the container.","-v $(pwd):/app"],
["tmpfs mount","sto","In-memory mount, never written to disk.","--tmpfs /tmp:size=64m"],
["Copy-on-write","sto","Files from image layers are copied into the writable layer only when modified.",""],
["Docker Compose","comp","Define and run multi-container apps from compose.yaml.","docker compose up -d"],
["depends_on","comp","Start order between services; with condition: service_healthy it waits for health.","depends_on:\n  db: { condition: service_healthy }"],
["Compose profiles","comp","Optional services started only when their profile is enabled.","docker compose --profile debug up"],
[".env file","comp","Variables Compose substitutes into compose.yaml. Keep it out of git.","DB_PASSWORD=dev-only"],
["Namespaces","sec","Kernel feature giving a process its own view of PIDs, network, mounts, hostname, users.","lsns"],
["cgroups","sec","Kernel feature limiting and accounting CPU, memory, I/O and PIDs.","cat /sys/fs/cgroup/memory.max"],
["containerd","sec","High-level runtime used by Docker and Kubernetes (via CRI).","ctr images ls"],
["runc","sec","Reference OCI runtime that creates namespaces/cgroups and starts the process.",""],
["OCI","sec","Open Container Initiative: standard image, runtime and distribution specs.",""],
["Rootless containers","sec","Running the engine and containers without root on the host.","dockerd-rootless-setuptool.sh install"],
["Image scanning","sec","Checking image packages against vulnerability databases.","trivy image myimg:1.0"],
["Image signing","sec","Cryptographically sign images and verify before deploy.","cosign sign myregistry/app@sha256:…"],
["Capabilities","sec","Fine-grained root powers. Drop all, add only what's needed.","--cap-drop ALL --cap-add NET_BIND_SERVICE"],
["Registry","sec","Server that stores and serves images: Docker Hub, ECR, GHCR, ACR, Artifact Registry.","docker push ghcr.io/me/app:1.0"]
],

bank:[
{d:"basics",q:"What do all containers on one Linux host share?",o:["A guest OS each","The host's kernel","One filesystem","One IP address"],a:1,e:"Containers are processes on the host kernel. They have separate filesystems and usually separate network namespaces."},
{d:"basics",q:"Which statement about images and containers is correct?",o:["A container is a running (or stopped) instance of an image; one image can have many containers","An image is a running container","Each image can have only one container","Containers modify the image when they write files"],a:0,e:"Containers add their own writable layer on top of the shared read-only image."},
{d:"basics",q:"A team must run untrusted code from many customers on shared hosts. Which isolation is most appropriate?",o:["Plain Docker containers as root","VMs or microVMs (e.g. Firecracker, gVisor, Kata)","Bind mounts","Host networking"],a:1,e:"Hostile multi-tenancy needs a stronger boundary than a shared kernel."},
{d:"basics",q:"Why does Docker Desktop on Windows need WSL 2 or Hyper-V?",o:["For the GUI","Linux containers need a Linux kernel, so it runs a lightweight Linux VM","To speed up downloads","For Windows Update"],a:1,e:"The containers still share a Linux kernel, the one inside that VM."},
{d:"images",q:"Which Dockerfile change best speeds up rebuilds after small code edits?",o:["Use ADD instead of COPY","Copy dependency manifests and install dependencies before copying the rest of the source","Put everything in one RUN","Use the latest tag"],a:1,e:"Dependency layers then stay cached when only source code changes."},
{d:"images",q:"You delete a 500 MB file in a later RUN step. What happens to the image size?",o:["It shrinks by 500 MB","It stays roughly the same, because the file still exists in the earlier layer","It doubles","The build fails"],a:1,e:"Layers are additive. Remove files in the same RUN that created them, or use multi-stage builds."},
{d:"images",q:"Which TWO practices reduce image size? Choose 2.",o:["Multi-stage builds that copy only the final artefact","A slim or distroless base image","Adding a HEALTHCHECK","Using more ENV instructions"],a:[0,1],e:"Shipping only runtime artefacts on a minimal base is the biggest win."},
{d:"images",q:"An image has <code>ENTRYPOINT [\"nginx\"]</code> and <code>CMD [\"-g\",\"daemon off;\"]</code>. You run <code>docker run img -t</code>. What runs?",o:["nginx -g daemon off; -t","nginx -t","-t","nginx"],a:1,e:"Run arguments replace CMD and are appended to ENTRYPOINT."},
{d:"images",q:"Why prefer the exec form <code>CMD [\"node\",\"server.js\"]</code> over <code>CMD node server.js</code>?",o:["It's shorter","The app runs as PID 1 and receives SIGTERM directly, so it can shut down gracefully","Shell form is deprecated","Exec form is cached"],a:1,e:"Shell form runs /bin/sh -c, which may not forward signals, causing 10-second SIGKILL stops. The app still needs a SIGTERM handler, because PID 1 gets no default one."},
{d:"images",q:"What is the safest way to use a private npm token during a build?",o:["ARG NPM_TOKEN","ENV NPM_TOKEN","A BuildKit secret mount: RUN --mount=type=secret","COPY .npmrc and delete it later"],a:2,e:"ARG/ENV values and copied files remain in image history or layers. Secret mounts exist only during that RUN."},
{d:"images",q:"For repeatable production deployments, how should you reference an image?",o:["By :latest","By a version tag only","By digest (image@sha256:…)","By image ID on your laptop"],a:2,e:"A digest identifies exact content and can't be moved like a tag."},
{d:"images",q:"Which file prevents .git and local secrets from being sent to the Docker build?",o:[".gitignore",".dockerignore","Dockerfile.exclude","compose.yaml"],a:1,e:".dockerignore filters the build context."},
{d:"run",q:"Which command publishes container port 3000 on host port 80?",o:["-p 3000:80","-p 80:3000","--expose 80","-P 3000"],a:1,e:"Format is HOST:CONTAINER."},
{d:"run",q:"What does <code>docker stop</code> do?",o:["SIGKILL immediately","SIGTERM, then SIGKILL after a grace period (10 s default)","Pauses with the freezer","Deletes the container"],a:1,e:"stop gives the app time to shut down cleanly, then forces it."},
{d:"run",q:"A container exits with code 137. What's the most common cause?",o:["Syntax error","It was killed (SIGKILL), often for exceeding its memory limit","Port conflict","Missing image"],a:1,e:"128 + 9 = 137. Check OOMKilled in docker inspect."},
{d:"run",q:"How do you get a shell inside a running container named api?",o:["docker run -it api sh","docker exec -it api sh","docker attach api sh","docker shell api"],a:1,e:"exec runs a new process inside an existing container. run would create a new container."},
{d:"run",q:"Which restart policy brings a container back after crashes and host reboots, but not after you deliberately stop it?",o:["no","on-failure","always","unless-stopped"],a:3,e:"unless-stopped behaves like always, except it remembers a manual stop."},
{d:"run",q:"Where should a containerized app write its logs?",o:["/var/log inside the container","stdout and stderr","A bind-mounted file always","Nowhere"],a:1,e:"The runtime captures stdout/stderr, so docker logs, Kubernetes and log drivers can collect them."},
{d:"run",q:"How should configuration differ between staging and production containers?",o:["Different images per environment","Same image; inject config via environment variables, files or a secrets store","Edit files inside the running container","Rebuild with different ARGs"],a:1,e:"Build once, configure at run time (12-factor)."},
{d:"netsto",q:"Two containers are on the default bridge network. Can they reach each other by container name?",o:["Yes, always","No; use a user-defined network for automatic DNS","Only with -p","Only with host networking"],a:1,e:"Name resolution works on user-defined networks (and in Compose), not the legacy default bridge."},
{d:"netsto",q:"Inside a container, what does <code>localhost</code> refer to?",o:["The Docker host","The container itself","The first container on the network","The registry"],a:1,e:"Each container has its own network namespace and loopback."},
{d:"netsto",q:"You want Postgres reachable only from your own laptop, not the network. Which publish option?",o:["-p 5432:5432","-p 127.0.0.1:5432:5432","--network host","--expose 5432"],a:1,e:"Binding to 127.0.0.1 on the host keeps the port off external interfaces."},
{d:"netsto",q:"Where should a database container store its data?",o:["Writable layer","Named volume","tmpfs","In the image"],a:1,e:"Named volumes persist independently of the container's lifecycle."},
{d:"netsto",q:"A developer wants code edits on the laptop to appear instantly inside the container. Which mount?",o:["Named volume","Bind mount of the source directory","tmpfs","COPY"],a:1,e:"Bind mounts map a host path directly into the container."},
{d:"netsto",q:"After <code>docker compose down</code>, what still exists?",o:["Containers","Project network","Named volumes","Published ports"],a:2,e:"Volumes are kept unless you pass -v."},
{d:"netsto",q:"In Compose, how does the api service reach the db service?",o:["By db's IP, which you hard-code","By the hostname db on the project network","Only via published ports","Through the Docker socket"],a:1,e:"Compose creates a network where each service name resolves via Docker DNS."},
{d:"netsto",q:"Which Compose setting makes api wait until Postgres is actually ready?",o:["depends_on: [db]","depends_on with condition: service_healthy plus a db healthcheck","restart: always","links: db"],a:1,e:"Plain depends_on orders startup only; the healthy condition waits for the healthcheck."},
{d:"ops",q:"Which kernel features make containers possible? Choose 2.",o:["Namespaces","cgroups","Hyper-V","BIOS"],a:[0,1],e:"Namespaces isolate visibility; cgroups limit resources."},
{d:"ops",q:"What does Kubernetes use to run containers on a node today?",o:["dockerd directly","A CRI runtime such as containerd or CRI-O","VirtualBox","systemd-nspawn"],a:1,e:"Kubernetes removed dockershim; kubelet talks CRI to containerd or CRI-O. Docker-built images still work because they're OCI images."},
{d:"ops",q:"Why is mounting /var/run/docker.sock into an app container dangerous?",o:["It slows builds","It gives that container full control of the Docker daemon, effectively root on the host","It disables logging","It breaks networking"],a:1,e:"Anything that can talk to the daemon can start privileged containers that mount the host filesystem."},
{d:"ops",q:"Which TWO steps improve container supply-chain security? Choose 2.",o:["Scan images for vulnerabilities in CI","Sign images and verify signatures at deploy time","Use :latest everywhere","Run as root for compatibility"],a:[0,1],e:"Scanning finds known CVEs; signing proves the image came from your pipeline."},
{d:"ops",q:"A container needs to bind port 80 but should not run as root. What's the cleanest approach?",o:["Run as root","Listen on a high port (e.g. 8080) and map -p 80:8080, or add only the NET_BIND_SERVICE capability","Use --privileged","Disable namespaces"],a:1,e:"Map a high internal port, or grant the single capability instead of full root."},
{d:"ops",q:"Pods on Graviton (ARM) nodes fail with \"exec format error\". Fix?",o:["More CPU","Publish a multi-arch image with buildx (linux/amd64 + linux/arm64)","Use host networking","Use a bigger base image"],a:1,e:"A manifest list lets each node pull the image for its own architecture."},
{d:"ops",q:"Which low-level runtime actually creates the namespaces and cgroups for a container?",o:["docker CLI","dockerd","runc","Compose"],a:2,e:"runc implements the OCI runtime spec. containerd calls it through a shim."},
{d:"ops",q:"Which hardening flags reduce what a compromised container can do? Choose 2.",o:["--read-only","--cap-drop ALL","--privileged","--pid host"],a:[0,1],e:"A read-only root filesystem and dropped capabilities limit damage. --privileged and --pid host do the opposite."},
{d:"ops",q:"What is the OCI image specification's practical benefit?",o:["Images only run on Docker","Images built with one tool run on any compliant runtime (containerd, CRI-O, Podman, ECS, Kubernetes)","Free hosting","Automatic scaling"],a:1,e:"Standard formats keep images portable across tools and platforms."},
{d:"ops",q:"Why is Alpine sometimes a poor base for Python apps?",o:["It's too large","It uses musl instead of glibc, so many prebuilt wheels don't work and builds get slow","It has no shell","It can't run Python"],a:1,e:"Debian slim with glibc is often simpler and comparable in final size."}
]
};
