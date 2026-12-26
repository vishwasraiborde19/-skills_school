(()=>{
// seq(): sequence diagram helper. actors: "Name|subtitle"; msgs: [from,to,text,step,flowClass]; from===to draws a note.
const seq=(S,act,msgs,label)=>{const W=820,n=act.length,x=i=>W/n*(i+.5),bw=Math.min(180,W/n-12),H=78+msgs.length*44;
const e=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");const all=[...new Set(msgs.map(m=>m[3]))].join(" ");
const st=i=>[...new Set(msgs.filter(m=>m[0]===i||m[1]===i).map(m=>m[3]))].join(" ")||all;
const T=(tx,y,t,s)=>`<g data-s="${s}"><text x="${tx}" y="${y}" class="t-xs" text-anchor="middle" style="paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;font-size:12.5px">${e(t)}</text></g>`;
return S.svg(W,H,act.map((_,i)=>S.line([[x(i),52],[x(i),H-8]],"wire",st(i),true)).join("")+act.map((a,i)=>{const p=a.split("|");return S.box(x(i)-bw/2,8,bw,44,p[0],p[1]||"",["node-blue","node-acc","node-teal","node-vio","node-gold"][i%5],st(i));}).join("")+
msgs.map((m,k)=>{const y=96+k*44;if(m[0]===m[1]){const w=m[2].length*6.7+22,cx=Math.max(w/2+4,Math.min(W-w/2-4,x(m[0])));return S.raw(`<rect x="${cx-w/2}" y="${y-17}" width="${w}" height="25" rx="7" class="node-gold"/><text x="${cx}" y="${y}" class="t-xs" text-anchor="middle" style="font-size:12.5px">${e(m[2])}</text>`,String(m[3]));}
const d=m[1]>m[0]?1:-1;return S.line([[x(m[0])+d*3,y],[x(m[1])-d*3,y]],m[4]||"flow",String(m[3]))+T((x(m[0])+x(m[1]))/2+d*6,y-7,m[2],m[3])+S.num(x(m[0])+d*3,y,k+1,String(m[3]));}).join(""),label);};
// A small LDAP filter parser (RFC 4515 subset: & | ! = * >= <=)
const DIR=[
{dn:"CN=Ana Ruiz,OU=Finance,DC=corp,DC=example",objectClass:["person","user"],cn:"Ana Ruiz",sAMAccountName:"aruiz",department:"Finance",mail:"ana@corp.example",memberOf:["GG-Finance","GG-VPN"],logonCount:"212"},
{dn:"CN=Ben Okoro,OU=IT,DC=corp,DC=example",objectClass:["person","user"],cn:"Ben Okoro",sAMAccountName:"bokoro",department:"IT",mail:"ben@corp.example",memberOf:["GG-Admins","GG-VPN"],logonCount:"940"},
{dn:"CN=Chen Li,OU=IT,DC=corp,DC=example",objectClass:["person","user"],cn:"Chen Li",sAMAccountName:"cli",department:"IT",memberOf:["GG-VPN"],logonCount:"3"},
{dn:"CN=svc-backup,OU=Service,DC=corp,DC=example",objectClass:["person","user"],cn:"svc-backup",sAMAccountName:"svc-backup",servicePrincipalName:"backup/srv9.corp.example",memberOf:["GG-Backup"],logonCount:"15000"},
{dn:"CN=SRV9,OU=Servers,DC=corp,DC=example",objectClass:["computer"],cn:"SRV9",sAMAccountName:"SRV9$",logonCount:"80"},
{dn:"CN=GG-Admins,OU=Groups,DC=corp,DC=example",objectClass:["group"],cn:"GG-Admins",member:"CN=Ben Okoro,OU=IT,DC=corp,DC=example"}];
const ldapParse=s=>{let i=0;const ws=()=>{while(s[i]===" ")i++;};const node=()=>{ws();if(s[i]!=="(")throw Error("expected ( at position "+(i+1));i++;ws();let r;const c=s[i];if(c==="&"||c==="|"){i++;const k=[];ws();while(s[i]==="("){k.push(node());ws();}r=c==="&"?e=>k.every(f=>f(e)):e=>k.some(f=>f(e));}else if(c==="!"){i++;const f=node();r=e=>!f(e);}
else{const j=s.indexOf(")",i);if(j<0)throw Error("missing )");const m=s.slice(i,j).match(/^\s*([\w-]+)\s*(>=|<=|=)(.*)$/);if(!m)throw Error("expected attribute=value");i=j;const at=m[1].toLowerCase(),op=m[2],v=m[3].trim().toLowerCase();r=e=>{const key=Object.keys(e).find(k=>k.toLowerCase()===at);if(!key)return false;const vals=[].concat(e[key]).map(x=>String(x).toLowerCase());if(op===">=")return vals.some(x=>+x>=+v);if(op==="<=")return vals.some(x=>+x<=+v);const re=new RegExp("^"+v.split("*").map(p=>p.replace(/[.+?^${}()|[\]\\]/g,"\\$&")).join(".*")+"$");return vals.some(x=>re.test(x));};}
ws();if(s[i]!==")")throw Error("expected ) at position "+(i+1));i++;return r;};const f=node();ws();if(i<s.length)throw Error("extra text after the filter");return f;};

window.GUIDE={
id:"identity-guide",title:"Authentication & Identity Visual Study Guide",brand:"Identity Study Kit",mark:"AUTH",
search:"A visual study guide to enterprise and web authentication. Learners follow animated diagrams of LDAP directories, Active Directory, Kerberos tickets, SAML single sign-on, AD FS federation, OAuth 2.0, OpenID Connect, JWTs, passkeys and SCIM provisioning. They test LDAP filters on a sample directory, decode and check JWTs, browse a searchable glossary and take scenario practice tests.",
railTitle:"Identity modules",
conceptsTitle:"Authentication & identity A–Z",
conceptsLede:"Protocols, tickets, tokens and attacks. Search by problem, for example <b>clock skew</b>, <b>group claims</b> or <b>service account</b>.",
practiceTitle:"Identity practice test",
practiceLede:"Scenario questions in the style of IAM engineer, security and architecture interviews.",
domains:{found:"Foundations & MFA",dir:"LDAP & Active Directory",krb:"Kerberos",fed:"SAML & AD FS",oauth:"OAuth & OpenID Connect"},
modules:[
{id:"overview",title:"Who are you, and what may you do?",short:"Overview",
lede:"Every login you have ever made uses one of a few protocols. LDAP and Kerberos run the office network, SAML and AD FS link the office to web apps, and OAuth with OpenID Connect runs the modern web. Learn each one message by message, then see how they fit together.",
blocks:[
{facts:[["7","protocols compared"],["9","modules with animated diagrams"],["45","practice questions"],["2","live tools: LDAP filters and JWT checks"]]},
{h:"Big ideas"},
{decoder:[["Two different questions","Authentication asks who you are. Authorisation asks what you may do."],["LDAP is a phone book","It's a protocol for reading a directory. Login is something people built on top of it."],["Kerberos gives you tickets","Type your password once, then show tickets. The password never crosses the network."],["SAML sends a signed letter","The identity provider vouches for you in signed XML that your browser carries."],["OAuth lends a valet key","It gives an app limited access. It wasn't designed to say who you are."],["OpenID Connect adds the ID card","A small layer on OAuth that does tell the app who signed in."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"Linux networking (DNS, TLS, ports). It pairs well with the Cloud Security and AWS guides."},{h:"Certifications",c:"teal",li:["Microsoft SC-300: Identity and Access Administrator","Okta Certified Professional / Administrator","CISSP, where identity is one of eight domains","Check each official site for the current exam format"]},{h:"Practise",c:"blue",li:["Run Keycloak in Docker and log in to a small app with OIDC and with SAML","Build a Windows Server lab domain and read tickets with <code>klist</code>","Capture a login with Wireshark and find each step from this guide"]}]}
]},

{id:"basics",title:"Foundations: factors, passwords and sessions",short:"Foundations",blurb:"Authn and authz, hashing, sessions, the protocol map.",
lede:"Before any protocol, get four things straight: what proves an identity, how passwords are stored, what a session is, and which protocol belongs where.",
tags:["authentication","authorisation","Argon2id","session","SSO","IdP"],
analogy:{icon:"🏨",t:"Checking in to a hotel",p:"Reception checks your passport once (<b>authentication</b>) and gives you a key card. The card opens your room and the gym, not the kitchen (<b>authorisation</b>). It stops working at checkout (<b>expiry</b>), and reception can cancel it early (<b>revocation</b>)."},
blocks:[
{fig:{t:"What happens when you log in to a web app",sub:"The plain version: password and session cookie",steps:["The browser sends the username and password over TLS.","The server finds the stored hash and runs the same slow function (<b>Argon2id</b>) with the same salt. It can't reverse the hash. It can only compare.","A match creates a random <b>session ID</b> stored on the server, for example in Redis with a 30-minute timeout.","The ID goes back in a cookie with <code>HttpOnly</code> (scripts can't read it), <code>Secure</code> (HTTPS only) and <code>SameSite=Lax</code> (limits cross-site sending).","Every later request carries the cookie. Logging out deletes the server's copy, so the cookie becomes worthless at once."],
svg:S=>seq(S,["Browser|user: ana","App server|login endpoint","User database|salt + hash","Session store|Redis"],[[0,1,"POST /login over TLS",1],[1,2,"read salt and hash",2,"flow flow-blue"],[1,1,"Argon2id(password, salt) = stored hash?",2],[1,3,"save session 9f2c… → ana, 30 min",3,"flow flow-vio"],[1,0,"Set-Cookie: sid=9f2c…; HttpOnly",4,"flow flow-teal"],[0,1,"GET /invoices  Cookie: sid=9f2c…",5],[1,3,"valid? who is it?",5,"flow flow-vio"]],"Password login creating a server-side session and cookie")}},
{table:{head:["Protocol","Answers","Carries","Typical home"],rows:[["LDAP","Look up a user, check a password","Directory entries","Servers, VPNs, old apps"],["Kerberos","Prove identity inside a network","Encrypted tickets","Windows domains, Hadoop, NFS, databases"],["SAML 2.0","Browser single sign-on","Signed XML assertion","Company web apps and SaaS"],["WS-Federation","Browser single sign-on, Microsoft style","Signed XML token","Older SharePoint and AD FS apps"],["OAuth 2.0","May this app call that API?","Access token","APIs, mobile apps, integrations"],["OpenID Connect","Who signed in?","ID token (JWT)","New web and mobile apps"],["RADIUS / TACACS+","May this device join, or this admin log in?","Attributes over UDP / TCP","Wi-Fi, VPN, network equipment"]]}},
{cards:[{h:"Factors",c:"accent",li:["Something you <b>know</b>: password, PIN","Something you <b>have</b>: phone, security key","Something you <b>are</b>: fingerprint, face","Two passwords are still only one factor"]},{h:"Storing passwords",c:"red",li:["<b>Argon2id</b>: OWASP suggests at least 19 MiB memory, 2 passes","<b>bcrypt</b>: cost 10 or more, reads only the first 72 bytes","<b>PBKDF2-SHA256</b>: 600,000 rounds, where FIPS is required","Never plain SHA-256: a GPU tries billions per second"]},{h:"Words you'll meet",c:"teal",li:["<b>IdP</b>: identity provider, checks the login","<b>SP / RP</b>: the app that trusts the IdP","<b>SSO</b>: one login, many apps","<b>Federation</b>: trusting another organisation's logins"]}]}
],
remember:["Authentication = who. Authorisation = what.","Store passwords with a slow, salted function such as Argon2id.","A server session can be ended instantly. A signed token usually lives until it expires."],
traps:["Calling OAuth a login protocol. Login is what OpenID Connect adds.","Giving different errors for \"unknown user\" and \"wrong password\". Attackers use them to find valid accounts."],
qc:[{q:"Why is SHA-256 a poor choice for storing passwords?",o:["It's broken","It's too fast, so attackers can test billions of guesses","It needs a licence","It's too long"],a:1,e:"Password hashing should be deliberately slow and use a lot of memory."},{q:"Which cookie flag stops JavaScript from reading the session ID?",o:["Secure","HttpOnly","SameSite","Path"],a:1,e:"HttpOnly hides the cookie from scripts, which limits the damage of XSS."}]},

{id:"ldap",title:"LDAP: the directory protocol",short:"LDAP",blurb:"Trees, DNs, bind, search filters, LDAPS.",
lede:"A directory is a database arranged as a tree and tuned for reading. LDAP is the protocol that searches it. Apps use it to find people and groups, and often to check passwords with a trick called bind.",
tags:["DN","bind","search filter","LDAPS","389/636","OpenLDAP"],
analogy:{icon:"📇",t:"A company phone book with sections",p:"Each person has a full address in the book: name, department, company. That's the <b>distinguished name</b>. You can open one address directly, or ask for everyone in Finance whose name starts with A. That's a <b>search</b>."},
blocks:[
{fig:{t:"An app logs a user in with LDAP",sub:"The search-then-bind pattern",steps:["The app connects to port 636 (LDAPS) and binds with its own low-privilege <b>service account</b>.","It searches for the username. The app must escape special characters first, or an attacker can inject their own filter.","The directory returns the user's <b>DN</b>, the full address of the entry.","The app opens a second connection and <b>binds as that DN with the typed password</b>. Result code 0 means correct, 49 means wrong.","It reads <code>memberOf</code> and maps groups to roles in the app."],
svg:S=>seq(S,["User|types aruiz + password","App|e.g. GitLab, VPN","Directory|dc1.corp.example:636"],[[0,1,"login form",1],[1,2,"bind CN=svc-app,OU=Service…",1],[1,2,"search (sAMAccountName=aruiz)",2,"flow flow-blue"],[2,1,"DN: CN=Ana Ruiz,OU=Finance,DC=…",3,"flow flow-teal"],[1,2,"bind as that DN with the typed password",4,"flow flow-red"],[2,1,"0 success  (49 = invalid credentials)",4,"flow flow-teal"],[1,1,"memberOf GG-Finance → role: accountant",5]],"LDAP search-then-bind login flow")}},
{widget:{t:"LDAP filter tester",sub:"Write a filter and see which of six directory entries match. Supports & | ! = * >= <=",
html:`<div class="wg-row"><label>Filter <input type="text" id="lfI" value="(&(objectClass=user)(department=IT))" style="width:min(520px,92%);font-family:var(--font-mono)"></label></div><div class="wg-row" id="lfB"></div><div class="out" id="lfO"></div>`,
init(root,{$,esc}){const i=$("#lfI",root),ex=[["VPN users, no admins","(&(memberOf=GG-VPN)(!(memberOf=GG-Admins)))"],["Service accounts","(servicePrincipalName=*)"],["Users without mail","(&(objectClass=user)(!(mail=*)))"],["Name starts with C or B","(|(cn=c*)(cn=b*))"],["Used often","(logonCount>=200)"]];
$("#lfB",root).innerHTML=ex.map((e,k)=>`<button type="button" class="btn ghost" data-k="${k}">${e[0]}</button>`).join("");
const draw=()=>{try{const f=ldapParse(i.value.trim());const hit=DIR.filter(f);$("#lfO",root).innerHTML=`<b>${hit.length}</b> of ${DIR.length} entries match<br>`+DIR.map(e=>`${hit.includes(e)?'<span class="pill ok">match</span>':'<span class="pill">no</span>'} <code>${esc(e.dn)}</code>`).join("<br>");}catch(e){$("#lfO",root).innerHTML='<span class="pill bad">Not valid yet</span> '+esc(e.message);}};
i.addEventListener("input",draw);root.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{i.value=ex[+b.dataset.k][1];draw();}));draw();}}},
{code:{t:"Search a directory from the shell",lang:"bash",src:`# -H server  -D who am I  -W ask for the password  -b where to start  -s scope
ldapsearch -H ldaps://dc1.corp.example -D 'svc-app@corp.example' -W \\
  -b 'OU=Finance,DC=corp,DC=example' -s sub \\
  '(&(objectClass=user)(sAMAccountName=aruiz))' mail memberOf

# Active Directory only: members of a group, including nested groups
'(memberOf:1.2.840.113556.1.4.1941:=CN=GG-VPN,OU=Groups,DC=corp,DC=example)'
# Active Directory only: disabled accounts (bit 2 of userAccountControl)
'(userAccountControl:1.2.840.113556.1.4.803:=2)'

# Is the certificate on 636 valid?
openssl s_client -connect dc1.corp.example:636 -showcerts </dev/null | openssl x509 -noout -subject -enddate`}},
{table:{head:["Port","What","Notes"],rows:[["389","LDAP, plain or upgraded with StartTLS","A simple bind without TLS sends the password in clear text"],["636","LDAPS, TLS from the first byte","The client must trust the CA, and the name must match"],["3268 / 3269","Global Catalog (AD), plain / TLS","Searches the whole forest, but returns only some attributes"]]}},
{cards:[{h:"Reading a DN",c:"teal",li:["<code>CN=Ana Ruiz,OU=Finance,DC=corp,DC=example</code>","Read it right to left: domain, unit, person","It <b>changes</b> when someone moves or marries. Store <code>objectGUID</code> or <code>entryUUID</code> instead"]},{h:"Operations",c:"blue",li:["Bind, Search, Compare, Add, Delete, Modify, Modify DN, Unbind","Scopes: base (one entry), one (children), sub (whole tree)","AD returns at most 1,000 entries per page: use the paging control"]},{h:"Servers",c:"violet",li:["<b>OpenLDAP</b>, <b>389 Directory Server</b> / FreeIPA","<b>Active Directory</b>: LDAP plus Kerberos, DNS and policies","AWS Managed Microsoft AD, if you don't want to run domain controllers"]}]}
],
remember:["LDAP is a protocol. Active Directory is a product that speaks it.","Login pattern: search for the DN, then bind as that DN.","Always use TLS, and escape user input in filters."],
traps:["Accepting an <b>empty password</b>. Many servers treat that bind as anonymous and answer \"success\".","Using a domain admin as the app's service account."],
qc:[{q:"An app logs in anyone who leaves the password empty. Why?",o:["TLS is missing","The server accepts an unauthenticated bind and the app reads that as success","The DN is wrong","The cache is old"],a:1,e:"Reject empty passwords before you bind."},{q:"Which identifier should an app store for a user?",o:["The DN","The display name","An immutable ID such as objectGUID","The email address"],a:2,e:"Names, email addresses and DNs change. The GUID doesn't."}]},

{id:"ad",title:"Active Directory: the company's identity system",short:"Active Directory",blurb:"Domains, controllers, groups, GPO, trusts, NTLM.",
lede:"Active Directory joins an LDAP directory, Kerberos login, DNS and central policies. Most large companies still run it, and it's what attackers head for first, so know its parts.",
tags:["domain controller","forest","FSMO","GPO","gMSA","NTLM"],
analogy:{icon:"🏛️",t:"A country with town halls",p:"A <b>forest</b> is the country, the real security border. <b>Domains</b> are its regions. <b>Domain controllers</b> are town halls that all hold the same register. <b>Group Policy</b> is the law that reaches every house. <b>Trusts</b> are agreements to accept each other's passports."},
blocks:[
{fig:{t:"A laptop starts and Ana logs in",sub:"corp.example, two sites",steps:["The laptop asks <b>DNS</b> for the record <code>_ldap._tcp.dc._msdcs.corp.example</code> and gets a list of domain controllers, preferring its own site. Without DNS, nothing in AD works.","Ana signs in. The domain controller's Kerberos service checks her and issues a ticket that lists her groups.","The laptop downloads <b>Group Policy</b> from the SYSVOL share over SMB: password rules, mapped drives, firewall settings.","Controllers copy changes to each other (<b>multi-master</b>). Within a site it takes seconds. Between sites it follows a schedule, 180 minutes by default.","Five special jobs (<b>FSMO</b>) belong to one controller each. The PDC Emulator matters most day to day: it handles password changes, lockouts and time."],
svg:S=>S.svg(820,310,
S.zone(15,15,330,280,"Site London","zn-blue","1 2 3 4")+S.box(30,45,140,70,"Laptop + Ana","","node","1 2 3")+S.box(30,205,140,70,"DNS","SRV records","node-gold","1")+S.box(195,110,135,90,"DC1","LDAP · Kerberos\nPDC Emulator","node-acc","2 3 4 5")+
S.box(390,45,180,70,"SYSVOL share","Group Policy files","node-teal","3")+S.zone(390,150,415,145,"Site Singapore","zn-vio","4")+S.box(410,185,160,80,"DC2","same data, writable","node-acc","4")+S.box(620,185,165,80,"Read-only DC","branch office","node-ghost","4")+S.box(620,45,185,70,"5 FSMO roles","3 per domain, 2 per forest","node-gold","5")+
S.line("M100,115 L100,203","flow flow-gold","1")+S.line([[170,85],[240,108]],"flow","2")+S.line([[330,130],[388,95]],"flow flow-teal","3")+S.line([[330,185],[408,220]],"flow flow-vio","4")+S.line([[570,225],[618,225]],"flow flow-vio","4"),
"Laptop locating a domain controller through DNS, logging in, loading group policy, and replication between sites")}},
{table:{head:["Object or attribute","What it is","Detail"],rows:[["SID","Security identifier, e.g. S-1-5-21-…-1104","Permissions store the SID, not the name. RID 500 is the built-in Administrator, 512 Domain Admins"],["sAMAccountName","Old login name","CORP\\aruiz, at most 20 characters for users"],["userPrincipalName","Modern login name","ana@corp.example. Make it match the email address before moving to the cloud"],["servicePrincipalName","Names a service for Kerberos","Must be unique in the forest, or Kerberos fails"],["Group scopes","Domain local, global, universal","Classic pattern AGDLP: Accounts → Global → Domain Local → Permission"],["gMSA","Group managed service account","240-byte random password, changed automatically every 30 days"],["krbtgt","The account whose key protects every ticket","Change it twice if a domain is compromised"]]}},
{code:{t:"Daily administration",lang:"powershell",src:`# Find a controller, and check health
nltest /dsgetdc:corp.example
dcdiag /q ; repadmin /replsummary
netdom query fsmo

# Who is in Domain Admins, including nested groups?
Get-ADGroupMember "Domain Admins" -Recursive | Select-Object name, objectClass

# Accounts not used for 90 days
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly

# Where do the lockouts come from? Event 4740 on the PDC Emulator
Get-WinEvent -ComputerName DC1 -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 5

# Service account with no password for people to know
New-ADServiceAccount gmsa-web -DNSHostName web.corp.example -PrincipalsAllowedToRetrieveManagedPassword WebServers`}},
{cards:[{h:"NTLM, the old fallback",c:"red",li:["Challenge-response: proves you know the password hash","Can be <b>relayed</b> to another server, and a stolen hash works like the password (pass the hash)","Used when there's no SPN, or you connect by IP address","Audit it, then switch it off"]},{h:"Protect the top",c:"gold",li:["Tier 0: domain controllers, AD FS, PKI, sync servers","Admins use separate accounts and separate workstations","<b>LAPS</b> gives each PC its own local admin password"]},{h:"Active Directory is not Entra ID",c:"violet",li:["<b>AD</b>: LDAP, Kerberos, GPO, domain join","<b>Entra ID</b>: cloud, HTTPS, OIDC, SAML, SCIM. No LDAP or GPO","<b>Entra Connect</b> copies users from one to the other"]}]}
],
remember:["The forest is the security boundary, not the domain.","AD depends on DNS and on correct time.","Give permissions to groups, and run services as gMSAs."],
traps:["Assuming Entra ID is \"AD in the cloud\". It has no LDAP and no Group Policy.","Restoring a domain controller from a VM snapshot without care, which can break replication."],
qc:[{q:"Computers suddenly can't find any domain controller, but ping by IP works. First suspect?",o:["Group Policy","DNS SRV records or the client's DNS server setting","The global catalog","LAPS"],a:1,e:"Clients find controllers through DNS."},{q:"A web service runs as a normal user whose password never changes. Best improvement?",o:["A longer name","A group managed service account","Make it a domain admin","Disable Kerberos"],a:1,e:"A gMSA has a long random password that changes by itself."}]},

{id:"kerberos",title:"Kerberos: tickets instead of passwords",short:"Kerberos",blurb:"AS, TGS, AP, SPNs, delegation, attacks.",
lede:"Kerberos lets you prove who you are to many servers without sending your password to any of them. A trusted third party, the KDC, hands out encrypted tickets. It's named after the three-headed dog: client, server and KDC.",
tags:["KDC","TGT","service ticket","SPN","PAC","delegation"],
analogy:{icon:"🎡",t:"A theme park wristband",p:"Show your ID once at the entrance and get a wristband (<b>TGT</b>). For each ride, show the wristband at a booth and get a ride ticket (<b>service ticket</b>). The ride operator checks the ticket without calling the entrance, and nobody sees your ID again."},
blocks:[
{fig:{t:"Ana opens a file share",sub:"\\\\files.corp.example, port 88 on the domain controller",steps:["<b>AS-REQ.</b> The laptop encrypts the current time with a key derived from Ana's password. The KDC can decrypt it, so she must know the password. This is pre-authentication.","<b>AS-REP.</b> She gets a <b>TGT</b> that only the KDC can read, encrypted with the krbtgt key, plus a session key. It lasts 10 hours by default.","<b>TGS-REQ / REP.</b> The laptop shows the TGT and asks for <code>cifs/files.corp.example</code>, the service's <b>SPN</b>. It gets a service ticket encrypted with the file server's own key.","<b>AP-REQ.</b> The laptop sends the ticket and a fresh, encrypted timestamp to the file server. The server decrypts the ticket itself and doesn't need to call the KDC.","The ticket contains the <b>PAC</b>: Ana's SID and groups. The server compares them with the folder's permissions."],
svg:S=>seq(S,["Ana's laptop|ticket cache","KDC on DC1|AS + TGS, port 88","File server|SPN cifs/files…"],[[0,1,"AS-REQ: timestamp encrypted with Ana's key",1],[1,0,"AS-REP: TGT {krbtgt key} + session key",2,"flow flow-teal"],[0,1,"TGS-REQ: TGT + SPN cifs/files.corp.example",3],[1,0,"TGS-REP: service ticket {file server's key}",3,"flow flow-teal"],[0,2,"AP-REQ: service ticket + authenticator",4,"flow flow-vio"],[2,2,"decrypt → PAC: SID, groups → check ACL",5],[2,0,"AP-REP (optional): the server proves itself too",5,"flow flow-teal"]],"Kerberos AS, TGS and AP exchanges for a file share")}},
{code:{t:"See and test your tickets",lang:"bash",src:`# Windows
klist                                   # tickets, encryption type, end time
klist purge                             # throw them away and start again
setspn -Q HTTP/web.corp.example         # which account owns this SPN?
setspn -X                               # find duplicate SPNs
w32tm /query /status                    # clock source and offset

# Linux service with a keytab, e.g. nginx or PostgreSQL
kinit ana@CORP.EXAMPLE && klist -e
kvno HTTP/web.corp.example              # can I get a ticket for this service?
klist -kte /etc/krb5.keytab             # which keys does this server have?
KRB5_TRACE=/dev/stderr curl --negotiate -u : https://web.corp.example/`}},
{table:{head:["Error","Meaning","Usual fix"],rows:[["KDC_ERR_PREAUTH_REQUIRED (0x19)","Normal first answer: \"prove the password first\"","Nothing to fix"],["KDC_ERR_PREAUTH_FAILED (0x18)","Wrong password or an old keytab","Reset it, or create a new keytab"],["KRB_AP_ERR_SKEW (0x25)","Clocks differ by more than 5 minutes","Fix NTP"],["KDC_ERR_S_PRINCIPAL_UNKNOWN (0x7)","No such SPN","Register it with <code>setspn -S</code>. Use the DNS name, not the IP"],["KRB_AP_ERR_MODIFIED (0x29)","The service can't decrypt the ticket","The SPN is on the wrong account, or the password changed"],["KDC_ERR_ETYPE_NOSUPP (0xE)","No encryption type in common","Enable AES for the account and reset its password"]]}},
{cards:[{h:"Delegation: acting for the user",c:"violet",li:["<b>Unconstrained</b>: the server gets the user's TGT. Dangerous, avoid it","<b>Constrained</b>: only to listed services","<b>Resource-based</b>: the target decides who may act for users","Protected Users and \"sensitive\" accounts can't be delegated"]},{h:"Attacks to know",c:"red",li:["<b>Kerberoasting</b>: ask for a service ticket and crack a weak service password offline","<b>AS-REP roasting</b>: the same for accounts without pre-authentication","<b>Golden ticket</b>: forge TGTs with a stolen krbtgt key","<b>Silver ticket</b>: forge tickets for one service"]},{h:"RC4 is on its way out",c:"gold",li:["Since the updates of January 2026, domain controllers log accounts that still depend on RC4","Since April 2026, the default for accounts without explicit settings is AES only. In July 2026, the switch for going back was removed","Find them with the KDC audit events, and reset old passwords so AES keys exist","See Microsoft KB5073381"]}]}
],
remember:["TGT once, then one service ticket per service.","Clocks within 5 minutes, names through DNS, exactly one owner per SPN.","The service checks tickets itself, so a disabled user can keep access until the ticket expires."],
traps:["Connecting by IP address and wondering why it fell back to NTLM.","Running a service under a person's account with a weak password and an SPN: ideal for Kerberoasting."],
qc:[{q:"A web app behind Windows login keeps asking for a password. The log shows KRB_AP_ERR_MODIFIED. Likely cause?",o:["The clock is wrong","The SPN is registered on a different account from the one running the app","DNS is down","The user is locked out"],a:1,e:"The ticket was encrypted with another account's key, so the app can't decrypt it."},{q:"What does the file server need to ask the KDC when Ana connects?",o:["Her password","Her groups","Nothing, it can decrypt the ticket itself","A new TGT"],a:2,e:"The ticket is encrypted with the server's own key and contains her groups."}]},

{id:"saml",title:"SAML 2.0: single sign-on for company web apps",short:"SAML",blurb:"Assertions, bindings, signatures, the SP-initiated flow.",
lede:"With SAML your identity provider signs an XML statement saying \"this is Ana, she signed in at 09:02, she's in Finance\". Your browser carries it to the app. The app and the identity provider never have to talk directly.",
tags:["IdP","SP","assertion","ACS URL","RelayState","metadata"],
analogy:{icon:"✉️",t:"A sealed letter of introduction",p:"The embassy (<b>IdP</b>) writes a letter about you, addresses it to one company, dates it for five minutes and seals it. You carry it yourself. The company (<b>SP</b>) knows the seal, checks the address and the date, and lets you in."},
blocks:[
{fig:{t:"SP-initiated login",sub:"Ana opens expenses.saas.example",steps:["The app sees no session. It creates an <b>AuthnRequest</b> with a random ID and redirects the browser to the IdP.","The IdP signs Ana in, or recognises her existing session. That second case is single sign-on.","It builds an <b>assertion</b>, signs it with its private key and returns an HTML form that the browser posts to the app's <b>ACS URL</b> by itself.","The app checks: signature, issuer, audience, time window, <code>InResponseTo</code>, recipient, and that this assertion ID is new.","The app creates its own session and uses <b>RelayState</b> to send Ana to the page she first wanted."],
svg:S=>seq(S,["Browser|carries everything","App (SP)|expenses.saas.example","Identity provider|login.corp.example"],[[0,1,"GET /reports/7",1],[1,0,"302 + AuthnRequest ID=_a91 + RelayState",1,"flow flow-teal"],[0,2,"GET /sso?SAMLRequest=…",2],[2,2,"password + MFA, or an existing session",2],[2,0,"HTML form with SAMLResponse (signed, base64)",3,"flow flow-vio"],[0,1,"POST /saml/acs",3],[1,1,"check signature, audience, time, _a91, replay",4],[1,0,"app cookie + 302 to /reports/7",5,"flow flow-teal"]],"SP-initiated SAML login between browser, service provider and identity provider")}},
{code:{t:"The important parts of an assertion",lang:"xml",src:`<saml:Assertion ID="_c7f1" IssueInstant="2026-12-17T09:02:10Z">
  <saml:Issuer>https://login.corp.example/idp</saml:Issuer>       <!-- who says so -->
  <ds:Signature> ... RSA-SHA256 over the element with ID _c7f1 ... </ds:Signature>
  <saml:Subject>
    <saml:NameID Format="...:persistent">7d2e-41aa</saml:NameID>    <!-- stable user ID -->
    <saml:SubjectConfirmation Method="...:cm:bearer">
      <saml:SubjectConfirmationData InResponseTo="_a91"
         Recipient="https://expenses.saas.example/saml/acs"
         NotOnOrAfter="2026-12-17T09:07:10Z"/>
    </saml:SubjectConfirmation>
  </saml:Subject>
  <saml:Conditions NotBefore="2026-12-17T09:01:40Z" NotOnOrAfter="2026-12-17T09:07:10Z">
    <saml:AudienceRestriction>
      <saml:Audience>https://expenses.saas.example</saml:Audience>  <!-- for whom -->
    </saml:AudienceRestriction>
  </saml:Conditions>
  <saml:AttributeStatement>
    <saml:Attribute Name="groups"><saml:AttributeValue>GG-Finance</saml:AttributeValue></saml:Attribute>
  </saml:AttributeStatement>
</saml:Assertion>`}},
{table:{head:["Symptom","Likely cause"],rows:[["Works for days, then every login fails","The IdP's signing certificate was replaced and the app still has the old one"],["\"Audience is invalid\"","The entity ID differs, often only by a trailing slash or http/https"],["\"Assertion expired\" or \"not yet valid\"","Clock difference. Fix NTP and allow 1–3 minutes of tolerance"],["Login loops forever","The app's cookie isn't saved (SameSite, or wrong domain)"],["Login works, but no permissions","The group attribute is missing or named differently"],["\"InResponseTo not found\"","A bookmarked login page, the back button, or app servers that don't share sessions"]]}},
{cards:[{h:"Bindings",c:"blue",li:["<b>HTTP-Redirect</b>: deflated, base64, in the URL. For small requests","<b>HTTP-POST</b>: base64 in a form. For the response","<b>Artifact</b>: sends a reference, and the servers fetch the rest. Rare"]},{h:"IdP-initiated login",c:"gold",li:["Starts from a portal tile, with no AuthnRequest","So there's no <code>InResponseTo</code> to check, which makes login CSRF easier","Prefer SP-initiated, or a tile that links to the app's login URL"]},{h:"SAML into AWS",c:"teal",li:["ACS URL: <code>https://signin.aws.amazon.com/saml</code>","The Role attribute lists role ARN and provider ARN pairs","STS <code>AssumeRoleWithSAML</code> returns temporary keys","For many accounts, use IAM Identity Center"]}]}
],
remember:["The browser carries the messages. The trust comes from the signature.","Check signature, issuer, audience, recipient, time, InResponseTo and replay. All of them.","Plan for certificate changes: read the metadata URL automatically, or set a reminder."],
traps:["Writing your own XML signature check. Use a maintained library.","Using the email address as the user's key. Use a persistent ID."],
qc:[{q:"Why must the app check the Audience?",o:["For speed","So an assertion meant for another app can't be used here","To find the language","To decrypt the NameID"],a:1,e:"Otherwise any app that receives your assertion could replay it to another app."},{q:"All SAML logins fail from Monday 00:00. Nothing was deployed. First check?",o:["Whether the IdP's signing certificate changed or expired","The app's CSS","The database size","RelayState length"],a:0,e:"Certificate rotation is the classic cause of sudden failures for everyone."}]},

{id:"adfs",title:"AD FS and claims: linking the office to the web",short:"AD FS",blurb:"Federation servers, claim rules, WAP, moving to Entra ID.",
lede:"Active Directory speaks Kerberos, and web apps speak SAML or OpenID Connect. Active Directory Federation Services translates between them. Microsoft now recommends moving to Entra ID, so you need to know how AD FS works and how to leave it.",
tags:["AD FS","claims","relying party","WAP","WS-Federation","Entra ID"],
analogy:{icon:"🗣️",t:"An interpreter at the border",p:"Staff show their company badge (<b>Kerberos</b>). The interpreter (<b>AD FS</b>) checks it, translates the facts a partner needs into the partner's language (<b>claims</b>), and stamps the page (<b>token-signing certificate</b>)."},
blocks:[
{fig:{t:"One AD FS farm, inside and outside the office",sub:"sts.corp.example",steps:["<b>Inside:</b> Ana opens a SaaS app and is sent to <code>sts.corp.example</code>. Internal DNS points to the AD FS farm. Windows Integrated Authentication uses her Kerberos ticket, so she sees no login page.","<b>Outside:</b> public DNS points to the <b>Web Application Proxy</b> in the DMZ. It shows a login form and passes requests on to AD FS through port 443.","AD FS checks Ana against a domain controller and collects attributes from AD or SQL. These are <b>incoming claims</b>.","<b>Claim rules</b> for this relying party choose and rename what the app gets: email, employee ID, role.","AD FS signs the token with the <b>token-signing certificate</b> and the browser delivers it. Whoever steals that private key can become any user (\"Golden SAML\")."],
svg:S=>S.svg(820,320,
S.zone(15,15,180,290,"Internet","zn-gray","2 5")+S.box(30,45,150,70,"Ana at home","login form + MFA","node","2")+S.box(30,215,150,70,"SaaS app","relying party","node-blue","5")+
S.zone(215,15,170,290,"DMZ","zn-gold","2")+S.box(230,45,140,80,"Web App Proxy","not in the domain","node-gold","2")+
S.zone(405,15,400,290,"Company network","zn-teal","1 2 3 4 5")+S.box(425,45,165,80,"AD FS farm","2+ servers\nload balanced","node-acc","1 2 3 4 5")+S.box(635,45,155,70,"Ana at her desk","Kerberos ticket","node","1")+S.box(635,145,155,60,"Domain controller","+ SQL attributes","node-vio","3")+S.box(425,160,165,55,"Claim rules","mail, role","node-teal","4")+S.box(425,235,165,55,"Signing key","keep it in an HSM","node-red","5")+
S.line([[635,80],[592,80]],"flow","1")+S.line([[180,80],[228,80]],"flow flow-gold","2")+S.line([[370,80],[423,80]],"flow flow-gold","2")+S.line([[590,110],[633,165]],"flow flow-vio","3")+S.line("M507,125 L507,158","flow flow-teal","4")+S.line([[425,262],[182,255]],"flow flow-red","5"),
"AD FS farm with web application proxy, domain controller, claim rules and signing key serving a SaaS relying party")}},
{code:{t:"Claim rules and checks",lang:"powershell",src:`# Claim rule 1: look up two attributes in AD
c:[Type == "http://schemas.microsoft.com/ws/2008/06/identity/claims/windowsaccountname"]
 => issue(store = "Active Directory",
    types = ("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress", "employeeId"),
    query = ";mail,employeeID;{0}", param = c.Value);

# Claim rule 2: members of a group (matched by SID) become role = approver
c:[Type == "http://schemas.microsoft.com/ws/2008/06/identity/claims/groupsid", Value == "S-1-5-21-1-2-3-1604"]
 => issue(Type = "role", Value = "approver");

# What is configured, and when do the certificates expire?
Get-AdfsRelyingPartyTrust | Select-Object Name, Identifier, Enabled, TokenLifetime
Get-AdfsCertificate | Select-Object CertificateType, Thumbprint, IsPrimary, @{n='Ends';e={$_.Certificate.NotAfter}}

# Metadata that apps read
# https://sts.corp.example/FederationMetadata/2007-06/FederationMetadata.xml
# https://sts.corp.example/adfs/.well-known/openid-configuration`}},
{table:{head:["Hybrid sign-in with Entra ID","How the password is checked","Choose it when"],rows:[["<b>Password hash sync</b>","In the cloud, using a hash of the AD hash, synced every 2 minutes","Default choice. Still works when your data centre is down"],["Pass-through authentication","An agent on-premises asks a domain controller","Passwords must never be stored in the cloud in any form"],["Federation (AD FS)","The browser is sent to your AD FS","Special rules that Entra ID can't do. You run all the servers"]]}},
{cards:[{h:"Parts of AD FS",c:"accent",li:["<b>Relying party trust</b>: an app that accepts your tokens","<b>Claims provider trust</b>: a partner whose logins you accept","<b>WID</b> database for smaller farms, SQL Server for larger ones","Protocols: WS-Federation, SAML 2.0, OAuth 2 and OpenID Connect"]},{h:"Leaving AD FS",c:"teal",li:["Turn on password hash sync","List the apps, and move them to Entra ID in groups","Switch users over step by step with <b>staged rollout</b>","Convert the domain to managed, watch it, then switch off AD FS"]},{h:"Keep it safe until then",c:"red",li:["Treat it like a domain controller (Tier 0)","Turn on <b>extranet smart lockout</b> against password guessing","Signing certificates renew themselves yearly. Apps that don't read metadata will break"]}]}
],
remember:["AD FS turns a Windows login into a signed token with claims.","Claim rules control exactly what each app learns about a user.","Microsoft recommends migrating to Entra ID. Password hash sync is the simplest base."],
traps:["Running a single AD FS server: if it's down, nobody can reach Microsoft 365 or any SaaS app.","Publishing AD FS directly on the internet instead of through a proxy."],
qc:[{q:"What is the Web Application Proxy for?",o:["It stores passwords","It lets outside users reach AD FS without exposing a domain-joined server","It replicates AD","It signs tokens"],a:1,e:"It sits in the DMZ and forwards logins to the internal farm."},{q:"An attacker stole the token-signing private key. What can they do?",o:["Read email only","Create valid tokens for any user, without a password or MFA","Nothing without the krbtgt key","Only log out users"],a:1,e:"This is Golden SAML. Replace the certificate twice and investigate."}]},

{id:"oauth",title:"OAuth 2.0: lending access safely",short:"OAuth 2.0",blurb:"Code flow with PKCE, client credentials, scopes, tokens.",
lede:"OAuth lets an app act for you without ever seeing your password. You approve a limited set of permissions (scopes), and the app gets a short-lived access token for exactly that.",
tags:["authorization code","PKCE","access token","refresh token","scope","client credentials"],
analogy:{icon:"🚗",t:"A valet key",p:"The valet key starts the car and drives it a short way, but doesn't open the boot. You lend the valet key, never your house keys, and you can cancel it without changing the locks."},
blocks:[
{fig:{t:"Authorization code flow with PKCE",sub:"A printing app wants to read Ana's photos",steps:["The app makes a random secret (<b>code verifier</b>) and sends only its SHA-256 hash, the <b>code challenge</b>, along with the browser.","Ana signs in at the authorization server and approves <code>photos.read</code>. The app never sees her password.","The browser returns to the registered redirect URI with a one-time <b>code</b>. The app checks that <code>state</code> is the value it sent.","The app exchanges the code <b>and the original verifier</b> for tokens. Someone who only stole the code can't do this.","It calls the API with the <b>access token</b>. The API checks signature, issuer, audience, expiry and scope. When it expires, the <b>refresh token</b> gets a new one."],
svg:S=>seq(S,["Browser|Ana","Printing app|client","Authorization server|auth.photos.example","Photos API|resource server"],[[1,0,"302 challenge, state=x7",1,"flow flow-teal"],[0,2,"GET /authorize + login + consent",2],[2,0,"302 /callback?code=Spl7…&state=x7",3,"flow flow-teal"],[0,1,"GET /callback",3],[1,2,"POST /token  code + code_verifier",4],[2,1,"access + refresh token",4,"flow flow-teal"],[1,3,"GET /photos  Authorization: Bearer …",5,"flow flow-vio"]],"OAuth authorization code flow with PKCE")}},
{table:{head:["Who needs a token?","Use this flow"],rows:[["Web app, mobile app or single-page app with a user","<b>Authorization code + PKCE</b>"],["A server calling another server, no user","<b>Client credentials</b>"],["A TV or command-line tool with no good browser","<b>Device code</b>: \"go to example.com/device and type WDJB-MJHT\""],["API A calling API B for the same user","<b>Token exchange</b> (RFC 8693), called on-behalf-of by Microsoft"],["Implicit flow, or password grant","<b>Don't</b>. The current security guidance (RFC 9700) advises against both"]]}},
{code:{t:"The real HTTP requests",lang:"bash",src:`# Make the PKCE pair
VERIFIER=$(openssl rand -base64 48 | tr '+/' '-_' | tr -d '=')
CHALLENGE=$(printf %s "$VERIFIER" | openssl dgst -sha256 -binary | openssl base64 | tr '+/' '-_' | tr -d '=')

# 1. Open in the browser
# https://auth.photos.example/authorize?response_type=code&client_id=print-app
#   &redirect_uri=https%3A%2F%2Fprint.example%2Fcallback&scope=photos.read
#   &state=x7&code_challenge=$CHALLENGE&code_challenge_method=S256

# 2. Exchange the code
curl -s https://auth.photos.example/token -d grant_type=authorization_code \\
  -d code="$CODE" -d redirect_uri=https://print.example/callback \\
  -d client_id=print-app -d code_verifier="$VERIFIER"
# {"access_token":"eyJ...","token_type":"Bearer","expires_in":900,"refresh_token":"8xLO..."}

# Service to service, no user
curl -s https://auth.photos.example/token -u batch-job:"$SECRET" \\
  -d grant_type=client_credentials -d scope=reports.read`}},
{cards:[{h:"The tokens",c:"accent",li:["<b>Access token</b>: for the API. Short-lived, 5 to 60 minutes","<b>Refresh token</b>: only for the authorization server. Keep it secret and <b>rotate</b> it on every use","Opaque tokens are checked by asking the server (introspection). JWTs are checked locally"]},{h:"Where to keep them",c:"red",li:["Not in <code>localStorage</code>: one XSS bug leaks everything","Best for browser apps: a small backend (<b>BFF</b>) holds the tokens, and the browser gets an HttpOnly cookie","Mobile: Keychain or Android Keystore"]},{h:"Stronger than bearer",c:"violet",li:["A bearer token works for whoever holds it","<b>DPoP</b> (RFC 9449) and <b>mTLS</b> (RFC 8705) tie a token to the client's key","OAuth 2.1 is a draft that gathers today's best practice: PKCE for everyone, no implicit, no password grant"]}]}
],
remember:["Code flow + PKCE for users, client credentials for machines.","Compare redirect URIs exactly, and check state.","A scope limits the app. The API must still check what the user may do."],
traps:["Using an access token as proof of who logged in. Use an ID token.","Putting a client secret in a mobile or browser app, where anyone can read it."],
qc:[{q:"What does PKCE protect against?",o:["Weak passwords","A stolen authorization code being exchanged by someone else","Expired tokens","SQL injection"],a:1,e:"The thief doesn't have the code verifier."},{q:"A nightly job calls an API, with no user involved. Which flow?",o:["Authorization code","Client credentials","Device code","Implicit"],a:1,e:"The job authenticates as itself."}]},

{id:"oidc",title:"OpenID Connect and JWTs: login for the modern web",short:"OIDC & JWT",blurb:"ID tokens, claims, JWKS, validation, logout.",
lede:"OpenID Connect adds one thing to OAuth: an <b>ID token</b>, a signed JSON document that says who signed in, when and how. It's behind most \"Sign in with…\" buttons, and it's also how GitHub Actions and Kubernetes pods log in to AWS without stored keys.",
tags:["ID token","JWT","JWKS","claims","nonce","discovery"],
analogy:{icon:"🪪",t:"A name badge with a hologram",p:"Anyone can read the badge, so don't print secrets on it. The hologram (signature) proves who issued it. You still check that it was issued for <b>this</b> event (audience) and for <b>today</b> (expiry)."},
blocks:[
{fig:{t:"GitHub Actions deploys to AWS without stored keys",sub:"OIDC between machines",steps:["The workflow starts with <code>id-token: write</code> permission and asks GitHub for a token with the audience <code>sts.amazonaws.com</code>.","GitHub signs a short-lived JWT. Its <code>sub</code> says exactly which repo and branch is running.","The job sends it to AWS STS with <code>AssumeRoleWithWebIdentity</code>.","STS gets GitHub's public keys through the discovery document and <b>JWKS</b> URL, finds the one matching <code>kid</code>, and checks the signature.","The role's trust policy compares <code>aud</code> and <code>sub</code>. If they match, the job gets AWS keys for an hour. There's nothing to leak or rotate."],
svg:S=>seq(S,["Workflow job|repo shop/api, main","GitHub OIDC|token.actions…","AWS STS|your account","IAM role|trust policy"],[[0,1,"token for aud=sts…",1],[1,0,"JWT sub=repo:shop/api…",2,"flow flow-teal"],[0,2,"AssumeRoleWithWebIdentity(JWT, role)",3,"flow flow-vio"],[2,1,"GET JWKS → public key for kid",4,"flow flow-blue"],[2,3,"do aud and sub match?",5,"flow flow-gold"],[2,0,"temporary AWS keys, 1 hour",5,"flow flow-teal"]],"GitHub Actions OIDC token exchanged for temporary AWS credentials")}},
{widget:{t:"JWT inspector",sub:"Everything stays in this page. Edit the token, or try the examples, and see which checks fail. The signature itself isn't verified here.",
html:`<div class="wg-row" id="jwB"></div><div class="wg-row"><label>Expected audience <input type="text" id="jwA" value="shop-web" style="width:150px"></label><label>Expected issuer <input type="text" id="jwS" value="https://login.example" style="width:210px"></label></div><textarea id="jwT" rows="4" aria-label="JWT" style="width:100%;font-family:var(--font-mono);font-size:.8rem;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink)"></textarea><div class="out" id="jwO"></div>`,
init(root,{$,esc}){const now=()=>Math.floor(Date.now()/1000),b=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),mk=(h,p)=>b(h)+"."+b(p)+"."+(h.alg==="none"?"":"c2lnbmF0dXJlLWRlbW8");
const base=()=>({iss:"https://login.example",sub:"u-7d2e",aud:"shop-web",iat:now()-60,exp:now()+840,nonce:"n-41",name:"Ana Ruiz",amr:["pwd","mfa"]}),H={alg:"RS256",kid:"2026-12",typ:"JWT"};
const ex=[["Good token",()=>mk(H,base())],["Expired",()=>mk(H,{...base(),iat:now()-7200,exp:now()-3600})],["Wrong audience",()=>mk(H,{...base(),aud:"other-app"})],["alg: none",()=>mk({alg:"none",typ:"JWT"},base())]];
const t=$("#jwT",root);$("#jwB",root).innerHTML=ex.map((e,k)=>`<button type="button" class="btn ghost" data-k="${k}">${e[0]}</button>`).join("");
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/")))));
const draw=()=>{try{const p=t.value.trim().split(".");if(p.length!==3)throw Error("A signed JWT has three parts separated by dots. This one has "+p.length+".");const h=dec(p[0]),c=dec(p[1]),aud=[].concat(c.aud||[]);const ck=[["Algorithm allowed (RS256 or ES256)",["RS256","ES256"].includes(h.alg),h.alg],["Issuer",c.iss===$("#jwS",root).value.trim(),c.iss],["Audience",aud.includes($("#jwA",root).value.trim()),aud.join(", ")],["Not expired",c.exp>now(),c.exp?new Date(c.exp*1000).toLocaleString():"no exp claim"]];
$("#jwO",root).innerHTML=`Header: <code>${esc(JSON.stringify(h))}</code><br>Claims: <code>${esc(JSON.stringify(c))}</code><br><br>`+ck.map(x=>`<span class="pill ${x[1]?"ok":"bad"}">${x[1]?"pass":"fail"}</span> ${x[0]}: <code>${esc(String(x[2]))}</code>`).join("<br>")+`<br><b>${ck.every(x=>x[1])?"Next: verify the signature with the issuer's public key.":"Reject this token."}</b>`;}catch(e){$("#jwO",root).innerHTML='<span class="pill bad">Can\'t read this token</span> '+esc(e.message);}};
root.querySelectorAll("[data-k]").forEach(x=>x.addEventListener("click",()=>{t.value=ex[+x.dataset.k][1]();draw();}));root.querySelectorAll("input,textarea").forEach(x=>x.addEventListener("input",draw));t.value=ex[0][1]();draw();}}},
{table:{head:["Claim","Meaning","What to check"],rows:[["iss","Who issued it","Exactly the issuer you configured"],["sub","The user's stable ID at that issuer","Store <code>iss</code> + <code>sub</code> as the user's key"],["aud","Who it's for","Must contain your client ID"],["exp / iat / nbf","Expires, issued, not before","Allow about a minute of clock difference"],["nonce","Random value from your login request","Must match, which stops replay"],["acr / amr","How strongly, and by which method","Require MFA for sensitive actions"],["azp","The client that asked for the token","Check it when there are several audiences"]]}},
{cards:[{h:"SAML or OIDC?",c:"blue",li:["New app, mobile or API: <b>OIDC</b>","Company SaaS that only offers SAML: <b>SAML</b>","Support both by putting an identity broker in front (Keycloak, Entra ID, Okta, Cognito)"]},{h:"JWT mistakes",c:"red",li:["Accepting <code>alg: none</code>, or letting the token pick the algorithm","Using an RSA public key as an HMAC secret (RS256 → HS256)","Putting secrets in claims: the content is only encoded, not encrypted"]},{h:"Logging out is hard",c:"gold",li:["A JWT stays valid until <code>exp</code>: keep lifetimes short","<b>RP-initiated logout</b> ends the session at the provider","<b>Back-channel logout</b> tells the other apps, server to server"]}]}
],
remember:["The ID token is for the app. The access token is for the API.","Check signature, iss, aud, exp and nonce, with a fixed list of algorithms.","Workload identity with OIDC replaces stored cloud keys."],
traps:["Sending the ID token to an API as if it were an access token.","Writing a GitHub trust policy with <code>sub</code> = <code>repo:shop/*</code>: every repo and branch there can then deploy."],
qc:[{q:"A JWT's content can be read by anyone who has it. Is that a flaw?",o:["Yes, the signature is broken","No. It's signed, not encrypted, so don't put secrets in it","Only with RS256","Only without TLS"],a:1,e:"The signature protects against changes, not against reading."},{q:"Where does an API find the key to check a JWT?",o:["Inside the token","At the issuer's JWKS URL, using the kid","In the user's browser","In DNS"],a:1,e:"The discovery document at /.well-known/openid-configuration points to the JWKS."}]},

{id:"mfa",title:"MFA, passkeys, provisioning and choosing a design",short:"MFA & design",blurb:"TOTP, WebAuthn, SCIM, and a complete company setup.",
lede:"Logging in is only half the job. Accounts also have to appear on the first day and disappear on the last one, and the login must resist phishing. Here the pieces come together in one design.",
tags:["MFA","passkeys","WebAuthn","TOTP","SCIM","conditional access"],
analogy:{icon:"🔑",t:"A key that only fits the real door",p:"You can read a 6-digit code out to a fake website, and it works for the thief. A passkey is cut for one address only: at a look-alike door it simply doesn't turn, even if you're fooled."},
blocks:[
{fig:{t:"Identity in a 2,000-person company",sub:"From first day to last day",steps:["<b>HR is the source.</b> A new contract in the HR system creates Ana's account in the directory, with department and manager.","<b>SCIM</b> creates her account in each SaaS app and sets her groups. Nobody opens a ticket.","Ana signs in at the identity provider with a <b>passkey</b>. <b>Conditional access</b> looks at device, location and risk, then allows, asks for more, or blocks.","Apps trust the provider: <b>SAML or OIDC</b> for SaaS, <b>IAM Identity Center</b> for AWS accounts, <b>Kerberos</b> for older internal apps.","<b>Last day:</b> HR closes the record. The account is disabled, sessions are ended and SCIM removes access everywhere within minutes."],
svg:S=>S.svg(820,310,
S.box(15,30,140,70,"HR system","source of truth","node-gold","1 5")+S.box(15,200,140,80,"Ana","passkey on her\nlaptop and phone","node","3")+S.box(230,30,180,70,"Directory","AD or Entra ID","node-vio","1 5")+S.box(230,195,180,90,"Identity provider","conditional access\ndevice · place · risk","node-acc","2 3 4 5")+
S.box(545,15,255,62,"SaaS: Slack, Salesforce","SAML / OIDC + SCIM","node-blue","2 4 5")+S.box(545,120,255,62,"AWS accounts","IAM Identity Center","node-teal","4")+S.box(545,225,255,62,"Older internal apps","Kerberos or LDAP","node-ghost","4")+
S.line([[155,65],[228,65]],"flow flow-gold","1 5")+S.line("M320,100 L320,193","flow flow-vio","1 5")+S.line([[155,240],[228,240]],"flow","3")+S.line([[410,215],[543,60]],"flow flow-blue","2 4 5")+S.line([[410,238],[543,155]],"flow flow-teal","4")+S.line([[410,262],[543,256]],"flow","4"),
"HR-driven identity lifecycle with directory, identity provider, SaaS, AWS and older apps")}},
{table:{head:["Second factor","Stops password reuse","Stops phishing","Notes"],rows:[["SMS code","Yes","No","SIM swapping. Better than nothing"],["TOTP app (RFC 6238)","Yes","No","6 digits from HMAC(secret, time ÷ 30 s). The server stores the secret"],["Push approval","Yes","No","Use number matching, or tired users tap Approve"],["<b>Passkey / FIDO2 key</b>","Yes","<b>Yes</b>","Signs a challenge tied to the website's domain. The server stores only a public key"],["Smart card / certificate","Yes","Yes","Strong, but needs a PKI"]]}},
{code:{t:"Passkey login and SCIM in practice",lang:"javascript",src:`// Browser: ask the device to sign the server's random challenge
const cred = await navigator.credentials.get({
  publicKey: {
    challenge: challengeFromServer,      // random, used once
    rpId: "shop.example",                // the passkey only works on this domain
    userVerification: "required"         // fingerprint, face or PIN
  }
});
// Server checks: challenge, origin, rpId hash, signature with the stored public key

// SCIM 2.0: the identity provider creates, then disables, a user in a SaaS app
POST /scim/v2/Users
{ "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
  "userName": "ana@corp.example", "externalId": "7d2e-41aa", "active": true }

PATCH /scim/v2/Users/2819c223
{ "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
  "Operations": [{ "op": "replace", "path": "active", "value": false }] }`}},
{cards:[{h:"Password rules today (NIST 800-63B)",c:"teal",li:["Long beats complicated. Allow at least 64 characters","Don't force regular changes. Change after a leak","Block passwords found in known breaches"]},{h:"Who may do what",c:"violet",li:["<b>RBAC</b>: by role. Simple, start here","<b>ABAC</b>: by attributes such as department = owner","<b>ReBAC</b>: by relationship, such as \"editor of this folder\"","Admin rights: only when needed, and time-limited (<b>JIT</b>)"]},{h:"Don't lock yourself out",c:"red",li:["Keep two <b>break-glass</b> accounts outside SSO, with hardware keys","Alert whenever one is used","Account recovery is the weakest door: protect the help desk too"]}]}
],
remember:["Passkeys resist phishing because they're tied to the domain.","SSO without automatic removal leaves old accounts behind. Add SCIM.","One identity provider, connected to everything, with emergency accounts for when it fails."],
traps:["Requiring MFA everywhere, then letting the help desk reset it after one phone call.","Assuming that disabling a user ends sessions. Revoke tokens as well."],
qc:[{q:"Why can't a fake website use your passkey?",o:["It's too long","The browser only offers it for the domain it was created for","It expires every 30 seconds","It's stored on the server"],a:1,e:"The domain is part of what is checked and signed."},{q:"People who left months ago still have accounts in a SaaS app. What's missing?",o:["A longer password","Automatic deprovisioning, for example with SCIM","A VPN","Another IdP"],a:1,e:"SSO blocks their login, but accounts, API keys and data access can remain."}]}
],
conceptCats:{found:"Foundations",ldap:"LDAP & AD",krb:"Kerberos",fed:"SAML & federation",oauth:"OAuth, OIDC & JWT",sec:"Attacks & defence"},
concepts:[
["Authentication (authn)","found","Checking who someone is.",""],
["Authorisation (authz)","found","Deciding what someone may do.",""],
["Identity provider (IdP)","found","The system that checks logins and vouches for users.","Entra ID, Okta, Keycloak, AD FS"],
["Single sign-on (SSO)","found","One login that opens many apps.",""],
["Federation","found","Trusting logins made by another organisation or system.",""],
["Session","found","Server-side memory that you're signed in, linked to a cookie.","Set-Cookie: sid=…; HttpOnly"],
["Argon2id","found","A slow, memory-hungry password hash. The current first choice.","m=19456,t=2,p=1"],
["Salt","found","Random data stored with each hash, so equal passwords look different.",""],
["Pepper","found","A secret added to all hashes and kept outside the database.",""],
["RBAC","found","Permissions given through roles.",""],
["ABAC","found","Permissions decided from attributes of user, resource and context.",""],
["SCIM","found","A standard REST API for creating, changing and removing accounts.","PATCH /scim/v2/Users/{id}"],
["RADIUS","found","A protocol that checks access to Wi-Fi, VPN and network devices.","UDP 1812 / 1813"],
["Passkey","found","A key pair tied to one website and unlocked on your device. Resists phishing.","navigator.credentials.get()"],
["TOTP","found","A 6-digit code from a shared secret and the time.","RFC 6238, 30 s"],
["LDAP","ldap","The protocol for searching and changing a directory.","ldapsearch -H ldaps://…"],
["Distinguished name (DN)","ldap","The full path of an entry in the tree.","CN=Ana Ruiz,OU=Finance,DC=corp,DC=example"],
["Bind","ldap","The LDAP operation that authenticates a connection.","result 49 = wrong credentials"],
["Search filter","ldap","A bracketed expression that selects entries.","(&(objectClass=user)(mail=*))"],
["LDAPS","ldap","LDAP inside TLS from the first byte.","port 636"],
["StartTLS","ldap","Upgrades a plain LDAP connection on port 389 to TLS.",""],
["Global Catalog","ldap","A partial copy of every object in an AD forest.","port 3268 / 3269"],
["Domain controller","ldap","A server that holds the AD database and answers logins.","nltest /dsgetdc:corp.example"],
["Forest","ldap","The top AD container and the real security boundary.",""],
["FSMO roles","ldap","Five jobs that only one controller does at a time.","netdom query fsmo"],
["Group Policy","ldap","Central settings applied to computers and users.","gpresult /r"],
["SID","ldap","The permanent identifier Windows uses in permissions.","S-1-5-21-…-1104"],
["gMSA","ldap","A service account whose password AD manages.","New-ADServiceAccount"],
["NTLM","ldap","The old challenge-response login. Avoid it.",""],
["KDC","krb","Key Distribution Center: issues tickets. Runs on every domain controller.","port 88"],
["TGT","krb","Ticket-granting ticket: proves you logged in, and is used to get other tickets.","klist"],
["Service ticket","krb","A ticket for one service, encrypted with that service's key.",""],
["SPN","krb","The name of a service, linked to the account that runs it.","HTTP/web.corp.example"],
["PAC","krb","The part of a Windows ticket that lists the user's SIDs and groups.",""],
["Keytab","krb","A file with a service's Kerberos keys, used on Linux.","klist -kte /etc/krb5.keytab"],
["Pre-authentication","krb","Proving the password before the KDC answers, with an encrypted timestamp.",""],
["Clock skew","krb","Time difference between machines. Kerberos allows 5 minutes.","w32tm /query /status"],
["Constrained delegation","krb","Lets a service act for a user, but only towards named services.",""],
["SPNEGO","krb","How browsers use Kerberos over HTTP.","WWW-Authenticate: Negotiate"],
["SAML assertion","fed","Signed XML that states who the user is, with attributes.",""],
["Service provider (SP)","fed","The app that receives and checks the assertion.",""],
["ACS URL","fed","Assertion Consumer Service: the address where the app receives the response.","POST /saml/acs"],
["Entity ID","fed","The unique name of an IdP or SP. It must match exactly.",""],
["RelayState","fed","A value that brings the user back to the page they wanted.",""],
["Metadata","fed","An XML file with entity ID, URLs and certificates, used to set up trust.","FederationMetadata.xml"],
["AD FS","fed","Microsoft's federation server: turns AD logins into SAML, WS-Fed or OIDC tokens.",""],
["Relying party trust","fed","The AD FS entry for an app that accepts its tokens.","Get-AdfsRelyingPartyTrust"],
["Claim","fed","One statement about a user, such as email or role.",""],
["Web Application Proxy","fed","A DMZ server that publishes AD FS to the internet.",""],
["Password hash sync","fed","Copies a protected hash of AD hashes to Entra ID so it can check logins itself.",""],
["Access token","oauth","Allows a call to an API. Short-lived.","Authorization: Bearer …"],
["Refresh token","oauth","Gets new access tokens without another login. Rotate it on each use.",""],
["ID token","oauth","A JWT that tells the app who signed in.",""],
["Scope","oauth","A permission the app asks for.","scope=openid profile photos.read"],
["PKCE","oauth","Ties the authorization code to the app that started the login.","code_challenge_method=S256"],
["Client credentials","oauth","The flow for machines with no user.","grant_type=client_credentials"],
["Device code flow","oauth","Login for TVs and command lines, using a second device.","RFC 8628"],
["JWT","oauth","Signed JSON: header.payload.signature, each base64url encoded.","RFC 7519"],
["JWKS","oauth","The issuer's list of public keys. Cache it, and reload it for an unknown kid.","/.well-known/jwks.json"],
["Discovery document","oauth","JSON listing an OIDC provider's URLs and features.","/.well-known/openid-configuration"],
["state and nonce","oauth","Random values: state protects the redirect, nonce protects the ID token.",""],
["Token introspection","oauth","Asking the authorization server whether a token is active.","RFC 7662"],
["DPoP","oauth","Ties a token to a key the client holds, so a stolen token is useless.","RFC 9449"],
["BFF","oauth","Backend for frontend: keeps tokens on the server, so the browser only has a cookie.",""],
["Kerberoasting","sec","Requesting service tickets to crack weak service passwords offline.","Event 4769 with RC4 (0x17)"],
["Golden ticket","sec","A forged TGT made with the stolen krbtgt key.",""],
["Pass the hash","sec","Logging in with a stolen NTLM hash, without the password.",""],
["Golden SAML","sec","Forged assertions made with a stolen signing key.",""],
["Password spraying","sec","Trying one common password on many accounts to avoid lockouts.",""],
["MFA fatigue","sec","Sending push requests until someone approves. Use number matching.",""],
["Conditional access","sec","Rules that look at device, location and risk before allowing a login.",""],
["Break-glass account","sec","An emergency admin account that works when SSO is down.",""]
],
bank:[
{d:"found",q:"A leaked database contains unsalted SHA-1 password hashes. What should the new system use?",o:["SHA-512 without a salt","Argon2id with a unique salt per user","AES encryption with one key","Base64"],a:1,e:"Slow, memory-hard hashing with a salt makes guessing expensive."},
{d:"found",q:"Users type MFA codes into a perfect copy of your login page, and attackers use them within seconds. What stops this?",o:["Longer codes","Passkeys or FIDO2 security keys","SMS instead of an app","Changing passwords every month"],a:1,e:"WebAuthn signatures are tied to the real domain, so there's nothing useful to steal."},
{d:"found",q:"Employees receive ten push requests at 3 a.m. until one taps Approve. Which control helps most directly?",o:["Number matching","A longer password","LDAPS","A shorter session"],a:0,e:"The person must type the number shown on the real login screen."},
{d:"found",q:"An employee leaves. SSO is disabled, but they still use a SaaS app through an API key. What was missing?",o:["TLS","Deprovisioning of the account and its keys","A second IdP","Kerberos"],a:1,e:"Use SCIM to deactivate the account, and include API keys in the process."},
{d:"found",q:"Which are phishing-resistant? Choose 2.",o:["FIDO2 security key","Certificate on a smart card","TOTP app","SMS code"],a:[0,1],e:"Both sign a challenge tied to the real connection. Codes can be passed on to a fake site."},
{d:"found",q:"The identity provider is down and nobody can reach the AWS console. What should have existed?",o:["A shared root password in chat","Tested break-glass accounts outside SSO","More SaaS apps","Longer sessions for all"],a:1,e:"Emergency access must not depend on the system that failed."},
{d:"found",q:"Two users have the same password but different stored hashes. Why?",o:["A bug","Each hash uses its own salt","TLS changes it","The usernames differ"],a:1,e:"Salts stop attackers from using precomputed tables or spotting reused passwords."},
{d:"found",q:"What does NIST advise about regular password changes?",o:["Every 30 days","Only when there's evidence of a leak","Every login","Every 90 days for admins only"],a:1,e:"Forced changes lead to weak, predictable passwords."},
{d:"dir",q:"An app builds \"(uid=\" + input + \")\". Someone enters *)(objectClass=*. What is this?",o:["LDAP injection: escape the input as RFC 4515 describes","A normal wildcard search","A Kerberos error","A replay attack"],a:0,e:"Escape *, (, ), \\ and NUL before building the filter."},
{d:"dir",q:"A security scan sees passwords in clear text on port 389. What is the fix?",o:["Use port 3268","Use LDAPS or StartTLS and refuse simple binds without TLS","Use longer DNs","Turn off DNS"],a:1,e:"A simple bind sends the password as it is. TLS protects it."},
{d:"dir",q:"Which filter finds users in IT who have an email address?",o:["(|(department=IT)(mail=*))","(&(objectClass=user)(department=IT)(mail=*))","(department=IT&mail)","(!(department=IT))"],a:1,e:"& means all conditions must be true. mail=* means the attribute exists."},
{d:"dir",q:"An LDAP query against AD stops at exactly 1,000 results. Why?",o:["The licence","The server's page limit: use the paged results control","A broken index","The group is full"],a:1,e:"MaxPageSize is 1,000 by default."},
{d:"dir",q:"What is the real security boundary in Active Directory?",o:["The OU","The domain","The forest","The site"],a:2,e:"An attacker who controls one domain can usually take over the whole forest."},
{d:"dir",q:"A user's account keeps getting locked. Where do you look first?",o:["Event 4740 on the PDC Emulator, for the source computer","The SaaS audit log","The DHCP server","The krbtgt account"],a:0,e:"Often it's an old password saved on a phone, in a service or in a scheduled task."},
{d:"dir",q:"Why should permissions go to groups and not to users?",o:["Groups are encrypted","A job change becomes one group change instead of hundreds of edits","Users can't have SIDs","It's required by LDAP"],a:1,e:"It's easier to manage, audit and remove."},
{d:"dir",q:"A team wants Group Policy and LDAP for 50 legacy servers in AWS, without running domain controllers. What fits?",o:["Cognito user pools","AWS Managed Microsoft AD","IAM users","Entra ID alone"],a:1,e:"It's real Active Directory run by AWS. Cognito and Entra ID don't offer Group Policy or domain join of this kind."},
{d:"krb",q:"After a power cut, every domain login on one server fails with KRB_AP_ERR_SKEW. What is the cause?",o:["Its clock is more than 5 minutes off","DNS is empty","The password expired","The PAC is too big"],a:0,e:"Kerberos uses timestamps to stop replays."},
{d:"krb",q:"Users reach a site by IP address and are asked for a password, but by name it works silently. Why?",o:["TLS is off","There's no SPN for an IP address, so Kerberos isn't used","The TGT is expired","The firewall blocks 443"],a:1,e:"Kerberos needs a service name to look up."},
{d:"krb",q:"Which account should be reset twice after a domain compromise?",o:["Guest","krbtgt","The PDC's computer account","Each user's"],a:1,e:"The KDC accepts the current and the previous key, so only the second reset makes forged tickets useless."},
{d:"krb",q:"Best protection against Kerberoasting?",o:["Long random service passwords, ideally gMSAs, with AES only","A shorter TGT lifetime","LDAPS","Hiding SPNs"],a:0,e:"Any domain user can request the ticket, so the password must be impossible to crack."},
{d:"krb",q:"A web tier must query SQL Server as the logged-in user. What is the safest way?",o:["Unconstrained delegation","Constrained or resource-based delegation to that SQL SPN only","Store users' passwords","Use one shared admin"],a:1,e:"It limits where the web server may act for users."},
{d:"krb",q:"Ana's account was disabled at 10:00, but her open file share still works at 10:20. Why?",o:["A bug in AD","Her service ticket is still valid, and the file server doesn't ask the KDC","SMB ignores accounts","Her password is cached"],a:1,e:"Tickets last up to 10 hours. Close the sessions on the servers for immediate effect."},
{d:"krb",q:"After the 2026 Windows updates, an old Linux appliance can't authenticate. The account has RC4 keys only. What is the proper fix?",o:["Turn off the updates","Enable AES on the account, reset its password and create a new keytab","Open port 389","Raise the clock skew"],a:1,e:"Resetting the password creates AES keys, and the keytab must match them."},
{d:"krb",q:"What can the client do with its TGT?",o:["Read its contents","Show it to the KDC to get service tickets","Decrypt service tickets","Log in to the KDC as admin"],a:1,e:"The TGT is encrypted with the krbtgt key, so only the KDC can read it."},
{d:"fed",q:"A SAML app accepts responses without checking the audience. What is the risk?",o:["Slow login","Another app that gets a user's assertion could use it here","Lost RelayState","No single sign-on"],a:1,e:"The assertion was signed by the right IdP, but for someone else."},
{d:"fed",q:"Which value brings the user back to the page they first asked for?",o:["NameID","RelayState","Audience","Issuer"],a:1,e:"Treat it as untrusted: only allow your own URLs, or it becomes an open redirect."},
{d:"fed",q:"Microsoft 365 logins must still work when your data centre is offline. Which sign-in method?",o:["AD FS with one server","Password hash synchronisation","Pass-through authentication","NTLM"],a:1,e:"Entra ID can check the password itself. The other two need your servers."},
{d:"fed",q:"An app suddenly rejects all AD FS tokens a year after setup. What is the most likely cause?",o:["AD FS automatically replaced its token-signing certificate","The users' passwords expired","DNS TTL","Too many claims"],a:0,e:"Let the app read the federation metadata, or update the certificate by hand."},
{d:"fed",q:"What does a claim rule do in AD FS?",o:["Balances load","Selects and transforms the attributes sent to an app","Encrypts the database","Creates user accounts"],a:1,e:"Rules run for each relying party trust."},
{d:"fed",q:"200 employees need access to 30 AWS accounts with their company login. Best choice?",o:["IAM users in each account","IAM Identity Center connected to the company IdP","One shared IAM user","Cognito user pools"],a:1,e:"It gives central permission sets and temporary credentials. SCIM can sync users and groups."},
{d:"fed",q:"Which is true about AD FS today?",o:["It's the recommended choice for new projects","Microsoft recommends migrating to Entra ID, though AD FS still ships with Windows Server","It needs no servers","It only supports WS-Federation"],a:1,e:"It's still present and supported, but new investment goes into Entra ID."},
{d:"fed",q:"SAML login works on one app server but fails randomly behind a load balancer with \"unknown InResponseTo\". Fix?",o:["Disable signatures","Share the session or request state between servers","Use IdP-initiated login","A longer certificate"],a:1,e:"The response reached a server that didn't create the request. Use a shared store."},
{d:"oauth",q:"A single-page app uses the implicit flow. What should replace it?",o:["The password grant","Authorization code with PKCE, ideally with a backend holding the tokens","Client credentials in the browser","Basic auth"],a:1,e:"Implicit puts tokens in the URL. RFC 9700 advises against it."},
{d:"oauth",q:"An API gets a token with a valid signature, but aud is another API. What should it do?",o:["Accept it","Reject it","Ask for a refresh token","Ignore exp too"],a:1,e:"A token is only valid for the audience it names."},
{d:"oauth",q:"A refresh token with rotation is used twice. What should the server do?",o:["Nothing","Treat it as stolen and cancel the whole token family","Extend its lifetime","Send it by email"],a:1,e:"Either the thief or the user has an old token. Cancel them all and ask for a new login."},
{d:"oauth",q:"Which claim pair identifies a user safely across logins?",o:["email + name","iss + sub","aud + exp","kid + alg"],a:1,e:"Email addresses change and can be reassigned. sub is unique and stable at each issuer."},
{d:"oauth",q:"A CI pipeline stores long-lived AWS keys as secrets. What is better?",o:["Rotate them yearly","OIDC federation with a role trusted for that repo and branch","Put them in the code","Share one key for all repos"],a:1,e:"Short-lived credentials leave nothing to leak."},
{d:"oauth",q:"A library accepts a token whose header says alg: HS256, checked with the RSA public key as the secret. What is this?",o:["Normal","An algorithm confusion attack: fix the allowed algorithms on the server","A clock problem","PKCE"],a:1,e:"The public key is public, so anyone could sign with it."},
{d:"oauth",q:"An app shows \"Sign in with Example\" and treats any valid access token as a login. Why is that wrong?",o:["Access tokens are too short","A token issued to another app could be used to log in here","It breaks CORS","It's fine"],a:1,e:"Use OpenID Connect and check the ID token's aud and nonce."},
{d:"oauth",q:"What must an authorization server do with redirect URIs?",o:["Accept any subdomain","Compare them exactly with the registered ones","Accept http for speed","Ignore them with PKCE"],a:1,e:"Loose matching lets attackers have codes sent to their own page."},
{d:"oauth",q:"An access token is a JWT valid for 24 hours. A user is blocked, but can still call the API. Best improvement?",o:["Short lifetimes of 5–15 minutes with refresh tokens","Longer tokens","Remove the signature","Put the password in the token"],a:0,e:"Refreshing fails once the user is blocked. For instant effect, add introspection or a deny list."}
]
};
// ---------- Under the hood ----------
window.GUIDE._seq=seq;
window.GUIDE.modules.push({id:"internals",title:"Under the hood: bytes, keys and attacks",short:"Internals",blurb:"Key derivation, XML signatures, JWT crypto, WebAuthn bytes.",
lede:"Here is what's actually inside the messages: how a password becomes a Kerberos key, why XML signatures are so easy to get wrong, and what a passkey really signs. Most famous identity attacks turn out to be one skipped check.",
tags:["AES-CTS","XSW","base64url","JWKS rotation","authenticatorData","event IDs"],
analogy:{icon:"🔬",t:"Reading the banknote",p:"Anyone can use a banknote. A cashier knows three quick checks. A forger knows exactly which checks cashiers skip. This module teaches you all of them."},
blocks:[
{fig:{t:"XML signature wrapping, step by step",sub:"Why \"the signature is valid\" isn't enough",steps:["The IdP signs the assertion with ID <code>_c7f1</code>. The signature only says: \"the element with this ID hasn't changed\".","An attacker who can log in as a normal user takes their own signed response and <b>adds a second assertion</b> with <code>NameID = admin</code>.","The original, still signed, is moved somewhere harmless in the document, for example under an Extensions element.","The signature library finds <code>_c7f1</code>, checks it and says: <b>valid</b>.","The app's own code then reads the <b>first</b> assertion it finds: the forged one. The fix: only use the exact element that was verified, reject several assertions, and check the schema first."],
svg:S=>S.svg(820,310,
S.zone(15,15,360,280,"SAML response after the attack","zn-gray","1 2 3")+S.box(35,48,320,70,"Assertion _evil","NameID: admin · no signature","node-red","2 5")+S.zone(35,135,320,145,"Extensions","zn-gold","3")+S.box(55,165,280,48,"Assertion _c7f1","NameID: mallory","node-teal","1 3 4")+S.box(55,222,280,46,"Signature","Reference URI = #_c7f1","node-acc","1 4")+
S.box(500,165,290,75,"Signature library","finds #_c7f1 → valid","node-teal","4")+S.box(500,48,290,75,"App code","getElementsByTag(\"Assertion\")[0]\n→ welcome, admin","node-red","5")+
S.line([[335,190],[498,200]],"flow flow-teal","4")+S.line([[355,85],[498,85]],"flow flow-red","5"),
"XML signature wrapping attack where the library verifies one assertion and the app reads another")}},
{table:{head:["Detail","How it really works","Why you care"],rows:[
["Kerberos AES key","PBKDF2-HMAC-SHA1, 4,096 rounds, salt = REALM + username, then a final derivation step","Renaming an account changes the salt, so old keytabs stop working"],
["Kerberos RC4 key","Simply the NT hash: MD4 of the UTF-16 password, no salt","Fast to crack, and a stolen hash is already the key"],
["Ticket encryption types","17 = AES128, 18 = AES256, 23 = RC4 (0x17)","Look for 0x17 in event 4769"],
["Token size limit","A Windows token holds at most about 1,015 groups; MaxTokenSize is 48,000 bytes","Users in hundreds of groups get HTTP 400 \"header too long\""],
["LDAP on the wire","ASN.1 BER. A bind is <code>30 …</code> (sequence), message ID, then <code>60 …</code> (bind request)","Wireshark decodes it with the filter <code>ldap</code>"],
["SAML redirect binding","XML → raw DEFLATE → base64 → URL encode. The signature goes in separate query parameters","To read a request: URL-decode, base64-decode, inflate"],
["JWT signature","Over the bytes <code>base64url(header) + \".\" + base64url(payload)</code>","No XML tricks, because you verify the exact text you received"],
["RS256 or ES256","RSA signature 256 bytes, ECDSA P-256 signature 64 bytes","ES256 makes smaller tokens. RS256 verifies faster"],
["WebAuthn signature","Over <code>authenticatorData + SHA-256(clientDataJSON)</code>","clientDataJSON contains the challenge and the origin. That is the phishing protection"],
["authenticatorData","32 bytes rpId hash, 1 byte flags (user present, user verified), 4 bytes counter","A counter that goes backwards can mean a cloned key. Synced passkeys often send 0"]]}},
{code:{t:"Take tokens apart by hand",lang:"bash",src:`# Read a JWT (no verification!)
jwt="eyJhbGciOi..."
cut -d. -f2 <<<"$jwt" | python3 -c 'import sys,base64,json
s=sys.stdin.read().strip(); print(json.dumps(json.loads(base64.urlsafe_b64decode(s+"="*(-len(s)%4))),indent=2))'

# Which keys does the issuer publish right now?
curl -s https://login.example/.well-known/openid-configuration | jq -r .jwks_uri | xargs curl -s | jq '.keys[] | {kid,kty,alg}'

# Read a SAMLRequest from a redirect URL
python3 -c 'import sys,base64,zlib,urllib.parse as u
print(zlib.decompress(base64.b64decode(u.unquote(sys.argv[1])),-15).decode())' "$SAMLREQUEST"

# Check a TOTP code yourself (base32 secret)
oathtool --totp -b JBSWY3DPEHPK3PXP

# Watch a Kerberos login on the wire
tshark -i eth0 -f 'port 88' -Y kerberos -T fields -e kerberos.msg_type -e kerberos.CNameString -e kerberos.SNameString`}},
{table:{head:["Windows event ID","Meaning","What to watch for"],rows:[["4768","TGT requested","Many failures from one address: password spraying. No pre-authentication: AS-REP roasting"],["4769","Service ticket requested","One user asking for many SPNs with encryption 0x17: Kerberoasting"],["4771","Pre-authentication failed","Code 0x18 = wrong password"],["4624 / 4625","Login succeeded / failed","Type 3 = network, type 10 = remote desktop"],["4740","Account locked","The caller computer name"],["4662","Directory object accessed","Replication rights used by something that isn't a domain controller: DCSync"]]}},
{cards:[{h:"Rotating signing keys",c:"teal",li:["Publish the new key in the JWKS first, and wait for caches to refresh","Then sign with it","Remove the old key only after the last old token has expired","Clients: reload the JWKS on an unknown <code>kid</code>, but limit how often"]},{h:"Cookies and browsers",c:"blue",li:["SAML posts across sites, so a <code>SameSite=Lax</code> cookie isn't sent with it","State needed at the ACS URL needs <code>SameSite=None; Secure</code>, or a server-side store","Change the session ID after login, to stop session fixation"]},{h:"Comparing secrets",c:"red",li:["Use a constant-time comparison for tokens and codes","Random values: at least 128 bits from a secure generator","Store API keys and refresh tokens as hashes"]}]}
],
remember:["Use only what was verified, and verify everything you use.","A Kerberos key comes from the password, so a weak password makes every ticket weak.","A passkey signs the website's origin. That's why it can't be phished."],
traps:["Trusting the <code>kid</code> or <code>jku</code> in a token header to choose any key or URL. The attacker writes that header.","Fetching the JWKS for every request: slow, and it fails when the issuer has a short outage."],
qc:[{q:"A library says a SAML signature is valid, yet a user became admin. What happened?",o:["The certificate expired","Signature wrapping: the app read a different element from the one that was signed","RelayState was missing","The clock was wrong"],a:1,e:"Use only the verified element, and reject responses with several assertions."},{q:"Some users get \"400 Bad Request: header too long\" with Windows login, but others don't. Why?",o:["They're in very many groups, which makes the Kerberos ticket too big","A wrong SPN","An expired certificate","They use Firefox"],a:0,e:"Every group adds to the PAC. Remove groups, or raise the web server's header limit."}]});
window.GUIDE.concepts.push(
["XML signature wrapping","sec","Moving a signed element and adding a forged one, so that the app reads the wrong one.",""],
["DCSync","sec","Abusing replication rights to copy password hashes from a domain controller.","Event 4662"],
["Key rotation","sec","Replacing signing keys with an overlap, so old tokens still verify.","two keys in the JWKS"],
["Session fixation","sec","An attacker sets your session ID before login. Issue a new ID after login.",""]
);
})();
