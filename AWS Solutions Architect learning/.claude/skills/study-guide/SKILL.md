---
name: study-guide
description: Build a new visual study guide for a topic and add it to the Visual Study Library (the study-guides folder and its artifact). Use whenever the user names a topic to learn, says "add <topic>", "build a guide for <topic>", "add <topic> to the list/library", or runs /study-guide <topic>. Also use to deepen, review or fix an existing guide in the library.
---

# Study guide builder

The user is a visual learner who "delights in low-level details". When they name a topic, build a complete guide in the house style, add it to the library hub, verify it, and update the library artifact. Don't ask clarifying questions unless the topic is genuinely ambiguous (e.g. "Spring" — framework or season); otherwise pick the career-relevant reading and say which.

## Where things live

- `study-guides/engine.html` — shared template (do not fork it per guide).
- `study-guides/content/<name>.js` — one file per guide, sets `window.GUIDE={...}`.
- `study-guides/build.js` — `node build.js [name ...]` builds `<G.id>.html`, runs checks, copies the AWS kit to `aws-saa-guide.html`, and regenerates `index.html` from `hub.html`. Run from `study-guides/`. Must end with `total issues: 0`.
- `study-guides/hub.html` — hub template. Add the guide to `META` (track, color, short ≤10 chars so it fits a map node, blurb), to a row in `ROWS`, and to any relevant `ROUTES`. Tracks: infra, cloud, ops, data, code, ai, arch (add to `TRACKS` if a new one is needed). Unlisted guides still appear under "More guides", but always add them properly.
- Library artifact: "Visual Study Library", slug `fdb19c42-de1c-4953-8106-b9d186d480ad` (multi-file: `index.html` + every `<id>.html`). Call `list_files`, then `publish_files` with `slug`, `base_version` from `get_artifact`, `mode` patch, sending the new guide file plus `index.html` (and any other rebuilt guides). Tell the user it was "updated", never "published".

## Content file schema (copy the shape of `content/sre.js` or `content/togaf.js`)

Top level: `id` (`<topic>-guide`), `title` ("<Topic> Visual Study Guide"), `brand`, `mark` (≤5 chars, shown in a coloured tile), `search` (one paragraph, < 600 chars, describes what learners see/do), `railTitle`, `conceptsTitle`, `conceptsLede` (may contain `<b>`), `practiceTitle`, `practiceLede`, `domains` {key: label} used by questions, `modules[]`, `conceptCats` {key: label}, `concepts[]` as `[term, catKey, plain definition, example/command or ""]`, `bank[]` questions `{d, q, o:[...], a: index or [indexes] for "Choose 2", e: explanation}`.

Module: `{id, title, short, blurb, lede, tags[], analogy:{icon,t,p}, blocks[], remember[], traps[], qc:[{q,o,a,e}]}`. The first module is `overview` (no blurb/tags/qc) with blocks: `facts` (4 tiles), `{h:"Big ideas"}`, `decoder` (6 pairs), `{h:"Your route"}`, `{roadmap:true}`, `cards` (Builds on / Certifications / Practise).

Block types: `{h}`, `{p}`, `{facts:[[big,small],...]}`, `{decoder:[[term,explanation]]}`, `{cards:[{h,c,li:[] or p}]}` (c: accent teal blue violet gold red), `{table:{head:[],rows:[[]]}}` (cells may hold `<b>`), `{code:{t,lang,src,note?}}`, `{fig:{t,sub,steps:[...],svg:S=>...}}`, `{widget:{t,sub,html,init(root,{$,$$,esc}){}}}`, `{roadmap:true}`.

Diagram helper `S` (all coordinates in a viewBox; keep width 820):
- `S.svg(w,h,inner,ariaLabel)` — wrap everything.
- `S.box(x,y,w,h,title,sub,cls,steps,{rx,mono})` — `\n` for line breaks; cls: node, node-acc, node-teal, node-blue, node-vio, node-gold, node-red, node-ghost.
- `S.zone(x,y,w,h,label,cls,steps)` — cls zn-blue/teal/vio/gold/red/gray.
- `S.line(pointsArray | "M… C…", cls, steps, noArrow)` — cls flow, flow flow-teal/blue/vio/red/gold, wire.
- `S.lab(x,y,text,steps,n)`, `S.num(x,y,n,steps)`, `S.pk(path,dur,cls,steps)` (animated packet), `S.txt(x,y,text,cls,anchor)`, `S.raw(markup,steps)`.
- `steps` is a space-separated string of step numbers ("2 3"); every step in `fig.steps` must highlight at least one element (the build warns otherwise).

## Quality bar (non-negotiable)

1. **8–10 learnable modules** plus the overview, ordered from foundations to advanced, and always end with an **"Under the hood" / internals module** with low-level mechanics (data structures, algorithms, protocols, byte/flag/header level detail, exact defaults and limits, failure modes).
2. Every module: one animated stepped `fig` showing a **realistic production scenario** (real names, numbers, ports, sizes), plus at least one `table` or `code` block with concrete detail (commands, config, exact values), plus `cards`, 3 `remember`, 2 `traps`, 2 `qc`.
3. At least one interactive `widget` per guide that computes or simulates something real (calculator, simulator, explorer).
4. ≥ 50 concepts and ≥ 40 practice questions spread across all domains, scenario-style, with explanations; a few "Choose 2".
5. Overview fact tiles must match reality: modules = `modules.length - 1`, questions = `bank.length`. Check after every build.
6. Friendly, plain language; analogies for every module; real low-level detail alongside. Verify facts that change (versions, exam formats, prices, model IDs) — for Claude/Anthropic API code, load the claude-api skill first. Flag exam details as "check the official site".
7. No `</script` inside content strings.

## Workflow

1. Plan modules (show the user nothing yet; just build).
2. Write `content/<name>.js`, run `node build.js <name>`, fix every issue and the fact tiles.
3. Add to `hub.html` (META, ROWS, ROUTES), run `node build.js` (all) to regenerate `index.html`.
4. Browser check (built-in browser, file:/// URLs): open the guide, click through each module via `#rail a[href="#m-<id>"]`, exercise the widget, open `#concepts` and `#practice`, check the console for errors (blocked Google Fonts is harmless). Open `index.html` and confirm the new card and map node. The preview drops `#hash` on file URLs: that's a preview quirk.
5. Update the library artifact (see above), then tell the user what was added, with the link `https://claude.ai/artifact/YKyfrbMDVvrMsy69jqkTxQ`.

## Reviewing or deepening an existing guide

Read the content file fully, list concrete errors (wrong facts, outdated versions, miscounts, shallow modules), fix them, add missing key concepts and an "Under the hood" module if absent, rebuild, verify, update the artifact, and report what changed per guide.

### Deep files (how reviews are stored)
- Put review fixes and new "Under the hood" modules in `study-guides/content/deep/<name>.js` as `(G=>{ ... })(window.GUIDE);`. build.js appends that file automatically, and FIXFACTS recounts the overview's module and question tiles.
- Inside a deep file, push to `G.modules`, `G.concepts` and `G.bank`. Add a new category to `G.conceptCats.<key>` and a new domain to `G.domains.<key>` before using either. Fix mistakes in the base content in place, for example `G.modules.find(m=>m.id===...)`.
- Every deep module needs: at least one realistic fig with 4–5 steps, at least one table of exact mechanics/limits, a code block of real inspection commands, 3 cards, remember/traps/qc, about 15 concepts and 6 bank questions.
- Use only CSS classes and variables that engine.html defines (node-*, zn-*, flow-blue/gold/red/teal/vio, var(--accent)…). The build checks don't catch an undefined class, so grep for them.
- Check quick-changing limits (AWS quotas, model pricing, tool versions) online before stating them.

### Beginner layer (required for every guide)
The user learns as a beginner and wants a strong foundation first. Put this layer in `content/basics/<name>.js`; build.js appends it after the deep file, with the helpers from `content/basics/_lib.js` as `B`. Copy the shape of `content/basics/linux.js`. (Identity and network have the same layer inside their own files.)
- `map(fig(...))`: "The whole map on one page" on the overview, plus the "New to this?" card.
- `zero(cat, module, words, ...blocks)`: "Start from zero", for someone with no background: 6–7 words, 3–4 diagrams, something to try, a table.
- `add(moduleId, cat, words, fig)`: for **every** module, about 6 "In plain words" terms and at least one diagram that tells a small everyday story. Words also become concepts.
- `ask(domain, question, options, answer, explanation)`: at least 3 beginner questions.
- Explain a term before using it. Short sentences, real numbers, and compute every example.
- `fig(title, sub, text)` lays out a diagram from lines: `id col,row[,span][:steps] Title | sub | colour`, `a>b step label | colour` (`a-b` = no arrowhead), `[c0,r0,c1,r1] Zone | colour`, `1. explanation`. Leave an empty field as `| |`. Up to 5 columns. `sq(title, sub, text)` draws a sequence diagram. The build reports text that doesn't fit, overlapping labels and arrows that cross boxes.
- The AWS kit's beginner layer is `aws-basics.js` (START module and PER module blocks), injected by `aws-deep.js`.
- Write content files with the Write tool; very long shell heredocs are refused on Windows.

### Expert layer and coverage check (required for every guide)
The user wants to go from beginner to expert, so no core topic may be missing. Put this layer in `content/expert/<name>.js`; build.js loads it last. Copy the shape of `content/expert/sre.js`.
- `fig, sq, words, table, code, cards, add, ask, mod, terms, lab` are ready to use there without a prefix.
- `mod(afterId, cat, {id,title,short,blurb,lede,tags,analogy,remember,traps,qc}, words, ...blocks)` adds a whole module behind `afterId`. `terms(cat, text)` adds glossary entries only.
- `lab({title,blurb,lede,remember,traps,qc}, [[do, what you should see, what you learn],...])` adds the hands-on lab as the last module. Every guide has one, with about 10 steps.
- `sq` takes exactly three arguments: title, subtitle, text. The first line of the text names the actors.
- `coverage.js` holds the list of expert topics per guide (`term;synonym|term`). build.js runs it and counts each missing topic as an issue. For a new guide, write its list of 50 to 90 topics FIRST, add it to `C` and `F`, then write the content. It only finds missing words: whether a topic is explained well still needs reading.
- New modules shift the numbers: search the content for "module N" and correct it.
- The AWS kit's expert layer is `aws-expert.js`.
- In the preview browser, each newly opened file gets its own tab at desktop width: set 375 px again after every navigate, and check `innerWidth`.

### Animation layer (the user wants a detailed animation for every topic)
Real, seekable animations: things appear, move, change state, requests travel. Put them in `content/anim/<name>/1-beginner.js`, `2-…`; build.js joins the files in order and loads them last, with the helpers from `content/anim/_lib.js` (its header explains the text format). Copy the shape of `content/anim/kubernetes/`. So far Kubernetes, Containers, Networking, Linux, AWS, Terraform and System Design have this layer.
- `anim(title, subtitle, text)`: cast first (`box|pod|disk|zone|note id x,y,w Title | sub | colour | bar`), then scenes (`# Title | Explanation`) with 4 to 8 steps each. Tell one everyday story per animation: normal state, problem, cure, trap.
- `into(moduleId, ...anims)` puts them after "In plain words". New topics: `mod(...)` with `{h:"Watch it happen"}`.
- End with `levels([["Beginner",[ids]],…])` (orders the modules, headings in the rail) and `index()` on the overview (list of all animations with ticks).
- The build reports overlaps, text that is too wide, arrows through boxes and modules without an animation. It does NOT see stale states: after a fix, reset the sub with `.` (an empty field keeps the old text). Check all end states by eye: `section.__an.end(k)` shows step k; clone the SVGs into a grid and take screenshots.
- Never push long content through a shell heredoc: use the Write tool, one file per level.

### The AWS kit's deep modules
The AWS kit (`saa-study-kit.html`) isn't engine-based. Its "Under the hood" modules and extra questions live in `study-guides/aws-deep-content.js`; `aws-deep.js` injects them between DEEP markers on every build. Edit the content file, never the marked parts of the kit. `aws-course.js` holds the modules added for the beginner-to-expert path (serverless, containers, operations, accounts, hybrid, analytics, design). The kit's animations are in `content/anim/aws/`; `aws-deep.js` validates them, places them after "In plain words" and embeds the player. Module ids there have no `m-` prefix. Never patch layout by hand in the kit.

### Sequence diagrams
For protocol flows, copy the `seq(S, actors, msgs, label)` helper from the top of `content/identity.js`: actors are `"Name|subtitle"`, messages are `[from, to, text, step, flowClass]`, and `from === to` draws a note. Compute any hash, slot or size used as an example instead of inventing it.
