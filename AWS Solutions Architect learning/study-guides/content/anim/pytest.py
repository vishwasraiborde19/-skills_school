"""Runs every >>> line in content/anim/python, dataeng and sre and compares it with the ~ lines shown below it.
Usage: python content/anim/pytest.py [--fill]   (--fill writes the real output where it says "~ ?")
     "…" in an expected line matches anything."""
import ast, contextlib, glob, io, os, re, sys, traceback
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ok = bad = 0; skipped = []; FILL = "--fill" in sys.argv; fills = []
def js(s):  # undo JavaScript template escapes
    return re.sub(r"\\(.)", lambda m: {"n": "\n", "t": "\t"}.get(m[1], m[1]), s)
def run(src, ns):
    out = ns.setdefault("__out__", io.StringIO())  # one screen per animation
    out.seek(0); out.truncate()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            tree = ast.parse(src)
            for node in tree.body:
                exec(compile(ast.Interactive([node]), "<stdin>", "single"), ns)
        except BaseException as e:
            out.write("".join(traceback.TracebackException.from_exception(e).format_exception_only()).strip().splitlines()[-1] + "\n")
    return [l.rstrip() for l in out.getvalue().splitlines()]
for f in sorted(glob.glob("python/*.js") + glob.glob("dataeng/*.js") + glob.glob("sre/*.js") + glob.glob("cloudsec/*.js") + glob.glob("identity/*.js") + glob.glob("mlops/*.js") + glob.glob("fde/*.js") + glob.glob("solarch/*.js") + glob.glob("togaf/*.js") + glob.glob("gcp/*.js") + glob.glob("pm/*.js") + glob.glob("*/7-lowlevel.js") + [f for g in ("kubernetes","datasys","linux","containers","network","sysdesign","aws") for f in glob.glob(g + "/3-lowlevel.js")]):
    text = open(f, encoding="utf8").read()
    for m in re.finditer(r'anim\("((?:[^"\\]|\\.)*)","(?:[^"\\]|\\.)*",`\n(.*?)\n`\)', text, re.S):
        ns, code, want, was = {"__name__": "__main__"}, [], [], ""
        def check():
            global ok, bad
            if not code: return
            got = run("\n".join(code), ns); exp = [w.rstrip() for w in want]
            same = len(got) == len(exp) and all(re.fullmatch(".*".join(map(re.escape, e.split("…"))), g) for e, g in zip(exp, got))
            if exp == ["?"] and FILL: fills.append((f, code[-1], got))
            elif same: ok += 1
            else:
                bad += 1; print(f"\n{f} [{m[1]}]\n   code: " + "\n         ".join(code) + f"\n   shown: {exp}\n   real:  {got}")
            code.clear(); want.clear()
        for raw in m[2].split("\n"):
            l = raw.strip()
            if l.startswith(">>> "):
                check(); code.append(js(l[4:])); was = "py"
            elif l.startswith("... "): code.append(js(l[4:]))
            elif l.startswith("$ "): check(); was = "$"; skipped.append(f"{m[1]}: {l}")
            elif l.startswith("~") and was == "py": want.append(js(l[2:]))
        check()
print(f"\nPython {sys.version.split()[0]}: {ok} right, {bad} wrong, {len(skipped)} shell commands not run")
if "-v" in sys.argv: print("\n".join(skipped))
for f, last, got in fills:
    s = open(f, encoding="utf8", newline="").read(); mark = " " + last + "\n~ ?"; assert mark in s, last
    esc = lambda x: x.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
    s = s.replace(mark, " " + last + "\n" + "\n".join("~ " + esc(g) for g in got), 1); open(f, "w", encoding="utf8", newline="").write(s)
if fills: print(len(fills), "filled in")
sys.exit(bool(bad))
