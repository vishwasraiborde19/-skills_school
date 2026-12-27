// Sources: MCP specification 2026-07-28 (versioning, transports, tools), platform.claude.com docs (streaming, structured outputs, schema rules), tiktoken _educational.py, XGrammar paper (arXiv 2411.15100)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("llm",anim("=How a tokenizer learns, and then splits your text","Byte-pair encoding (BPE), worked out",`
box t 0,0.2,3.4 Training text | six words | b
box p 4.4,0.2,3.2 Most common pair | | x
box m 8.6,0.2,3.3 Merge list | empty | x
box e 0,2,5.4 encode() | | x
box i 6.5,2,5.4 Token IDs | | x
note n 0,3.7,11.9 A model doesn't see letters or words. It sees numbers, and a small program decides beforehand where the text is cut | | x
# Start with single characters | Real tokenizers start with the 256 possible bytes, so that any text can be represented. Here, letters are enough.
>>> from collections import Counter
>>> words = [list(w) for w in "invoice invoices invoiced voice voices notice".split()]
>>> Counter(p for w in words for p in zip(w, w[1:])).most_common(3)
~ [(('i', 'c'), 6), (('c', 'e'), 6), (('v', 'o'), 5)]
t: every letter alone | t
t>p count | t
p: i + c, next to each other | t
n: | t | | Counted is which two pieces stand next to each other most often
# Merge, and count again | The most frequent pair becomes one new piece. Then everything is counted anew, tens of thousands of times in a real vocabulary.
>>> def merge(word, pair):
...     out = []
...     for c in word:
...         if out and (out[-1], c) == pair: out[-1] += c
...         else: out.append(c)
...     return out
>>> merges = []
>>> for _ in range(5):
...     pair = Counter(p for w in words for p in zip(w, w[1:])).most_common(1)[0][0]
...     words = [merge(w, pair) for w in words]
...     merges.append(pair)
>>> merges
~ [('i', 'c'), ('ic', 'e'), ('v', 'o'), ('vo', 'ice'), ('i', 'n')]
p>m | v
m: 5 merges, in order | v
n: | v | | The order is the vocabulary. It's fixed when the model is trained, and never changes afterwards
# Splitting new text | The same merges, in the same order. What was frequent in training becomes one token, what was rare falls into pieces.
>>> def encode(word):
...     word = list(word)
...     for pair in merges: word = merge(word, pair)
...     return word
>>> encode("invoice"), encode("invoicing"), encode("customs")
~ (['in', 'voice'], ['in', 'vo', 'ic', 'in', 'g'], ['c', 'u', 's', 't', 'o', 'm', 's'])
m>e | g
e: known: few pieces. New: many | g
e>i | g
i: one number per piece | g
n: | g | | A rare technical term or a part number can cost many times as many tokens as an everyday word
# What that means for bytes | Characters outside ASCII take several bytes. If their combinations were rare in training, the text needs more tokens.
>>> [(t, len(t), len(t.encode())) for t in ("invoice", "Prüfung", "請求書")]
~ [('invoice', 7, 7), ('Prüfung', 7, 8), ('請求書', 3, 9)]
t: 7, 7 and 3 characters | b
e: 7, 8 and 9 bytes | r
n: | r | | So measure costs per language with real documents. A rule of thumb from English doesn't hold everywhere
# Counting correctly | Each model family has its own vocabulary. A foreign tokenizer gives a foreign number.
i: count with the model's own counter | t
e: not with another one | r
$ curl https://api.anthropic.com/v1/messages/count_tokens …
n: | t | | Explains two well-known weaknesses as well: counting letters in a word, and arithmetic with long numbers. The model never sees the single characters
`));
low("agents",anim("=MCP on the wire: every message, version 2026-07-28","JSON-RPC, stdio and HTTP",`
box c 0,0.2,3.2 Client | your agent | b
box s 8.7,0.2,3.2 MCP server | invoices | v
box g 4.5,0.2,2.9 In between | | x
box q 0,2,5.6 Request | | x
box a 6.3,2,5.6 Answer | | x
note n 0,3.7,11.9 A bank's assistant should read invoices from an old system. What actually goes over the line between agent and server? | | x
# On the same machine: stdio | The client starts the server as a child process. One JSON message per line, in through stdin, out through stdout.
>>> import json
>>> def message(id, method, **params): return {"jsonrpc": "2.0", "id": id, "method": method, "params": params}
>>> line = json.dumps(message(1, "tools/list")) + "\\n"
>>> line
~ '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}\\n'
g: two pipes | t
c>g | t
g>s | t
q: id 1, tools/list | t
n: | t | | The end of the line is the end of the message. So a stray print() in the server breaks the connection. Logs belong on stderr
# The answer: what can you do? | Name, description and a JSON schema for each tool. The model reads exactly this.
s>g | v
a: name, description, inputSchema | v
q: tools/list | x
n: | v | | New: ttlMs and cacheScope say how long the list may be kept. A long list costs tokens in every call to the model
# No greeting any more | Up to 2025-11-25, a session began with <code>initialize</code>. Since 2026-07-28, <b>every</b> request carries its version itself.
>>> meta = {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}
>>> call = message(2, "tools/call", name="get_invoice", arguments={"id": "R-4711"}, _meta=meta)
>>> sorted(call["params"])
~ ['_meta', 'arguments', 'name']
q: tools/call + _meta | t
a: . | x
n: | t | | The server doesn't need to remember anything about the client. So any copy behind a load balancer can answer
# The result | Text or structured data. An error of the tool isn't an error of the protocol.
s>g | g
g>c | g
q: id 2 | x
a: id 2, content, isError: false | g
n: | g | | With isError: true, the text goes to the model, and it can try something else. A JSON-RPC error means: the call itself was wrong
# Over the network: Streamable HTTP | Each message is one POST to one address. The most important fields are also in the headers.
g: gateway, WAF | v
c>g POST | v
g>s | v
q: Mcp-Method: tools/call, Mcp-Name: get_invoice | v
a: JSON, or an SSE stream | v
n: | v | | So a gateway can allow or limit single tools without opening the body. The body decides: if the header doesn't match, the server must refuse
# The server needs something | A server doesn't ask questions of its own any more. It answers <b>input_required</b>, and the client repeats the call with the answer.
s>g | r
a: input_required + requestState | r
c>g | t
q: id 3, inputResponses + requestState | t
n: | t | | The state travels with the client, sealed by the server if it's clever. The repeated call needs a new id
# Old meets new | You'll meet both for a long time. An unknown version is answered with error −32022 and a list of the supported ones.
>>> error = {"code": -32022, "data": {"supported": ["2026-07-28", "2025-11-25"], "requested": "2027-01-01"}}
>>> max(v for v in error["data"]["supported"] if v <= error["data"]["requested"])
~ '2026-07-28'
g: . | x
q: unknown version | r
a: −32022: supported […] | t
n: | t | | A server with only the new version doesn't understand old clients, and the other way round. At the customer, check first which version both sides speak
`));
low("prod",anim("=Reading a stream, event by event","Server-sent events of the Messages API",`
box m 0,0.2,3.2 Model | | v
box w 4.3,0.2,3.3 HTTP connection | open | x
box u 8.7,0.2,3.2 Your program | | b
box e 0,2,5.6 Event | | x
box b 6.3,2,5.6 Collected so far | nothing | x
note n 0,3.7,11.9 A long answer takes half a minute. Nobody wants to look at an empty window for that long | | x
# The frame | <code>message_start</code> brings an empty message with the number of input tokens. The connection stays open.
m>w | t
w>u | t
e: message_start | t
b: content: [] | t
n: | t | | The format is SSE: a line "event:", a line "data:" with JSON, then an empty line
# Text, piece by piece | One block starts, many small deltas follow, then it stops. The number <code>index</code> says which block is meant.
>>> import json
>>> def parse(raw): return [json.loads(l[6:]) for l in raw.splitlines() if l.startswith("data: ")]
>>> raw = 'event: content_block_delta\\ndata: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "Your"}}\\n\\nevent: ping\\ndata: {"type": "ping"}\\n'
>>> [e["type"] for e in parse(raw)]
~ ['content_block_delta', 'ping']
m>w | t
w>u | t
e: content_block_delta, index 0 | t
b: "Your…" | t
n: | t | | Between them come pings. And new kinds of event can be added at any time: skip what you don't know
# A tool call comes in fragments | The input is JSON, cut anywhere. A single piece can't be read.
>>> parts = ['{"invoice', '_id": "R-4', '711", "amount": 89', '.5}']
>>> json.loads("".join(parts[:2]))
~ json.decoder.JSONDecodeError: Unterminated string starting at: line 1 column 16 (char 15)
e: input_json_delta, index 1 | v
b: {"invoice_id": "R-4 | r
n: | r | | The classic mistake: parsing after every piece. Or worse, repairing the half JSON and running the tool with it
# Complete at the stop | Only after <code>content_block_stop</code> do you put the pieces together, and check them against the schema.
>>> json.loads("".join(parts))
~ {'invoice_id': 'R-4711', 'amount': 89.5}
e: content_block_stop, index 1 | g
b: invoice_id, amount | g
n: | g | | Whoever sends out a refund needs this order: collect, parse, check, and only then act
# Why did it stop? | The reason comes in <code>message_delta</code>, almost at the very end, together with the output tokens.
e: message_delta: stop_reason, usage | v
b: tool_use, end_turn, max_tokens … | v
n: | v | | Without this event you don't know whether the answer is complete. max_tokens means: cut off in the middle
# The error after "200 OK" | The status code was sent long ago. If something fails now, it comes as an event in the stream.
e: error: overloaded_error | r
w: breaks off | r
b: half an answer | r
n: | r | | So monitoring by status code isn't enough. Count streams without message_stop, and never store half an answer as a whole one
`));
low("prompting",anim("=How structured output is enforced","Schema, grammar, and forbidden tokens",`
box s 0,0.2,3.2 JSON schema | from you | b
box g 4.3,0.2,3.3 Grammar | | x
box k 8.7,0.2,3.2 Mask | | x
box m 0,2,5.6 Model's scores | | v
box o 6.3,2,5.6 Output | | x
note n 0,3.7,11.9 "Answer only in JSON" works 98 times out of 100. With 50,000 invoices a day, that's 1,000 broken ones | | x
# The schema is translated | Before the model starts, the API compiles your schema into a <b>grammar</b>: rules for what may come next.
s>g compile | t
g: which texts are allowed? | t
n: | t | | It takes time, and longer for a complicated schema. Any change to it, even to a description, means compiling again
# What may come next? | The general principle, at small scale: from the text so far follows which tokens still lead to a valid result.
>>> valid = ['{"status":"' + s + '"}' for s in ("paid", "open", "overdue")]
>>> vocabulary = ['{"status":"', "Sure", "maybe", "paid", "open", "over", "due", '"}']
>>> def allowed(text): return [t for t in vocabulary if any(v.startswith(text + t) for v in valid)]
>>> allowed(""), allowed('{"status":"')
~ (['{"status":"'], ['paid', 'open', 'over'])
g>k | v
k: only what fits | v
o: {"status":" | v
n: | v | | At the beginning exactly one token is possible. "Sure, here's your JSON" can't even be started
# Forbidden means impossible | The model gives every token a score. Forbidden ones are taken out before the choice is made.
>>> scores = {"maybe": 4.1, "paid": 3.2, "over": 1.0, "open": 0.4}
>>> free = max(scores, key=scores.get)
>>> bound = max(allowed('{"status":"'), key=lambda t: scores.get(t, -99))
>>> free, bound
~ ('maybe', 'paid')
m: maybe 4.1, paid 3.2 | v
k: maybe → out | r
o: {"status":"paid | g
n: | g | | The form is guaranteed, not hoped for. Neither retries nor repairs are needed for it
# Form isn't truth | Look at the scores again: the model wanted to say "maybe". The schema didn't let it.
m: unsure | r
o: "paid", and it looks certain | r
n: | r | | So always leave a way out: an enum value "unclear", or null allowed. Otherwise you force it to guess
# With the Claude API | <code>output_config.format</code> for the answer, <code>strict: true</code> for the input of a tool.
s: type: json_schema | t
k: . | x
g: compiled by the API | t
m: . | x
o: valid JSON | g
n: | t | | additionalProperties: false, no recursive schemas, at most 256 strict tools per request. Compiling may take 180 seconds at most
# When it's still not valid | Two cases remain: the answer was cut off, or the model refused.
o: {"status":"pa | r
m: max_tokens or refusal | r
n: | r | | So check stop_reason first, and only then read the JSON
`));
ask("agents","A new MCP server (version 2026-07-28) runs in three copies behind a load balancer. Must every client always reach the same copy?",["Yes, because of the initialize handshake","No, every request carries its version and capabilities itself","Yes, because of JSON-RPC","Only with stdio"],1,"The handshake was dropped in this version. A request stands on its own. Older versions could tie a client to a session.");
ask("build","An output field \"status\" may be paid, open or overdue. The document says nothing about it. What does the model return with strict structured output?",["An error","An empty field","One of the three values, even though it doesn't know","The word \"unknown\""],2,"The grammar guarantees the form only. That's why a value such as \"unclear\" belongs in the schema.");
ask("prod","A stream began with status 200 and broke off without message_stop. What do you have?",["A complete answer","A short answer","An incomplete answer that mustn't be processed as finished","A cached answer"],2,"The status is sent before the first token. Errors afterwards come as an event, or as a broken connection.");
terms("llm",`Byte-pair encoding (BPE): Builds the vocabulary by merging the most frequent neighbouring pair again and again.`);
terms("agent",`JSON-RPC: A small format for calls: method, params and an id that links the answer to the request.
stdio transport: MCP between two processes on one machine: one JSON message per line over stdin and stdout.
Streamable HTTP: MCP over the network: one POST per message, answered with JSON or an SSE stream.`);
terms("prod",`content_block_delta: The stream event with the next piece of text, or of a tool's input.
Constrained decoding: Tokens that would break a grammar are removed before the choice, so the output always has the right form.`);
