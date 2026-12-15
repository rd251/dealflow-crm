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
