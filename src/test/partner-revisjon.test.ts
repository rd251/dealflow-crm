import { describe, expect, it } from "vitest";
import {
  allePartnereInntekt, arrFraMrr, direkteMrr, gjeldendeRevisjon, maanedTekst, nokRunRate, partnerTotal, samletSnakkMrr, type PartnerRevisjon,
} from "@/lib/partner-mrr";
import { nettoPerKategori, sisteMinuttfaktura, type PartnerFaktura } from "@/lib/partner-fakturering";

const UNIFON = "unifon", DEKK = "dekk", PENROSE = "penrose";
const kunde = (partner_id: string | null, kundestatus: string, mrr: number, partner_mrr = 0) =>
  ({ partner_id, kundestatus, mrr, partner_mrr, partner_arr: partner_mrr * 12 }) as any;

// Desember 2026: Hurum og Sandnes har også 2 500 i vanlig mrr fra eldre føring.
const selskaper = [
  kunde(null, "Live", 70000), kunde(null, "Live", 3200), kunde(null, "Pilot", 5000),
  kunde(DEKK, "Live", 2500, 2500), kunde(DEKK, "Live", 2500, 2500), kunde(DEKK, "Ikke kunde", 0, 0),
  kunde(PENROSE, "Live", 0, 2500), kunde(PENROSE, "Live", 0, 990),
];
const rev = (r: Partial<PartnerRevisjon>): PartnerRevisjon => ({
  id: Math.random().toString(36), partner_id: UNIFON, maaned: "2026-12-01", partner_mrr: 23530.38, partner_arr: 282364.56, fakturanr: "10431",
  grunnlag: "Faktura #10431, fakturert desember, forbruksperiode uavklart", ...r,
});
const desember = [rev({})];

describe("Partner-MRR på partnernivå", () => {
  it("alle partnere inngår: 32 020,38 per måned og 384 244,56 per år", () => {
    const alle = allePartnereInntekt(selskaper, desember, [UNIFON, DEKK, PENROSE, "uten-inntekt"]);
    expect(alle.mrr).toBe(32020.38);
    expect(alle.arr).toBe(384244.56);
    expect(alle.partnere.map(p => [p.partner_id, p.mrr])).toEqual([[UNIFON, 23530.38], [DEKK, 5000], [PENROSE, 3490], ["uten-inntekt", 0]]);
  });

  it("Unifon ligger på partnernivå uten sluttkunder, med kildefaktura og revidert måned", () => {
    const t = partnerTotal(UNIFON, selskaper, desember);
    expect(t).toMatchObject({ nivaa: "partner", mrr: 23530.38, arr: 282364.56, kunder: [] });
    expect(t.revisjon!.fakturanr).toBe("10431");
    expect(maanedTekst(t.revisjon!.maaned)).toBe("desember 2026");
    expect(t.revisjon!.grunnlag).toContain("forbruksperiode uavklart");
    expect(arrFraMrr(23530.38)).toBe(282364.56);
  });

  it("fallback: uten revisjon kommer partnerens MRR fra Live-kundene", () => {
    expect(partnerTotal(DEKK, selskaper, desember)).toMatchObject({ nivaa: "kunder", mrr: 5000, arr: 60000, revisjon: null });
    expect(partnerTotal(PENROSE, selskaper, desember)).toMatchObject({ nivaa: "kunder", mrr: 3490, arr: 41880 });
  });

  it("override: partnernivå erstatter kundesummen og legges ikke oppå", () => {
    const medDekk = [...desember, rev({ partner_id: DEKK, partner_mrr: 6000, partner_arr: 72000, fakturanr: "10450" })];
    const t = partnerTotal(DEKK, selskaper, medDekk);
    expect(t).toMatchObject({ nivaa: "partner", mrr: 6000, arr: 72000, kundesumMrr: 5000 });
    expect(allePartnereInntekt(selskaper, medDekk).mrr).toBe(33020.38);
  });

  it("månedlig revisjon: nyeste måned gjelder, eldre beholdes som historikk", () => {
    const januar = rev({ maaned: "2027-01-01", partner_mrr: 25000, partner_arr: 300000, fakturanr: "10460" });
    const begge = [desember[0], januar];
    expect(gjeldendeRevisjon(begge, UNIFON)!.maaned).toBe("2027-01-01");
    expect(partnerTotal(UNIFON, selskaper, begge)).toMatchObject({ mrr: 25000, arr: 300000 });
    expect(begge).toHaveLength(2);
    expect(allePartnereInntekt(selskaper, begge).mrr).toBe(33490);
  });

  it("direkte-MRR teller bare kunder uten partner, og samlet Snakk-MRR teller alt én gang", () => {
    expect(direkteMrr(selskaper)).toBe(73200);
    expect(samletSnakkMrr(selskaper, desember)).toBe(105220.38);
  });

  it("konsulentarbeid, etablering og krediteringer blir ikke MRR – bare minuttfakturaen er grunnlag", () => {
    const f = (r: Partial<PartnerFaktura>): PartnerFaktura => ({
      id: Math.random().toString(36), partner_id: UNIFON, fakturanr: "", fakturadato: "2026-12-01", fakturamottaker: null, periode: null,
      inntektstype: "Annet", belop_eks_mva: 0, minutter: null, korrigerer_fakturanr: null, korrigerer_type: null, status: "Bekreftet", kilde: "", ...r,
    });
    const fakturaer = [
      f({ fakturanr: "10431", inntektstype: "Ringeminutter", belop_eks_mva: 23530.38 }),
      f({ fakturanr: "10435", inntektstype: "Konsulentarbeid", belop_eks_mva: 6451.7 }),
      f({ fakturanr: "10441", fakturadato: "2026-12-15", inntektstype: "Kreditering", belop_eks_mva: -6451.7, korrigerer_fakturanr: "10435" }),
      f({ fakturanr: "10354", fakturadato: "2026-06-05", inntektstype: "Etablering", belop_eks_mva: 150000, status: "Må avklares" }),
    ];
    expect(sisteMinuttfaktura(fakturaer)!.netto).toBe(23530.38);
    // Fakturaene alene endrer ingenting: uten revisjon er Unifon 0, med revisjon er den nøyaktig minuttbeløpet.
    expect(partnerTotal(UNIFON, selskaper, []).mrr).toBe(0);
    expect(partnerTotal(UNIFON, selskaper, desember).mrr).toBe(23530.38);
    const kat = nettoPerKategori(fakturaer).kategorier;
    expect(kat.find(k => k.kategori === "Konsulentarbeid")!.netto).toBe(0);
    expect(kat.find(k => k.kategori === "Etablering")!.maaAvklares).toBe(150000);
  });

  it("viser øre bare når beløpet har øre", () => {
    expect(nokRunRate(23530.38).replace(/\s/g, " ")).toBe("23 530,38 kr");
    expect(nokRunRate(5000).replace(/\s/g, " ")).toBe("5 000 kr");
  });
});
