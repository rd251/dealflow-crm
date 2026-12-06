import type { InboundDemo } from "./protokoll.ts";

export interface Tilstand {
  aktiv: boolean;
  pauset: boolean;
  akseptert_fra: Date | null;
  godkjente_meta_skjema: string[];
  sperrede_epost_hash: string[];
}

export interface Kandidat {
  demo: InboundDemo;
  mottatt: Date;
  lokalt_lagret: boolean; // lead er lagret i CRM før køing
  signert: boolean; // kun relevant for website_demo
  meta?: { status: string; form_id: string | null; raw_source?: string | null };
  epost_hash: string | null;
}

export type Koavgjorelse = { legg_i_ko: true; nokkel: string } | { legg_i_ko: false; kode: string };

export const koNokkel = (d: Pick<InboundDemo, "source" | "event_id">) => `${d.source}:${d.event_id}`;

export function vurderKo(k: Kandidat, t: Tilstand): Koavgjorelse {
  if (!k.lokalt_lagret) return { legg_i_ko: false, kode: "ikke_lagret_lokalt" };
  if (!t.akseptert_fra || k.mottatt < t.akseptert_fra) return { legg_i_ko: false, kode: "historisk" };
  if (k.demo.source === "website_demo") {
    if (!k.signert) return { legg_i_ko: false, kode: "usignert" };
  } else {
    if (!k.meta) return { legg_i_ko: false, kode: "mangler_meta" };
    if (k.meta.raw_source === "admin_backfill") return { legg_i_ko: false, kode: "import" };
    if (k.meta.status !== "done") return { legg_i_ko: false, kode: "meta_ikke_ferdig" };
    if (!k.meta.form_id || !t.godkjente_meta_skjema.includes(k.meta.form_id)) return { legg_i_ko: false, kode: "skjema_ikke_godkjent" };
  }
  return { legg_i_ko: true, nokkel: koNokkel(k.demo) };
}

/** Simulerer UNIQUE(source, event_id) med ON CONFLICT DO NOTHING. */
export class MinneKo {
  private rader = new Map<string, { status: string; forsok: number }>();
  leggTil(nokkel: string): boolean {
    if (this.rader.has(nokkel)) return false;
    this.rader.set(nokkel, { status: "pending", forsok: 0 });
    return true;
  }
  get antall() { return this.rader.size; }
}

export function erSperret(hash: string | null, t: Tilstand): boolean {
  return !!hash && t.sperrede_epost_hash.includes(hash);
}

export const MAKS_FORSOK = 5;
export const BACKOFF_MINUTTER = [1, 5, 15, 60, 240];

export type Retryavgjorelse = { status: "pending"; neste_om_min: number } | { status: "failed"; kode: string };

export function vurderFeil(http: number | null, forsok: number): Retryavgjorelse {
  const forbigaaende = http === null || http === 429 || http >= 500;
  if (!forbigaaende) return { status: "failed", kode: `http_${http}` };
  if (forsok >= MAKS_FORSOK) return { status: "failed", kode: "maks_forsok" };
  return { status: "pending", neste_om_min: BACKOFF_MINUTTER[Math.max(0, forsok - 1)] };
}

export function kanKjore(t: Tilstand): boolean { return t.aktiv && !t.pauset; }
