mod("copies","gen",{id:"sync",title:"Keeping copies in step: outbox, CDC and sagas",short:"Keeping in step",blurb:"One change, four systems. Why writing to two places always goes wrong at some point, and what does work.",
lede:"Your order is in MongoDB, the search copy in Elasticsearch, the cache in Redis and the event in Kafka. Who makes sure that all four say <b>the same thing</b>? If your program writes to all four, it will crash between the second and the third one day. This module shows how professionals solve that.",
tags:["dual write","outbox","CDC","Debezium","idempotent consumer","saga","rebuild"],
analogy:{icon:"📬",t:"The outgoing mail tray",p:"You don't run to the post office after every letter. You put it into the <b>tray</b> on your desk, together with your entry in the register. Someone comes by regularly, takes everything in it, and only ticks it off when it's been handed in. If they're ill for a day, the letters are still there."},
remember:["Never write to two systems one after the other and hope.","The change and the event in one transaction: outbox.","Every copy must be able to be thrown away and built again."],
traps:["Sending the event first and then saving. Then you tell of things that never happened.","Not being able to rebuild the search index because nobody knows how any more."],
qc:[{q:"What's the core of the outbox pattern?",o:["Two databases","The event is written in the same transaction as the change, and is sent afterwards","Kafka is written to first","A nightly job"],a:1,e:"Either both are there or neither. Sending can then be repeated as often as you like."},{q:"Change events can arrive twice. How does the search copy stay right?",o:["Impossible","Write by ID with a version: the same event twice gives the same result","Ignore everything","Delete it daily"],a:1,e:"Overwriting document 4711 with the same contents does no harm."}]},`
Dual write: Writing to two systems one after the other, without a safety net.
Outbox: A table of events that still have to be sent.
CDC: Change data capture: reading the change log of the database.
Debezium: A widely used CDC tool that runs in Kafka Connect.
Idempotent: Can be done twice without harm.
Saga: A process over several services, with an undo step for each step.
Source of truth: The original. All the others are copies.
Backfill: Filling a copy afterwards with everything that's older.`,
{h:"Watch it happen"},
anim("First here, then there","The dual write",`
box s 0,1.3,2.4 Shop | | b
disk d 4.6,0.1,3.4 Database | | t
box k 4.6,2.5,3.4 Kafka | | v
box w 9.4,1.3,2.4 Warehouse | | x
note n 0,4,11.8 Save the order, then send the event. Two lines of code | | x
# Works | For weeks.
s>d save | t
d: order 7 | t
s>k event | t
k: event 7 | t
k>w | t
w: packs 7 | t
# The crash in between | Saved, but not sent.
s>d save | t
d: order 7, 8 | t
s: crashes | r
w: knows nothing of 8 | r
n: | r | | Ana has paid. And waits. And there's no error in any log
# Then the other way round! | First send, then save. And the saving fails.
s: sends first | r
s>k event 9 | r
k: event 9 | r
k>w | r
w: packs 9 | r
s/d
d: no order 9 | r
n: | r | | Now the warehouse is sending something nobody has ordered
# Try and catch? | If the crash comes, no catch is run any more either.
n: | r | | There's no order in which it's right. Two systems, no common transaction: that doesn't go well
`),
anim("Into the tray","The outbox",`
box s 0,1.3,2.2 Shop | | b
zone z 3.2,0.2,4.2,3 Database, one transaction | | t
box o 3.6,1,3.4 orders | | x
box x 3.6,2.1,3.4 outbox | | x
box r 8.2,2.1,1.6 Sender | | v
box k 10.2,2.1,1.6 Kafka | | x
note n 0,3.7,11.8 The same task, but with one more table | | x
# Both together | Order and event in one transaction. Either both or neither.
s>o order 8 | t
&s>x event 8 | t
o: order 8 | t
x: 8: open | g
n: | t | | From here on, nothing can get lost any more
# A second program sends | It looks into the tray, and sends what's open.
n: | t | | It may be a second behind. That doesn't matter
x>r 8 | v
r>k 8 | v
k: 8 | t
x: 8: sent | t
# It crashes before ticking off | Then it sends once more. Twice instead of never.
x: 9: open | g
x>r 9 | v
r>k 9 | v
r: crashes | r
r>k 9 again | r
k: 8, 9, 9 | g
n: | g | | So whoever receives it has to cope with duplicates. Give each event a number
# In MongoDB | Two collections, one transaction. Exactly the same.
mongo> db.createCollection("orders"); db.createCollection("outbox"); const s = db.getMongo().startSession(), t = s.getDatabase(db.getName()); s.withTransaction(() => { t.orders.insertOne({ _id: 8 }); t.outbox.insertOne({ _id: "e8", type: "OrderPlaced", order: 8 }) }); [db.orders.countDocuments(), db.outbox.countDocuments()]
~ [ 1, 1 ]
x: 9: sent | t
r: . | v
n: | t | | It's the simplest reliable recipe. You don't need any new system for it
`),
anim("Read along in the diary","CDC with Debezium",`
box s 0,1.3,2.2 Shop | | b
disk d 3.2,1.3,2.6 Database | | t
box l 3.2,2.7,2.6 Change log | | x
box c 6.8,1.3,2.2 Debezium | | v
box e 9.8,0.1,2 Search | | x
box r 9.8,1.3,2 Cache | | x
box w 9.8,2.5,2 Reports | | x
note n 0,4.1,11.8 Every database already writes down each change for itself | | x
# The shop only writes to one place | It knows nothing of the others.
s>d price 17 | b
d>l | t
l: price: 19 to 17 | t
# Somebody reads along | WAL in PostgreSQL, oplog in MongoDB. Everything's in there, in the right order.
l>c | v
c: read up to 88 | v
# And tells everyone | (Kafka in between has been left out here.)
c>e | t
&c>r | t
&c>w | t
e: 17 | t
r: deleted | t
w: 17 | t
n: | t | | Changes made by hand or by an old program are noticed as well. No code can forget it
# If it stands still | PostgreSQL keeps the log until it's been read. And the disk fills up.
c: down for 2 days | r
l: 400 GB | r
n: | r | | So: an alarm, and max_slot_wal_keep_size as a limit
# What you tell | Table rows are your private inner life. If you rename a column, all the readers break.
c: outbox + CDC | t
l: only the outbox table | t
n: | t | | The best of both: write neat events into the outbox, and have Debezium read only that
`),
anim("Throw it away and build it again","Rebuilding a copy",`
disk d 0,1.3,2.6 Original | 5 million | t
box a 4.6,0.1,3.4 Search, old | wrong in places | r
box? b 4.6,2.5,3.4 Search, new | 0 | x
box s 9.4,1.3,2.4 Shop | | b
note n 0,4,11.8 The search copy is wrong. For how long, and where? Nobody knows | | x
# Compare | Count both, and take random samples. Every night, automatically.
d>a 5,000,000 or 4,998,112? | r
n: | r | | If you never compare, you only find out from your customers
# Build a new one next to it | First note where the change log is. Then copy everything.
n: | g | | The shop goes on using the old one meanwhile
+b
d>b*5 everything | t
b: 4.9 million | g
s>a still the old one | x
# Then catch up | Everything that has changed since then. From the bookmark you noted.
d>b changes | t
b: 5 million, up to date | t
n: | t | | Old changes may come twice. Since you write by ID and version, that does no harm
# Switch over | Turn the alias. Nobody notices anything.
s>b | t
a: . | x
n: | t | | Practise this while nothing is burning. If it takes 3 days, you need to know that
# A late, old event | "Price 19" arrives after "price 17". Compare the version, and don't let the old one in.
es> PUT /w1/_doc/lamp?version=8&version_type=external&filter_path=result {"price":17}
~ {"result":"created"}
es> PUT /w1/_doc/lamp?version=7&version_type=external {"price":19}
~ {"error":{…"type":"version_conflict_engine_exception",…"status":409}
n: | t | | The version comes from the original, not from the search
`),
anim("Flight, hotel, and no car","The saga",`
box s 4.4,0.1,3 Trip 7 | | b
box a 0,1.6,3.4 Flight | | x
box b 4.2,1.6,3.4 Hotel | | x
box c 8.4,1.6,3.4 Car | | x
note n 0,3.2,11.8 Three services, three databases. No common transaction | | x
# Step 1 and 2 | Booked, and booked.
s>a book | b
a: booked | t
s>b book | b
b: booked | t
# Step 3 fails | No car left. What about the flight and the hotel?
s>c book | b
c: sold out | r
n: | r | | You can't simply "roll back". They're already booked, with somebody else
# Undo | For each step, there's a counterpart. Backwards.
s: undo | g
s>b cancel | g
b: cancelled | x
s>a cancel | g
a: cancelled | x
n: | g | | That's not the same as "never happened": there's a cancellation in the statement
# If cancelling fails? | Keep on trying. So it must be possible to repeat it without harm.
s: steps written down | t
n: | t | | The state of the trip is in a database, so that it goes on after a crash. Temporal or Step Functions do that for you
# Put the risky one first | What can't be undone comes last: send the mail, take the money.
n: | t | | And ask: must it really be three services? In one database, it would be one transaction
`),
table(["Method","Safe?","Effort","Take it when"],["Write to both","no","small","never, if it matters"],["Nightly copy","yes, but a day old","small","reports"],["Outbox + sender","yes, at least once","medium","your services send events"],["CDC","yes, at least once","needs operating","copies for search and reports, old programs"],["Outbox + CDC","yes, at least once","the most","many teams, a lot of traffic"]),
code("Receive without being afraid of duplicates","python",`# The reader: do each event only once, although it may come twice
def handle(event, db):
    with db.transaction():
        # The number is unique. If it's already there, we've done it.
        new = db.execute("INSERT INTO done(event_id) VALUES (%s) ON CONFLICT DO NOTHING",
                         [event["id"]]).rowcount
        if new == 0:
            return                                  # seen before: nothing to do
        db.execute("UPDATE stock SET n = n - %s WHERE sku = %s",
                   [event["qty"], event["sku"]])
    # Only now move the bookmark in Kafka on.
    # Crash before that? The event comes again and is recognised.

# For copies, it's even simpler: always write the whole state under the same ID
#   PUT /products/_doc/lamp?version=8&version_type=external   {"price": 17}`),
cards(["Four questions for each copy","teal","Where's the original?","How far may it be behind?","How do I notice that it's wrong?","How do I build it again, and how long does that take?"],["Watch","gold","Age of the oldest unsent outbox row","Lag of the CDC reader","Difference in the number, every night"],["Keep it small","blue","The best copy is the one you don't need","Ask first whether the database can do it itself"])
);
ask("choose","A shop saves the order and then sends it to Kafka. Now and then, events are missing. What's the best cure?",["A longer timeout","Outbox: write the event in the same transaction, and send it afterwards","Send first, then save","acks=0"],1,"The crash between two systems can't be prevented, but it can be made harmless.");
ask("choose","In a saga, step 3 of 4 fails. What happens?",["The database rolls everything back","The counterparts of steps 2 and 1 are run","Everything starts again","Nothing"],1,"Each step has a compensation, and they're run backwards.");
