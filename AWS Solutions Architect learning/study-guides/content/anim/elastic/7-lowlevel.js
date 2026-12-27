// Sources: Lucene103PostingsFormat.java, RoaringDocIdSet.java, Elasticsearch node query cache settings
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("eslucene",anim("=The postings list, from numbers to bits","Gaps, blocks of 128 and skip data in the .doc file",`
box t 0,0.2,3 .tim: "timeout" | docFreq, pointer | b
box g 3.8,0.2,3.6 Document numbers | 7, 11, 15, 90 … | v
box d 8.2,0.2,3.7 Gaps | | x
box k 0,1.9,5.6 Block of 128 | | x
box s 6.3,1.9,5.6 Skip data | | x
note n 0,3.6,11.9 "timeout" is in 40 million of 200 million log lines. As numbers of 32 bits each, that would be 160 MB for one word | | x
# Only the gaps | The document numbers rise. So the distance to the one before is enough, and it's small.
>>> docs = [7, 11, 15, 90, 91, 130]
>>> gaps = [b - a for a, b in zip([0] + docs, docs)]
>>> gaps
~ [7, 4, 4, 75, 1, 39]
t>g | b
g>d | t
d: 7, 4, 4, 75, 1, 39 | t
n: | t | | The more frequent a word, the smaller its gaps. Frequent words are compressed best
# Blocks of 128 | Each block gets just as many bits per number as its largest gap needs.
>>> max(gaps).bit_length(), 128 * 7 // 8, 128 * 4
~ (7, 112, 512)
d>k | t
k: 7 bits each: 112 instead of 512 bytes | t
n: | t | | All numbers in a block have the same width. So the processor can unpack many of them at once (SIMD)
# The rest | What doesn't fill a block is stored in bytes. If the frequency is 1, it's hidden in the lowest bit.
>>> def tail(pairs):
...     out, last = [], 0
...     for doc, freq in pairs:
...         gap, last = doc - last, doc
...         out += [gap * 2 + 1] if freq == 1 else [gap * 2, freq]
...     return out
>>> tail([(7, 1), (11, 3)])
~ [15, 8, 3]
n: | t | | It's the example from Lucene's documentation: once in document 7, three times in document 11
# Skipping | Before each block stands: last document number, length in bytes. And the same again for every 32 blocks.
>>> 128 * 32
~ 4096
k>s | v
s: up to doc 51,200: 118 bytes further | v
n: | v | | "timeout AND node-17": if node-17 only appears in document 9 million, 4,096 entries are skipped at a time
# Skipping by score | The skip data also contains impacts: the best frequency and field length in the block.
s: best possible score: 1.2 | g
k: skipped, top 10 begin at 3.4 | g
n: | g | | Then the block needn't be read at all, though it contains hits. That's why total hits says "more than 10,000"
# A rare word | It appears in only one document. Then the number is directly in the term dictionary.
t: "o-4711" → doc 90 | t
g: not needed | x
n: | t | | A search for an ID never touches the .doc file. Sizes as in the format Lucene 10.3; later formats may use other block sizes
`));
low("essearch",anim("=The filter cache and its bitmaps","Roaring: three ways to store a set of documents",`
box q 0,1.3,2.8 filter | status: 500 | b
box c 3.6,1.3,2.8 Query cache | 10% of the heap | x
box a 7.4,0,4.5 Documents 0 to 65,535 | | x
box b 7.4,1.3,4.5 65,536 to 131,071 | | x
box d 7.4,2.6,4.5 131,072 to 196,607 | | x
note n 0,4.1,11.9 A dashboard sends the same filter every 10 seconds. Working it out again each time would be a waste | | x
# Rare hits are split up | If a filter matches less than 1% of a segment, the hits are divided into blocks of 65,536 documents. Within a block, 16 bits per number are enough.
>>> doc = 131500
>>> doc >> 16, doc & 0xFFFF
~ (2, 428)
q>c | b
n: | b | | From 1% on, Lucene takes one simple bitmap for the whole segment instead. Below that: each block in the way that suits it best
# Few hits | A plain list of 2-byte numbers, sorted.
c>a | t
a: 300 hits: list, 600 bytes | t
n: | t | | Is a document included? A binary search in the list
# Many hits in one block | One bit per document: always 8,192 bytes, no matter how many hits.
>>> 65536 // 8, 65536 // 8 // 2
~ (8192, 4096)
c>b | v
b: 30,000 hits: bits, 8,192 bytes | v
n: | v | | From 4,096 hits on, a list would be larger than the bitmap. That's exactly where the switch is
# Almost all | More than 61,440 of 65,536 match. Then only the exceptions are stored.
c>d | g
d: all but 40: list of 40, 80 bytes | g
n: | g | | Rare among all documents, but dense in one place: typical for errors that come within a few minutes
# Combining | status: 500 AND service: pay. Two bitmaps are combined 64 documents at a time.
b: bits AND bits | t
n: | t | | One processor instruction for 64 documents. That's why filters are so much cheaper than a scored search
# What isn't cached | Term queries are fast enough already. The same goes for small segments: under 10,000 documents or under 3% of the shard.
c: 10,000 queries at most | g
n: | r | | "now" in a filter changes with every request, so it never hits. Round it: now-1h/m. And each merge throws away the entries of the old segments
$ curl -s 'localhost:9200/_nodes/stats/indices/query_cache?filter_path=**.query_cache'
`));
ask("ein","Lucene stores a block with 5,000 hits in 65,536 documents as a bitmap, and one with 300 as a list. Why?",["Chance","Above 4,096 hits, 2 bytes per hit are more than the 8,192 bytes of the bitmap","Bitmaps are more accurate","Lists can't be sorted"],1,"4,096 × 2 bytes = 8,192 bytes = 65,536 bits. There, both are the same size.");
terms("ein",`Postings list: All documents in which a word appears, in rising order.
Skip data: Notes in front of each block, so a search can jump over it without reading.
Roaring bitmap: A set of numbers in blocks. Each block is a list or a bitmap, whichever is smaller.`);
