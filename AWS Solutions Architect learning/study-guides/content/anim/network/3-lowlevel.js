// Sources: RFC 8446 section 7.1, test values from RFC 8448 section 3
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("certs",anim("=The key schedule of TLS 1.3, calculated","HKDF, handshake secret, traffic keys",`
box e 0,0.2,3.4 Early secret | from: 0 or PSK | x
box h 4.2,0.2,3.4 Handshake secret | from: ECDHE | x
box m 8.4,0.2,3.5 Master secret | from: 0 | x
box a 4.2,1.8,3.4 Handshake keys | certificate, Finished | x
box b 8.4,1.8,3.5 Application keys | your data | x
box x 0,1.8,3.4 ECDHE result | 32 bytes, both sides | b
note n 0,3.4,11.9 Browser and server have a shared secret after one message each. But a connection needs at least four keys. Where do they come from? | | x
# Two tools | <b>Extract</b> mixes a secret in and gives 32 even bytes. <b>Expand</b> makes any number of keys from it, each with a label.
>>> import hashlib, hmac
>>> H = lambda b: hashlib.sha256(b).digest()
>>> extract = lambda salt, secret: hmac.new(salt, secret, hashlib.sha256).digest()
>>> def expand(secret, label, context, size=32):
...     name = b"tls13 " + label
...     info = size.to_bytes(2, "big") + bytes([len(name)]) + name + bytes([len(context)]) + context
...     return hmac.new(secret, info + bytes([1]), hashlib.sha256).digest()[:size]
n: | b | | Both are only HMAC-SHA-256. For up to 32 bytes, one round is enough
# Step 1: early secret | Without an earlier connection, 32 zero bytes are used. The step isn't left out.
>>> early = extract(bytes(32), bytes(32))
>>> early.hex()[:16]
~ '33ad0a1c607ec03b'
e: 33 ad 0a 1c … | t
n: | t | | The values are those of RFC 8448, a recorded real handshake. So you can compare every single step
# Step 2: handshake secret | Now the result of the key exchange comes in. An eavesdropper doesn't have it.
>>> ecdhe = bytes.fromhex("8bd4054fb55b9d63fdfbacf9f04b9f0d35e6d63f537563efd46272900f89492d")
>>> handshake = extract(expand(early, b"derived", H(b"")), ecdhe)
>>> handshake.hex()[:16]
~ '1dc826e93606aa6f'
e>h derived | t
x>h | b
h: 1d c8 26 e9 … | t
n: | t | | The arrow to the right goes only one way: from the handshake secret, nobody can calculate back
# Step 3: keys for each direction | The context is the hash of all messages up to now: ClientHello and ServerHello.
>>> transcript = bytes.fromhex("860c06edc07858ee8e78f0e7428c58edd6b43f2ca3e6e95f02ed063cf0e1cad8")
>>> client, server = expand(handshake, b"c hs traffic", transcript), expand(handshake, b"s hs traffic", transcript)
>>> client.hex()[:16], server.hex()[:16]
~ ('b3eddb126e067f35', 'b67b7d690cc16c4e')
h>a | v
a: client and server secret | v
n: | v | | If somebody has changed even one bit of the Hello messages, both sides get different keys, and nothing can be read
# Step 4: the real key | From each secret: a key of 16 bytes for AES-128, and 12 bytes as a starting value (IV).
>>> expand(server, b"key", b"", 16).hex(), expand(server, b"iv", b"", 12).hex()
~ ('3fce516009c21727d0f2e4e86ee403bc', '5d313eb2671276ee13000b30')
a: AES key + IV | t
n: | t | | For each record, the IV is combined with its number (XOR). So the same key never encrypts twice in the same way
# Step 5: keys for the data | Once more, with 32 zero bytes. The context now also contains the certificate and the server's Finished.
h>m derived | t
m>b | t
b: client and server key | t
n: | g | | A "resumption" secret is made here, too. With it, the next connection starts at the early secret, and doesn't need a certificate
# Look inside | With this variable, browsers write the secrets to a file, and Wireshark can decrypt your own connection.
$ SSLKEYLOGFILE=$HOME/keys.log curl -s https://example.com -o /dev/null
$ cut -d' ' -f1 $HOME/keys.log | sort | uniq
n: | r | | The names in the file are exactly these stages: CLIENT_HANDSHAKE_TRAFFIC_SECRET … Delete it afterwards: it opens the whole recording
`));
ask("sec","Why does TLS 1.3 mix the hash of all previous messages into the keys?",["To make it faster","If somebody has changed a message, both sides get different keys and the connection fails","To save memory","Because of the certificate"],1,"The transcript hash binds the keys to exactly this handshake.");
terms("sec",`HKDF: Makes several independent keys from one secret, with HMAC. Two steps: extract and expand.
Key schedule: The fixed order in which TLS 1.3 calculates all its keys.
Transcript hash: The hash of all handshake messages so far.`);
