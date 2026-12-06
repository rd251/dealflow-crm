export const EVENT_TYPE = "snakk.inbound_demo.v1" as const;
export const KILDER = ["website_demo", "meta_demo"] as const;
export type Kilde = (typeof KILDER)[number];

export interface InboundDemo {
  event_type: typeof EVENT_TYPE;
  source: Kilde;
  event_id: string;
  request_id: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEADGEN = /^[0-9]{6,20}$/;

export type Valideringsresultat = { ok: true; verdi: InboundDemo } | { ok: false; kode: string };

export function validerProtokoll(input: unknown): Valideringsresultat {
  if (!input || typeof input !== "object") return { ok: false, kode: "ugyldig_body" };
  const v = input as Record<string, unknown>;
  if (v.event_type !== EVENT_TYPE) return { ok: false, kode: "ukjent_type" };
  if (!KILDER.includes(v.source as Kilde)) return { ok: false, kode: "ukjent_kilde" };
  const source = v.source as Kilde;
  const eventId = typeof v.event_id === "string" ? v.event_id : "";
  if (source === "website_demo" ? !UUID.test(eventId) : !LEADGEN.test(eventId)) return { ok: false, kode: "ugyldig_event_id" };
  if (typeof v.request_id !== "string" || !UUID.test(v.request_id)) return { ok: false, kode: "ugyldig_request_id" };
  return { ok: true, verdi: { event_type: EVENT_TYPE, source, event_id: eventId, request_id: v.request_id } };
}
