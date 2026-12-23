// Découpe un texte de banque en morceaux « texte » et « maths » (entre $…$).

export type Segment = { kind: "text" | "math"; value: string };

export function splitMathText(s: string): Segment[] {
  const out: Segment[] = [];
  const parts = s.split("$");
  parts.forEach((p, i) => {
    if (p === "") return;
    out.push({ kind: i % 2 === 1 ? "math" : "text", value: p });
  });
  return out;
}

/** Vrai si les $ vont bien par paires. */
export function hasBalancedMath(s: string): boolean {
  return (s.split("$").length - 1) % 2 === 0;
}
