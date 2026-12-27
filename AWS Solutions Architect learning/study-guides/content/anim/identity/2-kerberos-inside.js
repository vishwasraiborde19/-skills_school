// Kerberos from the inside. Sources: MIT krb5 1.22 release documentation (krb5_conf, ccache_def, keytab_def, rcache_def, file formats, princ_dns, realm_config, gssapi), k5-trace.h, RFC 4120, 4121, 4178, 4559, 8009, sssd-ad(5), sssd-krb5(5).
mod("kerberos","krb",{id:"krbconf",title:"Kerberos on Linux: krb5.conf, DNS and every call that kinit makes",short:"krb5.conf & kinit",blurb:"Where the library reads its settings, how a host name becomes a principal and a realm, how a KDC is found, and what goes over the wire.",
lede:"On Linux, there's no Kerberos service running in the background of a client. Every program loads the library <b>libkrb5</b>, and the library does the work: it reads <code>krb5.conf</code>, asks DNS, talks to the KDC and writes the ticket cache. This chapter follows it call by call.",
tags:["krb5.conf","libkrb5","SRV","canonicalization","pre-authentication","KRB5_TRACE"],
remember:["The library reads krb5.conf in each program. There's no client daemon to restart, but a running service has to be restarted.","The principal that's asked for comes from DNS canonicalization, the realm from [domain_realm] or a referral.","KRB5_TRACE shows every decision. Read it before you change anything."],
traps:["Setting <code>permitted_enctypes</code> by hand and forgetting it. The documentation warns: old values keep clients away from newer, stronger types.","Leaving <code>rdns = true</code> where reverse DNS belongs to somebody else. The client then asks for a ticket for the wrong host name."],
qc:[{q:"A client connects to login.corp.example, a CNAME for ssh-07.corp.example. dns_canonicalize_hostname and rdns have their default values. Which principal does it ask for?",o:["host/login.corp.example","The name that forward and reverse DNS lead to, normally host/ssh-07.corp.example","host/10.0.5.20","krbtgt/login"],a:1,e:"Both default to true: the client follows the CNAME, and then looks up the name of the address (PTR)."},{q:"What does a KDC normally answer to the first AS-REQ of kinit?",o:["A TGT","KDC_ERR_PREAUTH_REQUIRED, with the encryption type and salt to use","The password hash","Nothing"],a:1,e:"The client can't know the salt beforehand. The error carries ETYPE-INFO2, and the second request contains the encrypted time."}]},`
libkrb5: The library that does all the Kerberos work inside each program.
krb5.conf: Its settings: default realm, where KDCs are, which host belongs to which realm.
Realm: The area of one KDC database, written in capitals: CORP.EXAMPLE.
Principal: A name in Kerberos: ana@REALM or HTTP/web.corp.example@REALM.
Canonicalization: Turning the name you typed into the official host name.
Referral: The KDC answers: "I don't have it, ask this other realm", with a ticket for it.
Pre-authentication: Proving that you know the key before the KDC gives you anything.
Salt: A text mixed into the password before the key is calculated.`,
{h:"Watch it happen"},
anim("=Where libkrb5 reads its configuration","KRB5_CONFIG, krb5.conf and includedir",`
box p 0,1.2,2.8 curl | loads libkrb5 | b
box e 4.2,0,3.2 KRB5_CONFIG | not set | x
box f 4.2,1.4,3.2 /etc/krb5.conf | [libdefaults] … | v
box d 4.2,2.8,3.2 /etc/krb5.conf.d | crypto-policy, site.conf | v
box r 9,1.4,2.9 Profile in memory | | x
note n 0,4.2,11.9 curl wants to log in to https://web.corp.example. It asks no daemon: everything happens inside its own process | | x
# krb5_init_context() | The first call in every program. An environment variable comes first: <code>KRB5_CONFIG</code> can name several files, separated by colons.
p>e | b
e: not set: default path | x
# The main file | Without the variable, it's <code>/etc/krb5.conf</code>. All files that exist are read.
n: | x | | [libdefaults]* with a star makes the section final: the same section further down is then ignored
p>f | b
f>r | v
r: default_realm, realms | t
$ grep -v '^#' /etc/krb5.conf
# includedir | Reads each file of a folder, since 1.17 in alphabetical order. Names may only contain letters, digits, - and _, or end in <code>.conf</code>.
f>d | v
d>r | v
r: + permitted_enctypes | t
n: | g | | A file called site.conf.bak or corp.example is silently left out. A classic hour of searching
# One file, a different world | For a test, you don't touch the system's file.
n: | t | | KRB5_CONFIG replaces the default path, so the folder krb5.conf.d isn't read either
e: /home/ana/test.conf | t
p>e | b
e>r | t
f: not read | x
$ KRB5_CONFIG=$HOME/test.conf KRB5_TRACE=/dev/stderr kinit ana@TEST.EXAMPLE
# What it doesn't do | The file is read when the context is created. A web server that's been running since Monday still has Monday's settings.
r: settings from Monday | r
n: | r | | So after a change: restart the service. A new kinit sees it at once
`),
anim("=From a host name to a principal","dns_canonicalize_hostname, rdns and [domain_realm]",`
box h 0,1.3,2.8 login.corp.example | what you typed | b
box a 4,0,3.6 Forward lookup | getaddrinfo() | v
box b 4,1.4,3.6 Reverse lookup | getnameinfo() | v
box m 4,2.8,3.6 [domain_realm] | host → realm | v
box s 8.8,1.3,3.1 Service principal | ? | x
note n 0,4.2,11.9 ssh login.corp.example. The KDC only knows host/ssh-07.corp.example. How does the client get there? | | x
# 1. Forward | <code>dns_canonicalize_hostname = true</code> is the default: look up the address and follow the CNAME.
h>a | b
a: ssh-07.corp.example, 10.0.5.7 | t
# 2. Reverse | <code>rdns = true</code> is also the default: which name does the PTR record of 10.0.5.7 have?
n: | x | | Only the first address is looked up. The result is always in lower case, without a dot at the end
a>b 10.0.5.7 | v
b: ssh-07.corp.example | t
b>s | t
s: host/ssh-07.corp.example | t
# 3. Which realm? | The host is looked up in <code>[domain_realm]</code>. ".corp.example" applies to everything below it, but <b>not</b> to the host corp.example itself.
s>m | b
m: .corp.example = CORP.EXAMPLE | t
m>s | t
s: …@CORP.EXAMPLE | t
n: | t | | Without a matching line, the client first asks its own KDC for a referral
# When the PTR is wrong | In the cloud, reverse DNS often gives ip-10-0-5-7.internal.
b: ip-10-0-5-7.internal | r
b>s | r
s: host/ip-10-0-5-7.internal | r
n: | r | | "Server not found in Kerberos database". The SPN is right, the client asked for another one
# The repair | <code>rdns = false</code>. Or, since 1.18, <code>dns_canonicalize_hostname = fallback</code>: first exactly the name typed, and DNS only if the KDC doesn't know it.
b: skipped | x
a>s | t
s: host/ssh-07.corp.example | t
$ kvno host/ssh-07.corp.example
n: | t | | kvno asks for a service ticket and shows its key version: the quickest test of a name
`),
anim("=How the client finds a KDC","[realms], URI and SRV records, UDP and TCP",`
box c 0,1.4,2.8 kinit | realm CORP.EXAMPLE | b
box k 4,0,3.6 [realms] in krb5.conf | kdc = … ? | v
box d 4,1.4,3.6 DNS server | URI, then SRV | v
box a 9,0.3,2.9 dc01 port 88 | | x
box b 9,2.1,2.9 dc02 port 88 | | x
note n 0,3.7,11.9 "Cannot find KDC for realm" means: the network may be fine, but this search found nothing | | x
# 1. Is it in the file? | <code>kdc = dc01.corp.example</code> under the realm wins. Then DNS isn't asked.
c>k | b
k: no kdc line | x
# 2. URI records | Since 1.15, <code>dns_uri_lookup</code> comes first: one question for <code>_kerberos.CORP.EXAMPLE</code>.
n: | x | | A URI record holds the transport as well: krb5srv:m:tcp:dc01.corp.example. One question instead of several
c>d URI? | b
d: no URI record | x
# 3. SRV records | The fallback, and what Active Directory provides.
c>d SRV? | b
d: dc01, dc02 | t
d>c | t
$ dig +short SRV _kerberos._udp.CORP.EXAMPLE
$ dig +short SRV _kerberos._tcp.CORP.EXAMPLE
n: | t | | Priority, weight, port, host. The realm name is used as a DNS name, so the two should match
# 4. UDP or TCP? | Small messages go by UDP first, those above <code>udp_preference_limit</code> (1,465 bytes) by TCP. If the first way fails, the other is tried.
c>a UDP | b
a: answer too big for UDP | g
a>c | g
c>a TCP | t
a: TGT | t
n: | g | | A user in many groups has a large PAC, so the ticket needs TCP. Open 88/tcp AND 88/udp
# 5. dc01 doesn't answer | The next one in the list is tried.
a: no answer | r
c/a | r
c>b | t
b: answers | t
n: | g | | Works, but every login is a few seconds slower. The trace shows which one was asked
`),
anim("=kinit, message by message","AS-REQ, PREAUTH_REQUIRED, ETYPE-INFO2, AS-REP",`
box u 0,0.2,3 kinit | password typed | b
box l 0,1.9,3 Keys in memory | none | x
box k 8.8,0.2,3.1 KDC | database: ana | v
box c 8.8,1.9,3.1 Ticket cache | empty | x
box w 4.2,1,3.2 On the wire | – | x
note n 0,3.5,11.9 The password never leaves the laptop. But what does? | | x
# AS-REQ number 1 | Name, realm, encryption types offered, a nonce. No proof yet, the trace says "Sending unauthenticated request".
u>k AS-REQ | b
w: in plain text: name, realm | b
# The error that's normal | <code>KDC_ERR_PREAUTH_REQUIRED</code> (25). With it comes <b>ETYPE-INFO2</b>: encryption type, salt, parameters.
k>u error 25 | g
w: salt, iterations, etype | g
n: | g | | In Wireshark, this looks like a fault. It's the first half of every login
# From the password to the key | string-to-key with the salt from the KDC. Now the long-term key of Ana is in memory.
l: client key K(ana) | t
n: | t | | The next chapter calculates it by hand
# AS-REQ number 2 | PA-ENC-TIMESTAMP: the time, encrypted with K(ana) and key usage 1.
l>k encrypted time | t
w: encrypted timestamp | t
k: decrypts: 2 s off, fine | t
n: | t | | More than clockskew (300 s) off: KRB_AP_ERR_SKEW (37). Can't decrypt: PREAUTH_FAILED (24)
# AS-REP | Two encrypted parts: the TGT with the krbtgt key (usage 2), and the session key with K(ana) (usage 3).
n: | v | | The client can't open the TGT. It only stores it, and shows it to the KDC later
k>u AS-REP | t
w: TGT + {session key} | t
l: session key only | v
# Store it | TGT, session key and times go into the cache. The password and K(ana) are thrown away.
l>c | t
c: krbtgt/CORP.EXAMPLE | t
u: finished | x
n: | t | | From here on, only the session key is needed. That's why the cache is as valuable as a password, for 10 hours
`),
anim("=Reading a KRB5_TRACE log","The wording comes from the library's source (k5-trace.h)",`
box a 0,0.2,3.6 Client name | | x
box b 0,1.5,3.6 KDC found | | x
box c 0,2.8,3.6 Pre-authentication | | x
box d 6.2,0.2,3.6 Service ticket | | x
box e 6.2,1.5,3.6 Authenticator | | x
box f 6.2,2.8,3.6 On the server | | x
note n 0,4.2,11.9 "It doesn't work" becomes one of six places. Read the trace from the top, and stop at the first station that's missing | | x
# Station 1 | Whom does the library believe you are?
$ KRB5_TRACE=/dev/stderr kinit ana@CORP.EXAMPLE
~ Getting initial credentials for ana@CORP.EXAMPLE
a: principal and realm right? | t
# Station 2 | Was a KDC found, and did it answer?
n: | x | | Several addresses in a row without an answer: every login is slow, though it works in the end
~ Resolving hostname dc01.corp.example
~ Sending initial UDP request to …
~ Received answer (… bytes) from …
b: no answer = network or DNS | t
# Station 3 | Which salt and type did the KDC choose?
n: | x | | A salt with the wrong realm or an old account name explains a wrong key, even with the right password
~ Received error from KDC: …/Additional pre-authentication required
~ Selected etype info: etype aes256-cts, salt "CORP.EXAMPLEana", params …
~ AS key obtained for encrypted timestamp: …
c: salt as expected? | t
# Station 4 | Now a service. The name behind "Requesting tickets for" is the one that must exist on the KDC.
n: | r | | The KDC did answer. So the network is fine, and the name is wrong
$ KRB5_TRACE=/dev/stderr curl --negotiate -u : https://web.corp.example/
~ Getting credentials ana@CORP.EXAMPLE -> HTTP/web.corp.example@CORP.EXAMPLE using ccache …
~ Requesting tickets for HTTP/web.corp.example@CORP.EXAMPLE, referrals on
~ TGS request result: …/Server not found in Kerberos database
d: wrong SPN or DNS | r
# Station 5 | The ticket is there. The library builds the proof for this one connection.
n: | t | | If the trace ends here, the client has done everything right. Go on at the server
~ Creating authenticator for …, seqnum …, subkey …, session key …
d: ticket received | t
e: sent to the service | t
# Station 6 | The rest is in the trace of the <b>server</b>. Set the variable in its unit file.
~ Failed to decrypt AP-REQ ticket: …
f: wrong key in the keytab | r
n: | t | | … stands for values that differ on your system. Programs with setuid ignore KRB5_TRACE
`),
code("/etc/krb5.conf, line by line","ini",`includedir /etc/krb5.conf.d/              # must stand at the very beginning of a line

[libdefaults]
    default_realm = CORP.EXAMPLE            # added to names without a realm
    dns_lookup_kdc = true                   # find KDCs by SRV if [realms] has none
    dns_lookup_realm = false                # default: don't trust DNS (TXT) for host -> realm
    rdns = false                            # don't ask PTR records. Default: true
    dns_canonicalize_hostname = fallback    # since 1.18: first the name as typed
    ticket_lifetime = 10h                   # what kinit asks for. Default 1 day, the KDC may give less
    renew_lifetime = 7d                     # default 0: not renewable
    forwardable = true                      # default false
    default_ccache_name = KEYRING:persistent:%{uid}

[realms]
    CORP.EXAMPLE = {
        kdc = dc01.corp.example             # leave both out, and DNS decides
        kdc = dc02.corp.example
        admin_server = dc01.corp.example    # needed for kadmin (MIT KDC)
        auth_to_local = RULE:[1:$1@$0](.*@PARTNER[.]EXAMPLE)s/@.*//
        auth_to_local = DEFAULT             # ana@CORP.EXAMPLE -> Linux user ana
    }

[domain_realm]
    .corp.example = CORP.EXAMPLE            # all hosts below corp.example
    corp.example = CORP.EXAMPLE             # the host corp.example itself

[capaths]
    CORP.EXAMPLE = {
        PARTNER.EXAMPLE = .                 # . = the two realms trust each other directly
    }`,"The comments are for reading only. In a real file, # is a comment only at the start of a line, so put each one on a line of its own."),
table(["Setting","Default (MIT 1.22)","What it decides"],["clockskew","300 seconds","How far clocks may differ, and how long the replay cache has to remember"],["kdc_timesync","1","The client remembers its offset to the KDC in the cache header and corrects for it"],["dns_uri_lookup","true","Ask for URI records before SRV"],["permitted_enctypes","AES-SHA1, AES-SHA2, then older ones","Leave it alone, or it'll be out of date one day"],["allow_weak_crypto / allow_rc4","false","Weak types are filtered out, RC4 session keys not issued by the KDC"],["ignore_acceptor_hostname","false","true: a service accepts every matching key in its keytab, whatever its own host name"],["udp_preference_limit","1,465 bytes","Above this size, TCP is tried first"]),
table(["Error","Which station failed","First command"],["Cannot find KDC for realm","KDC search","<code>dig SRV _kerberos._udp.REALM</code>"],["Client not found in Kerberos database (6)","Wrong client name or realm","<code>klist</code>, default_realm"],["Server not found in Kerberos database (7)","SPN missing, or DNS turned the name into another one","<code>kvno HTTP/host</code> with KRB5_TRACE"],["Preauthentication failed (24)","Password, or a keytab with an old key","<code>kinit -kt file principal</code>"],["Clock skew too great (37)","Time","<code>chronyc tracking</code>"],["KDC has no support for encryption type (14)","No type in common","<code>klist -e</code>, account's encryption types"]));
ask("krb","A client asks for HTTP/ip-10-0-5-7.internal, although you typed web.corp.example. Which setting do you look at?",["ticket_lifetime","rdns","forwardable","clockskew"],1,"rdns is true by default, and the reverse record gives the cloud's internal name. Set rdns = false.");
ask("krb","A file /etc/krb5.conf.d/corp.example is ignored. Why?",["Too large","includedir only reads names made of letters, digits, - and _, or ending in .conf","It needs a reboot","Folders aren't supported"],1,"The dot makes the name invalid. Call it corp.conf.");
ask("krb","In a packet capture, every login begins with KDC_ERR_PREAUTH_REQUIRED. What do you do?",["Reset all passwords","Nothing: it's how the client learns salt and encryption type","Open port 749","Switch off pre-authentication"],1,"Switching it off would even be dangerous: anybody could then get material to crack offline (AS-REP roasting).");

mod("krbconf","krb",{id:"krbcache",title:"Inside the ticket cache and the keytab, byte by byte",short:"Cache & keytab",blurb:"File formats, cache types, key derivation, key versions, the service's side, SPNEGO, the replay cache and machine passwords.",
lede:"Two small files decide about most Kerberos faults on Linux. The <b>credential cache</b> belongs to a client and holds tickets for hours. The <b>keytab</b> belongs to a service and holds keys until they're changed. Here you build both by hand, byte by byte, following the format in the MIT documentation.",
tags:["ccache","keytab","kvno","string-to-key","KEYRING / KCM","SPNEGO","replay cache","SSSD"],
remember:["Cache = tickets plus session keys, for hours. Keytab = long-term keys, until somebody changes them. Both are secrets.","A service picks its key by principal, kvno and encryption type. If one of the three doesn't match, it can't decrypt.","For jobs without a person: a client keytab, not a copied cache."],
traps:["Creating a new keytab with <code>ktpass</code> or <code>ktadd</code>: it usually sets a new key, so all older keytabs of this account stop working.","Copying a cache in /tmp from one user to another. It works, and that's exactly the problem."],
qc:[{q:"After a password change of the service account, clients with old tickets get errors, new logins work. What was forgotten?",o:["The keytab must also keep the previous key version until old tickets have expired","DNS","The realm","Port 88"],a:0,e:"Tickets issued before the change are encrypted with kvno 3. If the keytab only has kvno 4, the service can't open them."},{q:"Which cache survives a logout, but isn't a file?",o:["FILE:/tmp/krb5cc_1000","MEMORY:","KEYRING:persistent:1000","DIR:"],a:2,e:"The persistent keyring stays in the kernel until the tickets have expired."}]},`
Credential cache: Where a client keeps its tickets and session keys. Short: ccache.
Keytab: A file with the long-term keys of a service.
kvno: Key version number. Goes up by one with each key change.
Session key: A temporary key for one client and one service.
String-to-key: The calculation that turns a password into a key.
Authenticator: Time and name, encrypted with the session key. New for every connection.
Replay cache: The service's list of authenticators it has already seen.
SPNEGO: The envelope in which browser and web server agree on Kerberos.`,
{h:"Watch it happen"},
anim("=The credential cache file, byte by byte","FILE format, version 4",`
box h 0,0.2,2.6 Header | | x
box p 3,0.2,2.8 Default principal | | x
box t 6.2,0.2,2.8 Credential 1 | | x
box s 9.3,0.2,2.6 Credential 2 | | x
box f 0,2,11.9 /tmp/krb5cc_1000 | written by kinit, mode 0600 | b
note n 0,3.5,11.9 No magic and no encryption: a list of tickets, one after the other, until the file ends | | x
# Two bytes for the version | The first byte is always 5, the second is the version. Version 4 stores all numbers with the highest byte first.
>>> from struct import pack, unpack_from
>>> data = lambda b: pack(">I", len(b)) + b
>>> version = bytes([5, 4])
# The header | Only one field is defined: tag 1, 8 bytes, the clock offset to the KDC in seconds and microseconds.
>>> offset = pack(">HHii", 1, 8, -2, 0)
>>> header = pack(">H", len(offset)) + offset
>>> (version + header).hex(" ")
~ '05 04 00 0c 00 01 00 08 ff ff ff fe 00 00 00 00'
f>h | b
h: bytes 0 to 15: 05 04 … | t
n: | t | | That's how a laptop with a slightly wrong clock can still log in (kdc_timesync)
# Whose cache is it? | Name type, number of parts, realm, the parts. Each with a length of 32 bits in front.
n: | t | | No total length in front: to find the first credential, a program has to read the name part by part
>>> def principal(realm, *parts):
...     return pack(">II", 1, len(parts)) + data(realm) + b"".join(map(data, parts))
>>> ana = principal(b"CORP.EXAMPLE", b"ana")
>>> len(ana), ana[8:24]
~ (31, b'\\x00\\x00\\x00\\x0cCORP.EXAMPLE')
f>p | b
p: bytes 16 to 46: ana | t
# A credential | Client, server, session key, four times, flags, addresses, ticket. In this order, without a total length.
>>> def credential(server, key, start, end, renew, flags, ticket):
...     return (ana + server + pack(">H", 18) + data(key) + pack(">IIII", start, start, end, renew)
...             + bytes([0]) + pack(">I", flags) + pack(">II", 0, 0) + data(ticket) + data(b""))
>>> tgt = credential(principal(b"CORP.EXAMPLE", b"krbtgt", b"CORP.EXAMPLE"), bytes(32), 1000, 37000, 605800, 0x40E10000, bytes(1400))
>>> len(tgt)
~ 1556
f>t | t
t: from byte 47: krbtgt | t
f>s | t
s: from byte 1,603: cifs | t
n: | r | | The session key is in there in plain text. Whoever can read the file IS Ana, until the ticket ends
# Flags are bits | <code>klist -f</code> shows them as letters.
n: | t | | No F? Then the ticket can't be passed on by ssh. No R? Then kinit -R won't work
>>> names = {0x40000000: "F forwardable", 0x00800000: "R renewable", 0x00400000: "I initial", 0x00200000: "A pre-authenticated", 0x00040000: "O ok as delegate"}
>>> [name for bit, name in names.items() if 0x40E10000 & bit]
~ ['F forwardable', 'R renewable', 'I initial', 'A pre-authenticated']
# Entries that aren't tickets | Realm <code>X-CACHECONF:</code>. The library notes there how you logged in (pa_type), whether the KDC can do FAST, or when to refresh.
s: X-CACHECONF: fast_avail | v
n: | v | | klist hides them, klist -C shows them. A program that copies caches must take them along
`),
anim("=FILE, DIR, KEYRING, KCM, MEMORY","Where a cache can live, and who can reach it",`
box p 0,1.4,2.8 kinit | which cache? | b
box a 4.4,0,3.4 FILE:/tmp/krb5cc_1000 | | x
box b 4.4,1.4,3.4 KEYRING:persistent:1000 | | x
box c 4.4,2.8,3.4 KCM: | | x
box r 9,1.4,2.9 Who can read it? | | x
note n 0,4.2,11.9 The same tickets, but very different answers to: does it survive a logout, a container, a root user? | | x
# How the name is chosen | First <code>KRB5CCNAME</code>, then <code>default_ccache_name</code> in krb5.conf, then the built-in default.
p: 1. environment variable | b
$ echo $KRB5CCNAME
$ klist
n: | b | | The first line of klist always names the cache. "It works for me, but not in cron" is usually a different one
# FILE | The simplest, and the built-in default: <code>FILE:/tmp/krb5cc_%{uid}</code>. One client per file.
n: | g | | One file holds one principal. A kinit for a second account overwrites the first
p>a | b
a: survives logout | g
a>r | g
r: user, root, every backup | g
# DIR | A folder with several caches, for people with accounts in two realms. The library picks by the service's realm.
n: | t | | The file named primary inside the folder says which cache is the current one. kswitch changes it
a: DIR: several identities | t
$ klist -l
$ kswitch -p ana@PARTNER.EXAMPLE
# KEYRING | In the kernel, Linux only. The persistent one outlives the logout, until the tickets expire.
p>b | t
b: no file, no backup | t
b>r | t
r: the user, and root | t
n: | r | | Containers without a user namespace of their own share the kernel's keyrings. In containers, use FILE on a tmpfs, or KCM with the socket mounted
# KCM | A daemon owns the tickets, programs ask it by a socket. MIT only has the client side: on Linux, SSSD provides the daemon.
n: | v | | Tickets are in the daemon, not in the program. Restarting an application doesn't lose them
p>c | v
c: sssd-kcm | t
c>r | t
r: checks the caller's uid | t
$ systemctl status sssd-kcm.socket
# MEMORY | Only in this one process, gone when it ends. Good for a service that logs in for a single task.
c: MEMORY: | t
r: only the process itself | t
n: | t | | On Windows it's LSA: tickets are kept by LSASS, and MIT programs reach them as MSLSA:
`),
anim("=From the password to the key","string-to-key for aes256-cts-hmac-sha384-192 (RFC 8009)",`
box w 0,0.3,2.6 Password | typed or random | b
box s 0,2,2.6 Salt | realm + name | b
box p 4,1.1,3.2 PBKDF2 | HMAC-SHA-384 | v
box k 8.6,1.1,3.2 Long-term key | 32 bytes | x
note n 0,3.7,11.9 kinit and the KDC never exchange the key. Both calculate it, and it has to be the same bit for bit | | x
# The salt | By default the realm and all parts of the name, without separators.
>>> import hashlib, hmac
>>> salt = "CORP.EXAMPLE" + "HTTP" + "web.corp.example"
>>> salt
~ 'CORP.EXAMPLEHTTPweb.corp.example'
s: CORP.EXAMPLEHTTPweb… | t
n: | g | | In Active Directory, a user's salt is realm + account name in the right case. The KDC always tells you the salt it uses
# 32,768 rounds | Slow on purpose. The older AES types take 4,096 rounds with SHA-1.
n: | v | | Whoever has captured a login must do these rounds for every guess. A random key of 32 bytes can't be guessed at all
>>> def string_to_key(password, salt):
...     t = hashlib.pbkdf2_hmac("sha384", password, b"aes256-cts-hmac-sha384-192" + bytes(1) + salt, 32768, 32)
...     return hmac.new(t, bytes([0, 0, 0, 1]) + b"kerberos" + bytes([0, 0, 0, 1, 0]), hashlib.sha384).digest()[:32]
w>p | b
s>p | b
p: 32,768 rounds | v
# Is it right? | RFC 8009 contains a test value. The calculation above has to give exactly this.
n: | t | | The same test values are used by the people who write Kerberos libraries
>>> test_salt = bytes.fromhex("10DF9DD783E5BC8ACEA1730E74355F61") + b"ATHENA.MIT.EDUraeburn"
>>> string_to_key(b"password", test_salt).hex() == "45bd806dbf6a833a9cffc1c94589a222367a79bc21c413718906e9f578a78467"
~ True
p>k | t
k: as in the RFC | t
# Rename the account | Same password, but the salt is a new one.
>>> old, new = (string_to_key(b"Spring-2026!", b"CORP.EXAMPLEHTTP" + host).hex()[:16] for host in (b"web.corp.example", b"www.corp.example"))
>>> old, new
~ ('aac2de75bfb599d7', 'e8f093735900de80')
s: …HTTPwww… | r
k: a completely different key | r
n: | r | | The old keytab is worthless, though nobody has touched the password
# One key, many purposes | The key itself never encrypts anything. For each <b>key usage</b> number, others are derived from it.
k: usage 1, 2, 3, 7, 11 … | v
n: | v | | 1 encrypted time, 2 ticket, 3 AS reply, 7 authenticator to the KDC, 11 authenticator to a service. So nothing can be cut out and used elsewhere
`),
anim("=The keytab file, byte by byte","Records, holes and key versions",`
box k 0,0.2,3.4 keytab of nginx | 05 02 | b
box a 4.4,0.2,3.4 Record 1 | | x
box b 8.5,0.2,3.4 Record 2 | | x
box t 0,2.1,3.4 Ticket from a client | kvno 3, aes256 | v
box r 4.4,2.1,7.5 nginx looks for | principal + kvno + encryption type | x
note n 0,3.7,11.9 A web server has nobody who types in a password. Its key is in a file | | x
# One record | Length, principal, time, key version, type, key. Lengths have only 16 bits here, unlike in the cache.
>>> from struct import pack, unpack
>>> text = lambda b: pack(">H", len(b)) + b
>>> def record(kvno, key, enctype=20):
...     name = pack(">H", 2) + text(b"CORP.EXAMPLE") + text(b"HTTP") + text(b"web.corp.example") + pack(">I", 1)
...     body = name + pack(">IBH", 1798329600, kvno % 256, enctype) + text(key) + pack(">I", kvno)
...     return pack(">i", len(body)) + body
>>> keytab = bytes([5, 2]) + record(3, bytes([3]) * 32)
>>> len(keytab), keytab[:8].hex(" ")
~ (95, '05 02 00 00 00 59 00 02')
k>a | t
a: bytes 2 to 94: kvno 3 | t
# The version is in there twice | Once with 8 bits, once at the end with 32. The long one counts, if it isn't 0.
>>> record(300, bytes(32))[-4:].hex(), 300 % 256
~ ('0000012c', 44)
n: | g | | Old programs only read the 8 bits. After 255 password changes, they look for the wrong version
# The key is changed | The account gets a new password: kvno 4. New tickets are encrypted with it.
>>> keytab += record(4, bytes([4]) * 32)
a>b | t
b: bytes 95 to 187: kvno 4 | t
t: kvno 3, issued at 8:00 | v
t>r | v
r: found kvno 3: old tickets still work | t
n: | t | | Both versions stay in the file for at least one ticket lifetime. Only then does the old one go
# Only the new one | Somebody replaced the file instead of adding to it.
a: missing | r
t>r | v
r: no key for kvno 3 | r
n: | r | | "Key version is not available". Only people who logged in before the change are affected, and tomorrow it's gone by itself
# Delete | A record isn't cut out. Its length becomes negative: a <b>hole</b>, filled with zeros, which a later record may use.
>>> unpack(">i", pack(">i", -89))[0]
~ -89
a: hole of 89 bytes | x
$ klist -kte /etc/krb5.keytab
$ kinit -kt /etc/krb5.keytab HTTP/web.corp.example
n: | t | | The second command is the best test: does the KDC accept the key in the file?
`),
anim("=What the service does with a ticket","AP-REQ: decrypt, compare, replay cache",`
box q 0,1.3,2.8 AP-REQ | ticket + authenticator | b
box k 3.8,0,3.4 Keytab | HTTP/web, kvno 4 | g
box t 3.8,1.3,3.4 Ticket | closed | x
box a 3.8,2.6,3.4 Authenticator | closed | x
box r 8.4,2.6,3.5 Replay cache | /var/tmp/krb5_33.rcache2 | v
box o 8.4,0.6,3.5 Result | | x
note n 0,4,11.9 No call to the KDC. The service decides alone, with one key and one small file | | x
# Which key? | Outside, the ticket shows in plain text: service name, encryption type, kvno. With them, the service looks into its keytab.
q>t | b
k>t kvno 4 | t
t: opens (usage 2) | t
# Inside the ticket | Client name, session key, times, flags, and from Active Directory the PAC with the groups.
t: ana, session key, until 18:55 | t
n: | t | | Doesn't open: KRB_AP_ERR_MODIFIED (41). Expired: KRB_AP_ERR_TKT_EXPIRED (32)
# The authenticator | It's opened with the session key from the ticket. So the sender really has that key, and hasn't just copied the ticket.
t>a session key | t
a: ana, 09:00:02.418 | t
n: | t | | The names must be the same (else 36), and the time may be 300 s off at most (else 37)
# Seen before? | 12 bytes of checksum and 4 bytes of time: 16 bytes per authenticator, in a hash table in a file.
a>r | v
>>> (16384 - 16) // 16, (49152 - 16384) // 16
~ (1023, 2048)
r: new: note it | t
n: | v | | A 16-byte random seed comes first, then tables of 1,023, 2,048, 4,096 … slots. Entries older than the clock skew are overwritten
# A second time | Mallory has recorded the packet, and sends it again.
n: | r | | Same 12 bytes and still within 300 seconds. After that, the time in the authenticator is too old anyway
q>a | r
a>r | r
r: already there | r
o: KRB_AP_ERR_REPEAT (34) | r
# All in order | If the client wants it, the service proves itself, too: AP-REP, the client's time encrypted with the session key.
o: Ana is logged in | t
o>q AP-REP | t
n: | g | | Two web servers with the same key each have a replay cache of their own. That's why TLS and channel binding are needed as well
`),
anim("=Kerberos in a browser: SPNEGO","401 Negotiate and what's inside the token",`
box b 0,1.2,2.8 Browser | has a TGT | b
box k 4.6,0,2.8 KDC | | v
box w 9,1.2,2.9 nginx | keytab HTTP/web | t
box t 0,2.6,11.9 Token | – | x
note n 0,4,11.9 Ana opens https://web.corp.example. No login page appears. What happens in between? | | x
# "Prove it" | The server names the scheme, nothing else.
b>w GET / | b
w>b 401 Negotiate | g
$ curl -sI https://web.corp.example/ | grep -i www-authenticate
~ WWW-Authenticate: Negotiate
# A ticket for HTTP | The browser asks for <code>HTTP/web.corp.example</code>. Always HTTP in capitals, also for https.
n: | b | | The name comes from the address bar, after DNS canonicalization if the browser does it. The port isn't part of it
b>k HTTP/web… | b
k>b ticket | t
# Pack it | GSS-API puts an AP-REQ into a frame, SPNEGO puts that into another one. In front stand object numbers (OIDs).
>>> def oid(text):
...     a, b, *rest = map(int, text.split("."))
...     out = [40 * a + b]
...     for n in rest:
...         part = [n % 128]
...         while n := n // 128: part.insert(0, n % 128 + 128)
...         out += part
...     return bytes([6, len(out), *out]).hex(" ")
>>> oid("1.3.6.1.5.5.2"), oid("1.2.840.113554.1.2.2")
~ ('06 06 2b 06 01 05 05 02', '06 09 2a 86 48 86 f7 12 01 02 02')
t: 60 82 … SPNEGO OID … Kerberos OID … 01 00 … AP-REQ | v
n: | v | | The first OID says SPNEGO, the second Kerberos 5. Then 01 00 for "here comes an AP-REQ" (RFC 4121)
# Kerberos or NTLM? | You see it from the first letters after "Negotiate".
>>> import base64
>>> base64.b64encode(bytes.fromhex("608206")).decode(), base64.b64encode(b"NTLMSSP" + bytes(1)).decode()[:8]
~ ('YIIG', 'TlRMTVNT')
b>w Negotiate YII… | t
w: 200, user ana | t
n: | t | | YII… = SPNEGO with Kerberos. TlRMTVNT… = the browser fell back to NTLM: look at SPN, DNS and the browser's list of trusted sites
# Too big | A user in 300 groups has a large PAC. As a header, the token goes beyond 8 KB.
t: 11 KB in one header | r
w: 400 Request Header Too Large | r
n: | r | | Only for a few people, mostly the ones with the longest service. nginx: large_client_header_buffers 4 32k
`),
anim("=The nightly job that fails after ten hours","Client keytab instead of a borrowed cache",`
box j 0,1.3,3 Backup job | at 02:00, user backup | b
box c 4.4,0.2,3.2 Ticket cache | from 16:00 | g
box k 4.4,2.4,3.2 Client keytab | – | x
box s 9,1.3,2.9 PostgreSQL | GSS login | t
box t 0,3.7,11.9 Ticket is still valid | 10 hours | t | 100
note n 0,5.1,11.9 On the day of the installation, somebody typed kinit. Everything worked | | x
# 16:00 to 01:59 | The job uses the ticket that the administrator fetched by hand.
j>c | b
c>s | t
t: 9 hours used | g | 10
# 02:00 | Ticket expired. The first run of the night fails.
t: expired | r | 0
c: expired at 02:00 | r
j>c | b
c/s | r
n: | r | | "Ticket expired" (32). In the morning, somebody types kinit again, and "it's working again"
# Renew? | <code>kinit -R</code> gives a new end time, but only while the ticket is still valid, and only until renew_till.
c: renewed until day 7 | g
t: at most 7 days | g | 60
$ klist
$ kinit -R
n: | g | | It moves the problem to the seventh night. An expired ticket can't be renewed
# The right way | The job gets an account of its own and a <b>client keytab</b>. GSS-API then fetches tickets by itself, and refreshes them before they end.
c: filled automatically | t
k: backup@CORP.EXAMPLE | t
k>c | t
c>s | t
t: renewed by the library | t | 100
$ export KRB5_CLIENT_KTNAME=/etc/backup/client.keytab
$ export KRB5CCNAME=FILE:/run/backup/krb5cc
$ psql "host=db01.corp.example dbname=shop gssencmode=prefer" -c 'select 1'
n: | t | | The library notes refresh_time in the cache. No cron job with kinit is needed
# Protect it | The file replaces a password. So: mode 0600, an account with few rights, and a new key every few months.
$ install -o backup -m 0600 client.keytab /etc/backup/client.keytab
n: | t | | KRB5_KTNAME is for a service that accepts logins, KRB5_CLIENT_KTNAME for one that logs in. Mixing them up costs an afternoon
`),
anim("=A Linux server in Active Directory","realmd, SSSD and the machine password",`
box u 0,0.2,2.8 ssh ana@web01 | | b
box p 0,2.2,2.8 PAM | pam_sss | b
box s 4.2,1.2,3 SSSD | | v
box d 9,0.2,2.9 dc01 | LDAP + KDC | v
box k 9,2.2,2.9 /etc/krb5.keytab | WEB01$ | x
note n 0,3.8,11.9 200 Linux servers, and nobody wants to create users on each one | | x
# Join | <code>realm join</code> creates the computer account WEB01$ in AD, stores its key in the system keytab, and writes sssd.conf.
$ realm join --user=admin-ana corp.example
s>d | v
d>k key | t
k: WEB01$, host/web01, kvno 2 | t
# Ana logs in | PAM asks SSSD, and SSSD does what kinit does: AS-REQ with her password.
n: | v | | SSSD also keeps a hash of the password if cache_credentials is on. Then she can log in while the DC is away
u>p | b
p>s | b
s>d AS-REQ | v
d>s TGT | t
# Is this KDC the real one? | A forged KDC could say yes to every password. So SSSD asks for a ticket for the machine itself, and opens it with the keytab (<code>krb5_validate</code>, on by default with AD).
s>k | t
k: opens: genuine KDC | t
n: | t | | Without this check, one false DNS answer would be enough to get in
# Who is she here? | Groups and numbers come from AD. From her SID, SSSD calculates the same uid on all 200 servers.
n: | t | | Slice of the domain + last part of the SID (RID). With ldap_id_mapping = false, SSSD takes uidNumber from AD
s>d groups? | v
s: uid 1104601104 | t
$ id ana@corp.example
$ sssctl user-checks ana@corp.example
# Every day | SSSD looks how old the machine password is. After <b>30 days</b> it changes it, and the keytab gets a new kvno.
s>d new password | v
d>k | t
k: kvno 3, and still kvno 2 | t
n: | t | | ad_maximum_machine_account_password_age, default 30 days. 0 switches it off
# The restored snapshot | A server is set back by three months. AD has kvno 5, the keytab only 2.
k: kvno 2 | r
s>d WEB01$ | r
d: wrong key | r
n: | r | | Nobody can log in any more. adcli testjoin shows it, a new realm join repairs it
`),
{h:"Byte map of a credential cache"},
table(["Offset","Bytes","Field","In the example above"],["0","2","Version","<code>05 04</code>"],["2","2","Header length","<code>00 0c</code> = 12"],["4","4","Tag 1, length 8","<code>00 01 00 08</code>"],["8","8","Clock offset","seconds, microseconds"],["16","8","Name type, number of parts","1, 1"],["24","16","Realm","<code>00 00 00 0c</code> + CORP.EXAMPLE"],["40","7","First part","<code>00 00 00 03</code> + ana"],["47","31","Credential 1: client","ana@CORP.EXAMPLE again"],["78","50","Server","krbtgt/CORP.EXAMPLE@CORP.EXAMPLE"],["128","2","Encryption type","<code>00 12</code> = 18, aes256-cts-hmac-sha1-96"],["130","36","<b>Session key</b>","length 32 + key, in plain text"],["166","16","Four times","authtime, starttime, endtime, renew_till"],["182","1","is_skey","0"],["183","4","Ticket flags","<code>40 e1 00 00</code>"],["187","8","Addresses, authdata","two counters, both 0"],["195","1,404","Ticket","length + 1,400 bytes, encrypted for the KDC"],["1,599","4","Second ticket","length 0"]),
{h:"Byte map of a keytab"},
table(["Offset","Bytes","Field","In the example above"],["0","2","Version","<code>05 02</code>"],["2","4","Record length","<code>00 00 00 59</code> = 89. Negative: a hole"],["6","2","Number of parts","2, without the realm"],["8","14","Realm","<code>00 0c</code> + CORP.EXAMPLE"],["22","6","First part","<code>00 04</code> + HTTP"],["28","18","Second part","<code>00 10</code> + web.corp.example"],["46","4","Name type","1"],["50","4","Time","when it was written"],["54","1","Key version, 8 bits","<code>03</code>"],["55","2","Encryption type","<code>00 14</code> = 20, aes256-cts-hmac-sha384-192"],["57","2","Key length","<code>00 20</code> = 32"],["59","32","<b>The long-term key</b>","in plain text"],["91","4","Key version, 32 bits","<code>00 00 00 03</code>"]),
table(["","Credential cache","Keytab"],["Belongs to","a client that's logged in","a service, or a job without a person"],["Contains","tickets and session keys","principal, kvno, type, <b>long-term key</b>"],["Valid","hours, at most until renew_till","until the account's key changes"],["Default","<code>FILE:/tmp/krb5cc_%{uid}</code>","<code>FILE:/etc/krb5.keytab</code>"],["Variable","<code>KRB5CCNAME</code>","<code>KRB5_KTNAME</code>, for clients <code>KRB5_CLIENT_KTNAME</code>"],["Show","<code>klist -ef</code>, <code>klist -l</code>","<code>klist -kte FILE</code>"],["If stolen","act as this person until the end time (pass the ticket)","act as the service, and forge tickets for it (silver ticket)"]),
table(["What the service answers","Number","What it means"],["KRB_AP_ERR_TKT_EXPIRED","32","The client's ticket has ended"],["KRB_AP_ERR_REPEAT","34","This authenticator has been seen before"],["KRB_AP_ERR_BADMATCH","36","Names in ticket and authenticator differ"],["KRB_AP_ERR_SKEW","37","Clocks more than 300 s apart"],["KRB_AP_ERR_MODIFIED","41","Can't be decrypted: wrong key, SPN on the wrong account"],["KRB_AP_ERR_BADKEYVER","44","The keytab doesn't have this kvno"]),
code("Create and check a keytab","bash",`# MIT KDC: ktadd sets a NEW random key, unless you add -norandkey (kadmin.local only)
kadmin -q 'ktadd -k /etc/nginx/http.keytab HTTP/web.corp.example'

# Active Directory, on a joined Linux server: adds the SPN and the keys
adcli update --add-service-principal=HTTP/web.corp.example

# From a known password. kvno and salt must match what the KDC has. -f asks the KDC for the salt
ktutil
ktutil:  add_entry -password -p HTTP/web.corp.example@CORP.EXAMPLE -k 4 -e aes256-cts-hmac-sha1-96 -f
ktutil:  write_kt /etc/nginx/http.keytab
ktutil:  quit

# Three tests, from the inside out
klist -kte /etc/nginx/http.keytab                             # principal, kvno, type
kinit -kt /etc/nginx/http.keytab HTTP/web.corp.example        # does the KDC accept the key?
kvno -k /etc/nginx/http.keytab HTTP/web.corp.example          # as a client: does the keytab open my ticket?`,"Not run here, because it needs a KDC. In Active Directory, the second test only works if the name is also the account's user principal name. Otherwise, take the account's own name."),
cards(["Protect it","red","Keytab: mode 0600, owned by the service's user","One account and one keytab per service, not one for all","On servers with many users: KEYRING or KCM instead of /tmp"],["Change keys without a break","teal","New key: kvno 4 is added to the keytab","Wait until all tickets with kvno 3 have expired","Only then remove kvno 3"],["Read on","blue","MIT krb5 documentation: File formats, krb5.conf","RFC 4120 (Kerberos), 4121 (GSS-API), 4559 (HTTP), 8009 (AES-SHA2)","man sssd-ad, sssd-krb5"]));
ask("krb","Two web servers share a keytab. After an account password change, only one got the new file. What do users see?",["Nothing","Every other request fails, depending on the server the balancer chooses","All tickets are deleted","The KDC stops"],1,"New tickets carry the new kvno. The server with the old keytab has no key for it.");
ask("krb","A nightly job should log in with Kerberos without a person. What's the cleanest solution?",["Copy the administrator's cache","A client keytab for an account of its own","A ticket lifetime of a year","The password in the crontab"],1,"GSS-API fetches tickets from the client keytab and refreshes them before they end.");
ask("krb","The Authorization header begins with \"Negotiate TlRMTVNT\". What does that tell you?",["Kerberos works","The browser fell back to NTLM","The certificate is wrong","The token is encrypted twice"],1,"TlRMTVNT is base64 for NTLMS…. With Kerberos, it would begin with YII.");
ask("krb","Why does SSSD ask for a ticket for its own machine after a user's login?",["To save time","To be sure that the KDC is genuine","To renew the TGT","To find the groups"],1,"Only the real KDC knows the machine's key. A forged one can't make a ticket that the keytab opens.");
