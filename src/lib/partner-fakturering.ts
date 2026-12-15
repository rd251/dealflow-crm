// Partnerfakturering: fakturert partneromsetning per faktura og inntektstype.
// Dette er regnskapsdata og holdes adskilt fra kontraktsfestet Partner-MRR/-ARR (src/lib/partner-mrr.ts).
// Ingenting her annualiseres eller legges i partner_mrr/partner_arr.

export const INNTEKTSTYPER = ["Ringeminutter", "Konsulentarbeid", "Etablering", "Kreditering", "Annet"] as const;
export type Inntektstype = (typeof INNTEKTSTYPER)[number];
/** Kategorier en kreditering kan trekkes fra. */
export const KATEGORIER = ["Ringeminutter", "Konsulentarbeid", "Etablering", "Annet"] as const;
export type Kategori = (typeof KATEGORIER)[number];

export const INNTEKTSTYPE_LABEL: Record<Inntektstype, string> = {
  Ringeminutter: "Ringeminutter / variabel bruk",
  Konsulentarbeid: "Konsulentarbeid",
  Etablering: "Etablering / engangs",
  Kreditering: "Kreditering / korreksjon",
  Annet: "Annet",
};

export const FAKTURA_STATUSER = ["Bekreftet", "Må avklares"] as const;
export type FakturaStatus = (typeof FAKTURA_STATUSER)[number];

export interface PartnerFaktura {
  id: string;
  partner_id: string;
  fakturanr: string;
  fakturadato: string; // YYYY-MM-DD
  fakturamottaker: string | null;
  periode: string | null;
  inntektstype: Inntektstype;
  belop_eks_mva: number;
  minutter: number | null;
  korrigerer_fakturanr: string | null;
  korrigerer_type: Kategori | null;
  status: FakturaStatus;
  kilde: string;
}

type Rad = Pick<PartnerFaktura, "fakturanr" | "fakturadato" | "inntektstype" | "belop_eks_mva" | "korrigerer_fakturanr" | "korrigerer_type" | "status"> &
  Partial<Pick<PartnerFaktura, "periode" | "minutter" | "partner_id">>;

const ore = (v: unknown) => Math.round((Number(v) || 0) * 100);
const kr = (o: number) => o / 100;

/** Beløp med riktig fortegn i øre: krediteringer er alltid fratrekk, uansett hvordan de er tastet inn. */
export const belopOre = (r: Pick<Rad, "inntektstype" | "belop_eks_mva">) =>
  r.inntektstype === "Kreditering" ? -Math.abs(ore(r.belop_eks_mva)) : ore(r.belop_eks_mva);
export const belopMedFortegn = (r: Pick<Rad, "inntektstype" | "belop_eks_mva">) => kr(belopOre(r));

const erBekreftet = (r: Pick<Rad, "status">) => r.status !== "Må avklares";

/** Kategorien en kreditering trekkes fra: eksplisitt valgt, ellers typen til fakturaen den gjelder når den er entydig. */
export function krediteringGjelder(r: Rad, alle: Rad[]): Kategori | null {
  if (r.inntektstype !== "Kreditering") return null;
  if (r.korrigerer_type) return r.korrigerer_type;
  if (!r.korrigerer_fakturanr) return null;
  const typer = new Set(alle.filter(x => x.fakturanr === r.korrigerer_fakturanr && x.inntektstype !== "Kreditering").map(x => x.inntektstype));
  return typer.size === 1 ? ([...typer][0] as Kategori) : null;
}

export interface KategoriSum {
  kategori: Kategori;
  /** Bekreftet fakturert, før krediteringer. */
  brutto: number;
  /** Bekreftede krediteringer (negativt tall). */
  kreditert: number;
  /** brutto + kreditert. */
  netto: number;
  /** Beløp merket «Må avklares» – holdt utenfor netto. */
  maaAvklares: number;
  antallMaaAvklares: number;
}

/** Netto per kategori. Krediteringer trekkes fra kategorien de gjelder; «Må avklares» summeres aldri inn. */
export function nettoPerKategori(rader: Rad[]) {
  const sum = Object.fromEntries(KATEGORIER.map(k => [k, { brutto: 0, kreditert: 0, maa: 0, antallMaa: 0 }])) as Record<Kategori, { brutto: number; kreditert: number; maa: number; antallMaa: number }>;
  let ufordelt = 0;
  for (const r of rader) {
    const belop = belopOre(r);
    if (r.inntektstype === "Kreditering") {
      const k = krediteringGjelder(r, rader);
      if (!erBekreftet(r)) { if (k) { sum[k].maa += belop; sum[k].antallMaa++; } continue; }
      if (k) sum[k].kreditert += belop; else ufordelt += belop;
      continue;
    }
    const s = sum[r.inntektstype as Kategori];
    if (erBekreftet(r)) s.brutto += belop; else { s.maa += belop; s.antallMaa++; }
  }
  const kategorier: KategoriSum[] = KATEGORIER.map(k => ({
    kategori: k, brutto: kr(sum[k].brutto), kreditert: kr(sum[k].kreditert), netto: kr(sum[k].brutto + sum[k].kreditert),
    maaAvklares: kr(sum[k].maa), antallMaaAvklares: sum[k].antallMaa,
  }));
  return {
    kategorier,
    /** Bekreftede krediteringer som ikke er knyttet til en kategori. */
    ufordeltKreditering: kr(ufordelt),
    nettoBekreftet: kr(KATEGORIER.reduce((t, k) => t + sum[k].brutto + sum[k].kreditert, 0) + ufordelt),
    maaAvklares: kr(KATEGORIER.reduce((t, k) => t + sum[k].maa, 0)),
  };
}

export interface FakturaNetto {
  fakturanr: string;
  fakturadato: string;
  periode: string | null;
  minutter: number | null;
  brutto: number;
  kreditert: number;
  netto: number;
  kreditnotaer: string[];
}

/** Siste bekreftede faktura i en kategori (etter fakturadato), netto etter kreditnotaer som gjelder den. */
export function sisteFakturaNetto(rader: Rad[], kategori: Kategori): FakturaNetto | null {
  const linjer = rader.filter(r => r.inntektstype === kategori && erBekreftet(r));
  if (!linjer.length) return null;
  const siste = linjer.reduce((a, b) => (b.fakturadato > a.fakturadato || (b.fakturadato === a.fakturadato && b.fakturanr > a.fakturanr) ? b : a));
  const egne = linjer.filter(r => r.fakturanr === siste.fakturanr);
  const kred = rader.filter(r => r.inntektstype === "Kreditering" && erBekreftet(r) && r.korrigerer_fakturanr === siste.fakturanr && krediteringGjelder(r, rader) === kategori);
  const brutto = egne.reduce((t, r) => t + belopOre(r), 0);
  const kreditert = kred.reduce((t, r) => t + belopOre(r), 0);
  const min = egne.reduce((t, r) => t + ore(r.minutter), 0);
  return {
    fakturanr: siste.fakturanr, fakturadato: siste.fakturadato,
    periode: egne.map(r => r.periode).find(Boolean) || null,
    minutter: min ? kr(min) : null,
    brutto: kr(brutto), kreditert: kr(kreditert), netto: kr(brutto + kreditert),
    kreditnotaer: kred.map(r => r.fakturanr),
  };
}

/** Variabel minuttomsetning: siste faktura for ringeminutter. Aldri annualisert, aldri MRR. */
export const sisteMinuttfaktura = (rader: Rad[]) => sisteFakturaNetto(rader, "Ringeminutter");

/** Siste minuttfaktura per partner, for partneroversikten. */
export function bruksomsetningPerPartner(rader: (Rad & { partner_id: string })[]) {
  const perPartner = new Map<string, (Rad & { partner_id: string })[]>();
  for (const r of rader) perPartner.set(r.partner_id, [...(perPartner.get(r.partner_id) || []), r]);
  const ut = new Map<string, FakturaNetto>();
  perPartner.forEach((liste, id) => { const s = sisteMinuttfaktura(liste); if (s) ut.set(id, s); });
  return ut;
}

/** Kroner med øre, f.eks. «23 530,38 kr». Regnskapsbeløp vises alltid med to desimaler. */
export function nokOre(v: number): string {
  return (Number(v) || 0).toLocaleString("no-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " kr";
}

/** «2026-12-01» → «01.12.2026». */
export const datoNo = (iso: string) => (/^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso);
