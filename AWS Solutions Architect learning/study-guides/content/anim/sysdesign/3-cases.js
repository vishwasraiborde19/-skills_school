// ===== ADVANCED: CASE STUDIES =====
into("url",
anim("Long in, short out","Create a link and follow it",`
box u 0,1.2,2.2 Ana | | b
box s 3.6,1.2,2.6 Service | | t
box c 7.6,0.1,2 Cache | | g
disk d 7.6,2.3,4.2 Links | code -> long address | v
box b 10,0.1,1.9 Ben | clicks | b
note n 0,3.8,11.9 sho.rt/aX3k9Qz instead of a monster of 180 characters | | x
# Create | The service gives out a short code and saves the pair.
u>s long address | b
s: aX3k9Qz | t
s>d save | v
d: aX3k9Qz -> shop.example/… | v
s>u sho.rt/aX3k9Qz | t
# Follow | Ben clicks. That happens a hundred times more often than creating.
b>c aX3k9Qz? | b
c>d miss | v
d>c shop.example/… | v
c: aX3k9Qz | g
c>b 302: over there | t
b: on the page | t
# The next thousand clicks | A link is popular for a few days. The cache hardly ever asks anymore.
b: clicks | b
b>c*3 | b
c>b*3 | t
n: | t | | A link never changes. So there's no stale cache, the ideal case
# 301 or 302? | 301 means "forever": the browser remembers it, and you never see the next click. With 302, it asks every time.
c: 302 | g
n: | g | | Want to count clicks? 302. Want as little load as possible? 301
`),
anim("Where do the short codes come from?","Chance, hash or counting",`
box k 0,0.2,11.9 7 characters out of 62: 3.5 trillion possibilities | | b
box a 0,1.5,3.6 Roll the dice | | x
box b 4.1,1.5,3.6 Hash of the address | | x
box c 8.2,1.5,3.7 Count | | x
disk d 4.1,2.8,3.6 Links | | v
note n 0,4.3,11.9 Two links must never get the same code | | x
# Dice | A random code, then look: is it taken? If so, again.
a: aX3k9Qz | g
a>d taken? | g
d>a free | t
a: one question each time | g
n: | g | | Simple. The fuller it gets, the more often you roll again
# Hash | Calculate a fingerprint and take the first 7 characters.
a: . | x
b: 5f2b9c1 | g
b>d taken? | g
d>b yes! | r
b: collisions | r
n: | r | | Two different addresses can have the same beginning
# Count | Every link gets the next number, written with 62 characters. Never twice, nothing to check.
b: . | x
c: 125 -> 21 | t
c>d | t
n: | t | | 125 = 2 x 62 + 1. Written in base 62: 21
# One counter for everybody? | Then every server has to ask there. So fetch a <b>thousand at once</b>.
c: server 1: 1,000 to 1,999 | t
n: | t | | If a server crashes, a few numbers are lost. With 3.5 trillion, who cares
# One more thing | 21, 22, 23: anybody can guess the next one and read other people's links.
n: | g | | Unique and quick. But is it safe?
c: guessable! | r
c: number, then shuffled | t
n: | t | | Shuffle it with a reversible calculation. Still unique, but not guessable
`),
anim("How often was it clicked?","Counting without slowing down",`
box b 0,1.2,2.4 Clicks | 20,000/s | b
box s 3.4,1.2,2.4 Service | | t
disk d 9,0.1,2.8 Links | clicks: 0 | v
box? q 6.6,2.3,2 Log | | a
box? w 9.4,2.3,2.4 Counter | every 10 s | t
note n 0,3.8,11.9 The customer wants to see how well their link is doing | | x
# Count straight away | Every click changes the same row. They queue up there.
b>s | b
s>d + 1 | r
d: 20,000 changes/s, 1 row | r
b: waiting | r
n: | r | | Redirecting gets slow, because of statistics
# Just note it down | Redirect first. The click goes into a log, and nobody waits for it.
n: | t | | The click is written down at the end of a list. That takes less than a millisecond
+q
d: clicks: 0 | v
b: 20,000/s | b
s>b at once | t
s>q click | a
# Add up in packets | Every 10 seconds, all clicks of a link in one number.
+w
q>w 200,000 clicks | a
w>d + 200,000 | t
d: 1 change in 10 s | t
n: | t | | 200,000 changes have become one
# And more | Country, device, time of day: the same log, a second reader. Without touching the service.
q>w | a
n: | t | | Separate what has to be fast from what only has to be complete
`));

into("feed",
anim("Deliver or fetch?","Fan-out on write and on read",`
box a 0,1.2,2.2 Ana posts | 300 followers | b
box s 3.4,1.2,2.2 Service | | t
disk p 6.4,0.1,2.4 Posts | | v
disk f 6.4,2.3,2.4 300 feeds | ready | g
box b 9.9,1.2,2 Ben looks | | b
note n 0,3.8,11.9 Ben follows 200 people. What's new? | | x
# Fetch when somebody looks | Ask all 200 for their latest posts, sort them, show them.
b>p*4 200 people | r
p>b*4 | r
b: 400 ms | r
n: | r | | Posting is cheap, looking is expensive. And people look all the time
# Deliver when somebody posts | Put the post's number into the ready-made feed of each follower.
b: . | b
n: | g | | One post becomes 300 little entries
a>s | b
s>p save | v
s>f*4 300 entries | g
f: 300 x + 1 | g
# Now looking is easy | One single reading.
b>f my feed | b
f>b 20 numbers | t
p>b texts | v
b: 10 ms | t
n: | t | | Only numbers are in the feed. The text exists once
# And when there are 80 million followers? | One post, 80 million entries. With 100,000 a second, the last one hears of it after 13 minutes.
a: 80 million followers | r | | Star posts
s>f*4 | r
f: 800 s | r
n: | r | | Both ways alone are wrong. The solution is in the next film
`),
anim("The mixture","Deliver for the many, fetch the stars",`
box a 0,0.2,2.6 Ana | 300 followers | b
box st 0,2.3,2.6 A star | 80 million | g
disk f 4.4,0.2,2.8 Ben's feed | ready | t
disk p 4.4,2.3,2.8 The star's posts | in the cache | g
box m 8.8,1.2,3 Ben's page | merged | x
note n 0,3.8,11.9 Two kinds of people, two ways | | x
# Ana: deliver | 300 entries. Finished in a few milliseconds.
a>f | b
f: + Ana | t
# The star: deliver nothing | The post is saved once. And in the cache, because everybody's going to ask for it.
st>p 1 x | g
p: newest 20 | g
# Ben looks | His ready-made feed, plus the five stars he follows. Merge, done.
f>m 20 numbers | t
&p>m 5 x 20 | g
m: sorted | t
n: | t | | One question became six. All from memory, at the same time
# Whoever never looks | Half of all the users haven't been here for a month. Why deliver to them?
f: only for active people | t
n: | t | | When they come back, their feed is put together once, in the old way
# Where's the line? | Somewhere around 10,000 to 100,000 followers. Measure it, and make it adjustable.
st: from 100,000 on | g
n: | t | | Say exactly that in the interview: a mixture, with a limit
`),
anim("A message for everyone","A notification service",`
box o 0,1.2,2.2 Events | paid, sent | b
box s 3,1.2,2.4 Notifier | | t
disk p 3,2.6,2.4 Preferences | | v
box q1 6.4,0.1,2.2 Push queue | | g
box q2 6.4,1.2,2.2 Mail queue | | g
box q3 6.4,2.3,2.2 SMS queue | | g
box u 9.8,1.2,2.1 Ben | | b
note n 0,4,11.9 "Your parcel is here." But how, and may we? | | x
# Ask first | Does Ben want it? Which way? Is it night where he is?
o>s parcel | b
s>p Ben? | v
p>s push, no SMS, not at night | v
# One queue for each way | If the mail service is stuck, push messages still go out.
s>q1 | t
q1>u parcel's here | t
u: pling | t
q2: stuck | r
n: | t | | Compartments again: one fault stays in one place
# The same event twice | The queue delivers at least once. Ben mustn't get two messages.
q2: . | g
o>s parcel, again | g
s: known already | t
n: | t | | Remember the event's ID for a day
# Adverts for 10 million | They mustn't block the way for "here is your login code".
o: adverts x 10 million | r
q2: adverts, slowly | g
q1: login codes first | t
n: | t | | Separate queues by importance too
# Did it arrive? | Addresses die: new phone, deleted mailbox. Tidy up, or you'll end up in the spam folder.
o: paid, sent | b
s: . | t
q2: . | g
u: new phone | x
q1: address deleted | t
n: | t | | Listen to the answers of the push and mail services
`));

into("morecases",
anim("Suggestions after two letters","Autocomplete",`
box u 0,1.2,2 Types "la" | | b
box r 2.8,1.2,1.8 (start) | | x
box l 5.4,1.2,1.4 l | | x
box a 7.4,0.1,1.4 la | | x
box i 7.4,2.3,1.4 li | | x
box t 9.6,0.1,2.3 Top 3 | lamp, laptop, ladder | x
box v 9.6,2.3,2.3 Top 3 | light, list, line | x
note n 0,3.9,11.9 Within 100 ms, after every single letter | | x
# A tree of letters | Every path is the beginning of a word. It's called a <b>trie</b>.
u>r | b
r>l l | b
l: here | b
l>a a | b
a: here | t
# Collecting everything underneath? | Thousands of words begin with "la". Find them all, sort them: too slow.
a: 9,000 words below | r
n: | r | | 9,000 words for 3 suggestions
# The best ones are there already | At every node, the top 3 are written down. Reading one place is enough.
a: here | t
a>t | t
t: lamp, laptop, ladder | t
t>u | t
u: 3 suggestions, 5 ms | t
n: | t | | Calculate beforehand what's asked for often
# And when something becomes popular? | Count in the background, build a new tree every hour, exchange it in one go.
t: lamp, lasagne, laptop | a
n: | t | | Nobody notices if it's an hour old. For news: every few minutes
`),
anim("The polite spider","A web crawler",`
disk f 0,1.2,2.4 Waiting list | 3 pages | b
box q1 3.4,0.1,2.4 shop.example | queue | v
box q2 3.4,2.3,2.4 blog.example | queue | v
box w 6.8,1.2,2.2 Fetcher | | t
box s 9.9,0.1,2 Seen? | | g
disk d 9.9,2.3,2 Archive | | a
note n 0,3.9,11.9 A billion pages a month, without annoying anyone | | x
# One queue for each website | So you can keep a distance: at most one page a second for each site.
f>q1 | b
f>q2 | b
q1: 1 per second | v
q2: 1 per second | v
# First the house rules | robots.txt says what's allowed.
w>q1 robots.txt? | t
q1>w page 1 | v
w>d save | a
d: page 1 | a
# Every page has new links | 80 links. Which ones do we know already?
w>s 80 links | g
s: 75 known | g
s>f 5 new | g
f: 5 pages | b
n: | t | | A Bloom filter: a billion addresses in 1.2 GB
# The trap | A calendar with "next month", forever. The spider never gets out.
q1: /cal/2087/05 | r
w: | t
w: stuck in a loop | r
n: | r | | Limits: depth, pages per site, length of address
# The same page twice | With and without www, with different endings. The fingerprint of the content gives it away.
n: | g | | 10,000 copies of the same page? Keep one
q1: at most 10,000 pages | t
w: hash known: skip | t
d: 1 copy | t
n: | t | | 1 billion a month are about 400 a second. The rest is being polite
`),
anim("Two continents","One home for each user",`
zone e 0,0.2,5.2,3 Europe | | b
zone a 6.7,0.2,5.2,3 America | | t
box se 0.4,0.9,2.2 Servers | | b
disk de 2.8,0.9,2 Data | | v
box sa 9.3,0.9,2.2 Servers | | t
disk da 7.1,0.9,2 Data | | v
box u 0.4,2.1,2.2 Ana | Lisbon | b
box v 9.3,2.1,2.2 Bob | Boston | t
note n 0,3.7,11.9 Ana in Europe, Bob in America. Both want it fast | | x
# One place for everybody | Data only in Europe. For Bob, each click travels across the ocean.
v>sa | t
sa>de 90 ms | r
de>sa | r
v: slow | r
# Copies on both sides | Reading is fast for both. But where do you write?
de>da copy | v
v>sa | t
sa>da 1 ms | t
v: fast | t
# Both write everywhere? | Ana and Bob change the same title in the same second.
se>de "Summer" | b
&sa>da "Holidays" | t
de: Summer | r
da: Holidays | r
n: | r | | Who wins? The last one? Then the other one's work is gone
# Everybody has a home | Ana's data is written only in Europe, Bob's only in America. No conflict possible.
de: writes Ana | t
da: writes Bob | t
u>se | b
se>de | b
v>sa | t
sa>da | t
n: | t | | Each side has a copy of the other one, for reading
# Europe fails | America takes over Ana too. What wasn't copied in the last second is missing.
e: | r | | Europe: down
se: down | r
de: down | r
da: writes Bob and Ana | g
u>sa 90 ms | g
n: | g | | Agree beforehand: how much may be missing (RPO), how long may it take (RTO)?
`));

mod("morecases","data",{id:"contention",title:"Case study: the last seat (tickets, stock, bookings)",short:"The last seat",blurb:"Many people want the same thing at the same moment: locks, reservations, waiting rooms.",
lede:"Most systems are hard because there's <b>a lot</b> going on. This one is hard because everybody wants <b>the same thing</b>: the last seat in row 7. More servers don't help with that. You need a rule that says who was first, and nobody may be sold a seat that's already gone.",
tags:["race condition","optimistic locking","SELECT FOR UPDATE","reservation","waiting room","fencing token"],
analogy:{icon:"🪑",t:"Musical chairs",p:"The music stops, and ten people run to <b>one</b> chair. The chair can't be divided, and a second hall doesn't help. You need somebody who decides: you were first. In computers, that's a <b>lock</b>, a <b>condition when writing</b>, or a <b>queue</b> in front of the door."},
remember:["Checking and changing must be one single step.","Optimistic: check when writing, good if there are few conflicts. Pessimistic: lock beforehand, good if there are many.","Reserve with an expiry time. Never hold a lock while somebody is typing in their credit card."],
traps:["First SELECT, then UPDATE, without a condition. Two people get the same seat.","A distributed lock without a fencing token. After a pause, an old owner keeps on writing."],
qc:[{q:"Two people buy the last ticket at the same moment. Which statement prevents that?",o:["SELECT free FROM seats","UPDATE seats SET owner = 7 WHERE id = 12 AND owner IS NULL","A faster database","A cache"],a:1,e:"The check is part of the change. One gets 1 row changed, the other 0."},{q:"100,000 people storm a concert with 5,000 tickets. What protects the system best?",o:["More app servers","A waiting room that lets in only as many as the system can manage","Longer time limits","A larger cache"],a:1,e:"The bottleneck is the same few rows. So let in fewer people at the same time."}]},`
Race condition: The result depends on who happens to be a millisecond faster.
Lost update: Two people change the same thing, and one change disappears.
Optimistic locking: Carry on without a lock, and check when saving whether something has changed.
Pessimistic locking: Lock first, then change. The others wait.
Reservation: A seat belongs to you for ten minutes, then it's free again.
Waiting room: A queue in front of the shop that lets people in gradually.
Fencing token: A rising number for each lock, so that the store can refuse latecomers.`,
{h:"Watch it happen"},
anim("Sold twice","How two people get the same seat",`
box a 0,0.2,2.4 Ana | | b
box b 0,2.4,2.4 Ben | | t
disk s 5,1.3,3 Seat 7A | free | v
box r 9.4,1.3,2.5 Result | | x
note n 0,3.9,11.9 One seat left. Both press "Buy" | | x
# Both look | First a question: is it still free?
a>s free? | b
&b>s free? | t
s>a yes | v
&s>b yes | v
a: it's free | t
b: it's free | t
# Both buy | Each one writes their name in.
a>s Ana | b
s: Ana | b
b>s Ben | t
s: Ben | t
r: 2 paid, 1 seat | r
n: | r | | Between looking and writing, the world has changed
# More servers? | No matter how many there are: there's a gap between the two steps.
r: still 2 | r
# Make it one step | Change it, <b>but only if it's free</b>. The database does that in one go.
a: . | b
b: . | t
r: . | x
n: | t | | Checking and writing can't be separated anymore
s: free | v
$ UPDATE seats SET owner = 'ana' WHERE id = '7A' AND owner IS NULL;
a>s Ana, if free | b
s: Ana | b
~ UPDATE 1
# The second one | The same command, another answer.
$ UPDATE seats SET owner = 'ben' WHERE id = '7A' AND owner IS NULL;
b/s
~ UPDATE 0
b: sorry, gone | g
a: has 7A | t
r: 1 paid, 1 seat | t
n: | t | | "0 rows changed" means: somebody was faster
`),
anim("Trust or lock?","Optimistic and pessimistic",`
box a 0,0.2,2.4 Ana | | b
box b 0,2.4,2.4 Ben | | t
disk d 5,1.3,3.4 Article | version 5 | v
box w 9.8,1.3,2.1 Waiting | 0 | x
note n 0,3.9,11.9 Two editors, one article | | x
# Optimistic: just start | Both get version 5 and write in peace. Nobody waits.
d>a v5 | v
&d>b v5 | v
a: writing | b
b: writing | t
# When saving, look at the number | "Save as 6, if it's still 5."
a>d 5 -> 6 | b
d: version 6, Ana | b
b/d 5 -> 6
b: conflict! | r
n: | g | | Ben's text isn't lost. He gets the new version and tries again
# Good if it seldom happens | If 100 people change the same thing, 99 always have to start again.
b: 5th attempt | r
n: | r | | Then nearly everyone works for nothing
# Pessimistic: lock first | Whoever comes first, locks. The others queue up.
a: . | b
n: | v | | FOR UPDATE: the row belongs to me until I'm finished
$ SELECT * FROM articles WHERE id = 7 FOR UPDATE;
a>d lock | b
d: locked by Ana | r
b: waits | g
w: 1 | g
a>d 7 | b
d: version 7 | v
b: your turn | t
w: 0 | t
# The danger | Ana locks 1 and wants 2. Ben has locked 2 and wants 1.
a: has 1, wants 2 | r
b: has 2, wants 1 | r
w: forever | r
n: | r | | A deadlock. The cure: everybody locks in the same order
`),
anim("Ten minutes for you","Reserving, and letting go again",`
box a 0,0.2,2.6 Ana | chooses 7A | b
disk s 4.6,0.2,3 Seat 7A | free | v
box p 9.2,0.2,2.7 Payment | | x
box b 4.6,2.3,3 Ben | | t
box t 0,3.6,11.9 Ana's time | 10:00 | t | 100
note n 0,5,11.9 Paying takes minutes. May the seat be locked for that long? | | x
# Don't hold a database lock | It would keep a connection busy for minutes. With 1,000 buyers, everything stands still.
n: | r | | A lock is for milliseconds
# Write down a reservation | Seat 7A: Ana, until 10:10. An ordinary entry with a time.
n: | g | | The entry stays, the database lock is gone at once
a>s reserve | b
s: Ana, until 10:10 | g
b/s taken
b: sees: reserved | g
# She pays in time | Out of the reservation comes a ticket.
b: sees: sold | x
n: | t | | Only if the reservation is still hers
a>p 60 $ | b
t: 4:00 | g | 40
p>s paid | t
s: sold to Ana | t
t: done | t | 100
# Or she doesn't | She closes the window. Nobody has to tidy up: the time has run out, so it's free.
b: looking again | t
n: | g | | An expired reservation counts as free
s: Ana, until 10:10 | g
p: | x
a: gone | x
t: 0:00 | r | 0
s: free again | v
b>s reserve | t
s: Ben, until 10:21 | g
$ UPDATE seats SET holder = 'ben', hold_until = now() + interval '10 min'
$ WHERE id = '7A' AND sold = false AND (hold_until IS NULL OR hold_until < now());
# The nasty corner | Ana pays at 10:09:59, the money arrives at 10:10:02. Meanwhile, Ben has the seat.
a: has paid | r
b: has the seat | t
p: 3 s too late | r
n: | t | | Give a little extra time inside, or pay her back automatically. But think of it beforehand
`),
anim("The queue outside the door","A virtual waiting room",`
box u 0,1.2,2.6 400,000 people | 10:00 sharp | b
box w 3.8,1.2,2.8 Waiting room | | x
box s 7.8,1.2,2 Shop | 500 at once | t
disk d 10.2,1.2,1.7 5,000 seats | | v
note n 0,2.8,11.9 The concert of the year | | x
# Let them all in | 400,000 fight over the same 5,000 rows.
u>s*4 | r
s: down | r
n: | r | | Nobody gets a ticket, not even the first one
# A room in front | A simple page from the CDN. It can take any number of people.
w: simple page | v
s: 500 at once | t
u>w*4 | v
w: you're number 12,409 | v
n: | v | | Draw the numbers by chance when it opens: pressing reload brings nothing
# Let them in at the speed of the shop | Each one gets a signed pass that's valid for ten minutes.
w>s*2 50 per second | t
s>d | t
d: 4,950 left | v
n: | t | | The shop only ever sees as many as it can manage
# Sold out | Say it at once. Don't keep 390,000 people waiting for an hour.
d: 0 left | r
w: sold out | r
n: | t | | More people than seats isn't a technical problem. Making them wait in peace is one
`),
anim("The lock that thinks it's still locked","Fencing tokens",`
box a 0,0.2,2.6 Worker A | | b
box b 0,2.4,2.6 Worker B | | t
box l 4.6,1.3,2.8 Lock service | free | g
disk s 9.2,1.3,2.7 File | | v
note n 0,3.9,11.9 Only one may write. A lock with an expiry time looks after that | | x
# A gets the lock | For 30 seconds. If A crashes, it becomes free by itself.
a>l lock, please | b
l: A, 30 s | g
a: has the lock | t
# A falls asleep | The program stands still for 40 seconds, for example because memory is being tidied up. A doesn't notice.
a: pause 40 s … | r
l: expired | x
b>l lock, please | t
l: B, 30 s | g
b: has the lock | t
b>s writes | t
s: from B | t
# A wakes up | And thinks nothing has happened.
a: still has the lock? | r
a>s writes | r
s: destroyed | r
n: | r | | The lock worked perfectly, and the file is broken
# A number for each lock | A got 33, B gets 34. The store remembers the highest one it has seen.
l: gives out numbers | g
a: token 33 | b
b: token 34 | t
b>s 34 | t
s: from B, 34 | t
a/s 33
n: | t | | 33 is less than 34: refused. The store has to check it, not the worker
# Do you even need a lock? | Often a condition when writing is enough: "only if it's still version 5".
l: not needed | x
n: | t | | If double work would only be annoying, a simple lock is fine. If it would be wrong: token
`),
code("Seats, tried out in PostgreSQL","sql",`CREATE TABLE seats (
  id text PRIMARY KEY, holder text, hold_until timestamptz, sold boolean NOT NULL DEFAULT false);

-- reserve: check and change in one step. 1 row = yours, 0 rows = somebody was faster
UPDATE seats SET holder = 'ana', hold_until = now() + interval '10 minutes'
 WHERE id = '7A' AND NOT sold AND (hold_until IS NULL OR hold_until < now())
RETURNING id;

-- buy: only if the reservation is still mine
UPDATE seats SET sold = true
 WHERE id = '7A' AND holder = 'ana' AND hold_until >= now() AND NOT sold;

-- "any free seat": don't queue behind locked rows, take the next one
UPDATE seats SET holder = 'ben', hold_until = now() + interval '10 minutes'
 WHERE id = (SELECT id FROM seats
              WHERE NOT sold AND (hold_until IS NULL OR hold_until < now())
              ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
RETURNING id;`),
table(["Way","Good for","Price"],["Condition in the UPDATE","nearly always the first choice","the loser has to choose again"],["Version number (optimistic)","editing, few conflicts","starting again"],["<code>SELECT … FOR UPDATE</code>","short steps, many conflicts","waiting, deadlocks"],["Reservation with a time","anything with people and payment","tidying up, late payments"],["Counter in Redis (<code>DECR</code>)","very many sales a second","has to be matched with the database"],["Distributed lock + token","jobs that only one may do","one more service"]),
cards(["A hotel isn't a concert","teal","There, it's not \"this room\" but \"one of 40\"","Count per day and room type","Overbooking is a business decision"],["100 times more per second","gold","Split the stock: 10 counters with 100 each","Or one queue per item, and one worker","Seats: let people choose a block first"],["Say it in the interview","blue","\"The hard part isn't the load, it's that everybody wants the same row.\"","Then the one-step UPDATE, then reservations, then the waiting room"])
);
ask("case","For a ticket shop, why don't you keep a database lock while the customer is paying?",["Locks cost money","It would occupy a connection and a row for minutes. A reservation with an expiry time is better","It isn't possible","The payment would fail"],1,"Locks are for milliseconds, reservations for minutes.");
ask("data","UPDATE … WHERE id = 7 AND version = 5 changes 0 rows. What does it mean?",["The database is broken","Somebody else has saved in the meantime. Load again and retry","The row is locked","It worked"],1,"That's optimistic locking: the conflict is discovered when writing.");

mod("contention","scale",{id:"geo",title:"Case study: ride-hailing (who's near me?)",short:"Ride-hailing",blurb:"Finding things on a map, millions of moving dots, and one driver for one passenger.",
lede:"You open the app and see six cars nearby. Behind it are three problems: how do you <b>search on a map</b> without looking at every car? How do you take in <b>hundreds of thousands of positions</b> per second? And how do you make sure that one driver doesn't get two passengers?",
tags:["geohash","quadtree","GEOSEARCH","location updates","matching"],
analogy:{icon:"🗺️",t:"The squares on a city map",p:"\"Where's Station Road?\" \"Square F7.\" Nobody looks through the whole map, only one square, and the ones next to it. <b>Geohash</b> does exactly that for the whole world: large squares with smaller ones inside, and each one has a short name."},
remember:["Cut the map into squares and search only yours and the eight around it.","Positions are fleeting: keep them in memory, not in the main database.","The matching must be one step: a driver is either free or assigned."],
traps:["Searching only your own square. The closest car may be ten metres away, just across the line.","Writing every position into a relational database."],
qc:[{q:"Why do you also search the neighbouring squares?",o:["For safety","Because the nearest one may be just over the edge","For statistics","Because geohash is inexact"],a:1,e:"You might be standing at the very edge of your square."},{q:"500,000 drivers send their position every 4 seconds. How many writes a second is that?",o:["2 million","125,000","500,000","4,000"],a:1,e:"500,000 ÷ 4 = 125,000. Too many for one ordinary database, easy for a few memory servers."}]},`
Geohash: A short name for a rectangle on the map. The longer it is, the smaller the rectangle.
Quadtree: A square is cut into four as soon as too much is in it. Small squares in the city, large ones in the desert.
Location update: "I'm here now", every few seconds.
Matching: Deciding which driver gets which passenger.
ETA: The estimated time of arrival, along the streets, not as the crow flies.
Surge pricing: The price rises when there are more passengers than cars.`,
{h:"Watch it happen"},
anim("Square by square","Geohash",`
zone z 0,0.2,5.6,3.6 The map | | x
box a 0.4,0.9,1.5 9q8yx | 2 cars | x
box b 2.05,0.9,1.5 9q8yy | 5 cars | x
box c 3.7,0.9,1.5 9q8yz | 1 car | x
box d 0.4,2.2,1.5 9q8yr | 0 | x
box e 2.05,2.2,1.5 9q8yv | you, 3 cars | x
box f 3.7,2.2,1.5 9q8yw | 4 cars | x
box r 6.8,0.9,5 All the cars in the world | 500,000 | x
box h 6.8,2.2,5 Looked at | ? | x
note n 0,4.2,11.9 Which cars are within 2 km? (The neighbours are drawn in a simplified way) | | x
# Measure all of them | Calculate 500,000 distances, for every passenger, every second.
h: 500,000 | r
n: | r | | 499,990 of them are in other cities
# Give every square a name | Five characters: about 5 x 5 km. Six: about 1.2 x 0.6 km.
e: you | b
h: 9q8yv | b
n: | b | | The beginning is the same = nearly always close together. And you can index it
# Only your own square | 3 cars. Very fast.
e: you, 3 cars | t
h: 3 | t
# But you're standing at the edge | The nearest car is 50 metres away, in the next square.
f: 1 car, 50 m away! | r
n: | r | | So always search the eight neighbours too (here: five)
# Nine squares | Then calculate the exact distance for just these few.
a: searched | t
b: searched | t
c: searched | t
d: searched | t
f: searched | t
h: 15 instead of 500,000 | t
n: | t | | Coarse first, then fine. That's how every map search works
`),
anim("Half a million moving dots","Where do all the positions go?",`
box d 0,1.2,2.6 500,000 drivers | every 4 s | b
box g 3.8,1.2,2.4 Entrance | 125,000/s | t
disk p 7.6,0.1,4.2 Main database | trips, payments | v
disk? r 7.6,1.2,4.2 Memory, by city | newest position | g
disk? k 7.6,2.3,4.2 Log | every position | a
note n 0,3.8,11.9 125,000 small messages a second | | x
# Into the database | Each one is a change, with an index on top.
d>g*4 | b
g>p*4 | r
p: overloaded | r
n: | r | | And after 4 seconds, each entry is worthless already
# What do you really need? | For the search, only the <b>newest</b> one. It may even get lost: in 4 seconds, the next one comes.
+r
p: trips, payments | v
g>r*4 | g
r: 500,000 x 100 bytes = 50 MB | t
n: | t | | All the cars in the world fit into the memory of one phone
# Divided by city | Paris has nothing to do with Tokyo. Each city can have its own server.
r: Paris, Tokyo, Lima … | t
n: | t | | The natural shard key: people search where they are
# And for the bill? | For the route and the price, you do need all of them. So write them into a log along the way.
+k
g>k*4 | a
k: evaluated later | a
n: | t | | Same data, two uses: now from memory, later from the log
# A driver goes into a tunnel | No message for 15 seconds? Then they're taken off the map.
r: expires after 15 s | g
n: | t | | An expiry time tidies up by itself
`),
anim("One driver, two passengers","The matching",`
box a 0,0.2,2.4 Ana | looking for a car | b
box b 0,2.4,2.4 Ben | looking for a car | t
box m 4,1.3,2.6 Matching | | v
box d 8.8,0.2,3.1 Driver Dana | free, 3 min away | t
box e 8.8,2.4,3.1 Driver Emil | free, 5 min away | t
note n 0,3.9,11.9 For both, Dana is the closest | | x
# The race | Two servers search at the same time. Both find Dana.
a>m | b
&b>m | t
m>d Ana | r
&m>d Ben | r
d: Ana? Ben? | r
n: | r | | The last seat again. The same problem in other clothes
# Change only if free | Dana: from "free" to "offered to Ana, 15 seconds". In one step.
n: | t | | One of the two gets 0 rows changed, and takes the next driver
m>d Ana, if free | t
d: offered to Ana | g
m/d Ben
m>e Ben | t
e: offered to Ben | g
# She may say no | Or not look at all. Then the time runs out and she's free again.
d: declined | r
d: free | t
m>e next one? | g
n: | g | | The search goes on: never offer to everyone at once
# Not the first one, but the best for all | If you collect for 2 seconds, you can fit many passengers and drivers together.
a: 3 min | t
b: 5 min | t
d: to Ana | t
e: to Ben | t
m: 2 s, then divide | t
n: | t | | Total waiting time instead of "whoever asks first". Batched matching
# As the crow flies? | 300 metres away, but across the river. So calculate with streets.
d: 300 m, but 12 min! | r
n: | t | | Coarse by distance, then the ETA for the best ten
`),
code("Searching nearby with Redis","bash",`GEOADD cars:paris 2.3522 48.8566 dana  2.3601 48.8530 emil  2.2945 48.8584 faye
GEOSEARCH cars:paris FROMLONLAT 2.3530 48.8570 BYRADIUS 2 km ASC COUNT 10 WITHDIST
GEOHASH cars:paris dana emil               # the first characters are the same: close together
ZREM cars:paris dana                       # off the map (it's a sorted set underneath)`),
table(["Length","Size of the square (at the equator)","For"],["4","39 x 20 km","region"],["5","4.9 x 4.9 km","city"],["6","1.2 x 0.6 km","neighbourhood"],["7","153 x 152 m","street"],["8","38 x 19 m","house"]),
cards(["Squares that fit","teal","Geohash: fixed squares, easy to index","Quadtree: small where there's a lot","S2 and H3: better shapes on the globe","PostGIS: if you don't need thousands of searches a second"],["Where else?","blue","Restaurants near me: hardly move, so cache well","Games: who's near my figure?","Delivery services: matching plus cooking time"],["Where it gets hard","gold","End of a concert: 5,000 want a car from one square","Show the price before, and queue fairly","Fake positions from manipulated apps"])
);
ask("case","Where do you keep the current positions of all the drivers?",["In the relational main database","In memory, divided by city, with an expiry time","Only in the drivers' phones","In object storage"],1,"They're replaced every few seconds and may be lost. Only the trip itself has to be kept safely.");

mod("geo","data",{id:"video",title:"Case study: video and file storage",short:"Video and files",blurb:"Large files: uploading in pieces, converting, streaming, and keeping folders in step.",
lede:"A video of 2 GB behaves differently from a message of 200 bytes. It doesn't go through your servers, it's cut into <b>pieces</b>, converted into many versions, and delivered from close by. The same idea, cutting into pieces, is also behind services that keep your folders the same on all devices.",
tags:["presigned URL","multipart upload","transcoding","HLS / DASH","adaptive bitrate","chunking","deduplication"],
analogy:{icon:"📦",t:"Moving house in boxes",p:"Nobody carries a whole flat down the stairs in one go. You pack <b>boxes</b> (pieces), several people carry at the same time, and if one is dropped, you only pack that one again. Every box has a label with its contents (the fingerprint), so you notice if one's missing, or if you already have the same one."},
remember:["Large files go straight to the object storage, not through your servers.","Cut into pieces: continue after a break, work in parallel, save doubles.","The viewer's device chooses the quality, piece by piece."],
traps:["Sending files through the application server. 100 uploads at once, and it stands still.","Converting while the user waits."],
qc:[{q:"What's a presigned URL for?",o:["Encrypting","The browser may upload one particular file directly to the storage, for a short time","Making links shorter","Logging in"],a:1,e:"Your server only gives out the permission, the bytes go past it."},{q:"The connection gets slow in the middle of a film. What happens with adaptive streaming?",o:["It stops","The player fetches the next pieces in lower quality","The server restarts","The film starts again"],a:1,e:"Every piece exists in several qualities. The player decides anew for each one."}]},`
Object storage: A store for files of any size, such as S3. Cheap and practically endless.
Presigned URL: A link with a signature that allows one particular upload or download for a short time.
Multipart upload: Uploading a file in pieces, several at once.
Transcoding: Converting a video into other sizes and formats.
Segment: A piece of a video lasting a few seconds.
Manifest: The table of contents: which pieces there are, and in which qualities.
Deduplication: Storing the same piece only once.`,
{h:"Watch it happen"},
anim("2 gigabytes, and the train goes into a tunnel","Uploading in pieces",`
box u 0,1.2,2.2 Ana's phone | 2 GB | b
box s 4.4,0.1,2.6 Your server | | t
disk o 8.8,1.2,3 Object storage | | v
box p1 3.4,2.5,1.3 1 | | x
box p2 4.9,2.5,1.3 2 | | x
box p3 6.4,2.5,1.3 3 | | x
box p4 7.9,2.5,1.3 4 | | x
note n 0,4,11.9 Ana uploads her holiday film from the train | | x
# Through your server | For ten minutes, the bytes flow through it. It only passes them on.
u>s*4 2 GB | r
s>o*4 2 GB | r
s: 50 uploads = full | r
n: | r | | An expensive pipe
# Only ask for permission | Your server checks: may she? Is there space? Then it gives her a signed link.
n: | t | | The presigned URL: this file, this size, the next 15 minutes
u>s may I? | b
s>u link, 15 min | t
s: 1 ms of work | t
# In pieces, straight to the storage | Several at the same time.
u>o 1 | b
p1: there | t
u>o 2 | b
p2: there | t
u/o 3
p3: tunnel! | r
n: | t | | Your server has nothing to do with it
# After the tunnel | Which pieces are missing? Only number 3 and 4.
u>o 3 | b
p3: there | t
u>o 4 | b
p4: there | t
n: | t | | Not from the beginning. That's the whole point of pieces
# Put together and report | The storage makes one file out of it, and sends an event.
o: film.mp4, 2 GB | t
o>s "new file" | v
s: start converting | a
n: | t | | Tidy up uploads that were never finished, or you'll pay for the pieces forever
`),
anim("One film becomes five hundred files","Transcoding",`
disk o 0,1.2,2.2 film.mp4 | 10 min | v
box c 3.2,1.2,2 Cut | | x
box a 6.2,0.1,2.4 Worker 1 | | x
box b 6.2,1.2,2.4 Worker 2 | | x
box d 6.2,2.3,2.4 100 more | | x
disk r 9.7,1.2,2.2 Finished | | x
box t 0,3.6,11.9 Time | | x | 0
note n 0,5,11.9 Phone, television, slow internet: each one needs another version | | x
# One after another | 10 minutes of film in five qualities, on one machine.
t: about 50 min | r | 100
n: | r | | Nobody waits that long
# Cut it up first | Into pieces of 6 seconds. They can be converted independently of each other.
n: | a | | Cut at places where a full picture begins
o>c | v
c: 100 pieces | a
t: 10 s | b | 5
# 100 pieces x 5 qualities | 500 small jobs in a queue. Many workers take them.
n: | t | | 500 jobs, 50 minutes of work, done in half a minute
c>a | a
&c>b | a
&c>d | a
a: piece 1, 1080p | t
b: piece 1, 480p | t
d: pieces 2 … 100 | t
t: 40 s | b | 20
# A worker dies | Its job goes back into the queue. Only 6 seconds of film are lost, not the whole work.
b: dead | r
c>a piece 1, 480p | a
a: takes over | t
n: | t | | Small jobs, small damage
# Finished | Plus preview pictures, subtitles and a check. Now the film is visible.
a>r | t
&d>r | t
r: 500 pieces + contents | t
b: . | x
t: 1 min | t | 25
n: | t | | Many films are never watched. So start with two qualities, and make the rest when it's worth it
`),
anim("The picture that never stops","Adaptive streaming",`
box p 0,1.4,2.4 Player | | b
box m 3.6,0.1,2.6 Table of contents | | x
box h 7.4,0.1,4.4 1080p: 1 2 3 4 5 | 5 Mbit/s | t
box l 7.4,1.4,4.4 720p: 1 2 3 4 5 | 2.5 Mbit/s | b
box s 7.4,2.7,4.4 360p: 1 2 3 4 5 | 0.7 Mbit/s | g
box b 0,4,11.9 Supply in seconds | 0 | x | 0
note n 0,5.4,11.9 Every piece exists in several qualities, each 6 seconds long | | x
# First the contents | Which qualities are there, and where are the pieces?
p>m | b
m>p 3 qualities | t
# Begin small | So that there's a picture at once. Then better.
p>s 1 | g
p>l 2 | b
b: 12 | t | 40
p: playing | t
# A good line | Piece 3 arrives in 2 seconds. There's room for more.
p>h 3 | t
b: 12 - 2 + 6 = 16 | t | 53
n: | t | | The player measures it for each piece, and decides by itself
# The bus goes into a tunnel | Only a little gets through. The supply is shrinking.
b: 9 | r | 30
p: careful | g
p>s 4 | g
b: 14 | g | 47
n: | g | | Rather blurred than stopped
# Where do the pieces come from? | From a CDN nearby. They're ordinary files, nothing special.
p>h 5 | t
b: 14 - 2 + 6 = 18 | t | 60
p: sharp again | t
n: | t | | That's why the server stays simple: it only hands out files. The player is the clever one
`),
anim("One word changed","How folders stay in step",`
box a 0,0.2,2.4 Laptop | report.pdf | b
box p1 3.4,0.2,1.8 Block A | 4 MB | x
box p2 5.4,0.2,1.8 Block B | 4 MB | x
box p3 7.4,0.2,1.8 Block C | 4 MB | x
disk s 10,0.2,1.9 Storage | | v
disk m 3.4,2,5.8 List: report.pdf = A, B, C | version 1 | g
box b 0,2,2.4 Phone | | t
note n 0,3.6,11.9 12 MB, kept the same on all devices | | x
# Cut it up and give it names | The name is the fingerprint of the contents (hash). Same contents, same name.
p1: a41f | t
p2: 77c0 | t
p3: e90b | t
p1>s | t
&p2>s | t
&p3>s | t
s: A, B, C | t
# You correct a word | It's in the middle block. So only this one gets a new name.
p2: b3d8, new | a
p2>s only B' | a
s: A, B, B', C | t
m: version 2 | t | | List: report.pdf = A, B', C
n: | t | | 4 MB instead of 12. With a 2 GB file, the difference is gigantic
# The phone hears about it | It compares the lists and fetches only what it's missing.
n: | t | | The phone also only loads one block
m>b version 2 | g
m>b only B' | a
b: version 2 | t
# The same file again | A colleague saves the same report. All the blocks are known already.
n: | t | | Nothing is sent, only a new list. That's deduplication
# Both change it offline | The phone and the laptop, at the same time. Who's right?
a: version 3 | r
b: version 3 too | r
m: conflict | r
n: | g | | Don't throw anything away: keep both, "report (Ana's copy).pdf"
`),
table(["Calculation","Result"],["1 million videos a day x 200 MB","200 TB a day"],["5 qualities together, about the same again","400 TB a day, 146 PB a year"],["1 million viewers at once x 2.5 Mbit/s","2.5 Tbit/s: only with a CDN"],["1 hour of film in 6-second pieces","600 pieces for each quality"],["2 GB in pieces of 8 MB","250 pieces (S3 allows 10,000)"]),
cards(["What does it cost?","gold","Delivering costs more than storing","Old and unwatched: into a cheaper storage class","Popular: to the CDN beforehand"],["Live instead of recorded","red","Pieces of 1 to 2 seconds, or parts of them","No time for converting at leisure","5 to 30 seconds of delay are normal"],["What belongs in the database?","teal","Title, owner, state (uploading, converting, ready)","The list of the pieces","Never the file itself"])
);
ask("case","Why is a video cut into pieces before converting?",["To save space","So that many machines can work at the same time, and a fault costs only one piece","Because of the rights","For better quality"],1,"Independent small jobs are easy to distribute and to repeat.");
ask("case","In a synchronised folder, you change one line in a 1 GB file. What should be uploaded?",["The whole file","Only the blocks whose fingerprint has changed, plus a new list","Nothing","Only the line as text"],1,"Cutting into blocks with a hash each makes this possible.");

mod("video","rel",{id:"pay",title:"Case study: payments",short:"Payments",blurb:"Never twice, never lost: idempotency, the ledger and the daily comparison.",
lede:"With likes, nobody notices a mistake of one per cent. With money, one cent too much is an error. This case study shows how you build something that stays <b>right even when things crash</b>: no payment twice, none lost, and in the evening, you can prove it.",
tags:["idempotency key","state machine","double-entry ledger","webhook","reconciliation"],
analogy:{icon:"📒",t:"The bookkeeper's book",p:"A bookkeeper never rubs anything out. Each movement is written down <b>twice</b>: taken from here, given to there. If something was wrong, there's a new entry that corrects it. And every evening, the <b>total must be zero</b>. People have been doing this for 500 years, because it works."},
remember:["Every attempt has a key. The same key = the same payment, no matter how often.","Money is never changed, only entered: two lines that add up to zero.","No answer doesn't mean no. Ask instead of assuming."],
traps:["Amounts as floating-point numbers. 0.1 + 0.2 isn't exactly 0.3. Take whole cents.","Believing the browser that the payment went through, instead of the provider's message."],
qc:[{q:"The answer from the payment provider doesn't arrive (timeout). What's true?",o:["The payment has failed","The payment went through","You don't know. Ask, or repeat with the same key","Cancel the order"],a:2,e:"The request or the answer may have been lost. Only the same key makes repeating safe."},{q:"What must the sum of all entries of a booking be?",o:["Positive","Zero","The amount","It doesn't matter"],a:1,e:"Taken from one account, given to another. If it isn't zero, something is wrong."}]},`
Idempotency key: A number for one intention. With the same number, the same thing isn't done twice.
Payment provider: The company that talks to the banks, such as Stripe or Adyen.
Authorise and capture: First block the money, later really collect it.
Ledger: The book of all money movements. Only additions, no changes.
Double entry: Each movement as two lines that add up to zero.
Webhook: The provider calls you when something has happened.
Reconciliation: Comparing your own book with the provider's, line by line.`,
{h:"Watch it happen"},
anim("Pressed twice, paid once","The idempotency key",`
box u 0,1.2,2.4 Ana | Pay 30 $ | b
box s 4.2,1.2,2.6 Payment service | | t
box p 9,0.1,2.9 Provider | | v
disk k 9,2.3,2.9 Known keys | | g
note n 0,3.9,11.9 Ana presses the button. The train goes into a tunnel | | x
# The answer gets lost | The money has been collected. But Ana only sees a spinning wheel.
u>s pay | b
s>p 30 $ | t
p: - 30 $ | t
s/u ok
u: nothing happens? | r
# She presses again | For the server, it's a new order.
u>s pay | r
s>p 30 $ | r
p: - 60 $ | r
n: | r | | Nobody has done anything wrong, and still it's wrong
# A number for the intention | The app makes it up when the payment page is opened, not when the button is pressed.
n: | t | | The key is saved before the money moves
p: . | v
p: - 0 $ | v
u: key k-81 | b
u>s pay, k-81 | b
s>k k-81: started | g
k: k-81 started | g
s>p 30 $, k-81 | t
p: - 30 $ | t
k: k-81: ok | t
s/u ok
# Once more, the same number | The service looks it up, and gives the same answer as before.
u>s pay, k-81 | b
s>k k-81? | g
k>s ok | t
s>u paid | t
u: paid | t
n: | t | | One charge. The provider gets the key too, so it's safe there as well
# The same number, another amount | Then something's wrong. Refuse it.
u>s 50 $, k-81 | r
s>u 422 | r
n: | t | | Stripe, for example, compares the details and keeps keys for at least 24 hours
`),
anim("No answer isn't a no","The states of a payment",`
box a 0,0.4,2.2 new | | b
box b 3.1,0.4,2.4 in progress | | x
box c 6.6,0.4,2.2 paid | | x
box d 6.6,2.3,2.2 failed | | x
box e 9.8,0.4,2.1 refunded | | x
box q 3.1,2.3,2.4 unknown | | x
note n 0,3.9,11.9 A payment isn't true or false, it has a state | | x
# Write it down first, then call | Before the provider is asked, "in progress" is saved.
a>b | b
a: | x
b: 10:00:00 | b
n: | b | | If the program crashes now, you know that something was on its way
# The usual way | A clear answer: yes or no.
n: | t | | Most payments take two seconds
b>c | t
c: 10:00:02 | t
# Or no answer | 30 seconds of silence. Failed? Perhaps it was only the answer that got lost.
c: . | x
b>q | r
q: timeout | r
b: . | x
n: | r | | If you write "failed" now, Ana pays again somewhere else
# Ask | Every few minutes, until it's clear. Or the provider reports by itself (webhook).
q>c it was paid! | t
c: 10:04:11 | t
q: . | x
n: | t | | "Unknown" is an honest state. It just mustn't last forever
# Only certain ways are allowed | From "refunded", nothing leads back to "paid". Even if a message arrives late or twice.
c>e | g
e: 2 days later | g
e/c
n: | t | | The change is a condition again: only if the state is still "in progress"
`),
anim("Every movement twice","The ledger",`
disk a 0,0.3,3.6 Customer Ana | + 0 | b
disk b 4.1,0.3,3.6 Shop | + 0 | t
disk c 8.2,0.3,3.6 Fees | + 0 | g
box l1 0,1.9,11.9 Booking 1 | | x
box l2 0,3,11.9 Booking 2 | | x
box s 0,4.1,11.9 Sum of all the lines | 0.00 | t
note n 0,5.5,11.9 Three accounts, all amounts in cents | | x
# Not like this | balance = balance - 30. If it's wrong tomorrow, nobody knows why.
a: 970? 940? | r
n: | r | | An overwritten number has no history
# Ana pays 30 dollars | One movement, three lines: taken from Ana, given to the shop and for fees.
a: - 3,000 | b
b: + 2,910 | t
c: + 90 | g
l1: Ana - 3,000  shop + 2,910  fees + 90 | b
s: - 3,000 + 2,910 + 90 = 0 | t
n: | t | | All the lines in one transaction. Never only a part of them
# She sends it back | Nothing is deleted. A second booking in the opposite direction.
l2: Ana + 3,000  shop - 3,000 | g
a: 0 | b
b: - 90 | r
c: + 90 | g
s: 0 | t
n: | g | | And you see at once: the fee stays with the shop
# The total must always be zero | If it isn't, money has appeared or disappeared. An alarm goes off.
s: 0: everything's right | t
n: | t | | The balance is calculated: the sum of the lines. Stored only as a shortcut
`),
anim("Every evening: compare","Reconciliation",`
disk a 0,0.3,4 Our book | | t
disk b 7.8,0.3,4 The provider's list | | v
box x 4.7,0.3,2.4 Compare | | b
box r1 0,2,3.8 k-81  30.00 | | x
box r2 4.1,2,3.8 k-82  12.50 | | x
box r3 8.2,2,3.7 k-83  99.00 | | x
note n 0,3.6,11.9 Everything built properly. So why check? | | x
# Because two systems are never the same | Crash, lost message, a programming error. At some point, something's different.
a>x | t
&b>x | v
x: line by line | b
# Both the same | Tick, done. That's 99.9% of them.
r1: both | t
# Only with the provider | The money is there, but we know nothing about it. Our program had crashed.
r2: only provider | g
n: | g | | Ana has paid and got nothing. Enter it later, and send her lamp
# Only with us | We believe it's paid. The provider has never heard of it.
r3: only us | r
n: | r | | A lamp was given away. Find the reason at once
# Nobody looks, nobody notices | Without this evening check, you only hear about it from angry customers.
x: 2 differences today | a
n: | t | | Say it in the interview: prevent, and also check afterwards
`),
code("The book, tried out in PostgreSQL","sql",`CREATE TABLE payments (
  key     text PRIMARY KEY,                       -- the idempotency key
  cents   bigint NOT NULL CHECK (cents > 0),      -- whole cents, never float
  state   text NOT NULL DEFAULT 'in_progress');
CREATE TABLE entries (booking bigint, account text, cents bigint NOT NULL);

-- first attempt: 1 row. A repeat with the same key: 0 rows -> return the stored answer
INSERT INTO payments (key, cents) VALUES ('k-81', 3000) ON CONFLICT (key) DO NOTHING;

BEGIN;                                            -- state and book together, or neither
UPDATE payments SET state = 'paid' WHERE key = 'k-81' AND state = 'in_progress';
INSERT INTO entries VALUES (1,'ana',-3000), (1,'shop',2910), (1,'fees',90);
COMMIT;

SELECT booking, sum(cents) FROM entries GROUP BY booking HAVING sum(cents) <> 0;   -- must be empty
SELECT account, sum(cents) FROM entries GROUP BY account;                          -- the balances`),
cards(["Never touch card numbers","red","The card form comes from the provider","You only get a token","So most of the strict card rules (PCI DSS) don't apply to you"],["Webhooks","gold","Check the signature","They can come twice and in the wrong order","Save them, answer 200 at once, work later"],["Pay out later","blue","First authorise, capture when sending","Marketplaces: collect, then share out","Several currencies: one book per currency"])
);
ask("case","Why isn't an account balance simply overwritten?",["It's too slow","Without the single movements, you can't explain or prove how it came about","Databases can't do that","Because of the CAP theorem"],1,"The ledger is the truth, the balance is only the sum.");
ask("async","A provider's webhook \"paid\" arrives twice. What does a well-built service do?",["Books twice","Recognises it by the event ID or the state and does nothing the second time","Reports an error","Refunds it"],1,"Webhooks are delivered at least once. Processing them must be idempotent.");
