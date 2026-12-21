import re, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
def src(fn): return open(os.path.join(HERE, 'orig', fn), encoding='utf8').read()
def js_arr(s):
    s = re.sub(r'//[^\n]*', '', s)
    s = re.sub(r',\s*\]', ']', s)
    return json.loads(s)
def grid(fn):
    s = src(fn)
    m = re.search(r'const (?:GRID|IM)\s*=\s*(\[\s*\[.*?\]\s*,?\s*\]);', s, re.S)
    return js_arr(m.group(1))
def colors(fn):
    s = src(fn)
    m = re.search(r'const COL=(\{.*?\});', s)
    if m:
        d = json.loads(m.group(1)); return [d[str(i)] for i in range(len(d))]
    root = re.search(r':root\s*\{(.*?)\}', s, re.S).group(1)
    cs = dict(re.findall(r'--c(\d+):\s*(#[0-9a-fA-F]+)', root))
    return [cs[str(i)] for i in range(len(cs))]
def tiles(G, k=3):
    n = len(G) // k
    return [[G[k*(t//n) + i//k][k*(t%n) + i%k] for i in range(k*k)] for t in range(n*n)]
