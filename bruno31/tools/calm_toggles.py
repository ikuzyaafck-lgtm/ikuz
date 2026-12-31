# V2: remove time-based flicker toggles (Math.floor(t*k)%n …) that switch faces/poses many times per second.
import re, sys, glob
rx = re.compile(r"Math\.floor\(t\*[\d.]+\)%\d+(?:\s*(?:!==|===)\s*\d)?")
tot = 0
for f in sys.argv[1:]:
    s = open(f).read(); out = []; last = 0; n = 0
    for m in rx.finditer(s):
        after = s[m.end():m.end()+30]
        if re.match(r"\)?\?\s*'bark'", after) or re.match(r"\)?\?\s*'#", after) or re.match(r"\)?\?\s*[\d.]", after): continue
        out.append(s[last:m.start()]); out.append('1'); last = m.end(); n += 1
    if n:
        out.append(s[last:]); open(f, 'w').write(''.join(out)); print(f, n); tot += n
print('total', tot)
