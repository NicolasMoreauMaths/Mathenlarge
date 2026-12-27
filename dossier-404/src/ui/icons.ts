import type { Achievement } from "../schemas/achievement.ts";
import type { Clue } from "../schemas/evidence.ts";
import { svg } from "./dom.ts";

const P = {
  pencil: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  bag: "M5 9h14l1 12H4zM8 9V7a4 4 0 0 1 8 0v2M9 13h6",
  // Preuves et objets
  ticket: "M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21zM9 8h6M9 12h6M9 16h3", notebook: "M6 3h12v18H6zM9 3v18M4 7h3M4 12h3M4 17h3M12 8h4M12 12h4", table: "M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14M15 5v14", plan: "M4 20V5l16 15zM8 16v-3.5l3.8 3.5z",
  graph: "M4 3v17h17M7 16l4-6 4 3 5-8", label: "M3 12V4h8l10 10-8 8zM7.5 8.5v.01", contract: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 15h7M9 18h3", map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14",
  key: "M8 12a4 4 0 1 1 0-.01M12 12h9M18 12v4M21 12v3", tool: "M14 4a5 5 0 0 0-4 7L4 17l3 3 6-6a5 5 0 0 0 7-5l-3 3-3-1-1-3z", photo: "M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8", wood: "M4 15L15 4l5 5L9 20zM8 14l6-6M11 16l5-5", device: "M7 3h10v18H7zM9.5 6h5v4h-5zM10 14v.01M14 14v.01M10 17v.01M14 17v.01", badge: "M12 3v5M7 8h10v12H7zM10 13h4M10 16h4",
  // Succès
  spark: "M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z", target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 12v.01", magnifier: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M15.5 15.5L21 21", compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M15.5 8.5l-2 5-5 2 2-5z",
  feather: "M4 20c1-9 6-15 16-16-1 9-6 14-13 13M4 20l9-9", folder: "M3 6h7l2 3h9v11H3z", thread: "M5 6a2 2 0 1 0 0-.01M19 18a2 2 0 1 0 0-.01M6.500 7.500C12 9 11 16 17 17", star: "M12 3l2.8 6 6.200.8-4.600 4.300 1.200 6.400L12 17.300 6.400 20.500l1.200-6.400L3 9.800 9.200 9z", repeat: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5", crown: "M3 18L4.500 7l4.500 4 3-6 3 6 4.500-4L21 18z",
  page: "M6 3h9l4 4v14H6zM14 3v5h5M9.500 12l2.500-2v6M9 17h6", gift: "M4 9h16v4H4zM5.500 13v8h13v-8M12 9v12M12 9C9 9 7 7.500 7.500 5.500S11 4 12 9c1-5 4-5.500 4.500-3.500S15 9 12 9", desk: "M3 9h18v3H3zM5 12v8M19 12v8M13 12h6v4h-6zM7 9V5h5v4",
  // Interface
  torch: "M7 4h10v3l-2.500 3.500V21h-5V10.500L7 7zM7 7h10M12 13v2.500", close: "M6 6l12 12M18 6L6 18", book: "M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6v14", gavel: "M13 4l7 7M10 7l7 7M11.500 5.500l7 7M13 11l-9 9M4 21h8", menu: "M4 7h16M4 12h16M4 17h16", sound: "M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12", mute: "M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5",
  door: "M4 21h16M6.500 21V4h11v17M14 12.500v.01",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3", hand: "M9 12V5a1.500 1.500 0 0 1 3 0v6M12 10V7.500a1.500 1.500 0 0 1 3 0V12M15 11a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500L9 14", talk: "M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12.500h5", bulb: "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0v3h-7z", back: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7", check: "M4 12.500l5.500 5.500L20 7", zoom: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6", gear: "M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100", trash: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5", trophy: "M7 4h10v5a5 5 0 0 1-10 0zM7 5H3.500c0 3 1.500 5 4 5M17 5h3.500c0 3-1.500 5-4 5M12 14v4M8 20.500h8", help: "M9 9a3 3 0 1 1 4 2.800c-.8.400-1 .9-1 2.200M12 17.500v.01M12 21.500a9.500 9.500 0 1 0 0-19 9.500 9.500 0 0 0 0 19",
} satisfies Record<Clue["icon"] | Achievement["icon"], string> & Record<string, string>;
export type IconName = keyof typeof P;
export const icon = (name: IconName, className = "") => svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name]}"/></svg>`, "icon " + className);
