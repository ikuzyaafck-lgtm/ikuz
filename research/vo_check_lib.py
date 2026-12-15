import re
_E = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn",
      "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
_Z = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]
def de_int(n, unit=False):
    if n < 20: return "ein" if (n == 1 and unit) else _E[n]
    if n < 100:
        e, z = n % 10, _Z[n // 10]
        return z if e == 0 else ("ein" if e == 1 else _E[e]) + "und" + z
    if n < 1000:
        h, r = divmod(n, 100)
        return ("" if h == 1 else _E[h]) + "hundert" + (de_int(r) if r else "")
    if n < 1000000:
        t, r = divmod(n, 1000)
        return de_int(t, unit=True) + "tausend" + (de_int(r) if r else "")
    return str(n)
def de_num(tok):
    """digits -> German words; 1100-1999 read as a year (neunzehnhundert...)"""
    if "," in tok: a, b = tok.split(","); return de_num(a) + "komma" + "".join(_E[int(c)] for c in b)
    n = int(tok)
    if 1100 <= n <= 1999: return de_int(n // 100) + "hundert" + (de_int(n % 100) if n % 100 else "")
    return de_int(n)
