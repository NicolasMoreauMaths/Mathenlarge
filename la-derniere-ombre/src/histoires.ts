/** À l'accueil, les affiches des trois histoires. En 4e, le jeu d'horreur n'est pas proposé. */
export function histoires(): void {
  const n = document.querySelector<HTMLElement>(".histoires")!, noir = document.querySelector<HTMLElement>("#noir")!; let classe = ""; try { classe = sessionStorage.getItem("mathenlarge_classe") ?? ""; } catch { /* pas de mémoire */ } n.hidden = false; n.querySelector<HTMLElement>(".h-ombre")!.hidden = classe === "4eme";
  for (const a of n.querySelectorAll("a")) a.addEventListener("click", (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (a.getAttribute("aria-current")) { document.querySelector<HTMLElement>("#b-jouer")!.focus(); return; } noir.classList.add("plein"); setTimeout(() => { location.href = a.href; }, 600); });
  addEventListener("pageshow", (e) => { if (e.persisted) noir.classList.remove("plein"); });
}
