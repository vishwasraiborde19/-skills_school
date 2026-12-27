// Sources: firecracker docs/design.md and SPECIFICATION.md, Lambda developer guide (runtime environment, VPC), AWS Compute Blog (Hyperplane), VPC user guide (NAT gateway basics), S3 user guide (multipart upload, checksums)
into("deepevents",anim("=Under a Lambda function: a Firecracker microVM","What isolates your code from other customers' code",`
box w 0,0,11.9 Host with KVM | many customers on one machine | x
box a 0,1.7,3.6 microVM 1 | your function | b
box b 4.2,1.7,3.6 microVM 2 | your function | b
box c 8.4,1.7,3.5 microVM 3 | another customer | v
box f 0,3.4,5.6 Firecracker process | | x
box e 6.3,3.4,5.6 Execution environment | | x
note n 0,5.1,11.9 A container alone shares the kernel with its neighbours. For strangers' code, AWS wanted a stronger wall that still starts in a moment | | x
# One small machine each | Each execution environment is a virtual machine of its own, with its own Linux kernel. Never two customers in one.
a: own kernel | t
b: own kernel | t
c: own kernel | v
n: | t | | Firecracker is open source and is also used by Fargate. It runs as one process per microVM
# Small because much is missing | No graphics, no USB, no BIOS menu. Only network, disk, a socket, a clock and a few more.
f: virtio-net, virtio-block, vsock … | t
n: | t | | The specification: at most 5 MiB of extra memory per microVM, and at most 125 ms until the guest's first program starts
# Two walls | If someone breaks out of the guest, they land in a process that may do almost nothing.
a>f | r
f: jailer: cgroups, namespaces, seccomp | g
n: | g | | The documentation treats every guest as malicious from the first instruction. The jailer locks the process in before the guest starts
# Nobody takes everything | Network and disk have rate limiters: a token bucket for operations and one for bytes.
f: 2 token buckets per device | v
n: | v | | A concept you know from API Gateway. Here it protects neighbours on the same machine
# What you notice: the cold start | A new environment has to load the code, start the runtime and run your code outside the handler.
e: Init: extensions, runtime, your code | r
n: | r | | The Init phase may take 10 seconds. Afterwards the same environment answers many calls, one at a time, with /tmp and global variables kept
# Skipping the start | With <b>SnapStart</b>, memory and disk are frozen after the Init phase. New environments continue from this image.
e: snapshot → continue | g
a: resumed | g
b: resumed | g
n: | g | | The catch: every copy starts with the same random values, connections and logins. Renew them after the restore
`));
into("deepnet",anim("=The invisible fleet: Hyperplane behind NAT, NLB and Lambda","One network interface for thousands of functions",`
box l 0,0.2,3.6 1,000 environments | in AWS's own VPC | b
box h 4.2,0.2,3.6 Hyperplane | many machines | x
box e 8.4,0.2,3.5 ENI in your subnet | 10.0.11.40 | v
box d 8.4,2,3.5 RDS | 10.0.12.9:5432 | g
box t 0,2,7.8 Table of connections | | x
note n 0,3.7,11.9 A function needs the database in your private subnet. In the past, each environment got its own network interface, and a cold start took many seconds | | x
# Not a server, a fleet | <b>Hyperplane</b> is AWS's internal system for forwarding packets. NAT gateway, Network Load Balancer and PrivateLink are based on it.
h: remembers every connection | t
n: | t | | That's why a NAT gateway has no instance type, no login and nothing to patch
# One interface, many functions | Lambda creates a network interface per combination of <b>subnet and security groups</b>, not per call.
l>h | t
h>e | t
n: | t | | It's created with the function, which can take minutes: state Pending. Afterwards, scaling needs no new interface
# Outside, everyone looks the same | Hyperplane replaces the sender's address. The table remembers who the answer is for.
e>d | v
t: 10.0.11.40:41822 ↔ environment 317 | v
n: | v | | In the database's log, you see one single address for all functions. The security group belongs to this interface
# Count the interfaces | Functions with the same combination share it. Each new combination costs one per subnet.
>>> functions = [("sub-a sub-b", "sg-app")] * 40 + [("sub-a sub-b", f"sg-{i}") for i in range(25)]
>>> sum(len(subnets.split()) for subnets, group in set(functions))
~ 52
e: 52 interfaces, 52 addresses | r
n: | r | | One security group per function sounds clean, but costs addresses. Each interface carries up to 65,000 connections, then Lambda adds another
# The same with NAT: ports | A connection is known by address, port and protocol. Towards <b>one</b> destination, only the port is left to tell them apart.
>>> ports = 65535 - 1024 + 1
>>> ports, [n * 55_000 for n in (1, 2, 8)]
~ (64512, [55000, 110000, 440000])
t: 55,000 per destination and address | r
n: | r | | ErrorPortAllocation in CloudWatch shows that it's getting tight. More addresses help, or connections that are kept open and reused
# Forgotten connections | The table can't grow for ever. After 350 seconds of silence, the entry is deleted.
t: 350 s idle → deleted | r
h/e | r
n: | r | | The application still believes in its connection and then waits. TCP keepalive below 350 seconds solves it. And a function that isn't called for 14 days loses its interface: the first call fails
`));
into("deepdata",anim("=Multipart upload: parts, ETag and checksums","A 20 MB file in three parts",`
box f 0,0.2,3.4 File | 20 MB | b
box a 4.2,0.2,2.3 Part 1 | 8 MB | x
box b 6.9,0.2,2.3 Part 2 | 8 MB | x
box c 9.6,0.2,2.3 Part 3 | 4 MB | x
box s 0,2,5.6 S3 | | x
box t 6.3,2,5.6 ETag | | x
note n 0,3.7,11.9 A nightly check compares the MD5 of each file with the ETag in S3. Since the files got larger, it reports errors, although nothing is broken | | x
# Begin | S3 gives you an upload ID. With it, the parts can come in any order and at the same time.
f>s CreateMultipartUpload | t
s: UploadId | t
n: | t | | Parts are between 5 MiB and 5 GiB, only the last one may be smaller. At most 10,000 parts
# How large must a part be? | With 10,000 parts, the size is a matter of arithmetic.
>>> [round(size * 2 ** 40 / 10_000 / 2 ** 20, 1) for size in (0.04, 1, 5)]
~ [4.2, 104.9, 524.3]
f: 1 TiB: at least 105 MiB per part | v
n: | v | | If your own program always sends 8 MiB, it breaks off at 78 GiB. The AWS CLI adjusts the size by itself
# Send, and only repeat what's missing | Each part gets its own ETag as a receipt.
a: ETag 1 | g
b: broken off → once more | r
c: ETag 3 | g
n: | g | | After an error, 8 MB are sent again, not everything. That's the main reason for the procedure, besides speed
# Complete | You send the list of parts and receipts. Only now does the object exist, in one piece and at once.
f>s CompleteMultipartUpload | g
b: ETag 2 | g
s: object is visible | g
n: | g | | Nobody ever sees half a file. A program waiting for the S3 event starts only here
# Why the ETag is different | It's the MD5 of the parts' MD5s, with a dash and the number of parts.
>>> from hashlib import md5
>>> data, size = bytes(20 * 2 ** 20), 8 * 2 ** 20
>>> parts = [md5(data[i:i + size]).digest() for i in range(0, len(data), size)]
>>> md5(data).hexdigest(), f"{md5(b''.join(parts)).hexdigest()}-{len(parts)}"
~ ('8f4e33f3dc3e414ff94e5fb6905cba8c', '5452e5568d20a60209babc69a7b95911-3')
t: …-3 | v
n: | v | | There's the "error" from the beginning. The same file with a different part size gets a different ETag
# Compare correctly | Use a checksum for the <b>whole object</b>. For CRC methods, S3 can work it out from the parts.
$ aws s3api put-object --bucket backups-111122223333 --key db.dump --body db.dump --checksum-algorithm CRC64NVME
$ aws s3api head-object --bucket backups-111122223333 --key db.dump --checksum-mode ENABLED
t: ChecksumCRC64NVME, FULL_OBJECT | g
n: | g | | SHA-256 across several parts is only available as a "composite" one, built like the ETag
# What nobody cleans up | An upload that was never completed has no expiry. The parts are invisible, but are charged.
s: parts from March | r
$ aws s3api list-multipart-uploads --bucket backups-111122223333
n: | r | | One lifecycle rule per bucket is enough: AbortIncompleteMultipartUpload after 7 days
`));
