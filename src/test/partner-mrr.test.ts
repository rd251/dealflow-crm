import { describe, it, expect } from "vitest";
import { direkteMrr, medPartnerMrr, partnerInntekt, samletUnikMrr } from "@/lib/partner-mrr";

const PENROSE = "penrose", DEKK = "dekk";
const partnerkunder = [
  { id: "boligplaner", partner_id: PENROSE, kundestatus: "Live" as const, mrr: 0, partner_mrr: 2500, partner_arr: 30000 },
  { id: "koa", partner_id: PENROSE, kundestatus: "Live" as const, mrr: 0, partner_mrr: 990, partner_arr: 11880 },
  // Hurum og Sandnes har fra før 2 500 kr i det vanlige mrr-feltet – det skal ikke telles en gang til.
  { id: "hurum", partner_id: DEKK, kundestatus: "Live" as const, mrr: 2500, partner_mrr: 2500, partner_arr: 30000 },
  { id: "sandnes", partner_id: DEKK, kundestatus: "Live" as const, mrr: 2500, partner_mrr: 2500, partner_arr: 30000 },
  { id: "drobak", partner_id: DEKK, kundestatus: "Ikke kunde" as const, mrr: 0, partner_mrr: 0, partner_arr: 0 },
];
const direkte = [
  { id: "d1", partner_id: "", kundestatus: "Live" as const, mrr: 60000 },
  { id: "d2", partner_id: "", kundestatus: "Live" as const, mrr: 12210 },
  { id: "d3", partner_id: "", kundestatus: "Pause" as const, mrr: 9900 },
];
const alle = [...direkte, ...partnerkunder];

describe("partner-MRR", () => {
  it("fire Live partnerkunder gir 8 490 kr i partner-MRR og 101 880 kr i partner-ARR", () => {
    const r = partnerInntekt(alle);
    expect(r.kunder.map(k => k.id)).toEqual(["boligplaner", "koa", "hurum", "sandnes"]);
    expect(r.mrr).toBe(8490);
    expect(r.arr).toBe(101880);
  });
  it("summerer per partner", () => {
    expect(partnerInntekt(alle, PENROSE).mrr).toBe(3490);
    expect(partnerInntekt(alle, DEKK).mrr).toBe(5000);
    expect(partnerInntekt(alle, DEKK).arr).toBe(60000);
  });
  it("Drøbak teller 0 og er ikke med blant Live-kundene", () => {
    expect(partnerInntekt(alle, DEKK).kunder.some(k => k.id === "drobak")).toBe(false);
  });
  it("en partnerkunde som ikke er Live teller ikke, selv med beløp", () => {
    expect(partnerInntekt([{ partner_id: DEKK, kundestatus: "Pilot" as const, mrr: 0, partner_mrr: 2500, partner_arr: 30000 }]).mrr).toBe(0);
  });
  it("direkte-MRR er uendret av partnerverdiene", () => {
    expect(direkteMrr(direkte)).toBe(72210);
    expect(direkteMrr(alle)).toBe(72210);
  });
  it("samlet unik MRR teller hver kunde én gang", () => {
    expect(samletUnikMrr(alle)).toBe(72210 + 8490);
  });
  it("endret partner-MRR holder partner-ARR på 12 ganger beløpet", () => {
    expect(medPartnerMrr({ id: "x" }, 990)).toEqual({ id: "x", partner_mrr: 990, partner_arr: 11880 });
    expect(medPartnerMrr({}, NaN)).toEqual({ partner_mrr: 0, partner_arr: 0 });
  });
});
