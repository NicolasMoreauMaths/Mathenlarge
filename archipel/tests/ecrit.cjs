// Guette tout ce qui s'écrit à l'écran : une balise visible, « undefined », « NaN » ou un nombre à point décimal est une erreur.
module.exports = () => {
  const vus = new Set(), FAUX = /<\/?[a-z]|&[a-z]+;|\bundefined\b|\bNaN\b|\bInfinity\b|\[object|\d\.\d/i;
  const lit = n => { const t = n.nodeType == 3 ? n.data : n.innerText ?? n.textContent ?? ''; if (n.parentElement?.closest?.('script,style') || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return; const m = FAUX.exec(t); if (m && !vus.has(t)) { vus.add(t); console.error('MAL ÉCRIT : ' + t.slice(Math.max(0, m.index - 40), m.index + 80)); } };
  new MutationObserver(L => { for (const m of L) { if (m.type == 'characterData') lit(m.target); for (const n of m.addedNodes) lit(n); } }).observe(document, { subtree: true, childList: true, characterData: true });
};
