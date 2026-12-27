const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
add("elastic","es",`
Inverted index: From the word to the documents.
Token: One word after the text has been cut up.
Analyzer: Cuts up text and tidies it, such as Running → run.
Score: How well a document fits. The best ones come first.
Mapping: Which field has which type.
Shard: One part of the index.`,
fig("What happens to a sentence","\"The Blue Lamps are GREAT!\"",`
a 0,0 "The Blue Lamps are GREAT!" | | b
b 1,0 Cut up | The · Blue · Lamps · are · GREAT | v
c 2,0 Lower case | the · blue · lamps … | v
d 3,0 Tidy up | blue · lamp · great | v
i 3,1 Index | lamp → doc 5, doc 9 | g
s 1,1 Search "lamp" | goes through the same steps | a
t 2,1 doc 5 and doc 9 | best one first | t
a>b 1
b>c 2
c>d 3
d>i 4
s>t 5
t-i 5 | w
1. The text is cut into words.
2. All letters become small, so Lamp and lamp are the same.
3. An English analyzer also drops words like "the" and shortens plurals. The standard one only does steps 1 and 2.
4. For every word, the index notes in which documents it appears.
5. Your search goes through the same steps. So "lamp" also finds "Lamps".`));
add("elasticops","es",`
Primary shard: The original of one part of the index.
Replica shard: A copy on another machine.
Green, yellow, red: All copies there, some copies missing, some data missing.
ILM: Rules for how old indexes move and are deleted.
Heap: The memory of the Java program behind Elasticsearch.`,
fig("What does the colour mean?","An index with two shards and one copy each",`
[0,0,2,0]:1 Green | t
[0,1,2,1]:2 Yellow | g
[0,2,2,2]:3 Red | r
a 0,0 Node 1: P1, R2 | | t
b 1,0 Node 2: P2, R1 | | t
c 2,0 All there | one machine may fail | x
d 0,1 Node 1: P1, P2 | P2 took over | g
e 1,1 Node 2 is gone | | r
f 2,1 Everything can be found | but the copies are missing | x
g 0,2 Node 1 is gone too | | r
h 1,2 Node 2 is gone | | r
i 2,2 Data is missing | act now | x
a-b 1 | w
b-c 1 | w
d-e 2 | w
e-f 2 | w
g-h 3 | w
h-i 3 | w
1. <b>P</b> is an original, <b>R</b> its copy. They're never on the same machine.
2. One machine fails. The copy R2 becomes an original, and all searches still work. Yellow is a hint, not a disaster. With a single machine, it's always yellow.
3. If the second fails as well, parts are missing. The cluster is <b>red</b>.`));
