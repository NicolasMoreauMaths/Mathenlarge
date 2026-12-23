// Lecture / écriture CSV minimale (guillemets, séparateur ; , ou tabulation, retours à la ligne dans une cellule).

export function detectSeparator(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts = [";", "\t", ","].map((sep) => [sep, firstLine.split(sep).length - 1] as const);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0]![1] > 0 ? counts[0]![0] : ";";
}

export function parseCsv(input: string, separator?: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const sep = separator ?? detectSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function toCsv(rows: string[][], separator = ";"): string {
  const esc = (c: string) => (c.includes('"') || c.includes(separator) || /[\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c);
  // BOM : pour qu'un tableur ouvre le fichier en UTF-8 (accents)
  return "\uFEFF" + rows.map((r) => r.map(esc).join(separator)).join("\r\n") + "\r\n";
}
