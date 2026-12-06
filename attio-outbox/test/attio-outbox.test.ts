import { describe, it, expect, vi, afterEach } from "vitest";
import { validerProtokoll, EVENT_TYPE } from "../protokoll.ts";
import { signer, verifiserSignatur, epostHash } from "../signatur.ts";
import { byggMelding, trygLogg } from "../dataminimering.ts";
import { vurderKo, MinneKo, erSperret, vurderFeil, kanKjore, type Tilstand, type Kandidat } from "../outbox-regler.ts";
import { lever, MockAttio } from "../attio-adapter.ts";

// Kun syntetiske verdier. Ingen nettverk.
const HEMMELIG = "test-hemmelighet-ikke-ekte";
const NAA = 1_800_000_000;
const EPOST = "test.person@eksempel.invalid";
const WEB_ID = "11111111-1111-4111-8111-111111111111";
const REQ = "22222222-2222-4222-8222-222222222222";
const web = { event_type: EVENT_TYPE, source: "website_demo" as const, event_id: WEB_ID, request_id: REQ };
const meta = { event_type: EVENT_TYPE, source: "meta_demo" as const, event_id: "1234567890", request_id: REQ };
const tilstand: Tilstand = { aktiv: true, pauset: false, akseptert_fra: new Date("2026-12-01T00:00:00Z"),
  godkjente_meta_skjema: ["900"], sperrede_epost_hash: [] };
const ny = new Date("2026-12-06T12:00:00Z");
const webKandidat: Kandidat = { demo: web, mottatt: ny, lokalt_lagret: true, signert: true, epost_hash: null };
const metaKandidat: Kandidat = { demo: meta, mottatt: ny, lokalt_lagret: true, signert: false,
  meta: { status: "done", form_id: "900" }, epost_hash: null };

afterEach(() => vi.unstubAllGlobals());

describe("protokoll", () => {
  it("godtar gyldig nettside- og Meta-demo", () => {
    expect(validerProtokoll(web).ok).toBe(true);
    expect(validerProtokoll(meta).ok).toBe(true);
  });
  it("avviser ukjent kilde og type", () => {
    expect(validerProtokoll({ ...web, source: "import" })).toEqual({ ok: false, kode: "ukjent_kilde" });
    expect(validerProtokoll({ ...web, event_type: "snakk.lead.v1" })).toEqual({ ok: false, kode: "ukjent_type" });
    expect(validerProtokoll({ ...web, event_id: "1234567890" })).toEqual({ ok: false, kode: "ugyldig_event_id" });
  });
});

describe("signatur", () => {
  const body = JSON.stringify(web);
  it("godtar korrekt signatur", async () => {
    expect(await verifiserSignatur(HEMMELIG, await signer(HEMMELIG, NAA, body), body, NAA)).toEqual({ ok: true });
  });
  it("avviser usignert, feil signatur, endret body og utløpt tid", async () => {
    const h = await signer(HEMMELIG, NAA, body);
    expect((await verifiserSignatur(HEMMELIG, null, body, NAA)).ok).toBe(false);
    expect(await verifiserSignatur("annen", h, body, NAA)).toEqual({ ok: false, kode: "feil_signatur" });
    expect(await verifiserSignatur(HEMMELIG, h, body + " ", NAA)).toEqual({ ok: false, kode: "feil_signatur" });
    expect(await verifiserSignatur(HEMMELIG, h, body, NAA + 301)).toEqual({ ok: false, kode: "utlopt" });
  });
  it("feiler lukket uten hemmelighet", async () => {
    expect(await verifiserSignatur(undefined, await signer(HEMMELIG, NAA, body), body, NAA)).toEqual({ ok: false, kode: "mangler_hemmelighet" });
  });
});

describe("outbox-regler", () => {
  it("nytt signert nettskjema og godkjent Meta-skjema køes", () => {
    expect(vurderKo(webKandidat, tilstand)).toEqual({ legg_i_ko: true, nokkel: `website_demo:${WEB_ID}` });
    expect(vurderKo(metaKandidat, tilstand)).toEqual({ legg_i_ko: true, nokkel: "meta_demo:1234567890" });
  });
  it("replay gir ingen ny rad", () => {
    const ko = new MinneKo();
    const a = vurderKo(webKandidat, tilstand), b = vurderKo(webKandidat, tilstand);
    if (!a.legg_i_ko || !b.legg_i_ko) throw new Error("forventet køing");
    expect(ko.leggTil(a.nokkel)).toBe(true);
    expect(ko.leggTil(b.nokkel)).toBe(false);
    expect(ko.antall).toBe(1);
  });
  it("avviser historisk, import, usignert, ikke lagret, ikke ferdig og ikke-godkjent skjema", () => {
    const kode = (k: Kandidat, t = tilstand) => { const r = vurderKo(k, t); return r.legg_i_ko ? "ok" : r.kode; };
    expect(kode({ ...webKandidat, mottatt: new Date("2026-11-01T00:00:00Z") })).toBe("historisk");
    expect(kode(webKandidat, { ...tilstand, akseptert_fra: null })).toBe("historisk");
    expect(kode({ ...metaKandidat, meta: { status: "done", form_id: "900", raw_source: "admin_backfill" } })).toBe("import");
    expect(kode({ ...webKandidat, signert: false })).toBe("usignert");
    expect(kode({ ...webKandidat, lokalt_lagret: false })).toBe("ikke_lagret_lokalt");
    expect(kode({ ...metaKandidat, meta: { status: "pending", form_id: "900" } })).toBe("meta_ikke_ferdig");
    expect(kode({ ...metaKandidat, meta: { status: "done", form_id: "901" } })).toBe("skjema_ikke_godkjent");
  });
  it("sperret kontakt gjenkjennes via hash", async () => {
    const h = await epostHash(" Test.Person@Eksempel.invalid ");
    expect(erSperret(h, { ...tilstand, sperrede_epost_hash: [h] })).toBe(true);
    expect(erSperret(h, tilstand)).toBe(false);
  });
  it("retry er avgrenset", () => {
    expect(vurderFeil(500, 1)).toEqual({ status: "pending", neste_om_min: 1 });
    expect(vurderFeil(429, 4)).toEqual({ status: "pending", neste_om_min: 60 });
    expect(vurderFeil(503, 5)).toEqual({ status: "failed", kode: "maks_forsok" });
    expect(vurderFeil(400, 1)).toEqual({ status: "failed", kode: "http_400" });
  });
  it("avskrudd eller pauset kjører ikke", () => {
    expect(kanKjore({ ...tilstand, aktiv: false })).toBe(false);
    expect(kanKjore({ ...tilstand, pauset: true })).toBe(false);
  });
});

describe("mock-adapter", () => {
  const melding = byggMelding(web, { e_post: EPOST }, ny)!;
  it("gjør aldri nettverkskall", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1"] } }));
    expect(f).not.toHaveBeenCalled();
  });
  it("eksakt én person og bekreftet oppgave gir sendt", async () => {
    expect(await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1"] } })))
      .toEqual({ status: "sendt", person_id: "p1", oppgave_id: "task_1" });
  });
  it("2xx uten bekreftet oppgave bokføres ikke som sendt", async () => {
    expect((await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1"] }, lesFeiler: true }))).status).toBe("uverifisert");
    expect((await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1"] }, opprettUtenId: true }))).status).toBe("uverifisert");
  });
  it("ukjent eller tvetydig kontakt havner i avvik, uten oppretting", async () => {
    const m0 = new MockAttio();
    expect(await lever(melding, m0)).toEqual({ status: "avvik", kode: "ingen_person" });
    expect(m0.kall).toEqual(["finn"]);
    expect(await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1", "p2"] } }))).toEqual({ status: "avvik", kode: "flere_personer" });
  });
  it("feilet Attio gir feil med HTTP-kode", async () => {
    expect(await lever(melding, new MockAttio({ sokHttp: 503 }))).toEqual({ status: "feil", http: 503 });
    expect(await lever(melding, new MockAttio({ personer: { [EPOST]: ["p1"] }, opprettHttp: 500 }))).toEqual({ status: "feil", http: 500 });
  });
});

describe("dataminimering", () => {
  it("melding inneholder bare nødvendige felt", () => {
    const m = byggMelding(web, { e_post: EPOST, ...({ navn: "Test", telefon: "99999999" } as object) } as { e_post: string }, ny)!;
    expect(Object.keys(m).sort()).toEqual(["epost", "event_id", "mottatt", "request_id", "source"]);
    expect(byggMelding(web, { e_post: "ugyldig" }, ny)).toBeNull();
  });
  it("logg inneholder aldri e-post, navn eller telefon", () => {
    const linje = trygLogg({ rad_id: WEB_ID, status: "avvik", kode: "ingen_person", epost: EPOST, navn: "Test Person",
      telefon: "+47 999 99 999", kode2: EPOST, http: 404 });
    expect(linje).not.toMatch(/@|Test Person|999/);
    expect(JSON.parse(linje)).toEqual({ rad_id: WEB_ID, status: "avvik", kode: "ingen_person", http: 404 });
  });
});
