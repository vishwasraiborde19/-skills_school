// ===== INTERMEDIATE =====
into("ldap",
anim("An address from the inside out","The tree and the DN",`
box r 4.4,0,3 dc=acme, dc=example | | v
box p 1.2,1.2,3 ou=People | | b
box g 7.6,1.2,3 ou=Groups | | b
box a 0,2.4,2.6 uid=ana | | x
box b 3,2.4,2.6 uid=ben | | x
box s 7.8,2.4,2.6 cn=sales | | x
note n 0,3.9,11.8 A directory is a telephone book in the shape of a tree. It's read a lot and written little | | x
# From the top | The trunk is the company's name, taken from its internet address.
r>p | b
&r>g | b
n: | b | | dc = domain component, ou = organizational unit
# The leaves | Each entry has a name that's unique on its branch.
p>a | t
&p>b | t
&g>s | t
a: ana | t
b: ben | t
s: sales | t
n: | t | | uid = user name, cn = common name
# The full address | From the leaf to the trunk. So the other way round from a folder path.
!a
!p
!r
>>> dn = "uid=ana,ou=People,dc=acme,dc=example"
>>> "/".join(x.split("=")[1] for x in reversed(dn.split(",")))
~ 'example/acme/People/ana'
n: | t | | Like a letter: first the name, then the street, then the town. DN = distinguished name
# What's in the entry? | Attributes. Some may appear several times.
a: mail, phone, memberOf | t
$ ldapsearch -LLL -H ldaps://ldap.acme.example -D "uid=ana,ou=People,dc=acme,dc=example" -W -b "dc=acme,dc=example" "(uid=ana)" mail telephoneNumber
n: | t | | What an entry may and must have is laid down in the schema
# Ana moves | From "People" to "People/Lisbon"? Then her address changes!
a: new address | r
n: | r | | So never store the DN as an identity. There's an unchanging number: entryUUID, or objectGUID in Active Directory
`),
anim("Where to search, and for what?","Base, scope and filter",`
box q 0,1.2,3.4 Question | | b
box b 5,0,3 Base | dc=acme | x
box p 5,1.2,3 ou=People | | x
box a 5,2.4,3 ana, ben, cleo | | x
box r 9.6,1.2,2.2 Hits | | x
note n 0,3.9,11.8 A search has three parts: from where, how deep, and for what | | x
# How deep? | Only the point itself, one level, or everything below it.
q: from dc=acme, everything below | b
b: here | b
p: and here | b
a: and here | b
n: | b | | base, one, sub. The usual one is sub
# For what? | The filter. The sign comes first, then the parts.
q: (&(objectClass=person)(dept=sales)) | b
n: | b | | & = and, | = or, ! = not. It looks strange, but you read it from the inside out
# Rebuild it | A small directory in Python.
>>> people = [{"uid": "ana", "dept": "sales"}, {"uid": "ben", "dept": "it"}, {"uid": "cleo", "dept": "sales", "locked": "yes"}]
>>> eq = lambda k, v: lambda e: e.get(k) == v
>>> both = lambda *f: lambda e: all(x(e) for x in f)
>>> no = lambda f: lambda e: not f(e)
>>> [e["uid"] for e in people if both(eq("dept", "sales"), no(eq("locked", "yes")))(e)]
~ ['ana']
r: ana | t
n: | t | | As a filter: (&(dept=sales)(!(locked=yes)))
# Without an index | The server looks at every single entry.
r: 200,000 looked at | r
n: | r | | Just as with a database. The log then says "notes=U" or "not indexed"
# At most 1,000 | Many servers stop after 1,000 hits.
r: in pages of 500 | t
n: | t | | "Some people are missing!" is nearly always this limit. The solution: paged results
`),
anim("How an app checks a password","Search, then bind",`
box a 0,1.2,2.2 Ana | ana / s3cret | b
box w 3.8,1.2,2.8 App | | b
box l 9,1.2,2.8 Directory | | v
note n 0,2.9,11.8 Ana types "ana" and a password into an old program. How does the directory check it? | | x
# The app itself first | It logs in with a service account of its own, which may only read.
a>w | b
w>l bind: app account | b
l: hello app | t
n: | b | | In LDAP, logging in is called "bind"
# Find the address | The app only knows "ana". But the directory wants the full address.
w>l search (uid=ana) | b
l>w uid=ana,ou=People,… | t
n: | b | | Exactly one hit? Good. None or two: refuse
# Now as Ana | A second bind, with Ana's address and Ana's password.
w>l bind: ana + s3cret | b
l: right! Code 0 | t
l>w 0 | t
w: Ana is in | t
n: | t | | Wrong would be code 49. The app never gets the stored password, only yes or no
# The empty password | A trap that's been catching people for 25 years.
w>l bind: ana + "" | r
l: code 0! | r
n: | r | | No password means "anonymous" for LDAP, and that succeeds. So the app must refuse empty passwords itself
w: lets anyone in! | r
# And on the line? | A simple bind sends the password in clear text.
w: ldaps:// or StartTLS | t
n: | t | | New Active Directory installations on Windows Server 2025 demand signed or encrypted LDAP from the start
l: only encrypted | t
`),
anim("A star in the name field","LDAP injection",`
box a 0,1.2,3 Input | | b
box w 4.6,1.2,2.8 App | builds the filter | g
box l 9,1.2,2.8 Directory | | v
note n 0,2.9,11.8 The app puts what's been typed in straight into the filter. You know what's coming | | x
# Normal | One name, one hit.
>>> bad = lambda name: f"(&(uid={name})(active=yes))"
>>> print(bad("ana"))
~ (&(uid=ana)(active=yes))
a: ana | b
a>w | b
w>l | b
l: 1 hit | t
n: | t | | So far, so good
# A star | It stands for "anything".
a: * | r
>>> print(bad("*"))
~ (&(uid=*)(active=yes))
l: everybody | r
n: | r | | The app takes the first hit. Often, that's an administrator, because they were created first
# A bracket | Now the condition "active" is thrown out as well.
a: ana)(… | r
>>> print(bad("ana)(|(uid=*"))
~ (&(uid=ana)(|(uid=*)(active=yes))
w: different sense | r
n: | r | | The same mistake as with SQL: text has become an order
# Make it harmless | Five characters are written as a number.
>>> esc = lambda s: "".join(f"\\\\{ord(c):02x}" if c in "\\\\*()\\0" else c for c in s)
>>> print(bad(esc("*"))); print(bad(esc("ana)(|(uid=*")))
~ (&(uid=\\2a)(active=yes))
~ (&(uid=ana\\29\\28|\\28uid=\\2a)(active=yes))
w: escaped | t
l: no hit | t
n: | t | | Now it's looking for somebody who's really called "*"
a: the same two again | r
# In practice | Every library has a function for that. Use it, always.
w: escape_filter_chars() | t
n: | t | | Plus: allow only what a user name can look like. Letters, digits, point, hyphen
`));

into("ad",
anim("The laptop joins the company","Domain and domain controller",`
box l 0,1.2,2.6 New laptop | | b
box d 4.6,0.2,3 DNS | who's in charge? | b
box c 4.6,2.2,3 Domain controller | | v
box g 9.4,1.2,2.4 Rules | group policy | x
note n 0,3.7,11.8 Day one. The IT department enters the laptop into the domain acme.example | | x
# Who's in charge here? | The laptop asks DNS for a special entry.
l>d _ldap._tcp.dc._msdcs… | b
d>l dc1, dc2 | t
$ nslookup -type=SRV _ldap._tcp.dc._msdcs.acme.example
n: | b | | Without the right DNS, nothing works in Active Directory. The most frequent fault of all
# An account for the machine | Computers have user accounts, too. With a password of their own.
l>c join | b
c: + LAPTOP-7$ | t
l: has a password | t
n: | t | | 120 random characters, and it changes every 30 days by itself. The $ marks a machine
# Rules arrive | Lock the screen after 10 minutes, printer on the 2nd floor, updates at night.
c>l | t
g: applied | t
n: | t | | Group Policy. When starting up, when logging in, and then about every 90 minutes
# Ana logs in | On any laptop in the house.
l: Ana's desktop | t
l>c Ana | b
c: knows Ana | t
n: | t | | The laptop asks the controller, not itself. How that works: see "Kerberos"
# On the train | No controller within reach. Ana gets in anyway.
l/c
l: remembers the last logins | g
n: | g | | A locally stored check value. That's also why a locked account can still log in on a laptop without a network
`),
anim("May Ana open the folder?","SID, token and access list",`
box a 0,0,3.6 Ana's token | | b
box g 0,1.3,3.6 Groups | | b
box l 5.4,0,3.6 Folder's list | | v
box r 5.4,1.3,3.6 1 2 3 from top to bottom | | x
box e 10,0.6,1.8 Answer | | x
note n 0,2.8,11.8 Windows doesn't compare names, but numbers | | x
# When logging in | Ana gets a token. In it are her number and those of all her groups.
a: S-1-5-21-…-1104 | b
g: Users, Sales, Trainees | b
n: | b | | SID. If Ana marries and changes her name, the number stays
# The folder has a list | Who may do what? One line per entry.
l: 1 Deny Trainees 2 Allow Sales | v
n: | v | | DACL, with entries called ACE. Refusals come first
# Compare | Line by line, until it's clear.
>>> token = {"ana", "users", "sales", "trainees"}
>>> dacl = [("deny", "trainees", "write"), ("allow", "sales", "write"), ("allow", "users", "read")]
>>> def access(token, want):
...     for kind, who, what in dacl:
...         if who in token and what == want: return kind
...     return "deny (nothing fits)"
>>> [access(token, w) for w in ("read", "write", "delete")]
~ ['allow', 'deny', 'deny (nothing fits)']
r: read: yes, write: no | g
e: read only | g
n: | g | | Sales may write, but the "no" for trainees comes before it
# Taken out of a group | Ana isn't a trainee any more. But it still doesn't work!
g: old state | r
n: | r | | The token is made when logging in. Log out and in again, then it's right. Every helpdesk knows that sentence
# Do it properly | People into groups, groups onto folders. Never people onto folders.
l: groups only | t
n: | t | | And use refusals sparingly. Better not to allow it in the first place
g: fresh after login | t
r: read: yes, write: yes | t
e: both | t
`),
anim("Two books that have to say the same","Replication",`
box a 0,0.2,3.4 DC1 Lisbon | | b
box b 0,2.2,3.4 DC2 Berlin | | b
box u 5.4,1.2,2.6 Ana | | b
box p 9.4,1.2,2.4 Special tasks | | x
note n 0,3.7,11.8 Two controllers, a thousand kilometres apart. Both may write | | x
# A new phone number | Written in Lisbon.
u>a | b
a: 4711 | t
b: old | g
a>b after a while | t
b: 4711 | t
n: | t | | Within one site, seconds. Between sites, every 15 minutes to 3 hours, depending on the setting
# Changed at the same time | In both places. Which one wins?
>>> versions = [(3, "14:02", "dc1", "4711"), (3, "14:05", "dc2", "0815")]
>>> max(versions)[-1]
~ '0815'
a: 0815 | g
b: 0815 | g
n: | g | | First the higher version number, then the later time, then the controller's number. For each attribute separately
# But passwords? | Changed in Lisbon, logged in in Berlin. "Wrong password!"
u>b | r
b: don't know it yet | g
b>p ask | b
p: one is asked at once | t
n: | t | | Before refusing, DC2 asks the "PDC emulator". It always gets new passwords immediately
# Five tasks that only one may do | Otherwise there'd be the same number twice.
p: 5 roles (FSMO) | v
$ netdom query fsmo
n: | v | | Giving out numbers, changing the schema, adding domains, names between domains, and time and passwords
# Deleted by mistake | The deletion is also copied quickly and reliably.
a: Ana gone | r
b: Ana gone | r
n: | t | | The recycle bin for AD helps, if you've switched it on beforehand. It isn't on by itself
`),
anim("The echo in the corridor","NTLM and relaying",`
box a 0,1.2,2.6 Ana's laptop | | b
box m 4.6,1.2,2.8 Mallory | | r
box s 9.2,1.2,2.6 File server | | b
note n 0,2.9,11.8 The old login without tickets: "Prove it by solving this riddle!" | | x
# How it was meant | The server sends a random number. Ana's laptop works something out with the password hash.
a>s I'm Ana | b
s>a riddle 8841 | b
a>s solution | b
s: right | t
n: | t | | The password never goes over the line. Sounds good
# Somebody in between | Mallory has got Ana's laptop to turn to him. A false printer name is enough.
a>m I'm Ana | r
m>s I'm Ana | r
n: | r | | Mallory knows no password. He doesn't need to, either
# Pass on the riddle | He simply lets Ana solve it.
s>m riddle 5512 | r
m>a riddle 5512 | r
a>m solution | r
m>s solution | r
s: hello Ana! | r
n: | r | | NTLM relay. The laptop had no idea whom it was solving the riddle for
# Against it: signing | Every message is sealed with something that Mallory doesn't have.
s: demands signing | t
m/s
n: | t | | SMB signing, LDAP signing, channel binding. New Windows versions demand more and more of that
# Better still: away with it | With Kerberos, the ticket says whom it's for.
a: Kerberos only | t
s: NTLM off | t
n: | t | | Microsoft no longer develops NTLM. Version 1 is already gone from Windows 11 24H2 and Server 2025. First switch on logging: who still uses it?
`));

into("kerberos",
anim("One logon, then tickets","Kerberos on a Windows file server, exchange by exchange",`
box a 0,1.2,2.4 Ana's laptop | CORP\\ana | b
box k 4.2,0,3.4 KDC on dc01 | authentication service, port 88 | v
box t 4.2,2.4,3.4 KDC on dc01 | ticket-granting service, port 88 | v
box s 9.2,1.2,2.7 File server fs01 | SMB, port 445 | b
note n 0,3.9,11.8 Ana opens \\\\fs01\\finance. 200 servers in the domain, and her password goes to none of them | | x
# 08:55, Windows logon: AS-REQ, AS-REP | The laptop encrypts the time with a key made from her password. The KDC can check it, so the password itself never travels.
a>k AS-REQ | b
k>a TGT | t
a: has a TGT | t
n: | t | | The TGT (ticket-granting ticket) is encrypted with the key of the account krbtgt. Default lifetime in AD: 10 hours
# 09:10, the share is opened: TGS-REQ | The laptop shows the TGT and names the service it wants by its SPN.
a>t TGT + cifs/fs01 | b
t>a service ticket | t
a: TGT + ticket for fs01 | t
n: | t | | SPN = service principal name, here cifs/fs01.corp.example. If it's missing or registered twice, Windows falls back to NTLM or fails
$ setspn -Q cifs/fs01.corp.example
# To the file server: AP-REQ | The ticket travels inside the SMB session setup. fs01 opens it with its own computer account key.
a>s AP-REQ | t
s: reads user + groups | t
n: | t | | fs01 doesn't ask the domain controller who Ana is. Her group list (the PAC) is in the ticket, and the file permissions decide
# The next 50 files | The ticket is in the cache. The KDC isn't asked again.
a>s*4 | t
$ klist
n: | t | | klist shows every ticket with server name, encryption type and end time. It's the first command for any Kerberos fault
# What this means in an incident | Ana is disabled at 11:00, but her tickets live on.
k: Ana disabled | r
a>s | r
s: still lets her in | r
n: | r | | A service ticket stays valid until it ends, up to 10 hours. So also close her sessions on the servers. And after 5 minutes of clock difference, nobody gets in at all (KRB_AP_ERR_SKEW)
`),
anim("=Kerberos: who can decrypt which ticket","Who can open what?",`
box a 0,0.2,2.8 Ana's key | from the password | b
box k 4.4,0.2,3 KDC's key | krbtgt | v
box s 9,0.2,2.8 Server's key | from its password | g
box t 0,1.8,5.6 TGT | | x
box z 6.2,1.8,5.6 Ticket for the server | | x
note n 0,3.3,11.8 Three secrets, and everybody has only their own. Let's see who can read what | | x
# To begin with | Ana sends the time, encrypted with her key.
a: + 08:55 | b
a>k | b
k: can open it: it's Ana | t
n: | b | | Pre-authentication. The KDC knows all the keys. If the time comes out sensibly, it was the right password
# Two things back | One for Ana to read, one that she can only carry.
t: locked with krbtgt | v
k>t | v
n: | v | | The TGT is a box that only the KDC itself can open. Ana holds it in her hand and can't look inside
# For the file server | She hands the TGT over, and gets a new box.
t>z | v
z: locked with the server's key | g
n: | g | | In it: "This is Ana, these are her groups, valid until 18:55, and this is your session key"
# The server opens it | With its own key. If that works, it can only come from the KDC.
s>z | t
s: Ana, groups Users, Sales | t
n: | t | | It has never spoken to the KDC. (The groups are in the so-called PAC)
# And if somebody copies the box? | Ana also has to show that she knows the session key.
z: + time, sealed with the session key | t
n: | t | | The authenticator. The time in it may be off by 5 minutes at most. That's why wrong clocks break Kerberos
`),
anim("\"But the password's right!\"","Three classic faults",`
box a 0,1.2,2.6 Laptop | 09:07 | b
box k 4.6,1.2,2.8 KDC | 09:00 | v
box s 9.2,1.2,2.6 Web server | | b
note n 0,2.9,11.8 Three calls to the helpdesk, three different causes. All of them look the same to Ana | | x
# 1: the clock | Seven minutes difference.
a>k | r
k: KRB_AP_ERR_SKEW | r
>>> from datetime import datetime as d
>>> (d(2026, 5, 4, 9, 7) - d(2026, 5, 4, 9, 0)).seconds / 60 > 5
~ True
n: | r | | More than 5 minutes is refused. Otherwise somebody could use old recordings
# Set the clock | In the domain, all of them get the time from the controllers.
a: 09:00 | t
k: OK | t
n: | t | | w32tm /resync or chrony. With virtual machines, look at the host as well
# 2: the name | Ana opens https://intranet. But nobody's registered this name.
a>k ticket for HTTP/intranet | r
k: S_PRINCIPAL_UNKNOWN | r
n: | r | | The service principal name (SPN) says which account belongs to which address. It's missing here
$ setspn -S HTTP/intranet.acme.example acme\\svc-web
# 3: twice | Two accounts say: "HTTP/intranet, that's me!"
k: duplicate SPN | r
s: can't open the ticket | r
$ setspn -X
n: | r | | The KDC takes neither, or the wrong key. "setspn -X" finds duplicates. "-S" checks before entering
# With an IP address | https://10.0.0.5 instead of the name.
a>s NTLM | g
s: works, but with NTLM | g
n: | g | | No name, so no ticket. Windows quietly falls back to NTLM. So "it works" can mean: with the old procedure
`),
anim("On whose behalf?","Double hop and delegation",`
box a 0,1.2,2.4 Ana | | b
box w 4.2,1.2,2.8 Web server | | b
disk d 9,1.2,2.8 Database | | v
note n 0,2.9,11.8 Ana opens a report on the web server. It should fetch HER figures from the database | | x
# First hop | Ana's ticket is for the web server.
a>w ticket | t
w: it's Ana | t
n: | t | | That works perfectly
# Second hop | The web server has no ticket from Ana for the database.
w/d
d: anonymous? | r
n: | r | | "NT AUTHORITY\\ANONYMOUS LOGON". The famous double-hop problem
w: no ticket for it | g
# Then just give it everything? | "Trust this server for all services."
w: gets Ana's TGT | r
w>d | r
n: | r | | Unconstrained delegation. If the server's broken into, all its visitors are stolen. Even a visiting admin
d: open to everything | r
# Only for this database | The server may ask on Ana's behalf, but only for exactly this target.
w: may: only database | t
w>d as Ana | t
d: Ana's figures | t
n: | t | | Constrained delegation. With the resource-based variety, the DATABASE says who may knock on others' behalf
# Not for everyone | Administrators can be marked: never pass them on.
a: admin: not delegable | v
n: | v | | "Account is sensitive and cannot be delegated", or put them into the group Protected Users
w: can't pass admins on | t
`),
anim("=Kerberoasting and the golden ticket","Kerberoasting and the golden ticket",`
box m 0,1.2,2.6 Mallory | normal user | r
box k 4.6,0.2,2.8 KDC | | v
box s 4.6,2.2,2.8 Service svc-old | password from 2014 | g
box z 9.2,1.2,2.6 At home | | x
note n 0,3.7,11.8 Every user may ask for a ticket for every service. That's how it's meant to be | | x
# Ask politely | "One ticket for svc-old, please."
m>k | r
k>m | r
m: has a ticket | r
n: | r | | Quite legal, and nothing's been broken into. But the ticket is locked with the password of svc-old
# Guess at home | Is it this one? Or this one? Nobody's watching.
m>z | r
z: "Summer2014" fits | r
>>> round(1e9 * 86400 / 1e12), f"{62 ** 25 / 1e9 / 86400 / 365:.0e}"
~ (86, '2e+28')
n: | r | | A billion attempts a second: 86 trillion a day. Against 25 random characters: a 2 with 28 zeros, in years
# What helps | Passwords that no human being has thought up.
s: gMSA: 240 random bytes | t
z: hopeless | t
n: | t | | Managed service accounts change it themselves. And AES instead of RC4: since 2026, controllers have only been giving out AES tickets by default
# The very big one | Whoever has the key of krbtgt can issue any TGT themselves.
k: krbtgt stolen | r
m: "admin, for 10 years" | r
n: | r | | Golden ticket. For this, the attacker already had to be on a controller. So it's for coming back, not for getting in
# Afterwards | Change the password of krbtgt. Twice!
k: changed 2 × | t
m: worthless | x
n: | t | | Twice, because the previous one is still accepted as well. In between, wait until it's been copied everywhere
`));

into("saml",
anim("Two companies shake hands","Setting up trust",`
box s 0,1.2,3 HR program | service provider | b
box i 8.8,1.2,3 Our login server | identity provider | v
box m 4.4,0.1,3 Metadata | | x
box z 4.4,2.3,3 Certificate | | x
note n 0,3.9,11.8 An HR program on the internet. Our people are supposed to log in with OUR login | | x
# Exchange visiting cards | Each side gives the other a file.
i>m | v
m>s | v
s: knows our address | t
n: | t | | In it: name (entityID), addresses, certificate for checking
# And back | The other way round, too.
s>m | b
m>i | b
i: knows the program | t
n: | t | | Most important: the address to which answers may be sent (ACS URL). To no other one!
# The certificate | With it, the program can check that a pass really comes from us.
z: valid until 1 May 2027 | t
i>z | t
z>s | t
n: | t | | The secret part stays with us. Nobody has to call anybody afterwards
# A Saturday in May | The certificate has expired. Nobody can get in.
z: expired | r
s: all refused | r
n: | r | | The most frequent SAML outage in the world. Usually at the weekend, and the person who knew about it has left
# Do it better | An alarm 30 days before, and two certificates at the same time during the change.
z: old + new | t
s: accepts both | t
n: | t | | First the program learns the new one. Then we sign with it. Then the old one goes
`),
anim("Ana opens the HR program","The SAML login",`
box b 4.6,1.2,2.6 Ana's browser | | b
box s 0,1.2,2.8 HR program | | b
box i 9,1.2,2.8 Login server | | v
note n 0,2.9,11.8 Trust has been set up. Now Ana types in the address of the program | | x
# Who are you? | The program doesn't know Ana, and sends her on.
b>s | b
s>b request | b
b>i request | b
n: | b | | AuthnRequest: a small XML text, compressed, in the address. With a number of its own
# Log in | If she isn't already.
i: Ana, passkey | t
n: | t | | If she's already been in another program this morning, she doesn't notice anything here
# The pass | Signed: this is Ana, for this program, for five minutes, in answer to number 77.
i>b assertion | t
n: | t | | It comes in a hidden form that sends itself off. That's why there's a short flicker
# Hand it in | The browser passes it on.
b>s assertion | t
s: checks … | g
n: | g | | Ana could look at it and change it. The seal would then no longer be right
# In | The program sets its own cookie.
s: hello Ana | t
s>b cookie | t
n: | t | | From here on, SAML is over. The rest is an ordinary session of the program
`),
anim("Seven questions for a pass","Checking the assertion",`
box p 0,1.2,3.4 Pass | Ana | b
box c 5,1.2,2.8 Doorman | | v
box r 9.4,1.2,2.4 Result | | x
note n 0,2.9,11.8 The pass is there. Before the program believes it, it has to ask. If ONE is forgotten, there's a hole | | x
# Seven questions | Each one has its attack.
>>> import time
>>> now = 1_000_000
>>> def problems(a, me="https://hr.example", asked={"77"}, seen=set()):
...     return [text for bad, text in [
...         (not a["signed"], "seal wrong"), (a["issuer"] != "https://login.acme", "wrong issuer"),
...         (a["audience"] != me, "for another program"), (a["recipient"] != me + "/acs", "wrong address"),
...         (now < a["from"] or now >= a["until"], "too early or too late"),
...         (a["answers"] not in asked, "never asked"), (a["id"] in seen, "already used")] if bad]
>>> good = dict(signed=True, issuer="https://login.acme", audience="https://hr.example", recipient="https://hr.example/acs", until=now + 300, answers="77", id="x1") | {"from": now - 60}
>>> problems(good)
~ []
c: 7 × OK | t
r: in | t
n: | t | | An empty list: nothing to complain about
# A genuine pass for another program | From the canteen menu, sent to HR.
>>> problems(good | {"audience": "https://canteen.example"})
~ ['for another program']
p: for the canteen | r
r: no | r
n: | r | | Signature genuine, Ana genuine. But not for us! Audience is forgotten most often
c: 6 × OK, 1 × no | r
# Yesterday's pass | Fished out of a log file.
>>> problems(good | {"until": now - 80_000, "answers": "12"})
~ ['too early or too late', 'never asked']
p: from yesterday | r
n: | r | | So: short lifetimes, and each pass only once
c: 5 × OK, 2 × no | r
# Two passes in one | A genuine, sealed one, and beside it a forged one.
p: genuine + forged | r
c: checks one, reads the other | r
n: | r | | Signature wrapping. Only ever read from the piece whose seal you've checked
r: forged one gets in | r
# So please | Take a tried and tested library, and keep it up to date.
c: library | t
p: genuine | t
r: in | t
n: | t | | Nobody should write that themselves. Even good libraries have had holes here several times
`),
anim("Name, number or email?","Who is Ana for the program?",`
box i 0,1.2,2.8 Login server | | v
box p 4.4,1.2,3 In the pass | | x
box s 9,1.2,2.8 HR program | | b
note n 0,2.9,11.8 The pass says "this is …". But what should stand there? | | x
# The email address | Everybody knows it, everybody has one.
p: ana.silva@… | g
i>p | g
p>s | g
s: account ana.silva | t
n: | g | | The usual way. Works, until …
# Ana marries | And is now called ana.costa.
p: ana.costa@… | r
p>s | r
s: new, empty account! | r
n: | r | | All her holiday requests are "gone". They hang on the old account
# Worse still | Ana Silva leaves. A year later, another Ana Silva begins.
p: ana.silva@… | r
s: sees the old one's salary | r
n: | r | | The address was given out again. Now a stranger is inside somebody else's account
# A number that never changes | Ugly, but right.
p: 7f3a-…, persistent | t
p>s | t
s: account 7f3a | t
n: | t | | The email then comes along as a normal piece of information. For display, not for recognising
# Groups as well | "HR-Admins" may do more.
p: + groups: 340 of them! | r
n: | g | | Only send the ones this program needs. Otherwise the pass gets so large that servers refuse it
`));

into("oauth",
anim("A CI service wants your GitHub code","The problem that OAuth solves",`
box a 0,1.2,2.4 Ana | maintainer | b
box p 4.2,1.2,2.8 CI service | another company | b
box f 9,1.2,2.8 GitHub | 140 private repos | v
note n 0,2.9,11.8 A build service must read one repository, and write the build result next to each commit | | x
# With Ana's password or a full token | It works. It's also the way supply chain attacks begin.
a>p token of her own | r
p>f as Ana | r
f: may do everything Ana can | r
n: | r | | A classic token with the scope "repo" reads and writes all 140 repositories. If the CI service is broken into, all of them are lost
# What does it really need? | Write it down as rights, not as a person.
p: contents: read, statuses: write | g
n: | g | | Two rights, one repository. Everything else is only extra damage
# Ana agrees at GitHub, not at the CI service | GitHub shows its own page: which app, which rights, which repositories.
f>a allow? | v
a>f yes, 1 repo | t
n: | t | | Ana logs in only at github.com. The CI service sees neither her password nor her second factor
f: 1 repo released | v
# A token for this one job | Limited in rights, repositories and time.
f>p access token | t
p: token: 1 repo, 1 h | t
p>f | t
f: 2 rights, 1 repo | t
n: | t | | An installation token of a GitHub App ends after 1 hour. The service gets a new one for each build
# The CI service reports a break-in | Remove the app. Nobody has to change a password.
f: app removed | t
p: token worthless | x
n: | t | | It's happened: in January 2023, CircleCI asked all its customers to change every secret stored there. Short-lived tokens would have ended by themselves
`),
anim("The torn banknote","Code and PKCE",`
box a 0,1.2,2.8 App | | b
box b 4.4,1.2,3 Browser | | b
box s 9,1.2,2.8 Login server | | v
box m 4.4,2.4,3 Mallory | reads along | r
note n 0,3.9,11.8 The pick-up number travels through the browser. What if somebody snatches it? | | x
# Tear a banknote | The app invents a secret, and sends only its fingerprint.
>>> import hashlib, base64
>>> verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
>>> print(base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode())
~ E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
a: keeps the secret | t
a>b fingerprint | b
b>s fingerprint | b
s: remembers it | t
n: | t | | The example from the standard (RFC 7636). From the fingerprint, nobody can work out the secret
# Ana logs in | A number comes back.
s>b code 42 | t
b>a 42 | t
n: | t | | Valid for at most a few minutes, and only once
# Mallory has it too | From a log, or through a second app on the phone.
b>m 42 | r
m>s 42 | r
s: and the secret? | t
m: hasn't got it | r
n: | r | | The number alone is worth nothing. It's one half of a banknote
# The right app | Shows both halves.
a>s 42 + secret | t
s: fits the fingerprint | t
s>a tokens | t
a: has tokens | t
n: | t | | PKCE, spoken "pixy". For apps without a secret of their own it's a must, and recommended for all (RFC 9700, 2025)
# Two old ways that should no longer be used | Token straight into the address, and password to the app.
b: implicit: no longer | x
n: | g | | The first "should not", the second "must not" be used any more. OAuth 2.1 leaves both out (still a draft in December 2026)
`),
anim("Short key, long key","Access and refresh token",`
box a 0,1.2,2.6 App | | b
box s 9.2,0.2,2.6 Login server | | v
box f 9.2,2.2,2.6 Photos | | b
box m 4.6,2.2,2.8 Mallory | | r
note n 0,3.7,11.8 The key only works for 15 minutes. Does Ana have to log in again after that? | | x
# Two keys | A short one for working, a long one for fetching new ones.
s>a access 15 min + refresh A | t
a: access, refresh A | t
a>f access | t
n: | t | | The short one goes everywhere. The long one only ever to the login server
# Expired | The app fetches a new one, without disturbing Ana.
f: 401: expired | g
a>s refresh A | b
s>a access + refresh B | t
a: access, refresh B | t
n: | t | | A new long one comes along at the same time. The old one is now used up. (Rotation)
# Stolen | Mallory had copied refresh A.
m>s refresh A | r
s: A? Already used up! | r
n: | r | | So there are two people with the same key. One of them's a thief, and nobody knows which
# So all of them away | The whole family is locked. Both are out.
s: everything from A locked | t
a: Ana logs in again | g
m: out | x
n: | t | | Annoying once for Ana, but it's over for the thief
# Better still: tied to the device | The app proves with each request that it has a key of its own.
a: + device key | t
n: | t | | DPoP (RFC 9449) or mTLS. Then a stolen token is just a string of characters. More on that in "Login in your own app"
s: ties it to the key | t
f: token + proof | t
`),
anim("Where does the number go?","Redirect address and state",`
box a 0,1.2,2.6 Shop | | b
box s 9.2,1.2,2.6 Login server | | v
box m 4.6,2.4,2.8 Mallory | | r
box v 4.6,0,2.8 Ana's browser | | b
note n 0,3.9,11.8 The number is sent to an address. Who decides which one? | | x
# Mallory changes the address | "Please send it to shop.example.evil.com"
>>> allowed = "https://shop.example"
>>> [u.startswith(allowed) for u in ("https://shop.example/back", "https://shop.example.evil.com/back")]
~ [True, True]
v>s back = …evil.com | r
s>m number 42 | r
n: | r | | "Begins with" is fulfilled by both! That's a mistake that's been made again and again
# Exactly the same | Character by character, from a list.
s: only registered addresses | t
s/m
n: | t | | That's a "must" in the current rules (RFC 9700). No stars, no "begins with"
# The other way round | Mallory gives Ana HIS number.
m>v link with Mallory's number | r
v>a number 99 | r
a: Ana is logged in as Mallory | r
n: | r | | Sounds silly, but: now Ana stores her credit card in Mallory's account
# State | The shop gives something random along, and wants to see it again.
a>v state = k3… | t
v>a 99, state missing | r
a: refused | t
>>> import secrets; len(secrets.token_urlsafe(16)) >= 22
~ True
n: | t | | "I didn't start this login." With OpenID Connect, there's also the nonce in the pass
# So remember | Exact address, PKCE, state. All three, always.
s: exact | t
a: state + PKCE | t
n: | t | | A good library does all of that by itself. Look whether yours does
`),
anim("Without a browser, without a person","Machines and televisions",`
box j 0,0.2,2.8 Nightly job | | b
box t 0,2.2,2.8 Television | no keyboard | b
box s 8.8,1.2,3 Login server | | v
box a 4.4,2.2,2.8 Ana's phone | | x
note n 0,3.7,11.8 Not everything that needs a key has a person in front of it | | x
# The nightly job | It logs in as itself. There's no Ana there.
j>s who I am + proof | b
s>j access token | t
j: may read stock | t
n: | t | | Client credentials. As proof, better a signed pass or a certificate than a password in a file
# The television | It shows a short code.
t>s | b
s>t code WDJB-MJHT | t
t: "enter WDJB-MJHT" | t
n: | t | | And an address. Typing a password with a remote control: nobody wants that
# Ana takes her phone | Enters the code there and says yes.
a: enters the code | t
a>s | t
s>t token | t
t: logged in | t
n: | t | | The television has been asking every 5 seconds: "Now? Now?" That's the device code flow
# The same with bad intentions | "Team meeting! Please enter this code:"
a: code from a chat | r
a>s | r
s: token goes to Mallory | r
n: | r | | The page is genuine, the login is genuine, the MFA too. Only the code was Mallory's. Such campaigns have been running since August 2024
# So | Switch this way off if nobody needs it.
s: only for televisions | t
a: "I didn't start that" | t
n: | t | | Microsoft's advice: block it wherever possible. And for people: never enter a code that you haven't asked for yourself
`));

into("oidc",
anim("Two tokens, two letters","ID token and access token",`
box s 0,1.2,2.8 Login server | | v
box a 4.6,1.2,2.6 Shop | | b
box p 9.2,1.2,2.6 Calendar API | | b
note n 0,2.9,11.8 OAuth gives out keys. But the shop would like to know: WHO is that? | | x
# The mistake of the early days | "It's got a key for Ana's calendar. So it must be Ana."
s>a access token | r
a: "hello Ana"? | r
n: | r | | No! Any app that Ana has ever allowed anything has such a key as well
# A second token | OpenID Connect adds a pass. Addressed to the shop.
s>a ID token | t
a: Ana, for: shop | t
n: | t | | ID token: "Dear shop, this is Ana. She logged in at 9:10, with a passkey"
# The other one is for the calendar | The shop needn't be able to read it.
a>p access token | t
p: for me? Yes | t
n: | t | | Access token: "Dear calendar, the shop may read appointments." Two letters, two recipients
# Mixed up | The shop sends the ID token to the calendar.
a>p ID token | r
p: not for me | r
n: | r | | The recipient's in "aud". Whoever checks it notices the mix-up. A very frequent mistake
# In short | OAuth: the app may do something. OpenID Connect: the app knows who's there.
a: ID token: who | t
p: access token: what | t
n: | t | | When asking, one word makes the difference: scope=openid
`),
anim("Which key was it?","JWKS and changing keys",`
box s 0,1.2,3 Login server | signs with A | v
box j 4.6,1.2,2.8 Public list | A | b
box a 9,1.2,2.8 App | knows A | b
note n 0,2.9,11.8 The app checks passes with a public key. From where does it get it, and what if it changes? | | x
# The list | At a fixed address are all the public keys, each with a name.
a>j | b
j>a A | t
$ curl -s https://login.acme.example/.well-known/openid-configuration | jq -r .jwks_uri
n: | t | | The app remembers it for a few hours. So it needn't ask for each pass
# Which one? | The pass says in its head: "kid": "A".
s>a pass, kid A | t
a: A: seal is right | t
n: | t | | Several keys can be valid at the same time. Without a name, you'd have to try them all
# Simply change it? | From now on with B!
s: signs with B | r
s>a pass, kid B | r
a: B? Unknown! | r
n: | r | | The app's still got the old list in its head. All the logins fail, for hours
# In the right order | First publish B. Wait. Then sign with it. Wait. Then remove A.
j: A and B | t
j>a A, B | t
s: signs with B | t
a: knows A and B | t
n: | t | | The same trick as with passwords and certificates: for a while, both are valid
# And as a net | Unknown name? Then fetch the list again, but at most once a minute.
a: fetches again | t
n: | g | | Otherwise anybody can use invented names to make you bombard the login server
`),
anim("Read it, then believe it","Checking an ID token",`
box t 0,1.2,3.2 ID token | | b
box c 4.8,1.2,2.8 App | | v
box r 9.2,1.2,2.6 Result | | x
note n 0,2.9,11.8 The seal has been checked and is right. Are we finished? | | x
# Five more questions | From whom, for whom, until when, for which login, and is the procedure allowed?
>>> def check(c, me="shop", nonce="n-7", now=1000, leeway=60):
...     aud = c["aud"] if isinstance(c["aud"], list) else [c["aud"]]
...     if c["iss"] != "https://login.acme": return "wrong issuer"
...     if me not in aud: return "not for me"
...     if now > c["exp"] + leeway: return "expired"
...     if c.get("nonce") != nonce: return "wrong login"
...     return "hello " + c["sub"]
>>> ok = {"iss": "https://login.acme", "aud": "shop", "exp": 1300, "nonce": "n-7", "sub": "7f3a"}
>>> check(ok)
~ 'hello 7f3a'
t: all right | t
r: hello 7f3a | t
n: | t | | sub is the unchanging number. Not the email address!
# Four forgeries | Each one with a genuine seal.
>>> [check(ok | x) for x in ({"iss": "https://other"}, {"aud": "canteen"}, {"exp": 900}, {"nonce": "n-1"})]
~ ['wrong issuer', 'not for me', 'expired', 'wrong login']
t: genuine, but wrong | r
r: 4 × no | t
n: | r | | "The signature's right" only means: somebody whom you trust wrote this. Not that it's meant for you
# A minute's grace | Clocks are never exactly the same.
>>> check(ok | {"exp": 950}), check(ok | {"exp": 930})
~ ('hello 7f3a', 'expired')
c: ± 60 seconds | g
n: | g | | One minute, not one hour
t: just expired | g
r: 50 s: yes, 70 s: no | g
# How fresh is the login? | For a bank transfer: when did she really last prove herself?
t: auth_time, amr | v
c: "older than 5 min? Again!" | v
n: | v | | amr says how: "pwd", "hwk" … With prompt=login or max_age, the app can demand a new login
r: again, please | v
`),
anim("=Single logout, and why it's incomplete","The long way to the end",`
box a 0,1.2,2.2 Ana | | b
box s 3.8,1.2,2.8 Login server | session | v
box m 8.8,0,3 Mail | cookie | b
box c 8.8,1.2,3 Chat | cookie | b
box p 8.8,2.4,3 API | token, 40 min left | b
note n 0,3.9,11.8 Ana clicks "Log out" in the chat. What does she expect? And what happens? | | x
# Only the chat | It deletes its own cookie.
c: out | t
n: | g | | One click on "Log in", and she's in again without a password. Because the login server still knows her
# At the login server, too | The chat sends her there: end the session.
a>s log out | b
s: session over | t
n: | t | | From now on, nobody gets anything new. But the mail is still open!
# Tell the others | The login server calls each app, from server to server.
s>m log out Ana | t
&s>c | t
m: out | t
n: | t | | Back-channel logout. Only works with apps that can do it. Many can't
# And the API? | It asks nobody. It looks at the token, and that's valid for another 40 minutes.
p: still open | r
n: | r | | That's the price of passes that you can check without asking
# Make the window smaller | Short lifetimes. Or ask for important things. Or be told.
p: 5 min, or a message | t
n: | t | | Continuous access evaluation: the login server reports "account locked", and the app reacts within minutes
`));

into("mfa",
anim("=How TOTP calculates six digits","How the authenticator app calculates",`
box p 0,1.2,2.8 Phone | flight mode | b
box s 9,1.2,2.8 Server | | v
box g 4.6,0,2.8 Common secret | | x
box z 4.6,2.4,2.8 Clock | | x
note n 0,3.9,11.8 The phone isn't even online. How does it know the right number? | | x
# Once, at the beginning | The QR code contains a secret. Now both have it.
g: in the QR code | v
g>p | v
&g>s | v
n: | v | | That's why nobody should photograph this QR code
# Both look at the clock | And count in steps of 30 seconds since 1970.
z: step number 1 | b
z>p | b
&z>s | b
n: | b | | For the example, the time is 59 seconds after the beginning of 1970, as in the standard
# Calculate | HMAC of secret and step number, and take a few digits out of it.
>>> import hmac, struct
>>> def totp(secret, t, digits=8):
...     h = hmac.new(secret, struct.pack(">Q", t // 30), "sha1").digest()
...     o = h[-1] & 15
...     return str((struct.unpack(">I", h[o:o + 4])[0] & 0x7FFFFFFF) % 10 ** digits).zfill(digits)
>>> totp(b"12345678901234567890", 59)
~ '94287082'
p: 94287082 | t
s: 94287082 | t
n: | t | | Exactly the test value from RFC 6238. Apps show only the last 6 digits
# Compare | The server also allows the neighbouring step, because of clocks and slow typing.
p>s | t
s: right, once only | t
n: | t | | And remembers the step: the same code doesn't work twice
# The weak point | Ana types it into a false page. It passes it on within a second.
p>s through a false page | r
s: right! | r
n: | r | | The code doesn't know where it's being typed in. A passkey does. That's the difference
`),
anim("Yes. No. No. Oh, all right, yes!","MFA fatigue",`
box m 0,1.2,2.6 Mallory | has the password | r
box s 4.6,1.2,2.8 Login server | | v
box a 9.2,1.2,2.6 Ana's phone | | b
note n 0,2.9,11.8 The password is known. But there's still the question on the phone: "Is that you?" | | x
# In the evening at 11 | It buzzes. "Log in? Yes / No."
m>s | r
s>a is that you? | r
a: no | t
n: | t | | Ana presses No. Quite right
# And again | And again. Forty times.
m>s*4 | r
s>a*4 | r
a: no, no, no … | g
n: | g | | Then a message: "This is IT. Please confirm, then it'll stop"
# Yes | So that there's peace at last.
a: yes | r
s: hello Ana | r
m: in | r
n: | r | | At Uber in 2022, a contractor blocked it at first, and finally accepted one
# Type in a number | On the screen it says 57. Only whoever's sitting in front of it can know that.
s>a which number? | t
a: which number?? | t
m: out | x
n: | t | | Number matching. A thoughtless "yes" is no longer possible. Plus: at most 3 questions, then a break
s: shows 57 | t
# Best of all: no question | With a passkey, there's nothing to nod through.
a: passkey | t
n: | t | | And whoever gets such a question without having logged in: change the password, tell IT. Someone has it!
s: passkey only | t
`),
anim("The key that can read","Passkeys",`
box g 0,1.2,2.8 Ana's device | | b
box s 9,1.2,2.8 bank.example | | v
box f 4.6,2.3,2.8 bank-example.evil | | r
note n 0,3.9,11.8 A login without anything that could be stolen or typed in | | x
# Set it up | The device makes a key pair, for exactly this address.
g: private: stays here | t
g>s public | t
s: public key | t
n: | t | | What's stored at the bank may be stolen: you can't log in with it
# Log in | The bank sends a random number.
s>g 8841… | b
g: finger, then sign | t
g>s signed | t
s: it's Ana | t
n: | t | | The finger only unlocks the key in the device. It isn't sent anywhere
# A false page | Looks exactly the same. Ana hasn't noticed anything.
f>g 8841…, log in! | r
g: key for bank-example.evil? | b
n: | r | | The browser looks up the key by address. And there isn't one for this address
# Nothing there | The device has nothing to offer.
g: I have none | t
g/f
n: | t | | A person can be fooled. The browser compares letter by letter. That's "phishing-resistant"
# New phone? | Synced ones come along by themselves. Others stay on one device.
g: synced or fixed | v
n: | v | | Synced through a cloud: convenient, enough for most. On a security key: for administrators. NIST doesn't allow synced ones at its highest level
`),
anim("=Adversary-in-the-middle phishing","The false page in the middle",`
box a 0,1.2,2.4 Ana | | b
box m 4.4,1.2,3 login-acme.example | Mallory's page | r
box s 9.2,1.2,2.6 Real login server | | v
note n 0,2.9,11.8 "But we have MFA." A reminder of what Mallory can do today | | x
# A window onto the real page | Mallory's page fetches everything live from the real one.
a>m | r
m>s | r
s>m real page | b
m>a real page | r
n: | r | | Even the company logo and today's news are right
# Password and code | Ana types in both. Mallory's page passes them on.
a>m password, 123456 | r
m>s password, 123456 | r
s: right | g
n: | r | | The code is genuine and still fresh
# The loot | The server sends the cookie. To Mallory's page.
s>m cookie | r
m: has Ana's session | r
a: "logged in" | g
n: | r | | He no longer needs the password or the phone. The kits for that can be rented
# With a passkey | The browser signs the address as well: login-acme.example.
a>m signature for: login-acme.example | t
m>s | r
s: not my address: no | t
m: nothing | x
n: | t | | Doesn't even get that far, because there's no key for the false address
a: passkey | t
# And until everyone has one? | Only managed devices, short sessions, alarm at a new country.
s: + device check | t
n: | t | | For administrators at once, for the others step by step. Microsoft has demanded MFA for its admin pages since 2024/25, without exceptions
`),
anim("I've lost my phone!","Recovery is the back door",`
box a 0,1.2,2.4 Caller | "It's Ana!" | g
box h 4.4,1.2,2.8 Helpdesk | | b
box k 9.2,1.2,2.6 Ana's account | passkey | t
note n 0,2.9,11.8 The strongest login is worth as much as the way back when the phone's in the lake | | x
# A friendly voice | "I've got a presentation in ten minutes! Please, quickly!"
a>h | r
h: date of birth? Right! | r
n: | r | | The date of birth is on the internet. The names of colleagues as well
# Reset | A new password, MFA removed.
h>k | r
k: Mallory's phone | r
n: | r | | Several large companies have been broken into exactly like that. A phone call was enough
# Beforehand: two keys | Two passkeys from day one. One's a backup, locked away.
k: 2 passkeys | t
n: | t | | Most losses then never even get to the helpdesk
h: not even needed | t
# Otherwise: really check | Call back on the known number, video with ID, or the boss confirms it.
h: calls back | t
a: "um …" | r
n: | t | | And everybody may take their time over it. Nobody gets told off for being careful
# Afterwards | A temporary pass, for one hour, once. And a message to all of Ana's addresses.
h: code for 1 h | t
k: new passkey, message sent | t
n: | t | | "Your login was changed. Wasn't that you?" That's the alarm that catches the rest
a: the real Ana | t
`));
