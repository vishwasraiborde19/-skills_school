(G=>{
G.modules.push({id:"deepint",title:"Deep internals: image format, overlayfs, network plumbing and syscall security",short:"Deep internals",blurb:"OCI manifests and digests, overlay2, veth/bridge/NAT, seccomp, capabilities, user namespaces.",
lede:"An image is just JSON plus gzip'd tarballs addressed by SHA-256; a running container is overlayfs, a veth pair, some iptables/nftables rules and a filtered set of syscalls. Seeing those pieces makes every Docker mystery debuggable.",
tags:["OCI manifest","image index","content-addressable","overlay2","whiteout","veth","docker0","seccomp","capabilities","userns"],
analogy:{icon:"🧱",t:"Transparent sheets on an overhead projector",p:"Each image layer is a printed transparency stacked on the last. The container gets a blank sheet on top to scribble on. Deleting something just paints a white patch (whiteout) over the sheets below."},
blocks:[
{fig:{t:"What docker pull python:3.13-slim actually fetches",sub:"OCI distribution API v2, content addressed by SHA-256",steps:["GET /v2/library/python/manifests/3.13-slim returns an image index (manifest list): one entry per platform (linux/amd64, linux/arm64…), each with a digest.","The client picks its platform and GETs that image manifest by digest. The manifest lists one config blob and N layer blobs, each with mediaType, size and sha256 digest.","GET /v2/…/blobs/sha256:&lt;config> returns the config JSON: env, entrypoint, cmd, user, workdir, and the diff_ids (uncompressed layer hashes) plus history.","Each layer blob (tar+gzip or zstd) is downloaded only if its digest isn't already in the local content store; digests are verified, so a tampered byte fails the pull.","Layers are unpacked into snapshots (overlay2 directories). A tag is just a mutable pointer to a manifest digest; pinning python@sha256:… makes builds reproducible."],
svg:S=>S.svg(820,310,
S.box(20,30,190,80,"Image index","linux/amd64 → sha256:a1…\nlinux/arm64 → sha256:b2…","node-acc","1")+
S.box(250,30,200,80,"Image manifest","config: sha256:c3…\nlayers: 4 × sha256","node-blue","2")+
S.box(490,20,150,60,"Config blob","env · cmd · user\ndiff_ids · history","node-gold","3")+
S.zone(490,100,310,120,"Layer blobs (tar+gzip)","zn-teal","4")+["base OS 28 MB","python 12 MB","pip deps 40 MB","app 2 MB"].map((t,i)=>S.box(505+(i%2)*150,125+Math.floor(i/2)*45,140,36,t,"","node-teal","4",{rx:6})).join("")+
S.box(20,240,430,56,"Local content store → overlay2 snapshots","skip blobs already present · verify sha256","node-vio","4 5")+
S.box(490,240,310,56,"Tag 3.13-slim = movable pointer","pin @sha256 for reproducibility","node-red","5")+
S.line([[210,70],[248,70]],"flow","2")+S.line([[450,55],[488,50]],"flow flow-gold","3")+S.line([[450,90],[488,140]],"flow flow-teal","4")+S.line("M235,110 L235,238","wire","4"),
"Pull fetches an image index, the platform manifest, the config blob and only missing layer blobs, verified by SHA-256")}},
{fig:{t:"overlay2: how layers become one filesystem",sub:"/var/lib/docker/overlay2/<id>/",steps:["Image layers are read-only lowerdirs stacked in order (up to 128 in a single mount; Docker caps images at 127 layers).","The container gets an upperdir (writable) and a workdir (overlayfs scratch space). The merged dir is what the process sees as /.","Reading a file returns it from the highest layer that has it.","Writing to a lower file triggers copy-up: the whole file is copied to upperdir first (expensive for big files — use volumes for databases).","Deleting a lower file creates a whiteout (a 0/0 character device) in upperdir; deleting a directory creates an opaque dir. That's why rm in a later Dockerfile layer never shrinks the image."],
svg:S=>S.svg(820,300,
S.box(150,20,520,50,"merged/  ← what the container sees as /","","node-acc","1 3")+
S.box(150,85,520,45,"upperdir (writable): copied-up files · whiteouts","","node-gold","2 4 5")+
S.box(150,145,520,40,"lowerdir 4: app","","node",  "1")+S.box(150,190,520,40,"lowerdir 3: pip deps","","node","1")+S.box(150,235,520,40,"lowerdir 1–2: base OS + python","","node","1")+
S.box(690,85,120,45,"workdir","scratch","node-ghost","2")+
S.box(10,140,125,60,"write /etc/x","copy-up ↑","node-red","4")+S.box(10,215,125,60,"rm /usr/big","whiteout c 0/0","node-red","5")+
S.line("M135,170 C140,120 145,110 148,108","flow flow-red","4")+S.line("M135,245 C140,150 145,120 148,115","flow flow-red","5")+S.line("M410,145 L410,72","flow flow-teal","3"),
"overlay2 merged view from read-only lowerdirs and a writable upperdir with copy-up and whiteouts")}},
{fig:{t:"docker run -p 8080:80 nginx — the network plumbing",sub:"Default bridge networking on Linux",steps:["Docker creates a new network namespace for the container and a veth pair: one end becomes eth0 inside (e.g. 172.18.0.2/16), the other end attaches to the bridge (docker0 or a user-defined br-xxxx).","The bridge acts as a virtual switch; the host has the gateway IP (172.18.0.1). User-defined networks get an embedded DNS server at 127.0.0.11 inside each container for name resolution.","Publishing -p 8080:80 adds a DNAT rule in the nat table (DOCKER chain): host:8080 → 172.18.0.2:80. (docker-proxy handles some hairpin/localhost cases.)","Outbound traffic from the container is SNAT/MASQUERADEd to the host's IP by a POSTROUTING rule; conntrack remembers each flow for replies.","Because Docker writes its own iptables/nftables rules, published ports can bypass ufw/firewalld INPUT rules — filter in the DOCKER-USER chain instead, or bind -p 127.0.0.1:8080:80."],
svg:S=>S.svg(820,310,
S.zone(20,20,250,170,"container netns","zn-blue","1 2")+S.box(40,55,210,50,"nginx :80","","node-acc","1")+S.box(40,120,210,50,"eth0 172.18.0.2","resolv: 127.0.0.11","node-blue","1 2 3")+
S.box(320,120,160,50,"veth ↔ bridge","br-xxxx 172.18.0.1","node-teal","1 2 3")+
S.zone(520,20,280,200,"host netns · netfilter","zn-red","3 4 5")+S.box(540,50,240,50,"nat PREROUTING → DOCKER","DNAT :8080 → 172.18.0.2:80","node-red","3")+S.box(540,110,240,45,"POSTROUTING MASQUERADE","container → internet","node-gold","4")+S.box(540,165,240,45,"DOCKER-USER chain","put your filters here","node-vio","5")+
S.box(320,240,480,56,"Client → host:8080 → DNAT → veth → nginx","","node-ghost","3")+
S.line([[250,145],[318,145]],"flow flow-teal","1")+S.line([[538,80],[480,135]],"flow flow-red","3")+S.line([[318,132],[252,132]],"flow flow-red","3")+S.line([[480,150],[538,130]],"flow flow-gold","4"),
"Container netns with veth to a bridge, host netfilter DNAT for published ports, masquerade for outbound and DOCKER-USER for filtering")}},
{table:{head:["Security layer","Docker default","Harden with"],rows:[["Capabilities","~14 kept (e.g. CHOWN, NET_BIND_SERVICE, SETUID, KILL); SYS_ADMIN, NET_ADMIN, SYS_PTRACE dropped","<code>--cap-drop=ALL --cap-add=NET_BIND_SERVICE</code>"],["seccomp","Default profile blocks ~40+ dangerous syscalls (e.g. kexec_load, mount, keyctl, ptrace on old kernels)","Keep it on; custom profiles for stricter apps (Kubernetes: seccompProfile RuntimeDefault)"],["AppArmor / SELinux","docker-default AppArmor profile / container_t SELinux type","Don't disable; label volumes with :z/:Z on SELinux"],["no_new_privs","Off","<code>--security-opt no-new-privileges</code> stops setuid escalation"],["User","root (UID 0) unless USER is set","USER 10001, or rootless Docker / userns-remap so container root maps to an unprivileged host UID"],["--privileged","Off","Never in production: all caps, all devices, no seccomp"]]}},
{code:{t:"Look under the hood on a Docker host",lang:"bash",src:"docker inspect -f '{{.State.Pid}}' web            # host PID of the container's process\nsudo nsenter -t $(docker inspect -f '{{.State.Pid}}' web) -n ip addr   # enter its net namespace\ndocker inspect -f '{{json .GraphDriver.Data}}' web | jq   # LowerDir / UpperDir / MergedDir\ncat /sys/fs/cgroup/system.slice/docker-$(docker inspect -f '{{.Id}}' web).scope/memory.max\ngrep -E 'Cap(Eff|Bnd)' /proc/$(docker inspect -f '{{.State.Pid}}' web)/status | while read k v; do echo $k; capsh --decode=$v; done\nsudo nft list ruleset | grep -A3 DOCKER            # or: iptables -t nat -S DOCKER\ndocker buildx imagetools inspect python:3.13-slim  # the image index and per-platform digests"}},
{cards:[{h:"BuildKit internals",c:"blue",li:["Builds a DAG of steps (LLB) and runs independent stages in parallel","Cache keys = instruction + input file checksums","RUN --mount=type=cache keeps package caches between builds","RUN --mount=type=secret never writes secrets to layers","Multi-platform builds with QEMU or native builders"]},{h:"Runtimes beyond runc",c:"violet",li:["crun: faster C implementation of the OCI runtime","gVisor (runsc): user-space kernel intercepts syscalls","Kata Containers / Firecracker: each container in a microVM","Kubernetes chooses per pod via RuntimeClass"]},{h:"cgroup v2 files you'll meet",c:"teal",li:["memory.max, memory.current, memory.events (oom_kill count)","cpu.max \"200000 100000\" = 2 CPUs","cpu.stat nr_throttled / throttled_usec","pids.max stops fork bombs","io.max for disk bandwidth/IOPS"]}]}
],
remember:["Images = index → manifest → config + layer blobs, all addressed by SHA-256.","overlay2: read-only lowerdirs + writable upperdir; copy-up and whiteouts.","Networking = netns + veth + bridge + NAT rules; security = caps + seccomp + LSM + non-root."],
traps:["Assuming ufw blocks published Docker ports (Docker's NAT rules bypass INPUT).","Writing a database's data into the container layer (copy-up, lost on rm)."],
qc:[{q:"Why doesn't RUN rm -rf /big in a later Dockerfile step shrink the image?",o:["Docker caches it","The file still exists in the earlier layer; the new layer only adds a whiteout","rm doesn't work in Docker","Compression"],a:1,e:"Remove files in the same RUN that created them, or use multi-stage builds."},{q:"Which makes container root map to an unprivileged user on the host?",o:["--privileged","User namespaces (rootless Docker or userns-remap)","EXPOSE","HEALTHCHECK"],a:1,e:"UID 0 inside maps to e.g. 100000 outside."}]});
G.concepts.push(
["Image index (manifest list)","image","Per-platform list of image manifests.","docker buildx imagetools inspect"],
["Image manifest","image","Lists the config and layer blobs with digests.",""],
["Image config","image","JSON with env, cmd, user, diff_ids, history.",""],
["Content-addressable storage","image","Blobs stored and fetched by SHA-256 digest.",""],
["Distribution API v2","image","Registry HTTP API: /v2/&lt;name>/manifests and /v2/&lt;name>/blobs.",""],
["overlay2 / overlayfs","sto","Union filesystem: lowerdirs + upperdir + workdir.",""],
["Copy-up","sto","Copying a lower file to upperdir before modifying it.",""],
["Whiteout","sto","Marker in upperdir hiding a deleted lower file.",""],
["veth pair","net","Virtual cable linking container netns to the host.",""],
["docker0 / bridge","net","Linux bridge switching container traffic.",""],
["DNAT / MASQUERADE","net","NAT rules for published ports and outbound traffic.",""],
["DOCKER-USER chain","net","Where to add your own filters for container traffic.",""],
["Embedded DNS 127.0.0.11","net","Docker's per-network name resolver.",""],
["Linux capabilities","sec","Split root privileges (NET_ADMIN, SYS_ADMIN…).","--cap-drop=ALL"],
["seccomp profile","sec","Syscall filter applied to containers.",""],
["no-new-privileges","sec","Blocks privilege gain via setuid binaries.",""],
["userns-remap / rootless","sec","Map container root to an unprivileged host UID.",""],
["--privileged","sec","Disables most isolation; avoid.",""],
["gVisor / Kata / Firecracker","sec","Stronger sandboxing runtimes.",""],
["containerd-shim","sec","Per-container process that keeps it alive after runc exits.",""],
["RUN --mount=type=cache","image","BuildKit cache mounts for package managers.",""],
["cgroup memory.events","run","Counters including oom_kill.",""],
["cpu.max / CPU throttling","run","Quota and period; throttling shows in cpu.stat.",""],
["nsenter","run","Enter a running container's namespaces from the host.","nsenter -t PID -n ip a"]
);
G.domains.deep="Deep internals";
G.bank.push(
{d:"deep",q:"A tag like python:3.13-slim is best described as:",o:["An immutable hash","A movable pointer to a manifest digest","A layer","A registry"],a:1,e:"Pin by digest for reproducibility."},
{d:"deep",q:"docker pull skips some layers with 'Already exists'. Why?",o:["Cached DNS","The local content store already has blobs with those SHA-256 digests","Compression","The registry is down"],a:1,e:"Content addressing enables dedupe."},
{d:"deep",q:"A container edits one byte in a 2 GB file from the image. What happens?",o:["Only the byte is written","overlayfs copies the whole file up to the upperdir first","Error","The image changes"],a:1,e:"Copy-up is per file."},
{d:"deep",q:"Published port 8080 is reachable from the internet despite ufw denying it. Why?",o:["ufw bug","Docker's DNAT rules in PREROUTING bypass the INPUT chain ufw manages","IPv6 only","DNS"],a:1,e:"Use DOCKER-USER or bind to 127.0.0.1."},
{d:"deep",q:"Which TWO reduce container privilege? Choose 2.",o:["--cap-drop=ALL plus only needed caps","--security-opt no-new-privileges","--privileged","Mounting docker.sock"],a:[0,1],e:"Least privilege at the kernel level."},
{d:"deep",q:"How does a container get its own IP address?",o:["DHCP from the router always","A network namespace with one end of a veth pair attached to a Linux bridge","It shares the host IP always","Via DNS"],a:1,e:"Default bridge networking."}
);
})(window.GUIDE);
