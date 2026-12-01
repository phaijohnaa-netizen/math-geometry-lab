/* ម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ (Automated Function Analyzer Engine)
   សម្រាប់មេរៀនថ្នាក់ទី ១១–១២ (បាក់ឌុប MoEYS + កម្មវិធីបារាំង Terminale/Bac S)
   - គ្មាន eval() / new Function() (ប្រើ Recursive-Descent Parser សុវត្ថិភាព ១០០%)
   - បង្កើតដេរីវេនិមិត្តសញ្ញា (Symbolic Differentiation), ដែនកំណត់, លីមីត, អាស៊ីមតូត,
     អនុគមន៍ជំនួយ g(x), តារាងអថេរភាព និងផ្ទៃក្រឡាអាំងតេក្រាល។
   - Export: window.FunctionAnalyzerEngine (Browser) និង module.exports (Node) */
(function (root) {
  'use strict';

  /* ---------- ឧបករណ៍ទ្រង់ទ្រាយលេខ & KaTeX ---------- */
  const EPS = 1e-9;
  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1000) / 1000);
  const round2 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const round4 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 10000) / 10000);
  const near = (a, b, tol) => Math.abs(a - b) <= (tol == null ? 1e-4 : tol);

  function numTex(v) {
    if (v === Infinity) return '+\\infty';
    if (v === -Infinity) return '-\\infty';
    if (!Number.isFinite(v)) return '?';
    if (near(v, Math.E, 1e-3)) return 'e';
    if (near(v, -Math.E, 1e-3)) return '-e';
    if (near(v, Math.E * Math.E, 1e-2)) return 'e^2';
    if (near(v, Math.PI, 1e-3)) return '\\pi';
    if (near(v, -Math.PI, 1e-3)) return '-\\pi';
    if (near(v, Math.LN2, 1e-3)) return '\\ln 2';
    if (near(v, -Math.LN2, 1e-3)) return '-\\ln 2';
    const r = round2(v);
    if (r === 0) return '0';
    // ប្រភាគសាមញ្ញ (ភាគបែង 2, 3, 4)
    for (const d of [2, 3, 4]) {
      const n = Math.round(v * d);
      if (Math.abs(v - n / d) < 1e-4 && n % d !== 0) {
        return n < 0 ? `-\\dfrac{${-n}}{${d}}` : `\\dfrac{${n}}{${d}}`;
      }
    }
    return String(r);
  }

  function linTex(m, p) {
    const M = clean0(m), P = clean0(p);
    if (M === 0) return numTex(P);
    const mStr = M === 1 ? 'x' : M === -1 ? '-x' : `${numTex(M)}x`;
    if (P === 0) return mStr;
    return `${mStr} ${P < 0 ? '-' : '+'} ${numTex(Math.abs(P))}`;
  }

  /* ---------- 1. Tokenizer & Recursive-Descent Parser (គ្មាន eval) ---------- */
  const FUNCS = new Set(['exp', 'ln', 'log', 'sqrt', 'abs', 'sin', 'cos', 'tan']);

  function normalizeInput(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[−–—]/g, '-')
      .replace(/[×·]/g, '*')
      .replace(/÷/g, '/')
      .replace(/²/g, '^2')
      .replace(/³/g, '^3')
      .replace(/π/g, 'pi')
      .trim();
  }

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let j = i, dots = 0;
        while (j < src.length && /[0-9.]/.test(src[j])) {
          if (src[j] === '.') dots++;
          j++;
        }
        const raw = src.slice(i, j);
        if (dots > 1 || raw === '.') return { error: i, msgKm: 'លេខមិនត្រឹមត្រូវត្រង់ ' + raw, msgEn: 'Invalid number: ' + raw };
        tokens.push({ type: 'num', value: parseFloat(raw), pos: i });
        i = j; continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        let j = i;
        while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
        const word = src.slice(i, j).toLowerCase();
        if (FUNCS.has(word)) {
          tokens.push({ type: 'fn', value: word === 'log' ? 'ln' : word, pos: i });
        } else if (word === 'x') {
          tokens.push({ type: 'var', value: 'x', pos: i });
        } else if (word === 'e' || word === 'pi') {
          tokens.push({ type: 'const', value: word, pos: i });
        } else {
          // អនុញ្ញាតការសរសេរជាប់គ្នាដូចជា xln(x) ឬ xexp(x)
          let matched = false;
          for (const fn of ['exp', 'sqrt', 'abs', 'sin', 'cos', 'tan', 'ln', 'log']) {
            if (word.startsWith('x' + fn) && word.length === fn.length + 1) {
              tokens.push({ type: 'var', value: 'x', pos: i });
              tokens.push({ type: 'fn', value: fn === 'log' ? 'ln' : fn, pos: i + 1 });
              matched = true; break;
            }
          }
          if (!matched) {
            return {
              error: i,
              msgKm: `មិនស្គាល់និមិត្តសញ្ញា «${word}» (ប្រើ x, e, pi, exp, ln, sqrt, abs, sin, cos, tan)`,
              msgEn: `Unknown symbol "${word}" (use x, e, pi, exp, ln, sqrt, abs, sin, cos, tan)`
            };
          }
        }
        i = j; continue;
      }
      if ('+-*/^()'.includes(ch)) {
        tokens.push({ type: ch === '(' || ch === ')' ? ch : 'op', value: ch, pos: i });
        i++; continue;
      }
      return {
        error: i,
        msgKm: `តួអក្សរមិនគាំទ្រ «${ch}»`,
        msgEn: `Unsupported character "${ch}"`
      };
    }

    // បញ្ចូលគុណលាក់ (*) ដោយស្វ័យប្រវត្តិ (ឧ. 2x, 2(x+1), (x+1)exp(-x), x ln(x))
    const out = [];
    const isLeftVal = (t) => t && (t.type === 'num' || t.type === 'var' || t.type === 'const' || t.type === ')');
    const isRightVal = (t) => t && (t.type === 'var' || t.type === 'const' || t.type === 'fn' || t.type === '(');
    for (let k = 0; k < tokens.length; k++) {
      const cur = tokens[k], prev = out[out.length - 1];
      if (isLeftVal(prev) && isRightVal(cur)) {
        out.push({ type: 'op', value: '*', pos: cur.pos });
      }
      out.push(cur);
    }
    return { tokens: out };
  }

  function parseExpression(raw) {
    const src = normalizeInput(raw);
    if (!src) {
      return {
        ok: false,
        errorKm: 'សូមបញ្ចូលរូបមន្តអនុគមន៍ (ឧ. (2x+1)/(x-1) ឬ x-1+exp(-x))',
        errorEn: 'Please enter a function formula (e.g. (2x+1)/(x-1) or x-1+exp(-x))'
      };
    }
    const tokRes = tokenize(src);
    if (tokRes.error != null) {
      return { ok: false, errorKm: tokRes.msgKm, errorEn: tokRes.msgEn, pos: tokRes.error };
    }
    const toks = tokRes.tokens;
    let idx = 0;
    const peek = () => toks[idx] || null;
    const eat = () => toks[idx++];

    function parseAdd() {
      let node = parseMul();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = eat().value;
        node = { type: 'bin', op, left: node, right: parseMul() };
      }
      return node;
    }

    function parseMul() {
      let node = parseUnary();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = eat().value;
        node = { type: 'bin', op, left: node, right: parseUnary() };
      }
      return node;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = eat().value;
        const arg = parseUnary();
        return op === '-' ? { type: 'neg', arg } : arg;
      }
      return parsePow();
    }

    function parsePow() {
      let base = parsePrimary();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        eat();
        const exp = parseUnary(); // right-associative, supports e^-x
        base = { type: 'bin', op: '^', left: base, right: exp };
      }
      return base;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw { km: 'រូបមន្តមិនទាន់ពេញលេញ', en: 'Unexpected end of formula' };
      if (t.type === 'num') { eat(); return { type: 'num', value: t.value }; }
      if (t.type === 'var') { eat(); return { type: 'var', name: 'x' }; }
      if (t.type === 'const') { eat(); return { type: 'const', name: t.value }; }
      if (t.type === 'fn') {
        const fn = eat().value;
        let arg;
        if (peek() && peek().type === '(') {
          eat();
          arg = parseAdd();
          if (!peek() || peek().type !== ')') throw { km: `ខ្វះវង់ក្រចកបិទ ) សម្រាប់ ${fn}`, en: `Missing closing ")" for ${fn}` };
          eat();
        } else if (peek() && (peek().type === 'var' || peek().type === 'num' || peek().type === 'const')) {
          arg = parsePrimary();
        } else {
          throw { km: `ត្រូវការវង់ក្រចកក្រោយ ${fn}(...)`, en: `Expected "(" after ${fn}` };
        }
        return { type: 'call', fn, arg };
      }
      if (t.type === '(') {
        eat();
        const inner = parseAdd();
        if (!peek() || peek().type !== ')') throw { km: 'ខ្វះវង់ក្រចកបិទ )', en: 'Missing closing parenthesis ")"' };
        eat();
        return inner;
      }
      throw { km: `វាក្យសម្ព័ន្ធមិនត្រឹមត្រូវត្រង់ «${t.value}»`, en: `Unexpected token "${t.value}"` };
    }

    try {
      const ast = parseAdd();
      if (idx < toks.length) {
        const extra = toks[idx].value;
        return { ok: false, errorKm: `តួអក្សរលើសត្រង់ «${extra}»`, errorEn: `Unexpected trailing token "${extra}"` };
      }
      return { ok: true, ast, expr: src };
    } catch (err) {
      return {
        ok: false,
        errorKm: err && err.km ? err.km : 'រូបមន្តមិនត្រឹមត្រូវ',
        errorEn: err && err.en ? err.en : 'Invalid formula syntax'
      };
    }
  }

  /* ---------- 2. វាយតម្លៃ AST ដោយសុវត្ថិភាព (គ្មាន NaN) ---------- */
  function evalAst(node, x) {
    if (!node) return null;
    switch (node.type) {
      case 'num': return node.value;
      case 'var': return x;
      case 'const': return node.name === 'e' ? Math.E : Math.PI;
      case 'neg': {
        const v = evalAst(node.arg, x);
        return v === null ? null : -v;
      }
      case 'call': {
        const a = evalAst(node.arg, x);
        if (a === null) return null;
        let r;
        if (node.fn === 'exp') { if (a > 700) return null; r = Math.exp(a); }
        else if (node.fn === 'ln') { if (a <= 1e-11) return null; r = Math.log(a); }
        else if (node.fn === 'sqrt') { if (a < -1e-11) return null; r = Math.sqrt(Math.max(0, a)); }
        else if (node.fn === 'abs') r = Math.abs(a);
        else if (node.fn === 'sin') r = Math.sin(a);
        else if (node.fn === 'cos') r = Math.cos(a);
        else if (node.fn === 'tan') { if (Math.abs(Math.cos(a)) < 1e-10) return null; r = Math.tan(a); }
        else return null;
        return Number.isFinite(r) && Math.abs(r) < 1e14 ? r : null;
      }
      case 'bin': {
        const l = evalAst(node.left, x), r = evalAst(node.right, x);
        if (l === null || r === null) return null;
        let out;
        if (node.op === '+') out = l + r;
        else if (node.op === '-') out = l - r;
        else if (node.op === '*') out = l * r;
        else if (node.op === '/') { if (Math.abs(r) < 1e-11) return null; out = l / r; }
        else if (node.op === '^') {
          if (l < 0 && Math.abs(r - Math.round(r)) > 1e-9) return null;
          if (l === 0 && r <= 0) return null;
          out = Math.pow(l, r);
        } else return null;
        return Number.isFinite(out) && Math.abs(out) < 1e14 ? out : null;
      }
      default: return null;
    }
  }

  /* ---------- 3. ដេរីវេនិមិត្តសញ្ញា + សម្រួល + បម្លែងជា KaTeX ---------- */
  const N = (v) => ({ type: 'num', value: v });
  const BIN = (op, left, right) => ({ type: 'bin', op, left, right });
  const NEG = (arg) => ({ type: 'neg', arg });
  const CALL = (fn, arg) => ({ type: 'call', fn, arg });

  function isConstNode(n) {
    if (!n) return false;
    if (n.type === 'num' || n.type === 'const') return true;
    if (n.type === 'neg') return isConstNode(n.arg);
    if (n.type === 'call') return isConstNode(n.arg);
    if (n.type === 'bin') return isConstNode(n.left) && isConstNode(n.right);
    return false;
  }

  function diffAst(n) {
    switch (n.type) {
      case 'num':
      case 'const': return N(0);
      case 'var': return N(1);
      case 'neg': return NEG(diffAst(n.arg));
      case 'bin': {
        const u = n.left, v = n.right;
        const du = diffAst(u), dv = diffAst(v);
        if (n.op === '+') return BIN('+', du, dv);
        if (n.op === '-') return BIN('-', du, dv);
        if (n.op === '*') return BIN('+', BIN('*', du, v), BIN('*', u, dv));
        if (n.op === '/') return BIN('/', BIN('-', BIN('*', du, v), BIN('*', u, dv)), BIN('^', v, N(2)));
        if (n.op === '^') {
          if (u.type === 'const' && u.name === 'e') return BIN('*', n, dv);
          if (isConstNode(v)) {
            const c = evalAst(v, 0);
            return BIN('*', BIN('*', N(c), BIN('^', u, N(clean0(c - 1)))), du);
          }
          return BIN('*', n, BIN('+', BIN('*', dv, CALL('ln', u)), BIN('*', v, BIN('/', du, u))));
        }
        return N(0);
      }
      case 'call': {
        const u = n.arg, du = diffAst(u);
        if (n.fn === 'exp') return BIN('*', CALL('exp', u), du);
        if (n.fn === 'ln') return BIN('/', du, u);
        if (n.fn === 'sqrt') return BIN('/', du, BIN('*', N(2), CALL('sqrt', u)));
        if (n.fn === 'sin') return BIN('*', CALL('cos', u), du);
        if (n.fn === 'cos') return BIN('*', NEG(CALL('sin', u)), du);
        if (n.fn === 'tan') return BIN('/', du, BIN('^', CALL('cos', u), N(2)));
        if (n.fn === 'abs') return BIN('*', BIN('/', u, CALL('abs', u)), du);
        return N(0);
      }
      default: return N(0);
    }
  }

  function simplifyAst(n) {
    if (!n) return n;
    if (n.type === 'neg') {
      const a = simplifyAst(n.arg);
      if (a.type === 'num') return N(clean0(-a.value));
      if (a.type === 'neg') return a.arg;
      return NEG(a);
    }
    if (n.type === 'call') {
      const a = simplifyAst(n.arg);
      return CALL(n.fn, a);
    }
    if (n.type === 'bin') {
      const l = simplifyAst(n.left), r = simplifyAst(n.right);
      if (l.type === 'num' && r.type === 'num') {
        if (n.op === '+') return N(clean0(l.value + r.value));
        if (n.op === '-') return N(clean0(l.value - r.value));
        if (n.op === '*') return N(clean0(l.value * r.value));
        if (n.op === '^') return N(clean0(Math.pow(l.value, r.value)));
        if (n.op === '/' && Math.abs(r.value) > EPS && Number.isInteger(l.value / r.value)) return N(l.value / r.value);
      }
      if (n.op === '+') {
        if (l.type === 'num' && l.value === 0) return r;
        if (r.type === 'num' && r.value === 0) return l;
        if (r.type === 'neg') return simplifyAst(BIN('-', l, r.arg));
        if (r.type === 'num' && r.value < 0) return BIN('-', l, N(-r.value));
      }
      if (n.op === '-') {
        if (r.type === 'num' && r.value === 0) return l;
        if (l.type === 'num' && l.value === 0) return simplifyAst(NEG(r));
        if (r.type === 'neg') return simplifyAst(BIN('+', l, r.arg));
        if (r.type === 'num' && r.value < 0) return BIN('+', l, N(-r.value));
      }
      if (n.op === '*') {
        if ((l.type === 'num' && l.value === 0) || (r.type === 'num' && r.value === 0)) return N(0);
        if (l.type === 'num' && l.value === 1) return r;
        if (r.type === 'num' && r.value === 1) return l;
        if (l.type === 'num' && l.value === -1) return simplifyAst(NEG(r));
        if (r.type === 'num' && r.value === -1) return simplifyAst(NEG(l));
        if (r.type === 'num' && l.type !== 'num') return simplifyAst(BIN('*', r, l));
        if (l.type === 'num' && r.type === 'bin' && r.op === '*' && r.left.type === 'num') {
          return simplifyAst(BIN('*', N(clean0(l.value * r.left.value)), r.right));
        }
        if (r.type === 'neg') return simplifyAst(NEG(BIN('*', l, r.arg)));
        if (l.type === 'neg') return simplifyAst(NEG(BIN('*', l.arg, r)));
      }
      if (n.op === '/') {
        if (l.type === 'num' && l.value === 0) return N(0);
        if (r.type === 'num' && r.value === 1) return l;
        if (r.type === 'num' && r.value === -1) return simplifyAst(NEG(l));
      }
      if (n.op === '^') {
        if (r.type === 'num' && r.value === 0) return N(1);
        if (r.type === 'num' && r.value === 1) return l;
      }
      return BIN(n.op, l, r);
    }
    return n;
  }

  function prec(n) {
    if (!n) return 9;
    if (n.type === 'bin') {
      if (n.op === '+' || n.op === '-') return 1;
      if (n.op === '*') return 2;
      if (n.op === '/') return 3;
      if (n.op === '^') return 4;
    }
    if (n.type === 'neg') return 2;
    return 5;
  }

  function astToTex(n, parentPrec, isRight) {
    if (!n) return '';
    parentPrec = parentPrec || 0;
    let out = '';
    if (n.type === 'num') out = numTex(n.value);
    else if (n.type === 'var') out = 'x';
    else if (n.type === 'const') out = n.name === 'e' ? 'e' : '\\pi';
    else if (n.type === 'neg') {
      const a = astToTex(n.arg, 2, true);
      out = (n.arg.type === 'bin' && (n.arg.op === '+' || n.arg.op === '-')) ? `-(${a})` : `-${a}`;
    } else if (n.type === 'call') {
      if (n.fn === 'exp') out = `e^{${astToTex(n.arg, 0)}}`;
      else if (n.fn === 'sqrt') out = `\\sqrt{${astToTex(n.arg, 0)}}`;
      else if (n.fn === 'abs') out = `|${astToTex(n.arg, 0)}|`;
      else if (n.fn === 'ln') {
        const simple = n.arg.type === 'var' || n.arg.type === 'num' || n.arg.type === 'const';
        out = simple ? `\\ln ${astToTex(n.arg, 0)}` : `\\ln\\left(${astToTex(n.arg, 0)}\\right)`;
      } else {
        out = `\\${n.fn}\\left(${astToTex(n.arg, 0)}\\right)`;
      }
    } else if (n.type === 'bin') {
      if (n.op === '/') {
        out = `\\dfrac{${astToTex(n.left, 0)}}{${astToTex(n.right, 0)}}`;
      } else if (n.op === '^') {
        const needP = n.left.type === 'bin' || n.left.type === 'neg' || (n.left.type === 'call' && n.left.fn === 'ln');
        const bStr = needP ? `\\left(${astToTex(n.left, 0)}\\right)` : astToTex(n.left, 4);
        out = `${bStr}^{${astToTex(n.right, 0)}}`;
      } else if (n.op === '*') {
        const ls = astToTex(n.left, 2), rs = astToTex(n.right, 2, true);
        const implicit = (n.left.type === 'num' && n.right.type !== 'num') ||
          (n.left.type === 'var' && (n.right.type === 'call' || n.right.type === 'bin')) ||
          (n.left.type === 'bin' && (n.left.op === '+' || n.left.op === '-'));
        out = implicit ? `${ls}${rs}` : `${ls} \\cdot ${rs}`;
      } else {
        const ls = astToTex(n.left, 1), rs = astToTex(n.right, 1, n.op === '-');
        out = `${ls} ${n.op} ${rs}`;
      }
    }
    const myP = prec(n);
    if (myP < parentPrec || (isRight && myP === parentPrec && n.type === 'bin' && (n.op === '-' || n.op === '+'))) {
      return `\\left(${out}\\right)`;
    }
    return out;
  }

  /* ---------- 4. ប្រមូលដែនកំណត់ & រកឫសលេខ ---------- */
  function bisectRoot(fn, a, b) {
    let fa = fn(a), fb = fn(b);
    if (fa === null || fb === null) return null;
    if (Math.abs(fa) < 1e-10) return a;
    if (Math.abs(fb) < 1e-10) return b;
    if (fa * fb > 0) return null;
    let lo = a, hi = b;
    for (let k = 0; k < 48; k++) {
      const m = 0.5 * (lo + hi), fm = fn(m);
      if (fm === null) return null;
      if (Math.abs(fm) < 1e-10) return m;
      if (fa * fm <= 0) { hi = m; fb = fm; } else { lo = m; fa = fm; }
    }
    return 0.5 * (lo + hi);
  }

  function findRoots(fn, lo, hi, steps) {
    const Nst = steps || 320, h = (hi - lo) / Nst;
    const roots = [];
    const pushRoot = (r) => {
      if (r === null || !Number.isFinite(r)) return;
      const snapped = Math.abs(r - Math.round(r * 2) / 2) < 1e-3 ? Math.round(r * 2) / 2 : r;
      if (!roots.some((u) => Math.abs(u - snapped) < 1e-2)) roots.push(snapped);
    };
    let prevX = lo, prevY = fn(lo);
    if (prevY !== null && Math.abs(prevY) < 1e-7) pushRoot(prevX);
    for (let i = 1; i <= Nst; i++) {
      const x = lo + i * h, y = fn(x);
      if (y !== null && Math.abs(y) < 1e-7) pushRoot(x);
      if (prevY !== null && y !== null && prevY * y < 0) {
        pushRoot(bisectRoot(fn, prevX, x));
      }
      prevX = x; prevY = y;
    }
    return roots.sort((a, b) => a - b);
  }

  function collectConstraints(node, dens, posArgs) {
    if (!node) return;
    if (node.type === 'bin' && node.op === '/') dens.push(node.right);
    if (node.type === 'call' && (node.fn === 'ln' || node.fn === 'sqrt')) posArgs.push({ fn: node.fn, arg: node.arg });
    if (node.left) collectConstraints(node.left, dens, posArgs);
    if (node.right) collectConstraints(node.right, dens, posArgs);
    if (node.arg) collectConstraints(node.arg, dens, posArgs);
  }

  function detectDomain(ast) {
    const dens = [], posArgs = [];
    collectConstraints(ast, dens, posArgs);

    const excluded = [];
    const addExcl = (r) => {
      if (!Number.isFinite(r)) return;
      const snapped = Math.abs(r - Math.round(r * 4) / 4) < 1e-3 ? Math.round(r * 4) / 4 : round2(r);
      if (!excluded.some((v) => Math.abs(v - snapped) < 1e-2)) excluded.push(snapped);
    };
    dens.forEach((dNode) => {
      findRoots((x) => evalAst(dNode, x), -15, 15, 300).forEach(addExcl);
    });

    // ពិនិត្យដែនកំណត់ ln(u) > 0 ឬ sqrt(u) >= 0
    let intervals = [{ lo: -Infinity, hi: Infinity }];
    posArgs.forEach(({ arg }) => {
      const fn = (x) => evalAst(arg, x);
      const bpts = [-Infinity, ...findRoots(fn, -15, 15, 300), Infinity];
      const valid = [];
      for (let i = 0; i < bpts.length - 1; i++) {
        const a = bpts[i], b = bpts[i + 1];
        const probe = !Number.isFinite(a) && !Number.isFinite(b) ? 0
          : !Number.isFinite(a) ? b - 1
          : !Number.isFinite(b) ? a + 1
          : 0.5 * (a + b);
        const v = fn(probe);
        if (v !== null && v > 0) valid.push({ lo: a, hi: b });
      }
      // ប្រសព្វ intervals បច្ចុប្បន្នជាមួយ valid
      const next = [];
      intervals.forEach((iv) => valid.forEach((jv) => {
        const lo = Math.max(iv.lo, jv.lo), hi = Math.min(iv.hi, jv.hi);
        if (hi > lo + 1e-6) next.push({ lo, hi });
      }));
      intervals = next;
    });

    // បំបែក intervals តាមចំណុចមិនកំណត់ (excluded)
    const activeExcl = excluded.filter((r) => intervals.some((iv) => r > iv.lo + 1e-4 && r < iv.hi - 1e-4)).sort((a, b) => a - b);
    const split = [];
    intervals.forEach((iv) => {
      let curLo = iv.lo;
      activeExcl.forEach((r) => {
        if (r > curLo + 1e-4 && r < iv.hi - 1e-4) {
          split.push({ lo: curLo, hi: r });
          curLo = r;
        }
      });
      split.push({ lo: curLo, hi: iv.hi });
    });

    // បង្កើត KaTeX domainTex
    let domainTex = '\\mathbb{R}';
    if (posArgs.length === 0) {
      if (activeExcl.length === 0) domainTex = '\\mathcal{D} = \\mathbb{R}';
      else domainTex = `\\mathcal{D} = \\mathbb{R} \\setminus \\left\\{${activeExcl.map(numTex).join(',\\ ')}\\right\\}`;
    } else if (split.length === 0) {
      domainTex = '\\mathcal{D} = \\emptyset';
    } else {
      domainTex = '\\mathcal{D} = ' + split.map((iv) => `\\left(${numTex(iv.lo)},\\ ${numTex(iv.hi)}\\right)`).join(' \\cup ');
    }

    // ចំណុចព្រំដែន ln ដែលជាអាស៊ីមតូតឈរដែលអាចមាន (ឧ. x = 0+)
    const domainBreaks = new Set(activeExcl);
    split.forEach((iv) => {
      if (Number.isFinite(iv.lo)) domainBreaks.add(iv.lo);
      if (Number.isFinite(iv.hi)) domainBreaks.add(iv.hi);
    });
    return { intervals: split, excluded: activeExcl, domainBreaks: Array.from(domainBreaks).sort((a, b) => a - b), domainTex };
  }

  /* ---------- 5. លីមីត, អាស៊ីមតូត & ទីតាំងធៀប ---------- */
  function probeLimitAtInf(fn, sign) {
    const xs = sign > 0 ? [60, 600, 6000] : [-60, -600, -6000];
    const ys = xs.map((x) => fn(x));
    const valid = ys.map((y, i) => ({ x: xs[i], y })).filter((p) => p.y !== null);
    if (valid.length < 2) {
      // អាចជា exp(x) ដែល overflow ត្រង់ |x| >= 600 → សាកតម្លៃតូចជាង
      const sm = sign > 0 ? [8, 14, 22] : [-8, -14, -22];
      const sv = sm.map((x) => ({ x, y: fn(x) })).filter((p) => p.y !== null);
      if (sv.length >= 2) {
        const a = sv[sv.length - 2], b = sv[sv.length - 1];
        if (Math.abs(b.y) > 50) return { val: b.y > 0 ? Infinity : -Infinity, tex: b.y > 0 ? '+\\infty' : '-\\infty' };
        if (Math.abs(b.y - a.y) < 0.02) {
          const L = Math.abs(b.y) < 1e-2 ? 0 : round2(b.y);
          return { val: L, tex: numTex(L), ha: L };
        }
      }
      const last = valid[valid.length - 1] || sv[sv.length - 1];
      if (!last) return { val: null, tex: '?' };
      return Math.abs(last.y) > 50 ? { val: last.y > 0 ? Infinity : -Infinity, tex: last.y > 0 ? '+\\infty' : '-\\infty' } : { val: round2(last.y), tex: numTex(last.y) };
    }
    const a = valid[valid.length - 2], b = valid[valid.length - 1];
    if (Math.abs(b.y - a.y) < 0.02 && Math.abs(b.y) < 50) {
      const L = Math.abs(b.y) < 1e-2 ? 0 : (Math.abs(b.y - Math.round(b.y * 2) / 2) < 0.02 ? Math.round(b.y * 2) / 2 : round2(b.y));
      return { val: L, tex: numTex(L), ha: L };
    }
    // ពិនិត្យអាស៊ីមតូតទ្រេត y = m x + p
    const m1 = a.y / a.x, m2 = b.y / b.x;
    if (Math.abs(m2 - m1) < 0.01 && Math.abs(m2) > 0.05 && Math.abs(m2) < 20) {
      const m = Math.abs(m2 - Math.round(m2 * 2) / 2) < 0.02 ? Math.round(m2 * 2) / 2 : round2(m2);
      const p1 = a.y - m * a.x, p2 = b.y - m * b.x;
      if (Math.abs(p2 - p1) < 0.03 && Math.abs(p2) < 40) {
        const p = Math.abs(p2 - Math.round(p2 * 2) / 2) < 0.02 ? Math.round(p2 * 2) / 2 : round2(p2);
        return { val: b.y > 0 ? Infinity : -Infinity, tex: b.y > 0 ? '+\\infty' : '-\\infty', oa: { m, p } };
      }
    }
    return { val: b.y > 0 ? Infinity : -Infinity, tex: b.y > 0 ? '+\\infty' : '-\\infty' };
  }

  function probeOneSided(fn, x0, side) {
    const ds = [1e-2, 1e-4, 1e-6];
    const ys = ds.map((d) => fn(x0 + side * d)).filter((y) => y !== null);
    if (!ys.length) return { val: null, tex: '?' };
    const last = ys[ys.length - 1], prev = ys[Math.max(0, ys.length - 2)];
    if (Math.abs(last) > 35 && Math.abs(last) > Math.abs(prev) * 1.15) {
      return { val: last > 0 ? Infinity : -Infinity, tex: last > 0 ? '+\\infty' : '-\\infty', va: true };
    }
    const v = round2(last);
    return { val: v, tex: numTex(v), va: false };
  }

  function analyzePosition(fn, yRef, intervals) {
    // សម្រេចទីតាំងធៀប (C) > (D) ឬ (C) < (D)
    const above = [], below = [];
    intervals.forEach((iv) => {
      const lo = Number.isFinite(iv.lo) ? iv.lo : -8;
      const hi = Number.isFinite(iv.hi) ? iv.hi : 8;
      const roots = findRoots((x) => {
        const fv = fn(x), dv = yRef(x);
        return (fv === null || dv === null) ? null : fv - dv;
      }, lo + 0.02, hi - 0.02, 180);
      const pts = [iv.lo, ...roots, iv.hi];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const mid = !Number.isFinite(a) && !Number.isFinite(b) ? 0
          : !Number.isFinite(a) ? b - 1
          : !Number.isFinite(b) ? a + 1
          : 0.5 * (a + b);
        const fv = fn(mid), dv = yRef(mid);
        if (fv === null || dv === null) continue;
        const ivStr = `\\left(${numTex(a)},\\ ${numTex(b)}\\right)`;
        if (fv - dv > 1e-5) above.push(ivStr);
        else if (fv - dv < -1e-5) below.push(ivStr);
      }
    });
    if (above.length && !below.length) return '(C) > (D)';
    if (below.length && !above.length) return '(C) < (D)';
    const parts = [];
    if (above.length) parts.push(`(C) > (D):\\ ${above.slice(0, 2).join('\\cup')}`);
    if (below.length) parts.push(`(C) < (D):\\ ${below.slice(0, 2).join('\\cup')}`);
    return parts.join(',\\ ');
  }

  /* ---------- 6. តារាងអថេរភាព (Variation Table Model) ---------- */
  function buildVariationTable(fn, dfn, domain, lims, gfn) {
    // រកចំណុចស្ដុប f'(x) = 0 លើចន្លោះដែនកំណត់នីមួយៗ
    const crits = [];
    domain.intervals.forEach((iv) => {
      const lo = Number.isFinite(iv.lo) ? iv.lo + 0.02 : -10;
      const hi = Number.isFinite(iv.hi) ? iv.hi - 0.02 : 10;
      if (hi <= lo) return;
      findRoots(dfn, lo, hi, 260).forEach((r) => {
        const y = fn(r);
        if (y === null || !Number.isFinite(y)) return;
        const dL = dfn(r - 0.02), dR = dfn(r + 0.02);
        const kind = (dL !== null && dR !== null)
          ? (dL < 0 && dR > 0 ? 'min' : dL > 0 && dR < 0 ? 'max' : 'infl')
          : 'crit';
        crits.push({ x: r, y, xTex: numTex(r), yTex: numTex(y), kind });
      });
    });

    // រៀបជួរឈរ (nodes) និងចន្លោះ (segments)
    const nodes = [];
    const segments = [];
    domain.intervals.forEach((iv, idx) => {
      const ivCrits = crits.filter((c) => c.x > iv.lo + 1e-3 && c.x < iv.hi - 1e-3);
      const pts = [
        { type: 'bound', x: iv.lo, xTex: numTex(iv.lo) },
        ...ivCrits.map((c) => ({ type: 'crit', x: c.x, xTex: c.xTex, y: c.y, yTex: c.yTex, kind: c.kind })),
        { type: 'bound', x: iv.hi, xTex: numTex(iv.hi) }
      ];

      // ភ្ជាប់ចុងចន្លោះមុនជាមួយចុងចន្លោះថ្មី (បើមានបន្ទាត់ពីរ ||)
      if (idx === 0) {
        const first = pts[0];
        const l0 = first.x === -Infinity ? lims.negInf : probeOneSided(fn, first.x, +1);
        nodes.push({
          type: Number.isFinite(first.x) ? 'break-left' : 'bound',
          x: first.x, xTex: first.xTex,
          rightLimTex: l0.tex, leftLimTex: '',
          derivMark: Number.isFinite(first.x) ? '||' : ''
        });
      }

      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const mid = !Number.isFinite(a.x) && !Number.isFinite(b.x) ? 0
          : !Number.isFinite(a.x) ? b.x - 1
          : !Number.isFinite(b.x) ? a.x + 1
          : 0.5 * (a.x + b.x);
        const dv = dfn(mid);
        const sign = dv !== null && dv >= 0 ? '+' : '-';
        const gv = gfn ? gfn(mid) : null;
        segments.push({
          lo: a.x, hi: b.x, sign, arrow: sign === '+' ? '↗' : '↘',
          gSign: gv !== null ? (gv >= 0 ? '+' : '-') : null
        });

        if (b.type === 'crit') {
          nodes.push({
            type: 'crit', x: b.x, xTex: b.xTex,
            fTex: b.yTex, derivMark: '0', kind: b.kind
          });
        } else if (idx < domain.intervals.length - 1 && near(b.x, domain.intervals[idx + 1].lo, 1e-3)) {
          const lL = probeOneSided(fn, b.x, -1);
          const lR = probeOneSided(fn, b.x, +1);
          nodes.push({
            type: 'break', x: b.x, xTex: b.xTex,
            leftLimTex: lL.tex, rightLimTex: lR.tex, derivMark: '||'
          });
        } else {
          const lEnd = b.x === Infinity ? lims.posInf : probeOneSided(fn, b.x, -1);
          nodes.push({
            type: Number.isFinite(b.x) ? 'break-right' : 'bound',
            x: b.x, xTex: b.xTex,
            leftLimTex: lEnd.tex, rightLimTex: '',
            derivMark: Number.isFinite(b.x) ? '||' : ''
          });
        }
      }
    });

    return { crits, nodes, segments };
  }

  /* ---------- 7. អាំងតេក្រាលផ្ទៃក្រឡា S = ∫_a^b |f(x) - y_ref(x)| dx ---------- */
  function computeArea(analysis, a, b) {
    if (!analysis || !analysis.ok) return { value: 0, tex: 'S = 0', plain: 'S = 0' };
    let lo = Math.min(a, b), hi = Math.max(a, b);
    // ផ្គូផ្គងព្រំដែនលើជិត e ទៅ Math.E ឱ្យផ្ទៃក្រឡាត្រឹមត្រូវ ១០០%
    const evalHi = Math.abs(hi - Math.E) < 0.02 ? Math.E : hi;
    if (analysis.domain.intervals.length) {
      const iv = analysis.domain.intervals.find((u) => evalHi > u.lo + 1e-4 && lo < u.hi - 1e-4) || analysis.domain.intervals[0];
      if (Number.isFinite(iv.lo)) lo = Math.max(lo, iv.lo + 1e-4);
      if (Number.isFinite(iv.hi)) hi = Math.min(hi, iv.hi - 1e-4);
    }
    const hiUse = Math.abs(hi - Math.E) < 0.02 ? Math.E : hi;
    if (hiUse <= lo + 1e-7) return { value: 0, tex: 'S = 0', plain: 'S = 0' };

    const yRef = analysis.refLine ? analysis.refLine.fn : () => 0;
    const Nst = 200, h = (hiUse - lo) / Nst;
    const g = (x) => {
      const fv = analysis.evalFn(x), rv = yRef(x);
      return (fv === null || rv === null || !Number.isFinite(fv)) ? 0 : Math.abs(fv - rv);
    };
    let sum = g(lo) + g(hiUse);
    for (let i = 1; i < Nst; i++) sum += (i % 2 === 0 ? 2 : 4) * g(lo + i * h);
    const val = (sum * h) / 3;
    const numStr = round4(val).toFixed(4);
    const hiTex = Math.abs(hiUse - Math.E) < 0.02 ? 'e' : numTex(hiUse);
    const loTex = numTex(lo);
    const p = analysis.preset;
    const isStd = p && p.exactAreaTex && Math.abs(lo - p.stdA) < 0.03 && Math.abs(hiUse - p.stdB) < 0.03;
    const tex = isStd
      ? `S = \\int_{${loTex}}^{${hiTex}} |f(x) - y_D|\\,dx = ${p.exactAreaTex} \\approx ${numStr}`
      : `S = \\int_{${loTex}}^{${hiTex}} |f(x) - y_D|\\,dx \\approx ${numStr}`;
    return { value: val, tex, plain: `S ≈ ${numStr}` };
  }

  /* ---------- 8. អនុគមន៍ស្តង់ដា ១០ (Bac II MoEYS + French Terminale/Bac S) ---------- */
  const PRESETS = [
    {
      id: 'rat1', family: 'rat1',
      labelKm: 'សនិទាន ១/១', labelEn: 'Rational 1/1',
      chip: '(2x+1)/(x−1)', expr: '(2x+1)/(x-1)',
      eqTex: 'f(x) = \\dfrac{2x + 1}{x - 1}',
      derivTex: "f'(x) = \\dfrac{-3}{(x - 1)^2} < 0",
      asySummaryTex: 'x = 1\\ (\\text{VA}),\\quad y = 2\\ (\\text{HA}),\\quad I(1, 2)',
      refLine: { m: 0, p: 2, tex: 'y = 2', lbl: 'y = 2' },
      defA: 2, defB: 4, stdA: 2, stdB: 4, bMin: 1.2, bMax: 6,
      exactAreaTex: '3\\ln 3'
    },
    {
      id: 'rat2', family: 'rat2',
      labelKm: 'សនិទាន ២/១ (ទ្រេត)', labelEn: 'Rational 2/1 (OA)',
      chip: '(x²−3x+3)/(x−1)', expr: '(x^2-3x+3)/(x-1)',
      eqTex: 'f(x) = \\dfrac{x^2 - 3x + 3}{x - 1} = x - 2 + \\dfrac{1}{x - 1}',
      derivTex: "f'(x) = 1 - \\dfrac{1}{(x - 1)^2} = \\dfrac{x(x - 2)}{(x - 1)^2}",
      asySummaryTex: 'x = 1\\ (\\text{VA}),\\quad (D): y = x - 2\\ (\\text{OA})',
      refLine: { m: 1, p: -2, tex: 'y = x - 2', lbl: 'y = x − 2' },
      defA: 2, defB: 4, stdA: 2, stdB: 4, bMin: 1.2, bMax: 6,
      exactAreaTex: '\\ln 3'
    },
    {
      id: 'rat3', family: 'rat3',
      labelKm: 'សនិទាន ២/២', labelEn: 'Rational 2/2',
      chip: '(x²+x)/(x²+1)', expr: '(x^2+x)/(x^2+1)',
      eqTex: 'f(x) = \\dfrac{x^2 + x}{x^2 + 1}',
      derivTex: "f'(x) = \\dfrac{1 - x^2}{(x^2 + 1)^2}",
      asySummaryTex: '(D): y = 1\\ (\\text{HA}),\\quad \\min(-1, 0),\\ \\max(1, 1)',
      refLine: { m: 0, p: 1, tex: 'y = 1', lbl: 'y = 1' },
      defA: 0, defB: 1, stdA: 0, stdB: 1, bMin: -3, bMax: 4,
      exactAreaTex: '\\dfrac{\\pi}{4} - \\dfrac{\\ln 2}{2}'
    },
    {
      id: 'exp1', family: 'exp',
      labelKm: 'បាក់ឌុប Exp ១', labelEn: 'Bac II Exp 1',
      chip: 'x−1+e⁻ˣ', expr: 'x-1+exp(-x)',
      eqTex: 'f(x) = x - 1 + e^{-x}',
      derivTex: "f'(x) = 1 - e^{-x}",
      asySummaryTex: '(D): y = x - 1\\ (x \\to +\\infty),\\quad (C) > (D)',
      refLine: { m: 1, p: -1, tex: 'y = x - 1', lbl: 'y = x − 1' },
      defA: 0, defB: 1, stdA: 0, stdB: 1, bMin: -2, bMax: 4,
      exactAreaTex: '1 - e^{-1}'
    },
    {
      id: 'exp2', family: 'exp',
      labelKm: 'បាក់ឌុប Exp ២', labelEn: 'Bac II Exp 2',
      chip: '(x+1)e⁻ˣ', expr: '(x+1)*exp(-x)',
      eqTex: 'f(x) = (x + 1)e^{-x}',
      derivTex: "f'(x) = -xe^{-x}",
      asySummaryTex: '(D): y = 0\\ (x \\to +\\infty),\\quad \\max(0, 1)',
      refLine: { m: 0, p: 0, tex: 'y = 0', lbl: 'y = 0' },
      defA: 0, defB: 1, stdA: 0, stdB: 1, bMin: -1, bMax: 4,
      exactAreaTex: '2 - 3e^{-1}'
    },
    {
      id: 'exp3', family: 'exp',
      labelKm: 'បាក់ឌុប Exp ប្រភាគ', labelEn: 'Exp Quotient',
      chip: 'eˣ/(x−1)', expr: 'exp(x)/(x-1)',
      eqTex: 'f(x) = \\dfrac{e^x}{x - 1}',
      derivTex: "f'(x) = \\dfrac{(x - 2)e^x}{(x - 1)^2}",
      asySummaryTex: 'x = 1\\ (\\text{VA}),\\quad y = 0\\ (x \\to -\\infty)',
      refLine: { m: 0, p: 0, tex: 'y = 0', lbl: 'y = 0' },
      defA: -2, defB: 0, stdA: -2, stdB: 0, bMin: -4, bMax: 0.8
    },
    {
      id: 'exp_aux', family: 'exp',
      labelKm: 'Exp + អនុគមន៍ជំនួយ g(x)', labelEn: 'Exp + Aux g(x)',
      chip: '(x−1)eˣ−x', expr: '(x-1)*exp(x)-x',
      eqTex: 'f(x) = (x - 1)e^x - x',
      derivTex: "f'(x) = xe^x - 1 = g(x)",
      aux: {
        gExpr: 'x*exp(x)-1',
        gTex: 'g(x) = xe^x - 1',
        gpTex: "g'(x) = (x + 1)e^x",
        rootTex: '\\alpha \\approx 0.57',
        signKm: 'g(x) < 0 លើ (-∞, α) និង g(x) > 0 លើ (α, +∞) ⇒ f\'(x) ប្ដូរសញ្ញាត្រង់ α',
        signEn: 'g(x) < 0 on (−∞, α) and g(x) > 0 on (α, +∞) ⇒ f\'(x) changes sign at α'
      },
      asySummaryTex: '(D): y = -x\\ (x \\to -\\infty),\\quad (C) < (D)\\ (x < 1)',
      refLine: { m: -1, p: 0, tex: 'y = -x', lbl: 'y = −x' },
      defA: -2, defB: 0, stdA: -2, stdB: 0, bMin: -4, bMax: 2,
      exactAreaTex: '2 - 4e^{-2}'
    },
    {
      id: 'ln1', family: 'ln',
      labelKm: 'បាក់ឌុប Ln ១', labelEn: 'Bac II Ln 1',
      chip: 'x−1−ln x', expr: 'x-1-ln(x)',
      eqTex: 'f(x) = x - 1 - \\ln x',
      derivTex: "f'(x) = 1 - \\dfrac{1}{x} = \\dfrac{x - 1}{x}",
      asySummaryTex: 'x = 0\\ (\\text{VA}),\\quad (D): y = x - 1,\\quad \\min(1, 0)',
      refLine: { m: 1, p: -1, tex: 'y = x - 1', lbl: 'y = x − 1' },
      defA: 1, defB: 2.72, stdA: 1, stdB: Math.E, bMin: 0.2, bMax: 5,
      exactAreaTex: '1'
    },
    {
      id: 'ln2', family: 'ln',
      labelKm: 'បាក់ឌុប Ln ២ (g > 0)', labelEn: 'Bac II Ln 2 (g > 0)',
      chip: 'x+1+ln(x)/x', expr: 'x+1+ln(x)/x',
      eqTex: 'f(x) = x + 1 + \\dfrac{\\ln x}{x}',
      derivTex: "f'(x) = \\dfrac{x^2 + 1 - \\ln x}{x^2} = \\dfrac{g(x)}{x^2} > 0",
      aux: {
        gExpr: 'x^2+1-ln(x)',
        gTex: 'g(x) = x^2 + 1 - \\ln x',
        gpTex: "g'(x) = 2x - \\dfrac{1}{x}",
        rootTex: '\\min\\left(\\dfrac{1}{\\sqrt{2}},\\ \\dfrac{3 + \\ln 2}{2}\\right) > 0',
        signKm: 'g(x) > 0 គ្រប់ x > 0 ⇒ f\'(x) > 0 (f កើនដាច់ខាត)',
        signEn: 'g(x) > 0 for all x > 0 ⇒ f\'(x) > 0 (f is strictly increasing)'
      },
      asySummaryTex: 'x = 0\\ (\\text{VA}),\\quad (D): y = x + 1\\ (\\text{OA})',
      refLine: { m: 1, p: 1, tex: 'y = x + 1', lbl: 'y = x + 1' },
      defA: 1, defB: 2.72, stdA: 1, stdB: Math.E, bMin: 0.2, bMax: 5,
      exactAreaTex: '\\dfrac{1}{2}'
    },
    {
      id: 'ln_aux', family: 'ln',
      labelKm: 'Ln + អនុគមន៍ជំនួយ g(x)', labelEn: 'Ln + Aux g(x)',
      chip: 'x−(1+2ln x)/x', expr: 'x-(1+2*ln(x))/x',
      eqTex: 'f(x) = x - \\dfrac{1 + 2\\ln x}{x}',
      derivTex: "f'(x) = \\dfrac{x^2 - 1 + 2\\ln x}{x^2} = \\dfrac{g(x)}{x^2}",
      aux: {
        gExpr: 'x^2-1+2*ln(x)',
        gTex: 'g(x) = x^2 - 1 + 2\\ln x',
        gpTex: "g'(x) = 2x + \\dfrac{2}{x} > 0",
        rootTex: 'g(1) = 0',
        signKm: 'g កើនដាច់ខាត និង g(1)=0 ⇒ f\'(x) < 0 លើ (0,1), f\'(x) > 0 លើ (1,+∞)',
        signEn: 'g strictly increasing with g(1)=0 ⇒ f\'(x) < 0 on (0,1), f\'(x) > 0 on (1,+∞)'
      },
      asySummaryTex: 'x = 0\\ (\\text{VA}),\\quad (D): y = x\\ (\\text{OA}),\\quad \\min(1, 0)',
      refLine: { m: 1, p: 0, tex: 'y = x', lbl: 'y = x' },
      defA: 1, defB: 2.72, stdA: 1, stdB: Math.E, bMin: 0.2, bMax: 5,
      exactAreaTex: '2'
    }
  ];

  function matchPreset(expr) {
    const canon = normalizeInput(expr).replace(/\s+/g, '').toLowerCase();
    return PRESETS.find((p) => normalizeInput(p.expr).replace(/\s+/g, '').toLowerCase() === canon) || null;
  }

  /* ---------- 9. មុខងារវិភាគពេញលេញ analyzeFunction(rawExpr, presetId) ---------- */
  function analyzeFunction(rawExpr, presetId) {
    const preset = (presetId && PRESETS.find((p) => p.id === presetId)) || matchPreset(rawExpr);
    const exprToParse = preset ? preset.expr : rawExpr;
    const parsed = parseExpression(exprToParse);
    if (!parsed.ok) return parsed;

    const ast = parsed.ast;
    const dAst = simplifyAst(diffAst(ast));
    const evalFn = (x) => evalAst(ast, x);
    const derivFn = (x) => {
      const s = evalAst(dAst, x);
      if (s !== null) return s;
      const h = 1e-5, y1 = evalFn(x - h), y2 = evalFn(x + h);
      return (y1 === null || y2 === null) ? null : (y2 - y1) / (2 * h);
    };

    const domain = detectDomain(ast);
    const hasNegInf = domain.intervals.some((iv) => iv.lo === -Infinity);
    const hasPosInf = domain.intervals.some((iv) => iv.hi === Infinity);
    const lims = {
      negInf: hasNegInf ? probeLimitAtInf(evalFn, -1) : null,
      posInf: hasPosInf ? probeLimitAtInf(evalFn, +1) : null,
      vas: []
    };

    // ពិនិត្យអាស៊ីមតូតឈរ (VA) ត្រង់ចំណុចមិនកំណត់ និងព្រំដែន ln
    domain.domainBreaks.forEach((x0) => {
      const lL = probeOneSided(evalFn, x0, -1);
      const lR = probeOneSided(evalFn, x0, +1);
      if (lL.va || lR.va) lims.vas.push({ x: x0, xTex: numTex(x0), leftTex: lL.tex, rightTex: lR.tex });
    });

    // បង្កើតបន្ទាត់អាស៊ីមតូតដេក/ទ្រេត ឬបន្ទាត់យោង (D)
    let refLine = null;
    if (preset && preset.refLine) {
      refLine = Object.assign({}, preset.refLine, { fn: (x) => preset.refLine.m * x + preset.refLine.p });
    } else if (lims.posInf && lims.posInf.oa) {
      const { m, p } = lims.posInf.oa;
      refLine = { m, p, tex: `y = ${linTex(m, p)}`, lbl: `y = ${linTex(m, p)}`, fn: (x) => m * x + p };
    } else if (lims.negInf && lims.negInf.oa) {
      const { m, p } = lims.negInf.oa;
      refLine = { m, p, tex: `y = ${linTex(m, p)}`, lbl: `y = ${linTex(m, p)}`, fn: (x) => m * x + p };
    } else if (lims.posInf && lims.posInf.ha != null) {
      const L = lims.posInf.ha;
      refLine = { m: 0, p: L, tex: `y = ${numTex(L)}`, lbl: `y = ${numTex(L)}`, fn: () => L };
    } else if (lims.negInf && lims.negInf.ha != null) {
      const L = lims.negInf.ha;
      refLine = { m: 0, p: L, tex: `y = ${numTex(L)}`, lbl: `y = ${numTex(L)}`, fn: () => L };
    }

    // សង្ខេបលីមីតជា KaTeX
    const limParts = [];
    if (lims.negInf) limParts.push(`\\lim_{x\\to -\\infty} f(x) = ${lims.negInf.tex}`);
    lims.vas.forEach((v) => {
      if (v.leftTex !== '?') limParts.push(`\\lim_{x\\to ${v.xTex}^-} f(x) = ${v.leftTex}`);
      if (v.rightTex !== '?') limParts.push(`\\lim_{x\\to ${v.xTex}^+} f(x) = ${v.rightTex}`);
    });
    if (lims.posInf) limParts.push(`\\lim_{x\\to +\\infty} f(x) = ${lims.posInf.tex}`);
    const limitsTex = limParts.join(',\\quad ') || 'f(x)';

    // សង្ខេបអាស៊ីមតូត + ទីតាំងធៀប
    const asyParts = [];
    lims.vas.forEach((v) => asyParts.push(`x = ${v.xTex}\\ (\\text{VA})`));
    if (refLine) {
      const kind = refLine.m === 0 ? '\\text{HA}' : '\\text{OA}';
      asyParts.push(`(D): ${refLine.tex}\\ (${kind})`);
    }
    const posTex = refLine ? analyzePosition(evalFn, refLine.fn, domain.intervals) : '';
    const asymptotesTex = (preset && preset.asySummaryTex)
      ? preset.asySummaryTex
      : (asyParts.length ? asyParts.join(',\\quad ') : '\\text{—}');

    // អនុគមន៍ជំនួយ g(x) (បើមាន)
    let aux = null, gfn = null;
    if (preset && preset.aux) {
      const gParsed = parseExpression(preset.aux.gExpr);
      if (gParsed.ok) gfn = (x) => evalAst(gParsed.ast, x);
      aux = Object.assign({}, preset.aux);
    }

    const variation = buildVariationTable(evalFn, derivFn, domain, lims, gfn);
    const eqTex = (preset && preset.eqTex) ? preset.eqTex : `f(x) = ${astToTex(ast, 0)}`;
    const derivTex = (preset && preset.derivTex) ? preset.derivTex : `f'(x) = ${astToTex(dAst, 0)}`;

    // ព្រំដែនអាំងតេក្រាលលំនាំដើមសម្រាប់រូបមន្តផ្ទាល់ខ្លួន
    let defA = 0, defB = 1, bMin = -3, bMax = 4;
    if (preset) {
      defA = preset.defA; defB = preset.defB; bMin = preset.bMin; bMax = preset.bMax;
    } else if (domain.intervals.length) {
      const iv = domain.intervals.find((u) => u.hi > 1 && u.lo < 1) || domain.intervals[0];
      const lo = Number.isFinite(iv.lo) ? iv.lo + 0.2 : -3;
      const hi = Number.isFinite(iv.hi) ? iv.hi - 0.2 : 4;
      bMin = round2(lo); bMax = round2(Math.max(lo + 0.6, hi));
      defA = round2(Math.max(bMin, Math.min(bMax - 0.5, Number.isFinite(iv.lo) ? Math.ceil(iv.lo + 0.5) : 0)));
      defB = round2(Math.min(bMax, defA + 1));
    }

    return {
      ok: true,
      expr: parsed.expr,
      preset,
      ast, dAst,
      evalFn, derivFn,
      eqTex,
      domain,
      limits: lims,
      limitsTex,
      asymptotesTex,
      positionTex: posTex,
      refLine,
      derivTex,
      aux,
      variation,
      bounds: { defA, defB, bMin, bMax }
    };
  }

  const api = {
    PRESETS,
    parseExpression,
    evalAst,
    diffAst,
    simplifyAst,
    astToTex,
    analyzeFunction,
    computeArea,
    numTex
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.FunctionAnalyzerEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
