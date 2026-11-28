/* MathTexify — បំប្លែងកន្សោមគណិតវិទ្យាធម្មតា (Unicode: a², √3, ½, ∠A, ÷ …) ក្នុងអត្ថបទ ទៅជា $...$ (LaTeX)
   ប្រើសម្រាប់តម្លៃប្រែប្រួលផ្ទាល់ (updateLive) ដែលកុំព្យូទ័រគណនាជាអត្ថបទ; អត្ថបទមេរៀនត្រូវបានបំប្លែងក្នុងកូដរួចហើយ។
   មិនប៉ះអក្សរខ្មែរ/ពាក្យក្រៅកន្សោមគណិតវិទ្យា។ ផ្ទុកមុន app.js។ ឧ. MathTexify.convert('a ÷ sin A = 2R') → '$\frac{a}{\sin A} = 2R$' */
(function () {
  'use strict';

  const LEX = new RegExp([
    '([\\u1780-\\u17FF\\u19E0-\\u19FF\\u200b\\u200c\\u200d]+)',   // 1 KH
    '(\\s+)',                                                     // 2 WS
    '(\\d+(?:\\.\\d+)?)',                                         // 3 NUM
    '((?:arcsin|arccos|arctan|arccot|sin|cos|tan|cot)(?![A-Za-z]))', // 4 FUNC
    '([A-Za-z]+)',                                                // 5 WORD
    '(_[A-Za-z0-9]+)',                                            // 6 USUB
    '([\\u2080-\\u2089]+)',                                       // 7 SUB
    '([²³])',                                                     // 8 SUP
    '([′])',                                                      // 9 PRIME
    '([½⅓⅔¼¾])',                                                  // 10 FRAC
    '([√π°∠θμ△∞αβγδφλρσω])',                                      // 11 SYM
    '([=+−×÷·≈≠<>≤≥∥⊥⟂⇒⇔→∈±:/\\-])',                              // 12 OP
    '([(\\[])',                                                   // 13 OPEN
    '([)\\]])',                                                   // 14 CLOSE
    '(,)',                                                        // 15 COMMA
    '([\\s\\S])'                                                  // 16 OTHER
  ].join('|'), 'g');
  const KINDS = [null, 'KH', 'WS', 'NUM', 'FUNC', 'WORD', 'USUB', 'SUB', 'SUP', 'PRIME', 'FRAC', 'SYM', 'OP', 'OPEN', 'CLOSE', 'COMMA', 'OTHER'];
  const FRACS = { '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4] };
  const OPTEX = {
    '=': '=', '+': '+', '−': '-', '-': '-', '×': '\\times ', '÷': '\\div ', '·': '\\cdot ', '≈': '\\approx ', '≠': '\\neq ', '<': '<', '>': '>',
    '≤': '\\le ', '≥': '\\ge ', '∥': '\\parallel ', '⊥': '\\perp ', '⟂': '\\perp ', '⇒': '\\Rightarrow ', '⇔': '\\Leftrightarrow ', '→': '\\to ',
    '∈': '\\in ', '±': '\\pm ', ':': ':', '/': '/'
  };
  const SYMTEX = {
    'π': '\\pi ', 'θ': '\\theta ', 'μ': '\\mu ', '∠': '\\angle ', '△': '\\triangle ', '∞': '\\infty ', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ',
    'δ': '\\delta ', 'φ': '\\varphi ', 'λ': '\\lambda ', 'ρ': '\\rho ', 'σ': '\\sigma ', 'ω': '\\omega ', '±': '\\pm ', '°': '^{\\circ}'
  };
  const NOTVAR = new Set(['cm', 'mm', 'km', 'dm', 'kg', 'ha', 'st', 'nd', 'rd', 'th', 'the', 'and', 'for', 'are', 'not', 'one', 'two', 'all', 'any', 'but', 'can', 'has', 'its', 'sin', 'cos', 'tan', 'cot', 'in', 'is', 'of', 'or', 'to', 'at', 'as', 'by', 'an', 'if', 'it', 'on', 'so', 'we', 'be', 'no', 'do', 'up', 'us', 'my', 'he', 'me', 'ml']);
  const ADJ_BEFORE = new Set(['SYM', 'SUP', 'FRAC', 'SUB', 'PRIME', 'NUM', 'CLOSE']);
  const MATHK = new Set(['NUM', 'FUNC', 'WORD', 'USUB', 'SUB', 'SUP', 'PRIME', 'FRAC', 'SYM', 'OP', 'OPEN', 'CLOSE', 'COMMA', 'WS']);
  const LEADOPS = '=+×÷·∥⊥⟂⇒⇔→:/';

  function lex(s) {
    const out = [];
    LEX.lastIndex = 0;
    let m;
    while ((m = LEX.exec(s))) {
      for (let g = 1; g < KINDS.length; g++) if (m[g] !== undefined) { out.push([KINDS[g], m[g]]); break; }
    }
    out.forEach((t, i) => {
      const [k, v] = t;
      if (k === 'WORD' && !/^(?:[A-Z]{1,5}|[a-z])$/.test(v)) {
        const prev = i ? out[i - 1] : null, nxt = i + 1 < out.length ? out[i + 1] : null;
        const adj = (prev && (ADJ_BEFORE.has(prev[0]) || (prev[0] === 'OP' && '·×÷'.indexOf(prev[1]) >= 0))) ||
          (nxt && (nxt[0] === 'SUP' || nxt[0] === 'SUB' || nxt[0] === 'PRIME' || (nxt[0] === 'OP' && '·×÷'.indexOf(nxt[1]) >= 0)));
        if (adj && v.length <= 3 && !NOTVAR.has(v.toLowerCase()) && !(/^[A-Z][a-z]+$/.test(v) && v.length > 2)) return;
        t[0] = 'PROSE';
      }
    });
    out.forEach((t) => { if (t[0] === 'KH' || t[0] === 'OTHER') t[0] = 'PROSE'; });
    return out;
  }

  function findRuns(toks) {
    const runs = [];
    let cur = [];
    const n = toks.length;
    toks.forEach(([k, v], i) => {
      let ok = MATHK.has(k);
      if (k === 'OP' && v === ':' && !(i > 0 && toks[i - 1][0] === 'WS')) ok = false;
      if (k === 'OP' && v === '/' && i + 1 < n && toks[i + 1][0] === 'WS') ok = i > 0 && toks[i - 1][0] === 'WS';
      if (ok) cur.push(i); else { if (cur.length) runs.push(cur); cur = []; }
    });
    if (cur.length) runs.push(cur);
    return runs;
  }

  function trim(idx, toks) {
    idx = idx.slice();
    const ws = idx.findIndex((p) => toks[p][0] === 'WS');
    if (ws > 0 && ws + 1 < idx.length && toks[idx[ws + 1]][0] === 'OPEN' && idx.slice(0, ws).every((p) => ['NUM', 'WORD', 'PRIME'].indexOf(toks[p][0]) >= 0)) idx = idx.slice(ws + 1);
    while (idx.length) {
      const [k, v] = toks[idx[0]];
      if (k === 'WS' || k === 'COMMA' || (k === 'OP' && LEADOPS.indexOf(v) >= 0)) idx.shift();
      else if (k === 'OP' && '-−'.indexOf(v) >= 0 && (idx.length < 2 || toks[idx[1]][0] === 'WS')) idx.shift();
      else break;
    }
    while (idx.length) {
      const k = toks[idx[idx.length - 1]][0];
      if (k === 'WS' || k === 'COMMA' || k === 'OP') idx.pop(); else break;
    }
    return idx;
  }

  function valid(idx, toks) {
    const kinds = idx.map((p) => toks[p][0]), vals = idx.map((p) => toks[p][1]);
    if (!kinds.some((k) => ['NUM', 'WORD', 'FUNC', 'SYM', 'FRAC'].indexOf(k) >= 0)) return false;
    let sym = false;
    idx.forEach((p) => {
      const [k, v] = toks[p];
      if (k === 'SUP' || k === 'SUB' || k === 'FRAC' || k === 'USUB' || k === 'SYM') sym = true;
      else if (k === 'OP' && ('=≈≠<>≤≥∥⊥⟂⇒⇔→∈÷×·+−/:').indexOf(v) >= 0) sym = true;
    });
    if (!sym) return false;
    const core = kinds.filter((k) => ['WS', 'OPEN', 'CLOSE', 'COMMA'].indexOf(k) < 0);
    if (core.every((k) => k === 'SUP' || k === 'PRIME') || (core.length === 1 && core[0] === 'SYM' && vals[kinds.indexOf('SYM')] === '°')) return false;
    return true;
  }

  function commaPieces(idx, toks) {
    const pieces = [];
    let cur = [], depth = 0;
    idx.forEach((p) => {
      const k = toks[p][0];
      if (k === 'OPEN') depth++; else if (k === 'CLOSE') depth--;
      if (k === 'COMMA' && depth === 0) { pieces.push(cur); cur = []; } else cur.push(p);
    });
    pieces.push(cur);
    if (pieces.length === 1) return [idx];
    const out = [];
    let group = null;
    pieces.forEach((pc) => {
      const t = trim(pc, toks), ok = t.length > 0 && valid(t, toks);
      if (ok) {
        if (group !== null) {
          const last = group[group.length - 1];
          group = group.concat(idx.filter((p) => toks[p][0] === 'COMMA' && p > last && p < pc[0]), pc);
        } else group = pc.slice();
      } else { if (group !== null) out.push(group); group = null; }
    });
    if (group !== null) out.push(group);
    return out;
  }

  function splitUnbalanced(idx, toks) {
    const stack = [], bad = new Set();
    idx.forEach((p) => {
      const k = toks[p][0];
      if (k === 'OPEN') stack.push(p);
      else if (k === 'CLOSE') { if (stack.length) stack.pop(); else bad.add(p); }
    });
    stack.forEach((p) => bad.add(p));
    if (!bad.size) return [idx];
    const out = [];
    let cur = [];
    idx.forEach((p) => { if (bad.has(p)) { if (cur.length) out.push(cur); cur = []; } else cur.push(p); });
    if (cur.length) out.push(cur);
    return out;
  }

  /* ---- parsing ---- */
  function build(idx, toks) {
    let pos = 0;
    const items = idx.map((p) => toks[p]);
    function seq() {
      const nodes = [];
      while (pos < items.length) {
        const [k, v] = items[pos];
        if (k === 'OPEN') {
          pos++;
          const inner = seq();
          let close = v === '(' ? ')' : ']';
          if (pos < items.length && items[pos][0] === 'CLOSE') { close = items[pos][1]; pos++; }
          nodes.push(['G', v, close, inner]);
        } else if (k === 'CLOSE') return nodes;
        else { nodes.push([k, v]); pos++; }
      }
      return nodes;
    }
    return seq();
  }

  function chains(nodes) {
    const terms = [];
    let cur = [];
    const n = nodes.length;
    const flush = () => { if (cur.length) terms.push(['C', cur]); cur = []; };
    const prevNonWs = () => { let j = terms.length - 1; while (j >= 0 && terms[j][0] === 'WS') j--; return j; };
    let i = 0;
    while (i < n) {
      const nd = nodes[i], k = nd[0];
      if (k === 'WS') {
        const last = cur[cur.length - 1];
        if (cur.length && (last[0] === 'FUNC' || (last[0] === 'SUP' && cur.length > 1 && cur[cur.length - 2][0] === 'FUNC')) &&
            i + 1 < n && ['NUM', 'WORD', 'SYM', 'G', 'FRAC', 'FUNC'].indexOf(nodes[i + 1][0]) >= 0) { i++; continue; }
        flush(); terms.push(['WS']);
      } else if (k === 'OP') {
        const minus = '−-'.indexOf(nd[1]) >= 0;
        if (minus && !cur.length && i + 1 < n && nodes[i + 1][0] !== 'WS' && nodes[i + 1][0] !== 'OP') {
          const j = prevNonWs();
          if (j < 0 || terms[j][0] === 'OP' || terms[j][0] === 'COMMA') { cur.push(nd); i++; continue; }
        }
        if (nd[1] === '-' && cur.length && i + 1 < n && ['NUM', 'WORD'].indexOf(nodes[i + 1][0]) >= 0 && ['NUM', 'WORD'].indexOf(cur[cur.length - 1][0]) >= 0) { cur.push(['HY', '-']); i++; continue; }
        flush(); terms.push(['OP', nd[1]]);
      } else if (k === 'COMMA') { flush(); terms.push(['COMMA']); } else cur.push(nd);
      i++;
    }
    flush();
    return terms;
  }

  function singleFrac(t) {
    if (t.indexOf('\\frac') !== 0) return false;
    let d = 0, groups = 0;
    for (let i = 5; i < t.length; i++) {
      const c = t[i];
      if (c === '{') d++;
      else if (c === '}') { d--; if (d === 0) groups++; } else if (d === 0) return false;
    }
    return groups === 2;
  }

  function renderAtoms(atoms) {
    let out = '';
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i], k = a[0], v = a[1];
      if (k === 'NUM' || k === 'WORD') out += v;
      else if (k === 'FUNC') out += (v === 'arccot' ? '\\operatorname{arccot}' : '\\' + v) + ' ';
      else if (k === 'USUB') out += /^[a-z]{3,}$/.test(v.slice(1)) ? '_{\\text{' + v.slice(1) + '}}' : '_{' + v.slice(1) + '}';
      else if (k === 'SUB') out += '_{' + Array.from(v).map((c) => c.charCodeAt(0) - 0x2080).join('') + '}';
      else if (k === 'SUP') out += '^' + (v === '²' ? '2' : '3');
      else if (k === 'PRIME') out += "'";
      else if (k === 'FRAC') out += '\\frac{' + FRACS[v][0] + '}{' + FRACS[v][1] + '}';
      else if (k === 'HY') out += '\\text{-}';
      else if (k === 'OP') out += '−-'.indexOf(v) >= 0 ? '-' : (OPTEX[v] || v);
      else if (k === 'SYM') {
        if (v === '√') {
          let j = i + 1;
          if (j < atoms.length) {
            const nx = atoms[j];
            if (nx[0] === 'G') out += '\\sqrt{' + renderItems(nx[3]) + '}';
            else if (nx[0] === 'NUM' || nx[0] === 'WORD') out += '\\sqrt{' + nx[1] + '}';
            else { out += '\\sqrt{}'; j--; }
            i = j;
          } else out += '\\surd ';
        } else out += SYMTEX[v];
      } else if (k === 'G') {
        const inner = renderItems(a[3]);
        if (inner.indexOf('\\frac') === 0 && a[1] === '(' && singleFrac(inner) && !(i > 0 && atoms[i - 1][0] === 'FUNC')) out += inner;
        else out += a[1] + inner + a[2];
      }
    }
    return out;
  }

  function stripGroup(atoms) {
    return atoms.length === 1 && atoms[0][0] === 'G' && atoms[0][1] === '(' ? renderItems(atoms[0][3]) : renderAtoms(atoms);
  }

  function renderItems(nodes) {
    const res = chains(nodes), final = [];
    let k = 0;
    while (k < res.length) {
      const t = res[k];
      if (t[0] === 'OP' && (t[1] === '÷' || t[1] === '/')) {
        let p = final.length - 1;
        while (p >= 0 && final[p][0] === 'WS') p--;
        let q = k + 1;
        while (q < res.length && res[q][0] === 'WS') q++;
        if (p >= 0 && (final[p][0] === 'C' || final[p][0] === 'T') && q < res.length && res[q][0] === 'C') {
          let num = final[p][0] === 'T' ? final[p][1] : stripGroup(final[p][1]);
          const den = stripGroup(res[q][1]);
          let sign = '';
          if (num[0] === '-') { sign = '-'; num = num.slice(1); }
          final.length = p;
          final.push(['T', sign + '\\frac{' + num + '}{' + den + '}']);
          k = q + 1;
          continue;
        }
      }
      final.push(t); k++;
    }
    const parts = [];
    final.forEach((t) => {
      let s = '';
      if (t[0] === 'C') s = renderAtoms(t[1]);
      else if (t[0] === 'T') s = t[1];
      else if (t[0] === 'OP') s = ' ' + OPTEX[t[1]].trim() + ' ';
      else if (t[0] === 'COMMA') s = ',\\ ';
      parts.push([t[0], s]);
    });
    let txt = '';
    parts.forEach(([kind, s], i) => {
      if (kind === 'WS') {
        let pk = null, nk = null;
        for (let j = i - 1; j >= 0; j--) if (parts[j][0] !== 'WS') { pk = parts[j][0]; break; }
        for (let j = i + 1; j < parts.length; j++) if (parts[j][0] !== 'WS') { nk = parts[j][0]; break; }
        if ((pk === 'C' || pk === 'T') && (nk === 'C' || nk === 'T')) txt += '\\ ';
        return;
      }
      txt += s;
    });
    return txt.replace(/\s+/g, ' ').replace(/\s+}/g, '}').trim();
  }

  function convert(s) {
    s = String(s);
    if (s.indexOf('$') >= 0) return s;
    const toks = lex(s), spans = [];
    findRuns(toks).forEach((r) => splitUnbalanced(r, toks).forEach((sub) => commaPieces(sub, toks).forEach((piece) => {
      const t = trim(piece, toks);
      if (t.length && valid(t, toks)) spans.push([t[0], t[t.length - 1], t]);
    })));
    const offs = [0];
    toks.forEach(([, v]) => offs.push(offs[offs.length - 1] + v.length));
    spans.sort((x, y) => x[0] - y[0]);
    let out = '', cur = 0;
    spans.forEach(([a, b, idx]) => {
      out += s.slice(cur, offs[a]) + '$' + renderItems(build(idx, toks)) + '$';
      cur = offs[b + 1];
    });
    return out + s.slice(cur);
  }

  window.MathTexify = { convert };
})();
