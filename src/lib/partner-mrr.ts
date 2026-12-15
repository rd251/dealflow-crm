// Snakks partnerinntekt: eksplisitte beløp per partnerkunde (selskaper.partner_mrr / partner_arr),
// holdt adskilt fra direkte-MRR (selskaper.mrr). En kunde telles aldri i begge summer.
import type { Selskap } from "@/data/crm-data";

type S = Pick<Selskap, "partner_id" | "kundestatus" | "mrr"> & Partial<Pick<Selskap, "partner_mrr" | "partner_arr">>;

export const PARTNER_MRR_LABEL = "Snakks partnerinntekt";
export const PARTNER_MRR_UNDERTEKST = "Fakturert via partner";

export const erPartnerkunde = (s: Pick<Selskap, "partner_id">) => !!s.partner_id;
export const partnerMrr = (s: S) => Number(s.partner_mrr) || 0;
export const partnerArr = (s: S) => Number(s.partner_arr) || 0;

/** Bare partnerkunder med status Live teller. */
export const tellerSomPartnerinntekt = (s: S) => erPartnerkunde(s) && s.kundestatus === "Live";

/** Live partnerkunder og summen av deres eksplisitte partnerverdier, eventuelt for én partner. */
export function partnerInntekt<T extends S>(selskaper: T[], partnerId?: string) {
  const kunder = selskaper.filter(s => tellerSomPartnerinntekt(s) && (!partnerId || s.partner_id === partnerId));
  return {
    kunder,
    mrr: kunder.reduce((sum, s) => sum + partnerMrr(s), 0),
    arr: kunder.reduce((sum, s) => sum + partnerArr(s), 0),
  };
}

/** Direkte-MRR: Live-kunder uten partner. Partnerkunders mrr-felt holdes utenfor. */
export function direkteMrr<T extends S>(selskaper: T[]) {
  return selskaper.filter(s => s.kundestatus === "Live" && !erPartnerkunde(s)).reduce((sum, s) => sum + (Number(s.mrr) || 0), 0);
}

/** Samlet unik Snakk-MRR: direkte kunder via mrr, partnerkunder via partner_mrr – hver kunde én gang. */
export function samletUnikMrr<T extends S>(selskaper: T[]) {
  return direkteMrr(selskaper) + partnerInntekt(selskaper).mrr;
}

/** Endring av Partner-MRR holder Partner-ARR synkronisert (× 12). */
export function medPartnerMrr<T extends object>(s: T, mrr: number): T & { partner_mrr: number; partner_arr: number } {
  const v = Number.isFinite(mrr) && mrr > 0 ? mrr : 0;
  return { ...s, partner_mrr: v, partner_arr: v * 12 };
}

// ── Partnernivå: månedlig revisjon (run-rate) ────────────────────────────────
// Alle partnere inngår i samme Partner-MRR/-ARR. Presedens per partner:
//   1. Nyeste månedsrevisjon på partnernivå (partner_mrr_revisjoner) OVERSTYRER kundesummen – den legges aldri oppå.
//   2. Uten revisjon: summen av partner_mrr/partner_arr på partnerens Live-kunder.
// Bare ringeminutter kan danne grunnlag; konsulentarbeid, etablering og krediteringer blir aldri MRR.

export const PARTNER_MRR_FELT = "Partner-MRR (siste måned / run-rate)";
export const PARTNER_ARR_FELT = "Partner-ARR (annualisert run-rate)";
export const PRESEDENS_TEKST =
  "En månedsrevisjon på partnernivå overstyrer summen fra sluttkundene for denne partneren – den legges ikke oppå. Uten revisjon brukes summen av Partner-MRR på partnerens Live-kunder.";

export interface PartnerRevisjon {
  id: string;
  partner_id: string;
  /** Første dag i måneden, YYYY-MM-01. */
  maaned: string;
  partner_mrr: number;
  partner_arr: number;
  fakturanr: string | null;
  grunnlag: string;
}

type R = Pick<PartnerRevisjon, "partner_id" | "maaned" | "partner_mrr" | "partner_arr"> & Partial<PartnerRevisjon>;

const tilOre = (v: unknown) => Math.round((Number(v) || 0) * 100);

/** Run-rate: 12 × månedsbeløpet, regnet i øre. */
export const arrFraMrr = (mrr: number) => (tilOre(mrr) * 12) / 100;

const MND = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
/** «2026-12-01» → «desember 2026». */
export const maanedTekst = (iso: string) => (/^\d{4}-\d{2}/.test(iso) ? `${MND[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : iso);

/** Revisjonene for én partner, nyeste måned først. */
export function revisjonerFor<T extends R>(revisjoner: T[], partnerId: string): T[] {
  return revisjoner.filter(r => r.partner_id === partnerId).sort((a, b) => b.maaned.localeCompare(a.maaned));
}

/** Gjeldende partnernivå-verdi: nyeste måned. */
export const gjeldendeRevisjon = <T extends R>(revisjoner: T[], partnerId: string): T | null => revisjonerFor(revisjoner, partnerId)[0] ?? null;

export interface PartnerTotal<T, Rev> {
  partner_id: string;
  mrr: number;
  arr: number;
  /** Hvor tallet kommer fra. */
  nivaa: "partner" | "kunder";
  revisjon: Rev | null;
  /** Partnerens Live-kunder (alltid oppgitt, også når partnernivå overstyrer). */
  kunder: T[];
  /** Summen fra Live-kundene – vist til avstemming når partnernivå overstyrer. */
  kundesumMrr: number;
  kundesumArr: number;
}

/** Partnerens Partner-MRR/-ARR: partnernivå overstyrer kundesummen, ellers kundesummen. */
export function partnerTotal<T extends S, Rev extends R>(partnerId: string, selskaper: T[], revisjoner: Rev[] = []): PartnerTotal<T, Rev> {
  const fraKunder = partnerInntekt(selskaper, partnerId);
  const revisjon = gjeldendeRevisjon(revisjoner, partnerId);
  return {
    partner_id: partnerId, nivaa: revisjon ? "partner" : "kunder", revisjon, kunder: fraKunder.kunder,
    mrr: revisjon ? Number(revisjon.partner_mrr) || 0 : fraKunder.mrr,
    arr: revisjon ? Number(revisjon.partner_arr) || 0 : fraKunder.arr,
    kundesumMrr: fraKunder.mrr, kundesumArr: fraKunder.arr,
  };
}

/** Alle partnere i samme Partner-MRR/-ARR, hver partner én gang. */
export function allePartnereInntekt<T extends S, Rev extends R>(selskaper: T[], revisjoner: Rev[] = [], partnerIder: string[] = []) {
  const ider = new Set<string>(partnerIder);
  selskaper.forEach(s => tellerSomPartnerinntekt(s) && ider.add(s.partner_id as string));
  revisjoner.forEach(r => ider.add(r.partner_id));
  const partnere = [...ider].map(id => partnerTotal(id, selskaper, revisjoner));
  return {
    partnere,
    mrr: partnere.reduce((t, p) => t + tilOre(p.mrr), 0) / 100,
    arr: partnere.reduce((t, p) => t + tilOre(p.arr), 0) / 100,
  };
}

/** Samlet unik Snakk-MRR: direkte kunder (uten partner) + alle partnere, hver kunde og partner én gang. */
export function samletSnakkMrr<T extends S, Rev extends R>(selskaper: T[], revisjoner: Rev[] = []) {
  return (tilOre(direkteMrr(selskaper)) + tilOre(allePartnereInntekt(selskaper, revisjoner).mrr)) / 100;
}

/** Beløp i kroner; øre vises bare når beløpet har øre. */
export function nokRunRate(v: number): string {
  const harOre = tilOre(v) % 100 !== 0;
  return (Number(v) || 0).toLocaleString("no-NO", harOre ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }) + " kr";
}
