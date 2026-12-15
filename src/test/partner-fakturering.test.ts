import { describe, expect, it } from "vitest";
import { bruksomsetningPerPartner, nettoPerKategori, nokOre, sisteFakturaNetto, sisteMinuttfaktura, type PartnerFaktura } from "@/lib/partner-fakturering";
import { partnerInntekt } from "@/lib/partner-mrr";

const UNIFON = "4c11db1a-1362-4161-b46c-399d7f23db73";
const rad = (r: Partial<PartnerFaktura>): PartnerFaktura => ({
  id: Math.random().toString(36), partner_id: UNIFON, fakturanr: "", fakturadato: "2026-12-01", fakturamottaker: "Unifon AS", periode: null,
  inntektstype: "Annet", belop_eks_mva: 0, minutter: null, korrigerer_fakturanr: null, korrigerer_type: null, status: "Bekreftet", kilde: "Tripletex", ...r,
});

// Tripletex-kildene Robin oppga for Unifon, desember 2026.
const unifon: PartnerFaktura[] = [
  rad({ fakturanr: "10431", fakturadato: "2026-12-01", inntektstype: "Ringeminutter", belop_eks_mva: 23530.38, minutter: 9412.15 }),
  rad({ fakturanr: "10410", fakturadato: "2026-11-02", inntektstype: "Ringeminutter", belop_eks_mva: 14547.5, periode: "August–oktober 2026" }),
  rad({ fakturanr: "10410", fakturadato: "2026-11-02", inntektstype: "Konsulentarbeid", belop_eks_mva: 9312.5 }),
  rad({ fakturanr: "10435", fakturadato: "2026-12-01", inntektstype: "Konsulentarbeid", belop_eks_mva: 6451.7 }),
  rad({ fakturanr: "10441", fakturadato: "2026-12-15", inntektstype: "Kreditering", belop_eks_mva: -6451.7, korrigerer_fakturanr: "10435", korrigerer_type: "Konsulentarbeid" }),
  rad({ fakturanr: "10354", fakturadato: "2026-06-05", inntektstype: "Etablering", belop_eks_mva: 150000, status: "Må avklares" }),
  rad({ fakturanr: "10375", fakturadato: "2026-09-08", inntektstype: "Etablering", belop_eks_mva: 150000, status: "Må avklares" }),
  rad({ fakturanr: "10387", fakturadato: "2026-09-29", inntektstype: "Annet", belop_eks_mva: 33600, fakturamottaker: "Unifon Salg AS" }),
];
const kat = (k: string) => nettoPerKategori(unifon).kategorier.find(x => x.kategori === k)!;

describe("partnerfakturering", () => {
  it("variabel minuttomsetning (siste faktura) er 23 530,38 fra faktura 10431", () => {
    const s = sisteMinuttfaktura(unifon)!;
    expect(s.fakturanr).toBe("10431");
    expect(s.netto).toBe(23530.38);
    expect(s.minutter).toBe(9412.15);
  });

  it("konsulentarbeid 10435 er 0 netto etter kreditnota 10441", () => {
    const s = sisteFakturaNetto(unifon, "Konsulentarbeid")!;
    expect(s.fakturanr).toBe("10435");
    expect(s.brutto).toBe(6451.7);
    expect(s.kreditert).toBe(-6451.7);
    expect(s.netto).toBe(0);
    expect(s.kreditnotaer).toEqual(["10441"]);
  });

  it("summerer netto per kategori med krediteringer trukket fra", () => {
    expect(kat("Ringeminutter").netto).toBe(38077.88);
    expect(kat("Konsulentarbeid").brutto).toBe(15764.2);
    expect(kat("Konsulentarbeid").netto).toBe(9312.5);
    expect(kat("Annet").netto).toBe(33600);
  });

  it("en kreditering er fratrekk også når beløpet tastes uten minus", () => {
    const positiv = unifon.map(r => (r.fakturanr === "10441" ? { ...r, belop_eks_mva: 6451.7 } : r));
    expect(nettoPerKategori(positiv).kategorier.find(k => k.kategori === "Konsulentarbeid")!.netto).toBe(9312.5);
  });

  it("kreditering uten valgt type følger typen til fakturaen den gjelder", () => {
    const utenType = unifon.map(r => (r.fakturanr === "10441" ? { ...r, korrigerer_type: null } : r));
    expect(sisteFakturaNetto(utenType, "Konsulentarbeid")!.netto).toBe(0);
  });

  it("mulige duplikate etableringsfakturaer summeres ikke inn – de står som «Må avklares»", () => {
    expect(kat("Etablering").netto).toBe(0);
    expect(kat("Etablering").maaAvklares).toBe(300000);
    expect(kat("Etablering").antallMaaAvklares).toBe(2);
    const alle = nettoPerKategori(unifon);
    expect(alle.maaAvklares).toBe(300000);
    expect(alle.nettoBekreftet).toBe(80990.38);
  });

  it("fakturert omsetning blir aldri fast Partner-MRR eller Partner-ARR", () => {
    // Unifon har ingen partnerkunder med fast avtaleverdi.
    const selskaper = [{ partner_id: "penrose", kundestatus: "Live" as const, mrr: 0, partner_mrr: 2500, partner_arr: 30000 }];
    expect(partnerInntekt(selskaper as any, UNIFON)).toMatchObject({ mrr: 0, arr: 0 });
    expect(partnerInntekt(selskaper as any).mrr).toBe(2500);
  });

  it("partneroversikten får siste minuttfaktura per partner", () => {
    const m = bruksomsetningPerPartner([...unifon, rad({ partner_id: "annen", fakturanr: "1", inntektstype: "Konsulentarbeid", belop_eks_mva: 100 })]);
    expect(m.get(UNIFON)!.netto).toBe(23530.38);
    expect(m.has("annen")).toBe(false);
  });

  it("viser regnskapsbeløp med øre", () => {
    expect(nokOre(23530.38).replace(/\s/g, " ")).toBe("23 530,38 kr");
    expect(nokOre(0)).toBe("0,00 kr");
  });
});
