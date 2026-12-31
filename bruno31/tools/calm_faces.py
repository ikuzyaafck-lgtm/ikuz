# V2 rule (Kuzya 31.12): while a character speaks → ONE face ('talk': eyes open, only the mouth moves); no face flicker.
# Rewrites time-toggled face ternaries in scene files. usage: python3 -I tools/calm_faces.py [--apply] files...
import re, sys
AP = '--apply' in sys.argv; files = [f for f in sys.argv[1:] if f != '--apply']
S = r"(?:Math\.)?sin\([^()]*\)\s*>\s*-?[\d.]+"
F = r"Math\.floor\([^()]*\)\s*%\s*\d+(?:\s*===\s*0)?"
M = r"\(\s*t\s*\*\s*[\d.]+\s*\)\s*%\s*1\s*<\s*[\d.]+"
P = r"ph\s*%\s*2"
COND = f"(?:{S}|{F}|{M}|{P})"
rx = re.compile(r"\(?\s*" + COND + r"\s*\?\s*'(\w+)'\s*:\s*'(\w+)'\s*\)?")
DOG = {'bark', 'happy'}
tot = 0
for f in files:
    s = open(f).read(); n = 0
    def rep(m):
        global n
        a, b = m.group(1), m.group(2)
        if {a, b} <= DOG: return m.group(0)
        n += 1
        keep = 'talk' if 'talk' in (a, b) else a
        pre = '(' if m.group(0).startswith('(') and not m.group(0).endswith(')') else ''
        suf = ')' if m.group(0).endswith(')') and not m.group(0).startswith('(') else ''
        return pre + "'" + keep + "'" + suf
    s2 = rx.sub(rep, s)
    if n:
        print(f, n); tot += n
        if AP: open(f, 'w').write(s2)
print('total', tot)
