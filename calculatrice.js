/**
 * calculatrice.js — Mathenlarge
 * Calculatrice flottante (simple + scientifique) à injecter une seule fois.
 * Usage : <script src="calculatrice.js" defer></script>
 *
 * - Virgule décimale à la française, résultats arrondis proprement
 * - Trigonométrie en DEGRÉS (comme au collège)
 * - Multiplication implicite : 2π, 3(4+1), 2√(9)…
 * - Parenthèses fermées automatiquement au moment du calcul
 * - Touche « Rép » : réutiliser le dernier résultat
 * - Le clavier de l'ordinateur ne tape dans la calculatrice que si l'élève
 *   n'est pas en train d'écrire dans un champ de la page
 */
(function () {
  "use strict";
  if (window.__melCalc) return;
  window.__melCalc = true;
  // Les polices sont à côté de ce fichier, même si la page est rangée dans un dossier
  const ICI = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "";

  // ── Styles ──────────────────────────────────────────────────────────────
  const style = document.createElement("style");
  style.textContent = `
    @import url('${ICI}polices/google/dm-mono_dm-sans-b5b368b9.css');

    #calc-fab, #calc-panel {
      --calc-navy: #1e3a5f;
      --calc-navy-2: #2b5283;
      --calc-bg: #ffffff;
      --calc-body: #f4f1eb;
      --calc-screen: #eef3f8;
      --calc-text: #1f2a37;
      --calc-muted: #6b7686;
      --calc-key: #ffffff;
      --calc-key-border: #ddd6cc;
      --calc-op: #e3edf8;
      --calc-op-text: #1a5e93;
      --calc-fn: #f1ecf8;
      --calc-fn-text: #5b3a8c;
      --calc-red: #c0392b;
      --calc-red-bg: #fceae8;
      --calc-radius: 18px;
      font-family: 'DM Sans', system-ui, sans-serif;
      box-sizing: border-box;
    }
    #calc-panel *, #calc-fab * { box-sizing: border-box; }

    /* Bouton rond d'ouverture */
    #calc-fab {
      position: fixed;
      bottom: 28px;
      right: 28px;
      z-index: 99998;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--calc-navy);
      color: #fff;
      border: 3px solid #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 20px rgba(30,58,95,.35);
      transition: transform .18s ease, background .18s ease;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    #calc-fab:hover { transform: scale(1.07); background: var(--calc-navy-2); }
    #calc-fab:focus-visible { outline: 3px solid #8fb8e6; outline-offset: 2px; }
    #calc-fab svg { width: 26px; height: 26px; display: block; }
    #calc-fab .calc-ico-x { display: none; }
    #calc-fab.calc-open .calc-ico-calc { display: none; }
    #calc-fab.calc-open .calc-ico-x { display: block; }

    /* Panneau */
    #calc-panel {
      position: fixed;
      bottom: 96px;
      right: 28px;
      z-index: 99997;
      width: 312px;
      max-width: calc(100vw - 24px);
      max-height: calc(100vh - 110px);
      max-height: calc(100dvh - 110px);
      overflow-y: auto;
      overscroll-behavior: contain;
      background: var(--calc-body);
      border: 1px solid var(--calc-key-border);
      border-radius: var(--calc-radius);
      box-shadow: 0 18px 50px rgba(20,30,45,.28);
      color: var(--calc-text);
      transform-origin: bottom right;
      transition: transform .2s cubic-bezier(.34,1.4,.64,1), opacity .16s;
      transform: scale(.9) translateY(10px);
      opacity: 0;
      pointer-events: none;
      visibility: hidden;
    }
    #calc-panel.calc-visible {
      transform: none;
      opacity: 1;
      pointer-events: auto;
      visibility: visible;
    }

    /* En-tête */
    #calc-panel .calc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      background: var(--calc-navy);
      color: #fff;
      border-radius: var(--calc-radius) var(--calc-radius) 0 0;
    }
    #calc-panel .calc-title { font-size: 14px; font-weight: 700; letter-spacing: .01em; }
    #calc-panel .calc-mode-toggle {
      display: flex;
      background: rgba(255,255,255,.14);
      border-radius: 50px;
      padding: 3px;
    }
    #calc-panel .calc-mode-btn {
      padding: 4px 11px;
      border-radius: 50px;
      border: none;
      background: transparent;
      color: rgba(255,255,255,.85);
      font: 700 12px/1.2 'DM Sans', system-ui, sans-serif;
      cursor: pointer;
    }
    #calc-panel .calc-mode-btn.active { background: #fff; color: var(--calc-navy); }
    #calc-panel .calc-mode-btn:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }

    /* Écran */
    #calc-panel .calc-display {
      margin: 12px 12px 4px;
      padding: 10px 14px 8px;
      background: var(--calc-screen);
      border: 1px solid #d3e0ec;
      border-radius: 12px;
      min-height: 78px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: flex-end;
      gap: 2px;
    }
    #calc-panel .calc-topline {
      display: flex;
      width: 100%;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
    }
    #calc-panel .calc-badge {
      font: 700 10px/1 'DM Sans', system-ui, sans-serif;
      color: var(--calc-op-text);
      background: #fff;
      border: 1px solid #c9daeb;
      border-radius: 4px;
      padding: 2px 5px;
      letter-spacing: .06em;
      visibility: hidden;
      flex-shrink: 0;
    }
    #calc-panel.calc-sci .calc-badge { visibility: visible; }
    #calc-panel .calc-expr {
      font-family: 'DM Mono', ui-monospace, monospace;
      font-size: 14px;
      color: var(--calc-muted);
      min-height: 18px;
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      direction: rtl;           /* on voit la fin de l'expression */
      unicode-bidi: plaintext;
      flex: 1;
    }
    #calc-panel .calc-result {
      font-family: 'DM Mono', ui-monospace, monospace;
      font-size: 30px;
      font-weight: 500;
      color: var(--calc-text);
      text-align: right;
      max-width: 100%;
      overflow-x: auto;
      white-space: nowrap;
      scrollbar-width: none;
    }
    #calc-panel .calc-result::-webkit-scrollbar { display: none; }
    #calc-panel .calc-result.calc-preview { color: var(--calc-muted); }
    #calc-panel .calc-result.calc-error { color: var(--calc-red); font-size: 18px; font-family: 'DM Sans', system-ui, sans-serif; font-weight: 700; }

    /* Touches */
    #calc-panel .calc-btns {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 7px;
      padding: 8px 12px 12px;
    }
    #calc-panel .calc-sep { grid-column: 1 / -1; height: 1px; background: var(--calc-key-border); margin: 2px 0; }

    #calc-panel .calc-btn {
      height: 48px;
      border-radius: 12px;
      border: 1px solid var(--calc-key-border);
      border-bottom-width: 3px;
      background: var(--calc-key);
      color: var(--calc-text);
      font: 600 19px/1 'DM Sans', system-ui, sans-serif;
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      transition: background .1s, transform .06s;
      padding: 0;
    }
    #calc-panel .calc-btn:hover { background: #faf8f5; }
    #calc-panel .calc-btn:active { transform: translateY(2px); border-bottom-width: 1px; margin-top: 2px; height: 46px; }
    #calc-panel .calc-btn:focus-visible { outline: 3px solid #8fb8e6; outline-offset: 1px; }

    #calc-panel .calc-btn.op { background: var(--calc-op); color: var(--calc-op-text); border-color: #c4d7ea; font-size: 22px; }
    #calc-panel .calc-btn.op:hover { background: #d6e6f5; }
    #calc-panel .calc-btn.fn { background: var(--calc-fn); color: var(--calc-fn-text); border-color: #ddd0ee; font-size: 15px; height: 40px; }
    #calc-panel .calc-btn.fn:hover { background: #e8def5; }
    #calc-panel .calc-btn.fn:active { height: 38px; }
    #calc-panel .calc-btn.eq { background: var(--calc-navy); border-color: #142a46; color: #fff; font-size: 24px; }
    #calc-panel .calc-btn.eq:hover { background: var(--calc-navy-2); }
    #calc-panel .calc-btn.clear { background: var(--calc-red-bg); color: var(--calc-red); border-color: #f1c9c4; font-size: 16px; font-weight: 700; }
    #calc-panel .calc-btn.clear:hover { background: #f8dcd8; }
    #calc-panel .calc-btn.back { font-size: 18px; color: var(--calc-muted); }
    #calc-panel .calc-btn sup { font-size: .62em; line-height: 0; position: relative; top: -.15em; }

    /* Petits écrans en largeur */
    @media (max-width: 420px) {
      #calc-panel { right: 12px; left: 12px; width: auto; max-width: none; bottom: 88px; }
      #calc-fab { right: 20px; bottom: 20px; }
    }
    /* Écrans bas (téléphone à l'horizontale…) */
    @media (max-height: 560px) {
      #calc-panel {
        bottom: 0; right: 0; left: 0;
        width: 100%; max-width: 480px; margin: 0 auto;
        border-radius: var(--calc-radius) var(--calc-radius) 0 0;
        max-height: calc(100vh - 64px);
        max-height: calc(100dvh - 64px);
      }
      #calc-fab { bottom: 12px; right: 16px; width: 46px; height: 46px; }
      #calc-panel .calc-display { min-height: 56px; margin: 8px 10px 2px; padding: 6px 12px; }
      #calc-panel .calc-result { font-size: 22px; }
      #calc-panel .calc-btn { height: 38px; font-size: 16px; }
      #calc-panel .calc-btn.fn { height: 34px; }
      #calc-panel .calc-btns { gap: 5px; padding: 6px 10px 10px; }
    }
    @media print { #calc-fab, #calc-panel { display: none !important; } }
  `;
  document.head.appendChild(style);

  // ── Calcul ───────────────────────────────────────────────────────────────
  // L'expression est une liste de « morceaux » : ce que l'ordinateur calcule (e)
  // et ce que l'élève voit (d). La touche ⌫ enlève un morceau entier.
  let tokens = [];
  let mode = "simple";
  let justEvaled = false;
  let lastAnswer = null;
  let lastLine = "";

  const DEG = Math.PI / 180;
  const helpers = {
    S: x => { const r = Math.sin(x * DEG); return Math.abs(r) < 1e-12 ? 0 : r; },
    C: x => { const r = Math.cos(x * DEG); return Math.abs(r) < 1e-12 ? 0 : r; },
    T: x => {
      if (Math.abs(Math.cos(x * DEG)) < 1e-12) return NaN;          // tan(90°) n'existe pas
      const r = Math.tan(x * DEG); return Math.abs(r) < 1e-12 ? 0 : r;
    },
    R: x => (x < 0 ? NaN : Math.sqrt(x)),
    L: x => (x <= 0 ? NaN : Math.log10(x)),
    N: x => (x <= 0 ? NaN : Math.log(x)),
    A: x => Math.abs(x)
  };

  function exprString(list) {
    let e = list.map(t => t.e).join("");
    const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
    if (open > 0) e += ")".repeat(open);       // parenthèses fermées automatiquement
    return e;
  }
  function evaluate(list) {
    const e = exprString(list);
    if (!e) return null;
    if (/[^0-9+\-*/().%SCTRLNAeE ]/.test(e.replace(/Math\.(PI|E)/g, ""))) throw new Error("caractère");
    // eslint-disable-next-line no-new-func
    const f = Function("S", "C", "T", "R", "L", "N", "A", '"use strict"; return (' + e + ");");
    const r = f(helpers.S, helpers.C, helpers.T, helpers.R, helpers.L, helpers.N, helpers.A);
    if (typeof r !== "number" || !isFinite(r)) throw new Error("impossible");
    return r;
  }

  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  function format(x) {
    if (Object.is(x, -0)) x = 0;
    let s = parseFloat(x.toPrecision(12)).toString();
    if (/e/.test(s)) {
      const [m, p] = s.split("e");
      s = m.replace(".", ",") + " × 10" + String(parseInt(p, 10)).split("").map(c => SUP[c] || c).join("");
      return s;
    }
    // espace fine entre les milliers : 1 234 567,89
    const [ent, dec] = s.split(".");
    const neg = ent.startsWith("-");
    const digits = neg ? ent.slice(1) : ent;
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
    return (neg ? "−" : "") + grouped + (dec ? "," + dec : "");
  }
  function plain(x) {          // nombre réutilisable dans une expression
    return parseFloat(x.toPrecision(12)).toString();
  }

  const last = () => tokens[tokens.length - 1];
  // vrai si le dernier morceau « finit une valeur » (chiffre, constante, parenthèse fermante…)
  const endsValue = () => { const t = last(); return !!t && /[0-9.)]$|Math\.(PI|E)$|\*\*2$/.test(t.e) && t.k !== "op"; };
  const endsNumber = () => { const t = last(); return !!t && t.k === "num"; };

  function push(e, d, k) {
    // multiplication implicite : 2π, 3(…), 2√(…), (…)(…)
    if ((k === "const" || k === "fn" || k === "open" || (k === "num" && last() && (last().k === "const" || last().k === "close" || last().k === "pow2"))) && endsValue()) {
      tokens.push({ e: "*", d: "×", k: "op" });
    }
    tokens.push({ e, d, k });
  }

  function press(action, val) {
    if (action === "clear") { tokens = []; justEvaled = false; lastLine = ""; return; }
    if (action === "back") { if (justEvaled) { justEvaled = false; } tokens.pop(); return; }
    if (action === "eval") return doEval();

    if (justEvaled) {
      // après « = » : un chiffre recommence, un opérateur continue avec le résultat
      if (action === "digit" || action === "dot" || action === "const" || action === "fn" || action === "open" || action === "ans") tokens = [];
      justEvaled = false;
      lastLine = "";
    }

    switch (action) {
      case "digit":
        push(val, val, "num"); break;
      case "dot": {
        let i = tokens.length - 1, num = "";
        while (i >= 0 && tokens[i].k === "num") { num = tokens[i].e + num; i--; }
        if (num.includes(".")) return;
        if (!endsNumber()) push("0", "0", "num");
        push(".", ",", "num"); break;
      }
      case "op": {
        const t = last();
        if (!t) { if (val === "-") tokens.push({ e: "-", d: "−", k: "op" }); return; }
        if (t.k === "op") { if (val === "-" && t.e !== "-") { tokens.push({ e: "-", d: "−", k: "op" }); } else { tokens[tokens.length - 1] = { e: val, d: OPD[val], k: "op" }; } return; }
        if (t.k === "open" || t.k === "fn") { if (val === "-") tokens.push({ e: "-", d: "−", k: "op" }); return; }
        tokens.push({ e: val, d: OPD[val], k: "op" }); break;
      }
      case "open": push("(", "(", "open"); break;
      case "close": {
        const e = tokens.map(t => t.e).join("");
        if ((e.match(/\(/g) || []).length > (e.match(/\)/g) || []).length && endsValue()) tokens.push({ e: ")", d: ")", k: "close" });
        break;
      }
      case "const": push(val === "pi" ? "Math.PI" : "Math.E", val === "pi" ? "π" : "e", "const"); break;
      case "fn": push(FN[val].e, FN[val].d, "fn"); break;
      case "pow2": if (endsValue()) tokens.push({ e: "**2", d: "²", k: "pow2" }); break;
      case "pow": if (endsValue()) tokens.push({ e: "**", d: "^", k: "op" }); break;
      case "ten": push("10**(", "10^(", "fn"); break;
      case "ans": if (lastAnswer !== null) push("(" + plain(lastAnswer) + ")", "Rép", "const"); break;
      case "inv":
        if (tokens.length) { tokens = [{ e: "1/(", d: "1/(", k: "fn" }, ...tokens, { e: ")", d: ")", k: "close" }]; }
        break;
      case "sign":
        if (tokens.length && tokens[0].e === "-(" ) { tokens.shift(); if (last() && last().k === "close") tokens.pop(); }
        else if (tokens.length) { tokens = [{ e: "-(", d: "−(", k: "fn" }, ...tokens, { e: ")", d: ")", k: "close" }]; }
        break;
      case "pct":
        if (endsValue()) tokens.push({ e: "/100", d: "%", k: "pow2" });
        break;
    }
  }
  const OPD = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  const FN = {
    sin: { e: "S(", d: "sin(" }, cos: { e: "C(", d: "cos(" }, tan: { e: "T(", d: "tan(" },
    sqrt: { e: "R(", d: "√(" }, log: { e: "L(", d: "log(" }, ln: { e: "N(", d: "ln(" }, abs: { e: "A(", d: "|x|(" }
  };

  function doEval() {
    if (!tokens.length) return;
    const shown = tokens.map(t => t.d).join("") + closing();
    try {
      const r = evaluate(tokens);
      lastAnswer = r;
      lastLine = shown + " =";
      tokens = [{ e: r < 0 ? "(" + plain(r) + ")" : plain(r), d: format(r), k: "res" }];
      justEvaled = true;
      render();
    } catch (err) {
      render("Calcul impossible");
    }
  }
  function closing() {
    const e = tokens.map(t => t.e).join("");
    const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
    return open > 0 ? ")".repeat(open) : "";
  }

  // ── Affichage ────────────────────────────────────────────────────────────
  let exprEl, resultEl;
  function render(error) {
    if (!resultEl) return;
    resultEl.classList.remove("calc-error", "calc-preview");
    if (error) {
      exprEl.textContent = tokens.map(t => t.d).join("") + closing();
      resultEl.textContent = error;
      resultEl.classList.add("calc-error");
      return;
    }
    if (justEvaled) {
      exprEl.textContent = lastLine;
      resultEl.textContent = tokens[0].d;
      return;
    }
    const shown = tokens.map(t => t.d).join("");
    if (!tokens.length) { exprEl.textContent = lastLine; resultEl.textContent = "0"; return; }
    exprEl.textContent = shown + closing();
    // aperçu du résultat en gris pendant la saisie
    let preview = null;
    try { const r = evaluate(tokens); preview = format(r); } catch (e) {}
    const onlyNumber = tokens.every(t => t.k === "num");
    if (onlyNumber) { resultEl.textContent = shown; }
    else if (preview !== null) { resultEl.textContent = preview; resultEl.classList.add("calc-preview"); }
    else { resultEl.textContent = "…"; resultEl.classList.add("calc-preview"); }
  }

  // ── Construction ─────────────────────────────────────────────────────────
  const fab = document.createElement("button");
  fab.id = "calc-fab";
  fab.type = "button";
  fab.title = "Calculatrice";
  fab.setAttribute("aria-label", "Ouvrir la calculatrice");
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML =
    '<svg class="calc-ico-calc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
    '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor" stroke="none" opacity=".9"/>' +
    '<circle cx="8.5" cy="13" r=".9" fill="currentColor"/><circle cx="12" cy="13" r=".9" fill="currentColor"/><circle cx="15.5" cy="13" r=".9" fill="currentColor"/>' +
    '<circle cx="8.5" cy="17" r=".9" fill="currentColor"/><circle cx="12" cy="17" r=".9" fill="currentColor"/><circle cx="15.5" cy="17" r=".9" fill="currentColor"/></svg>' +
    '<svg class="calc-ico-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  const panel = document.createElement("div");
  panel.id = "calc-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Calculatrice");

  document.body.appendChild(panel);
  document.body.appendChild(fab);

  const SIMPLE = [
    ["AC", "clear", "clear"], ["⌫", "back", "back"], ["%", "op", "pct"], ["÷", "op", "op", "/"],
    ["7", "", "digit", "7"], ["8", "", "digit", "8"], ["9", "", "digit", "9"], ["×", "op", "op", "*"],
    ["4", "", "digit", "4"], ["5", "", "digit", "5"], ["6", "", "digit", "6"], ["−", "op", "op", "-"],
    ["1", "", "digit", "1"], ["2", "", "digit", "2"], ["3", "", "digit", "3"], ["+", "op", "op", "+"],
    ["±", "", "sign"], ["0", "", "digit", "0"], [",", "", "dot"], ["=", "eq", "eval"]
  ];
  const SCI = [
    ["sin", "fn", "fn", "sin"], ["cos", "fn", "fn", "cos"], ["tan", "fn", "fn", "tan"], ["π", "fn", "const", "pi"],
    ["√", "fn", "fn", "sqrt"], ["x<sup>2</sup>", "fn", "pow2"], ["x<sup>y</sup>", "fn", "pow"], ["10<sup>x</sup>", "fn", "ten"],
    ["(", "fn", "open"], [")", "fn", "close"], ["1/x", "fn", "inv"], ["|x|", "fn", "fn", "abs"],
    ["log", "fn", "fn", "log"], ["ln", "fn", "fn", "ln"], ["e", "fn", "const", "e"], ["Rép", "fn", "ans"]
  ];
  const LABELS = { "/": "diviser", "*": "multiplier", "-": "soustraire", "+": "additionner" };

  function buildPanel() {
    panel.className = (panel.classList.contains("calc-visible") ? "calc-visible " : "") + (mode === "sci" ? "calc-sci" : "");
    panel.innerHTML =
      '<div class="calc-header">' +
        '<span class="calc-title">Calculatrice</span>' +
        '<div class="calc-mode-toggle" role="group" aria-label="Type de calculatrice">' +
          '<button type="button" class="calc-mode-btn' + (mode === "simple" ? " active" : "") + '" data-mode="simple" aria-pressed="' + (mode === "simple") + '">Simple</button>' +
          '<button type="button" class="calc-mode-btn' + (mode === "sci" ? " active" : "") + '" data-mode="sci" aria-pressed="' + (mode === "sci") + '">Scientifique</button>' +
        "</div>" +
      "</div>" +
      '<div class="calc-display">' +
        '<div class="calc-topline"><span class="calc-badge" title="Angles en degrés">DEG</span><div class="calc-expr" id="calc-expr-display"></div></div>' +
        '<div class="calc-result" id="calc-result-display" aria-live="polite">0</div>' +
      "</div>" +
      '<div class="calc-btns" id="calc-btns-grid"></div>';

    exprEl = panel.querySelector("#calc-expr-display");
    resultEl = panel.querySelector("#calc-result-display");
    const grid = panel.querySelector("#calc-btns-grid");
    const keys = mode === "sci" ? SCI.concat([null], SIMPLE) : SIMPLE;
    keys.forEach(k => {
      if (!k) { const s = document.createElement("div"); s.className = "calc-sep"; grid.appendChild(s); return; }
      const [label, cls, action, val] = k;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "calc-btn " + cls;
      b.innerHTML = label;
      b.dataset.action = action;
      if (val !== undefined) b.dataset.val = val;
      if (LABELS[val]) b.setAttribute("aria-label", LABELS[val]);
      if (action === "back") b.setAttribute("aria-label", "effacer le dernier élément");
      if (action === "ans") b.title = "Réutiliser le dernier résultat";
      grid.appendChild(b);
    });
    grid.addEventListener("click", e => {
      const b = e.target.closest(".calc-btn");
      if (!b) return;
      press(b.dataset.action, b.dataset.val);
      if (b.dataset.action !== "eval") render();
    });
    panel.querySelectorAll(".calc-mode-btn").forEach(b => {
      b.addEventListener("click", () => { mode = b.dataset.mode; buildPanel(); });
    });
    render();
  }

  // ── Ouvrir / fermer ──────────────────────────────────────────────────────
  let open = false;
  function setOpen(v) {
    open = v;
    fab.classList.toggle("calc-open", open);
    fab.setAttribute("aria-expanded", String(open));
    fab.setAttribute("aria-label", open ? "Fermer la calculatrice" : "Ouvrir la calculatrice");
    panel.classList.toggle("calc-visible", open);
  }
  fab.addEventListener("click", () => setOpen(!open));

  // Un clic ailleurs dans la page referme la calculatrice (le calcul est gardé)
  document.addEventListener("click", e => {
    if (open && !panel.contains(e.target) && !fab.contains(e.target)) setOpen(false);
  }, true);

  // Clavier de l'ordinateur
  document.addEventListener("keydown", e => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const typing = t && !panel.contains(t) && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (typing) return;              // l'élève écrit dans la page : on ne touche à rien
    const k = e.key;
    let used = true;
    if (/^[0-9]$/.test(k)) press("digit", k);
    else if (k === "," || k === ".") press("dot");
    else if (k === "+" || k === "-" || k === "*" || k === "/") press("op", k);
    else if (k === "x" || k === "X") press("op", "*");
    else if (k === "(") press("open");
    else if (k === ")") press("close");
    else if (k === "^") press("pow");
    else if (k === "%") press("pct");
    else if (k === "Enter" || k === "=") { press("eval"); e.preventDefault(); return; }
    else if (k === "Backspace") press("back");
    else if (k === "Delete") press("clear");
    else if (k === "Escape") { setOpen(false); fab.focus(); }
    else used = false;
    if (used) { e.preventDefault(); render(); }
  });

  buildPanel();
})();
