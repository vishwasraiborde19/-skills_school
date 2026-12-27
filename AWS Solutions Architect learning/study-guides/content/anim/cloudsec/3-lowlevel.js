// Sources: AWS KMS developer guide (rotate-keys, on-demand rotation), CloudTrail user guide (log file validation, digest file structure), RFC 6962 (Merkle trees), docs.sigstore.dev (Rekor)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("secinternals",anim("=What really changes when KMS rotates a key","One key ID, several key materials",`
box k 0,0.2,3.6 KMS key | one ID, one ARN | b
box a 4.2,0.2,3.6 Key material 2025 | current | t
box b 8.4,0.2,3.5 Key material 2026 | – | x
box o 0,2,3.6 Old data key | encrypted 2025 | v
box w 4.2,2,3.6 New data key | | x
box d 8.4,2,3.5 40 TB in S3 | | g
note n 0,3.7,11.9 An auditor asks: "You rotate your keys every year. So are the backups from 2025 encrypted with the new key?" | | x
# Before | A KMS key is a container. Inside is the key material, the actual secret bits. They never leave KMS.
k>a | t
a>o encrypts | t
o>d | t
d: encrypted with data keys | t
n: | t | | Your 40 TB have never seen the KMS key. It only encrypts the small data keys
# Rotate | KMS creates new material and makes it the current one. ID, ARN, alias and policy stay the same.
$ aws kms enable-key-rotation --key-id 1234abcd-12ab-34cd-56ef-1234567890ab --rotation-period-in-days 365
b: current | t
a: only for decrypting | v
k>b | t
n: | t | | The period can be from 90 to 2,560 days, by default 365. No application has to be changed
# Encrypt something new | From now on, KMS always takes the current material.
b>w encrypts | g
w: encrypted 2026 | g
n: | g | | You can't choose the material, and don't need to
# Read something old | The encrypted data key carries a note saying which key it belongs to. KMS picks the right material by itself.
a>o decrypts | v
n: | v | | That's why old material is kept until the whole KMS key is deleted. Then everything from all years is unreadable
# The answer for the auditor | <b>No.</b> Rotation re-encrypts nothing: neither the data nor the old data keys.
d: 2025: still the old material | r
o: unchanged | r
n: | r | | If a data key has been stolen, rotation doesn't help. For that, the data has to be encrypted again with a new data key
# When it's urgent | Rotation at once is possible too, at most 25 times per key. For asymmetric and HMAC keys, there's neither.
$ aws kms rotate-key-on-demand --key-id 1234abcd-12ab-34cd-56ef-1234567890ab
$ aws kms list-key-rotations --key-id 1234abcd-12ab-34cd-56ef-1234567890ab
k: alias → a new key | v
n: | v | | There you create a new key and point the alias at it. Whoever decrypts still needs access to the old one
`));
low("detect",anim("=How CloudTrail proves that nothing was deleted","Digest files, chained and signed",`
box a 0,0.2,3.6 Logs 13–14 h | 12 files | b
box b 4.2,0.2,3.6 Logs 14–15 h | 12 files | b
box c 8.4,0.2,3.5 Logs 15–16 h | 12 files | b
box x 0,2,3.6 Digest 14 h | | x
box y 4.2,2,3.6 Digest 15 h | | x
box z 8.4,2,3.5 Digest 16 h | | x
note n 0,3.7,11.9 An attacker had administrator rights until 15 h. Can you still trust the logs? | | x
# Once an hour | CloudTrail writes a digest file with the SHA-256 of every log file of that hour.
>>> import hashlib, json
>>> def sha(data): return hashlib.sha256(json.dumps(data).encode()).hexdigest()
>>> logs = {14: ["login lena", "stop trail"], 15: ["create key", "get secrets"], 16: ["login omar"]}
a>x | t
b>y | t
c>z | t
n: | t | | An hour without any log files gets a digest too. So "nothing was there" can also be proved
# Chained | Each digest also contains the hash and the signature of the one before.
>>> def digest(hour, before): return {"logs": sha(logs[hour]), "previous": sha(before) if before else None}
>>> x = digest(14, None); y = digest(15, x); z = digest(16, y)
>>> z["previous"] == sha(y)
~ True
x>y | t
y>z | t
n: | t | | The signature of the newest digest isn't in the file, but in the metadata of the S3 object
# A log file is changed | The attacker removes the line with the stolen secrets.
>>> logs[15] = ["create key"]
>>> y["logs"] == sha(logs[15])
~ False
b: one line missing | r
b/y | r
n: | r | | The hash doesn't fit any more. Even one changed character is enough
# The attacker repairs the digest | They calculate a new one that fits. But the next one still contains the old hash.
>>> forged = digest(15, x)
>>> forged["logs"] == sha(logs[15]), z["previous"] == sha(forged)
~ (True, False)
y: forged | r
y/z | r
n: | r | | So they would have to rewrite every digest that follows. And that fails at the signature: only AWS has the private key
# Check it | The command goes through the whole chain backwards and reports every file that was changed or is missing.
$ aws cloudtrail validate-logs --trail-arn arn:aws:cloudtrail:eu-central-1:111122223333:trail/org --start-time 2026-12-20T00:00:00Z --verbose
x: valid | g
y: INVALID | r
z: valid | g
n: | v | | It only works for files in their original place in S3, not for downloaded ones. Validation must have been switched on beforehand
# It proves, it doesn't protect | The chain shows that something is missing. The line itself doesn't come back.
b: S3 Object Lock, separate account | g
n: | g | | So both together: an organisation trail into an account that nobody works in, with Object Lock, and validation switched on
`));
low("workloads",anim("=The transparency log: a signature nobody can hide","Merkle tree, inclusion and consistency",`
box r 4.4,0,3 Root | | x
box k 1.5,1.5,2.6 k | | x
box l 7.7,1.5,2.6 l | | x
box g 0,3,2.2 g | | x
box h 3,3,2.2 h | | x
box i 6.2,3,2.2 i | | x
box e 9.2,3,2.2 d6 | | x
box a 0,4.5,2.2 d0, d1 | | b
box c 3,4.5,2.2 d2, d3 | | b
box f 6.2,4.5,2.2 d4, d5 | | b
note n 0,6,11.9 A build key was stolen, and someone is signing images with it. How does the owner find out? | | x
# Each signature becomes an entry | Rekor, Sigstore's log, notes every signature. Entries are only appended. The hash of an entry is a <b>leaf</b>.
>>> from hashlib import sha256
>>> def leaf(entry): return sha256(bytes([0]) + entry).digest()
>>> def node(left, right): return sha256(bytes([1]) + left + right).digest()
>>> d = [f"signature {i}".encode() for i in range(7)]
c: d3 = our image | t
n: | t | | The 0 and the 1 in front separate leaves from nodes. Otherwise a node could be passed off as an entry
# Upwards to the root | Two hashes together become a new one, until only one is left. It stands for the whole log.
>>> def root(d):
...     if len(d) == 1: return leaf(d[0])
...     k = 1
...     while k * 2 < len(d): k *= 2
...     return node(root(d[:k]), root(d[k:]))
>>> root(d).hex()[:16]
~ '024f3a0bd2d30ea0'
a>g | t
c>h | t
f>i | t
g>k | t
h>k | t
i>l | t
e>l | t
k>r | t
l>r | t
r: signed by the log | t
n: | t | | 32 bytes for any number of entries. The log signs it, and everyone can fetch it
# "It's in there" | For the proof you don't need the whole log. Three hashes are enough for d3: its neighbour, g and l.
>>> hc, hg, hl = leaf(d[2]), root(d[0:2]), root(d[4:7])
>>> node(node(hg, node(hc, leaf(d[3]))), hl) == root(d)
~ True
c: d3, and hash of d2 | g
g: given | g
l: given | g
h: calculated | v
k: calculated | v
r: the same? Then it's in | g
n: | g | | With a billion entries, it's 30 hashes. cosign verify checks exactly this
# "Nothing was changed" | Two states of the log can be compared: is the old one completely contained in the new one?
>>> old = root(d[:4])
>>> node(old, hl) == root(d)
~ True
k: root of yesterday, 4 entries | v
l: added today | v
r: today | v
n: | v | | If someone removed or swapped an old entry, there would be no proof. That's called a consistency proof
# And so it comes out | The thief has to have the signature entered, otherwise verification rejects the image. But then everyone can see it.
f: d5: our name, at 3 at night | r
n: | r | | The log doesn't prevent misuse. It makes it visible, but only if someone looks: monitor the log for your own identity
# The same principle elsewhere | Certificates for websites are logged like this too. RFC 6962 describes the tree.
f: . | x
$ cosign verify --certificate-identity-regexp '^https://github.com/acme/' --certificate-oidc-issuer https://token.actions.githubusercontent.com registry.example.com/shop@sha256:…
n: | t | | Always check who signed as well. "There is a valid signature" alone says nothing: anyone can sign
`));
ask("data","A data key from 2025 was stolen. The KMS key is rotated right away. Are the files safe now?",["Yes, all of them","Yes, after 24 hours","No, rotation changes neither data keys nor data","Only with asymmetric keys"],2,"The thief already has the data key in plain text. The files have to be encrypted again with a new data key.");
ask("ops","An attacker changes a CloudTrail log and calculates a matching digest. What exposes it?",["The file size","The next digest contains the old hash, and the signature can't be forged","The IAM policy","GuardDuty deletes the file"],1,"The digests form a chain and are signed with a private key that only AWS has.");
terms("data",`Key material: The actual secret bits inside a KMS key. When rotated, new material is added, and the old one stays for decrypting.`);
terms("det",`Digest file: An hourly CloudTrail file with the hashes of all log files, chained to the one before and signed.`);
terms("sup",`Transparency log: A public list to which entries can only be appended. Rekor stores signatures there.
Merkle tree: Hashes, combined in pairs up to a single root. A few hashes prove that an entry is contained.`);
