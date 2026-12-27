mod("kafkastrat","kafka",{id:"kafkaeco",title:"Kafka: processing, security and quotas",short:"Kafka ecosystem",blurb:"Kafka Streams, ksqlDB, share groups, ACLs, SASL, quotas and monitoring.",
lede:"Storing events is the beginning. Now you want to calculate with them while they flow, decide who may read what, and make sure that one team doesn't slow down all the others.",
tags:["Streams","ksqlDB","state store","ACL","quota","share group"],
analogy:{icon:"🏭",t:"The conveyor belt",p:"The topic is a conveyor belt. <b>Kafka Streams</b> is a worker at the belt who counts, sorts and puts new parcels on a second belt. In a notebook they keep the running totals (<b>state store</b>). <b>ACLs</b> are the door with a list of names, and <b>quotas</b> make sure that nobody blocks the belt."},
remember:["Stream = what happened. Table = the latest state. You can turn one into the other.","Streams keeps its state locally and saves every change in a changelog topic.","Security has three layers: TLS (nobody listens), SASL (who are you?), ACL (what may you do?)."],
traps:["Joining two topics with different partition counts. Equal keys then aren't with the same worker.","Monitoring only the brokers. Users notice consumer lag first."],
qc:[{q:"A Kafka Streams app crashes and starts on another machine. Where does its state come from?",o:["It's lost","From the changelog topic in Kafka","From ZooKeeper","From the producer"],a:1,e:"Every change of the local store is also written to a compacted topic."},{q:"What does a share group do differently from a consumer group?",o:["Several consumers can work on the same partition and confirm each event separately","It encrypts","It has no offsets and loses data","It needs a key"],a:0,e:"It behaves like a classic queue. There's no guaranteed order for that."}]},`
Stream processing: Calculating while the events arrive, not at night.
State store: The notebook of a stream app, usually RocksDB on the local disk.
Window: A period over which you count, such as 5 minutes.
ksqlDB: Stream processing written as SQL, by Confluent.
ACL: A rule such as "Ana may read topic orders".
SASL: The login procedure at the broker, for example SCRAM or OAuth.
Quota: An upper limit per user, such as 10 MB/s.`,
fig("Orders per minute, live","A Kafka Streams app",`
t 0,0 Topic orders | 3 partitions | b
a 1,0:1,2 App, copy 1 | partitions 0 and 1 | a
b 1,1:1 App, copy 2 | partition 2 | a
s 2,0:2 State store | Berlin, 12:00 → 17 | g
o 3,0 Topic per-minute | result | t
c 2,1:4 Changelog topic | copy of the notebook | v
d 3,1 Dashboard, alarm | | x
t>a 1
t>b 1
a>s 2 | g
s>o 3 | t
s>c 4 | v
c>b 5 | r
o>d 3 | t
1. A Streams app is an ordinary Java program. Start it twice, and the copies share the partitions, like any consumer group.
2. For counting, it needs a memory. It's on the local disk, so it's fast.
3. Results go into a new topic, and others can use them.
4. Each change is also stored in Kafka.
5. If copy 1 dies, copy 2 rebuilds the notebook from there and goes on. With <code>processing.guarantee=exactly_once_v2</code>, nothing is counted twice within Kafka.`),
code("The same task in three languages","sql",`-- ksqlDB: a table that keeps itself up to date
CREATE STREAM orders (city VARCHAR, total DOUBLE)
  WITH (KAFKA_TOPIC='orders', VALUE_FORMAT='JSON');

CREATE TABLE per_minute AS
  SELECT city, COUNT(*) AS n, SUM(total) AS revenue
  FROM orders WINDOW TUMBLING (SIZE 1 MINUTE)
  GROUP BY city EMIT CHANGES;

-- Kafka Streams (Java):
--   orders.groupBy((k, o) -> o.city())
--         .windowedBy(TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(1)))
--         .count().toStream().to("per-minute");

-- Flink SQL: stronger with large state and late events
--   SELECT city, window_start, COUNT(*)
--   FROM TUMBLE(TABLE orders, DESCRIPTOR(ts), INTERVAL '1' MINUTES)   -- older versions: TABLE(TUMBLE(...))
--   GROUP BY city, window_start, window_end;`),
table(["Tool","What it is","Take it when"],["Plain consumer","Your own loop","Each event stands alone"],["Kafka Streams","A Java library in your app","Counting and joining, without another cluster"],["ksqlDB","SQL on top of Streams","Quick results without Java"],["Flink","Its own cluster","Large state, many sources, late events"],["Kafka Connect","Ready-made connectors","Only moving data in or out"]),
fig("Three questions at the door","A consumer wants to read",`
c 0,0 Consumer | team analysis | b
t 1,0 TLS | nobody can listen in | t
s 2,0 SASL | who are you? | g
a 3,0 ACL | may you do it? | r
k 4,0 Topic orders | | v
q 3,1 Quota | at most 20 MB/s | x
n 1,1 No rule? Refused | if super.users and authorizer are set | x
c>t 1
t>s 2
s>a 3
a>k 4 | t
k-q 5 | w
1. Everything runs through TLS.
2. SASL checks the identity: SCRAM (password), OAUTHBEARER (token), GSSAPI (Kerberos) or client certificates with mTLS.
3. The ACL decides: this user may <b>read</b> topic orders with group analysis. A consumer needs both: the topic <b>and</b> the group.
4. Only then does data flow.
5. The quota slows down clients that are too greedy. They get no error, only answers with a delay.`),
code("Rights and limits","bash",`# Analysis may read orders, with groups that begin with "analysis-"
kafka-acls.sh --bootstrap-server b1:9092 --command-config admin.properties --add \\
  --allow-principal User:analysis --operation Read --topic orders
kafka-acls.sh --bootstrap-server b1:9092 --command-config admin.properties --add \\
  --allow-principal User:analysis --operation Read \\
  --group analysis- --resource-pattern-type prefixed

# At most 20 MB/s reading
kafka-configs.sh --bootstrap-server b1:9092 --command-config admin.properties --alter \\
  --entity-type users --entity-name analysis --add-config 'consumer_byte_rate=20971520'`),
table(["Watch this","Healthy","If not"],["Under-replicated partitions","0","A broker is missing or too slow"],["Offline partitions","0","Act immediately: data isn't reachable"],["Active controllers in the cluster","Exactly 1","Check the quorum"],["Consumer lag","Stays about the same","Consumers too slow or stuck"],["Request handler idle","Above about 30%","Broker overloaded"],["Disk usage","Below about 80%","Shorten retention, tiered storage, more brokers"])
);
ask("kafka","A consumer gets <code>GroupAuthorizationException</code> although it may read the topic. What's missing?",["The right to read the consumer group","More partitions","A key","A larger heap"],0,"A consumer needs Read on the topic and on the group.");
