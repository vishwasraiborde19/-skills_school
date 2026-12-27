// Sources: redis 8.0 sds.h, rax.h, redis.conf
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("redismem",anim("=SDS: the string inside Redis, byte by byte","Simple dynamic strings: len, alloc, flags, buf",`
box p 0,0.3,2.8 Pointer | points to buf | b
box l 3.4,0.3,1.8 len | | x
box a 5.4,0.3,1.8 alloc | | x
box f 7.4,0.3,1.8 flags | | x
box u 9.4,0.3,2.5 buf | | x
box t 0,2.1,11.9 Header type | – | x
note n 0,3.7,11.9 In C, a text ends at the first zero byte. For a cache that also stores pictures and Protobuf, that isn't good enough | | x
# The layout | Length used, space reserved, one byte for the type, then the bytes themselves and a zero at the end.
>>> from struct import pack
>>> text = b"paid"
>>> sds8 = pack("<BBB", len(text), len(text), 1) + text + bytes(1)
>>> sds8.hex(" ")
~ '04 04 01 70 61 69 64 00'
l: 04 | t
a: 04 | t
f: 01 | t
u: 70 61 69 64 00 | t
n: | t | | STRLEN reads the length directly, in one step. And zero bytes in the content do no harm
# Five header types | Short texts shouldn't pay for a length of 8 bytes. The type is in the lowest 3 bits of flags.
>>> def header(n):
...     for name, limit, size in (("sdshdr5", 1 << 5, 1), ("sdshdr8", 1 << 8, 3), ("sdshdr16", 1 << 16, 5), ("sdshdr32", 1 << 32, 9)):
...         if n < limit: return name, size
...     return "sdshdr64", 17
>>> [header(n) for n in (20, 200, 5000, 100000)]
~ [('sdshdr5', 1), ('sdshdr8', 3), ('sdshdr16', 5), ('sdshdr32', 9)]
t: 1, 3, 5, 9 or 17 bytes in front | v
n: | v | | The pointer goes to buf, not to the header. One byte before it are the flags, and they tell how far back the header begins
# Appending | <code>APPEND</code> would need new memory each time. So Redis reserves more than necessary: double, and beyond 1 MB, always 1 MB more.
>>> def reserve(needed): return needed * 2 if needed < 1024 * 1024 else needed + 1024 * 1024
>>> [reserve(n) for n in (100, 5000, 3 * 1024 * 1024)]
~ [200, 10000, 4194304]
l: 100 used | t
a: 200 reserved | g
n: | g | | Fast for logs, but the reserve costs memory. After many APPENDs, MEMORY USAGE can show twice the length
# The 44-byte limit | A short string is stored together with its object header, in one piece of 64 bytes.
>>> 64 - 16 - 3 - 1
~ 44
$ redis-cli set k aaaaaaaaaabbbbbbbbbbccccccccccddddddddddeeee
$ redis-cli object encoding k
~ "embstr"
u: up to 44 bytes: embstr | t
t: object 16 + header 3 + text 44 + zero 1 = 64 | t
n: | t | | From 45 bytes on it's "raw": two pieces of memory and one more jump. For millions of small values, the difference is clear
`),anim("=The radix tree under streams","rax: shared prefixes, and listpacks as leaves",`
box h 0,1.2,2.4 head | | b
box a 3.2,1.2,2.6 "foo" | compressed node | x
box t 6.6,0.2,2.2 "t" → "er" | | x
box b 6.6,2.2,2.2 "b" → "ar" | | x
box x 9.6,0.2,2.3 footer | value | x
box y 9.6,2.2,2.3 foobar | value | x
note n 0,3.8,11.9 Redis needs a sorted index for streams that saves memory. The example with "footer" and "foobar" is from the source code itself | | x
# Same beginning, one node | "foo" exists only once. A chain without branches is squeezed into a single node.
h>a | b
a: 3 letters, 1 node | t
n: | t | | The node header has only 4 bytes: is it a key, is it empty, is it compressed, and the length in 29 bits
# The branch | One node, two letters, two pointers. The letter is in the parent, not in the child.
a>t t | t
a>b b | t
t>x | t
b>y | t
n: | t | | The search depends on the length of the key, not on how many keys there are
# A new key: "first" | It shares only the f. So the compressed node must be split.
a: split: "f", then "oo" and "irst" | g
n: | g | | When keys are deleted, chains are squeezed together again. The tree always stays as small as possible
# The use: a stream | The key is the ID of the entry: time and number, 16 bytes, the highest byte first. So sorted by bytes is also sorted by time.
>>> from struct import pack
>>> ids = [(1798329600123, 0), (1798329600123, 1), (1798329600124, 0)]
>>> keys = [pack(">QQ", ms, seq) for ms, seq in ids]
>>> keys == sorted(keys), keys[0][:8].hex()
~ (True, '000001a2b4cc087b')
h: orders:stream | b
a: common prefix: the time | t
n: | t | | IDs close together in time share the first bytes. Exactly what a radix tree is good at
# Not one entry per leaf | A leaf holds a listpack with up to 100 entries or 4,096 bytes. The tree only knows the first ID of each.
x: listpack, 100 entries | v
y: listpack, 37 entries | v
n: | v | | stream-node-max-entries and stream-node-max-bytes. 1 million entries: only 10,000 keys in the tree
# XRANGE | Jump to the last leaf that begins before the start ID. From there, go through the entries one by one.
$ redis-cli XRANGE orders:stream 1798329600123 + COUNT 10
$ redis-cli XINFO STREAM orders:stream
h>a | t
a>t | t
t>x | t
n: | t | | XINFO shows radix-tree-keys and radix-tree-nodes. If you delete single entries, the listpack is only freed when all of them are gone
`));
ask("rin","Why does OBJECT ENCODING show \"embstr\" for one value and \"raw\" for another that's one character longer?",["A bug","Up to 44 bytes, object, header and text fit into one 64-byte piece","raw values are compressed","embstr is only for numbers"],1,"16 bytes of object + 3 of header + 44 of text + 1 zero byte = 64. Longer texts get a piece of memory of their own.");
terms("rin",`SDS: Redis's own string: length and reserved space in front, then the bytes.
Radix tree: A search tree in which common beginnings of keys are only stored once.`);
