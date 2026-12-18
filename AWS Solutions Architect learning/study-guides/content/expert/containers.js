mod("compose","run",{id:"prod",title:"From laptop to production: several hosts, supply chain, logs",short:"In production",blurb:"Overlay networks, Swarm, ECS and Kubernetes, SBOM, signatures, logging drivers and debugging.",
lede:"On your laptop, everything runs on one computer. In production, there are twenty, and suddenly new questions arise: how do containers on different machines talk to each other? Where does this image really come from? And where are the logs when the container is gone?",
tags:["overlay network","orchestrator","SBOM","signing","logging driver","debug"],
analogy:{icon:"🚢",t:"From one boat to a port",p:"With one boat, you know where every box is. In a port with twenty ships, you need a <b>harbour master</b> (orchestrator), <b>delivery notes</b> listing the contents (SBOM), a <b>seal</b> showing that nobody opened it (signature), and a <b>logbook</b> that's kept on land, not on board (central logs)."},
remember:["Overlay: containers on different machines as if they were in one network.","Deploy by digest, not by tag. Only the digest never changes.","Logs go to standard output, and from there to a central place."],
traps:["json-file logs without a size limit fill up the disk.","\"Scanned\" means: no known hole today. Tomorrow there may be one, so scan again and again."],
qc:[{q:"Why should you deploy <code>shop@sha256:…</code> rather than <code>shop:latest</code>?",o:["It's shorter","The digest always means exactly the same image, and a tag can be moved","latest is slower","Docker demands it"],a:1,e:"Otherwise two servers may run different programs under the same name."},{q:"The disk of a Docker host is full, mainly <code>/var/lib/docker/containers</code>. What's the cause?",o:["Logs without rotation","Too many networks","The CPU limit","The registry"],a:0,e:"Set max-size and max-file, or use the local driver."}]},`
Orchestrator: Distributes containers over many machines and keeps them running.
Overlay network: A virtual network across several machines, usually with VXLAN.
Swarm: Docker's own simple orchestrator. Rarely used for new projects.
SBOM: The list of ingredients of an image: every package with its version.
Signature: Proof of who built the image, for example with cosign.
Provenance: Proof of how and from which source code it was built.
Logging driver: Where Docker sends the output of a container.`,
fig("Two containers on two machines","Overlay network",`
[0,0,1,1]:1,2 Host 1: 192.168.1.10 | b
[2,0,3,1]:3 Host 2: 192.168.1.11 | t
a 0,0 web | 10.0.5.3 | b
v1 1,0 VXLAN | packs | a
v2 2,0 VXLAN | unpacks | a
d 3,0 db | 10.0.5.4 | t
n 0,1 DNS | db → 10.0.5.4 | g
u 1,1 UDP 4789 | firewall open? | r
e 2,1 encrypted? | only if you say so | g
a-n 1 | w
a>v1 2
v1>v2 2
v2>d 3 | t
u-e 4 | w
1. web asks for <code>db</code> and gets an address in the virtual network.
2. The packet is put into a UDP packet and sent to the other machine.
3. There it's unpacked. Neither container notices.
4. If it doesn't work: is UDP 4789 allowed between the hosts, and TCP and UDP 7946 for Swarm? By default, the content isn't encrypted: <code>--opt encrypted</code> (not for Windows containers).`),
table(["","Compose","Swarm","Amazon ECS","Kubernetes"],["Machines","One","Several","Many, or Fargate without servers","Very many"],["Self-healing","Restart only","Yes","Yes","Yes"],["Learning effort","An hour","A day","Days","Weeks to months"],["Good for","Development, small servers","Small, simple clusters","AWS teams without special needs","Large, varied platforms"],["Today","Very common","Rare for new projects","Common in AWS","The standard"]),
fig("A chain you can trust","From source code to the running container",`
s 0,0 Git | reviewed change | b
b 1,0 Pipeline | builds, tests | a
i 2,0 Image | sha256:9f3c… | v
r 3,0 Registry | + SBOM + signature | g
k 4,0 Cluster | checks the signature | t
c 1,1 Scan | known holes? | r
o 2,1 cosign sign | without a stored key | g
n 3,1 New hole tomorrow | who has log4j 2.14? | r
x 4,1 Not signed? | refused | r
s>b 1
b>i 2
b-c 2 | w
i>r 3 | g
i-o 3 | w
r>k 4 | t
k-x 4 | w
r-n 5 | w
1. Only reviewed code goes into the build.
2. The pipeline builds and scans. With serious holes that have a fix: stop.
3. It signs the <b>digest</b> and attaches the SBOM. With OIDC, no key needs to be stored.
4. The cluster accepts only images signed by your pipeline.
5. A new hole becomes known? With SBOMs, you find all affected images in minutes instead of days.`),
code("Build, list, sign, check","bash",`docker buildx build --platform linux/amd64,linux/arm64 \\
  --sbom=true --provenance=true -t registry.example/shop:1.4 --push .

D=$(docker buildx imagetools inspect registry.example/shop:1.4 --format '{{json .Manifest.Digest}}' | tr -d '"')

syft registry.example/shop@$D -o spdx-json > sbom.json     # list of ingredients
grype sbom:sbom.json --fail-on high                        # holes in it
cosign sign registry.example/shop@$D                       # sign (opens a login)
cosign verify registry.example/shop@$D \\
  --certificate-identity-regexp 'https://github.com/example/.*' \\
  --certificate-oidc-issuer https://token.actions.githubusercontent.com`),
fig("Where do the logs go?","A container writes to standard output",`
a 0,0 App | stdout, stderr | b
d 1,0 Docker | logging driver | a
j 2,0 json-file | the default, no limit! | r
l 2,1 local | compressed, rotates | t
f 1,2 fluentd, awslogs | directly to the centre | v
c 3,0 docker logs | works | x
c2 3,1 docker logs | works | x
c3 3,2 Container gone? | logs are still there | t
a>d 1
d>j 2 | r
d>l 3 | t
d>f 4 | v
j-c 2 | w
l-c2 3 | w
f-c3 4 | w
1. Don't write log files inside the container. They disappear with it.
2. The default writes JSON files without a limit.
3. <code>local</code> limits by itself and saves space.
4. In production, logs go to a central place. Beware: if that's not reachable, some drivers block your app. <code>mode=non-blocking</code> prevents it but may lose lines.`),
code("Set it once for all, and search for errors","bash",`# /etc/docker/daemon.json   (then: sudo systemctl restart docker)
# { "log-driver": "local", "log-opts": { "max-size": "20m", "max-file": "5" },
#   "live-restore": true }

# The container has no shell (distroless)? Put a toolbox next to it
docker run --rm -it --network container:shop --pid container:shop nicolaka/netshoot
docker debug shop                                # if your Docker version includes it

docker inspect shop --format '{{.State.ExitCode}} {{.State.OOMKilled}} {{.State.Error}}'
docker stats --no-stream ; docker system df
docker events --since 1h --filter container=shop  # who stopped it, and when?`),
table(["Exit code","Means","Look here"],["0","Finished normally","Was it supposed to keep running?"],["1","Error in the app","docker logs"],["125","Docker itself couldn't start it","Wrong option?"],["126 / 127","Not executable / not found","ENTRYPOINT, path, line endings from Windows"],["137","Killed (128 + 9)","OOMKilled, or stopped too slowly"],["139","Segmentation fault (128 + 11)","Wrong architecture, broken library"],["143","Stopped politely (128 + 15)","All good"])
);
ask("netsto","Containers on two Swarm hosts can't reach each other, but on one host everything works. What do you check first?",["The image size","Whether UDP 4789 and port 7946 are open between the hosts","The Dockerfile","The log driver"],1,"VXLAN needs UDP 4789, and the nodes coordinate through 7946.");
ask("ops","A serious hole in a library becomes known. How do you find out fastest which of 300 images contain it?",["Open each one by hand","Search the stored SBOMs","Rebuild everything","Ask the teams"],1,"The SBOM is exactly that: a searchable list of ingredients.");
ask("run","A container ends with code 143. What happened?",["It ran out of memory","It was stopped with SIGTERM, normally","It wasn't found","The image is broken"],1,"128 + 15 = 143.");
lab({title:"Hands-on lab: from 1.2 GB to 20 MB, and safe",blurb:"Build, shrink, lock down, break and debug an image.",lede:"Take any small web app, for example the one from the Python guide. Each step makes it a little better.",
remember:["Small, without root, read-only, with limits: four habits that prevent most problems."],traps:["Using <code>docker system prune -a --volumes</code> without reading: it can delete data."],
qc:[{q:"Your container ignores Ctrl+C and needs 10 seconds to stop. What's the usual cause?",o:["PID 1 doesn't react: a shell that doesn't pass the signal on, or a program without a handler for it","Too little memory","The network","The tag"],a:0,e:"Use the exec form and handle SIGTERM in your program. Or start with --init: then a tiny program is PID 1 and passes signals on."}]},
[["Write the simplest Dockerfile from <code>python:3.13</code>, and look at the size","About 1 GB","Starting point"],["Change one line of code and rebuild. Then copy requirements.txt first","The second build takes seconds","Layer cache"],["Multi-stage and <code>-slim</code>","About 150 to 200 MB","What you don't need doesn't belong in it"],["The same in Go with <code>scratch</code> or distroless","About 10 to 20 MB","Static programs"],["<code>USER 10001</code>, <code>--read-only</code>, <code>--cap-drop ALL</code>, <code>--security-opt no-new-privileges</code>","Does it still run? If not, it names what's missing","Least privilege"],["<code>--memory 50m</code>, and use more","Exit 137, OOMKilled true","Limits"],["<code>time docker stop</code> three times: a Python script with only <code>time.sleep(60)</code>, the same with a SIGTERM handler, and without a handler but with <code>--init</code>","About 10 s (exit 137), then about 1 s (exit 0), then about 1 s (exit 143)","PID 1 ignores SIGTERM unless the program handles it"],["Scan with trivy, take a newer base image, scan again","Fewer findings","Updating"],["Compose with a database, healthcheck and <code>condition: service_healthy</code>","The app waits for the database","Dependencies"],["<code>docker compose down</code>, then <code>up</code>: is the data still there? And after <code>down -v</code>?","Yes, then no","Volumes"]]);
