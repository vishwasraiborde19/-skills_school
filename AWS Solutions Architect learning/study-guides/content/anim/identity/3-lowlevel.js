// Sources: W3C WebAuthn Level 3 (authenticator data, attested credential data, COSE_Key), RFC 8949 (CBOR), lmdb.h, mdb.c, slapd-mdb(5)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("mfa",anim("=What a passkey really sends, byte by byte","Authenticator data, CBOR and the signature",`
box r 0,0.2,2.8 rpIdHash | 32 bytes | x
box f 3,0.2,1.8 Flags | 1 byte | x
box c 5,0.2,2 Counter | 4 bytes | x
box k 7.2,0.2,4.7 New public key | only when registering | x
box s 0,1.9,5.7 Signature | | x
box v 6.2,1.9,5.7 Server | checks | b
note n 0,3.6,11.9 Your server receives a few base64 fields from the browser. What's in them, and what do you have to check? | | x
# For which site? | The device writes the SHA-256 of the domain into the data. It doesn't come from the web page.
>>> import hashlib
>>> rp = hashlib.sha256(b"shop.example").digest()
>>> len(rp)
~ 32
r: sha256("shop.example") | t
n: | t | | On shop-login.example, there would be another hash. That's why phishing fails, even if Ana notices nothing
# One byte of flags | Was she there? Was it her: fingerprint or PIN? Can the key be synced, and has it been?
>>> names = {0: "UP present", 2: "UV verified", 3: "BE can be synced", 4: "BS is synced", 6: "AT new key inside"}
>>> [name for bit, name in names.items() if 0x5D >> bit & 1]
~ ['UP present', 'UV verified', 'BE can be synced', 'BS is synced', 'AT new key inside']
f: 5D | t
n: | t | | If your bank app needs a second factor, check UV on the server. The browser's word isn't enough
# The counter | Goes up with each use, if the device supports it. Synced passkeys usually always send 0.
c: 00 00 00 00 | g
n: | g | | If it once was larger and is now smaller, the key may have been copied. 0 and 0 is normal
# The public key as CBOR | A compact, binary form of JSON. The first 3 bits give the type, the other 5 the value or the length.
>>> def cbor(x):
...     if isinstance(x, dict): return head(5, len(x)) + b"".join(cbor(k) + cbor(v) for k, v in x.items())
...     if isinstance(x, bytes): return head(2, len(x)) + x
...     return head(0, x) if x >= 0 else head(1, -1 - x)
>>> def head(kind, n): return bytes([kind << 5 | n]) if n < 24 else bytes([kind << 5 | 24, n])
>>> key = cbor({1: 2, 3: -7, -1: 1, -2: bytes(32), -3: bytes(32)})
>>> key[:10].hex(" "), len(key)
~ ('a5 01 02 03 26 20 01 21 58 20', 77)
k: a5 01 02 03 26 20 01 21 58 20 … | v
n: | v | | Map with 5 pairs: type EC2, algorithm -7 (ES256), curve P-256, then x and y with 32 bytes each
# Everything together | When registering: AAGUID of the model, length and content of the credential ID, then the key.
>>> credential_id = bytes(32)
>>> 32 + 1 + 4, 32 + 1 + 4 + 16 + 2 + len(credential_id) + len(key)
~ (37, 164)
k: 16 + 2 + 32 + 77 bytes | v
n: | v | | When logging in, only the first 37 bytes come. The server has stored the key
# What's signed | These bytes plus the SHA-256 of clientDataJSON. In there: the challenge and the origin that the browser saw.
r>s | t
f>s | t
c>s | t
s: ES256 over data + hash | t
s>v | t
v: challenge, origin, rpIdHash, UP, UV, signature | t
n: | t | | All six checks belong on the server. If you leave out the challenge, a recorded login can be sent again
`));
low("ldap",anim("=LMDB: the file under OpenLDAP","B+ tree, copy-on-write and two meta pages",`
box a 0,0.2,2.8 Meta page 0 | txn 1000 | t
box b 0,1.7,2.8 Meta page 1 | txn 999 | x
box d 3.8,0.2,3.6 dn2id | tree: name → number | v
box e 3.8,1.7,3.6 id2entry | number → entry | b
box i 8.4,0.2,3.5 Index mail | value → numbers | g
box r 8.4,1.7,3.5 Reader table | | x
note n 0,3.3,11.9 slapd stores the whole directory in one file, data.mdb. There's no log and no cache of its own. How can that be safe and fast? | | x
# Search by mail | The index gives numbers, id2entry gives the entries.
i>e ID 5231 | g
e: 5231 → uid=ana, … | t
n: | t | | Without an index, slapd reads every entry. In the log: "mdb_equality_candidates: (mail) not indexed"
# No copying | The file is mapped into memory. A reader gets a pointer straight into it, and the operating system takes care of caching.
r: reader 1: txn 1000 | t
n: | t | | No malloc, no memcpy, no lock. Hence slapd needs no cache settings with this backend
# Writing | Changed pages are written as copies in a new place. Only one may write at a time.
e: old page + new page | g
n: | g | | Readers never wait for writers, and the other way round. But two writers wait for each other: LDAP is for reading
# Commit | First the pages, then one meta page: always the older one. The number of the transaction decides which.
>>> [f"txn {t}: meta page {t & 1}" for t in (999, 1000, 1001)]
~ ['txn 999: meta page 1', 'txn 1000: meta page 0', 'txn 1001: meta page 1']
b: txn 1001 | t
a: txn 1000, still valid | x
n: | t | | If the power fails, the other meta page still counts. At start-up, the higher valid number wins. No repair, no replaying of a log
# Free pages | Old pages are used again, but not as long as a reader may still need them.
r: reader 1: txn 1000, for 3 hours | r
n: | r | | A backup that hangs, and the file grows with each change. So end long searches, and look at the readers with mdb_stat -r
# The limit | <code>maxsize</code> is the largest size the file may reach. It's only reserved, not used.
e: MDB_MAP_FULL | r
n: | r | | Then every write fails: "other (e.g., implementation specific) error (80)". Choose maxsize generously, several times what you need
$ mdb_stat -e -r /var/lib/ldap
$ slapcat -n 1 -l backup.ldif
`));
ask("found","During a passkey login, which value stops a login page on another domain?",["The counter","The hash of the domain (rpIdHash) and the origin, both covered by the signature","The length of the key","The CBOR format"],1,"The device only signs for the domain that the browser really sees. On a wrong domain, there's no matching key at all.");
ask("dir","An OpenLDAP server suddenly refuses all changes, but searches work. What's the likely cause?",["A wrong password","The database has reached maxsize","DNS","Port 389 is closed"],1,"LMDB can't write any more when the map is full. Reading still works.");
terms("ldap",`LMDB: The database under OpenLDAP: one B+ tree file, mapped into memory.
CBOR: A compact binary form of JSON. Passkeys use it for the public key.
Authenticator data: What a passkey device signs: domain hash, flags, counter.`);
