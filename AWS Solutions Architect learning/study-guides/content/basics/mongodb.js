const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
add("mongo","mongo",`
Collection: A drawer full of documents, like a table.
Field: One piece of data in a document, such as name.
Embed: Store it directly inside the document.
Reference: Only store the number of another document.
Index: A sorted list, so that not every document must be read.`,
fig("Embed or reference?","A blog post, its comments and its author",`
p 0,1 Post | title, text | t
q 1,0 Read together and few? | | b
r 1,2 Grows without end, or shared by many? | | b
e 2,0 Embed | tags: ["tea", "home"] | g
f 2,2 Reference | author_id: 12 | v
x 3,0 One question is enough | fast | t
y 3,2 Author changes the name | one place only | t
z 3,1 A million comments? | limit: 16 MB per document | r
p>q 1
p>r 2
q>e 1 yes | g
r>f 2 yes | v
e>x 3 | t
f>y 4 | t
z>f 5 | r
1. Tags always belong to the post, and there are few. So put them in.
2. The author has written many posts. Store only the number.
3. Embedded data comes with one question.
4. Referenced data is changed in only one place.
5. Comments can become many. A document may have at most 16 MB, so they get their own collection.`));
add("mongoscale","mongo",`
Primary: The server that accepts all writes.
Secondary: A server with a copy.
Replica set: A primary and its copies.
Election: The choice of a new primary.
Shard key: The field that decides on which server a document lives.`,
fig("The main server fails","A replica set with three members",`
a 0,0 Primary | accepts writes | t
b 1,0 Secondary 1 | copy | b
c 1,1 Secondary 2 | copy | b
x 0,1 Primary fails | | r
v 2,0 Election | 2 of 3 votes = majority | g
n 3,0 Secondary 1 | is now primary | t
o 3,1 Old server returns | becomes a secondary | x
a>b 1 copies
a>c 1
a>x 2 | r
b>v 3 vote | g
c>v 3 vote | g
v>n 4 | t
n-o 5 | w
1. Every change goes to the primary. The copies follow.
2. It fails. The others notice, because the regular sign of life is missing for 10 seconds.
3. They vote. For that they need a <b>majority</b>, hence three servers and not two.
4. Usually within about 12 seconds there's a new primary. The driver finds it by itself.
5. If the old one comes back, it catches up and stays a copy.`));
