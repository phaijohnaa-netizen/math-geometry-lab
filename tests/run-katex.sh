#!/bin/sh
# ដំណើរការតេស្ត KaTeX ទូទាំង ២៨ មេរៀន ក្នុង headless Chrome  (ត្រូវការ Google Chrome)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
cat > "$TMP/hook.js" <<'EOF'
(function () {
  const rec = [], G = window.GeoLab;
  const walk = (o, path, tag) => {
    if (typeof o === 'string') rec.push([tag + '|' + path, o]);
    else if (Array.isArray(o)) o.forEach((x, i) => walk(x, path + '[' + i + ']', tag));
    else if (o && typeof o === 'object') Object.keys(o).forEach((k) => walk(o[k], path + '.' + k, tag));
  };
  const oe = G.extendLesson, or = G.registerLesson, oi = G.extendI18n;
  G.extendLesson = (l, id, b) => { walk(b, id, 'extendLesson:' + l); return oe(l, id, b); };
  G.registerLesson = (l) => { walk({ id: l.id, text: l.text, live: l.live, challenges: (l.challenges || []).map((c) => c.text), i18n: l.i18n }, l.id, 'register'); return or(l); };
  G.registerLessons = (a) => a.map(G.registerLesson);
  G.extendI18n = (l, p) => { walk(p, '', 'i18n:' + l); return oi(l, p); };
  window.__rec = rec;
})();
EOF
sed -e "s#<head>#<head><base href=\"file://$ROOT/\"><script>window.__errors=[];window.addEventListener('error',function(e){window.__errors.push(e.message)});</script>#" \
    -e "s#<script src=\"app.js\"></script>#<script src=\"app.js\"></script><script src=\"file://$TMP/hook.js\"></script>#" \
    -e "s#</body>#<script src=\"tests/katex-all.test.js\"></script></body>#" "$ROOT/index.html" > "$TMP/test.html"
"$CHROME" --headless=new --disable-gpu --allow-file-access-from-files --no-sandbox --window-size=1400,1000 \
  --user-data-dir="$TMP/profile" --virtual-time-budget=60000 --dump-dom "file://$TMP/test.html" 2>/dev/null > "$TMP/dom.html" || true
python3 - "$TMP/dom.html" <<'PY'
import re,sys,html
d=open(sys.argv[1],encoding='utf-8').read()
m=re.search(r'<pre id="__result">(.*?)</pre>',d,re.S)
if not m: print("NO RESULT (test script crashed)"); sys.exit(2)
t=html.unescape(m.group(1)); print(t)
sys.exit(1 if 'FAIL' in t else 0)
PY
