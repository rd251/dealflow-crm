import type { InboundDemo } from "./protokoll.ts";

/** Eneste data som forlater CRM-et: e-post for eksakt oppslag + sporings-ID-er. */
export interface UtgaendeMelding {
  request_id: string;
  source: InboundDemo["source"];
  event_id: string;
  mottatt: string;
  epost: string;
}

export function byggMelding(demo: InboundDemo, lead: { e_post?: string | null }, mottatt: Date): UtgaendeMelding | null {
  const epost = (lead.e_post ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(epost)) return null;
  return { request_id: demo.request_id, source: demo.source, event_id: demo.event_id, mottatt: mottatt.toISOString(), epost };
}

const TILLATTE = new Set(["rad_id", "request_id", "source", "event_id", "status", "kode", "http", "forsok"]);

/** Logglinje uten persondata: bare tillatte nøkler, og verdier som ser ut som e-post/telefon fjernes. */
export function trygLogg(felt: Record<string, unknown>): string {
  const ut: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(felt)) {
    if (!TILLATTE.has(k) || (typeof v !== "string" && typeof v !== "number")) continue;
    const s = String(v);
    const erId = k === "event_id" || k === "request_id" || k === "rad_id";
    if (s.includes("@") || (!erId && /\+?\d[\d\s]{7,}/.test(s))) continue;
    ut[k] = typeof v === "number" ? v : s.slice(0, 80);
  }
  return JSON.stringify(ut);
}
